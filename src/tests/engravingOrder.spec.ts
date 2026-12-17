// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import EngravingOrderWidget from '../components/editor/widgets/EngravingOrderWidget.vue';
import MobileArtboard from '../components/editor/MobileArtboard.vue';
import DoorScanner from '../components/hub/DoorScanner.vue';
import {
  ENGRAVING_PRESET_FONTS,
  createDefaultEngravingOrderProps,
  sanitizeEngravingText,
  parseEngravingOrder,
  formatEngravingOrderExport
} from '../utils/engravingDefaults.ts';
import { publicEntry, ENGRAVING_KEY } from '../../server/src/submissionHelpers.ts';
import { pickNextServiceEngravingIds, assignServiceEngravingStations } from '../../server/src/queueHelpers.ts';
import { scrubSubmission } from '../../server/src/gateScrub.ts';
import { extractSubmissionDate, isSubmissionForToday } from '../components/hub/hubUtils.ts';
import { parseOpaqueCssColor } from '../utils/screenEyeDropper.ts';

describe('EngravingOrder widget & helpers', () => {
  it('sanitizes engraving text while preserving capitalization and enforcing maxChars', () => {
    expect(sanitizeEngravingText('RAISSA', { maxChars: 7 })).toBe('RAISSA');
    expect(sanitizeEngravingText('Sara707', { maxChars: 7 })).toBe('Sara707');
    expect(sanitizeEngravingText('STANLEY123', { maxChars: 7 })).toBe('STANLEY');
    expect(sanitizeEngravingText('Alvin🔥✨', { maxChars: 7 })).toBe('Alvin');
    expect(sanitizeEngravingText('A B', { maxChars: 7, allowSpaces: false })).toBe('AB');
    expect(sanitizeEngravingText('Sara707', { maxChars: 7, allowNumbers: false })).toBe('Sara');
  });

  it('parses and formats engraving orders cleanly for Hub & CSV export (including product notes)', () => {
    const raw = [
      { id: '1', text: 'RAISSA', fontId: 'font-1', fontName: 'Classic Sans', fontFamily: ENGRAVING_PRESET_FONTS[0].fontFamily, note: 'Black Quencher 40oz' },
      { id: '2', text: 'Alvin', fontId: 'font-3', fontName: 'Casual Script', fontFamily: ENGRAVING_PRESET_FONTS[2].fontFamily }
    ];
    const parsed = parseEngravingOrder(raw);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].note).toBe('Black Quencher 40oz');
    expect(formatEngravingOrderExport(parsed)).toBe('1. RAISSA [Classic Sans] — Black Quencher 40oz | 2. Alvin [Casual Script]');
  });

  it('preserves Engraving Order inside server publicEntry() for Live Queue Pass hydration', () => {
    const items = [
      { id: '1', text: 'RAISSA', fontId: 'font-1', fontName: 'Classic Sans', fontFamily: ENGRAVING_PRESET_FONTS[0].fontFamily, note: 'Cream Tumbler' }
    ];
    const entry = publicEntry({
      id: 'sub_1',
      page_id: 'page_1',
      ticket_code: 'STN-001',
      status: 'registered',
      submission_type: 'queue',
      queue_number: 1,
      party_size: 1,
      queue_status: 'waiting',
      created_at: new Date().toISOString(),
      form_data: {
        fullName: 'Alvin',
        email: 'alvin@example.com',
        phone: '628123456789',
        [ENGRAVING_KEY]: items
      }
    });
    expect(entry.form_data[ENGRAVING_KEY]).toEqual(items);
    expect((entry.form_data as any).phone).toBeUndefined();
  });

  it('supports multi-item engraving builder with per-item product note -> order sheet -> confirm', async () => {
    const wrapper = mount(EngravingOrderWidget, {
      props: {
        widgetProps: createDefaultEngravingOrderProps(),
        isLive: true
      }
    });

    const inputs1 = wrapper.findAll('input[type="text"]');
    expect(inputs1).toHaveLength(2);
    await inputs1[0].setValue('RAISSA');
    await inputs1[1].setValue('Black Quencher 40oz');

    // Click REVIEW to open Order Sheet
    const reviewBtn = wrapper.findAll('button').find(b => b.text().includes('REVIEW'));
    expect(reviewBtn).toBeTruthy();
    await reviewBtn!.trigger('click');

    expect(wrapper.text()).toContain('YOUR ORDER');
    expect(wrapper.text()).toContain('RAISSA');
    expect(wrapper.text()).toContain('Note: Black Quencher 40oz');
    expect(wrapper.text()).not.toContain('ITEM 02');
    expect(ENGRAVING_PRESET_FONTS.map(f => f.name)).toEqual([
      'Lato Heavy',
      'Lobster',
      'Caveat',
      'Pinyon Script',
      'BlackJack'
    ]);

    // Click ENGRAVE ANOTHER ITEM from order sheet -> now background enters ITEM 02
    const addAnotherBtn = wrapper.findAll('button').find(b => b.text().includes('ENGRAVE ANOTHER ITEM'));
    expect(addAnotherBtn).toBeTruthy();
    await addAnotherBtn!.trigger('click');
    expect(wrapper.text()).toContain('ITEM 02');

    // Select 3rd font (Casual Script) and enter second item + note
    const fontButtons = wrapper.findAll('button[aria-pressed]');
    expect(fontButtons).toHaveLength(5);
    await fontButtons[2].trigger('click');
    const inputs2 = wrapper.findAll('input[type="text"]');
    await inputs2[0].setValue('Alvin');
    await inputs2[1].setValue('Cream Tumbler 30oz');

    // Click REVIEW again -> CONFIRM
    const reviewBtn2 = wrapper.findAll('button').find(b => b.text().includes('REVIEW'));
    await reviewBtn2!.trigger('click');

    const confirmBtn = wrapper.findAll('button').find(b => b.text().includes('CONFIRM'));
    expect(confirmBtn).toBeTruthy();
    await confirmBtn!.trigger('click');

    const confirmEvents = wrapper.emitted('confirm');
    expect(confirmEvents).toBeTruthy();
    expect(confirmEvents![0][0]).toHaveLength(2);
    expect((confirmEvents![0][0] as any)[0]).toMatchObject({ text: 'RAISSA', fontId: 'font-1', note: 'Black Quencher 40oz' });
    expect((confirmEvents![0][0] as any)[1]).toMatchObject({ text: 'Alvin', fontId: 'font-3', note: 'Cream Tumbler 30oz' });
  });

  it('parses opaque CSS colors cleanly for viewport eyedropper fallback', () => {
    expect(parseOpaqueCssColor('rgb(13, 114, 203)')).toBe('#0D72CB');
    expect(parseOpaqueCssColor('rgba(17, 17, 17, 0.9)')).toBe('#111111');
    expect(parseOpaqueCssColor('rgba(0, 0, 0, 0)')).toBeNull();
    expect(parseOpaqueCssColor('transparent')).toBeNull();
  });

  it('keeps EngravingOrder editable in Studio canvas mode when setup closes or CLOSE is clicked in summary preview', async () => {
    const wrapper = mount(EngravingOrderWidget, {
      props: {
        widgetProps: {
          ...createDefaultEngravingOrderProps(),
          editorPreviewStep: 'summary'
        },
        isLive: false,
        isSelected: true,
        isSetupOpen: false
      }
    });

    // When setup sidebar is closed, the order sheet modal must NOT cover the widget on canvas
    expect(wrapper.text()).not.toContain('YOUR ORDER');

    // Opening setup with Order Sheet preview selected shows the sheet + CLOSE button
    await wrapper.setProps({ isSetupOpen: true });
    expect(wrapper.text()).toContain('YOUR ORDER');
    const closeBtn = wrapper.findAll('button').find(b => b.text().trim() === 'CLOSE');
    expect(closeBtn).toBeTruthy();

    await closeBtn!.trigger('click');
    expect(wrapper.emitted('exit-preview')).toBeTruthy();
  });

  it('auto-promotes FIFO engraving queue across 1 and 2 stations without double-assigning', () => {
    const mkRow = (
      id: string,
      queueNumber: number,
      queueStatus: string,
      checkedInAt: string | null,
      extra: Record<string, any> = {}
    ) => ({
      id,
      status: 'registered',
      duplicate_of: null,
      queue_number: queueNumber,
      queue_status: queueStatus,
      checked_in_at: checkedInAt,
      checked_out_at: null,
      created_at: checkedInAt || '2026-12-15T10:00:00Z',
      form_data: { [ENGRAVING_KEY]: [{ id: '1', text: 'TEST', fontId: 'font-1', fontName: 'Lato Heavy' }] },
      ...extra
    });

    // 1-station mode: oldest dropped-off guest auto-promotes to engraving
    const rows1 = [
      mkRow('g2', 2, 'admitted', '2026-12-15T10:05:00Z'),
      mkRow('g1', 1, 'admitted', '2026-12-15T10:01:00Z'),
      mkRow('g3', 3, 'waiting', null) // not dropped off yet
    ];
    expect(pickNextServiceEngravingIds(rows1, { stations: 1, isServiceFlow: true })).toEqual(['g1']);

    // Once g1 is engraving in 1-station mode, no one else promotes until g1 is Ready
    const rows2 = [
      mkRow('g1', 1, 'engraving', '2026-12-15T10:01:00Z'),
      mkRow('g2', 2, 'admitted', '2026-12-15T10:05:00Z')
    ];
    expect(pickNextServiceEngravingIds(rows2, { stations: 1, isServiceFlow: true })).toEqual([]);

    // In 2-station mode, g2 immediately fills station 2 while g1 is engraving!
    expect(pickNextServiceEngravingIds(rows2, { stations: 2, isServiceFlow: true })).toEqual(['g2']);

    // When g1 is marked ready_pickup, g2 (oldest admitted) auto-promotes, skipping declined/duplicates/checked-out
    const rows3 = [
      mkRow('g1', 1, 'ready_pickup', '2026-12-15T10:01:00Z'),
      mkRow('g_declined', 2, 'admitted', '2026-12-15T10:02:00Z', { status: 'declined' }),
      mkRow('g_dup', 3, 'admitted', '2026-12-15T10:03:00Z', { duplicate_of: 'g1' }),
      mkRow('g_out', 4, 'admitted', '2026-12-15T10:04:00Z', { checked_out_at: '2026-12-15T10:10:00Z' }),
      mkRow('g5', 5, 'admitted', '2026-12-15T10:05:00Z'),
      mkRow('g6', 6, 'admitted', '2026-12-15T10:06:00Z')
    ];
    expect(pickNextServiceEngravingIds(rows3, { stations: 1, isServiceFlow: true })).toEqual(['g5']);
    expect(pickNextServiceEngravingIds(rows3, { stations: 2, isServiceFlow: true })).toEqual(['g5', 'g6']);
  });

  it('mounts DoorScanner cleanly on an engraving campaign and defaults to In Process without lookup keypad', () => {
    setActivePinia(createPinia());
    const nowIso = new Date().toISOString();
    const wrapper = mount(DoorScanner, {
      props: {
        pageIds: ['page-engraving'],
        operator: 'Engraver 1',
        rows: [
          {
            id: 'sub-1',
            page_id: 'page-engraving',
            ticket_code: 'STN-001',
            status: 'registered',
            queue_number: 1,
            queue_status: 'engraving',
            checked_in_at: nowIso,
            checked_out_at: null,
            created_at: nowIso,
            form_data: {
              fullName: 'Alvin Oh',
              email: 'alvin@example.com',
              [ENGRAVING_KEY]: [{ id: '1', text: 'ALVIN', fontId: 'font-5', fontName: 'BlackJack', note: 'Quencher 40oz' }]
            }
          } as any
        ]
      }
    });

    expect(wrapper.text()).toContain('In Process');
    expect(wrapper.text()).toContain('Alvin Oh');
    expect(wrapper.text()).toContain('Engraving');
    expect(wrapper.text()).not.toContain('Machines');
    wrapper.unmount();
  });

  it('auto-assigns 10 orders across 4 gate scanners (1->1, 2->2, 3->3, 4->4) and gives order #5 to Scanner 3 when #3 finishes', () => {
    const stations = [
      { id: 'gate-1', label: 'Tab 1' },
      { id: 'gate-2', label: 'Tab 2' },
      { id: 'gate-3', label: 'Tab 3' },
      { id: 'gate-4', label: 'Tab 4' }
    ];
    const mk = (n: number, queueStatus = 'admitted', station?: { id: string; label: string }) => ({
      id: `order-${n}`,
      status: 'registered',
      duplicate_of: null,
      queue_number: n,
      queue_status: queueStatus,
      checked_in_at: `2026-12-16T03:${String(n).padStart(2, '0')}:00Z`,
      checked_out_at: null,
      created_at: `2026-12-16T02:${String(n).padStart(2, '0')}:00Z`,
      form_data: {
        [ENGRAVING_KEY]: [{ id: '1', text: `ITEM${n}`, fontId: 'font-1', fontName: 'Lato Heavy' }],
        ...(station ? { _assigned_station_id: station.id, _assigned_station: station.label } : {})
      }
    });

    // Step 1: 10 orders dropped off -> first 4 auto-assigned to Tab 1..Tab 4
    const initial10 = Array.from({ length: 10 }, (_, i) => mk(i + 1, 'admitted'));
    const firstBatch = assignServiceEngravingStations(initial10, stations, { isServiceFlow: true });
    expect(firstBatch).toEqual([
      { rowId: 'order-1', stationId: 'gate-1', stationLabel: 'Tab 1', needsStatusPromotion: true },
      { rowId: 'order-2', stationId: 'gate-2', stationLabel: 'Tab 2', needsStatusPromotion: true },
      { rowId: 'order-3', stationId: 'gate-3', stationLabel: 'Tab 3', needsStatusPromotion: true },
      { rowId: 'order-4', stationId: 'gate-4', stationLabel: 'Tab 4', needsStatusPromotion: true }
    ]);

    // Step 2: Scanner 3 marks order #3 as ready_pickup -> order #5 auto-assigned to Tab 3!
    const afterTab3Ready = [
      mk(1, 'engraving', stations[0]),
      mk(2, 'engraving', stations[1]),
      mk(3, 'ready_pickup', stations[2]),
      mk(4, 'engraving', stations[3]),
      ...Array.from({ length: 6 }, (_, i) => mk(i + 5, 'admitted'))
    ];
    const nextBatch = assignServiceEngravingStations(afterTab3Ready, stations, {
      isServiceFlow: true,
      preferredStationId: 'gate-3'
    });
    expect(nextBatch).toEqual([
      { rowId: 'order-5', stationId: 'gate-3', stationLabel: 'Tab 3', needsStatusPromotion: true }
    ]);
  });

  it('scopes Gate Scanner In Process strictly to its own tab while All tab shows all orders + Done + tab badges', async () => {
    setActivePinia(createPinia());
    const nowIso = new Date().toISOString();
    const wrapper = mount(DoorScanner, {
      props: {
        pageIds: ['page-engraving'],
        operator: 'Engraver 1 · Tab 1',
        stationId: 'gate-1',
        stationLabel: 'Tab 1',
        hasEngravingWidget: true,
        rows: [
          {
            id: 'ord-6',
            page_id: 'page-engraving',
            ticket_code: 'STN-006',
            status: 'registered',
            queue_number: 6,
            queue_status: 'engraving',
            checked_in_at: nowIso,
            checked_out_at: null,
            created_at: nowIso,
            form_data: {
              fullName: 'Guest Six',
              _assigned_station_id: 'gate-1',
              _assigned_station: 'Tab 1',
              [ENGRAVING_KEY]: [{ id: '1', text: 'SIX', fontId: 'font-1', fontName: 'Lato Heavy' }]
            }
          },
          {
            id: 'ord-1',
            page_id: 'page-engraving',
            ticket_code: 'STN-001',
            status: 'registered',
            queue_number: 1,
            queue_status: 'ready_pickup',
            checked_in_at: nowIso,
            checked_out_at: null,
            created_at: nowIso,
            form_data: {
              fullName: 'Guest One',
              _assigned_station_id: 'gate-1',
              _assigned_station: 'Tab 1',
              [ENGRAVING_KEY]: [{ id: '1', text: 'ONE', fontId: 'font-1', fontName: 'Lato Heavy' }]
            }
          },
          {
            id: 'ord-4',
            page_id: 'page-engraving',
            ticket_code: 'STN-004',
            status: 'registered',
            queue_number: 4,
            queue_status: 'engraving',
            checked_in_at: nowIso,
            checked_out_at: null,
            created_at: nowIso,
            form_data: {
              fullName: 'Guest Four TabTwo',
              _assigned_station_id: 'gate-2',
              _assigned_station: 'Tab 2',
              [ENGRAVING_KEY]: [{ id: '1', text: 'FOUR', fontId: 'font-1', fontName: 'Lato Heavy' }]
            }
          },
          {
            id: 'ord-2',
            page_id: 'page-engraving',
            ticket_code: 'STN-002',
            status: 'registered',
            queue_number: 2,
            queue_status: 'completed',
            checked_in_at: nowIso,
            checked_out_at: nowIso,
            created_at: nowIso,
            form_data: {
              fullName: 'Guest Two Done',
              _assigned_station_id: 'gate-3',
              _assigned_station: 'Tab 3',
              [ENGRAVING_KEY]: [{ id: '1', text: 'TWO', fontId: 'font-1', fontName: 'Lato Heavy' }]
            }
          }
        ] as any
      }
    });

    // Default In Process tab on Tab 1 shows Guest Six in the Spotlight Active Order card + Guest One as Waiting Pickup (NOT a black Pick Up button!)
    const panel = wrapper.get('[data-testid="scanner-orders-panel"]');
    const spotlight = wrapper.get('[data-testid="spotlight-active-order"]');
    expect(spotlight.text()).toContain('Your Active Order');
    expect(spotlight.text()).toContain('Guest Six');
    expect(spotlight.text()).toContain('Ready for Pickup');
    expect(panel.text()).toContain('Guest One');
    expect(panel.text()).toContain('Waiting Pickup');
    expect(panel.text()).not.toContain('Pick Up');
    expect(panel.text()).not.toContain('Guest Four TabTwo');
    expect(panel.text()).not.toContain('Guest Two Done');

    // Clicking All [4] tab shows every order including Tab 2's engraving and Tab 3's Done order
    const allTabBtn = wrapper.findAll('button').find(b => b.text().includes('All') && b.text().includes('4'));
    expect(allTabBtn).toBeTruthy();
    await allTabBtn!.trigger('click');

    expect(panel.text()).toContain('Guest Four TabTwo');
    expect(panel.text()).toContain('Tab 2');
    expect(panel.text()).toContain('Guest Two Done');
    expect(panel.text()).toContain('Done · Tab 3');
    wrapper.unmount();
  });

  it('skips paused (On Break) stations and routes orders only to remaining active stations', () => {
    const activeOnly = [
      { id: 'gate-1', label: 'Tab 1' },
      { id: 'gate-2', label: 'Tab 2' },
      { id: 'gate-4', label: 'Tab 4' }
    ]; // Tab 3 is On Break!
    const mk = (n: number, queueStatus = 'admitted', station?: { id: string; label: string }) => ({
      id: `order-${n}`,
      status: 'registered',
      duplicate_of: null,
      queue_number: n,
      queue_status: queueStatus,
      checked_in_at: `2026-12-16T03:${String(n).padStart(2, '0')}:00Z`,
      checked_out_at: null,
      created_at: `2026-12-16T02:${String(n).padStart(2, '0')}:00Z`,
      form_data: {
        [ENGRAVING_KEY]: [{ id: '1', text: `ITEM${n}`, fontId: 'font-1', fontName: 'Lato Heavy' }],
        ...(station ? { _assigned_station_id: station.id, _assigned_station: station.label } : {})
      }
    });

    // Tab 3 released order #3 back to `admitted` (keeping earliest checked_in_at) while Tab 1 & 2 are busy and Tab 4 is free:
    const rows = [
      mk(1, 'engraving', activeOnly[0]),
      mk(2, 'engraving', activeOnly[1]),
      mk(3, 'admitted'), // released by Tab 3 — oldest timestamp!
      mk(5, 'admitted')
    ];
    const reassigned = assignServiceEngravingStations(rows, activeOnly, { isServiceFlow: true, allowZeroStations: true });
    expect(reassigned).toEqual([
      { rowId: 'order-3', stationId: 'gate-4', stationLabel: 'Tab 4', needsStatusPromotion: true }
    ]);

    // When ALL stations are On Break (`activeOnly = []`), no order gets assigned
    expect(assignServiceEngravingStations(rows, [], { isServiceFlow: true, allowZeroStations: true })).toEqual([]);
  });

  it('gateGuard scrubSubmission keeps Engraving Order, queue_number, and queue_status while stripping PII', () => {
    const items = [{ id: '1', text: 'RAISSA', fontId: 'font-5', fontName: 'BlackJack', note: 'Quencher 40oz' }];
    const scrubbed = scrubSubmission({
      id: 'sub-9',
      page_id: 'page-engraving',
      brand_slug: 'stanley',
      submission_type: 'queue',
      status: 'registered',
      ticket_code: 'STN-HFW',
      queue_number: 3,
      queue_status: 'engraving',
      party_size: 1,
      checked_in_at: '2026-12-16T03:00:00Z',
      checked_in_by: 'Gate 1',
      checked_out_at: null,
      created_at: '2026-12-16T02:55:00Z',
      duplicate_of: null,
      form_data: {
        fullName: 'Alvin Oh',
        email: 'alvin@example.com',
        'WhatsApp Number': '6281277208270',
        [ENGRAVING_KEY]: items
      }
    });

    expect(scrubbed.queue_number).toBe(3);
    expect(scrubbed.queue_status).toBe('engraving');
    expect(scrubbed.form_data[ENGRAVING_KEY]).toEqual(items);
    expect(scrubbed.form_data['WhatsApp Number']).toBe('8270');
    expect(scrubbed.form_data.email).toBeUndefined();
  });

  it('handles object/array Access Valid For without [object Object] or false WRONG DAY rejections', () => {
    const today = new Date('2026-12-16T11:52:00+07:00');
    const rowWithObjectAccess = {
      id: 'sub-obj-1',
      page_id: 'page-engraving',
      status: 'registered',
      created_at: '2026-12-16T04:10:00.000Z',
      form_data: {
        fullName: 'Alvin Oh Testing',
        'Access Valid For': [{ label: 'I have read and agreed.' }]
      }
    } as any;

    const extracted = extractSubmissionDate(rowWithObjectAccess);
    expect(extracted).not.toContain('[object Object]');
    expect(isSubmissionForToday(rowWithObjectAccess, today)).toBe(true);

    const rowWithDateObj = {
      id: 'sub-obj-2',
      page_id: 'page-engraving',
      status: 'registered',
      created_at: '2026-12-15T04:10:00.000Z',
      form_data: {
        fullName: 'Alvin Oh Day 2',
        'Access Valid For': [{ label: 'Daily Rolling Pass', sublabel: '16 Dec 2026' }]
      }
    } as any;
    expect(extractSubmissionDate(rowWithDateObj)).toContain('16 Dec 2026');
    expect(isSubmissionForToday(rowWithDateObj, today)).toBe(true);
  });

  it('renders 1-Host Engraving Line mode cleanly when doorFlowMode is service_line without breaking Drop-Off mode', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          enabled: true,
          rules: {
            door: { doorFlowMode: 'service_line', venueCapEnabled: false },
            queue: { enabled: true }
          }
        }
      })
    })) as any;

    try {
      const nowIso = new Date().toISOString();
      const wrapper = mount(DoorScanner, {
        props: {
          pageIds: ['page-engraving-line'],
          operator: 'Line Host',
          stationId: 'gate-host',
          stationLabel: 'Host',
          hasEngravingWidget: true,
          rows: [
            {
              id: 'line-1',
              page_id: 'page-engraving-line',
              ticket_code: 'STN-L01',
              status: 'registered',
              queue_number: 1,
              queue_status: 'engraving',
              checked_in_at: nowIso,
              checked_out_at: null,
              created_at: nowIso,
              form_data: {
                fullName: 'Alvin At Engraver',
                [ENGRAVING_KEY]: [{ id: '1', text: 'ALVIN', fontId: 'font-5', fontName: 'BlackJack', note: 'Quencher 40oz' }]
              }
            },
            {
              id: 'line-2',
              page_id: 'page-engraving-line',
              ticket_code: 'STN-L02',
              status: 'registered',
              queue_number: 2,
              queue_status: 'admitted',
              checked_in_at: nowIso,
              checked_out_at: null,
              created_at: nowIso,
              form_data: {
                fullName: 'Sarah Waiting Line',
                [ENGRAVING_KEY]: [{ id: '1', text: 'SARAH', fontId: 'font-1', fontName: 'Lato Heavy' }]
              }
            }
          ] as any
        }
      });

      // Wait for loadCapacitySettings() promise to settle
      await new Promise(resolve => setTimeout(resolve, 20));
      await wrapper.vm.$nextTick();

      expect(wrapper.text()).toContain('Engraving Line');
      expect(wrapper.text()).toContain('In Line');
      const summary = wrapper.get('[data-testid="service-line-summary"]');
      expect(summary.text()).toContain('1-Host Mode');
      expect(summary.text()).toContain('1 Now Engraving');
      expect(summary.text()).toContain('1 waiting in line');

      const panel = wrapper.get('[data-testid="scanner-orders-panel"]');
      expect(panel.text()).toContain('Alvin At Engraver');
      expect(panel.text()).toContain('Sarah Waiting Line');
      expect(panel.text()).toContain('Now Engraving');
      expect(panel.text()).toContain('Done');
      // Zero multi-tab or printer clutter in 1-Host Line Mode
      expect(panel.text()).not.toContain('Active Tabs');
      expect(panel.text()).not.toContain('Ready for Pickup');
      expect(panel.text()).not.toContain('Waiting Pickup');
      wrapper.unmount();
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('mounts MobileArtboard cleanly on a LiveQueuePass page with MenuCatalog (zero TDZ crash & single phase-aware CTA)', () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const menuPage = {
      id: 'page-menu',
      title: 'Menu',
      widget_tree: [{ id: 'w-menu', type: 'MenuCatalog', props: { wishlistEnabled: true, items: [] } }]
    } as any;
    const passPage = {
      id: 'page-pass',
      title: 'Live Queue Pass',
      widget_tree: [
        {
          id: 'w-pass',
          type: 'LiveQueuePass',
          props: { passMode: 'queue', previewState: 'calling', sampleQueueNumber: 42, sampleCalledNumber: 42 }
        }
      ]
    } as any;

    const wrapper = mount(MobileArtboard, {
      props: {
        page: passPage,
        pageIndex: 1,
        campaignPages: [menuPage, passPage]
      },
      global: { plugins: [pinia] }
    });

    expect(wrapper.text()).toContain("IT'S YOUR TURN");
    expect(wrapper.text()).toContain('#042');
    expect(wrapper.text()).toContain('PASS DETAILS');
    expect(wrapper.text()).not.toContain('Pass details');
    expect(wrapper.text()).not.toContain('Add to Apple Wallet');
    expect(wrapper.text()).not.toContain("BROWSE TODAY'S MENU");
    wrapper.unmount();

    // Waiting with MenuCatalog shows inline BROWSE TODAY'S MENU under queue status numbers + unified sticky PASS DETAILS at bottom
    const menuWaitingPage = {
      id: 'page-menu-wait',
      title: 'Live Queue Pass',
      widget_tree: [
        {
          id: 'w-menu-wait',
          type: 'LiveQueuePass',
          props: { passMode: 'queue', previewState: 'green', sampleQueueNumber: 42, sampleCalledNumber: 23 }
        }
      ]
    } as any;
    const menuWaitWrapper = mount(MobileArtboard, {
      props: { page: menuWaitingPage, pageIndex: 1, campaignPages: [menuPage, menuWaitingPage] },
      global: { plugins: [pinia] }
    });
    expect(menuWaitWrapper.text()).toContain("BROWSE TODAY'S MENU");
    expect(menuWaitWrapper.text()).toContain('PASS DETAILS');
    expect(menuWaitWrapper.text()).not.toContain('PASS & QR DETAILS');
    menuWaitWrapper.unmount();

    // Standard LiveQueuePass (no MenuCatalog, no Engraving) uses the exact same unified sticky PASS DETAILS button
    const stdWaitingPage = {
      id: 'page-std-wait',
      title: 'Live Queue Pass',
      widget_tree: [
        {
          id: 'w-std-wait',
          type: 'LiveQueuePass',
          props: { passMode: 'queue', previewState: 'green', sampleQueueNumber: 42, sampleCalledNumber: 23 }
        }
      ]
    } as any;
    const stdWaitWrapper = mount(MobileArtboard, {
      props: { page: stdWaitingPage, pageIndex: 0, campaignPages: [stdWaitingPage] },
      global: { plugins: [pinia] }
    });
    expect(stdWaitWrapper.text()).toContain('PASS DETAILS');
    expect(stdWaitWrapper.text()).not.toContain('PASS & QR DETAILS');
    stdWaitWrapper.unmount();

    // Expired LiveQueuePass still keeps RE-GENERATE QUEUE NUMBER as the bottom primary action
    const stdExpiredPage = {
      id: 'page-std-exp',
      title: 'Live Queue Pass',
      widget_tree: [
        {
          id: 'w-std-exp',
          type: 'LiveQueuePass',
          props: { passMode: 'queue', previewState: 'red', sampleQueueNumber: 42, sampleCalledNumber: 45 }
        }
      ]
    } as any;
    const stdExpWrapper = mount(MobileArtboard, {
      props: { page: stdExpiredPage, pageIndex: 0, campaignPages: [stdExpiredPage] },
      global: { plugins: [pinia] }
    });
    expect(stdExpWrapper.text()).toContain('RE-GENERATE QUEUE NUMBER');
    stdExpWrapper.unmount();
  });
});
