import type { EngravingFontOption, EngravingOrderItem, EngravingOrderProps } from '../types/editor.ts';

/**
 * The 5 fixed engraving preset fonts:
 * Lato Heavy, Lobster, Caveat, Pinyon Script (Google Fonts) + BlackJack (custom script with Yellowtail fallback).
 * To host the authentic BlackJack .woff2/.ttf locally, drop it in public/fonts/ and add @font-face in src/styles/main.css.
 */
export const ENGRAVING_PRESET_FONTS: readonly EngravingFontOption[] = [
  {
    id: 'font-1',
    name: 'Lato Heavy',
    fontFamily: "'Lato', 'Inter', sans-serif",
    fontWeight: 900,
    fontStyle: 'normal',
    letterSpacing: '0.05em',
    previewScale: 0.98,
    summaryScale: 0.92
  },
  {
    id: 'font-2',
    name: 'Lobster',
    fontFamily: "'Lobster', cursive",
    fontWeight: 400,
    fontStyle: 'normal',
    letterSpacing: '0.01em',
    previewScale: 1.06,
    summaryScale: 1.06
  },
  {
    id: 'font-3',
    name: 'Caveat',
    fontFamily: "'Caveat', cursive",
    fontWeight: 700,
    fontStyle: 'normal',
    letterSpacing: '0.01em',
    previewScale: 1.22,
    summaryScale: 1.18
  },
  {
    id: 'font-4',
    name: 'Pinyon Script',
    fontFamily: "'Pinyon Script', cursive",
    fontWeight: 400,
    fontStyle: 'normal',
    letterSpacing: '0.01em',
    previewScale: 1.32,
    summaryScale: 1.28
  },
  {
    id: 'font-5',
    name: 'BlackJack',
    fontFamily: "'BlackJack', 'Yellowtail', cursive",
    fontWeight: 400,
    fontStyle: 'normal',
    letterSpacing: '0.01em',
    previewScale: 1.14,
    summaryScale: 1.12
  }
] as const;

export const ENGRAVING_SAMPLE_ITEMS: EngravingOrderItem[] = [
  { id: 'sample-1', text: 'RAISSA', fontId: 'font-1', fontName: 'Lato Heavy', fontFamily: ENGRAVING_PRESET_FONTS[0].fontFamily, note: 'Quencher 40oz · Obsidian' },
  { id: 'sample-2', text: 'Alvin', fontId: 'font-3', fontName: 'Caveat', fontFamily: ENGRAVING_PRESET_FONTS[2].fontFamily, note: 'IceFlow 30oz · Rose Quartz' },
  { id: 'sample-3', text: 'Odel', fontId: 'font-4', fontName: 'Pinyon Script', fontFamily: ENGRAVING_PRESET_FONTS[3].fontFamily },
  { id: 'sample-4', text: 'Sara707', fontId: 'font-2', fontName: 'Lobster', fontFamily: ENGRAVING_PRESET_FONTS[1].fontFamily },
  { id: 'sample-5', text: 'Vian', fontId: 'font-5', fontName: 'BlackJack', fontFamily: ENGRAVING_PRESET_FONTS[4].fontFamily }
];

export function createDefaultEngravingOrderProps(): EngravingOrderProps {
  const defaultTitle = 'ADD YOUR OWN TWIST. CUSTOM ENGRAVING STARTS HERE.';
  return {
    title: defaultTitle,
    headline: defaultTitle,
    subtitle: '',
    titleTypographyStyle: 'heading-3',
    headerAlign: 'center',
    previewPlaceholder: 'STANLEY',
    inputPlaceholder: '',
    showNoteInput: true,
    notePlaceholder: 'Product / Note for Engraver (e.g. Black Tumbler)',
    fontPickerLabel: 'Choose your font',
    summaryTitle: 'YOUR ORDER',
    addAnotherLabel: 'ENGRAVE ANOTHER ITEM',
    submitLabel: 'REVIEW',
    confirmLabel: 'CONFIRM',
    returnLabel: 'RETURN',
    primaryButtonVariant: 'black',
    primaryButtonColor: '#0D72CB',
    secondaryButtonVariant: 'ghost',
    secondaryButtonColor: '#0D72CB',
    positionMode: 'sticky-bottom',
    maxChars: 7,
    maxItems: 10,
    allowSpaces: true,
    allowNumbers: true,
    editorPreviewStep: 'configure',
    actionType: 'submit',
    targetPageId: ''
  };
}

export function resolveEngravingFonts(overrides?: Record<string, string>): EngravingFontOption[] {
  return ENGRAVING_PRESET_FONTS.map(f => ({
    ...f,
    name: (overrides?.[f.id] || '').trim() || f.name
  }));
}

export function resolveEngravingFont(fontId?: string | null, overrides?: Record<string, string>): EngravingFontOption {
  const fonts = resolveEngravingFonts(overrides);
  return fonts.find(f => f.id === fontId) || fonts[0];
}

/**
 * Strips emojis and unsupported control/unicode symbols that laser engraver
 * fonts cannot render, while respecting maxChars and optional space/number rules.
 */
export function sanitizeEngravingText(
  raw: string,
  opts: { maxChars?: number; allowSpaces?: boolean; allowNumbers?: boolean } = {}
): string {
  const maxChars = Math.max(1, Math.min(40, Number(opts.maxChars) || 7));
  const allowSpaces = opts.allowSpaces !== false;
  const allowNumbers = opts.allowNumbers !== false;
  let cleaned = String(raw || '')
    .replace(/[\r\n\t]+/g, ' ')
    // Allow Latin letters, accented Latin letters, digits, spaces, and basic safe punctuation
    .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9 .&'/-]/g, '');
  if (!allowNumbers) cleaned = cleaned.replace(/[0-9]/g, '');
  if (!allowSpaces) cleaned = cleaned.replace(/\s+/g, '');
  else cleaned = cleaned.replace(/\s{2,}/g, ' ');
  return cleaned.slice(0, maxChars);
}

export function sanitizeEngravingNote(raw: string): string {
  return String(raw || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .slice(0, 80);
}

/** Safely parses Engraving Order items from submission form_data (handles both array and JSON string). */
export function parseEngravingOrder(raw: unknown): EngravingOrderItem[] {
  let list: any[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string' && raw.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  return list
    .map((entry: any, idx: number): EngravingOrderItem | null => {
      if (!entry || typeof entry !== 'object') return null;
      const text = String(entry.text || '').trim();
      if (!text) return null;
      const preset = resolveEngravingFont(entry.fontId);
      const note = sanitizeEngravingNote(String(entry.note || '')).trim();
      return {
        id: String(entry.id || `eng_${idx + 1}`),
        text,
        fontId: String(entry.fontId || preset.id),
        fontName: String(entry.fontName || preset.name),
        fontFamily: String(entry.fontFamily || preset.fontFamily),
        ...(note ? { note } : {})
      };
    })
    .filter((item): item is EngravingOrderItem => item !== null);
}

/** Compact single-line summary for table cells and tooltips. */
export function formatEngravingOrderCompact(items: EngravingOrderItem[]): string {
  if (!items.length) return '';
  return items.map(item => `${item.text} (${item.fontName}${item.note ? ` · ${item.note}` : ''})`).join(', ');
}

/** Structured multi-item string for CSV/Excel export & operator clipboard. */
export function formatEngravingOrderExport(items: EngravingOrderItem[]): string {
  if (!items.length) return '';
  return items.map((item, idx) => `${idx + 1}. ${item.text} [${item.fontName}]${item.note ? ` — ${item.note}` : ''}`).join(' | ');
}
