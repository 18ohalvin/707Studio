/**
 * Sending a guest's registration.
 *
 * Mobile signal at a venue drops requests, and the server may be briefly
 * unable to reach its database, so one failed attempt does not mean the guest
 * is not registered — and trying again must not register them twice. Every
 * attempt for the same answers therefore carries the same client key, which
 * the server uses to recognise a repeat and hand back the first entry (and
 * the same Access ID), and failures that can pass by themselves are retried
 * automatically before the guest is shown an error.
 */

export interface EntryPayload {
  page_id: string;
  submission_type: string;
  form_data: Record<string, any>;
  /** Options ticked on limited blocks, so the server can count the places. */
  slot_picks?: Array<{ widget: string; option: string }>;
  /** The guest accepts the waitlist for any option that turns out to be full. */
  waitlist?: boolean;
  /** Request regenerating a fresh queue number when an existing entry has expired. */
  requeue?: boolean;
  /** Existing ticket code for requeue identification */
  ticket_code?: string;
  /** Signed token proving the guest passed the Invited List verification gate. */
  verification_token?: string;
  /** Shared passcode entered in the Private Access unlock modal (Passcode gate). */
  passcode?: string;
}

export interface RecordedEntry {
  ticket_code: string;
  form_data?: Record<string, any>;
  [key: string]: any;
}

export type EntryOutcome =
  | { ok: true; entry: RecordedEntry; duplicate: boolean }
  | { ok: false; message: string; retryable: boolean; code?: string; full?: Array<{ widget: string; option: string; label: string; waitlist: boolean }>; availability?: Record<string, any> };

/** Waits before the 1st, 2nd, … retry: about 13 s in all, enough to ride out a database restart. */
export const RETRY_DELAYS_MS = [1000, 2000, 4000, 6000];

export interface PostEntryOptions {
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  delays?: number[];
  headers?: Record<string, string>;
  onRetry?: (attempt: number) => void;
}

const NO_CONNECTION = 'No connection — check your signal and try again.';

export async function postEntry(payload: EntryPayload, clientKey: string, opts: PostEntryOptions = {}): Promise<EntryOutcome> {
  const doFetch = opts.fetchImpl ?? fetch;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)));
  const delays = opts.delays ?? RETRY_DELAYS_MS;
  let lastMessage = NO_CONNECTION;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    if (attempt > 0) {
      opts.onRetry?.(attempt);
      await sleep(delays[attempt - 1]);
    }
    try {
      const body = JSON.stringify({ ...payload, client_key: clientKey });
      const res = await doFetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        body,
        // Let the request finish even if the guest leaves the page (outbound
        // CTA, closing the tab). Browsers cap keepalive bodies at 64 KB.
        keepalive: body.length < 60_000
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.data?.ticket_code) {
        return { ok: true, entry: json.data, duplicate: Boolean(json.duplicate) };
      }
      lastMessage = json?.error || 'We could not register your entry.';
      // The entry itself was refused (missing name, unknown campaign…): trying again cannot help.
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
        return { ok: false, message: lastMessage, retryable: false, code: json?.code, full: json?.full, availability: json?.availability };
      }
    } catch {
      lastMessage = NO_CONNECTION;
    }
  }
  return { ok: false, message: lastMessage, retryable: true };
}

/** A fresh random key for one registration attempt-group. */
export function newClientKey(): string {
  const c: Crypto | undefined = typeof crypto !== 'undefined' ? crypto : undefined;
  if (c?.randomUUID) return c.randomUUID();
  const bytes = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Hands out the key for a set of answers: the same answers always get the
 * same key (a retry, a second tap), changed answers get a new one (the guest
 * went back and corrected something — that is a different registration).
 */
export function createEntryKeyring(makeKey: () => string = newClientKey) {
  let key = '';
  let fingerprint = '';
  return {
    keyFor(answers: Record<string, any>): string {
      const next = JSON.stringify(answers);
      if (!key || next !== fingerprint) {
        key = makeKey();
        fingerprint = next;
      }
      return key;
    },
    reset() {
      key = '';
      fingerprint = '';
    }
  };
}

const SYNTHETIC_ANSWER_KEYS = new Set(['event_date', 'event_iso_date', 'submittedAt', 'Guest Type']);
const SYNTHETIC_SESSION_LABELS = new Set([
  'Single Day Admission',
  'Daily Rolling Pass',
  'Multi-Day Admission',
]);
const FORM_INPUT_WIDGET_TYPES = new Set([
  'FieldInput',
  'RegistrationForm',
  'RaffleForm',
  'DocumentUpload',
  'MultipleChoice',
  'TimeSlotPicker',
  'EngravingOrder',
]);
const PASS_WIDGET_TYPES = new Set(['GuestEPass', 'LiveQueuePass']);

/** True when `answers` contains at least one guest-entered value beyond auto-populated metadata. */
export function hasRealFormAnswers(answers: Record<string, any> | null | undefined): boolean {
  if (!answers || typeof answers !== 'object') return false;
  for (const [key, val] of Object.entries(answers)) {
    if (!key || key.startsWith('_') || SYNTHETIC_ANSWER_KEYS.has(key)) continue;
    if (key === 'Access Valid For') {
      if (Array.isArray(val)) {
        const hasRealPick = val.some((item) => {
          if (item && typeof item === 'object') {
            return !SYNTHETIC_SESSION_LABELS.has(String(item.label || '').trim());
          }
          const s = String(item ?? '').trim();
          return s !== '' && !SYNTHETIC_SESSION_LABELS.has(s);
        });
        if (hasRealPick) return true;
      } else {
        const s = String(val ?? '').trim();
        if (s !== '' && !SYNTHETIC_SESSION_LABELS.has(s)) return true;
      }
      continue;
    }
    if (Array.isArray(val)) {
      if (val.length > 0) return true;
    } else if (val && typeof val === 'object') {
      if (Object.keys(val).length > 0) return true;
    } else if (String(val ?? '').trim() !== '') {
      return true;
    }
  }
  return false;
}

export function pageHasPassWidget(page?: { widget_tree?: Array<{ type?: string; isHidden?: boolean }> } | null): boolean {
  return Boolean(page?.widget_tree?.some((w) => !w?.isHidden && Boolean(w?.type && PASS_WIDGET_TYPES.has(w.type))));
}

export function pageHasLiveQueueWidget(
  page?: { widget_tree?: Array<{ type?: string; isHidden?: boolean; props?: { passMode?: string } }> } | null
): boolean {
  return Boolean(
    page?.widget_tree?.some(
      (w) => !w?.isHidden && (w?.type === 'LiveQueuePass' || (w?.type === 'GuestEPass' && w?.props?.passMode === 'queue'))
    )
  );
}

/**
 * Resolves the exact landing pass page for a stored guest entry in single-pass or multi-branch
 * campaigns (e.g., Engraving → Live Queue Pass vs Charm → Guest E-Pass).
 */
export function resolveGuestPassPageIndex(
  pages: ReadonlyArray<{ id?: string; kind?: string; widget_tree?: Array<{ type?: string; isHidden?: boolean; props?: { passMode?: string } }> }>,
  recorded?: Record<string, any> | null,
  submission?: { submission_type?: string | null; queue_status?: string | null } | null
): number {
  if (!Array.isArray(pages) || !pages.length) return -1;

  // 1. Direct pass page ID recorded when the guest submitted
  const explicitPageId = String(recorded?._pass_page_id || '').trim();
  if (explicitPageId) {
    const exactIdx = pages.findIndex(p => p?.kind !== 'ticket' && p?.id === explicitPageId && pageHasPassWidget(p));
    if (exactIdx >= 0) return exactIdx;
  }

  const queueIdx = pages.findIndex(p => p?.kind !== 'ticket' && pageHasLiveQueueWidget(p));
  const standardIdx = pages.findIndex(p => p?.kind !== 'ticket' && pageHasPassWidget(p) && !pageHasLiveQueueWidget(p));

  // If the campaign only has one type of pass page, pick it directly
  if (queueIdx >= 0 && standardIdx < 0) return queueIdx;
  if (standardIdx >= 0 && queueIdx < 0) return standardIdx;

  // 2. Multi-branch campaign: route based on explicit _pass_mode, submission_type, or branch signals
  const explicitMode = String(recorded?._pass_mode || '').trim().toLowerCase();
  const subType = String(submission?.submission_type || '').trim().toLowerCase();
  if (explicitMode === 'queue' || subType === 'queue') {
    if (queueIdx >= 0) return queueIdx;
  }
  if (explicitMode === 'ticket' || explicitMode === 'pass' || subType === 'pass' || subType === 'ticket') {
    if (standardIdx >= 0) return standardIdx;
  }

  // Fallback inference for historical rows created before _pass_page_id/_pass_mode existed:
  // Engraving / queue progression indicates the Live Queue branch; otherwise prefer Standard E-Pass.
  const hasEngravingOrder = Array.isArray(recorded?.['Engraving Order']) && recorded['Engraving Order'].length > 0;
  const qStatus = String(submission?.queue_status || '').toLowerCase();
  const hasActiveQueueProgress = qStatus === 'calling' || qStatus === 'engraving' || qStatus === 'ready_pickup' || qStatus === 'completed';
  if ((hasEngravingOrder || hasActiveQueueProgress) && queueIdx >= 0) {
    return queueIdx;
  }
  if (standardIdx >= 0) return standardIdx;
  if (queueIdx >= 0) return queueIdx;

  return pages.findIndex(pageHasPassWidget);
}

export function pageHasFormInputs(page?: { widget_tree?: Array<{ type?: string }> } | null): boolean {
  return Boolean(page?.widget_tree?.some((w) => Boolean(w?.type && FORM_INPUT_WIDGET_TYPES.has(w.type))));
}

/**
 * Determines whether navigating onto `targetPage` should immediately record the guest's submission.
 * Submits when entering a pass page, when reaching the final page with answers, or when leaving
 * form collection onto a terminal/confirmation branch page without form inputs (such as a branched Thank You page).
 */
export function shouldSubmitAfterNavigation(opts: {
  targetPage?: { widget_tree?: Array<{ type?: string }> } | null;
  targetIdx: number;
  totalPages: number;
  answers: Record<string, any>;
}): boolean {
  if (pageHasPassWidget(opts.targetPage)) return true;
  if (!hasRealFormAnswers(opts.answers)) return false;
  return opts.targetIdx === opts.totalPages - 1 || !pageHasFormInputs(opts.targetPage);
}
