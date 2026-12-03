import type { ActivationPage, WidgetItem } from '../types/editor.ts';
import { isCompanionPage } from './emailDesign.ts';

export type CopyFieldKind =
  | 'heading'
  | 'subtitle'
  | 'body'
  | 'button'
  | 'field'
  | 'option'
  | 'notice'
  | 'modal';

export interface ExtractedCopyItem {
  /** Compact numeric index sent to Gemini (never sends UUIDs to save tokens). */
  index: number;
  pageId: string;
  pageIndex: number;
  pageName: string;
  /** Short semantic purpose of the page so Gemini judges tonality & intent accurately. */
  pageRole: string;
  widgetId: string;
  widgetType: WidgetItem['type'];
  /** Prop key on widget.props (or special nested path for fields/options/modalProps). */
  propPath: string;
  /** Companion keys to keep in sync when applying (e.g. text + content, title + heading). */
  syncKeys?: string[];
  kind: CopyFieldKind;
  /** True when the widget renders intentional newline (\n) breaks cleanly on mobile. */
  multiline?: boolean;
  label: string;
  text: string;
}

export interface CopySuggestion {
  index: number;
  category: 'typo' | 'grammar' | 'english' | 'clarity' | 'tone';
  suggested: string;
  reason: string;
  item: ExtractedCopyItem;
}

/**
 * Infers a short, high-signal purpose for a page so Gemini understands the goal
 * and appropriate 707 luxury editorial tonality for every headline, subtitle, and CTA.
 */
export function inferPageRole(page: ActivationPage | undefined, pageIndex: number): string {
  if (!page) return 'Event Page';
  if (page.kind === 'ticket') return 'Downloadable PDF Ticket';
  if (page.kind === 'email') return 'Guest Confirmation Email';
  const tree = (page.widget_tree || []).filter(w => w && !w.isHidden);
  if (tree.some(w => w.type === 'AccessVerification')) return 'VIP Invite Check — active entry prompt asking guests to enter their WhatsApp number (positive invite gate, NOT an error screen)';
  if (tree.some(w => w.type === 'LiveQueuePass')) return 'Live Queue Pass Confirmation — positive success screen showing guest queue number';
  if (tree.some(w => w.type === 'GuestEPass')) return 'Guest E-Pass Confirmation — positive success screen delivering guest QR pass';
  if (tree.some(w => w.type === 'RaffleForm')) return 'Raffle Entry Form — active sign-up step inviting guests to enter the raffle';
  if (tree.some(w => w.type === 'RegistrationForm' || w.type === 'RsvpForm')) return 'Guest Registration Form — active sign-up step inviting guests to submit details';
  if (tree.some(w => w.type === 'MultipleChoice')) return 'Option / Session Selection — active step inviting guests to pick an option';
  if (tree.some(w => w.type === 'DocumentUpload')) return 'Document / Proof Upload — active step guiding guests to upload a file';
  if (pageIndex === 0 || tree.some(w => w.type === 'HeroDrop')) return 'Event Cover / Landing — welcoming first impression inviting guests to start';
  return 'Confirmation / Info Page';
}

const MAX_COPY_ITEMS = 50;
const MAX_ITEM_CHARS = 280;

const PLACEHOLDER_STRINGS = new Set([
  'write your text here',
  'write body text here...',
  'button cta',
  'untitled',
  'untitled page'
]);

function cleanText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(line => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isWorthChecking(text: string): boolean {
  if (!text || text.length < 2) return false;
  if (PLACEHOLDER_STRINGS.has(text.toLowerCase())) return false;
  // Skip pure numbers, URLs, emails, or phone numbers
  if (/^[\d\s+\-./:()]+$/.test(text)) return false;
  if (/^https?:\/\//i.test(text)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return false;
  return true;
}

/**
 * Extracts only short, visible, guest-facing text strings across all funnel pages.
 * Deliberately strips images, layout JSON, styles, and UUIDs so the Gemini prompt
 * stays ~250-450 tokens per campaign (safe for Gemini Free Tier limits).
 */
export function extractCampaignCopyItems(pages: ActivationPage[]): ExtractedCopyItem[] {
  const items: ExtractedCopyItem[] = [];

  const pushItem = (entry: Omit<ExtractedCopyItem, 'index'>) => {
    if (items.length >= MAX_COPY_ITEMS) return;
    const normalized = cleanText(entry.text);
    if (!isWorthChecking(normalized)) return;
    const inferredMultiline =
      entry.multiline ??
      (entry.kind === 'body' || entry.kind === 'modal' || entry.kind === 'subtitle' ||
        (entry.kind === 'heading' && (entry.widgetType === 'TextBanner' || entry.widgetType === 'HeroDrop' || entry.widgetType === 'GuestEPass' || entry.widgetType === 'LiveQueuePass')));
    items.push({
      ...entry,
      multiline: inferredMultiline,
      index: items.length,
      text: normalized.slice(0, MAX_ITEM_CHARS)
    });
  };

  pages.forEach((page, pageIndex) => {
    if (!page || isCompanionPage(page)) return;
    const pageName = String(page.page_name || page.title || `Page ${pageIndex + 1}`).trim();
    const pageRole = inferPageRole(page, pageIndex);

    const pushForPage = (entry: Omit<ExtractedCopyItem, 'index' | 'pageId' | 'pageIndex' | 'pageName' | 'pageRole'>) => {
      pushItem({
        ...entry,
        pageId: page.id,
        pageIndex,
        pageName,
        pageRole
      });
    };

    const pushModalObject = (
      widgetId: string,
      widgetType: WidgetItem['type'],
      prefix: string,
      modalObj: Record<string, any> | undefined | null,
      labelPrefix: string
    ) => {
      if (!modalObj || typeof modalObj !== 'object') return;
      if (modalObj.title) {
        pushForPage({
          widgetId,
          widgetType,
          propPath: `${prefix}.title`,
          kind: 'modal',
          label: `${labelPrefix} Title`,
          text: modalObj.title
        });
      }
      if (modalObj.subtitle) {
        pushForPage({
          widgetId,
          widgetType,
          propPath: `${prefix}.subtitle`,
          kind: 'modal',
          label: `${labelPrefix} Message`,
          text: modalObj.subtitle
        });
      }
      if (modalObj.buttonText) {
        pushForPage({
          widgetId,
          widgetType,
          propPath: `${prefix}.buttonText`,
          kind: 'button',
          label: `${labelPrefix} Button`,
          text: modalObj.buttonText
        });
      }
      if (modalObj.buttonLayout === 'dual' && modalObj.secondaryButtonText) {
        pushForPage({
          widgetId,
          widgetType,
          propPath: `${prefix}.secondaryButtonText`,
          kind: 'button',
          label: `${labelPrefix} Secondary Button`,
          text: modalObj.secondaryButtonText
        });
      }
      if (Array.isArray(modalObj.options)) {
        modalObj.options.forEach((opt: any, oIdx: number) => {
          if (opt?.label) {
            pushForPage({
              widgetId,
              widgetType,
              propPath: `${prefix}.options.${oIdx}.label`,
              kind: 'option',
              label: `${labelPrefix} Option ${oIdx + 1}`,
              text: opt.label
            });
          }
          if (opt?.description) {
            pushForPage({
              widgetId,
              widgetType,
              propPath: `${prefix}.options.${oIdx}.description`,
              kind: 'body',
              label: `${labelPrefix} Option ${oIdx + 1} Note`,
              text: opt.description
            });
          }
        });
      }
    };

    for (const w of page.widget_tree || []) {
      if (!w || w.isHidden || !w.props) continue;
      const p = w.props;

      if (w.type === 'TextBanner') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'text',
          syncKeys: ['content'],
          kind: 'heading',
          label: 'Text',
          text: p.text ?? p.content
        });
        if (p.bodyText) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'bodyText',
            kind: 'body',
            label: 'Body Text',
            text: p.bodyText
          });
        }
      } else if (w.type === 'HeroDrop') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'headline',
          syncKeys: ['title'],
          kind: 'heading',
          label: 'Cover Headline',
          text: p.headline ?? p.title
        });
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'subtitle',
          kind: 'subtitle',
          label: 'Cover Subtitle',
          text: p.subtitle
        });
        if (p.isCtaEnabled || p.showButton) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'buttonText',
            syncKeys: ['ctaLabel', 'label'],
            kind: 'button',
            label: 'Cover Button',
            text: p.buttonText ?? p.ctaLabel ?? p.label
          });
          if ((p.ctaActionType === 'modal' || p.actionType === 'modal') && p.modalProps) {
            pushModalObject(w.id, w.type, 'modalProps', p.modalProps, 'Cover Pop-up');
          }
        }
      } else if (w.type === 'ActionButton') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'label',
          syncKeys: ['buttonText', 'buttonLabel', 'ctaLabel'],
          kind: 'button',
          label: 'Button',
          text: p.buttonLabel ?? p.label ?? p.buttonText ?? p.ctaLabel
        });
        if (p.layoutMode === 'dual' && p.secondaryLabel) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'secondaryLabel',
            kind: 'button',
            label: 'Secondary Button',
            text: p.secondaryLabel
          });
        }
        if (p.actionType === 'modal' && p.modalProps) {
          pushModalObject(w.id, w.type, 'modalProps', p.modalProps, 'Pop-up');
        }
        if (p.layoutMode === 'dual' && p.secondaryActionType === 'modal' && p.secondaryModalProps) {
          pushModalObject(w.id, w.type, 'secondaryModalProps', p.secondaryModalProps, 'Secondary Pop-up');
        }
      } else if (w.type === 'ModalOverlay') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'title',
          kind: 'modal',
          label: 'Pop-up Title',
          text: p.title
        });
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'subtitle',
          kind: 'modal',
          label: 'Pop-up Message',
          text: p.subtitle
        });
        if (p.buttonText) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'buttonText',
            kind: 'button',
            label: 'Pop-up Button',
            text: p.buttonText
          });
        }
        if (p.buttonLayout === 'dual' && p.secondaryButtonText) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'secondaryButtonText',
            kind: 'button',
            label: 'Pop-up Secondary Button',
            text: p.secondaryButtonText
          });
        }
        if (Array.isArray(p.options)) {
          p.options.forEach((opt: any, oIdx: number) => {
            if (opt?.label) {
              pushForPage({
                widgetId: w.id,
                widgetType: w.type,
                propPath: `options.${oIdx}.label`,
                kind: 'option',
                label: `Pop-up Option ${oIdx + 1}`,
                text: opt.label
              });
            }
          });
        }
      } else if (w.type === 'AccessVerification') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'title',
          kind: 'heading',
          label: 'Invite Check Heading',
          text: p.title
        });
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'subtitle',
          kind: 'subtitle',
          label: 'Invite Check Subtitle',
          text: p.subtitle
        });
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'buttonLabel',
          syncKeys: ['label', 'buttonText', 'ctaLabel'],
          kind: 'button',
          label: 'Verify Button',
          text: p.buttonLabel ?? p.label ?? p.buttonText ?? p.ctaLabel
        });
        if (p.showWhyWeNeedThis !== false) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'whyWeNeedThisLabel',
            kind: 'notice',
            label: 'Helper Link',
            text: p.whyWeNeedThisLabel
          });
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'whyWeNeedThisBody',
            kind: 'modal',
            label: 'Helper Pop-up Copy',
            text: p.whyWeNeedThisBody
          });
        }
      } else if (w.type === 'RegistrationForm' || w.type === 'RaffleForm') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'title',
          syncKeys: w.type === 'RaffleForm' ? ['heading'] : undefined,
          kind: 'heading',
          label: w.type === 'RaffleForm' ? 'Raffle Heading' : 'Form Heading',
          text: p.title ?? p.heading
        });
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'subtitle',
          syncKeys: w.type === 'RaffleForm' ? ['subheading'] : undefined,
          kind: 'subtitle',
          label: w.type === 'RaffleForm' ? 'Raffle Subtitle' : 'Form Subtitle',
          text: p.subtitle ?? p.subheading
        });
        if (w.type === 'RaffleForm' && p.showSizePicker !== false && p.sizeLabel) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'sizeLabel',
            kind: 'field',
            label: 'Size Picker Label',
            text: p.sizeLabel
          });
        }
        if (Array.isArray(p.fields)) {
          p.fields.forEach((f: any, fIdx: number) => {
            if (!f?.name) return;
            pushForPage({
              widgetId: w.id,
              widgetType: w.type,
              propPath: `fields.${fIdx}.name`,
              kind: 'field',
              label: `Field ${fIdx + 1}`,
              text: f.name
            });
          });
        }
      } else if (w.type === 'MultipleChoice') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'title',
          syncKeys: ['question'],
          kind: 'heading',
          label: 'Choice Title',
          text: p.title ?? p.question
        });
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'subtitle',
          kind: 'subtitle',
          label: 'Choice Subtitle',
          text: p.subtitle
        });
        if (Array.isArray(p.options)) {
          p.options.forEach((opt: any, oIdx: number) => {
            if (opt?.label) {
              pushForPage({
                widgetId: w.id,
                widgetType: w.type,
                propPath: `options.${oIdx}.label`,
                kind: 'option',
                label: `Option ${oIdx + 1}`,
                text: opt.label
              });
            }
            if (opt?.description) {
              pushForPage({
                widgetId: w.id,
                widgetType: w.type,
                propPath: `options.${oIdx}.description`,
                kind: 'body',
                label: `Option ${oIdx + 1} Note`,
                text: opt.description
              });
            }
            if (opt?.routeAction === 'modal' && opt?.routeModalProps) {
              pushModalObject(
                w.id,
                w.type,
                `options.${oIdx}.routeModalProps`,
                opt.routeModalProps,
                `Option ${oIdx + 1} Pop-up`
              );
            }
          });
        }
      } else if (w.type === 'DocumentUpload') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'title',
          kind: 'heading',
          label: 'Upload Title',
          text: p.title
        });
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'subtitle',
          kind: 'subtitle',
          label: 'Upload Subtitle',
          text: p.subtitle
        });
      } else if (w.type === 'GuestEPass' || w.type === 'LiveQueuePass') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'heading',
          kind: 'heading',
          label: 'Pass Heading',
          text: p.heading
        });
        const passBtnText = p.buttonLabel ?? p.label ?? p.buttonText ?? p.ctaLabel;
        if (p.showCta !== false && p.isCtaEnabled !== false && passBtnText) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'buttonText',
            syncKeys: ['ctaLabel', 'buttonLabel', 'label'],
            kind: 'button',
            label: 'Pass Button',
            text: passBtnText
          });
          if (p.ctaActionType === 'modal' && p.modalProps) {
            pushModalObject(w.id, w.type, 'modalProps', p.modalProps, 'Pass Pop-up');
          }
        }
        if (p.showFooterNotice !== false) {
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'footerNoticeTitle',
            kind: 'notice',
            label: 'Pass Notice Title',
            text: p.footerNoticeTitle
          });
          pushForPage({
            widgetId: w.id,
            widgetType: w.type,
            propPath: 'footerNoticeText',
            kind: 'notice',
            label: 'Pass Notice Text',
            text: p.footerNoticeText
          });
          if (p.noticeModalProps) {
            pushModalObject(w.id, w.type, 'noticeModalProps', p.noticeModalProps, 'Pass Notice Pop-up');
          }
        }
      } else if (w.type === 'FieldInput') {
        pushForPage({
          widgetId: w.id,
          widgetType: w.type,
          propPath: 'label',
          kind: 'field',
          label: 'Input Field',
          text: p.label
        });
      }
    }
  });

  return items;
}

/** Stable lightweight hash of extracted copy items for 0-token client/server cache hits. */
export function hashCopyItems(items: ExtractedCopyItem[]): string {
  const raw = items.map(it => `${it.index}:${it.kind}:${it.text}`).join('|');
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/**
 * Builds the minimal widget.props patch required to apply a CopySuggestion safely,
 * preserving nested arrays (fields/options) and sibling sync keys.
 */
export function buildCopyFixPatch(
  widget: WidgetItem,
  item: ExtractedCopyItem,
  nextText: string
): Record<string, any> | null {
  if (!widget || !widget.props) return null;
  const trimmed = nextText.trim();
  if (!trimmed) return null;

  if (item.propPath.startsWith('fields.')) {
    const idx = Number(item.propPath.split('.')[1]);
    const list = Array.isArray(widget.props.fields) ? [...widget.props.fields] : [];
    if (!Number.isInteger(idx) || !list[idx]) return null;
    const prev = list[idx];
    list[idx] = {
      ...prev,
      name: trimmed,
      ...(prev.type === 'file' ? {} : { placeholder: `${trimmed}${prev.required !== false ? '*' : ''}` })
    };
    return { fields: list };
  }

  const patchModalObject = (modalObj: Record<string, any> | undefined, restPath: string): Record<string, any> | null => {
    const base = { ...(modalObj || {}) };
    if (restPath.startsWith('options.')) {
      const parts = restPath.split('.');
      const oIdx = Number(parts[1]);
      const fieldKey = parts[2] || 'label';
      const opts = Array.isArray(base.options) ? [...base.options] : [];
      if (!Number.isInteger(oIdx) || !opts[oIdx]) return null;
      opts[oIdx] = { ...opts[oIdx], [fieldKey]: trimmed };
      return { ...base, options: opts };
    }
    return { ...base, [restPath]: trimmed };
  };

  if (item.propPath.startsWith('options.')) {
    const parts = item.propPath.split('.');
    const idx = Number(parts[1]);
    const list = Array.isArray(widget.props.options) ? [...widget.props.options] : [];
    if (!Number.isInteger(idx) || !list[idx]) return null;
    if (parts[2] === 'routeModalProps') {
      const rest = parts.slice(3).join('.');
      const updatedModal = patchModalObject(list[idx].routeModalProps, rest);
      if (!updatedModal) return null;
      list[idx] = { ...list[idx], routeModalProps: updatedModal };
      return { options: list };
    }
    const fieldKey = parts[2] || 'label';
    list[idx] = { ...list[idx], [fieldKey]: trimmed };
    return { options: list };
  }

  for (const modalRoot of ['modalProps', 'secondaryModalProps', 'noticeModalProps'] as const) {
    if (item.propPath.startsWith(`${modalRoot}.`)) {
      const restPath = item.propPath.slice(modalRoot.length + 1);
      const updatedModal = patchModalObject(widget.props[modalRoot], restPath);
      if (!updatedModal) return null;
      return { [modalRoot]: updatedModal };
    }
  }

  const patch: Record<string, any> = {
    [item.propPath]: trimmed
  };
  if (item.syncKeys) {
    for (const key of item.syncKeys) {
      patch[key] = trimmed;
    }
  }
  return patch;
}
