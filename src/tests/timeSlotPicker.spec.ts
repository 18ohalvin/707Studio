// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import {
  generateTimeSlotsForWidget,
  formatTimeSlotOptionId,
  parseTimeSlotOptionId,
  evaluateTimeSlotScan,
  checkDailyTimeSlotQuota,
  areAllBookedTimeSlotsExpired
} from '../../server/src/timeSlotHelpers.ts';
import { slotDefsFromDesign, slotKey } from '../../server/src/slotHelpers.ts';
import TimeSlotPickerWidget from '../components/editor/widgets/TimeSlotPickerWidget.vue';
import MobileArtboard from '../components/editor/MobileArtboard.vue';
import { createDefaultTimeSlotPickerProps } from '../utils/timeSlotDefaults.ts';

describe('TimeSlotPicker & F&F Timed Entry engine', () => {
  it('generates 12 hourly slots/day (10:00-22:00) and plugs directly into slotDefsFromDesign', () => {
    const props = {
      ...createDefaultTimeSlotPickerProps(),
      startDate: '2026-12-20',
      endDate: '2026-12-21',
      startHour: 10,
      endHour: 22,
      slotDurationMinutes: 60,
      capacityPerSlot: 50,
      closedSlots: ['ts_2026-12-20_1200_1300']
    };
    const slots = generateTimeSlotsForWidget(props);
    expect(slots.length).toBe(24);
    expect(slots[0].optionId).toBe('ts_2026-12-20_1000_1100');
    expect(slots[0].label).toBe('10:00 – 11:00');
    expect(parseTimeSlotOptionId(slots[0].optionId)?.endMin).toBe(11 * 60);

    const defs = slotDefsFromDesign({
      pages: [{ id: 'p1', widget_tree: [{ id: 'w-ts', type: 'TimeSlotPicker', props }] }]
    });
    expect(defs.size).toBe(24);
    expect(defs.get(slotKey('w-ts', 'ts_2026-12-20_1000_1100'))?.capacity).toBe(50);
    expect(defs.get(slotKey('w-ts', 'ts_2026-12-20_1200_1300'))?.closed).toBe(true);
  });

  it('enforces max 4 slots/day across repeat bookings (allowing new QR up to 4/day and blocking duplicate hour or 5th slot)', () => {
    const existing = [
      {
        id: 'sub-1',
        status: 'registered',
        slot_picks: [
          { widget: 'w-ts', option: 'ts_2026-12-20_1000_1100' },
          { widget: 'w-ts', option: 'ts_2026-12-20_1100_1200' }
        ]
      }
    ];

    // Repeat booking for 2 more slots on the same day -> ALLOWED (total 4/4)
    const okRepeat = checkDailyTimeSlotQuota(existing, ['ts_2026-12-20_1400_1500', 'ts_2026-12-20_1500_1600'], 4);
    expect(okRepeat.ok).toBe(true);

    // Double-booking an hour already booked -> BLOCKED (duplicate_slot)
    const dupHour = checkDailyTimeSlotQuota(existing, ['ts_2026-12-20_1100_1200'], 4);
    expect(dupHour.ok).toBe(false);
    expect(dupHour.code).toBe('duplicate_slot');

    // Trying to book 3 more slots on the same day (2 + 3 = 5 > 4) -> BLOCKED (daily_slot_limit)
    const overLimit = checkDailyTimeSlotQuota(
      existing,
      ['ts_2026-12-20_1400_1500', 'ts_2026-12-20_1500_1600', 'ts_2026-12-20_1600_1700'],
      4
    );
    expect(overLimit.ok).toBe(false);
    expect(overLimit.code).toBe('daily_slot_limit');
  });

  it('frees daily quota for missed (no-show & ended) slots while still counting attended or upcoming slots', () => {
    const nowAt1130Wib = new Date('2026-12-23T04:30:00Z'); // 11:30 WIB

    // 1. Guest missed 10:00-11:00 (ended, never checked in) with maxPerDay=1 -> CAN re-book 13:00-14:00
    const missedOnly = [
      {
        id: 'sub-missed',
        status: 'registered',
        checked_in_at: null,
        form_data: { __time_slots__: ['ts_2026-12-23_1000_1100'] }
      }
    ];
    const rebookAfterMiss = checkDailyTimeSlotQuota(
      missedOnly,
      ['ts_2026-12-23_1300_1400'],
      1,
      { now: nowAt1130Wib, timeZone: 'Asia/Jakarta', excludeMissedSlots: true }
    );
    expect(rebookAfterMiss.ok).toBe(true);

    // 2. Guest ATTENDED 10:00-11:00 (checked in) with maxPerDay=1 -> still counts toward daily quota
    const attended = [
      {
        id: 'sub-attended',
        status: 'registered',
        checked_in_at: '2026-12-23T03:10:00Z',
        form_data: {
          __time_slots__: ['ts_2026-12-23_1000_1100'],
          __slot_checkins__: [{ slotId: 'ts_2026-12-23_1000_1100', checkedInAt: '2026-12-23T03:10:00Z' }]
        }
      }
    ];
    const afterAttended = checkDailyTimeSlotQuota(
      attended,
      ['ts_2026-12-23_1300_1400'],
      1,
      { now: nowAt1130Wib, timeZone: 'Asia/Jakarta', excludeMissedSlots: true }
    );
    expect(afterAttended.ok).toBe(false);
    expect(afterAttended.code).toBe('daily_slot_limit');

    // 3. Guest has an UPCOMING slot (14:00-15:00) with maxPerDay=1 -> still counts toward daily quota
    const upcoming = [
      {
        id: 'sub-upcoming',
        status: 'registered',
        checked_in_at: null,
        form_data: { __time_slots__: ['ts_2026-12-23_1400_1500'] }
      }
    ];
    const whileUpcoming = checkDailyTimeSlotQuota(
      upcoming,
      ['ts_2026-12-23_1500_1600'],
      1,
      { now: nowAt1130Wib, timeZone: 'Asia/Jakarta', excludeMissedSlots: true }
    );
    expect(whileUpcoming.ok).toBe(false);
    expect(whileUpcoming.code).toBe('daily_slot_limit');
  });

  it('detects when all booked time slots on a pass have expired so local pass cache can reset cleanly', () => {
    const passSingle = { form_data: { __time_slots__: ['ts_2026-12-23_1000_1100'] } };
    const passMulti = { form_data: { __time_slots__: ['ts_2026-12-23_1000_1100', 'ts_2026-12-23_1400_1500'] } };
    const passNonTimeSlot = { form_data: { fullName: 'Alvin' } };

    // 10:30 WIB (03:30 UTC) -> 10:00-11:00 still active
    expect(areAllBookedTimeSlotsExpired(passSingle, new Date('2026-12-23T03:30:00Z'))).toBe(false);
    // 11:05 WIB (04:05 UTC) -> 10:00-11:00 ended; single-slot pass expired, multi-slot still has 14:00-15:00
    expect(areAllBookedTimeSlotsExpired(passSingle, new Date('2026-12-23T04:05:00Z'))).toBe(true);
    expect(areAllBookedTimeSlotsExpired(passMulti, new Date('2026-12-23T04:05:00Z'))).toBe(false);
    // 15:01 WIB (08:01 UTC) -> both slots ended
    expect(areAllBookedTimeSlotsExpired(passMulti, new Date('2026-12-23T08:01:00Z'))).toBe(true);
    // Non-time-slot passes never auto-expire
    expect(areAllBookedTimeSlotsExpired(passNonTimeSlot, new Date('2026-12-24T08:01:00Z'))).toBe(false);
  });

  it('handles back-to-back slots (Slot 3 + Slot 4) under Option A (Exit & Re-Scan) with 30m early window & consecutive badge', () => {
    const slot3 = formatTimeSlotOptionId('2026-12-20', 12 * 60, 13 * 60); // 12:00-13:00
    const slot4 = formatTimeSlotOptionId('2026-12-20', 13 * 60, 14 * 60); // 13:00-14:00
    const booked = [slot3, slot4];

    // 11:15 WIB (04:15 UTC) -> Too early (opens 11:30 WIB)
    const tooEarly = evaluateTimeSlotScan(booked, [], new Date('2026-12-20T04:15:00Z'), { earlyGraceMinutes: 30 });
    expect(tooEarly.ok).toBe(false);
    expect(tooEarly.status).toBe('too_early');
    expect(tooEarly.opensAt).toBe('11:30');

    // 11:40 WIB (04:40 UTC) -> Admitted to Slot 3 + detects consecutive Slot 4!
    const admit3 = evaluateTimeSlotScan(booked, [], new Date('2026-12-20T04:40:00Z'), { earlyGraceMinutes: 30 });
    expect(admit3.ok).toBe(true);
    expect(admit3.matchedSlot?.optionId).toBe(slot3);
    expect(admit3.nextConsecutiveSlot?.optionId).toBe(slot4);

    // 12:15 WIB (05:15 UTC) with Slot 3 already used -> Blocked (prevents sharing QR during Slot 3)
    const reuse3 = evaluateTimeSlotScan(booked, [slot3], new Date('2026-12-20T05:15:00Z'), { earlyGraceMinutes: 30 });
    expect(reuse3.ok).toBe(false);
    expect(reuse3.status).toBe('slot_already_used');

    // 13:02 WIB (06:02 UTC) after exiting Slot 3 -> Re-scan same QR admits cleanly to Slot 4 with 58m left!
    const admit4 = evaluateTimeSlotScan(booked, [slot3], new Date('2026-12-20T06:02:00Z'), { earlyGraceMinutes: 30 });
    expect(admit4.ok).toBe(true);
    expect(admit4.matchedSlot?.optionId).toBe(slot4);
    expect(admit4.remainingMinutes).toBe(58);
    expect(admit4.nextConsecutiveSlot).toBeNull();

    // 14:05 WIB (07:05 UTC) -> Slot expired
    const expired = evaluateTimeSlotScan(booked, [slot3, slot4], new Date('2026-12-20T07:05:00Z'), { earlyGraceMinutes: 30 });
    expect(expired.ok).toBe(false);
    expect(expired.status).toBe('slot_expired');
  });

  it('mounts TimeSlotPickerWidget interactively, enforces 4 slots/day cap, and renders Indonesian locale', async () => {
    const props = {
      ...createDefaultTimeSlotPickerProps(),
      startDate: '2026-12-20',
      endDate: '2026-12-21',
      hidePastSlots: false
    };
    const wrapper = mount(TimeSlotPickerWidget, {
      props: { widgetId: 'w-ts', widgetProps: props, isInteractive: true, guestLocale: 'id' }
    });
    expect(wrapper.text()).toContain('PILIH JADWAL KUNJUNGAN');
    expect(wrapper.text()).toContain('10:00 – 11:00');

    // Tap 5 slot buttons on the same day -> max 4 selected, 5th triggers quota hint
    const slotBtns = wrapper.findAll('button').filter(b => b.text().includes('–'));
    for (let i = 0; i < 5; i++) {
      await slotBtns[i].trigger('click');
    }
    const emitted = wrapper.emitted('change') || [];
    expect(emitted.length).toBe(4);
    expect((emitted[3][0] as any).optionIds.length).toBe(4);
    expect(wrapper.text()).toContain('Maksimal 4 slot kunjungan per hari');
    wrapper.unmount();
  });

  it('mounts MobileArtboard with bilingual EN | ID toggle switching TimeSlotPicker & T&C copy cleanly', async () => {
    const pinia = createPinia();
    const page = {
      id: 'page-ff',
      title: 'F&F Registration',
      page_settings: { theme: 'the-707-standard', bilingualEnabled: true },
      widget_tree: [
        {
          id: 'w-ts',
          type: 'TimeSlotPicker',
          props: {
            ...createDefaultTimeSlotPickerProps(),
            startDate: '2026-12-20',
            endDate: '2026-12-21',
            hidePastSlots: false
          }
        },
        {
          id: 'w-tnc',
          type: 'MultipleChoice',
          props: {
            variant: 'disclaimer-agree',
            title: 'TERMS & CONDITIONS',
            disclaimerBody: 'Each session is 1 hour.',
            options: [{ id: 'opt_agree', label: 'I agree' }],
            i18n: {
              id: {
                title: 'SYARAT & KETENTUAN',
                disclaimerBody: 'Setiap sesi berlangsung selama 1 jam.'
              }
            }
          }
        }
      ]
    } as any;

    const wrapper = mount(MobileArtboard, {
      props: { page, pageIndex: 1, campaignPages: [page], isLivePage: true },
      global: { plugins: [pinia] }
    });

    expect(wrapper.text()).toContain('SELECT ENTRY TIME SLOT');
    expect(wrapper.text()).toContain('TERMS & CONDITIONS');
    expect(wrapper.text()).toContain('Each session is 1 hour.');

    // Click the ID language toggle button
    const idBtn = wrapper.findAll('button').find(b => b.text().trim() === 'ID');
    expect(idBtn).toBeTruthy();
    await idBtn!.trigger('click');

    expect(wrapper.text()).toContain('PILIH JADWAL KUNJUNGAN');
    expect(wrapper.text()).toContain('SYARAT & KETENTUAN');
    expect(wrapper.text()).toContain('Setiap sesi berlangsung selama 1 jam.');
    wrapper.unmount();
  });
});
