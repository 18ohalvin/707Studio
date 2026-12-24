/**
 * Places ("slots") on a Multiple Choice block: reading the limits out of a
 * campaign's design, and understanding what a guest picked. Pure, no imports,
 * so it is unit-tested from the frontend test run.
 *
 * A limit is something the editor switches on ("Limit places") and fills in.
 * Older blocks carry a leftover default of 25 that was only ever a label, so a
 * number alone is never treated as a limit.
 */

import { generateTimeSlotsForWidget } from './timeSlotHelpers.js';

export interface SlotDef {
  widget: string;
  option: string;
  label: string;
  /** null = no limit (option limit in per-option mode, or shared pool limit when pooled). */
  capacity: number | null;
  /** Optional separate per-slot reserve cap for verified ?vip= Special Line guests. */
  vipCapacity?: number | null;
  /** When set, counts & locks are scoped exclusively to this audience pool ('public' vs 'vip'). */
  poolAudience?: 'public' | 'vip';
  /** true when this option draws from a widget-wide shared pool (`capacityMode === 'overall'`). */
  pooled?: boolean;
  /** Optional auto-release of unclaimed no-show seats after slot starts (opt-in, default false). */
  autoReleaseNoShow?: boolean;
  noShowReleaseMinutes?: number;
  noShowLateBufferPercent?: number;
  /** The editor closed this option by hand. */
  closed: boolean;
  /** When full, guests may join a waitlist instead of being turned away. */
  waitlist: boolean;
}

export interface SlotPick {
  widget: string;
  option: string;
}

export const slotKey = (widget: string, option: string) => `${widget}::${option}`;
export const poolKey = (widget: string) => `${widget}::__pool__`;

/** "500", 500, " 40 " → the number; blank, negative or junk → null. */
export function parseCapacity(value: unknown): number | null {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  if (!text) return null;
  const n = Number(text);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

/** Every option of every Multiple Choice block in a design, with the limit that applies to it. */
export function slotDefsFromDesign(design: any): Map<string, SlotDef> {
  const defs = new Map<string, SlotDef>();
  const widgets: any[] = [];
  const pages = Array.isArray(design?.pages) ? design.pages : [];
  if (pages.length) {
    for (const page of pages) if (Array.isArray(page?.widget_tree)) widgets.push(...page.widget_tree);
  } else if (Array.isArray(design?.widget_tree)) {
    widgets.push(...design.widget_tree);
  }

  const eventConfig =
    design?.page_settings?.eventConfig ||
    (Array.isArray(design?.pages) ? design.pages[0]?.page_settings?.eventConfig : undefined);

  for (const w of widgets) {
    if (!w?.id) continue;
    if (w.type === 'TimeSlotPicker') {
      const slots = generateTimeSlotsForWidget(w.props, eventConfig);
      const vipCap = w.props?.limitPlaces === false ? null : parseCapacity(w.props?.vipCapacityPerSlot);
      const autoReleaseNoShow = w.props?.autoReleaseNoShow === true;
      const noShowReleaseMinutes = Math.max(5, Math.min(45, Math.floor(Number(w.props?.noShowReleaseMinutes) || 10)));
      const rawBuf = Number(w.props?.noShowLateBufferPercent);
      const noShowLateBufferPercent = Number.isFinite(rawBuf) ? Math.max(0, Math.min(80, Math.floor(rawBuf))) : 0;
      for (const s of slots) {
        defs.set(slotKey(String(w.id), s.optionId), {
          widget: String(w.id),
          option: s.optionId,
          label: s.fullLabel,
          capacity: s.capacity,
          vipCapacity: vipCap,
          pooled: false,
          ...(autoReleaseNoShow
            ? { autoReleaseNoShow: true, noShowReleaseMinutes, noShowLateBufferPercent }
            : {}),
          closed: s.closed,
          waitlist: w.props?.waitlistEnabled === true
        });
      }
      continue;
    }
    if (w.type !== 'MultipleChoice') continue;
    const limited = w.props?.limitPlaces === true;
    const isOverall = w.props?.capacityMode === 'overall';
    const shared = parseCapacity(w.props?.globalSlotsCapacity);
    const options = Array.isArray(w.props?.options) ? w.props.options : [];
    for (const opt of options) {
      if (!opt?.id) continue;
      const own = parseCapacity(opt.slotsCapacity);
      const capacity = limited
        ? (isOverall ? shared : (opt.unlimited === true ? null : (own ?? shared)))
        : null;
      defs.set(slotKey(String(w.id), String(opt.id)), {
        widget: String(w.id),
        option: String(opt.id),
        label: String(opt.label ?? ''),
        capacity,
        pooled: Boolean(limited && isOverall && shared !== null),
        closed: opt.disabled === true,
        waitlist: w.props?.waitlistEnabled !== false
      });
    }
  }
  return defs;
}

/**
 * Resolves per-slot capacity definitions for either Public or verified ?vip= Special Line guests.
 * Slots with an explicit `vipCapacity` split into two independent pools ('public' vs 'vip');
 * slots without `vipCapacity` continue sharing a single combined pool cleanly.
 */
export function resolveSlotDefsForAudience(
  defs: Map<string, SlotDef>,
  audience: 'public' | 'vip'
): Map<string, SlotDef> {
  const out = new Map<string, SlotDef>();
  for (const [key, def] of defs) {
    if (def.vipCapacity !== null && def.vipCapacity !== undefined) {
      out.set(key, {
        ...def,
        capacity: audience === 'vip' ? def.vipCapacity : def.capacity,
        poolAudience: audience
      });
    } else {
      out.set(key, def);
    }
  }
  return out;
}

/** What the guest's page says they picked: valid ids only, no repeats, bounded. */
export function normalizePicks(raw: unknown): SlotPick[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const picks: SlotPick[] = [];
  for (const item of raw.slice(0, 50)) {
    const widget = String((item as any)?.widget ?? '').trim();
    const option = String((item as any)?.option ?? '').trim();
    if (!/^[\w.-]{1,100}$/.test(widget) || !/^[\w.-]{1,100}$/.test(option)) continue;
    const key = slotKey(widget, option);
    if (seen.has(key)) continue;
    seen.add(key);
    picks.push({ widget, option });
  }
  return picks;
}

export interface Availability {
  capacity: number | null;
  taken: number;
  /** null when there is no limit. */
  remaining: number | null;
  closed: boolean;
  waitlist: boolean;
}

/** The numbers a guest's page needs for one option. */
export function availabilityOf(def: SlotDef, taken: number): Availability {
  return {
    capacity: def.capacity,
    taken,
    remaining: def.capacity === null ? null : Math.max(0, def.capacity - taken),
    closed: def.closed,
    waitlist: def.waitlist
  };
}

/**
 * Re-matches a stored answer (option labels, as printed on the pass) to the
 * options of the design, for entries made before picks were recorded by id.
 * A label that fits more than one option is ambiguous and skipped.
 */
export function picksFromLabels(labels: unknown, defs: Iterable<SlotDef>): SlotPick[] {
  if (!Array.isArray(labels)) return [];
  const byLabel = new Map<string, SlotDef[]>();
  for (const def of defs) {
    const key = def.label.trim().toLowerCase();
    if (!key) continue;
    byLabel.set(key, [...(byLabel.get(key) || []), def]);
  }
  const picks: SlotPick[] = [];
  for (const item of labels) {
    const label = String(typeof item === 'object' && item ? (item as any).label ?? '' : item ?? '').trim().toLowerCase();
    const matches = byLabel.get(label);
    if (matches && matches.length === 1) picks.push({ widget: matches[0].widget, option: matches[0].option });
  }
  return normalizePicks(picks);
}

export interface CapacityPolicy {
  enabled?: boolean;
  whenFull?: 'stop' | 'waitlist';
  waitlistCap?: number;
  countUnit?: 'entries' | 'pax';
}

/**
 * Applies the campaign's Hub Rules capacity policy onto widget-derived slot definitions.
 * When Hub Rules capacity is enabled, its `whenFull` setting ('stop' | 'waitlist') becomes
 * the single source of truth for whether full options accept waitlist entries.
 */
export function applyCapacityPolicyToDefs(
  defs: Map<string, SlotDef>,
  policy?: CapacityPolicy | null
): Map<string, SlotDef> {
  if (!policy?.enabled) return defs;
  const allowWaitlist = policy.whenFull === 'waitlist';
  const next = new Map<string, SlotDef>();
  for (const [key, def] of defs) {
    next.set(key, { ...def, waitlist: allowWaitlist });
  }
  return next;
}

export interface DecidePlacesOptions {
  /** Number of places this registration consumes (1 for entries, party_size for pax). */
  incomingWeight?: number;
  /** Current waitlisted load for a given option/pool, used when waitlistCap > 0. */
  waitlistTakenOf?: (def: SlotDef) => number;
  /** Optional waitlist cap (0 or omitted = unlimited). */
  waitlistCap?: number;
}

/**
 * Whether a registration may take the places it asks for.
 *
 * Every limited option the guest picked must have enough room left for `incomingWeight`.
 * If one does not, the registration goes on the waitlist when the guest asked for that,
 * every full option allows it, and the waitlist itself is not capped out; otherwise it
 * is turned away. A guest who asked for the waitlist after a place has opened up simply
 * gets the place.
 */
export function decidePlaces(
  limited: SlotDef[],
  takenOf: (def: SlotDef) => number,
  wantsWaitlist: boolean,
  opts: DecidePlacesOptions = {}
): { ok: true; waitlisted: boolean; full: SlotDef[] } | { ok: false; full: SlotDef[]; waitlistFull?: boolean } {
  const weight = Math.max(1, Math.floor(Number(opts.incomingWeight) || 1));
  const full = limited.filter(def => def.capacity !== null && takenOf(def) + weight > def.capacity);
  if (full.length === 0) return { ok: true, waitlisted: false, full };
  if (wantsWaitlist && full.every(def => def.waitlist)) {
    const cap = Math.max(0, Math.floor(Number(opts.waitlistCap) || 0));
    if (cap > 0 && opts.waitlistTakenOf) {
      const wlExceeded = full.some(def => (opts.waitlistTakenOf!(def) + weight) > cap);
      if (wlExceeded) return { ok: false, full, waitlistFull: true };
    }
    return { ok: true, waitlisted: true, full };
  }
  return { ok: false, full };
}

export interface CampaignCapacityEvalInput {
  capacity: number;
  taken: number;
  waitlistTaken: number;
  incomingWeight?: number;
  whenFull: 'stop' | 'waitlist';
  waitlistCap?: number;
}

export type CampaignCapacityEvalResult =
  | { ok: true; waitlisted: boolean }
  | { ok: false; code: 'slots_full' | 'waitlist_full'; message: string };

/** Evaluates campaign-wide (overall / per-day) capacity and waitlist caps deterministically. */
export function evaluateCampaignCapacity(input: CampaignCapacityEvalInput): CampaignCapacityEvalResult {
  const weight = Math.max(1, Math.floor(Number(input.incomingWeight) || 1));
  if (input.taken + weight <= input.capacity) {
    return { ok: true, waitlisted: false };
  }
  if (input.whenFull === 'waitlist') {
    const cap = Math.max(0, Math.floor(Number(input.waitlistCap) || 0));
    if (cap > 0 && input.waitlistTaken + weight > cap) {
      return {
        ok: false,
        code: 'waitlist_full',
        message: 'Registration and waitlist are both full for this event.'
      };
    }
    return { ok: true, waitlisted: true };
  }
  return {
    ok: false,
    code: 'slots_full',
    message: 'This campaign has reached its maximum registration capacity.'
  };
}

/**
 * Checks whether a waitlisted candidate can safely be promoted without overbooking
 * any of their chosen limited options (and optional campaign cap).
 */
export function canPromoteWaitlistedCandidate(
  candidatePicks: SlotPick[],
  defs: Map<string, SlotDef>,
  takenOf: (def: SlotDef) => number,
  opts: { incomingWeight?: number; campaignCap?: { capacity: number; taken: number } | null } = {}
): boolean {
  const weight = Math.max(1, Math.floor(Number(opts.incomingWeight) || 1));
  if (opts.campaignCap && opts.campaignCap.capacity > 0) {
    if (opts.campaignCap.taken + weight > opts.campaignCap.capacity) return false;
  }
  for (const pick of candidatePicks) {
    const def = defs.get(slotKey(pick.widget, pick.option));
    if (!def) continue;
    if (def.closed) return false;
    if (def.capacity !== null && takenOf(def) + weight > def.capacity) return false;
  }
  return true;
}
