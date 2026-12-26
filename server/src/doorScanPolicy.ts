export type DoorScanMode = 'single' | 'reentry' | 'daily';

export const DEFAULT_EVENT_TIMEZONE =
  (typeof process !== 'undefined' && process.env?.EVENT_TIMEZONE) || 'Asia/Jakarta';

const dayFormatterCache = new Map<string, Intl.DateTimeFormat>();
const partsFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getDayFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = dayFormatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    dayFormatterCache.set(timeZone, fmt);
  }
  return fmt;
}

function getPartsFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = partsFormatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    partsFormatterCache.set(timeZone, fmt);
  }
  return fmt;
}

/**
 * Returns YYYY-MM-DD for a Date in the configured event timezone (default Asia/Jakarta).
 * Reuses a cached Intl.DateTimeFormat instance so filtering thousands of rows on mobile
 * never stalls the main thread constructing thousands of formatters.
 */
export function getCalendarDayKey(input: Date | string, timeZone: string = DEFAULT_EVENT_TIMEZONE): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (isNaN(date.getTime())) return '';
  try {
    return getDayFormatter(timeZone).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function isSameCalendarDay(
  a: Date | string | null | undefined,
  b: Date | string,
  timeZone: string = DEFAULT_EVENT_TIMEZONE
): boolean {
  if (!a) return false;
  const keyA = getCalendarDayKey(a, timeZone);
  const keyB = getCalendarDayKey(b, timeZone);
  return Boolean(keyA && keyB && keyA === keyB);
}

/**
 * Computes the UTC ISO timestamp corresponding to 00:00:00 of `now`'s calendar day
 * in the target event timezone (used for PostgreSQL room-capacity queries).
 */
export function getStartOfDayUtcIso(now: Date = new Date(), timeZone: string = DEFAULT_EVENT_TIMEZONE): string {
  const dayKey = getCalendarDayKey(now, timeZone);
  if (!dayKey) return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  // Resolve timezone offset at noon of that day via Intl to avoid DST/midnight edge cases
  const [y, m, d] = dayKey.split('-').map(Number);
  const utcMidnightGuess = Date.UTC(y, m - 1, d, 0, 0, 0);
  try {
    const parts = getPartsFormatter(timeZone).formatToParts(new Date(utcMidnightGuess));
    const get = (t: string) => Number(parts.find(p => p.type === t)?.value || 0);
    const tzAtUtcMidnight = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
    const offsetMs = tzAtUtcMidnight - utcMidnightGuess;
    return new Date(utcMidnightGuess - offsetMs).toISOString();
  } catch {
    return new Date(utcMidnightGuess).toISOString();
  }
}

/**
 * True if a guest checked in TODAY and has not checked out since that check-in.
 * Yesterday's forgotten exit scans automatically expire overnight so Day 2 isn't blocked.
 */
export function isGuestCurrentlyInsideToday(
  checkedInAt: string | Date | null | undefined,
  checkedOutAt: string | Date | null | undefined,
  now: Date = new Date(),
  timeZone: string = DEFAULT_EVENT_TIMEZONE
): boolean {
  if (!checkedInAt) return false;
  if (!isSameCalendarDay(checkedInAt, now, timeZone)) return false;
  if (!checkedOutAt) return true;
  const inMs = new Date(checkedInAt).getTime();
  const outMs = new Date(checkedOutAt).getTime();
  if (isNaN(inMs) || isNaN(outMs)) return true;
  return outMs < inMs;
}

export interface DoorScanEvaluation {
  allowed: boolean;
  error?: string;
}

/**
 * Evaluates whether a guest pass is allowed to scan IN right now under the active Door Scan Mode:
 * - `single`: Strictly 1 entry for the entire event (even across multiple days).
 * - `daily`: 1 entry per calendar day — automatically allows Day 2 even without a Day 1 exit scan.
 * - `reentry`: Unlimited in/out scans; blocks duplicate IN if already inside TODAY, but allows
 *              fresh Day 2 entry even if the guest forgot to scan OUT on Day 1.
 */
export function evaluateDoorScanPolicy(params: {
  scanMode?: DoorScanMode | string;
  checkedInAt?: string | Date | null;
  checkedOutAt?: string | Date | null;
  now?: Date;
  timeZone?: string;
}): DoorScanEvaluation {
  const mode = (params.scanMode || 'reentry') as DoorScanMode;
  const now = params.now || new Date();
  const tz = params.timeZone || DEFAULT_EVENT_TIMEZONE;
  const { checkedInAt, checkedOutAt } = params;

  if (mode === 'single') {
    if (checkedInAt) {
      return { allowed: false, error: 'Single-entry pass has already been used.' };
    }
    return { allowed: true };
  }

  if (mode === 'daily') {
    if (checkedInAt && isSameCalendarDay(checkedInAt, now, tz)) {
      return { allowed: false, error: 'Daily pass has already been scanned today.' };
    }
    return { allowed: true };
  }

  // Re-Entry mode: only block if they are STILL inside from TODAY
  if (isGuestCurrentlyInsideToday(checkedInAt, checkedOutAt, now, tz)) {
    return { allowed: false, error: 'Guest is already inside. Scan Out first to re-enter.' };
  }
  return { allowed: true };
}

const MONTH_ALIASES: string[][] = [
  ['january', 'januari', 'jan'],
  ['february', 'februari', 'feb'],
  ['march', 'maret', 'mar'],
  ['april', 'apr'],
  ['may', 'mei'],
  ['june', 'juni', 'jun'],
  ['july', 'juli', 'jul'],
  ['august', 'agustus', 'aug', 'agu'],
  ['september', 'sept', 'sep'],
  ['october', 'oktober', 'oct', 'okt'],
  ['november', 'nov'],
  ['december', 'desember', 'dec', 'des']
];

const ALL_MONTH_RE = new RegExp(
  `\\b(?:${MONTH_ALIASES.flat().join('|')})\\b`,
  'i'
);

export function stringifyDateCandidate(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'string' || typeof raw === 'number') return String(raw).trim();
  if (Array.isArray(raw)) return raw.map(stringifyDateCandidate).filter(Boolean).join(' · ').trim();
  if (typeof raw === 'object') {
    const o = raw as Record<string, unknown>;
    const parts = [o.sublabel, o.date, o.label, o.value, o.name]
      .map(v => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : ''))
      .filter(Boolean);
    return Array.from(new Set(parts)).join(' · ').trim();
  }
  return '';
}

export function isExplicitDateText(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (/\b\d{4}-\d{1,2}-\d{1,2}\b/.test(t)) return true;
  if (/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/.test(t)) return true;
  if (ALL_MONTH_RE.test(t) && /\b\d{1,2}\b/.test(t)) return true;
  const parsed = new Date(t);
  return !isNaN(parsed.getTime()) && /\d/.test(t);
}

/**
 * Extracts explicit calendar date(s) from a submission's form_data.
 * Guest-selected session dates (e.g. MultipleChoice multi-day picks in "Access Valid For" or selected_sessions)
 * take priority over registration-day `event_iso_date` / `event_date`, so a guest who registers on Day 2
 * for Day 3 (or picks 2 dates like "24 Dec 2026" & "25 Dec 2026") is validated against their chosen dates.
 */
export function extractRowCalendarDate(rawForm: unknown): string {
  const fd = typeof rawForm === 'string'
    ? (() => { try { return JSON.parse(rawForm); } catch { return {}; } })()
    : ((rawForm as Record<string, any>) || {});
  const candidates: unknown[] = [
    fd['Access Valid For'],
    fd.selected_sessions,
    fd['Event Date'],
    fd['Date'],
    fd.event_iso_date,
    fd.event_date,
    fd.eventDate
  ];
  for (const c of candidates) {
    const text = stringifyDateCandidate(c);
    if (text && isExplicitDateText(text)) return text;
  }
  return '';
}

interface TodayDateMatchers {
  todayIso: string;
  isoRe: RegExp;
  dmyWithYear: RegExp | null;
  dmyNoYear: RegExp | null;
  mdyWithYear: RegExp | null;
  mdyNoYear: RegExp | null;
  numericRe: RegExp;
}

let cachedTodayMatchers: TodayDateMatchers | null = null;

function getTodayDateMatchers(todayIso: string): TodayDateMatchers {
  if (cachedTodayMatchers && cachedTodayMatchers.todayIso === todayIso) {
    return cachedTodayMatchers;
  }
  const [y, m, d] = todayIso.split('-').map(Number);
  const monthPattern = (MONTH_ALIASES[(m || 1) - 1] || []).join('|');
  const shortY = String(y).slice(-2);
  cachedTodayMatchers = {
    todayIso,
    isoRe: new RegExp(`(?<!\\d)${todayIso}(?!\\d)`),
    dmyWithYear: monthPattern ? new RegExp(`(?<!\\d)0?${d}\\s+(?:${monthPattern})\\b[,.]?\\s+${y}(?!\\d)`, 'i') : null,
    dmyNoYear: monthPattern ? new RegExp(`(?<!\\d)0?${d}\\s+(?:${monthPattern})\\b(?![,.]?\\s+\\d{4})`, 'i') : null,
    mdyWithYear: monthPattern ? new RegExp(`\\b(?:${monthPattern})\\s+0?${d}(?!\\d)[,.]?\\s+${y}(?!\\d)`, 'i') : null,
    mdyNoYear: monthPattern ? new RegExp(`\\b(?:${monthPattern})\\s+0?${d}(?!\\d)(?![,.]?\\s+\\d{4})`, 'i') : null,
    numericRe: new RegExp(`(?<!\\d)0?${d}[/-]0?${m}[/-](?:${y}|${shortY})(?!\\d)`)
  };
  return cachedTodayMatchers;
}

/**
 * Checks whether a single- or multi-date string (e.g. "24 Dec 2026 · 25 Dec 2026", "24 Des", "2026-12-24", "24/12/2026")
 * includes today's calendar date in the event timezone. Uses strict digit boundaries so "4 Dec" never matches "24 Dec".
 */
export function isRowDateMatchingToday(
  rowDate: string,
  now: Date = new Date(),
  timeZone: string = DEFAULT_EVENT_TIMEZONE
): boolean {
  const todayIso = getCalendarDayKey(now, timeZone);
  if (!todayIso) return false;
  const lower = String(rowDate || '').toLowerCase();
  if (!lower.trim()) return false;

  const matchers = getTodayDateMatchers(todayIso);

  // 1. ISO date match (YYYY-MM-DD)
  if (matchers.isoRe.test(lower)) return true;

  // 2. Named month match (EN + ID, day-first or month-first, with matching year or omitted year)
  if (
    (matchers.dmyWithYear && matchers.dmyWithYear.test(lower)) ||
    (matchers.dmyNoYear && matchers.dmyNoYear.test(lower)) ||
    (matchers.mdyWithYear && matchers.mdyWithYear.test(lower)) ||
    (matchers.mdyNoYear && matchers.mdyNoYear.test(lower))
  ) {
    return true;
  }

  // 3. Numeric DMY match: "24/12/2026", "24-12-2026", "24/12/26"
  if (matchers.numericRe.test(lower)) return true;

  // 4. Fallback single-date native parser (skip multi-date strings separated by '·' / ',')
  if (!/[·|;]/.test(rowDate)) {
    const parsed = new Date(rowDate);
    if (!isNaN(parsed.getTime())) return isSameCalendarDay(parsed, now, timeZone);
  }
  return false;
}
