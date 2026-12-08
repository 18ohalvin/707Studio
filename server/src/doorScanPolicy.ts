export type DoorScanMode = 'single' | 'reentry' | 'daily';

export const DEFAULT_EVENT_TIMEZONE = process.env.EVENT_TIMEZONE || 'Asia/Jakarta';

/**
 * Returns YYYY-MM-DD for a Date in the configured event timezone (default Asia/Jakarta).
 * Prevents UTC midnight rollover bugs on cloud servers when events run in local time.
 */
export function getCalendarDayKey(input: Date | string, timeZone: string = DEFAULT_EVENT_TIMEZONE): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(date);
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
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).formatToParts(new Date(utcMidnightGuess));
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
