import { describe, expect, it } from 'vitest';
import {
  evaluateDoorScanPolicy,
  extractRowCalendarDate,
  getCalendarDayKey,
  getStartOfDayUtcIso,
  isGuestCurrentlyInsideToday,
  isRowDateMatchingToday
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

  it('Multi-day MultipleChoice dates (Access Valid For) win over registration-day event_iso_date at the gate', () => {
    // Guest registered on 24 Dec 2026 but selected 25 Dec & 26 Dec in MultipleChoice
    const formData = {
      event_iso_date: '2026-12-24',
      event_date: '24 December 2026',
      'Access Valid For': [
        { id: 'opt_2', label: 'Day 3', sublabel: '25 Dec 2026' },
        { id: 'opt_3', label: 'Day 4', sublabel: '26 Des 2026' }
      ]
    };

    const validDates = extractRowCalendarDate(formData);
    expect(validDates).toContain('25 Dec 2026');
    expect(validDates).toContain('26 Des 2026');

    // Registration day (24 Dec) -> NOT valid because guest picked 25 & 26 Dec!
    expect(isRowDateMatchingToday(validDates, new Date('2026-12-24T11:00:00+07:00'), TZ)).toBe(false);
    // Chosen Day 3 (25 Dec) -> VALID!
    expect(isRowDateMatchingToday(validDates, new Date('2026-12-25T11:00:00+07:00'), TZ)).toBe(true);
    // Chosen Day 4 (26 Dec, Indonesian "Des") -> VALID!
    expect(isRowDateMatchingToday(validDates, new Date('2026-12-26T11:00:00+07:00'), TZ)).toBe(true);
    // Unchosen Day 5 (27 Dec) -> NOT valid!
    expect(isRowDateMatchingToday(validDates, new Date('2026-12-27T11:00:00+07:00'), TZ)).toBe(false);

    // Strict digit boundary & year safety: "24 Dec 2026" must NOT match 4 Dec 2026 or 24 Dec 2025
    expect(isRowDateMatchingToday('24 Dec 2026', new Date('2026-12-04T11:00:00+07:00'), TZ)).toBe(false);
    expect(isRowDateMatchingToday('24 Dec 2025', new Date('2026-12-24T11:00:00+07:00'), TZ)).toBe(false);
    // Short date without year ("24 Des") & numeric DMY ("24/12/2026") match cleanly
    expect(isRowDateMatchingToday('24 Des · 25 Des', new Date('2026-12-24T11:00:00+07:00'), TZ)).toBe(true);
    expect(isRowDateMatchingToday('24/12/2026', new Date('2026-12-24T11:00:00+07:00'), TZ)).toBe(true);

    // Non-date Access Valid For (e.g. "VIP Access") cleanly falls back to event_iso_date
    const nonDateChoice = {
      event_iso_date: '2026-12-24',
      'Access Valid For': [{ id: 'opt_vip', label: 'VIP Access' }]
    };
    expect(extractRowCalendarDate(nonDateChoice)).toBe('2026-12-24');
    expect(isRowDateMatchingToday(extractRowCalendarDate(nonDateChoice), new Date('2026-12-24T11:00:00+07:00'), TZ)).toBe(true);
  });
});
