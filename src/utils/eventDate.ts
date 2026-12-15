import type { ActivationPage, EventConfig } from '../types/editor.ts';

export interface ResolvedEventSession {
  id: string;
  label: string;
  sublabel: string;
  description: string;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const STALE_EVENT_DATE_PLACEHOLDERS = new Set([
  '16 october 2026',
  '16-18 october 2026',
  '16 - 18 october 2026',
  '16 – 18 october 2026',
  '24 oct 2026',
  '24 october 2026'
]);

/** Formats a Date into the standard 707 editorial pass display string, e.g. "3 December 2026". */
export function formatEventDateDisplay(date: Date = new Date()): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** True when a stored date string is one of the legacy hardcoded mock placeholders. */
export function isStaleEventDatePlaceholder(value?: string | null): boolean {
  const normalized = String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return normalized.length > 0 && STALE_EVENT_DATE_PLACEHOLDERS.has(normalized);
}

function cleanText(value?: string | null): string {
  return String(value || '').trim();
}

function hasRealConfiguredDate(cfg?: EventConfig | null): boolean {
  if (!cfg) return false;
  const candidates = [cfg.eventDate, cfg.startDate, cfg.endDate].map(cleanText).filter(Boolean);
  return candidates.some(d => !isStaleEventDatePlaceholder(d));
}

function hasAnyConfiguredDate(cfg?: EventConfig | null): boolean {
  if (!cfg) return false;
  return Boolean(cleanText(cfg.eventDate) || cleanText(cfg.startDate) || cleanText(cfg.endDate));
}

/**
 * Finds the authoritative EventConfig for a campaign from available pages and
 * optional project metadata. Works identically in Studio and on live public
 * drops (where editorStore is empty).
 */
export function resolveCampaignEventConfig(
  pages?: Array<Pick<ActivationPage, 'page_settings'>> | null,
  activePage?: Pick<ActivationPage, 'page_settings'> | null,
  fallbackConfig?: EventConfig | null
): EventConfig | undefined {
  const candidates: Array<EventConfig | undefined> = [];
  if (pages && pages.length > 0 && pages[0]?.page_settings?.eventConfig) {
    candidates.push(pages[0].page_settings.eventConfig);
  }
  if (activePage?.page_settings?.eventConfig) {
    candidates.push(activePage.page_settings.eventConfig);
  }
  if (pages && pages.length > 1) {
    for (let i = 1; i < pages.length; i++) {
      const cfg = pages[i]?.page_settings?.eventConfig;
      if (cfg) candidates.push(cfg);
    }
  }
  if (fallbackConfig) {
    candidates.push(fallbackConfig);
  }

  // Prefer the first candidate with a real (non-placeholder) date so stale defaults never shadow a saved date.
  const realMatch = candidates.find(hasRealConfiguredDate);
  if (realMatch) return realMatch;

  const anyDateMatch = candidates.find(hasAnyConfiguredDate);
  if (anyDateMatch) return anyDateMatch;

  return candidates.find(Boolean);
}

function looksLikeDateRange(value: string): boolean {
  return /[–—]|\s-\s|\bto\b/i.test(value);
}

function formatDateRange(startDate: string, endDate: string): string {
  const s = cleanText(startDate);
  const e = cleanText(endDate);
  if (!s) return e;
  if (!e) return s;
  if (looksLikeDateRange(s) || s.toLowerCase().includes(e.toLowerCase())) {
    return s;
  }
  return `${s} – ${e}`;
}

/** Formats a single display string for an EventConfig (used when syncing Campaign Settings -> E-Pass). */
export function formatEventConfigDateLabel(cfg?: EventConfig | null): string {
  if (!cfg) return '';
  const eventDate = cleanText(cfg.eventDate);
  const startDate = cleanText(cfg.startDate);
  const endDate = cleanText(cfg.endDate);

  if (cfg.eventType === 'multiday') {
    if (startDate || endDate) return formatDateRange(startDate, endDate);
    return eventDate;
  }
  if (cfg.eventType === 'daily_rolling') {
    if (startDate || endDate) return formatDateRange(startDate, endDate);
    return eventDate;
  }
  return eventDate || startDate;
}

/**
 * Resolves the "Access Valid For" session item for a campaign when no guest-selected
 * MultipleChoice session was picked.
 */
export function resolveEventSession(opts: {
  eventConfig?: EventConfig | null;
  passWidget?: { props?: Record<string, any> } | null;
  isLiveSubmission?: boolean;
  now?: Date;
}): ResolvedEventSession {
  const cfg = opts.eventConfig;
  const widgetProps = opts.passWidget?.props || {};
  const widgetDate = cleanText(widgetProps.eventDate);
  const cfgEventDate = cleanText(cfg?.eventDate);
  const cfgStartDate = cleanText(cfg?.startDate);
  const cfgEndDate = cleanText(cfg?.endDate);
  const todayStr = formatEventDateDisplay(opts.now || new Date());

  const eventType = cfg?.eventType || 'single';
  const sessionTitle = cleanText(widgetProps.sessionTitle);
  const sessionDescription = cleanText(widgetProps.sessionDescription) || 'All-day access to venue and exhibition';

  if (eventType === 'multiday') {
    const rangeDate = formatDateRange(cfgStartDate, cfgEndDate);
    const effectiveDate =
      (widgetDate && !isStaleEventDatePlaceholder(widgetDate) ? widgetDate : '') ||
      (rangeDate && !isStaleEventDatePlaceholder(rangeDate) ? rangeDate : '') ||
      (cfgEventDate && !isStaleEventDatePlaceholder(cfgEventDate) ? cfgEventDate : '') ||
      widgetDate ||
      rangeDate ||
      cfgEventDate ||
      todayStr;

    return {
      id: 'multi_day',
      label: sessionTitle || 'Multi-Day Admission',
      sublabel: effectiveDate,
      description: sessionDescription
    };
  }

  if (eventType === 'daily_rolling') {
    const previewRange = formatDateRange(cfgStartDate, cfgEndDate) || cfgEventDate;
    const effectiveDate = opts.isLiveSubmission
      ? todayStr
      : (
          (widgetDate && !isStaleEventDatePlaceholder(widgetDate) ? widgetDate : '') ||
          (previewRange && !isStaleEventDatePlaceholder(previewRange) ? previewRange : '') ||
          widgetDate ||
          previewRange ||
          todayStr
        );

    return {
      id: 'daily_rolling',
      label: sessionTitle || 'Daily Rolling Pass',
      sublabel: effectiveDate,
      description: sessionDescription
    };
  }

  // Single-day (default): prefer a real Campaign Settings eventDate, then a real widget eventDate,
  // then startDate, then any non-empty fallback before defaulting to today.
  const effectiveDate =
    (cfgEventDate && !isStaleEventDatePlaceholder(cfgEventDate) ? cfgEventDate : '') ||
    (widgetDate && !isStaleEventDatePlaceholder(widgetDate) ? widgetDate : '') ||
    (cfgStartDate && !isStaleEventDatePlaceholder(cfgStartDate) ? cfgStartDate : '') ||
    cfgEventDate ||
    widgetDate ||
    cfgStartDate ||
    todayStr;

  return {
    id: 'single_day',
    label: sessionTitle || 'Single Day Admission',
    sublabel: effectiveDate,
    description: sessionDescription
  };
}

export function isDisclaimerChoiceWidget(widget: any): boolean {
  const variant = widget?.props?.variant;
  return variant === 'disclaimer-checklist' || variant === 'disclaimer-agree';
}

/**
 * Reconciles sessions stored on a guest's pass against the campaign's real configured
 * event session. Preserves genuine guest picks (MultipleChoice options or real dates),
 * while automatically healing legacy submissions that were poisoned by the old
 * hardcoded "16 October 2026" / "24 Oct 2026" fallback.
 */
export function reconcileLivePassSessions<T extends { id?: string; label: string; sublabel?: string; description?: string }>(
  recordedSessions: T[] | null | undefined,
  resolvedCampaignSession: ResolvedEventSession | null | undefined,
  hasChoicePicker = false
): T[] {
  const validRecorded = Array.isArray(recordedSessions)
    ? recordedSessions.filter((x): x is T => Boolean(x && typeof x === 'object' && x.label))
    : [];

  if (!resolvedCampaignSession || !resolvedCampaignSession.sublabel) {
    return validRecorded;
  }

  if (validRecorded.length === 0) {
    return [resolvedCampaignSession as unknown as T];
  }

  // Heal previously-saved auto-populated placeholder dates when the campaign has a real date configured.
  if (
    !hasChoicePicker &&
    validRecorded.length === 1 &&
    !isStaleEventDatePlaceholder(resolvedCampaignSession.sublabel)
  ) {
    const only = validRecorded[0];
    const sublabel = cleanText(only.sublabel);
    const isAutoSingleLabel = /^(single day admission|multi-day admission|daily rolling pass|main activation access)$/i.test(cleanText(only.label));
    if ((!sublabel || isStaleEventDatePlaceholder(sublabel)) && (isAutoSingleLabel || only.id === 'single_day' || only.id === 'event_date' || !only.id)) {
      return [{
        ...only,
        label: resolvedCampaignSession.label,
        sublabel: resolvedCampaignSession.sublabel,
        description: only.description || resolvedCampaignSession.description
      }];
    }
  }

  return validRecorded;
}
