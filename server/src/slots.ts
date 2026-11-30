import { pool } from './db.js';
import { readDataFile } from './fileStorage.js';
import {
  slotDefsFromDesign,
  applyCapacityPolicyToDefs,
  availabilityOf,
  slotKey,
  poolKey,
  type SlotDef,
  type Availability,
  type CapacityPolicy
} from './slotHelpers.js';

/**
 * Live places for a campaign.
 *
 * The limits come from the campaign's design as the public sees it (the
 * published snapshot, or the working copy of a campaign not yet published);
 * how many places are taken comes from the entries themselves, so deleting or
 * declining a guest gives their place back and nothing has to be kept in step
 * by hand.
 *
 * Both are cached for a moment: a campaign page polls for the numbers every
 * few seconds from every guest looking at it, and those requests must cost
 * the database one query a second, not one each.
 */

const DESIGN_TTL_MS = 10_000;
const AVAILABILITY_TTL_MS = 1_000;

const designCache = new Map<string, { at: number; defs: Map<string, SlotDef> }>();
const availabilityCache = new Map<string, { at: number; value: Promise<Record<string, Availability>> }>();

/** A registration changed the numbers: the next poll recounts instead of waiting out the second. */
export function touchAvailability(pageId: string) {
  availabilityCache.delete(pageId);
}

/** Called when a campaign is published or its design otherwise changes, so new limits apply at once. */
export function clearSlotCache(pageId?: string) {
  if (pageId) {
    designCache.delete(pageId);
    availabilityCache.delete(pageId);
  } else {
    designCache.clear();
    availabilityCache.clear();
  }
}

export async function getSlotDefs(pageId: string, useDb: boolean): Promise<Map<string, SlotDef>> {
  const hit = designCache.get(pageId);
  if (hit && Date.now() - hit.at < DESIGN_TTL_MS) return hit.defs;

  let design: any = null;
  if (useDb) {
    const r = await pool.query(
      `SELECT COALESCE(live_snapshot, jsonb_build_object('pages', pages, 'widget_tree', widget_tree)) AS design FROM pages WHERE id = $1`,
      [pageId]
    );
    design = r.rows[0]?.design ?? null;
  } else {
    const row = readDataFile<any[]>('pages.json', []).find(p => p.id === pageId);
    design = row ? (row.live_snapshot || row) : null;
  }
  if (typeof design === 'string') {
    try { design = JSON.parse(design); } catch { design = null; }
  }
  const defs = slotDefsFromDesign(design);
  designCache.set(pageId, { at: Date.now(), defs });
  return defs;
}

/** Places taken per option (and per widget pool): every confirmed/active entry (excluding waitlisted, declined, pending). */
export async function takenCounts(pageId: string, countUnit: 'entries' | 'pax' = 'entries'): Promise<Map<string, number>> {
  const isPax = countUnit === 'pax';
  const [byOption, byWidget] = await Promise.all([
    pool.query(
      isPax
        ? `SELECT ss.widget_id, ss.option_id, COALESCE(SUM(GREATEST(1, COALESCE(s.party_size, 1))), 0)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status NOT IN ('waitlisted', 'declined', 'pending')
            GROUP BY ss.widget_id, ss.option_id`
        : `SELECT ss.widget_id, ss.option_id, COUNT(*)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status NOT IN ('waitlisted', 'declined', 'pending')
            GROUP BY ss.widget_id, ss.option_id`,
      [pageId]
    ),
    pool.query(
      isPax
        ? `SELECT widget_id, COALESCE(SUM(weight), 0)::int AS taken
             FROM (
               SELECT DISTINCT ss.widget_id, ss.submission_id, GREATEST(1, COALESCE(s.party_size, 1)) AS weight
                 FROM submission_slots ss
                 JOIN submissions s ON s.id = ss.submission_id
                WHERE ss.page_id = $1 AND s.status NOT IN ('waitlisted', 'declined', 'pending')
             ) sub
            GROUP BY widget_id`
        : `SELECT ss.widget_id, COUNT(DISTINCT ss.submission_id)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status NOT IN ('waitlisted', 'declined', 'pending')
            GROUP BY ss.widget_id`,
      [pageId]
    )
  ]);
  const counts = new Map<string, number>(
    byOption.rows.map((row: any) => [slotKey(row.widget_id, row.option_id), Number(row.taken)])
  );
  for (const row of byWidget.rows) {
    counts.set(poolKey(row.widget_id), Number(row.taken));
  }
  return counts;
}

/** Waitlisted load per option (and per widget pool), used to enforce waitlistCap cleanly. */
export async function waitlistCounts(pageId: string, countUnit: 'entries' | 'pax' = 'entries'): Promise<Map<string, number>> {
  const isPax = countUnit === 'pax';
  const [byOption, byWidget] = await Promise.all([
    pool.query(
      isPax
        ? `SELECT ss.widget_id, ss.option_id, COALESCE(SUM(GREATEST(1, COALESCE(s.party_size, 1))), 0)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status = 'waitlisted'
            GROUP BY ss.widget_id, ss.option_id`
        : `SELECT ss.widget_id, ss.option_id, COUNT(*)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status = 'waitlisted'
            GROUP BY ss.widget_id, ss.option_id`,
      [pageId]
    ),
    pool.query(
      isPax
        ? `SELECT widget_id, COALESCE(SUM(weight), 0)::int AS taken
             FROM (
               SELECT DISTINCT ss.widget_id, ss.submission_id, GREATEST(1, COALESCE(s.party_size, 1)) AS weight
                 FROM submission_slots ss
                 JOIN submissions s ON s.id = ss.submission_id
                WHERE ss.page_id = $1 AND s.status = 'waitlisted'
             ) sub
            GROUP BY widget_id`
        : `SELECT ss.widget_id, COUNT(DISTINCT ss.submission_id)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status = 'waitlisted'
            GROUP BY ss.widget_id`,
      [pageId]
    )
  ]);
  const counts = new Map<string, number>(
    byOption.rows.map((row: any) => [slotKey(row.widget_id, row.option_id), Number(row.taken)])
  );
  for (const row of byWidget.rows) {
    counts.set(poolKey(row.widget_id), Number(row.taken));
  }
  return counts;
}

function describe(
  defs: Map<string, SlotDef>,
  taken: Map<string, number>,
  waitlistTaken?: Map<string, number>,
  waitlistCap = 0
): Record<string, Availability> {
  const out: Record<string, Availability> = {};
  for (const [key, def] of defs) {
    // Only options a guest's page has something to say about.
    if (def.capacity === null && !def.closed) continue;
    const used = def.pooled ? (taken.get(poolKey(def.widget)) ?? 0) : (taken.get(key) ?? 0);
    const wlUsed = waitlistTaken
      ? (def.pooled ? (waitlistTaken.get(poolKey(def.widget)) ?? 0) : (waitlistTaken.get(key) ?? 0))
      : 0;
    const avail = availabilityOf(def, used);
    if (waitlistCap > 0 && wlUsed >= waitlistCap) {
      avail.waitlist = false;
    }
    out[key] = avail;
  }
  return out;
}

/** The numbers for a campaign's limited / closed options, keyed "widget::option". */
export function getAvailability(
  pageId: string,
  useDb: boolean,
  opts: {
    fresh?: boolean;
    fileTaken?: Map<string, number>;
    fileWaitlistTaken?: Map<string, number>;
    policy?: CapacityPolicy | null;
  } = {}
): Promise<Record<string, Availability>> {
  const countUnit: 'entries' | 'pax' = opts.policy?.enabled && opts.policy?.countUnit === 'pax' ? 'pax' : 'entries';
  const waitlistCap = opts.policy?.enabled ? Math.max(0, Math.floor(Number(opts.policy?.waitlistCap) || 0)) : 0;
  const hit = availabilityCache.get(pageId);
  if (!opts.fresh && useDb && hit && Date.now() - hit.at < AVAILABILITY_TTL_MS) return hit.value;

  const value = (async () => {
    const rawDefs = await getSlotDefs(pageId, useDb);
    const defs = applyCapacityPolicyToDefs(rawDefs, opts.policy);
    const taken = useDb ? await takenCounts(pageId, countUnit) : (opts.fileTaken ?? new Map<string, number>());
    const wlTaken = waitlistCap > 0
      ? (useDb ? await waitlistCounts(pageId, countUnit) : (opts.fileWaitlistTaken ?? new Map<string, number>()))
      : undefined;
    return describe(defs, taken, wlTaken, waitlistCap);
  })();
  if (useDb) {
    availabilityCache.set(pageId, { at: Date.now(), value });
    // A failed lookup must not be served again for the rest of the second.
    value.catch(() => availabilityCache.delete(pageId));
  }
  return value;
}
