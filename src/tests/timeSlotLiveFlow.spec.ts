// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { shouldSubmitAfterNavigation } from '../services/submitEntry.ts';
import { slotDefsFromDesign, resolveSlotDefsForAudience } from '../../server/src/slotHelpers.ts';
import TicketArtboard from '../components/editor/TicketArtboard.vue';
import { LIVE_PASS_KEY } from '../components/editor/livePass.ts';
import { TICKET_CONTEXT_KEY } from '../components/editor/ticket/ticketFields.ts';

describe('TimeSlotPicker live flow & TicketArtboard rendering', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('does not submit prematurely when advancing from RegistrationForm to TimeSlotPicker', () => {
    const timeSlotPage = {
      widget_tree: [{ type: 'TimeSlotPicker' }]
    };
    const passPage = {
      widget_tree: [{ type: 'GuestEPass' }]
    };
    const answers = { fullName: 'Alvin Test', email: 'alvin@707.co', phone: '+628123456789' };

    expect(
      shouldSubmitAfterNavigation({
        targetPage: timeSlotPage,
        targetIdx: 3,
        totalPages: 5,
        answers
      })
    ).toBe(false);

    expect(
      shouldSubmitAfterNavigation({
        targetPage: passPage,
        targetIdx: 4,
        totalPages: 5,
        answers
      })
    ).toBe(true);
  });

  it('groups multi-date booked time slots cleanly on the PDF TicketArtboard', () => {
    const ticketPage: any = {
      id: 'ticket-1',
      title: 'Ticket',
      kind: 'ticket',
      page_settings: { ticketDesign: { showSessions: true, showGuestName: true } },
      widget_tree: []
    };
    const passWidget: any = {
      id: 'pass-1',
      type: 'GuestEPass',
      props: { venue: 'Tunjungan Plaza 3' }
    };

    const wrapper = mount(TicketArtboard, {
      props: { page: ticketPage, pageIndex: 0, isSelected: false },
      global: {
        provide: {
          [LIVE_PASS_KEY as symbol]: {
            status: 'ready',
            waitlisted: false,
            code: 'VRT-W4S',
            guestName: 'ALVIN TEST',
            email: 'alvin@707.co',
            guestType: 'Public',
            sessions: [
              { id: 'ts_2026-12-23_1000_1100', label: '10:00 – 11:00', sublabel: 'Wed, 23 Dec 2026' },
              { id: 'ts_2026-12-23_1100_1200', label: '11:00 – 12:00', sublabel: 'Wed, 23 Dec 2026' },
              { id: 'ts_2026-12-23_1400_1500', label: '14:00 – 15:00', sublabel: 'Wed, 23 Dec 2026' },
              { id: 'ts_2026-12-23_1500_1600', label: '15:00 – 16:00', sublabel: 'Wed, 23 Dec 2026' },
              { id: 'ts_2026-12-24_1000_1100', label: '10:00 – 11:00', sublabel: 'Thu, 24 Dec 2026' },
              { id: 'ts_2026-12-24_1300_1400', label: '13:00 – 14:00', sublabel: 'Thu, 24 Dec 2026' }
            ]
          },
          [TICKET_CONTEXT_KEY as symbol]: {
            passWidget,
            logoUrl: '',
            campaignTitle: 'F&F On Surabaya'
          }
        }
      }
    });

    const text = wrapper.text();
    expect(text).toContain('23 DEC 2026');
    expect(text).toContain('10:00 · 11:00 · 14:00 · 15:00 WIB (4 slots)');
    expect(text).toContain('24 DEC 2026');
    expect(text).toContain('10:00 – 11:00  ·  13:00 – 14:00 WIB');
    expect(text).not.toContain('DAILY ROLLING PASS');
  });

  it('splits TimeSlotPicker into independent Public (150) and VIP/Special Line (30) capacity pools when vipCapacityPerSlot is set', () => {
    const design = {
      page_settings: {
        eventConfig: { startDate: '2026-12-23', endDate: '2026-12-23' }
      },
      pages: [
        {
          id: 'p1',
          widget_tree: [
            {
              id: 'ts_1',
              type: 'TimeSlotPicker',
              props: {
                limitPlaces: true,
                capacityPerSlot: 150,
                vipCapacityPerSlot: 30,
                startHour: 10,
                endHour: 12,
                slotDurationMinutes: 60
              }
            }
          ]
        }
      ]
    };
    const raw = slotDefsFromDesign(design);
    const pub = resolveSlotDefsForAudience(raw, 'public');
    const vip = resolveSlotDefsForAudience(raw, 'vip');

    const slotId = 'ts_1::ts_2026-12-23_1000_1100';
    expect(pub.get(slotId)?.capacity).toBe(150);
    expect(pub.get(slotId)?.poolAudience).toBe('public');
    expect(vip.get(slotId)?.capacity).toBe(30);
    expect(vip.get(slotId)?.poolAudience).toBe('vip');
  });
});
