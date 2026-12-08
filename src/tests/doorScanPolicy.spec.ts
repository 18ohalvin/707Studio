import { describe, expect, it } from 'vitest';
import {
  evaluateDoorScanPolicy,
  getCalendarDayKey,
  getStartOfDayUtcIso,
  isGuestCurrentlyInsideToday
} from '../../server/src/doorScanPolicy.ts';

describe('Multi-day Door Scan Policy (Asia/Jakarta)', () => {
  const TZ = 'Asia/Jakarta';
  const day1Morning = new Date('2026-12-08T10:00:00+07:00');
  const day1Afternoon = new Date('2026-12-08T15:30:00+07:00');
  const day2Morning = new Date('2026-12-09T09:15:00+07:00');

  it('One-Time (single): admits first scan, blocks same day and Day 2 even if checked out', () => {
    expect(evaluateDoorScanPolicy({ scanMode: 'single', now: day1Morning, timeZone: TZ }).allowed).toBe(true);
    expect(
      evaluateDoorScanPolicy({
        scanMode: 'single',
        checkedInAt: day1Morning.toISOString(),
        checkedOutAt: day1Afternoon.toISOString(),
        now: day2Morning,
        timeZone: TZ
      }).allowed
    ).toBe(false);
  });

  it('Once a Day (daily): blocks second scan on Day 1, admits fresh scan on Day 2 even without Day 1 exit scan', () => {
    expect(evaluateDoorScanPolicy({ scanMode: 'daily', now: day1Morning, timeZone: TZ }).allowed).toBe(true);

    // Same day re-scan → blocked
    const sameDay = evaluateDoorScanPolicy({
      scanMode: 'daily',
      checkedInAt: day1Morning.toISOString(),
      checkedOutAt: null,
      now: day1Afternoon,
      timeZone: TZ
    });
    expect(sameDay.allowed).toBe(false);

    // Day 2 scan (even with checkedOutAt = null from Day 1!) → admitted!
    const nextDay = evaluateDoorScanPolicy({
      scanMode: 'daily',
      checkedInAt: day1Morning.toISOString(),
      checkedOutAt: null,
      now: day2Morning,
      timeZone: TZ
    });
    expect(nextDay.allowed).toBe(true);
  });

  it('Re-Entry (reentry): blocks duplicate IN while inside today, allows re-entry after checkout, and auto-resets overnight on Day 2', () => {
    // Still inside on Day 1 → blocked
    expect(
      evaluateDoorScanPolicy({
        scanMode: 'reentry',
        checkedInAt: day1Morning.toISOString(),
        checkedOutAt: null,
        now: day1Afternoon,
        timeZone: TZ
      }).allowed
    ).toBe(false);

    // Checked out on Day 1 → allowed back in on Day 1
    expect(
      evaluateDoorScanPolicy({
        scanMode: 'reentry',
        checkedInAt: day1Morning.toISOString(),
        checkedOutAt: new Date('2026-12-08T12:00:00+07:00').toISOString(),
        now: day1Afternoon,
        timeZone: TZ
      }).allowed
    ).toBe(true);

    // Forgot to scan out on Day 1, arrives Day 2 morning → allowed!
    expect(
      evaluateDoorScanPolicy({
        scanMode: 'reentry',
        checkedInAt: day1Morning.toISOString(),
        checkedOutAt: null,
        now: day2Morning,
        timeZone: TZ
      }).allowed
    ).toBe(true);
  });

  it('Room Capacity (isGuestCurrentlyInsideToday): expires yesterday forgotten exits overnight and handles WIB midnight accurately', () => {
    // Day 1 check-in with no exit scan is inside on Day 1, NOT inside on Day 2
    expect(isGuestCurrentlyInsideToday(day1Morning.toISOString(), null, day1Afternoon, TZ)).toBe(true);
    expect(isGuestCurrentlyInsideToday(day1Morning.toISOString(), null, day2Morning, TZ)).toBe(false);

    // 00:30 WIB on Dec 9 is 17:30 UTC on Dec 8 — still cleanly Dec 9 in Asia/Jakarta!
    const earlyWibDay2 = new Date('2026-12-08T17:30:00Z');
    expect(getCalendarDayKey(earlyWibDay2, TZ)).toBe('2026-12-09');
    expect(getStartOfDayUtcIso(earlyWibDay2, TZ)).toBe('2026-12-08T17:00:00.000Z');
    expect(isGuestCurrentlyInsideToday(day1Morning.toISOString(), null, earlyWibDay2, TZ)).toBe(false);
  });
});
