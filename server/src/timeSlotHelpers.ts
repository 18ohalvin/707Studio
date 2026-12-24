/**
 * Pure Time-Slot Booking & Gate Validation helpers.
 * Zero external imports so both the Express server and Vue/Vitest frontend share one source of truth.
 */

export interface TimeSlotDefItem {
  optionId: string;
  dateIso: string;
  startMin: number;
  endMin: number;
  startTime: string;
  endTime: string;
  label: string;
  dateLabel: string;
  fullLabel: string;
  capacity: number | null;
  closed: boolean;
}

export interface ParsedTimeSlot {
  optionId: string;
  dateIso: string;
  startMin: number;
  endMin: number;
  startTime: string;
  endTime: string;
  label: string;
  dateLabel: string;
  fullLabel: string;
}

export interface SlotCheckInRecord {
  slotId: string;
  checkedInAt: string;
  checkedInBy?: string;
}

export interface TimeSlotScanResult {
  ok: boolean;
  status: 'admitted' | 'too_early' | 'slot_expired' | 'slot_already_used' | 'wrong_day' | 'no_slots';
  error?: string;
  matchedSlot?: ParsedTimeSlot;
  nextSlot?: ParsedTimeSlot;
  nextConsecutiveSlot?: ParsedTimeSlot | null;
  opensAt?: string;
  remainingMinutes?: number;
}

export interface DailyQuotaCheckResult {
  ok: boolean;
  code?: 'duplicate_slot' | 'daily_slot_limit';
  error?: string;
  dateIso?: string;
  existingCount?: number;
  requestedCount?: number;
  maxPerDay?: number;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function minutesToHHMM(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, Math.floor(totalMinutes)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function minutesToCompactHHMM(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, Math.floor(totalMinutes)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, '0')}${String(mm).padStart(2, '0')}`;
}

export function formatIsoDateShort(dateIso: string, locale: 'en' | 'id' = 'en'): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateIso || '').trim());
  if (!m) return String(dateIso || '');
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d));
  if (Number.isNaN(dt.getTime())) return dateIso;
  const daysId = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const monthsId = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const dayName = (locale === 'id' ? daysId : SHORT_DAYS)[dt.getUTCDay()];
  const monthName = (locale === 'id' ? monthsId : SHORT_MONTHS)[dt.getUTCMonth()];
  return `${dayName}, ${d} ${monthName} ${y}`;
}

export function formatIsoDateChip(dateIso: string, locale: 'en' | 'id' = 'en'): { weekday: string; day: string; month: string } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateIso || '').trim());
  if (!m) return { weekday: '', day: dateIso, month: '' };
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d));
  const daysId = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
  const daysEn = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const monthsId = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  const monthsEn = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return {
    weekday: (locale === 'id' ? daysId : daysEn)[dt.getUTCDay()],
    day: String(d),
    month: (locale === 'id' ? monthsId : monthsEn)[dt.getUTCMonth()]
  };
}

export function formatTimeSlotOptionId(dateIso: string, startMin: number, endMin: number): string {
  return `ts_${dateIso}_${minutesToCompactHHMM(startMin)}_${minutesToCompactHHMM(endMin)}`;
}

export function parseTimeSlotOptionId(optionId: string): ParsedTimeSlot | null {
  const raw = String(optionId || '').trim();
  const m = /^ts_(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2})_(\d{2})(\d{2})$/.exec(raw);
  if (!m) return null;
  const dateIso = m[1];
  const startMin = Number(m[2]) * 60 + Number(m[3]);
  const endMin = Number(m[4]) * 60 + Number(m[5]);
  if (!Number.isFinite(startMin) || !Number.isFinite(endMin) || endMin <= startMin) return null;
  const startTime = minutesToHHMM(startMin);
  const endTime = minutesToHHMM(endMin);
  const label = `${startTime} – ${endTime}`;
  const dateLabel = formatIsoDateShort(dateIso);
  return {
    optionId: raw,
    dateIso,
    startMin,
    endMin,
    startTime,
    endTime,
    label,
    dateLabel,
    fullLabel: `${dateLabel} · ${label}`
  };
}

export function generateDatesInRange(startDate: string, endDate: string, maxDays = 31): string[] {
  const sm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(startDate || '').trim());
  if (!sm) return [];
  const start = new Date(Date.UTC(Number(sm[1]), Number(sm[2]) - 1, Number(sm[3])));
  if (Number.isNaN(start.getTime())) return [];

  const em = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(endDate || '').trim());
  const end = em
    ? new Date(Date.UTC(Number(em[1]), Number(em[2]) - 1, Number(em[3])))
    : new Date(start.getTime());
  if (Number.isNaN(end.getTime()) || end < start) return [startDate];

  const dates: string[] = [];
  const cur = new Date(start.getTime());
  while (cur <= end && dates.length < maxDays) {
    const y = cur.getUTCFullYear();
    const mo = String(cur.getUTCMonth() + 1).padStart(2, '0');
    const d = String(cur.getUTCDate()).padStart(2, '0');
    dates.push(`${y}-${mo}-${d}`);
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return dates;
}

export function getTodayIsoInTz(now: Date = new Date(), timeZone = 'Asia/Jakarta'): string {
  try {
    return now.toLocaleDateString('en-CA', { timeZone });
  } catch {
    const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    return wib.toISOString().slice(0, 10);
  }
}

export function getMinutesSinceMidnightInTz(now: Date = new Date(), timeZone = 'Asia/Jakarta'): number {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(now);
    const h = Number(parts.find(p => p.type === 'hour')?.value ?? '0');
    const m = Number(parts.find(p => p.type === 'minute')?.value ?? '0');
    return (h === 24 ? 0 : h) * 60 + m;
  } catch {
    const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    return wib.getUTCHours() * 60 + wib.getUTCMinutes();
  }
}

const MONTH_NAME_MAP: Record<string, number> = {
  jan: 1, january: 1, januari: 1,
  feb: 2, february: 2, februari: 2,
  mar: 3, march: 3, maret: 3,
  apr: 4, april: 4,
  may: 5, mei: 5,
  jun: 6, june: 6, juni: 6,
  jul: 7, july: 7, juli: 7,
  aug: 8, august: 8, agu: 8, agustus: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10, okt: 10, oktober: 10,
  nov: 11, november: 11,
  dec: 12, december: 12, des: 12, desember: 12
};

/**
 * Parses ISO ('2026-12-23') OR human-readable Project Settings dates
 * ('23 December 2026', '3 Jan 2027', '23 Desember 2026', 'December 23, 2026', '23/12/2026')
 * into canonical YYYY-MM-DD.
 */
export function parseFlexibleDateToIso(raw?: string | null): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // "23 December 2026" or "3 Jan 2027"
  const dmyWord = /^(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})$/.exec(s);
  if (dmyWord) {
    const day = Number(dmyWord[1]);
    const mon = MONTH_NAME_MAP[dmyWord[2].toLowerCase()];
    const yr = Number(dmyWord[3]);
    if (mon && day >= 1 && day <= 31 && yr >= 2000 && yr <= 2100) {
      return `${yr}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // "December 23, 2026" or "Jan 3 2027"
  const mdyWord = /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(s);
  if (mdyWord) {
    const mon = MONTH_NAME_MAP[mdyWord[1].toLowerCase()];
    const day = Number(mdyWord[2]);
    const yr = Number(mdyWord[3]);
    if (mon && day >= 1 && day <= 31 && yr >= 2000 && yr <= 2100) {
      return `${yr}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // "23/12/2026" or "23-12-2026"
  const dmyNum = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(s);
  if (dmyNum) {
    const day = Number(dmyNum[1]);
    const mon = Number(dmyNum[2]);
    const yr = Number(dmyNum[3]);
    if (mon >= 1 && mon <= 12 && day >= 1 && day <= 31) {
      return `${yr}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  return '';
}

export function resolveCampaignDatesFromEventConfig(
  eventConfig?: { eventType?: string; eventDate?: string; startDate?: string; endDate?: string } | null
): { startDate: string; endDate: string } | null {
  if (!eventConfig || typeof eventConfig !== 'object') return null;
  const evDate = parseFlexibleDateToIso(eventConfig.eventDate);
  const sDate = parseFlexibleDateToIso(eventConfig.startDate);
  const eDate = parseFlexibleDateToIso(eventConfig.endDate);

  if ((eventConfig.eventType === 'single' || eventConfig.eventType === 'single-day') && evDate) {
    return { startDate: evDate, endDate: evDate };
  }
  if (sDate) {
    return { startDate: sDate, endDate: eDate && eDate >= sDate ? eDate : sDate };
  }
  if (evDate) {
    return { startDate: evDate, endDate: evDate };
  }
  return null;
}

export function generateTimeSlotsForWidget(
  props: any,
  eventConfig?: { eventType?: string; eventDate?: string; startDate?: string; endDate?: string } | null
): TimeSlotDefItem[] {
  if (!props || typeof props !== 'object') return [];
  const campaignDates = resolveCampaignDatesFromEventConfig(eventConfig);
  const startDate = campaignDates?.startDate || String(props.startDate || '').trim();
  const endDate = campaignDates?.endDate || String(props.endDate || startDate).trim();
  const customDates: string[] = Array.isArray(props.dates)
    ? props.dates.map((d: any) => String(d || '').trim()).filter((d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    : [];
  const dates = campaignDates
    ? generateDatesInRange(startDate, endDate)
    : (customDates.length > 0 ? customDates : generateDatesInRange(startDate, endDate));
  if (dates.length === 0) return [];

  const startHour = Math.max(0, Math.min(23, Number.isFinite(Number(props.startHour)) ? Number(props.startHour) : 10));
  const endHour = Math.max(startHour + 1, Math.min(24, Number.isFinite(Number(props.endHour)) ? Number(props.endHour) : 22));
  const duration = Math.max(15, Math.min(240, Number.isFinite(Number(props.slotDurationMinutes)) ? Number(props.slotDurationMinutes) : 60));

  const limited = props.limitPlaces !== false;
  const rawCap = props.capacityPerSlot;
  const parsedCap = rawCap === null || rawCap === undefined || String(rawCap).trim() === ''
    ? null
    : (Number.isFinite(Number(rawCap)) && Number(rawCap) >= 0 ? Math.floor(Number(rawCap)) : null);
  const capacity = limited ? parsedCap : null;

  const closedDates = new Set<string>(Array.isArray(props.closedDates) ? props.closedDates.map((d: any) => String(d)) : []);
  const closedSlots = new Set<string>(Array.isArray(props.closedSlots) ? props.closedSlots.map((s: any) => String(s)) : []);
  const slotCapacityOverrides: Record<string, number> =
    props.slotCapacityOverrides && typeof props.slotCapacityOverrides === 'object' ? props.slotCapacityOverrides : {};

  const out: TimeSlotDefItem[] = [];
  for (const dateIso of dates) {
    const dateClosed = closedDates.has(dateIso);
    const dateLabel = formatIsoDateShort(dateIso);
    for (let startMin = startHour * 60; startMin + duration <= endHour * 60; startMin += duration) {
      const endMin = startMin + duration;
      const optionId = formatTimeSlotOptionId(dateIso, startMin, endMin);
      const startTime = minutesToHHMM(startMin);
      const endTime = minutesToHHMM(endMin);
      const label = `${startTime} – ${endTime}`;
      const overrideVal = slotCapacityOverrides[optionId];
      const slotCap = limited && overrideVal !== undefined && Number.isFinite(Number(overrideVal)) && Number(overrideVal) >= 0
        ? Math.floor(Number(overrideVal))
        : capacity;
      out.push({
        optionId,
        dateIso,
        startMin,
        endMin,
        startTime,
        endTime,
        label,
        dateLabel,
        fullLabel: `${dateLabel} · ${label}`,
        capacity: slotCap,
        closed: dateClosed || closedSlots.has(optionId)
      });
    }
  }
  return out;
}

/** Extract all booked TimeSlotPicker option IDs from a submission row (slot_picks or form_data). */
export function extractBookedTimeSlotIds(submission: any): string[] {
  const seen = new Set<string>();
  const add = (val: unknown) => {
    const s = String(val || '').trim();
    if (parseTimeSlotOptionId(s)) seen.add(s);
  };

  if (Array.isArray(submission?.slot_picks)) {
    for (const p of submission.slot_picks) add(p?.option);
  }

  const fd = typeof submission?.form_data === 'string'
    ? (() => { try { return JSON.parse(submission.form_data); } catch { return {}; } })()
    : (submission?.form_data || {});

  if (Array.isArray(fd?.__time_slots__)) {
    for (const s of fd.__time_slots__) add(typeof s === 'string' ? s : s?.optionId || s?.id);
  }
  if (Array.isArray(fd?.__sessions__)) {
    for (const s of fd.__sessions__) add(s?.id);
  }
  if (Array.isArray(fd?.['Access Valid For'])) {
    for (const s of fd['Access Valid For']) add(s?.id);
  }
  return Array.from(seen).sort();
}

/** Unique ISO dates (YYYY-MM-DD, ascending) of every time slot booked on a submission. Empty when it has none. */
export function extractBookedTimeSlotDates(submission: any): string[] {
  const dates = extractBookedTimeSlotIds(submission).map(id => parseTimeSlotOptionId(id)!.dateIso);
  return Array.from(new Set(dates)).sort();
}

/** Extract per-slot check-in history stored inside form_data.__slot_checkins__. */
export function extractUsedTimeSlotRecords(submission: any): SlotCheckInRecord[] {
  const fd = typeof submission?.form_data === 'string'
    ? (() => { try { return JSON.parse(submission.form_data); } catch { return {}; } })()
    : (submission?.form_data || {});
  if (!Array.isArray(fd?.__slot_checkins__)) return [];
  return fd.__slot_checkins__
    .filter((r: any) => r && typeof r.slotId === 'string' && r.slotId.trim())
    .map((r: any) => ({
      slotId: String(r.slotId).trim(),
      checkedInAt: String(r.checkedInAt || ''),
      checkedInBy: r.checkedInBy ? String(r.checkedInBy) : undefined
    }));
}

/**
 * Evaluate whether a guest QR with booked TimeSlotPicker slots can enter right now.
 * Enforces:
 * - Date match (WIB / Asia/Jakarta)
 * - Early check-in grace window (default 30 min before slot start)
 * - Late entry allowed until slot end (no session extension)
 * - Per-slot single entry (prevents sharing QR inside the same slot while allowing Slot 4 re-scan!)
 * - Consecutive back-to-back slot detection (e.g. Slot 3 + Slot 4) for staff badge
 */
export function evaluateTimeSlotScan(
  bookedSlotIds: string[],
  usedSlotIds: string[],
  now: Date = new Date(),
  options?: {
    earlyGraceMinutes?: number;
    allowLateUntilEnd?: boolean;
    timeZone?: string;
  }
): TimeSlotScanResult {
  const parsed = bookedSlotIds
    .map(parseTimeSlotOptionId)
    .filter((s): s is ParsedTimeSlot => s !== null)
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso) || a.startMin - b.startMin);

  if (parsed.length === 0) {
    return { ok: true, status: 'no_slots' };
  }

  const timeZone = options?.timeZone || 'Asia/Jakarta';
  const earlyGrace = Math.max(0, Math.min(180, Number.isFinite(Number(options?.earlyGraceMinutes)) ? Number(options?.earlyGraceMinutes) : 30));
  const allowLateUntilEnd = options?.allowLateUntilEnd !== false;
  const usedSet = new Set(usedSlotIds.map(s => String(s).trim()));

  const todayIso = getTodayIsoInTz(now, timeZone);
  const nowMin = getMinutesSinceMidnightInTz(now, timeZone);

  const todaySlots = parsed.filter(s => s.dateIso === todayIso);
  if (todaySlots.length === 0) {
    const firstDate = parsed[0].dateLabel;
    return {
      ok: false,
      status: 'wrong_day',
      nextSlot: parsed[0],
      error: `Wrong event date — booked for ${firstDate}.`
    };
  }

  // Find slots whose entry window includes right now: [startMin - earlyGrace, endMin) (or [startMin - earlyGrace, startMin + 15) if late disallowed)
  const windowEndOf = (s: ParsedTimeSlot) => (allowLateUntilEnd ? s.endMin : Math.min(s.endMin, s.startMin + 15));
  const activeMatches = todaySlots.filter(s => nowMin >= s.startMin - earlyGrace && nowMin < windowEndOf(s));

  // Prefer an unused active slot first (crucial for back-to-back slots like Slot 3 -> Slot 4 at 12:45–13:00!)
  const unusedActive = activeMatches.find(s => !usedSet.has(s.optionId));
  if (unusedActive) {
    const nextConsecutiveSlot = todaySlots.find(s => s.startMin === unusedActive.endMin) || null;
    const remainingMinutes = Math.max(0, unusedActive.endMin - Math.max(nowMin, unusedActive.startMin));
    return {
      ok: true,
      status: 'admitted',
      matchedSlot: unusedActive,
      remainingMinutes,
      nextConsecutiveSlot
    };
  }

  // If there's an active slot but it was already scanned, block duplicate use of this slot
  if (activeMatches.length > 0) {
    const usedMatch = activeMatches[0];
    return {
      ok: false,
      status: 'slot_already_used',
      matchedSlot: usedMatch,
      error: `Already scanned for ${usedMatch.label}.`
    };
  }

  // Check if there's an upcoming slot later today
  const upcomingToday = todaySlots.find(s => nowMin < s.startMin - earlyGrace);
  if (upcomingToday) {
    const opensAt = minutesToHHMM(Math.max(0, upcomingToday.startMin - earlyGrace));
    return {
      ok: false,
      status: 'too_early',
      nextSlot: upcomingToday,
      opensAt,
      error: `Too early — booked for ${upcomingToday.label} (check-in opens at ${opensAt}).`
    };
  }

  // All today's slots have already ended
  const lastSlot = todaySlots[todaySlots.length - 1];
  return {
    ok: false,
    status: 'slot_expired',
    matchedSlot: lastSlot,
    error: `Time slot ended — booked for ${lastSlot.label}.`
  };
}

/**
 * Checks whether a TimeSlotPicker slot is currently inside its live no-show auto-release window:
 * on the slot's event date, at or after `startMin + releaseAfterMinutes`, and before `endMin`.
 * Also returns the UTC ISO cutoff timestamp corresponding to `startMin + releaseAfterMinutes`
 * so fresh walk-in bookings made AFTER release begins still count as taken (no double-release).
 */
export function isTimeSlotInAutoReleaseWindow(
  optionId: string,
  releaseAfterMinutes: number,
  now: Date = new Date(),
  timeZone = 'Asia/Jakarta'
): { active: boolean; cutoffMs: number; parsed: ParsedTimeSlot | null } {
  const parsed = parseTimeSlotOptionId(optionId);
  if (!parsed) return { active: false, cutoffMs: 0, parsed: null };
  const releaseMins = Math.max(5, Math.min(45, Math.floor(Number(releaseAfterMinutes) || 10)));
  const todayIso = getTodayIsoInTz(now, timeZone);
  if (parsed.dateIso !== todayIso) return { active: false, cutoffMs: 0, parsed };
  const nowMin = getMinutesSinceMidnightInTz(now, timeZone);
  const cutoffMin = parsed.startMin + releaseMins;
  if (nowMin < cutoffMin || nowMin >= parsed.endMin) {
    return { active: false, cutoffMs: 0, parsed };
  }
  // Compute exact UTC timestamp of (parsed.dateIso + cutoffMin) in WIB (+07:00)
  const wibMidnightMs = Date.parse(`${parsed.dateIso}T00:00:00+07:00`);
  const cutoffMs = Number.isFinite(wibMidnightMs) ? wibMidnightMs + cutoffMin * 60_000 : now.getTime();
  return { active: true, cutoffMs, parsed };
}

export interface AutoReleaseSlotRow {
  weight: number;
  createdAt?: string | Date | null;
  checkedInAt?: string | Date | null;
  formData?: any;
}

/**
 * Computes effective taken seats for a TimeSlotPicker slot when Auto-Release No-Show is enabled.
 * - Outside the active release window: returns the full booked weight.
 * - Inside `[start + releaseAfterMinutes, end)`:
 *     * Guests who already checked in for this slot stay counted.
 *     * Fresh walk-ins who registered AFTER `start + releaseAfterMinutes` stay counted (prevents double-release).
 *     * Pre-booked guests still un-scanned are released, optionally retaining `lateBufferPercent`% as a latecomer hold.
 *   Note: Unclaimed passes are NEVER cancelled or expired — late guests are still admitted at the door.
 */
export function computeEffectiveTakenWithNoShowRelease(
  rows: AutoReleaseSlotRow[],
  slotOptionId: string,
  opts: {
    releaseAfterMinutes: number;
    lateBufferPercent?: number;
    now?: Date;
    timeZone?: string;
  }
): number {
  const now = opts.now ?? new Date();
  const timeZone = opts.timeZone || 'Asia/Jakarta';
  const win = isTimeSlotInAutoReleaseWindow(slotOptionId, opts.releaseAfterMinutes, now, timeZone);
  if (!win.active || !win.parsed) {
    return rows.reduce((sum, r) => sum + Math.max(1, Number(r.weight) || 1), 0);
  }

  const parsed = win.parsed;
  const bufPct = Math.max(0, Math.min(80, Math.floor(Number(opts.lateBufferPercent) || 0)));
  let claimedOrFresh = 0;
  let unclaimed = 0;

  for (const r of rows) {
    const w = Math.max(1, Number(r.weight) || 1);
    const usedIds = extractUsedTimeSlotRecords({ form_data: r.formData }).map(rec => rec.slotId);
    let isClaimed = usedIds.includes(slotOptionId);
    if (!isClaimed && r.checkedInAt) {
      const ciDt = r.checkedInAt instanceof Date ? r.checkedInAt : new Date(String(r.checkedInAt));
      if (!Number.isNaN(ciDt.getTime()) && getTodayIsoInTz(ciDt, timeZone) === parsed.dateIso) {
        const ciMin = getMinutesSinceMidnightInTz(ciDt, timeZone);
        if (ciMin >= parsed.startMin - 30 && ciMin < parsed.endMin) {
          isClaimed = true;
        }
      }
    }
    const createdMs = r.createdAt
      ? (r.createdAt instanceof Date ? r.createdAt.getTime() : Date.parse(String(r.createdAt)))
      : NaN;
    const isFreshWalkIn = Number.isFinite(createdMs) && createdMs >= win.cutoffMs;

    if (isClaimed || isFreshWalkIn) {
      claimedOrFresh += w;
    } else {
      unclaimed += w;
    }
  }

  const heldUnclaimed = bufPct > 0 ? Math.ceil((unclaimed * bufPct) / 100) : 0;
  return claimedOrFresh + heldUnclaimed;
}

/** Whether a single parsed time slot has already ended in the given timezone. */
export function isTimeSlotExpired(
  slot: ParsedTimeSlot,
  now: Date = new Date(),
  timeZone = 'Asia/Jakarta'
): boolean {
  const todayIso = getTodayIsoInTz(now, timeZone);
  if (slot.dateIso < todayIso) return true;
  if (slot.dateIso > todayIso) return false;
  const nowMin = getMinutesSinceMidnightInTz(now, timeZone);
  return nowMin >= slot.endMin;
}

/**
 * Returns true when a submission has at least one booked TimeSlotPicker slot
 * and EVERY booked slot on that submission has already ended.
 */
export function areAllBookedTimeSlotsExpired(
  submission: any,
  now: Date = new Date(),
  timeZone = 'Asia/Jakarta'
): boolean {
  const booked = extractBookedTimeSlotIds(submission)
    .map(parseTimeSlotOptionId)
    .filter((s): s is ParsedTimeSlot => s !== null);
  if (booked.length === 0) return false;
  return booked.every(slot => isTimeSlotExpired(slot, now, timeZone));
}

export interface DailyQuotaCheckOptions {
  now?: Date;
  timeZone?: string;
  /**
   * When true, slots that have already ended without a check-in (missed / no-show)
   * do not consume the guest's daily slot quota, allowing late guests to re-book another slot.
   */
  excludeMissedSlots?: boolean;
}

/**
 * Enforce max N entry slots per date per guest across all existing bookings (supports repeat bookings up to maxPerDay)
 * and prevent double-booking the exact same hour.
 */
export function checkDailyTimeSlotQuota(
  existingSubmissions: any[],
  requestedSlotIds: string[],
  maxPerDay: number,
  options?: DailyQuotaCheckOptions
): DailyQuotaCheckResult {
  const cap = Math.max(1, Math.floor(Number(maxPerDay) || 4));
  const requested = requestedSlotIds
    .map(parseTimeSlotOptionId)
    .filter((s): s is ParsedTimeSlot => s !== null);
  if (requested.length === 0) return { ok: true };

  const excludeMissed = options?.excludeMissedSlots === true;
  const now = options?.now ?? new Date();
  const timeZone = options?.timeZone || 'Asia/Jakarta';

  const existingSlotSet = new Set<string>();
  const existingByDate = new Map<string, number>();

  for (const sub of existingSubmissions) {
    if (!sub || sub.status === 'declined') continue;
    const ids = extractBookedTimeSlotIds(sub);
    const usedSlotSet = new Set(extractUsedTimeSlotRecords(sub).map(r => r.slotId));
    const legacySingleSlotCheckedIn = Boolean(sub.checked_in_at) && usedSlotSet.size === 0 && ids.length === 1;
    for (const id of ids) {
      if (existingSlotSet.has(id)) continue;
      existingSlotSet.add(id);
      const parsed = parseTimeSlotOptionId(id);
      if (!parsed) continue;
      const wasUsed = usedSlotSet.has(id) || legacySingleSlotCheckedIn;
      const isMissed = excludeMissed && !wasUsed && isTimeSlotExpired(parsed, now, timeZone);
      if (!isMissed) {
        existingByDate.set(parsed.dateIso, (existingByDate.get(parsed.dateIso) || 0) + 1);
      }
    }
  }

  const reqByDate = new Map<string, ParsedTimeSlot[]>();
  for (const slot of requested) {
    if (existingSlotSet.has(slot.optionId)) {
      return {
        ok: false,
        code: 'duplicate_slot',
        dateIso: slot.dateIso,
        error: `You already booked ${slot.label} on ${slot.dateLabel}. Please choose a different time slot.`
      };
    }
    const list = reqByDate.get(slot.dateIso) || [];
    list.push(slot);
    reqByDate.set(slot.dateIso, list);
  }

  for (const [dateIso, list] of reqByDate) {
    const existingCount = existingByDate.get(dateIso) || 0;
    const total = existingCount + list.length;
    if (total > cap) {
      const remainingAllowed = Math.max(0, cap - existingCount);
      const dateLabel = formatIsoDateShort(dateIso);
      return {
        ok: false,
        code: 'daily_slot_limit',
        dateIso,
        existingCount,
        requestedCount: list.length,
        maxPerDay: cap,
        error: remainingAllowed === 0
          ? `Maximum ${cap} entry slots per day reached for ${dateLabel}.`
          : `You can book up to ${cap} slots per day for ${dateLabel} (${existingCount} already booked, ${remainingAllowed} remaining).`
      };
    }
  }

  return { ok: true };
}
