import { pool } from './db.js';
import { readDataFile } from './fileStorage.js';
import {
  slotDefsFromDesign,
  resolveSlotDefsForAudience,
  applyCapacityPolicyToDefs,
  availabilityOf,
  slotKey,
  poolKey,
  type SlotDef,
  type Availability,
  type CapacityPolicy
} from './slotHelpers.js';
import {
  isTimeSlotInAutoReleaseWindow,
  computeEffectiveTakenWithNoShowRelease
} from './timeSlotHelpers.js';

export const VIP_POOL_SQL = `(COALESCE(s.form_data->>'_vip_pool', '') = 'true' OR (COALESCE(s.form_data->>'Guest Type', '') <> '' AND LOWER(s.form_data->>'Guest Type') <> 'public'))`;

export function isVipPoolSubmission(s: any): boolean {
  const fd = typeof s?.form_data === 'string'
    ? (() => { try { return JSON.parse(s.form_data); } catch { return {}; } })()
    : (s?.form_data || {});
  if (fd?._vip_pool === true || String(fd?._vip_pool || '') === 'true') return true;
  const gt = String(fd?.['Guest Type'] || '').trim().toLowerCase();
  return Boolean(gt) && gt !== 'public';
}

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
  availabilityCache.delete(`${pageId}:public`);
  availabilityCache.delete(`${pageId}:vip`);
}

/** Called when a campaign is published or its design otherwise changes, so new limits apply at once. */
export function clearSlotCache(pageId?: string) {
  if (pageId) {
    designCache.delete(pageId);
    availabilityCache.delete(pageId);
    availabilityCache.delete(`${pageId}:public`);
    availabilityCache.delete(`${pageId}:vip`);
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

/**
 * For any TimeSlotPicker slot with `autoReleaseNoShow` enabled that is currently inside its
 * live release window (`[start + releaseAfterMinutes, end)`), replaces raw booked counts
 * with effective taken counts (checked-in + fresh walk-ins + optional latecomer buffer).
 */
async function applyAutoReleaseCountsToMap(
  pageId: string,
  defs: Map<string, SlotDef>,
  takenMap: Map<string, number>,
  countUnit: 'entries' | 'pax',
  audienceFilter: 'all' | 'public' | 'vip',
  now: Date = new Date()
): Promise<void> {
  const isPax = countUnit === 'pax';
  const audienceWhere = audienceFilter === 'vip'
    ? ` AND ${VIP_POOL_SQL}`
    : (audienceFilter === 'public' ? ` AND NOT ${VIP_POOL_SQL}` : '');

  for (const [key, def] of defs) {
    if (!def.autoReleaseNoShow || def.pooled) continue;
    if (audienceFilter === 'all' && def.poolAudience) continue;
    if (audienceFilter !== 'all' && def.poolAudience !== audienceFilter) continue;
    const releaseMins = def.noShowReleaseMinutes ?? 10;
    const win = isTimeSlotInAutoReleaseWindow(def.option, releaseMins, now);
    if (!win.active) continue;

    const res = await pool.query(
      `SELECT s.created_at, s.checked_in_at, s.party_size, s.form_data
         FROM submission_slots ss
         JOIN submissions s ON s.id = ss.submission_id
        WHERE ss.page_id = $1 AND ss.widget_id = $2 AND ss.option_id = $3
          AND s.status NOT IN ('waitlisted', 'declined', 'pending')${audienceWhere}`,
      [pageId, def.widget, def.option]
    );
    const effective = computeEffectiveTakenWithNoShowRelease(
      res.rows.map((row: any) => ({
        weight: isPax ? Math.max(1, Number(row.party_size) || 1) : 1,
        createdAt: row.created_at,
        checkedInAt: row.checked_in_at,
        formData: row.form_data
      })),
      def.option,
      {
        releaseAfterMinutes: releaseMins,
        lateBufferPercent: def.noShowLateBufferPercent ?? 0,
        now
      }
    );
    takenMap.set(key, effective);
  }
}

/** Places taken per option (and per widget pool): every confirmed/active entry (excluding waitlisted, declined, pending). */
export async function takenCounts(
  pageId: string,
  countUnit: 'entries' | 'pax' = 'entries',
  audienceFilter: 'all' | 'public' | 'vip' = 'all'
): Promise<Map<string, number>> {
  const isPax = countUnit === 'pax';
  const audienceWhere = audienceFilter === 'vip'
    ? ` AND ${VIP_POOL_SQL}`
    : (audienceFilter === 'public' ? ` AND NOT ${VIP_POOL_SQL}` : '');
  const [byOption, byWidget] = await Promise.all([
    pool.query(
      isPax
        ? `SELECT ss.widget_id, ss.option_id, COALESCE(SUM(GREATEST(1, COALESCE(s.party_size, 1))), 0)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status NOT IN ('waitlisted', 'declined', 'pending')${audienceWhere}
            GROUP BY ss.widget_id, ss.option_id`
        : `SELECT ss.widget_id, ss.option_id, COUNT(*)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status NOT IN ('waitlisted', 'declined', 'pending')${audienceWhere}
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
                WHERE ss.page_id = $1 AND s.status NOT IN ('waitlisted', 'declined', 'pending')${audienceWhere}
             ) sub
            GROUP BY widget_id`
        : `SELECT ss.widget_id, COUNT(DISTINCT ss.submission_id)::int AS taken
             FROM submission_slots ss
             JOIN submissions s ON s.id = ss.submission_id
            WHERE ss.page_id = $1 AND s.status NOT IN ('waitlisted', 'declined', 'pending')${audienceWhere}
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
  waitlistCap = 0,
  audienceTaken?: Map<string, number>
): Record<string, Availability> {
  const out: Record<string, Availability> = {};
  for (const [key, def] of defs) {
    // Only options a guest's page has something to say about.
    if (def.capacity === null && !def.closed) continue;
    const activeMap = def.poolAudience && audienceTaken ? audienceTaken : taken;
    const used = def.pooled ? (activeMap.get(poolKey(def.widget)) ?? 0) : (activeMap.get(key) ?? 0);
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
    fileAudienceTaken?: Map<string, number>;
    fileWaitlistTaken?: Map<string, number>;
    policy?: CapacityPolicy | null;
    audience?: 'public' | 'vip';
  } = {}
): Promise<Record<string, Availability>> {
  const audience: 'public' | 'vip' = opts.audience === 'vip' ? 'vip' : 'public';
  const cacheKey = `${pageId}:${audience}`;
  const countUnit: 'entries' | 'pax' = opts.policy?.enabled && opts.policy?.countUnit === 'pax' ? 'pax' : 'entries';
  const waitlistCap = opts.policy?.enabled ? Math.max(0, Math.floor(Number(opts.policy?.waitlistCap) || 0)) : 0;
  const hit = availabilityCache.get(cacheKey);
  if (!opts.fresh && useDb && hit && Date.now() - hit.at < AVAILABILITY_TTL_MS) return hit.value;

  const value = (async () => {
    const rawDefs = await getSlotDefs(pageId, useDb);
    const policyDefs = applyCapacityPolicyToDefs(rawDefs, opts.policy);
    const defs = resolveSlotDefsForAudience(policyDefs, audience);
    const hasSplitPools = Array.from(defs.values()).some(d => Boolean(d.poolAudience));
    const taken = useDb ? await takenCounts(pageId, countUnit, 'all') : (opts.fileTaken ?? new Map<string, number>());
    const audienceTaken = hasSplitPools
      ? (useDb ? await takenCounts(pageId, countUnit, audience) : (opts.fileAudienceTaken ?? taken))
      : undefined;
    if (useDb) {
      const now = new Date();
      await applyAutoReleaseCountsToMap(pageId, defs, taken, countUnit, 'all', now);
      if (audienceTaken) {
        await applyAutoReleaseCountsToMap(pageId, defs, audienceTaken, countUnit, audience, now);
      }
    }
    const wlTaken = waitlistCap > 0
      ? (useDb ? await waitlistCounts(pageId, countUnit) : (opts.fileWaitlistTaken ?? new Map<string, number>()))
      : undefined;
    return describe(defs, taken, wlTaken, waitlistCap, audienceTaken);
  })();
  if (useDb) {
    availabilityCache.set(cacheKey, { at: Date.now(), value });
    // A failed lookup must not be served again for the rest of the second.
    value.catch(() => availabilityCache.delete(cacheKey));
  }
  return value;
}
