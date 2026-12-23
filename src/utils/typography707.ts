/**
 * 707 Design System — Single Source of Truth for Campaign Page Typography.
 *
 * Strictly maps every widget & sidebar preset to the canonical Tailwind fontSize
 * tokens in `tailwind.config.js`:
 *   display-h1   -> 28px / 34px (font-medium)
 *   heading-h2   -> 22px / 28px (font-medium)
 *   heading-h3   -> 18px / 24px (font-medium)
 *   subtext-lead -> 16px / 22px (font-medium)
 *   bodytext     -> 14px / 20px (font-normal | font-medium)
 *   caption      -> 12px / 16px (font-normal)
 *   legal-micro  -> 11px / 14px (font-normal)
 *
 * Legacy saved IDs (`headline-1`, `heading-1`, `h1`, `h2`, `h3`, `heading-4`,
 * `body-text-bold`) normalize seamlessly so zero existing campaigns break.
 */

export type Typography707Id =
  | 'display-h1'
  | 'heading-2'
  | 'heading-3'
  | 'subtext-lead'
  | 'body-text-medium'
  | 'body-text'
  | 'caption'
  | 'legal-micro';

export interface Typography707Option {
  id: Typography707Id;
  /** Legacy alias written alongside `id` when backward compatibility is helpful */
  legacyAliases: string[];
  labelEn: string;
  labelId: string;
  sizePx: number;
  lineHeightPx: number;
  sizeLabel: string;
  descEn: string;
  descId: string;
  tokenClass: string;
  weightClass: string;
}

export const TYPOGRAPHY_707_SCALE: Typography707Option[] = [
  {
    id: 'display-h1',
    legacyAliases: ['display-h1', 'headline-1', 'heading-1', 'h1'],
    labelEn: 'Display',
    labelId: 'Display',
    sizePx: 28,
    lineHeightPx: 34,
    sizeLabel: '28px',
    descEn: 'Primary hero & cover title',
    descId: 'Judul utama halaman pembuka',
    tokenClass: 'text-display-h1',
    weightClass: 'font-medium'
  },
  {
    id: 'heading-2',
    legacyAliases: ['heading-2', 'heading-h2', 'h2'],
    labelEn: 'Heading 2',
    labelId: 'Judul 2',
    sizePx: 22,
    lineHeightPx: 28,
    sizeLabel: '22px',
    descEn: 'Section headline',
    descId: 'Judul bagian utama',
    tokenClass: 'text-heading-h2',
    weightClass: 'font-medium'
  },
  {
    id: 'heading-3',
    legacyAliases: ['heading-3', 'heading-h3', 'h3'],
    labelEn: 'Heading 3',
    labelId: 'Judul 3',
    sizePx: 18,
    lineHeightPx: 24,
    sizeLabel: '18px',
    descEn: 'Widget & module title',
    descId: 'Judul widget & modul',
    tokenClass: 'text-heading-h3',
    weightClass: 'font-medium'
  },
  {
    id: 'subtext-lead',
    legacyAliases: ['subtext-lead', 'lead'],
    labelEn: 'Lead',
    labelId: 'Pengantar',
    sizePx: 16,
    lineHeightPx: 22,
    sizeLabel: '16px',
    descEn: 'Intro copy & highlighted lead',
    descId: 'Teks pengantar & subjudul tegas',
    tokenClass: 'text-subtext-lead',
    weightClass: 'font-medium'
  },
  {
    id: 'body-text-medium',
    legacyAliases: ['body-text-medium', 'body-text-bold', 'heading-4', 'h4'],
    labelEn: 'Body Medium',
    labelId: 'Isi Medium',
    sizePx: 14,
    lineHeightPx: 20,
    sizeLabel: '14px',
    descEn: 'Emphasized body & option labels',
    descId: 'Teks isi tebal & label pilihan',
    tokenClass: 'text-bodytext',
    weightClass: 'font-medium'
  },
  {
    id: 'body-text',
    legacyAliases: ['body-text', 'bodytext'],
    labelEn: 'Body',
    labelId: 'Isi',
    sizePx: 14,
    lineHeightPx: 20,
    sizeLabel: '14px',
    descEn: 'Standard readable paragraph',
    descId: 'Paragraf standar yang nyaman dibaca',
    tokenClass: 'text-bodytext',
    weightClass: 'font-normal'
  },
  {
    id: 'caption',
    legacyAliases: ['caption'],
    labelEn: 'Caption',
    labelId: 'Keterangan',
    sizePx: 12,
    lineHeightPx: 16,
    sizeLabel: '12px',
    descEn: 'Helper notes & supporting metadata',
    descId: 'Catatan singkat & informasi tambahan',
    tokenClass: 'text-caption',
    weightClass: 'font-normal'
  },
  {
    id: 'legal-micro',
    legacyAliases: ['legal-micro', 'micro'],
    labelEn: 'Legal Micro',
    labelId: 'Catatan Kecil',
    sizePx: 11,
    lineHeightPx: 14,
    sizeLabel: '11px',
    descEn: 'Footnotes, terms & fine print',
    descId: 'Catatan kaki, syarat & ketentuan',
    tokenClass: 'text-legal-micro',
    weightClass: 'font-normal'
  }
];

export function normalize707TypographyId(
  raw?: string | null,
  fallback: Typography707Id = 'heading-3'
): Typography707Id {
  const val = String(raw || '').trim().toLowerCase();
  if (!val) return fallback;
  const hit = TYPOGRAPHY_707_SCALE.find(
    (opt) => opt.id === val || opt.legacyAliases.includes(val)
  );
  return hit ? hit.id : fallback;
}

export function get707TypographyMeta(
  raw?: string | null,
  fallback: Typography707Id = 'heading-3'
): Typography707Option {
  const normalized = normalize707TypographyId(raw, fallback);
  return TYPOGRAPHY_707_SCALE.find((opt) => opt.id === normalized) || TYPOGRAPHY_707_SCALE[2];
}

/**
 * Resolves the unified 707 Tailwind typography class string for any widget title,
 * text banner, hero headline, or option label.
 */
export function resolve707TypographyClass(
  raw?: string | null,
  options: {
    fallback?: Typography707Id;
    includeColor?: boolean;
    isScrim?: boolean;
  } = {}
): string {
  const fallback = options.fallback || 'heading-3';
  const meta = get707TypographyMeta(raw, fallback);
  const parts = [meta.tokenClass, meta.weightClass, 'tracking-normal'];

  if (options.includeColor) {
    if (meta.id === 'legal-micro') {
      parts.push(
        options.isScrim
          ? 'text-white/70 placeholder:text-white/50'
          : 'text-neutral-500 placeholder:text-neutral-500'
      );
    } else {
      parts.push(
        options.isScrim
          ? 'text-white placeholder:text-white/60'
          : 'text-black placeholder:text-black'
      );
    }
  }

  return parts.join(' ');
}
