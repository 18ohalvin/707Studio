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

    // Click ENGRAVE ANOTHER ITEM from order sheet
    const addAnotherBtn = wrapper.findAll('button').find(b => b.text().includes('ENGRAVE ANOTHER ITEM'));
    expect(addAnotherBtn).toBeTruthy();
    await addAnotherBtn!.trigger('click');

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
});
