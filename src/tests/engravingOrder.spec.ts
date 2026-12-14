// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EngravingOrderWidget from '../components/editor/widgets/EngravingOrderWidget.vue';
import {
  ENGRAVING_PRESET_FONTS,
  createDefaultEngravingOrderProps,
  sanitizeEngravingText,
  parseEngravingOrder,
  formatEngravingOrderExport
} from '../utils/engravingDefaults.ts';
import { publicEntry, ENGRAVING_KEY } from '../../server/src/submissionHelpers.ts';

describe('EngravingOrder widget & helpers', () => {
  it('sanitizes engraving text while preserving capitalization and enforcing maxChars', () => {
    expect(sanitizeEngravingText('RAISSA', { maxChars: 7 })).toBe('RAISSA');
    expect(sanitizeEngravingText('Sara707', { maxChars: 7 })).toBe('Sara707');
    expect(sanitizeEngravingText('STANLEY123', { maxChars: 7 })).toBe('STANLEY');
    expect(sanitizeEngravingText('Alvin🔥✨', { maxChars: 7 })).toBe('Alvin');
    expect(sanitizeEngravingText('A B', { maxChars: 7, allowSpaces: false })).toBe('AB');
    expect(sanitizeEngravingText('Sara707', { maxChars: 7, allowNumbers: false })).toBe('Sara');
  });

  it('parses and formats engraving orders cleanly for Hub & CSV export', () => {
    const raw = [
      { id: '1', text: 'RAISSA', fontId: 'font-1', fontName: 'Classic Sans', fontFamily: ENGRAVING_PRESET_FONTS[0].fontFamily },
      { id: '2', text: 'Alvin', fontId: 'font-3', fontName: 'Casual Script', fontFamily: ENGRAVING_PRESET_FONTS[2].fontFamily }
    ];
    const parsed = parseEngravingOrder(raw);
    expect(parsed).toHaveLength(2);
    expect(formatEngravingOrderExport(parsed)).toBe('1. RAISSA [Classic Sans] | 2. Alvin [Casual Script]');
  });

  it('preserves Engraving Order inside server publicEntry() for Live Queue Pass hydration', () => {
    const items = [
      { id: '1', text: 'RAISSA', fontId: 'font-1', fontName: 'Classic Sans', fontFamily: ENGRAVING_PRESET_FONTS[0].fontFamily }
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

  it('supports multi-item engraving builder -> summary -> confirm flow', async () => {
    const wrapper = mount(EngravingOrderWidget, {
      props: {
        widgetProps: createDefaultEngravingOrderProps(),
        isLive: true
      }
    });

    const input = wrapper.find('input[type="text"]');
    await input.setValue('RAISSA');

    // Click ENGRAVE ANOTHER ITEM
    const buttons1 = wrapper.findAll('button');
    const addAnotherBtn = buttons1.find(b => b.text().includes('ENGRAVE ANOTHER ITEM'));
    expect(addAnotherBtn).toBeTruthy();
    await addAnotherBtn!.trigger('click');

    // Select 3rd font (Casual Script) and enter second item
    const fontButtons = wrapper.findAll('button[aria-pressed]');
    expect(fontButtons).toHaveLength(5);
    await fontButtons[2].trigger('click');
    await wrapper.find('input[type="text"]').setValue('Alvin');

    // Click SUBMIT to go to YOUR SUMMARY
    const submitBtn = wrapper.findAll('button').find(b => b.text().includes('SUBMIT'));
    expect(submitBtn).toBeTruthy();
    await submitBtn!.trigger('click');

    expect(wrapper.text()).toContain('YOUR SUMMARY');
    expect(wrapper.text()).toContain('RAISSA');
    expect(wrapper.text()).toContain('Alvin');

    // Click CONFIRM and assert emitted payload
    const confirmBtn = wrapper.findAll('button').find(b => b.text().includes('CONFIRM'));
    expect(confirmBtn).toBeTruthy();
    await confirmBtn!.trigger('click');

    const confirmEvents = wrapper.emitted('confirm');
    expect(confirmEvents).toBeTruthy();
    expect(confirmEvents![0][0]).toHaveLength(2);
    expect((confirmEvents![0][0] as any)[0]).toMatchObject({ text: 'RAISSA', fontId: 'font-1' });
    expect((confirmEvents![0][0] as any)[1]).toMatchObject({ text: 'Alvin', fontId: 'font-3' });
  });
});
