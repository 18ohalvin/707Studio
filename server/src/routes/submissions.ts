import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { Router, Request, Response } from 'express';
import { resolveUploadDir } from '../uploads.js';
import { pool, getDbStatus } from '../db.js';
import { readDataFile, writeDataFile } from '../fileStorage.js';
import { requireAuth, getClaims, optionalClaims } from '../auth.js';
import { accessiblePageIds, canAccessProject, canViewPublicPage, findProjectForEntry } from '../access.js';
import { PLACEHOLDER_EMAIL, WISHLIST_KEY, ENGRAVING_KEY, emailKeyOf, clientKeyOf, phoneKeyOf, publicEntry, stripInternal, normalizeAccessCodeAlnum, formatAccessCode } from '../submissionHelpers.js';
import { extractProjectVipConfig, isValidVipToken } from '../vipAccess.js';
import {
  sendPassEmail,
  sendWaitlistEmail,
  sendPromotedEmail,
  sendApplicationReceivedEmail,
  sendDeclinedEmail,
  sendReminderEmail
} from '../mailer.js';
import { route, storeFor, unavailable } from '../routeSupport.js';
import {
  evaluateDoorScanPolicy,
  extractRowCalendarDate,
  getCalendarDayKey,
  getStartOfDayUtcIso,
  isGuestCurrentlyInsideToday,
  isRowDateMatchingToday,
  isSameCalendarDay
} from '../doorScanPolicy.js';

/** Date(s) a pass is valid for at the gate: booked time slots win over calendar choices & registration-day event_date. */
function extractGateValidDates(row: any): string {
  const slotDates = extractBookedTimeSlotDates(row);
  return slotDates.length > 0 ? slotDates.join(', ') : extractRowCalendarDate(row?.form_data);
}
import {
  slotKey,
  poolKey,
  normalizePicks,
  applyCapacityPolicyToDefs,
  resolveSlotDefsForAudience,
  decidePlaces,
  evaluateCampaignCapacity,
  canPromoteWaitlistedCandidate,
  type SlotDef,
  type SlotPick,
  type CapacityPolicy
} from '../slotHelpers.js';
import { getSlotDefs, getAvailability, touchAvailability, takenCounts, VIP_POOL_SQL, isVipPoolSubmission } from '../slots.js';
import {
  parseTimeSlotOptionId,
  extractBookedTimeSlotIds,
  extractBookedTimeSlotDates,
  extractUsedTimeSlotRecords,
  evaluateTimeSlotScan,
  checkDailyTimeSlotQuota,
  isTimeSlotInAutoReleaseWindow,
  computeEffectiveTakenWithNoShowRelease,
  type TimeSlotScanResult
} from '../timeSlotHelpers.js';
import { withClient } from '../dbClient.js';
import {
  getQueueSettings,
  saveQueueSettings,
  listScheduledReminderCampaigns,
  getNextQueueNumber,
  processQueueProgression,
  processQueueBatch,
  notifyPickupReady,
  renderTemplate,
  sendWhatsAppNotification,
  getWaLogs,
  generateWaLinkPayload,
  extractPhoneNumber,
  normalizeWhatsAppNumber,
  formatWhatsAppDisplay,
  evaluateRegistrationWindow,
  evaluateAccessGate,
  evaluateDoorHours,
  pickNextServiceEngravingIds,
  assignServiceEngravingStations,
  type ServiceStationSlot
} from '../queueManager.js';
import { publicBaseUrl } from '../publicUrl.js';
import {
  recordWaLog,
  isReminderDue,
  collectAllowlistColumns,
  resolveAllowlistFieldValue,
  type AllowlistEntry,
  type AllowlistMatchMode
} from '../queueHelpers.js';
import {
  listAllowlist,
  importAllowlist,
  deleteAllowlistEntries,
  findMatchingAllowlistEntry,
  findAllowlistEntryById,
  markAllowlistClaimed,
  previewAllowlistSync,
  applyAllowlistSync,
  listAllowlistRevisions,
  rollbackAllowlistRevision,
  signVerificationToken,
  verifyVerificationToken
} from '../allowlistStore.js';
import {
  getPageStatus,
  ensureSessionRestored,
  initPageWhatsApp,
  disconnectPageWhatsApp,
  sendBaileysMessage
} from '../baileysManager.js';

export const submissionsRouter = Router();

/**
 * Where entries live.
 *
 * With a database in use (production, or any deployment with a connection
 * string) the database is the only store: if it cannot be reached the request
 * is answered "try again" (503) — never written to a local file, which the
 * Campaign Hub and the door scanner do not read, so a guest would hold a pass
 * that the door does not know. The JSON file is only the storage of a
 * development machine that has no database at all.
 */
let inMemorySubmissions: any[] = readDataFile<any[]>('submissions.json', []);

/** Statuses a studio operator may assign. Check-in state lives in checked_in_at, not here. */
const ALLOWED_STATUSES = ['pending', 'registered', 'submitted', 'confirmed', 'waitlisted', 'winner', 'declined'];
/** Queue lifecycle statuses, including service drop-off & pickup readiness. */
const ALLOWED_QUEUE_STATUSES = ['waiting', 'called', 'admitted', 'engraving', 'ready_pickup', 'completed', 'expired'];
/** Statuses that mean the guest now holds a place. */
const HAS_PLACE = ['registered', 'confirmed', 'winner'];

/** Guest answers are a handful of short fields; anything this big is not a form entry. */
const MAX_FORM_DATA_BYTES = 32 * 1024;

function refreshMemory() {
  inMemorySubmissions = readDataFile<any[]>('submissions.json', inMemorySubmissions);
}

function persistMemory() {
  writeDataFile('submissions.json', inMemorySubmissions);
}

/** A row as staff see it: parsed answers, without the database's own bookkeeping keys. */
function normalizeRow(row: any) {
  if (!row) return row;
  const clean: any = stripInternal(row);
  const fd = typeof clean.form_data === 'string' ? JSON.parse(clean.form_data) : (clean.form_data || {});

  // Guarantee session answer on the choice column for adidas x SATISFY / atmos drops
  const isSatisfyOrAtmos = row.page_id === 'proj-1792652006255' ||
    String(row.brand_slug || '').toLowerCase() === 'atmos' ||
    Boolean(fd['multiplechoice_1793178196321']) ||
    Boolean(fd['BOOK YOUR SPOT']) ||
    (Array.isArray(fd['Access Valid For']) && fd['Access Valid For'].some((x: any) => /5k|run|raffle/i.test(x?.label || '')));

  if (isSatisfyOrAtmos) {
    if (!fd['multiplechoice_1793178196321'] || !Array.isArray(fd['multiplechoice_1793178196321']) || fd['multiplechoice_1793178196321'].length === 0) {
      fd['multiplechoice_1793178196321'] = ['5K RUN + RAFFLE ENTRIES'];
    }
    if (!fd['BOOK YOUR SPOT'] || !Array.isArray(fd['BOOK YOUR SPOT']) || fd['BOOK YOUR SPOT'].length === 0) {
      fd['BOOK YOUR SPOT'] = ['5K RUN + RAFFLE ENTRIES'];
    }
    if (!fd['Access Valid For'] || !Array.isArray(fd['Access Valid For']) || fd['Access Valid For'].length === 0 || fd['Access Valid For'][0]?.label === 'Single Day Admission') {
      fd['Access Valid For'] = [{
        id: 'opt_1',
        label: '5K RUN + RAFFLE ENTRIES',
        sublabel: '30 Oct 2026',
        description: ''
      }];
    }
  }

  return {
    ...clean,
    form_data: fd
  };
}

/**
 * Human-readable door code with a mandatory hyphen before the last 3 characters
 * whenever total length > 3 (e.g. XX-XXX, XXX-XXX).
 * Uses an unambiguous character set (excluding 0/O and 1/I to prevent reading/typing mistakes).
 * 31^6 provides > 887 million combinations with instant readability on passes and door scanners.
 */
function generateTicketCode(): string {
  const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  let raw = '';
  for (let i = 0; i < 6; i++) raw += alphabet[crypto.randomInt(alphabet.length)];
  return formatAccessCode(raw);
}

function parsePageIds(req: Request): string[] {
  const raw = [req.query.page_ids, req.body?.page_ids].find(Boolean);
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : String(raw).split(',');
  return list.map(s => String(s).trim()).filter(Boolean);
}

/**
 * The page ids a staff request may touch: what it asked for, narrowed to the
 * campaigns its account can access. null = no restriction (superadmin asking
 * for everything). An empty array means nothing is visible.
 */
async function scopedPageIds(req: Request, res: Response, strict: boolean, write = false): Promise<string[] | null> {
  const requested = parsePageIds(req);
  if (req.query.page_id) requested.push(String(req.query.page_id));
  const allowed = await accessiblePageIds(getClaims(res), { strict, write });
  if (!allowed) return requested.length ? requested : null;
  return requested.length ? requested.filter(id => allowed.has(id)) : [...allowed];
}

const inScope = (scope: string[] | null, pageId: string) => scope === null || scope.includes(pageId);

/** The existing entry for this visit's key, this email, or ticket code, if either has registered already. */
async function findExisting(
  pageId: string,
  clientKey: string | null,
  emailKey: string | null,
  ticketCode?: string | null,
  activeOnly = false
) {
  const cleanCode = ticketCode ? ticketCode.trim().toLowerCase() : null;
  if (!clientKey && !emailKey && !cleanCode) return null;
  const activeClause = activeOnly
    ? `AND status <> 'declined' AND checked_out_at IS NULL AND COALESCE(queue_status, 'waiting') <> 'completed'`
    : '';
  const result = await pool.query(
    `SELECT * FROM submissions
      WHERE page_id = $1
        ${activeClause}
        AND (
          ($2::text IS NOT NULL AND client_key = $2::text) OR 
          ($3::text IS NOT NULL AND email_key = $3::text) OR
          ($4::text IS NOT NULL AND LOWER(ticket_code) = $4::text)
        )
      ORDER BY created_at DESC, id DESC
      LIMIT 1`,
    [pageId, clientKey, emailKey, cleanCode]
  );
  return result.rows[0] || null;
}

/** Checks whether an active registration on this campaign already uses the same normalised WhatsApp number. */
async function findExistingByPhone(pageId: string, phoneKey: string | null, activeOnly = false) {
  if (!phoneKey) return null;
  const activeClause = activeOnly
    ? `AND status <> 'declined' AND checked_out_at IS NULL AND COALESCE(queue_status, 'waiting') <> 'completed'`
    : `AND status <> 'declined'`;
  const result = await pool.query(
    `SELECT * FROM submissions
      WHERE page_id = $1
        AND phone_key = $2::text
        AND duplicate_of IS NULL
        ${activeClause}
      ORDER BY created_at DESC, id DESC
      LIMIT 1`,
    [pageId, phoneKey]
  );
  return result.rows[0] || null;
}

type InsertOutcome =
  | { kind: 'inserted'; row: any }
  | { kind: 'conflict' }
  | { kind: 'duplicate_phone' }
  | { kind: 'campaign_full'; code: 'slots_full' | 'waitlist_full'; message: string }
  | { kind: 'full'; full: SlotDef[]; waitlistFull?: boolean };

interface CampaignCapTxConfig {
  limitMode: 'overall' | 'per_day';
  maxRegistrations: number;
  countUnit: 'entries' | 'pax';
  whenFull: 'stop' | 'waitlist';
  waitlistCap: number;
  targetDayIso: string;
}

interface InsertCapacityOptions {
  policy?: CapacityPolicy | null;
  campaignCap?: CampaignCapTxConfig | null;
  /** Skip atomic phone_key uniqueness guard (used by TimeSlotPicker repeat bookings and campaigns with phone dedup disabled). */
  allowDuplicatePhone?: boolean;
}

/**
 * Stores an entry together with the places it takes, in one transaction.
 *
 * Campaign-wide caps (`overall` / `per_day`) AND per-option/pool caps are both
 * counted and written while holding deterministic advisory locks, so however many
 * guests reach for the last place at once, nobody ends up over the limit.
 */
async function insertWithPlaces(
  entry: any,
  chosen: SlotDef[],
  wantsWaitlist: boolean,
  capOpts: InsertCapacityOptions = {}
): Promise<InsertOutcome> {
  const limited = chosen.filter(d => d.capacity !== null).sort((a, b) => slotKey(a.widget, a.option).localeCompare(slotKey(b.widget, b.option)));
  const policy = capOpts.policy || null;
  const campaignCap = capOpts.campaignCap || null;
  const countUnit: 'entries' | 'pax' = policy?.enabled && policy.countUnit === 'pax' ? 'pax' : 'entries';
  const incomingWeight = countUnit === 'pax' ? Math.max(1, Number(entry.party_size) || 1) : 1;
  const waitlistCap = policy?.enabled ? Math.max(0, Math.floor(Number(policy.waitlistCap) || 0)) : 0;

  return withClient(pool, async (client) => {
    try {
      await client.query('BEGIN');
      let status: string = entry.status;

      // 1. Atomic campaign-wide (overall / per_day) capacity check inside the transaction lock
      if (campaignCap && campaignCap.maxRegistrations > 0) {
        const capLockKey = campaignCap.limitMode === 'per_day'
          ? `cap:${entry.page_id}:day:${campaignCap.targetDayIso}`
          : `cap:${entry.page_id}:overall`;
        await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [capLockKey]);

        const capRes = await client.query(
          `SELECT status, party_size, form_data->>'event_iso_date' AS day_iso, created_at
           FROM submissions
          WHERE page_id = $1 AND status NOT IN ('declined')`,
          [entry.page_id]
        );
        let currentLoad = 0;
        let currentWaitlist = 0;
        const isPerDay = campaignCap.limitMode === 'per_day';
        for (const r of capRes.rows) {
          const rowDay = String(r.day_iso || (r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : ''));
          if (isPerDay && rowDay !== campaignCap.targetDayIso) continue;
          const w = campaignCap.countUnit === 'pax' ? Math.max(1, Number(r.party_size) || 1) : 1;
          if (r.status === 'waitlisted') currentWaitlist += w;
          else currentLoad += w;
        }
        const capEval = evaluateCampaignCapacity({
          capacity: campaignCap.maxRegistrations,
          taken: currentLoad,
          waitlistTaken: currentWaitlist,
          incomingWeight: campaignCap.countUnit === 'pax' ? Math.max(1, Number(entry.party_size) || 1) : 1,
          whenFull: campaignCap.whenFull,
          waitlistCap: campaignCap.waitlistCap
        });
        if (!capEval.ok) {
          await client.query('ROLLBACK');
          return { kind: 'campaign_full', code: capEval.code, message: capEval.message };
        }
        if (capEval.waitlisted) status = 'waitlisted';
      }

      // 2. Atomic per-option / widget-pool capacity check inside the transaction lock
      if (limited.length) {
        const lockKeys = Array.from(
          new Set(
            limited.map(d => {
              const audSuffix = d.poolAudience ? `:${d.poolAudience}` : '';
              return d.pooled
                ? `places:${entry.page_id}:pool:${d.widget}${audSuffix}`
                : `places:${entry.page_id}:${slotKey(d.widget, d.option)}${audSuffix}`;
            })
          )
        ).sort();
        for (const lockKey of lockKeys) {
          await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [lockKey]);
        }
        const taken = new Map<string, number>();
        const wlTaken = new Map<string, number>();
        const pooledWidgetCounts = new Map<string, number>();
        const pooledWidgetWlCounts = new Map<string, number>();
        const isPax = countUnit === 'pax';

        for (const d of limited) {
          if (d.pooled) {
            if (!pooledWidgetCounts.has(d.widget)) {
              const r = await client.query(
                isPax
                  ? `SELECT COALESCE(SUM(weight), 0)::int AS taken
                     FROM (
                       SELECT DISTINCT ss.submission_id, GREATEST(1, COALESCE(s.party_size, 1)) AS weight
                         FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                        WHERE ss.page_id = $1 AND ss.widget_id = $2 AND s.status NOT IN ('waitlisted', 'declined', 'pending')
                     ) sub`
                  : `SELECT COUNT(DISTINCT ss.submission_id)::int AS taken
                     FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                    WHERE ss.page_id = $1 AND ss.widget_id = $2 AND s.status NOT IN ('waitlisted', 'declined', 'pending')`,
                [entry.page_id, d.widget]
              );
              pooledWidgetCounts.set(d.widget, r.rows[0].taken);
            }
            taken.set(slotKey(d.widget, d.option), pooledWidgetCounts.get(d.widget) ?? 0);

            if (waitlistCap > 0) {
              if (!pooledWidgetWlCounts.has(d.widget)) {
                const wr = await client.query(
                  isPax
                    ? `SELECT COALESCE(SUM(weight), 0)::int AS taken
                       FROM (
                         SELECT DISTINCT ss.submission_id, GREATEST(1, COALESCE(s.party_size, 1)) AS weight
                           FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                          WHERE ss.page_id = $1 AND ss.widget_id = $2 AND s.status = 'waitlisted'
                       ) sub`
                    : `SELECT COUNT(DISTINCT ss.submission_id)::int AS taken
                       FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                      WHERE ss.page_id = $1 AND ss.widget_id = $2 AND s.status = 'waitlisted'`,
                  [entry.page_id, d.widget]
                );
                pooledWidgetWlCounts.set(d.widget, wr.rows[0].taken);
              }
              wlTaken.set(slotKey(d.widget, d.option), pooledWidgetWlCounts.get(d.widget) ?? 0);
            }
          } else {
            const audWhere = d.poolAudience === 'vip'
              ? ` AND ${VIP_POOL_SQL}`
              : (d.poolAudience === 'public' ? ` AND NOT ${VIP_POOL_SQL}` : '');
            const releaseMins = d.noShowReleaseMinutes ?? 10;
            const autoRelNow = new Date();
            const isAutoRelActive = Boolean(
              d.autoReleaseNoShow && isTimeSlotInAutoReleaseWindow(d.option, releaseMins, autoRelNow).active
            );
            if (isAutoRelActive) {
              const r = await client.query(
                `SELECT s.created_at, s.checked_in_at, s.party_size, s.form_data
                   FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                  WHERE ss.page_id = $1 AND ss.widget_id = $2 AND ss.option_id = $3 AND s.status NOT IN ('waitlisted', 'declined', 'pending')${audWhere}`,
                [entry.page_id, d.widget, d.option]
              );
              const effective = computeEffectiveTakenWithNoShowRelease(
                r.rows.map((row: any) => ({
                  weight: isPax ? Math.max(1, Number(row.party_size) || 1) : 1,
                  createdAt: row.created_at,
                  checkedInAt: row.checked_in_at,
                  formData: row.form_data
                })),
                d.option,
                {
                  releaseAfterMinutes: releaseMins,
                  lateBufferPercent: d.noShowLateBufferPercent ?? 0,
                  now: autoRelNow
                }
              );
              taken.set(slotKey(d.widget, d.option), effective);
            } else {
              const r = await client.query(
                isPax
                  ? `SELECT COALESCE(SUM(GREATEST(1, COALESCE(s.party_size, 1))), 0)::int AS taken
                     FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                    WHERE ss.page_id = $1 AND ss.widget_id = $2 AND ss.option_id = $3 AND s.status NOT IN ('waitlisted', 'declined', 'pending')${audWhere}`
                  : `SELECT COUNT(*)::int AS taken
                     FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                    WHERE ss.page_id = $1 AND ss.widget_id = $2 AND ss.option_id = $3 AND s.status NOT IN ('waitlisted', 'declined', 'pending')${audWhere}`,
                [entry.page_id, d.widget, d.option]
              );
              taken.set(slotKey(d.widget, d.option), r.rows[0].taken);
            }

            if (waitlistCap > 0) {
              const wr = await client.query(
                isPax
                  ? `SELECT COALESCE(SUM(GREATEST(1, COALESCE(s.party_size, 1))), 0)::int AS taken
                     FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                    WHERE ss.page_id = $1 AND ss.widget_id = $2 AND ss.option_id = $3 AND s.status = 'waitlisted'`
                  : `SELECT COUNT(*)::int AS taken
                     FROM submission_slots ss JOIN submissions s ON s.id = ss.submission_id
                    WHERE ss.page_id = $1 AND ss.widget_id = $2 AND ss.option_id = $3 AND s.status = 'waitlisted'`,
                [entry.page_id, d.widget, d.option]
              );
              wlTaken.set(slotKey(d.widget, d.option), wr.rows[0].taken);
            }
          }
        }
        const decision = decidePlaces(
          limited,
          d => taken.get(slotKey(d.widget, d.option)) ?? 0,
          wantsWaitlist,
          {
            incomingWeight,
            waitlistCap,
            waitlistTakenOf: d => wlTaken.get(slotKey(d.widget, d.option)) ?? 0
          }
        );
        if (!decision.ok) {
          await client.query('ROLLBACK');
          return { kind: 'full', full: decision.full, waitlistFull: decision.waitlistFull };
        }
        if (decision.waitlisted) status = 'waitlisted';
      }

      if (entry.phone_key && !capOpts.allowDuplicatePhone) {
        await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`phone:${entry.page_id}:${entry.phone_key}`]);
        const phoneTaken = await client.query(
          `SELECT id FROM submissions WHERE page_id = $1 AND phone_key = $2 AND duplicate_of IS NULL AND status <> 'declined' AND COALESCE(queue_status, 'waiting') <> 'expired' LIMIT 1`,
          [entry.page_id, entry.phone_key]
        );
        if (phoneTaken.rows.length > 0) {
          await client.query('ROLLBACK');
          return { kind: 'duplicate_phone' };
        }
      }

      const inserted = await client.query(
        `INSERT INTO submissions
         (id, page_id, brand_slug, submission_type, form_data, ticket_code, ip_address, user_agent, status, created_at, email_key, client_key, phone_key, party_size, queue_number, queue_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       ON CONFLICT DO NOTHING
       RETURNING *`,
        [entry.id, entry.page_id, entry.brand_slug, entry.submission_type, JSON.stringify(entry.form_data), entry.ticket_code,
        entry.ip_address, entry.user_agent, status, entry.created_at, entry.email_key, entry.client_key, entry.phone_key,
        entry.party_size || 1, entry.queue_number || null, entry.queue_status || 'waiting']
      );
      if (!inserted.rows[0]) {
        await client.query('ROLLBACK');
        return { kind: 'conflict' };
      }
      if (chosen.length) {
        await client.query(
          `INSERT INTO submission_slots (submission_id, page_id, widget_id, option_id)
         SELECT $1, $2, w, o FROM unnest($3::text[], $4::text[]) AS t(w, o)
         ON CONFLICT DO NOTHING`,
          [entry.id, entry.page_id, chosen.map(d => d.widget), chosen.map(d => d.option)]
        );
      }
      await client.query('COMMIT');
      return { kind: 'inserted', row: inserted.rows[0] };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => { });
      throw err;
    }
  });
}

/** Places taken per option (and widget pool) in development mode (no database): from the entries held in memory. */
function fileTakenCounts(
  pageId: string,
  countUnit: 'entries' | 'pax' = 'entries',
  audienceFilter: 'all' | 'public' | 'vip' = 'all'
): Map<string, number> {
  refreshMemory();
  const taken = new Map<string, number>();
  for (const s of inMemorySubmissions) {
    if (s.page_id !== pageId || ['waitlisted', 'declined', 'pending'].includes(s.status)) continue;
    if (audienceFilter === 'vip' && !isVipPoolSubmission(s)) continue;
    if (audienceFilter === 'public' && isVipPoolSubmission(s)) continue;
    const weight = countUnit === 'pax' ? Math.max(1, Number(s.party_size) || 1) : 1;
    const seenWidgets = new Set<string>();
    for (const pick of Array.isArray(s.slot_picks) ? s.slot_picks : []) {
      const key = slotKey(pick.widget, pick.option);
      taken.set(key, (taken.get(key) || 0) + weight);
      if (pick.widget && !seenWidgets.has(pick.widget)) {
        seenWidgets.add(pick.widget);
        const pKey = poolKey(pick.widget);
        taken.set(pKey, (taken.get(pKey) || 0) + weight);
      }
    }
  }
  return taken;
}

/** Waitlisted load per option (and widget pool) in development mode (no database). */
function fileWaitlistCounts(pageId: string, countUnit: 'entries' | 'pax' = 'entries'): Map<string, number> {
  refreshMemory();
  const taken = new Map<string, number>();
  for (const s of inMemorySubmissions) {
    if (s.page_id !== pageId || s.status !== 'waitlisted') continue;
    const weight = countUnit === 'pax' ? Math.max(1, Number(s.party_size) || 1) : 1;
    const seenWidgets = new Set<string>();
    for (const pick of Array.isArray(s.slot_picks) ? s.slot_picks : []) {
      const key = slotKey(pick.widget, pick.option);
      taken.set(key, (taken.get(key) || 0) + weight);
      if (pick.widget && !seenWidgets.has(pick.widget)) {
        seenWidgets.add(pick.widget);
        const pKey = poolKey(pick.widget);
        taken.set(pKey, (taken.get(pKey) || 0) + weight);
      }
    }
  }
  return taken;
}

/** Why a registration could not take its places, in the shape the guest's page acts on. */
async function placesRefusal(
  res: Response,
  pageId: string,
  useDb: boolean,
  full: SlotDef[],
  opts: { fileTaken?: Map<string, number>; fileAudienceTaken?: Map<string, number>; fileWaitlistTaken?: Map<string, number>; policy?: CapacityPolicy | null; waitlistFull?: boolean; audience?: 'public' | 'vip' } = {}
) {
  return res.status(409).json({
    success: false,
    code: opts.waitlistFull ? 'waitlist_full' : 'slots_full',
    error: opts.waitlistFull
      ? 'Registration and waitlist are both full for one of the choices you selected.'
      : 'One of the places you chose has just been reserved.',
    full: full.map(d => ({ widget: d.widget, option: d.option, label: d.label, waitlist: opts.waitlistFull ? false : d.waitlist })),
    availability: await getAvailability(pageId, useDb, {
      fresh: true,
      fileTaken: opts.fileTaken,
      fileAudienceTaken: opts.fileAudienceTaken,
      fileWaitlistTaken: opts.fileWaitlistTaken,
      policy: opts.policy,
      audience: opts.audience
    })
  });
}

/** Live campaign-level availability & window state so public forms can show full/paused state before submit. */
async function computeCampaignAvailability(pageId: string, useDb: boolean, qs: any, targetDayIso?: string) {
  const rules = qs?.rules;
  const win = evaluateRegistrationWindow(rules);
  const cap = rules?.capacity;
  const enabled = Boolean(cap?.enabled);
  const limitMode: 'overall' | 'per_day' | 'per_option' = cap?.limitMode || 'overall';
  const countUnit: 'entries' | 'pax' = cap?.countUnit === 'pax' ? 'pax' : 'entries';
  const whenFull: 'stop' | 'waitlist' = cap?.whenFull === 'waitlist' ? 'waitlist' : 'stop';
  const waitlistCap = Math.max(0, Math.floor(Number(cap?.waitlistCap) || 0));
  const maxReg = enabled && (limitMode === 'overall' || limitMode === 'per_day') && Number(cap?.maxRegistrations) > 0
    ? Math.floor(Number(cap.maxRegistrations))
    : null;
  const dayIso = targetDayIso || new Date().toISOString().slice(0, 10);

  let taken = 0;
  let waitlistTaken = 0;
  if (maxReg !== null) {
    if (useDb) {
      const capRes = await pool.query(
        `SELECT status, party_size, form_data->>'event_iso_date' AS day_iso, created_at
           FROM submissions
          WHERE page_id = $1 AND status NOT IN ('declined')`,
        [pageId]
      );
      for (const r of capRes.rows) {
        const rowDay = String(r.day_iso || (r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : ''));
        if (limitMode === 'per_day' && rowDay !== dayIso) continue;
        const w = countUnit === 'pax' ? Math.max(1, Number(r.party_size) || 1) : 1;
        if (r.status === 'waitlisted') waitlistTaken += w;
        else taken += w;
      }
    } else {
      refreshMemory();
      for (const r of inMemorySubmissions) {
        if (r.page_id !== pageId || r.status === 'declined') continue;
        const rowDay = String(r.form_data?.event_iso_date || (r.created_at ? String(r.created_at).slice(0, 10) : ''));
        if (limitMode === 'per_day' && rowDay !== dayIso) continue;
        const w = countUnit === 'pax' ? Math.max(1, Number(r.party_size) || 1) : 1;
        if (r.status === 'waitlisted') waitlistTaken += w;
        else taken += w;
      }
    }
  }

  const remaining = maxReg === null ? null : Math.max(0, maxReg - taken);
  const full = maxReg !== null && remaining !== null && remaining <= 0;
  const waitlistOpen = whenFull === 'waitlist' && (waitlistCap <= 0 || waitlistTaken < waitlistCap);

  return {
    enabled,
    limitMode,
    countUnit,
    capacity: maxReg,
    taken,
    remaining,
    waitlistTaken,
    waitlistCap,
    waitlist: waitlistOpen,
    full,
    paused: Boolean(rules?.window?.paused),
    pausedTitle: String(rules?.window?.pausedTitle || 'Registration Paused'),
    pausedMessage: String(rules?.window?.pausedMessage || ''),
    pausedDisplay: 'bottom_sheet',
    windowState: win.ok ? 'open' : (win.code === 'registration_paused' ? 'paused' : (win.code === 'not_open_yet' ? 'not_open_yet' : 'closed')),
    windowTitle: win.ok
      ? ''
      : (win.code === 'registration_paused'
        ? String(rules?.window?.pausedTitle || 'Registration Paused')
        : win.code === 'not_open_yet'
          ? String(rules?.window?.beforeOpenTitle || 'Opening Soon')
          : String(rules?.window?.afterCloseTitle || 'Registration Closed')),
    windowMessage: win.ok ? '' : win.message,
    accessGate: {
      enabled: Boolean(rules?.accessGate?.enabled),
      mode: (rules?.accessGate?.mode || 'passcode') as 'passcode' | 'email_domain' | 'allowlist'
    }
  };
}

/**
 * Guards manual approval / promotion in Guest Database so staff cannot silently overbook
 * a limited campaign or limited option unless they explicitly pass `force: true`.
 */
async function checkApprovalCapacity(
  pageId: string,
  candidates: Array<{ id: string; status: string; party_size?: number; form_data?: any; created_at?: string; slot_picks?: SlotPick[] }>,
  useDb: boolean
): Promise<{ ok: true } | { ok: false; error: string }> {
  // Only rows currently NOT holding a place consume additional capacity when approved/confirmed.
  const newlyAdmitted = candidates.filter(c => !HAS_PLACE.includes(String(c.status)));
  if (!newlyAdmitted.length) return { ok: true };

  const qs = await getQueueSettings(pageId);
  const cap = qs.rules?.capacity;
  const countUnit: 'entries' | 'pax' = cap?.enabled && cap.countUnit === 'pax' ? 'pax' : 'entries';
  const weightOf = (row: { party_size?: number }) => countUnit === 'pax' ? Math.max(1, Number(row.party_size) || 1) : 1;

  // 1. Check campaign-wide overall / per_day cap (counting confirmed/active places only, not pending)
  if (cap?.enabled && (cap.limitMode === 'overall' || cap.limitMode === 'per_day') && cap.maxRegistrations > 0) {
    const isPerDay = cap.limitMode === 'per_day';
    const currentByDay = new Map<string, number>();
    let totalConfirmed = 0;

    if (useDb) {
      const r = await pool.query(
        `SELECT party_size, form_data->>'event_iso_date' AS day_iso, created_at
           FROM submissions
          WHERE page_id = $1 AND status NOT IN ('waitlisted', 'declined', 'pending')`,
        [pageId]
      );
      for (const row of r.rows) {
        const w = weightOf(row);
        totalConfirmed += w;
        const d = String(row.day_iso || (row.created_at ? new Date(row.created_at).toISOString().slice(0, 10) : ''));
        currentByDay.set(d, (currentByDay.get(d) || 0) + w);
      }
    } else {
      refreshMemory();
      for (const row of inMemorySubmissions) {
        if (row.page_id !== pageId || ['waitlisted', 'declined', 'pending'].includes(String(row.status))) continue;
        const w = weightOf(row);
        totalConfirmed += w;
        const d = String(row.form_data?.event_iso_date || (row.created_at ? String(row.created_at).slice(0, 10) : ''));
        currentByDay.set(d, (currentByDay.get(d) || 0) + w);
      }
    }

    if (isPerDay) {
      const addByDay = new Map<string, number>();
      for (const c of newlyAdmitted) {
        const form = typeof c.form_data === 'string' ? (() => { try { return JSON.parse(c.form_data); } catch { return {}; } })() : (c.form_data || {});
        const d = String(form?.event_iso_date || (c.created_at ? String(c.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10)));
        addByDay.set(d, (addByDay.get(d) || 0) + weightOf(c));
      }
      for (const [day, add] of addByDay) {
        const cur = currentByDay.get(day) || 0;
        if (cur + add > cap.maxRegistrations) {
          return {
            ok: false,
            error: `Approving would exceed the daily capacity limit for ${day} (${cur + add}/${cap.maxRegistrations} ${countUnit}).`
          };
        }
      }
    } else {
      const add = newlyAdmitted.reduce((sum, c) => sum + weightOf(c), 0);
      if (totalConfirmed + add > cap.maxRegistrations) {
        return {
          ok: false,
          error: `Approving would exceed the campaign capacity limit (${totalConfirmed + add}/${cap.maxRegistrations} ${countUnit}).`
        };
      }
    }
  }

  // 2. Check per-option / widget-pool caps for the newly admitted guests' chosen slots
  const defs = await getSlotDefs(pageId, useDb);
  const hasLimitedDefs = Array.from(defs.values()).some(d => d.capacity !== null);
  if (hasLimitedDefs) {
    const taken = useDb ? await takenCounts(pageId, countUnit) : fileTakenCounts(pageId, countUnit);
    const picksBySub = new Map<string, SlotPick[]>();

    if (useDb) {
      const sr = await pool.query(
        `SELECT submission_id, widget_id, option_id FROM submission_slots WHERE submission_id = ANY($1)`,
        [newlyAdmitted.map(c => c.id)]
      );
      for (const row of sr.rows) {
        const list = picksBySub.get(String(row.submission_id)) || [];
        list.push({ widget: String(row.widget_id), option: String(row.option_id) });
        picksBySub.set(String(row.submission_id), list);
      }
    } else {
      for (const c of newlyAdmitted) {
        if (Array.isArray(c.slot_picks)) picksBySub.set(c.id, c.slot_picks);
      }
    }

    const addOption = new Map<string, number>();
    const addPool = new Map<string, number>();
    for (const c of newlyAdmitted) {
      const picks = picksBySub.get(c.id) || [];
      const w = weightOf(c);
      const seenPools = new Set<string>();
      for (const p of picks) {
        const def = defs.get(slotKey(p.widget, p.option));
        if (!def || def.capacity === null) continue;
        if (def.pooled) {
          if (!seenPools.has(def.widget)) {
            seenPools.add(def.widget);
            const pk = poolKey(def.widget);
            const nextVal = (taken.get(pk) || 0) + (addPool.get(pk) || 0) + w;
            if (nextVal > def.capacity) {
              return {
                ok: false,
                error: `Approving would exceed the shared option pool limit (${nextVal}/${def.capacity} ${countUnit}).`
              };
            }
            addPool.set(pk, (addPool.get(pk) || 0) + w);
          }
        } else {
          const sk = slotKey(def.widget, def.option);
          const nextVal = (taken.get(sk) || 0) + (addOption.get(sk) || 0) + w;
          if (nextVal > def.capacity) {
            return {
              ok: false,
              error: `Approving would exceed the capacity limit for "${def.label || def.option}" (${nextVal}/${def.capacity} ${countUnit}).`
            };
          }
          addOption.set(sk, (addOption.get(sk) || 0) + w);
        }
      }
    }
  }

  return { ok: true };
}

/**
 * Emails the guest about their entry. Fire-and-forget on purpose: the entry is
 * already stored, so a mail problem must never fail a registration or hold up
 * the response the guest is waiting on.
 *
 * The ticket email carries the guest's e-ticket PDF — the file their own
 * browser makes right after they register. A guest with a place therefore
 * waits briefly for that file (see awaitingTicket); one who is waitlisted is
 * told so at once, and the PDF, already stored by then, goes out when they
 * come off the waitlist.
 */
function extractGuestEmailFromForm(form: Record<string, any>): string {
  const direct = String(form?.email || '').trim();
  if (direct && direct !== PLACEHOLDER_EMAIL && direct.includes('@')) return direct;
  if (!form || typeof form !== 'object') return '';
  for (const [k, raw] of Object.entries(form)) {
    if (typeof raw !== 'string') continue;
    const val = raw.trim();
    if (!val || val === PLACEHOLDER_EMAIL || !val.includes('@')) continue;
    if (/e-?mail/i.test(k) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      return val;
    }
  }
  return '';
}

async function notifyGuest(row: any, kind: 'new' | 'promoted' | 'received' | 'declined', ticketPdf?: Buffer | null, explicitBaseUrl?: string) {
  try {
    const form = typeof row?.form_data === 'string' ? JSON.parse(row.form_data) : (row?.form_data || {});
    const email = extractGuestEmailFromForm(form);
    if (!email) {
      console.log(`[Submissions] Email skipped (${kind}) for ${row?.id || 'unknown'} — no valid guest email.`);
      return;
    }

    const { campaign, liveUrl, liveLabel, isQueuePass } = await campaignAndLiveLink(row, explicitBaseUrl);

    let pdf = ticketPdf ?? null;
    if (!pdf && kind === 'promoted') pdf = await storedTicket(String(row.id));

    const qs = await getQueueSettings(row.page_id);
    if (qs.emailNotificationEnabled === false) {
      console.log(`[Submissions] Email skipped (${kind}) for ${email} — emailNotificationEnabled is false.`);
      return;
    }
    const triggers = qs.rules?.notifications?.triggers;

    const guest = {
      email,
      fullName: String(form.fullName || form.name || '').trim(),
      ticketCode: row.ticket_code || '',
      campaign,
      liveUrl,
      liveLabel,
      ticketPdf: pdf,
      queueNumber: row.queue_number,
      isQueuePass
    };

    if (kind === 'declined') {
      if (triggers?.declined && (!triggers.declined.enabled || !triggers.declined.email)) return;
      await sendDeclinedEmail(guest, qs.emailTemplates?.declined);
    } else if (kind === 'received' || row.status === 'pending') {
      if (triggers?.applicationReceived && (!triggers.applicationReceived.enabled || !triggers.applicationReceived.email)) return;
      await sendApplicationReceivedEmail(guest, qs.emailTemplates?.applicationReceived);
    } else if (kind === 'promoted') {
      if (triggers?.promoted && (!triggers.promoted.enabled || !triggers.promoted.email)) return;
      const attach = triggers?.promoted?.attachPdf !== false;
      await sendPromotedEmail({ ...guest, ticketPdf: attach ? pdf : null }, qs.emailTemplates?.promoted).then(r => markTicketEmailed(row.id, r));
    } else if (row.status === 'waitlisted') {
      if (triggers?.waitlist && (!triggers.waitlist.enabled || !triggers.waitlist.email)) return;
      await sendWaitlistEmail(guest, qs.emailTemplates?.waitlist);
    } else {
      if (triggers?.pass && (!triggers.pass.enabled || !triggers.pass.email)) {
        console.log(`[Submissions] Pass email skipped for ${email} — pass email trigger is disabled in campaign rules.`);
        return;
      }
      const attach = triggers?.pass?.attachPdf !== false;
      await sendPassEmail({ ...guest, ticketPdf: attach ? pdf : null }, qs.emailTemplates?.pass).then(r => markTicketEmailed(row.id, r));
    }
  } catch (err: any) {
    console.warn('[Submissions] Could not notify guest:', err?.message || err);
  }
}

/**
 * Auto-promotes the earliest waitlisted guest whose chosen option(s) & campaign cap
 * now have available room (only when rules.capacity.waitlistPromotion === 'auto').
 */
async function maybeAutoPromoteWaitlist(pageId: string, useDb: boolean) {
  try {
    const qs = await getQueueSettings(pageId);
    const cap = qs.rules?.capacity;
    if (!cap?.enabled || cap.waitlistPromotion !== 'auto') return;

    const countUnit: 'entries' | 'pax' = cap.countUnit === 'pax' ? 'pax' : 'entries';
    const rawDefs = await getSlotDefs(pageId, useDb);
    const defs = applyCapacityPolicyToDefs(rawDefs, cap);
    const hasOverallCap = (cap.limitMode === 'overall' || cap.limitMode === 'per_day') && cap.maxRegistrations > 0;

    if (useDb) {
      const wlRes = await pool.query(
        `SELECT * FROM submissions WHERE page_id = $1 AND status = 'waitlisted' ORDER BY created_at ASC LIMIT 50`,
        [pageId]
      );
      if (!wlRes.rows.length) return;

      const taken = await takenCounts(pageId, countUnit);
      const slotRows = await pool.query(
        `SELECT submission_id, widget_id, option_id FROM submission_slots WHERE submission_id = ANY($1)`,
        [wlRes.rows.map((r: any) => r.id)]
      );
      const picksMap = new Map<string, SlotPick[]>();
      for (const sr of slotRows.rows) {
        const list = picksMap.get(String(sr.submission_id)) || [];
        list.push({ widget: String(sr.widget_id), option: String(sr.option_id) });
        picksMap.set(String(sr.submission_id), list);
      }

      let campaignConfirmedByDay: Map<string, number> | null = null;
      let campaignTotalConfirmed = 0;
      if (hasOverallCap) {
        const cr = await pool.query(
          `SELECT party_size, form_data->>'event_iso_date' AS day_iso, created_at
             FROM submissions
            WHERE page_id = $1 AND status NOT IN ('waitlisted', 'declined', 'pending')`,
          [pageId]
        );
        campaignConfirmedByDay = new Map<string, number>();
        for (const r of cr.rows) {
          const w = countUnit === 'pax' ? Math.max(1, Number(r.party_size) || 1) : 1;
          campaignTotalConfirmed += w;
          const d = String(r.day_iso || (r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : ''));
          campaignConfirmedByDay.set(d, (campaignConfirmedByDay.get(d) || 0) + w);
        }
      }

      for (const candidate of wlRes.rows) {
        const weight = countUnit === 'pax' ? Math.max(1, Number(candidate.party_size) || 1) : 1;
        const picks = picksMap.get(String(candidate.id)) || [];
        let campaignCap: { capacity: number; taken: number } | null = null;
        if (hasOverallCap) {
          const form = typeof candidate.form_data === 'string'
            ? (() => { try { return JSON.parse(candidate.form_data); } catch { return {}; } })()
            : (candidate.form_data || {});
          const day = String(form?.event_iso_date || (candidate.created_at ? new Date(candidate.created_at).toISOString().slice(0, 10) : ''));
          const used = cap.limitMode === 'per_day' ? (campaignConfirmedByDay?.get(day) || 0) : campaignTotalConfirmed;
          campaignCap = { capacity: cap.maxRegistrations, taken: used };
        }
        const ok = canPromoteWaitlistedCandidate(
          picks,
          defs,
          d => (d.pooled ? (taken.get(poolKey(d.widget)) ?? 0) : (taken.get(slotKey(d.widget, d.option)) ?? 0)),
          { incomingWeight: weight, campaignCap }
        );
        if (!ok) continue;

        const next = await pool.query(
          `UPDATE submissions SET status = 'registered' WHERE id = $1 AND status = 'waitlisted' RETURNING *`,
          [candidate.id]
        );
        if (next.rows[0]) {
          touchAvailability(pageId);
          void notifyGuest(next.rows[0], 'promoted');
          return;
        }
      }
    } else {
      refreshMemory();
      const candidates = inMemorySubmissions
        .filter(s => s.page_id === pageId && s.status === 'waitlisted')
        .sort((a, b) => Date.parse(a.created_at || '0') - Date.parse(b.created_at || '0'));
      if (!candidates.length) return;

      const taken = fileTakenCounts(pageId, countUnit);
      for (const candidate of candidates) {
        const weight = countUnit === 'pax' ? Math.max(1, Number(candidate.party_size) || 1) : 1;
        const picks: SlotPick[] = Array.isArray(candidate.slot_picks) ? candidate.slot_picks : [];
        let campaignCap: { capacity: number; taken: number } | null = null;
        if (hasOverallCap) {
          const day = String(candidate.form_data?.event_iso_date || (candidate.created_at ? String(candidate.created_at).slice(0, 10) : ''));
          let used = 0;
          for (const r of inMemorySubmissions) {
            if (r.page_id !== pageId || ['waitlisted', 'declined', 'pending'].includes(String(r.status))) continue;
            const rDay = String(r.form_data?.event_iso_date || (r.created_at ? String(r.created_at).slice(0, 10) : ''));
            if (cap.limitMode === 'per_day' && rDay !== day) continue;
            used += countUnit === 'pax' ? Math.max(1, Number(r.party_size) || 1) : 1;
          }
          campaignCap = { capacity: cap.maxRegistrations, taken: used };
        }
        const ok = canPromoteWaitlistedCandidate(
          picks,
          defs,
          d => (d.pooled ? (taken.get(poolKey(d.widget)) ?? 0) : (taken.get(slotKey(d.widget, d.option)) ?? 0)),
          { incomingWeight: weight, campaignCap }
        );
        if (!ok) continue;

        candidate.status = 'registered';
        persistMemory();
        void notifyGuest(candidate, 'promoted');
        return;
      }
    }
  } catch (err: any) {
    console.warn('[Submissions] Auto-promote waitlist skipped:', err?.message || err);
  }
}

/** Sends the curated-approval WhatsApp invitation when a pending applicant is confirmed/selected. */
async function notifyApprovedWhatsApp(row: any, baseUrl: string) {
  try {
    const form = typeof row?.form_data === 'string' ? JSON.parse(row.form_data) : (row?.form_data || {});
    const phone = extractPhoneNumber(form);
    if (!phone) return;
    const qs = await getQueueSettings(row.page_id);
    if (!qs.enabled || !qs.waEnabled || !qs.waTemplates?.approved) return;

    const { campaign, liveUrl } = await campaignAndLiveLink(row);
    const passUrl = liveUrl || (row.ticket_code ? `${baseUrl}/${row.brand_slug}/${row.page_id}?code=${encodeURIComponent(row.ticket_code)}` : '');
    const text = renderTemplate(qs.waTemplates.approved, {
      name: String(form.fullName || form.name || 'Visitor').trim(),
      campaign: campaign || 'our event',
      queue_number: row.queue_number || '',
      party_size: row.party_size || 1,
      access_id: row.ticket_code || '',
      link: passUrl,
      epass_link: passUrl,
      pass_link: passUrl
    });
    await sendWhatsAppNotification(phone, text, {
      pageId: row.page_id,
      submissionId: row.id,
      event: 'approved',
      gatewayUrl: qs.waConnection?.gatewayUrl,
      apiToken: qs.waConnection?.apiToken,
      provider: qs.waConnection?.provider
    });
  } catch (err: any) {
    console.warn('[Submissions] Could not send approval WhatsApp:', err?.message || err);
  }
}

export interface CampaignPassContext {
  campaign: string;
  brandSlug: string;
  slug: string;
  venue: string;
  eventDate: string;
  defaultGuestType: string;
  liveUrl: string;
  liveLabel?: string;
  isQueuePass?: boolean;
}

/** Resolves campaign metadata and direct live-pass URL in both PostgreSQL and standalone memory mode. */
export async function resolveCampaignPassContext(row: any, explicitBaseUrl?: string): Promise<CampaignPassContext> {
  const result: CampaignPassContext = {
    campaign: '',
    brandSlug: String(row?.brand_slug || ''),
    slug: '',
    venue: '',
    eventDate: '',
    defaultGuestType: 'Public',
    liveUrl: '',
    liveLabel: undefined,
    isQueuePass: undefined
  };
  try {
    const form = typeof row?.form_data === 'string'
      ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })()
      : (row?.form_data || {});
    let page: any = null;
    if (getDbStatus().isConnected && row?.page_id) {
      const r = await pool.query(
        `SELECT title, brand_slug, slug,
                COALESCE(live_snapshot->'pages', pages) AS funnel,
                COALESCE(live_snapshot->'widget_tree', widget_tree) AS widgets
           FROM pages WHERE id = $1`,
        [row.page_id]
      );
      page = r.rows[0] || null;
    } else if (row?.page_id) {
      const pagesFile = path.resolve(process.cwd(), 'data/pages.json');
      if (fs.existsSync(pagesFile)) {
        const list = JSON.parse(fs.readFileSync(pagesFile, 'utf-8'));
        if (Array.isArray(list)) {
          page = list.find((p: any) => p && String(p.id) === String(row.page_id)) || null;
        }
      }
    }
    if (page) {
      result.campaign = String(page.title || '');
      result.brandSlug = String(page.brand_slug || row.brand_slug || '');
      result.slug = String(page.slug || '');
      const funnel = Array.isArray(page.funnel)
        ? page.funnel
        : (Array.isArray(page.pages) ? page.pages : []);
      const widgets: any[] = [
        ...(Array.isArray(page.widgets) ? page.widgets : (Array.isArray(page.widget_tree) ? page.widget_tree : [])),
        ...funnel.flatMap((p: any) => (Array.isArray(p?.widget_tree) ? p.widget_tree : []))
      ];
      const queuePass = widgets.find(w => w && !w.isHidden && (w.type === 'LiveQueuePass' || w.props?.passMode === 'queue'));
      const standardPass = widgets.find(w => w && !w.isHidden && w.type === 'GuestEPass' && w.props?.passMode !== 'queue');

      const explicitPassPageId = String(form?._pass_page_id || '').trim();
      const explicitPassPage = explicitPassPageId
        ? funnel.find((p: any) => p && String(p.id) === explicitPassPageId)
        : null;
      const explicitPageWidget = Array.isArray(explicitPassPage?.widget_tree)
        ? explicitPassPage.widget_tree.find((w: any) => w && !w.isHidden && (w.type === 'LiveQueuePass' || w.type === 'GuestEPass'))
        : null;

      const explicitMode = String(form?._pass_mode || '').trim().toLowerCase();
      const subType = String(row?.submission_type || '').trim().toLowerCase();
      const hasEngravingOrder = Array.isArray(form?.['Engraving Order']) && form['Engraving Order'].length > 0;
      const qStatus = String(row?.queue_status || '').toLowerCase();
      const hasQueueProgression = qStatus === 'calling' || qStatus === 'engraving' || qStatus === 'ready_pickup' || qStatus === 'completed';

      let isQueueGuest: boolean;
      if (explicitPageWidget) {
        isQueueGuest = explicitPageWidget.type === 'LiveQueuePass' || explicitPageWidget.props?.passMode === 'queue';
      } else if (explicitMode === 'ticket' || explicitMode === 'pass' || subType === 'pass' || subType === 'ticket') {
        isQueueGuest = false;
      } else if (explicitMode === 'queue' || subType === 'queue') {
        isQueueGuest = true;
      } else if (queuePass && standardPass) {
        isQueueGuest = hasEngravingOrder || hasQueueProgression;
      } else {
        isQueueGuest = Boolean(queuePass || (!standardPass && row?.queue_number));
      }

      const targetPass = explicitPageWidget
        || (isQueueGuest ? (queuePass || standardPass) : (standardPass || queuePass));

      if (targetPass) {
        result.venue = String(targetPass.props?.venue || '').trim();
        result.eventDate = String(targetPass.props?.eventDate || '').trim();
        result.defaultGuestType = targetPass.props?.vipAccessEnabled
          ? 'Public'
          : (String(targetPass.props?.guestType || 'Public').trim() || 'Public');
      }
      const emailButton = isQueueGuest && queuePass
        ? queuePass.props?.trackEmailEnabled !== false
        : (standardPass ? standardPass.props?.trackEmailEnabled !== false : true);
      result.isQueuePass = isQueueGuest;
      result.liveLabel = String(targetPass?.props?.trackEmailLabel || '').trim()
        || (isQueueGuest ? 'OPEN LIVE QUEUE' : 'OPEN MY PASS');

      const base = explicitBaseUrl || publicBaseUrl();
      if (emailButton && result.slug && base && row?.ticket_code) {
        result.liveUrl = `${base}/${result.brandSlug}/${result.slug}?code=${encodeURIComponent(row.ticket_code)}`;
      }
    }
  } catch { /* the title and link are niceties, not a reason to skip the mail */ }
  return result;
}

/** Campaign title and direct link to the guest's live pass / queue page. */
async function campaignAndLiveLink(row: any, explicitBaseUrl?: string): Promise<{ campaign: string; liveUrl: string; liveLabel?: string; isQueuePass?: boolean }> {
  const ctx = await resolveCampaignPassContext(row, explicitBaseUrl);
  return { campaign: ctx.campaign, liveUrl: ctx.liveUrl, liveLabel: ctx.liveLabel, isQueuePass: ctx.isQueuePass };
}

/**
 * Resolves the active Gate Scanner stations assigned to a campaign in deterministic creation order
 * (e.g. Tab 1, Tab 2, Tab 3, Tab 4). Falls back to 1 station when no gate accounts are assigned.
 * Cached briefly per campaign so frequent scanner polls don't query `users` every few seconds.
 */
const SERVICE_STATIONS_CACHE_TTL_MS = 10_000;
const serviceStationsCache = new Map<string, { at: number; stations: ServiceStationSlot[] }>();

async function getActiveServiceStations(pageId: string, useDb: boolean): Promise<ServiceStationSlot[]> {
  if (!pageId) return [{ id: 'station-1', label: 'Station 1' }];
  const cacheKey = `${useDb ? 'db' : 'mem'}:${pageId}`;
  const cached = serviceStationsCache.get(cacheKey);
  if (cached && Date.now() - cached.at < SERVICE_STATIONS_CACHE_TTL_MS) {
    return cached.stations;
  }
  try {
    if (useDb) {
      const res = await pool.query(
        `SELECT id, name, device_label
           FROM users
          WHERE role = 'gate'
            AND assigned_project = $1
            AND COALESCE(status, 'active') = 'active'
            AND (expires_at IS NULL OR expires_at > NOW())
          ORDER BY created_at ASC, id ASC
          LIMIT 12`,
        [pageId]
      );
      if (res.rows.length > 0) {
        const stations = res.rows.map((u: any, idx: number) => ({
          id: String(u.id),
          label: String(u.device_label || u.name || `Scanner ${idx + 1}`).trim()
        }));
        serviceStationsCache.set(cacheKey, { at: Date.now(), stations });
        return stations;
      }
    } else {
      const users = readDataFile<any[]>('users.json', []);
      const nowMs = Date.now();
      const active = users
        .filter((u: any) =>
          String(u?.role) === 'gate' &&
          String(u?.assignedProject || u?.assigned_project || '') === String(pageId) &&
          String(u?.status || 'active') === 'active' &&
          (!u?.expiresAt || new Date(u.expiresAt).getTime() > nowMs)
        )
        .sort((a: any, b: any) => new Date(a.createdAt || a.created_at || 0).getTime() - new Date(b.createdAt || b.created_at || 0).getTime())
        .slice(0, 12);
      if (active.length > 0) {
        const stations = active.map((u: any, idx: number) => ({
          id: String(u.id),
          label: String(u.deviceLabel || u.device_label || u.name || `Scanner ${idx + 1}`).trim()
        }));
        serviceStationsCache.set(cacheKey, { at: Date.now(), stations });
        return stations;
      }
    }
  } catch (err: any) {
    console.warn('[Submissions] getActiveServiceStations error:', err?.message || err);
  }
  const fallback = [{ id: 'station-1', label: 'Station 1' }];
  serviceStationsCache.set(cacheKey, { at: Date.now(), stations: fallback });
  return fallback;
}

interface ServiceStationWithState extends ServiceStationSlot {
  paused: boolean;
}

/**
 * Resolves all active Gate Scanner stations assigned to a campaign in deterministic creation order
 * (e.g. Tab 1, Tab 2, Tab 3, Tab 4), separating active (accepting orders) from paused (On Break).
 */
async function getServiceStationsState(
  pageId: string,
  useDb: boolean,
  pausedIdsInput?: string[]
): Promise<{ allStations: ServiceStationWithState[]; activeStations: ServiceStationSlot[]; hasGateAccounts: boolean }> {
  const pausedSet = new Set((pausedIdsInput || []).map(s => String(s || '').trim()).filter(Boolean));
  const rawStations = await getActiveServiceStations(pageId, useDb);
  const hasGateAccounts = rawStations.length > 0 && rawStations[0].id !== 'station-1';
  const allStations: ServiceStationWithState[] = rawStations.map(s => ({
    ...s,
    paused: pausedSet.has(s.id)
  }));
  const activeStations: ServiceStationSlot[] = allStations
    .filter(s => !s.paused)
    .map(({ id, label }) => ({ id, label }));
  return { allStations, activeStations, hasGateAccounts };
}

/**
 * Auto-promotes waiting dropped-off engraving/service guests (`admitted`) into active
 * `engraving` (`Now Engraving`) in strict FIFO order and assigns each order to a specific
 * free active Gate Scanner station (`Tab 1`..`Tab N`). Paused ("On Break") stations are skipped.
 */
function projectUsesSelfLineFlow(project: any): boolean {
  if (!project || typeof project !== 'object') return false;
  const parseArr = (v: any): any[] => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') {
      try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; }
    }
    return [];
  };
  const checkTree = (tree: any[]): boolean =>
    tree.some((w: any) =>
      w && !w.isHidden &&
      (w.type === 'LiveQueuePass' || w.props?.passMode === 'queue') &&
      w.props?.engravingFlowMode === 'self_line'
    );
  for (const p of parseArr(project.pages)) {
    if (checkTree(parseArr(p?.widget_tree))) return true;
  }
  return checkTree(parseArr(project.widget_tree));
}

function resolveEffectiveDoorFlowMode(qs: any, project?: any): 'separate' | 'counter_redeem' | 'smart_single' | 'service_dropoff' | 'service_line' {
  const explicit = qs?.rules?.door?.doorFlowMode;
  if (
    explicit === 'counter_redeem' ||
    explicit === 'smart_single' ||
    explicit === 'service_dropoff' ||
    explicit === 'service_line'
  ) {
    return explicit;
  }
  if (project && projectUsesSelfLineFlow(project)) {
    return 'service_line';
  }
  return 'separate';
}

async function autoPromoteServiceEngraving(
  pageId: string,
  useDb: boolean,
  preferredStationId?: string | null
): Promise<any[]> {
  if (!pageId) return [];
  try {
    const qs = await getQueueSettings(pageId);
    const project = qs.rules?.door?.doorFlowMode && qs.rules.door.doorFlowMode !== 'separate'
      ? null
      : await findProjectForEntry(pageId, useDb);
    const doorMode = resolveEffectiveDoorFlowMode(qs, project);
    // In `service_line` mode, customers trigger `engraving` themselves when opening the Order Modal for the engraver.
    if (doorMode === 'counter_redeem' || doorMode === 'service_line') return [];
    const isServiceFlow = doorMode === 'service_dropoff';
    const { activeStations, hasGateAccounts } = await getServiceStationsState(pageId, useDb, qs.pausedStations);

    if (useDb) {
      return await withClient(pool, async (client) => {
        await client.query('BEGIN');
        try {
          await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`service-engraving:${pageId}`]);
          // Auto-heal: release any `engraving` order still pinned to a deleted/suspended/paused station
          // back to `admitted` (preserving original checked_in_at FIFO order) before promoting free slots.
          if (hasGateAccounts) {
            const activeIds = activeStations.map(s => s.id);
            await client.query(
              activeIds.length > 0
                ? `UPDATE submissions
                      SET queue_status = 'admitted',
                          form_data = COALESCE(form_data, '{}'::jsonb) - '_assigned_station_id' - '_assigned_station'
                    WHERE page_id = $1
                      AND queue_status = 'engraving'
                      AND checked_out_at IS NULL
                      AND COALESCE(form_data->>'_assigned_station_id', '') <> ''
                      AND NOT ((form_data->>'_assigned_station_id') = ANY($2::text[]))`
                : `UPDATE submissions
                      SET queue_status = 'admitted',
                          form_data = COALESCE(form_data, '{}'::jsonb) - '_assigned_station_id' - '_assigned_station'
                    WHERE page_id = $1
                      AND queue_status = 'engraving'
                      AND checked_out_at IS NULL
                      AND COALESCE(form_data->>'_assigned_station_id', '') <> ''`,
              activeIds.length > 0 ? [pageId, activeIds] : [pageId]
            );
          }
          const rowsRes = await client.query(
            `SELECT id, status, queue_status, checked_in_at, checked_out_at, queue_number, created_at, duplicate_of, form_data
               FROM submissions
              WHERE page_id = $1
                AND status != 'declined'
                AND duplicate_of IS NULL
                AND checked_in_at IS NOT NULL
                AND checked_out_at IS NULL
                AND queue_status IN ('admitted', 'engraving')`,
            [pageId]
          );
          const assignments = assignServiceEngravingStations(rowsRes.rows || [], activeStations, {
            isServiceFlow,
            preferredStationId,
            allowZeroStations: hasGateAccounts
          });
          if (!assignments.length) {
            await client.query('COMMIT');
            return [];
          }
          const updatedRows: any[] = [];
          for (const a of assignments) {
            const updated = await client.query(
              `UPDATE submissions
                  SET queue_status = 'engraving',
                      form_data = COALESCE(form_data, '{}'::jsonb) || jsonb_build_object(
                        '_assigned_station_id', $2::text,
                        '_assigned_station', $3::text
                      )
                WHERE id = $1
                  AND queue_status IN ('admitted', 'engraving')
                RETURNING *`,
              [a.rowId, a.stationId, a.stationLabel]
            );
            if (updated.rows[0]) updatedRows.push(updated.rows[0]);
          }
          await client.query('COMMIT');
          return updatedRows;
        } catch (err) {
          await client.query('ROLLBACK').catch(() => { });
          throw err;
        }
      });
    }

    refreshMemory();
    if (hasGateAccounts) {
      const activeIdSet = new Set(activeStations.map(s => s.id));
      let healed = false;
      for (let i = 0; i < inMemorySubmissions.length; i++) {
        const row = inMemorySubmissions[i];
        if (!row || String(row.page_id) !== String(pageId) || row.queue_status !== 'engraving' || row.checked_out_at) continue;
        const fd = typeof row.form_data === 'string'
          ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })()
          : (row.form_data || {});
        const stId = String(fd?._assigned_station_id || '').trim();
        if (stId && !activeIdSet.has(stId)) {
          const { _assigned_station_id: _a, _assigned_station: _b, ...restFd } = fd;
          inMemorySubmissions[i] = { ...row, queue_status: 'admitted', form_data: restFd };
          healed = true;
        }
      }
      if (healed) persistMemory();
    }
    const pageRows = inMemorySubmissions.filter(s => s && String(s.page_id) === String(pageId));
    const assignments = assignServiceEngravingStations(pageRows, activeStations, {
      isServiceFlow,
      preferredStationId,
      allowZeroStations: hasGateAccounts
    });
    if (!assignments.length) return [];
    const byId = new Map(assignments.map(a => [a.rowId, a]));
    const promotedRows: any[] = [];
    for (let i = 0; i < inMemorySubmissions.length; i++) {
      const row = inMemorySubmissions[i];
      const a = row ? byId.get(String(row.id)) : undefined;
      if (row && a && (row.queue_status === 'admitted' || row.queue_status === 'engraving')) {
        const prevFd = typeof row.form_data === 'string'
          ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })()
          : (row.form_data || {});
        inMemorySubmissions[i] = {
          ...row,
          queue_status: 'engraving',
          form_data: {
            ...prevFd,
            _assigned_station_id: a.stationId,
            _assigned_station: a.stationLabel
          }
        };
        promotedRows.push(inMemorySubmissions[i]);
      }
    }
    if (promotedRows.length) persistMemory();
    return promotedRows;
  } catch (err: any) {
    console.warn('[Submissions] autoPromoteServiceEngraving error:', err?.message || err);
    return [];
  }
}

/** Remembers that a ticket email went out, so a bulk send skips this guest. */
async function markTicketEmailed(id: string, result: { success?: boolean }) {
  if (!result?.success) return;
  try {
    await pool.query('UPDATE submissions SET ticket_emailed_at = NOW() WHERE id = $1', [id]);
  } catch (err: any) {
    console.warn('[Submissions] Could not record the ticket email:', err?.message || err);
  }
}

/** How long a new registration waits for its ticket PDF before the email goes out without it. */
const TICKET_WAIT_MS = 8_000;
/** Registrations holding a place whose email is waiting for the PDF, by entry id. */
const awaitingTicket = new Map<string, { row: any; timer: NodeJS.Timeout; baseUrl?: string }>();

/** Entry point for a fresh registration: pending/waitlist notice now, ticket email once the PDF is in (or after the short wait). */
function notifyNewEntry(row: any, baseUrl?: string) {
  if (row.status === 'pending') {
    void notifyGuest(row, 'received', null, baseUrl);
    return;
  }
  if (row.status === 'waitlisted' || !getDbStatus().isConnected) {
    void notifyGuest(row, 'new', null, baseUrl);
    return;
  }
  const id = String(row.id);
  const prev = awaitingTicket.get(id);
  if (prev) {
    clearTimeout(prev.timer);
    awaitingTicket.delete(id);
  }
  // If PDF attachment is disabled in campaign rules, dispatch immediately without waiting.
  void getQueueSettings(row.page_id).then((qs) => {
    if (qs.rules?.notifications?.triggers?.pass?.attachPdf === false) {
      void sendIfStillDue(id, null, baseUrl);
      return;
    }
    const timer = setTimeout(() => {
      awaitingTicket.delete(id);
      void sendIfStillDue(id, null, baseUrl);
    }, TICKET_WAIT_MS);
    awaitingTicket.set(id, { row, timer, baseUrl });
  }).catch(() => {
    const timer = setTimeout(() => {
      awaitingTicket.delete(id);
      void sendIfStillDue(id, null, baseUrl);
    }, TICKET_WAIT_MS);
    awaitingTicket.set(id, { row, timer, baseUrl });
  });
}

/**
 * The guest's ticket email, sent when its wait is over — unless things changed meanwhile:
 * staff may have emailed the ticket themselves, moved the guest to the waitlist, or removed them.
 */
async function sendIfStillDue(id: string, pdf: Buffer | null, baseUrl?: string) {
  try {
    const r = await pool.query('SELECT * FROM submissions WHERE id = $1', [id]);
    const row = r.rows[0];
    if (!row || row.ticket_emailed_at || !HAS_PLACE.includes(String(row.status))) return;
    await notifyGuest(row, 'new', pdf, baseUrl);
  } catch (err: any) {
    console.warn('[Submissions] Could not send the ticket email:', err?.message || err);
  }
}

async function storedTicket(id: string): Promise<Buffer | null> {
  try {
    const r = await pool.query('SELECT pdf FROM submission_tickets WHERE submission_id = $1', [id]);
    return r.rows[0]?.pdf || null;
  } catch {
    return null;
  }
}

const MAX_TICKET_PDF_BYTES = 3 * 1024 * 1024;

/**
 * PUT /api/submissions/:id/ticket-pdf - the guest's browser hands in the e-ticket it just made.
 * Only the browser that registered may do it (it alone holds the visit key), only
 * once, and only a real PDF of reasonable size is kept. If the guest's email is
 * waiting for it, the email goes out now with the file attached.
 */
submissionsRouter.put('/:id/ticket-pdf', express.raw({ type: 'application/pdf', limit: MAX_TICKET_PDF_BYTES }), route('store your ticket', async (req, res) => {
  const { id } = req.params;
  const key = clientKeyOf(req.get('x-entry-key'));
  const pdf: Buffer | undefined = Buffer.isBuffer(req.body) ? req.body : undefined;

  if (!pdf || pdf.length < 100 || pdf.subarray(0, 5).toString('latin1') !== '%PDF-') {
    return res.status(400).json({ success: false, error: 'That is not a PDF.' });
  }
  const store = await storeFor(res);
  if (!store) return;
  if (store !== 'db') return res.status(204).end(); // development without a database keeps no tickets

  const found = await pool.query('SELECT * FROM submissions WHERE id = $1', [id]);
  const row = found.rows[0];
  if (!row || !key || row.client_key !== key) {
    return res.status(403).json({ success: false, error: 'This ticket does not belong to you.' });
  }

  const saved = await pool.query(
    `INSERT INTO submission_tickets (submission_id, pdf) VALUES ($1, $2)
     ON CONFLICT (submission_id) DO UPDATE SET pdf = EXCLUDED.pdf, created_at = NOW()`,
    [id, pdf]
  );
  const waiting = awaitingTicket.get(String(id));
  if (saved.rowCount && waiting) {
    clearTimeout(waiting.timer);
    awaitingTicket.delete(String(id));
    void sendIfStillDue(String(id), pdf, waiting.baseUrl || publicBaseUrl(req));
  }
  return res.status(204).end();
}));


/**
 * PUT /api/submissions/:id/send-ticket - staff re-send a guest's e-ticket.
 * The body is the PDF the staff's browser just made from the guest's own entry
 * (same design, details and QR as the one on their screen at registration).
 * Only guests who hold a place, only within this account's campaigns, and
 * never twice: someone who already got a ticket email is skipped.
 * With ?store_only=1 the PDF is only kept (any status), and nothing is sent.
 * With ?force=1 a guest who already got the email gets it again.
 */
submissionsRouter.put('/:id/send-ticket', requireAuth, express.raw({ type: 'application/pdf', limit: MAX_TICKET_PDF_BYTES }), route('send this ticket', async (req, res) => {
  const id = String(req.params.id);
  const pdf: Buffer | undefined = Buffer.isBuffer(req.body) ? req.body : undefined;
  if (!pdf || pdf.length < 100 || pdf.subarray(0, 5).toString('latin1') !== '%PDF-') {
    return res.status(400).json({ success: false, error: 'That is not a PDF.' });
  }
  const store = await storeFor(res);
  if (!store) return;
  if (store !== 'db') return res.status(409).json({ success: false, error: 'Sending tickets needs the database.' });

  const scope = await scopedPageIds(req, res, true, true);
  const found = await pool.query('SELECT * FROM submissions WHERE id = $1', [id]);
  const row = found.rows[0];
  if (!row || !inScope(scope, row.page_id)) return res.status(404).json({ success: false, error: 'Submission not found.' });

  // store_only: keep the ticket for later, send nothing. Used before guests are taken off the
  // waitlist, so the email that goes out when they are promoted already has their PDF.
  if (req.query.store_only === '1') {
    await pool.query(
      `INSERT INTO submission_tickets (submission_id, pdf) VALUES ($1, $2)
       ON CONFLICT (submission_id) DO UPDATE SET pdf = EXCLUDED.pdf, created_at = NOW()`,
      [id, pdf]
    );
    return res.json({ success: true, result: 'stored' });
  }

  if (!HAS_PLACE.includes(String(row.status))) return res.json({ success: true, result: 'no_place' });
  // force: staff asked to send it again (the guest lost it or never saw it).
  if (row.ticket_emailed_at && req.query.force !== '1') return res.json({ success: true, result: 'already_sent' });

  const form = typeof row.form_data === 'string' ? JSON.parse(row.form_data) : (row.form_data || {});
  const email = String(form.email || '').trim();
  if (!email || email === PLACEHOLDER_EMAIL) return res.json({ success: true, result: 'no_email' });

  await pool.query(
    `INSERT INTO submission_tickets (submission_id, pdf) VALUES ($1, $2)
     ON CONFLICT (submission_id) DO UPDATE SET pdf = EXCLUDED.pdf, created_at = NOW()`,
    [id, pdf]
  );

  const { campaign, liveUrl, liveLabel, isQueuePass } = await campaignAndLiveLink(row);
  const qs = await getQueueSettings(row.page_id);
  const isResend = req.query.force === '1';

  const outcome: any = await sendPassEmail({
    email,
    fullName: String(form.fullName || form.name || '').trim(),
    ticketCode: row.ticket_code || '',
    campaign,
    liveUrl,
    liveLabel,
    ticketPdf: pdf,
    queueNumber: row.queue_number,
    isQueuePass,
    resend: isResend
  }, qs.emailTemplates?.pass);
  if (outcome.skipped) return res.json({ success: true, result: 'mail_off' });
  if (!outcome.success) return res.json({ success: true, result: 'failed', error: outcome.error || 'The mail server refused it.' });
  await markTicketEmailed(id, outcome);
  return res.json({ success: true, result: 'sent' });
}));

const ALLOWED_DOC_EXTENSIONS = new Set([
  'pdf', 'doc', 'docx', 'txt', 'rtf',
  'jpg', 'jpeg', 'png', 'webp', 'heic',
  'csv', 'xlsx', 'xls'
]);

const MAX_DOC_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

// POST /api/submissions/upload-document - Guest document/file upload endpoint
submissionsRouter.post('/upload-document', route('upload guest document', async (req, res) => {
  const { filename, dataUrl } = req.body || {};
  if (!filename || !dataUrl || typeof dataUrl !== 'string') {
    return res.status(400).json({ success: false, error: 'A filename and document dataUrl are required.' });
  }

  // Parse original filename and extension
  const rawName = String(filename).trim();
  const parts = rawName.split('.');
  const ext = parts.length > 1 ? parts.pop()!.toLowerCase().trim() : '';
  if (!ext || !ALLOWED_DOC_EXTENSIONS.has(ext)) {
    return res.status(400).json({
      success: false,
      error: `File type .${ext || 'unknown'} is not supported. Please upload PDF, Word, Excel, or image files.`
    });
  }

  // Extract base64 payload
  let buffer: Buffer;
  let mimeType = 'application/octet-stream';
  const dataMatch = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (dataMatch) {
    mimeType = dataMatch[1];
    buffer = Buffer.from(dataMatch[2], 'base64');
  } else {
    buffer = Buffer.from(dataUrl, 'base64');
  }

  if (buffer.length === 0) {
    return res.status(400).json({ success: false, error: 'The uploaded file is empty.' });
  }

  if (buffer.length > MAX_DOC_SIZE_BYTES) {
    return res.status(413).json({ success: false, error: 'The file exceeds the 25MB maximum limit.' });
  }

  const uploadDir = resolveUploadDir();
  const docsDir = path.join(uploadDir, 'documents');
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }

  const unique = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const savedName = `doc_${unique}.${ext}`;
  fs.writeFileSync(path.join(docsDir, savedName), buffer);

  const cleanOriginalName = path.basename(rawName).slice(0, 150);
  const fileUrl = `/uploads/documents/${savedName}`;

  return res.json({
    success: true,
    file: {
      url: fileUrl,
      name: cleanOriginalName,
      size: buffer.length,
      type: mimeType
    }
  });
}));

// POST /api/submissions - Submit raffle or RSVP entry (public)
submissionsRouter.post('/', route('record your entry', async (req, res) => {
  const { page_id, submission_type, form_data } = req.body || {};

  if (!form_data || typeof form_data !== 'object' || Array.isArray(form_data) || !String(form_data.fullName ?? '').trim() || !String(form_data.email ?? '').trim()) {
    return res.status(400).json({ success: false, error: 'Full name and email are required.' });
  }
  let fullName = String(form_data.fullName).trim();
  let email = String(form_data.email).trim();
  if (fullName.length > 200 || email.length > 254) {
    return res.status(400).json({ success: false, error: 'The name or email is too long.' });
  }
  if (Buffer.byteLength(JSON.stringify(form_data)) > MAX_FORM_DATA_BYTES) {
    return res.status(413).json({ success: false, error: 'This entry is too large.' });
  }

  const store = await storeFor(res);
  if (!store) return;

  // The campaign — and therefore the brand — comes from the server's own
  // record, never from the visitor. An entry for an unknown page would never
  // appear in any Campaign Hub, so refuse it instead of storing an orphan.
  const project = await findProjectForEntry(String(page_id || ''), store === 'db', true);
  // An unpublished campaign takes entries only from its owner or the
  // superadmin testing the funnel — the public cannot sign up to it yet.
  if (!project || !canViewPublicPage(optionalClaims(req), project)) {
    return res.status(404).json({ success: false, error: 'This campaign is not available.' });
  }

  const pageId = String(project.id);
  const emailKey = emailKeyOf(email);
  const clientKey = clientKeyOf(req.body?.client_key);
  const answers = { ...form_data, fullName, email };
  const phoneKey = phoneKeyOf(answers);
  const picks: SlotPick[] = normalizePicks(req.body?.slot_picks);
  const partySize = Math.max(1, Math.min(10, Number(answers.party_size || answers['Jumlah Tamu'] || answers['Party Size'] || answers.guests) || 1));
  const eventDate = extractRowCalendarDate(answers);

  // Auto-protect against bypassed single limited options or unassigned slots
  const slotDefs = await getSlotDefs(pageId, store === 'db');
  if (!picks.length && slotDefs.size > 0) {
    const limitedDefs = Array.from(slotDefs.values()).filter(d => d.capacity !== null);
    if (limitedDefs.length === 1) {
      picks.push({ widget: limitedDefs[0].widget, option: limitedDefs[0].option });
      const currentValid = answers['Access Valid For'];
      if (!currentValid || !Array.isArray(currentValid) || currentValid.length === 0 || currentValid[0]?.label === 'Single Day Admission') {
        answers['Access Valid For'] = [{
          id: limitedDefs[0].option,
          label: limitedDefs[0].label,
          sublabel: eventDate,
          description: ''
        }];
      }
      if (limitedDefs[0].widget && !answers[limitedDefs[0].widget]) {
        answers[limitedDefs[0].widget] = [limitedDefs[0].label];
      }
      if (!answers['BOOK YOUR SPOT']) {
        answers['BOOK YOUR SPOT'] = [limitedDefs[0].label];
      }
    }
  }

  const wantsWaitlist = req.body?.waitlist === true;
  const qs = await getQueueSettings(pageId);
  const rules = qs.rules;

  // 1. Modular Rule: Registration Schedule Window
  const windowCheck = evaluateRegistrationWindow(rules);
  if (!windowCheck.ok) {
    return res.status(403).json({ success: false, code: windowCheck.code, error: windowCheck.message });
  }

  // 2. Modular Rule: Private Access Gate (Passcode, Email Domain, or Seeded Invited List)
  const providedPasscode = String(req.body?.passcode || answers.passcode || answers.access_passcode || '').trim();
  const gateCheck = evaluateAccessGate(rules, email, providedPasscode);
  if (!gateCheck.ok) {
    return res.status(403).json({ success: false, code: gateCheck.code, error: gateCheck.message });
  }

  let matchedAllowlistEntry: AllowlistEntry | null = null;
  const verificationTokenRaw = String(req.body?.verification_token || answers.verification_token || '').trim();
  if (verificationTokenRaw) {
    const tokenCheck = verifyVerificationToken(verificationTokenRaw, pageId);
    if (tokenCheck.ok) {
      matchedAllowlistEntry = await findAllowlistEntryById(pageId, tokenCheck.entryId, store === 'db');
    }
  }
  if (rules?.accessGate?.enabled && rules.accessGate.mode === 'allowlist') {
    if (!matchedAllowlistEntry) {
      const matchBy = (rules.accessGate.allowlistMatchBy || 'phone') as AllowlistMatchMode;
      const phoneRaw = extractPhoneNumber(answers) || '';
      matchedAllowlistEntry = await findMatchingAllowlistEntry(
        pageId,
        { phone: phoneRaw, email, fullName },
        matchBy,
        store === 'db'
      );
    }
    if (!matchedAllowlistEntry) {
      return res.status(403).json({
        success: false,
        code: 'not_on_allowlist',
        error: rules.accessGate.allowlistNotFoundMessage?.trim() || 'Sorry, your details were not found on our invited guest list.'
      });
    }
  } else if (!matchedAllowlistEntry) {
    // Same-Link Auto-VIP Recognition:
    // On open public campaigns, if Campaign Hub has an Invited/VIP list seeded,
    // silently match by exact WhatsApp number or email and auto-upgrade matching guests to VIP
    // without blocking non-listed public guests.
    const phoneRaw = extractPhoneNumber(answers) || '';
    const cleanEmail = email && email !== PLACEHOLDER_EMAIL ? email : '';
    if (phoneRaw) {
      matchedAllowlistEntry = await findMatchingAllowlistEntry(
        pageId,
        { phone: phoneRaw },
        'phone',
        store === 'db'
      );
    }
    if (!matchedAllowlistEntry && cleanEmail) {
      matchedAllowlistEntry = await findMatchingAllowlistEntry(
        pageId,
        { email: cleanEmail },
        'email',
        store === 'db'
      );
    }
  }
  // Server-Authoritative Private VIP Link Verification:
  // When VIP Access is enabled on the campaign, only a valid signed ?vip=<token>, matched allowlist,
  // or authenticated campaign staff adding a walk-in VIP can grant the VIP tier.
  const vipSourceProject = (project as any)?.live_snapshot || project;
  const campaignVipCfg = extractProjectVipConfig(vipSourceProject);
  const resolvedVipLabel = campaignVipCfg.vipLabel || 'VIP';

  if (matchedAllowlistEntry) {
    const explicitNote = String(matchedAllowlistEntry.note || '').trim();
    const autoVipTier = explicitNote && /^(vip|vvip|kol|media|press)$/i.test(explicitNote)
      ? explicitNote.toUpperCase()
      : resolvedVipLabel;
    answers['Guest Type'] = autoVipTier;
  }

  const submittedVipToken = String(req.body?.vip_token || '').trim();
  const verifiedViaVipLink = Boolean(
    campaignVipCfg.enabled &&
    campaignVipCfg.token &&
    submittedVipToken &&
    isValidVipToken(submittedVipToken, campaignVipCfg.token)
  );
  const callerClaims = optionalClaims(req);
  const isStaffWalkIn = Boolean(callerClaims && canAccessProject(callerClaims, project));

  if (verifiedViaVipLink) {
    answers._vip_pool = true;
    if (!matchedAllowlistEntry || !answers['Guest Type'] || String(answers['Guest Type']).toLowerCase() === 'public') {
      answers['Guest Type'] = resolvedVipLabel;
    }
  } else if (isStaffWalkIn && typeof answers['Guest Type'] === 'string' && answers['Guest Type'].trim()) {
    const staffTier = answers['Guest Type'].trim();
    answers['Guest Type'] = staffTier.toLowerCase() === 'public'
      ? 'Public'
      : (staffTier.toLowerCase() === 'vip' ? resolvedVipLabel : staffTier.slice(0, 24));
  } else if (campaignVipCfg.enabled && !matchedAllowlistEntry) {
    answers['Guest Type'] = 'Public';
  }
  const matchedAllowlistEntryId: string | null = matchedAllowlistEntry ? matchedAllowlistEntry.id : null;

  // Auto-attach matched allowlist database fields (ID, Job Position, Organization, Branch, etc.)
  // onto the guest's official submission so Hub Guest Database & Door Scanner show them without re-typing.
  if (matchedAllowlistEntry) {
    if ((!fullName || fullName === 'Guest Participant') && matchedAllowlistEntry.full_name) {
      fullName = matchedAllowlistEntry.full_name;
      answers.fullName = matchedAllowlistEntry.full_name;
    }
    if ((!email || email === PLACEHOLDER_EMAIL) && matchedAllowlistEntry.email) {
      email = matchedAllowlistEntry.email;
      answers.email = matchedAllowlistEntry.email;
    }
    if (!extractPhoneNumber(answers) && matchedAllowlistEntry.phone) {
      answers.whatsapp = matchedAllowlistEntry.phone;
    }
    if (matchedAllowlistEntry.note && !answers['Guest Tier']) {
      answers['Guest Tier'] = matchedAllowlistEntry.note;
    }
    if (matchedAllowlistEntry.extra_fields && typeof matchedAllowlistEntry.extra_fields === 'object') {
      for (const [colKey, colVal] of Object.entries(matchedAllowlistEntry.extra_fields)) {
        const cleanKey = String(colKey || '').trim();
        const cleanVal = String(colVal || '').trim();
        if (!cleanKey || !cleanVal) continue;
        if (answers[cleanKey] === undefined || answers[cleanKey] === null || String(answers[cleanKey]).trim() === '') {
          answers[cleanKey] = cleanVal;
        }
      }
    }
  }

  // 3. Modular Rule: Queue Max Party Size clamp
  const effectivePartySize = rules?.queue?.enabled && rules.queue.maxPartySize > 0
    ? Math.min(partySize, rules.queue.maxPartySize)
    : partySize;

  // Apply unified Hub Rules capacity policy onto widget slot definitions
  const capacityPolicy: CapacityPolicy | null = rules?.capacity ? {
    enabled: Boolean(rules.capacity.enabled),
    whenFull: rules.capacity.whenFull === 'waitlist' ? 'waitlist' : 'stop',
    waitlistCap: Math.max(0, Math.floor(Number(rules.capacity.waitlistCap) || 0)),
    countUnit: rules.capacity.countUnit === 'pax' ? 'pax' : 'entries'
  } : null;
  const slotAudience: 'public' | 'vip' = verifiedViaVipLink ? 'vip' : 'public';
  const effectiveSlotDefs = resolveSlotDefsForAudience(
    applyCapacityPolicyToDefs(slotDefs, capacityPolicy),
    slotAudience
  );
  const effectiveCountUnit: 'entries' | 'pax' = capacityPolicy?.enabled && capacityPolicy.countUnit === 'pax' ? 'pax' : 'entries';
  const effectiveIncomingWeight = effectiveCountUnit === 'pax' ? effectivePartySize : 1;
  const effectiveWaitlistCap = capacityPolicy?.enabled ? (capacityPolicy.waitlistCap || 0) : 0;

  // 4. Modular Rule: Overall / Per-Day Campaign Capacity config
  // (Enforced atomically inside the PostgreSQL transaction lock in DB mode, or synchronously in memory mode)
  const targetDayIso = String(answers.event_iso_date || '').trim() || new Date().toISOString().slice(0, 10);
  const campaignCapConfig: CampaignCapTxConfig | null =
    rules?.capacity?.enabled &&
      (rules.capacity.limitMode === 'overall' || rules.capacity.limitMode === 'per_day') &&
      rules.capacity.maxRegistrations > 0
      ? {
        limitMode: rules.capacity.limitMode,
        maxRegistrations: Math.floor(Number(rules.capacity.maxRegistrations)),
        countUnit: rules.capacity.countUnit === 'pax' ? 'pax' : 'entries',
        whenFull: rules.capacity.whenFull === 'waitlist' ? 'waitlist' : 'stop',
        waitlistCap: Math.max(0, Math.floor(Number(rules.capacity.waitlistCap) || 0)),
        targetDayIso
      }
      : null;

  let capacityForcedWaitlist = false;
  if (store !== 'db' && campaignCapConfig) {
    refreshMemory();
    const isPerDay = campaignCapConfig.limitMode === 'per_day';
    let currentLoad = 0;
    let currentWaitlist = 0;
    for (const r of inMemorySubmissions) {
      if (r.page_id !== pageId || r.status === 'declined') continue;
      const rowDay = String(r.form_data?.event_iso_date || (r.created_at ? String(r.created_at).slice(0, 10) : ''));
      if (isPerDay && rowDay !== targetDayIso) continue;
      const weight = campaignCapConfig.countUnit === 'pax' ? Math.max(1, Number(r.party_size) || 1) : 1;
      if (r.status === 'waitlisted') currentWaitlist += weight;
      else currentLoad += weight;
    }
    const capEval = evaluateCampaignCapacity({
      capacity: campaignCapConfig.maxRegistrations,
      taken: currentLoad,
      waitlistTaken: currentWaitlist,
      incomingWeight: campaignCapConfig.countUnit === 'pax' ? effectivePartySize : 1,
      whenFull: campaignCapConfig.whenFull,
      waitlistCap: campaignCapConfig.waitlistCap
    });
    if (!capEval.ok) {
      return res.status(409).json({
        success: false,
        code: capEval.code,
        error: capEval.message
      });
    }
    if (capEval.waitlisted) capacityForcedWaitlist = true;
  }

  const requireApprovalEnabled = rules?.approval?.enabled ?? Boolean(qs.requireApproval);
  const initialStatus = capacityForcedWaitlist
    ? 'waitlisted'
    : (requireApprovalEnabled ? 'pending' : 'registered');
  const isExplicitPassBranch =
    String(submission_type || '').toLowerCase() === 'pass' ||
    String(answers._pass_mode || '').toLowerCase() === 'ticket';
  const hasEngravingPayload = Array.isArray(answers[ENGRAVING_KEY]) && answers[ENGRAVING_KEY].length > 0;
  const effectiveDoorMode = resolveEffectiveDoorFlowMode(qs, project);
  const isServiceOrder =
    effectiveDoorMode === 'service_dropoff' ||
    effectiveDoorMode === 'service_line' ||
    (hasEngravingPayload && effectiveDoorMode !== 'counter_redeem');
  // Service/Engraving drop-off orders do NOT get a queue number on registration —
  // their queue number is assigned in arrival order when the engraver scans their Drop-Off QR.
  const projectEventCfg = project?.event_config || project?.pages?.[0]?.page_settings?.eventConfig;
  const isExplicitContinuousReg = rules?.queue?.numberingMode === 'continuous' && projectEventCfg?.eventType !== 'daily_rolling';
  const shouldDailyResetOnReg = !isExplicitContinuousReg;
  const regQueueDateScope = shouldDailyResetOnReg
    ? new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
    : eventDate;
  const queueNumber = (isExplicitPassBranch || isServiceOrder) ? null : await getNextQueueNumber(pageId, store === 'db', regQueueDateScope);

  // Detect TimeSlotPicker widget in campaign design so repeat bookings up to maxSlotsPerDay issue a fresh QR
  // while enforcing per-customer daily slot quota and blocking double-booking the exact same hour.
  const allProjectWidgets: any[] = [];
  if (Array.isArray(project?.pages)) {
    for (const pg of project.pages) if (Array.isArray(pg?.widget_tree)) allProjectWidgets.push(...pg.widget_tree);
  }
  if (Array.isArray(project?.widget_tree)) allProjectWidgets.push(...project.widget_tree);

  // Enforce MultipleChoice maxSelections if configured on any non-disclaimer MultipleChoice widget
  if (picks.length > 0) {
    const picksByWidget = new Map<string, number>();
    for (const p of picks) {
      picksByWidget.set(p.widget, (picksByWidget.get(p.widget) || 0) + 1);
    }
    for (const w of allProjectWidgets) {
      if (w?.type !== 'MultipleChoice' || w.isHidden) continue;
      if (w.props?.variant === 'disclaimer-checklist' || w.props?.variant === 'disclaimer-agree') continue;
      const allowMulti = w.props?.allowMultiple ?? true;
      const maxSel = allowMulti ? Math.floor(Number(w.props?.maxSelections) || 0) : 1;
      if (maxSel > 0) {
        const count = picksByWidget.get(String(w.id)) || 0;
        if (count > maxSel) {
          return res.status(400).json({
            success: false,
            code: 'max_selections_exceeded',
            error: `You can select up to ${maxSel} option${maxSel === 1 ? '' : 's'} for ${w.props?.title || 'this question'}.`
          });
        }
      }
    }
  }
  const timeSlotWidget = allProjectWidgets.find(w => w?.type === 'TimeSlotPicker' && !w.isHidden);
  const requestedTimeSlotIds = Array.from(new Set([
    ...picks.map(p => p.option).filter(opt => Boolean(parseTimeSlotOptionId(opt))),
    ...(Array.isArray(answers.__time_slots__) ? answers.__time_slots__.map((s: any) => String(typeof s === 'string' ? s : s?.optionId || s?.id || '')).filter((id: string) => Boolean(parseTimeSlotOptionId(id))) : [])
  ]));
  const isTimeSlotMultiBooking = Boolean(timeSlotWidget && requestedTimeSlotIds.length > 0);
  if (isTimeSlotMultiBooking) {
    answers.__time_slots__ = requestedTimeSlotIds;
    const enforceDailyGuestLimit = timeSlotWidget.props?.limitSlotsPerDay !== false;
    const configuredMaxPerDay = verifiedViaVipLink && Number(timeSlotWidget.props?.vipMaxSlotsPerDay) > 0
      ? Number(timeSlotWidget.props.vipMaxSlotsPerDay)
      : Number(timeSlotWidget.props?.maxSlotsPerDay);
    const maxSlotsPerDay = enforceDailyGuestLimit
      ? Math.max(1, Math.min(24, configuredMaxPerDay || 4))
      : 24;
    let matchingCustomerRows: any[] = [];
    if (emailKey || phoneKey) {
      if (store === 'db') {
        const qRes = await pool.query(
          `SELECT id, status, checked_in_at, form_data FROM submissions
            WHERE page_id = $1
              AND status <> 'declined'
              AND (
                ($2::text IS NOT NULL AND LOWER(BTRIM(form_data->>'email')) = $2)
                OR ($3::text IS NOT NULL AND phone_key = $3)
              )`,
          [pageId, emailKey, phoneKey]
        );
        matchingCustomerRows = qRes.rows;
      } else {
        refreshMemory();
        matchingCustomerRows = inMemorySubmissions.filter(s =>
          s.page_id === pageId &&
          s.status !== 'declined' &&
          (
            (emailKey && emailKeyOf(s.form_data) === emailKey) ||
            (phoneKey && (s.phone_key ?? phoneKeyOf(s.form_data)) === phoneKey)
          )
        );
      }
    }
    const quota = checkDailyTimeSlotQuota(matchingCustomerRows, requestedTimeSlotIds, maxSlotsPerDay, {
      now: new Date(),
      timeZone: 'Asia/Jakarta',
      excludeMissedSlots: true
    });
    if (!quota.ok) {
      return res.status(409).json({
        success: false,
        code: quota.code || 'daily_slot_limit',
        error: quota.error || `Maximum ${maxSlotsPerDay} entry slots per day reached.`
      });
    }
  }

  const dupEnabled = isTimeSlotMultiBooking ? false : (rules?.duplicateGuard?.enabled !== false || isServiceOrder);
  const dupMatchBy = isServiceOrder ? 'both' : (rules?.duplicateGuard?.matchBy || 'both');
  const dupOnMatch = isServiceOrder ? 'return_existing' : (rules?.duplicateGuard?.onDuplicate || 'return_existing');

  // For TimeSlotPicker repeat bookings, salt email_key per booking so Postgres UNIQUE(page_id, email_key)
  // allows issuing a fresh QR for additional slots on the same day while form_data.email stays clean.
  const bookingEmailKey = isTimeSlotMultiBooking && emailKey
    ? `${emailKey}#ts_${crypto.randomBytes(4).toString('hex')}`
    : emailKey;

  const draft = () => ({
    id: `sub-${Date.now()}-${crypto.randomBytes(5).toString('hex')}`,
    page_id: pageId,
    brand_slug: project.brand_slug || 'atmos',
    submission_type: submission_type || 'raffle',
    form_data: answers,
    ticket_code: generateTicketCode(),
    ip_address: req.ip || '127.0.0.1',
    user_agent: req.get('user-agent') || '',
    status: initialStatus,
    created_at: new Date().toISOString(),
    email_key: bookingEmailKey,
    client_key: isTimeSlotMultiBooking ? null : clientKey,
    phone_key: phoneKey,
    party_size: effectivePartySize,
    queue_number: queueNumber,
    queue_status: 'waiting'
  });

  const alreadyRecorded = (row: any) => {
    if (dupOnMatch === 'block') {
      return res.status(409).json({
        success: false,
        code: 'duplicate_entry',
        error: 'You have already registered for this campaign.'
      });
    }
    if (!row.ticket_emailed_at && HAS_PLACE.includes(String(row.status)) && !awaitingTicket.has(String(row.id))) {
      notifyNewEntry(row, publicBaseUrl(req));
    }
    return res.status(200).json({ success: true, data: publicEntry(row), duplicate: true, message: 'Entry already recorded' });
  };

  const duplicatePhoneRefusal = () =>
    res.status(409).json({
      success: false,
      code: 'duplicate_phone',
      error: 'This WhatsApp number is already registered for this event.'
    });

  // 1-pass-per-invited-guest guarantee: if this invited guest already claimed a pass,
  // return their exact original QR pass instead of creating a duplicate registration
  // (skipped for TimeSlotPicker campaigns where repeat / missed-slot bookings are governed by checkDailyTimeSlotQuota).
  if (matchedAllowlistEntry?.submission_id && req.body?.requeue !== true && !isTimeSlotMultiBooking) {
    if (store === 'db') {
      const claimedRes = await pool.query(
        `SELECT * FROM submissions WHERE id = $1 AND page_id = $2 AND status <> 'declined' LIMIT 1`,
        [matchedAllowlistEntry.submission_id, pageId]
      );
      if (claimedRes.rows[0] && claimedRes.rows[0].queue_status !== 'expired') {
        return res.status(200).json({
          success: true,
          data: publicEntry(claimedRes.rows[0]),
          duplicate: true,
          message: 'Pass retrieved for verified invited guest'
        });
      }
    } else {
      refreshMemory();
      const claimedRow = inMemorySubmissions.find(
        r => String(r.id) === String(matchedAllowlistEntry!.submission_id) &&
          String(r.page_id) === pageId &&
          r.status !== 'declined' &&
          r.queue_status !== 'expired'
      );
      if (claimedRow) {
        return res.status(200).json({
          success: true,
          data: publicEntry(claimedRow),
          duplicate: true,
          message: 'Pass retrieved for verified invited guest'
        });
      }
    }
  }

  if (store === 'db') {
    const isRequeue = req.body?.requeue === true;
    const existing = dupEnabled && (dupMatchBy === 'email' || dupMatchBy === 'both')
      ? await findExisting(pageId, clientKey, emailKey, req.body?.ticket_code, isServiceOrder)
      : null;
    if (existing) {
      if (existing.queue_status === 'expired' || isRequeue) {
        if (rules?.queue?.enabled && rules.queue.allowSelfRequeue === false) {
          return res.status(403).json({ success: false, code: 'requeue_disabled', error: 'Self re-queueing is disabled for this campaign.' });
        }
        // Re-queueing after expired: issue a brand-new queue number
        const newQueueNum = await getNextQueueNumber(pageId, true, regQueueDateScope);
        const newTicketCode = generateTicketCode();
        const updatedRes = await pool.query(
          `UPDATE submissions
              SET queue_number = $1,
                  queue_status = 'waiting',
                  wa_notified_states = '[]'::jsonb,
                  ticket_code = $2,
                  ticket_emailed_at = NULL,
                  status = 'registered',
                  created_at = CURRENT_TIMESTAMP
            WHERE id = $3
            RETURNING *`,
          [newQueueNum, newTicketCode, existing.id]
        );
        const updatedRow = updatedRes.rows[0] || existing;
        touchAvailability(pageId);
        notifyNewEntry(updatedRow, publicBaseUrl(req));

        const existingForm = typeof existing.form_data === 'string' ? JSON.parse(existing.form_data) : (existing.form_data || {});
        const mergedForm = { ...existingForm, ...answers };
        const phone = extractPhoneNumber(mergedForm);
        if (phone) {
          void getQueueSettings(pageId).then(qs => {
            if (qs.enabled && qs.waEnabled && qs.activeWaStage === 'welcome') {
              const passUrl = `${publicBaseUrl(req)}/${project.brand_slug}/${project.slug}?code=${newTicketCode}`;
              const text = renderTemplate(qs.waTemplates.welcome, {
                name: fullName || existingForm.fullName || existingForm.name || 'Visitor',
                queue_number: newQueueNum,
                party_size: effectivePartySize,
                access_id: newTicketCode,
                link: passUrl,
                epass_link: passUrl,
                pass_link: passUrl,
                requeue_link: passUrl
              });
              void sendWhatsAppNotification(phone, text, {
                pageId,
                submissionId: updatedRow.id,
                event: 'welcome',
                gatewayUrl: qs.waConnection?.gatewayUrl,
                apiToken: qs.waConnection?.apiToken,
                provider: qs.waConnection?.provider
              });
            }
          });
        }

        return res.status(200).json({
          success: true,
          data: publicEntry(updatedRow),
          requeued: true,
          message: 'New queue number generated successfully'
        });
      }
      return alreadyRecorded(existing);
    }

    if (dupEnabled && phoneKey && (dupMatchBy === 'phone' || dupMatchBy === 'both')) {
      const existingByPhone = await findExistingByPhone(pageId, phoneKey, isServiceOrder);
      if (existingByPhone && existingByPhone.queue_status !== 'expired' && !isRequeue) {
        return dupOnMatch === 'return_existing' ? alreadyRecorded(existingByPhone) : duplicatePhoneRefusal();
      }
    }

    // Which of the guest's picks are options of this campaign, and which of those are limited or closed.
    const defs = picks.length ? effectiveSlotDefs : new Map<string, SlotDef>();
    const chosen = picks.map(p => defs.get(slotKey(p.widget, p.option))).filter((d): d is SlotDef => !!d);
    const closed = chosen.filter(d => d.closed);
    if (closed.length) {
      return res.status(409).json({
        success: false, code: 'option_closed', error: 'This option is no longer open for registration.',
        full: closed.map(d => ({ widget: d.widget, option: d.option, label: d.label, waitlist: false })),
        availability: await getAvailability(pageId, true, { fresh: true, policy: capacityPolicy })
      });
    }

    // The database itself refuses a second entry for the same visit/email and a repeated
    // Access ID, however many requests arrive at once (ON CONFLICT DO NOTHING, no error).
    const allowDuplicatePhone =
      isTimeSlotMultiBooking ||
      !dupEnabled ||
      (dupMatchBy !== 'phone' && dupMatchBy !== 'both');
    for (let attempt = 0; attempt < 5; attempt++) {
      const outcome = await insertWithPlaces(draft(), chosen, wantsWaitlist, {
        policy: capacityPolicy,
        campaignCap: campaignCapConfig,
        allowDuplicatePhone
      });
      if (outcome.kind === 'inserted') {
        touchAvailability(pageId);
        if (matchedAllowlistEntryId && outcome.row?.id) {
          void markAllowlistClaimed(pageId, matchedAllowlistEntryId, String(outcome.row.id), true);
        }
        notifyNewEntry(outcome.row, publicBaseUrl(req));

        // Send Welcome WhatsApp Notification if phone provided and WA notifications enabled
        // (skipped when curated approval is required so pending applicants don't get a pass link yet)
        const phone = extractPhoneNumber(answers);
        if (phone && outcome.row?.status !== 'pending') {
          void getQueueSettings(pageId).then(curQs => {
            if (curQs.enabled && curQs.waEnabled && curQs.activeWaStage === 'welcome') {
              const passUrl = `${publicBaseUrl(req)}/${project.brand_slug}/${project.slug}?code=${outcome.row?.ticket_code || ''}`;
              const text = renderTemplate(curQs.waTemplates.welcome, {
                name: fullName || 'Visitor',
                queue_number: queueNumber,
                party_size: effectivePartySize,
                access_id: outcome.row?.ticket_code || '',
                link: passUrl,
                epass_link: passUrl,
                pass_link: passUrl,
                requeue_link: passUrl
              });
              void sendWhatsAppNotification(phone, text, {
                pageId,
                submissionId: outcome.row?.id,
                event: 'welcome',
                gatewayUrl: curQs.waConnection?.gatewayUrl,
                apiToken: curQs.waConnection?.apiToken,
                provider: curQs.waConnection?.provider
              });
            }
          });
        }

        return res.status(201).json({ success: true, data: publicEntry(outcome.row), message: 'Entry recorded successfully' });
      }
      if (outcome.kind === 'campaign_full') {
        return res.status(409).json({
          success: false,
          code: outcome.code,
          error: outcome.message,
          availability: await getAvailability(pageId, true, { fresh: true, policy: capacityPolicy }),
          campaign: await computeCampaignAvailability(pageId, true, qs, targetDayIso)
        });
      }
      if (outcome.kind === 'full') {
        return placesRefusal(res, pageId, true, outcome.full, {
          policy: capacityPolicy,
          waitlistFull: outcome.waitlistFull,
          audience: slotAudience
        });
      }
      if (outcome.kind === 'duplicate_phone') return duplicatePhoneRefusal();
      // Nothing inserted: either a simultaneous request for the same guest won (return its entry),
      // or the id / Access ID was taken (draw new ones and go again).
      const raced = await findExisting(pageId, clientKey, emailKey);
      if (raced) return alreadyRecorded(raced);
    }
    return unavailable(res);
  }

  // Development without a database.
  refreshMemory();
  const codeParam = typeof req.body?.ticket_code === 'string' ? req.body.ticket_code.trim().toLowerCase() : null;
  const isCompletedForService = (s: any) =>
    isServiceOrder && (s.status === 'declined' || Boolean(s.checked_out_at) || String(s.queue_status || '') === 'completed');
  const existing = dupEnabled && (dupMatchBy === 'email' || dupMatchBy === 'both')
    ? inMemorySubmissions.find(
      s => s.page_id === pageId && !isCompletedForService(s) && (
        (clientKey && s.client_key === clientKey) ||
        (emailKey && s.email_key === emailKey) ||
        (codeParam && String(s.ticket_code || '').trim().toLowerCase() === codeParam)
      )
    )
    : undefined;
  if (existing) {
    if (existing.queue_status === 'expired' || req.body?.requeue === true) {
      if (rules?.queue?.enabled && rules.queue.allowSelfRequeue === false) {
        return res.status(403).json({ success: false, code: 'requeue_disabled', error: 'Self re-queueing is disabled for this campaign.' });
      }
      const newQueueNum = await getNextQueueNumber(pageId, false, regQueueDateScope);
      const newTicketCode = generateTicketCode();
      existing.queue_number = newQueueNum;
      existing.ticket_code = newTicketCode;
      existing.queue_status = 'waiting';
      existing.wa_notified_states = [];
      existing.status = 'registered';
      existing.created_at = new Date().toISOString();
      const existingForm = typeof existing.form_data === 'string' ? JSON.parse(existing.form_data) : (existing.form_data || {});
      existing.form_data = { ...existingForm, ...answers };
      existing.ticket_emailed_at = null;
      persistMemory();
      notifyNewEntry(existing, publicBaseUrl(req));

      const phone = extractPhoneNumber(existing.form_data);
      if (phone) {
        void getQueueSettings(pageId).then(curQs => {
          if (curQs.enabled && curQs.waEnabled && curQs.activeWaStage === 'welcome') {
            const passUrl = `${publicBaseUrl(req)}/${project.brand_slug}/${project.slug}?code=${newTicketCode}`;
            const text = renderTemplate(curQs.waTemplates.welcome, {
              name: fullName || existingForm.fullName || existingForm.name || 'Visitor',
              queue_number: newQueueNum,
              party_size: effectivePartySize,
              access_id: newTicketCode,
              link: passUrl,
              epass_link: passUrl,
              pass_link: passUrl,
              requeue_link: passUrl
            });
            void sendWhatsAppNotification(phone, text, {
              pageId,
              submissionId: existing.id,
              event: 'welcome',
              gatewayUrl: curQs.waConnection?.gatewayUrl,
              apiToken: curQs.waConnection?.apiToken,
              provider: curQs.waConnection?.provider
            });
          }
        });
      }

      return res.status(200).json({ success: true, data: publicEntry(existing), requeued: true, message: 'New queue number generated successfully' });
    }
    return alreadyRecorded(existing);
  }

  if (dupEnabled && phoneKey && (dupMatchBy === 'phone' || dupMatchBy === 'both')) {
    const existingByPhone = inMemorySubmissions.find(
      s => s.page_id === pageId &&
        !s.duplicate_of &&
        !isCompletedForService(s) &&
        (s.phone_key ?? phoneKeyOf(s.form_data)) === phoneKey
    );
    if (existingByPhone && existingByPhone.queue_status !== 'expired' && req.body?.requeue !== true) {
      return dupOnMatch === 'return_existing' ? alreadyRecorded(existingByPhone) : duplicatePhoneRefusal();
    }
  }

  const fileDefs = picks.length ? effectiveSlotDefs : new Map<string, SlotDef>();
  const fileChosen = picks.map(p => fileDefs.get(slotKey(p.widget, p.option))).filter((d): d is SlotDef => !!d);
  if (fileChosen.some(d => d.closed)) {
    return res.status(409).json({ success: false, code: 'option_closed', error: 'This option is no longer open for registration.', full: fileChosen.filter(d => d.closed).map(d => ({ widget: d.widget, option: d.option, label: d.label, waitlist: false })) });
  }
  const fileTaken = fileTakenCounts(pageId, effectiveCountUnit, 'all');
  const fileAudienceTaken = fileTakenCounts(pageId, effectiveCountUnit, slotAudience);
  const fileWaitlistTaken = effectiveWaitlistCap > 0 ? fileWaitlistCounts(pageId, effectiveCountUnit) : undefined;
  const decision = decidePlaces(
    fileChosen.filter(d => d.capacity !== null),
    d => {
      const m = d.poolAudience ? fileAudienceTaken : fileTaken;
      return d.pooled ? (m.get(poolKey(d.widget)) ?? 0) : (m.get(slotKey(d.widget, d.option)) ?? 0);
    },
    wantsWaitlist,
    {
      incomingWeight: effectiveIncomingWeight,
      waitlistCap: effectiveWaitlistCap,
      waitlistTakenOf: fileWaitlistTaken
        ? (d => (d.pooled ? (fileWaitlistTaken.get(poolKey(d.widget)) ?? 0) : (fileWaitlistTaken.get(slotKey(d.widget, d.option)) ?? 0)))
        : undefined
    }
  );
  if (!decision.ok) {
    return placesRefusal(res, pageId, false, decision.full, {
      fileTaken,
      fileWaitlistTaken,
      policy: capacityPolicy,
      waitlistFull: decision.waitlistFull
    });
  }

  const entryStatus = capacityForcedWaitlist || decision.waitlisted
    ? 'waitlisted'
    : (requireApprovalEnabled ? 'pending' : 'registered');
  const entry = { ...draft(), status: entryStatus, slot_picks: fileChosen.map(d => ({ widget: d.widget, option: d.option })) };
  inMemorySubmissions.unshift(entry);
  persistMemory();
  if (matchedAllowlistEntryId) {
    void markAllowlistClaimed(pageId, matchedAllowlistEntryId, String(entry.id), false);
  }
  notifyNewEntry(entry, publicBaseUrl(req));
  return res.status(201).json({ success: true, data: publicEntry(entry), message: 'Entry recorded successfully' });
}));

// GET /api/submissions/pass/:code - Public pass lookup for live queue status & requeue
/** Shared lookup helper used by both GET /pass/:code and Wallet pass generation routes. */
export async function findSubmissionByCode(rawCode: string): Promise<any | null> {
  const rawTrimmed = String(rawCode || '').trim();
  const code = rawTrimmed.toLowerCase();
  const cleanAlnum = normalizeAccessCodeAlnum(rawTrimmed);
  if (!code) return null;
  if (getDbStatus().isConnected) {
    // Fast-path: hit the unique B-tree index on ticket_code in <1ms before falling back to full scan
    const exactCandidates = Array.from(new Set([
      rawTrimmed.toUpperCase(),
      cleanAlnum.length >= 4 ? formatAccessCode(cleanAlnum) : '',
      cleanAlnum
    ].filter(Boolean)));
    if (exactCandidates.length > 0) {
      const exact = await pool.query(
        `SELECT * FROM submissions WHERE ticket_code = ANY($1) LIMIT 1`,
        [exactCandidates]
      );
      if (exact.rows[0]) return exact.rows[0];
    }
    const result = await pool.query(
      `SELECT * FROM submissions
        WHERE LOWER(ticket_code) = $1
           OR ($2::text <> '' AND REGEXP_REPLACE(UPPER(COALESCE(ticket_code, '')), '[^A-Z0-9]', '', 'g') = $2::text)
           OR LOWER(id) = $1
        ORDER BY created_at DESC LIMIT 1`,
      [code, cleanAlnum]
    );
    return result.rows[0] || null;
  }
  refreshMemory();
  return inMemorySubmissions.find(s =>
    String(s.ticket_code || '').toLowerCase() === code ||
    (cleanAlnum && normalizeAccessCodeAlnum(s.ticket_code) === cleanAlnum) ||
    String(s.id).toLowerCase() === code
  ) || null;
}

// Simple per-IP rate limiter for public pass lookup (max 25 lookups / 60s)
const passLookupHits = new Map<string, { count: number; resetAt: number }>();
function checkPassLookupRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = passLookupHits.get(ip);
  if (!entry || entry.resetAt <= now) {
    passLookupHits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 25) return false;
  entry.count += 1;
  return true;
}

// POST /api/submissions/pass-lookup - Public lookup so returning guests can reopen their live queue pass
// by WhatsApp number, email, or Access ID even after closing Safari/Chrome or switching browsers.
submissionsRouter.post('/pass-lookup', route('look up existing pass', async (req, res) => {
  const clientIp = String(req.ip || req.socket?.remoteAddress || 'unknown');
  if (!checkPassLookupRateLimit(clientIp)) {
    return res.status(429).json({ success: false, error: 'Too many lookup attempts. Please wait a moment and try again.' });
  }
  const pageId = String(req.body?.page_id || '').trim();
  const rawQuery = String(req.body?.query || '').trim();
  if (!pageId || !rawQuery) {
    return res.status(400).json({ success: false, error: 'Enter your WhatsApp number, email, or Access ID.' });
  }

  const store = await storeFor(res);
  if (!store) return;

  const lowerQuery = rawQuery.toLowerCase();
  const cleanAlnumQuery = normalizeAccessCodeAlnum(rawQuery);
  const normalizedPhone = phoneKeyOf(rawQuery);
  const normalizedEmail = rawQuery.includes('@') ? emailKeyOf(rawQuery) : null;

  let matched: any = null;

  if (store === 'db') {
    // 1. Exact Access ID match first (hyphen-insensitive)
    const byCode = await pool.query(
      `SELECT * FROM submissions
        WHERE page_id = $1 AND status <> 'declined'
          AND (
            LOWER(ticket_code) = $2
            OR ($3::text <> '' AND REGEXP_REPLACE(UPPER(COALESCE(ticket_code, '')), '[^A-Z0-9]', '', 'g') = $3::text)
          )
        ORDER BY created_at DESC LIMIT 1`,
      [pageId, lowerQuery, cleanAlnumQuery]
    );
    matched = byCode.rows[0] || null;

    // 2. Exact Email match (checks clean form_data email too so salted TimeSlotPicker email_key bookings match)
    if (!matched && normalizedEmail) {
      const byEmail = await pool.query(
        `SELECT * FROM submissions
          WHERE page_id = $1 AND status <> 'declined'
            AND (
              LOWER(BTRIM(COALESCE(form_data->>'email', ''))) = $2
              OR LOWER(COALESCE(email_key, '')) = $2
            )
          ORDER BY created_at DESC LIMIT 1`,
        [pageId, normalizedEmail]
      );
      matched = byEmail.rows[0] || null;
    }

    // 3. Normalized WhatsApp / phone match
    if (!matched && normalizedPhone) {
      const candidates = await pool.query(
        `SELECT * FROM submissions
          WHERE page_id = $1 AND status <> 'declined'
          ORDER BY created_at DESC LIMIT 500`,
        [pageId]
      );
      matched = candidates.rows.find((row: any) => {
        const form = typeof row.form_data === 'string' ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })() : (row.form_data || {});
        return phoneKeyOf(form) === normalizedPhone;
      }) || null;
    }
  } else {
    refreshMemory();
    const activeRows = inMemorySubmissions.filter(s => s.page_id === pageId && s.status !== 'declined');
    matched = activeRows.find(s =>
      String(s.ticket_code || '').toLowerCase() === lowerQuery ||
      (cleanAlnumQuery && normalizeAccessCodeAlnum(s.ticket_code) === cleanAlnumQuery)
    ) || null;
    if (!matched && normalizedEmail) {
      matched = activeRows.find(s => emailKeyOf(s.form_data?.email) === normalizedEmail) || null;
    }
    if (!matched && normalizedPhone) {
      matched = activeRows.find(s => phoneKeyOf(s.form_data) === normalizedPhone) || null;
    }
  }

  if (!matched) {
    return res.status(404).json({
      success: false,
      error: 'No active pass found for those details. Double-check your WhatsApp number, email, or Access ID.'
    });
  }

  return res.json({ success: true, data: publicEntry(matched) });
}));

submissionsRouter.get('/pass/:code', route('fetch pass by code', async (req, res) => {
  const code = String(req.params.code || '').trim().toLowerCase();
  const cleanAlnum = normalizeAccessCodeAlnum(req.params.code);
  if (!code) return res.status(400).json({ success: false, error: 'Code is required' });

  const store = await storeFor(res);
  if (!store) return;

  if (store === 'db') {
    let row: any = null;
    // Fast-path: hit B-tree index on ticket_code in <1ms before falling back to normalized scan
    const exactCandidates = Array.from(new Set([
      code.toUpperCase(),
      cleanAlnum.length >= 4 ? formatAccessCode(cleanAlnum) : '',
      cleanAlnum
    ].filter(Boolean)));
    if (exactCandidates.length > 0) {
      const exactRes = await pool.query(
        `SELECT * FROM submissions WHERE ticket_code = ANY($1) ORDER BY created_at DESC LIMIT 1`,
        [exactCandidates]
      );
      row = exactRes.rows[0] || null;
    }
    if (!row) {
      const result = await pool.query(
        `SELECT * FROM submissions 
          WHERE LOWER(ticket_code) = $1
             OR ($2::text <> '' AND REGEXP_REPLACE(UPPER(COALESCE(ticket_code, '')), '[^A-Z0-9]', '', 'g') = $2::text)
             OR LOWER(id) = $1 
          ORDER BY created_at DESC LIMIT 1`,
        [code, cleanAlnum]
      );
      row = result.rows[0] || null;
    }
    if (!row) return res.status(404).json({ success: false, error: 'Pass not found' });
    return res.json({ success: true, data: publicEntry(row) });
  } else {
    refreshMemory();
    const row = inMemorySubmissions.find(s =>
      String(s.ticket_code || '').toLowerCase() === code ||
      (cleanAlnum && normalizeAccessCodeAlnum(s.ticket_code) === cleanAlnum) ||
      String(s.id).toLowerCase() === code
    );
    if (!row) return res.status(404).json({ success: false, error: 'Pass not found' });
    return res.json({ success: true, data: publicEntry(row) });
  }
}));

// PUT /api/submissions/pass/:code/wishlist - Public live wishlist update while waiting in queue
submissionsRouter.put('/pass/:code/wishlist', route('update pass wishlist', async (req, res) => {
  const code = String(req.params.code || '').trim().toLowerCase();
  const cleanAlnum = normalizeAccessCodeAlnum(req.params.code);
  if (!code) return res.status(400).json({ success: false, error: 'Code is required' });

  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  const sanitized = rawItems
    .filter((entry: any) => entry && typeof entry === 'object' && entry.itemId && Number(entry.qty) > 0)
    .slice(0, 50)
    .map((entry: any) => ({
      key: String(entry.key || `${entry.itemId}::${entry.variantId || 'default'}`).slice(0, 120),
      itemId: String(entry.itemId).slice(0, 80),
      itemName: String(entry.itemName || '').slice(0, 120),
      imageUrl: typeof entry.imageUrl === 'string' && entry.imageUrl.length <= 2048 ? entry.imageUrl : undefined,
      variantId: entry.variantId ? String(entry.variantId).slice(0, 80) : null,
      variantLabel: String(entry.variantLabel || '').slice(0, 80),
      price: String(entry.price || '').slice(0, 40),
      qty: Math.max(1, Math.min(99, Math.floor(Number(entry.qty) || 1)))
    }));

  const store = await storeFor(res);
  if (!store) return;

  if (store === 'db') {
    const found = await pool.query(
      `SELECT * FROM submissions
        WHERE LOWER(ticket_code) = $1
           OR ($2::text <> '' AND REGEXP_REPLACE(UPPER(COALESCE(ticket_code, '')), '[^A-Z0-9]', '', 'g') = $2::text)
           OR LOWER(id) = $1
        ORDER BY created_at DESC LIMIT 1`,
      [code, cleanAlnum]
    );
    const row = found.rows[0];
    if (!row) return res.status(404).json({ success: false, error: 'Pass not found' });
    const prevData = typeof row.form_data === 'string'
      ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })()
      : (row.form_data || {});
    const nextData = { ...prevData, [WISHLIST_KEY]: sanitized };
    const updated = await pool.query(
      `UPDATE submissions SET form_data = $1::jsonb WHERE id = $2 RETURNING *`,
      [JSON.stringify(nextData), row.id]
    );
    return res.json({ success: true, data: publicEntry(updated.rows[0]) });
  } else {
    refreshMemory();
    const row = inMemorySubmissions.find(s =>
      String(s.ticket_code || '').toLowerCase() === code ||
      (cleanAlnum && normalizeAccessCodeAlnum(s.ticket_code) === cleanAlnum) ||
      String(s.id).toLowerCase() === code
    );
    if (!row) return res.status(404).json({ success: false, error: 'Pass not found' });
    row.form_data = { ...(row.form_data || {}), [WISHLIST_KEY]: sanitized };
    persistMemory();
    return res.json({ success: true, data: publicEntry(row) });
  }
}));

// GET /api/submissions/availability/:pageId - Live places left + campaign cap/window state, polled by guests' pages
submissionsRouter.get('/availability/:pageId', route('load availability', async (req, res) => {
  const store = await storeFor(res);
  if (!store) return;
  const rawVipQuery = String(req.query.vip || '').trim();
  const project = await findProjectForEntry(String(req.params.pageId || ''), store === 'db', Boolean(rawVipQuery));
  if (!project || !canViewPublicPage(optionalClaims(req), project)) {
    return res.status(404).json({ success: false, error: 'This campaign is not available.' });
  }
  const pageId = String(project.id);
  const availVipCfg = rawVipQuery ? extractProjectVipConfig((project as any)?.live_snapshot || project) : null;
  const availAudience: 'public' | 'vip' =
    availVipCfg && availVipCfg.enabled && availVipCfg.token && isValidVipToken(rawVipQuery, availVipCfg.token)
      ? 'vip'
      : 'public';
  const qs = await getQueueSettings(pageId);
  const cap = qs.rules?.capacity;
  const policy: CapacityPolicy | null = cap ? {
    enabled: Boolean(cap.enabled),
    whenFull: cap.whenFull === 'waitlist' ? 'waitlist' : 'stop',
    waitlistCap: Math.max(0, Math.floor(Number(cap.waitlistCap) || 0)),
    countUnit: cap.countUnit === 'pax' ? 'pax' : 'entries'
  } : null;
  const countUnit: 'entries' | 'pax' = policy?.enabled && policy.countUnit === 'pax' ? 'pax' : 'entries';
  const availability = await getAvailability(
    pageId,
    store === 'db',
    store === 'file'
      ? {
        fileTaken: fileTakenCounts(pageId, countUnit, 'all'),
        fileAudienceTaken: fileTakenCounts(pageId, countUnit, availAudience),
        fileWaitlistTaken: (policy?.waitlistCap || 0) > 0 ? fileWaitlistCounts(pageId, countUnit) : undefined,
        policy,
        audience: availAudience
      }
      : { policy, audience: availAudience }
  );
  const campaign = await computeCampaignAvailability(pageId, store === 'db', qs);
  res.setHeader('Cache-Control', 'no-store');
  return res.json({ success: true, data: availability, campaign, generated_at: new Date().toISOString() });
}));

// GET /api/submissions/queue-now/:pageId - Which number is being served, polled by guests' live passes (public)
submissionsRouter.get('/queue-now/:pageId', route('load queue position', async (req, res) => {
  const store = await storeFor(res);
  if (!store) return;
  const project = await findProjectForEntry(String(req.params.pageId || ''), store === 'db');
  if (!project || !canViewPublicPage(optionalClaims(req), project)) {
    return res.status(404).json({ success: false, error: 'This campaign is not available.' });
  }
  const settings = await getQueueSettings(String(project.id));
  const rawCode = String(req.query.code || '').trim().toLowerCase();
  const cleanCodeAlnum = normalizeAccessCodeAlnum(rawCode);
  let guestStatus: {
    queue_status: string;
    checked_in_at: string | null;
    checked_out_at: string | null;
    queue_number: number;
    party_size: number;
    serviceNowServing?: number;
    serviceAheadCount?: number;
  } | null = null;

  if (rawCode || cleanCodeAlnum) {
    const pid = String(project.id);
    const statusEventCfg = project?.event_config || project?.pages?.[0]?.page_settings?.eventConfig;
    const statusRules = project?.rules || project?.pages?.[0]?.page_settings?.rules;
    const scopeServiceToTodayWib =
      statusRules?.queue?.numberingMode !== 'continuous' ||
      statusEventCfg?.eventType === 'daily_rolling' ||
      Boolean(statusEventCfg?.dailyQueueReset);
    const todayWibIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    let matchedRow: any = null;
    let activeServiceRows: any[] = [];
    if (store === 'db') {
      const qRes = await pool.query(
        `SELECT id, queue_status, checked_in_at, checked_out_at, queue_number, party_size, created_at
           FROM submissions
          WHERE page_id = $1
            AND status != 'declined'
            AND (
              LOWER(ticket_code) = $2
              OR ($3 != '' AND UPPER(REGEXP_REPLACE(COALESCE(ticket_code, ''), '[^A-Za-z0-9]', '', 'g')) = $3)
              OR LOWER(id::text) = $2
            )
          ORDER BY created_at DESC
          LIMIT 1`,
        [pid, rawCode, cleanCodeAlnum]
      );
      matchedRow = qRes.rows[0] || null;
      if (matchedRow) {
        const svcRes = await pool.query(
          scopeServiceToTodayWib
            ? `SELECT id, queue_status, queue_number, checked_in_at, created_at
                 FROM submissions
                WHERE page_id = $1
                  AND status != 'declined'
                  AND checked_out_at IS NULL
                  AND queue_status IN ('admitted', 'engraving')
                  AND (
                    (checked_in_at IS NOT NULL AND to_char(checked_in_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') = $2)
                    OR (checked_in_at IS NULL AND to_char(created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') = $2)
                  )
                ORDER BY CASE WHEN queue_status = 'engraving' THEN 0 ELSE 1 END ASC,
                         checked_in_at ASC NULLS LAST,
                         COALESCE(queue_number, 999999) ASC,
                         created_at ASC`
            : `SELECT id, queue_status, queue_number, checked_in_at, created_at
                 FROM submissions
                WHERE page_id = $1
                  AND status != 'declined'
                  AND checked_out_at IS NULL
                  AND queue_status IN ('admitted', 'engraving')
                ORDER BY CASE WHEN queue_status = 'engraving' THEN 0 ELSE 1 END ASC,
                         checked_in_at ASC NULLS LAST,
                         COALESCE(queue_number, 999999) ASC,
                         created_at ASC`,
          scopeServiceToTodayWib ? [pid, todayWibIso] : [pid]
        );
        activeServiceRows = svcRes.rows || [];
      }
    } else {
      refreshMemory();
      const pageRows = inMemorySubmissions.filter(s => s.page_id === pid && s.status !== 'declined');
      matchedRow = pageRows.find(s =>
        String(s.ticket_code || '').toLowerCase() === rawCode ||
        (cleanCodeAlnum && normalizeAccessCodeAlnum(s.ticket_code) === cleanCodeAlnum) ||
        String(s.id).toLowerCase() === rawCode
      ) || null;
      if (matchedRow) {
        const toWibIso = (ts: any) => {
          if (!ts) return '';
          const d = new Date(ts);
          return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
        };
        activeServiceRows = pageRows
          .filter(s => {
            if (s.checked_out_at || (s.queue_status !== 'admitted' && s.queue_status !== 'engraving')) return false;
            if (!scopeServiceToTodayWib) return true;
            const activeDay = s.checked_in_at ? toWibIso(s.checked_in_at) : toWibIso(s.created_at);
            return activeDay === todayWibIso;
          })
          .sort((a, b) => {
            const rankA = a.queue_status === 'engraving' ? 0 : 1;
            const rankB = b.queue_status === 'engraving' ? 0 : 1;
            if (rankA !== rankB) return rankA - rankB;
            const tA = a.checked_in_at ? Date.parse(a.checked_in_at) : Number.MAX_SAFE_INTEGER;
            const tB = b.checked_in_at ? Date.parse(b.checked_in_at) : Number.MAX_SAFE_INTEGER;
            if (tA !== tB) return tA - tB;
            return (Number(a.queue_number) || 999999) - (Number(b.queue_number) || 999999);
          });
      }
    }
    if (matchedRow) {
      const activeEngravingRow = activeServiceRows.find(r => r.queue_status === 'engraving') || activeServiceRows[0];
      const serviceNowServing = Number(activeEngravingRow?.queue_number) || Number(matchedRow.queue_number) || Number(settings.currentCalledNumber) || 1;
      const myIdx = activeServiceRows.findIndex(r => String(r.id) === String(matchedRow.id));
      const serviceAheadCount = myIdx >= 0 ? myIdx : activeServiceRows.length;
      guestStatus = {
        queue_status: String(matchedRow.queue_status || 'waiting'),
        checked_in_at: matchedRow.checked_in_at || null,
        checked_out_at: matchedRow.checked_out_at || null,
        queue_number: Number(matchedRow.queue_number) || 0,
        party_size: Number(matchedRow.party_size) || 1,
        serviceNowServing,
        serviceAheadCount
      };
    }
  }

  const effectiveDoorFlowMode = resolveEffectiveDoorFlowMode(settings, project);
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    success: true,
    data: {
      currentCalledNumber: Number(settings.currentCalledNumber) || 1,
      skippedTolerance: Number(settings.skippedTolerance) || 0,
      doorFlowMode: effectiveDoorFlowMode,
      guestStatus
    }
  });
}));

// POST /api/submissions/self-engraving-stage - Public customer trigger for Engraving Line (Self-Complete) flow
// action: 'start' (when opening Order Modal at the engraver) -> sets queue_status = 'engraving'
// action: 'complete' (when sliding Done after engraving finishes) -> checks out, sets queue_status = 'completed', unlocks WA/email lock
submissionsRouter.post('/self-engraving-stage', route('update engraving progress', async (req, res) => {
  const rawCode = String(req.body?.code || '').trim().toLowerCase();
  const cleanCodeAlnum = normalizeAccessCodeAlnum(rawCode);
  const action = String(req.body?.action || '').trim().toLowerCase();
  const pageIdFilter = String(req.body?.page_id || '').trim();

  if (!rawCode && !cleanCodeAlnum) {
    return res.status(400).json({ success: false, error: 'Pass code is required.' });
  }
  if (action !== 'start' && action !== 'complete') {
    return res.status(400).json({ success: false, error: 'Action must be "start" or "complete".' });
  }

  const store = await storeFor(res);
  if (!store) return;

  if (store === 'db') {
    const params: any[] = [rawCode, cleanCodeAlnum];
    let pageClause = '';
    if (pageIdFilter) {
      params.push(pageIdFilter);
      pageClause = `AND page_id = $${params.length}`;
    }
    const found = await pool.query(
      `SELECT id, page_id, status, queue_status, checked_in_at, checked_out_at, queue_number
         FROM submissions
        WHERE status != 'declined'
          ${pageClause}
          AND (
            LOWER(ticket_code) = $1
            OR ($2 != '' AND UPPER(REGEXP_REPLACE(COALESCE(ticket_code, ''), '[^A-Za-z0-9]', '', 'g')) = $2)
            OR LOWER(id::text) = $1
          )
        ORDER BY created_at DESC
        LIMIT 1`,
      params
    );
    const row = found.rows[0];
    if (!row) return res.status(404).json({ success: false, error: 'Pass not found.' });
    if (!row.checked_in_at) {
      return res.status(409).json({ success: false, error: 'Please have the line host scan your QR first.' });
    }
    if (row.checked_out_at || row.queue_status === 'completed') {
      return res.json({
        success: true,
        data: {
          queue_status: 'completed',
          checked_in_at: row.checked_in_at,
          checked_out_at: row.checked_out_at,
          queue_number: Number(row.queue_number) || 0
        }
      });
    }

    if (action === 'start') {
      const upd = await pool.query(
        `UPDATE submissions
            SET queue_status = 'engraving'
          WHERE id = $1
            AND checked_in_at IS NOT NULL
            AND checked_out_at IS NULL
            AND queue_status IN ('admitted', 'engraving')
          RETURNING queue_status, checked_in_at, checked_out_at, queue_number`,
        [row.id]
      );
      const next = upd.rows[0] || row;
      return res.json({
        success: true,
        data: {
          queue_status: String(next.queue_status || 'engraving'),
          checked_in_at: next.checked_in_at || null,
          checked_out_at: next.checked_out_at || null,
          queue_number: Number(next.queue_number) || 0
        }
      });
    }

    // action === 'complete': finish order + unlock active WA/email lock while preserving full form_data
    const upd = await pool.query(
      `UPDATE submissions
          SET checked_out_at = NOW(),
              queue_status = 'completed',
              email_key = NULL,
              phone_key = NULL,
              client_key = NULL
        WHERE id = $1
          AND checked_in_at IS NOT NULL
        RETURNING queue_status, checked_in_at, checked_out_at, queue_number`,
      [row.id]
    );
    const next = upd.rows[0] || row;
    return res.json({
      success: true,
      data: {
        queue_status: String(next.queue_status || 'completed'),
        checked_in_at: next.checked_in_at || null,
        checked_out_at: next.checked_out_at || new Date().toISOString(),
        queue_number: Number(next.queue_number) || 0
      }
    });
  }

  refreshMemory();
  const idx = inMemorySubmissions.findIndex(s =>
    s &&
    s.status !== 'declined' &&
    (!pageIdFilter || String(s.page_id) === pageIdFilter) &&
    (
      String(s.ticket_code || '').toLowerCase() === rawCode ||
      (cleanCodeAlnum && normalizeAccessCodeAlnum(s.ticket_code) === cleanCodeAlnum) ||
      String(s.id).toLowerCase() === rawCode
    )
  );
  if (idx < 0) return res.status(404).json({ success: false, error: 'Pass not found.' });
  const row = inMemorySubmissions[idx];
  if (!row.checked_in_at) {
    return res.status(409).json({ success: false, error: 'Please have the line host scan your QR first.' });
  }
  if (row.checked_out_at || row.queue_status === 'completed') {
    return res.json({
      success: true,
      data: {
        queue_status: 'completed',
        checked_in_at: row.checked_in_at,
        checked_out_at: row.checked_out_at,
        queue_number: Number(row.queue_number) || 0
      }
    });
  }
  if (action === 'start') {
    inMemorySubmissions[idx] = { ...row, queue_status: 'engraving' };
    persistMemory();
    return res.json({
      success: true,
      data: {
        queue_status: 'engraving',
        checked_in_at: row.checked_in_at,
        checked_out_at: null,
        queue_number: Number(row.queue_number) || 0
      }
    });
  }
  const nowIso = new Date().toISOString();
  inMemorySubmissions[idx] = {
    ...row,
    checked_out_at: nowIso,
    queue_status: 'completed',
    email_key: null,
    phone_key: null,
    client_key: null
  };
  persistMemory();
  return res.json({
    success: true,
    data: {
      queue_status: 'completed',
      checked_in_at: row.checked_in_at,
      checked_out_at: nowIso,
      queue_number: Number(row.queue_number) || 0
    }
  });
}));

// GET /api/submissions - Query submissions (by page_id, page_ids=a,b,c and/or brand_slug, optional delta `since=<ISO>`)
submissionsRouter.get('/', requireAuth, route('load the guest list', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const { brand_slug } = req.query;
  const rawSince = typeof req.query.since === 'string' ? req.query.since.trim() : '';
  const sinceMs = rawSince ? Date.parse(rawSince) : NaN;
  const sinceIso = Number.isFinite(sinceMs) ? new Date(sinceMs).toISOString() : '';
  const serverTime = new Date().toISOString();
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', false);
  if (scope && scope.length === 0) return res.json({ success: true, data: [], serverTime });

  if (store === 'db') {
    let query = 'SELECT * FROM submissions WHERE 1=1';
    const params: any[] = [];
    if (scope) {
      params.push(scope);
      query += ` AND page_id = ANY($${params.length})`;
    }
    if (brand_slug) {
      params.push(String(brand_slug).toLowerCase());
      query += ` AND LOWER(brand_slug) = $${params.length}`;
    }
    if (sinceIso) {
      params.push(sinceIso);
      const p = `$${params.length}::timestamptz`;
      query += ` AND (created_at >= ${p} OR checked_in_at >= ${p} OR checked_out_at >= ${p})`;
    }
    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);

    // Auto-heal proj-1792652006255 slot registrations in PostgreSQL background
    if (!sinceIso && (!scope || scope.includes('proj-1792652006255'))) {
      void pool.query(`
        INSERT INTO submission_slots (submission_id, page_id, widget_id, option_id)
        SELECT s.id, s.page_id, 'multiplechoice_1793178196321', 'opt_1'
        FROM submissions s
        LEFT JOIN submission_slots ss ON ss.submission_id = s.id AND ss.widget_id = 'multiplechoice_1793178196321'
        WHERE s.page_id = 'proj-1792652006255' AND ss.submission_id IS NULL AND s.status NOT IN ('declined', 'waitlisted')
        ON CONFLICT (submission_id, widget_id, option_id) DO NOTHING;

        UPDATE submissions
        SET form_data = form_data::jsonb || '{"multiplechoice_1793178196321": ["5K RUN + RAFFLE ENTRIES"], "BOOK YOUR SPOT": ["5K RUN + RAFFLE ENTRIES"], "Access Valid For": [{"id": "opt_1", "label": "5K RUN + RAFFLE ENTRIES", "sublabel": "30 Oct 2026", "description": ""}]}'::jsonb
        WHERE (page_id = 'proj-1792652006255' OR LOWER(brand_slug) = 'atmos')
          AND (form_data->'multiplechoice_1793178196321' IS NULL OR form_data->'Access Valid For' IS NULL OR form_data->'Access Valid For'->0->>'label' = 'Single Day Admission')
          AND status NOT IN ('declined', 'waitlisted');
      `).then(() => touchAvailability('proj-1792652006255')).catch(() => { });
    }

    return res.json({ success: true, data: result.rows.map(normalizeRow), serverTime });
  }

  refreshMemory();
  let filtered = inMemorySubmissions.filter(s => inScope(scope, s.page_id));
  if (brand_slug) {
    filtered = filtered.filter(s => (s.brand_slug || '').toLowerCase() === (brand_slug as string).toLowerCase());
  }
  if (sinceIso) {
    const cutoff = sinceMs;
    filtered = filtered.filter(s => {
      const c = s.created_at ? Date.parse(s.created_at) : NaN;
      const i = s.checked_in_at ? Date.parse(s.checked_in_at) : NaN;
      const o = s.checked_out_at ? Date.parse(s.checked_out_at) : NaN;
      return (Number.isFinite(c) && c >= cutoff) || (Number.isFinite(i) && i >= cutoff) || (Number.isFinite(o) && o >= cutoff);
    });
  }
  return res.json({ success: true, data: filtered.map(normalizeRow), serverTime });
}));

// POST /api/submissions/bulk-status - Update status for many entries at once
submissionsRouter.post('/bulk-status', requireAuth, route('update these guests', async (req, res) => {
  const { ids, status, force } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, error: 'ids must be a non-empty array.' });
  }
  if (!ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, error: `Invalid status "${status}".` });
  }
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);

  if (store === 'db') {
    // Who was waiting or pending before this change, so we can notify the ones who just got
    // a place or got approved. Read first: the update overwrites the old status.
    const before = await pool.query('SELECT id, page_id, status, party_size, form_data, created_at FROM submissions WHERE id = ANY($1)', [ids]);
    const scopedRows = scope ? before.rows.filter((r: any) => scope.includes(String(r.page_id))) : before.rows;

    if (HAS_PLACE.includes(status) && force !== true) {
      const byPage = new Map<string, any[]>();
      for (const r of scopedRows) {
        const pid = String(r.page_id);
        byPage.set(pid, [...(byPage.get(pid) || []), r]);
      }
      for (const [pid, rows] of byPage) {
        const capCheck = await checkApprovalCapacity(pid, rows, true);
        if (!capCheck.ok) {
          return res.status(409).json({ success: false, code: 'capacity_exceeded', canForce: true, error: capCheck.error });
        }
      }
    }

    const wasWaiting = new Set(
      scopedRows.filter((r: any) => r.status === 'waitlisted').map((r: any) => String(r.id))
    );
    const wasPending = new Set(
      scopedRows.filter((r: any) => r.status === 'pending').map((r: any) => String(r.id))
    );

    const wasDeclined = new Set(
      scopedRows.filter((r: any) => r.status === 'declined').map((r: any) => String(r.id))
    );
    const hadPlace = new Set(
      scopedRows.filter((r: any) => HAS_PLACE.includes(String(r.status))).map((r: any) => String(r.id))
    );

    const result = scope
      ? await pool.query('UPDATE submissions SET status = $1 WHERE id = ANY($2) AND page_id = ANY($3) RETURNING *', [status, ids, scope])
      : await pool.query('UPDATE submissions SET status = $1 WHERE id = ANY($2) RETURNING *', [status, ids]);
    // A guest declined or reinstated changes how many places are left: show it on the next look.
    new Set(result.rows.map((r: any) => String(r.page_id))).forEach(touchAvailability);

    if (HAS_PLACE.includes(status)) {
      const base = publicBaseUrl(req);
      for (const row of result.rows) {
        if (wasWaiting.has(String(row.id))) void notifyGuest(row, 'promoted');
        if (wasPending.has(String(row.id))) void notifyApprovedWhatsApp(row, base);
      }
    } else if (status === 'declined') {
      const freedPages = new Set<string>();
      for (const row of result.rows) {
        if (!wasDeclined.has(String(row.id))) {
          const qs = await getQueueSettings(String(row.page_id));
          if (qs.rules?.approval?.sendDeclinedEmail) {
            void notifyGuest(row, 'declined');
          }
          if (hadPlace.has(String(row.id))) {
            freedPages.add(String(row.page_id));
          }
        }
      }
      for (const pid of freedPages) {
        void maybeAutoPromoteWaitlist(pid, true);
      }
    }

    return res.json({ success: true, data: result.rows.map(normalizeRow), updated: result.rowCount });
  }

  refreshMemory();
  if (HAS_PLACE.includes(status) && force !== true) {
    const targetRows = inMemorySubmissions.filter(s => ids.includes(s.id) && inScope(scope, s.page_id));
    const byPage = new Map<string, any[]>();
    for (const r of targetRows) {
      const pid = String(r.page_id);
      byPage.set(pid, [...(byPage.get(pid) || []), r]);
    }
    for (const [pid, rows] of byPage) {
      const capCheck = await checkApprovalCapacity(pid, rows, false);
      if (!capCheck.ok) {
        return res.status(409).json({ success: false, code: 'capacity_exceeded', canForce: true, error: capCheck.error });
      }
    }
  }
  const updated: any[] = [];
  const base = publicBaseUrl(req);
  const newlyDeclined: any[] = [];
  const freedPages = new Set<string>();
  inMemorySubmissions = inMemorySubmissions.map(s => {
    if (!ids.includes(s.id) || !inScope(scope, s.page_id)) return s;
    const wasWaiting = s.status === 'waitlisted';
    const wasPending = s.status === 'pending';
    const wasDeclined = s.status === 'declined';
    const hadPlace = HAS_PLACE.includes(String(s.status));
    const next = { ...s, status };
    updated.push(next);
    if (wasWaiting && HAS_PLACE.includes(status)) void notifyGuest(next, 'promoted');
    if (wasPending && HAS_PLACE.includes(status)) void notifyApprovedWhatsApp(next, base);
    if (status === 'declined' && !wasDeclined) {
      newlyDeclined.push(next);
      if (hadPlace) freedPages.add(String(s.page_id));
    }
    return next;
  });
  persistMemory();
  for (const row of newlyDeclined) {
    const qs = await getQueueSettings(String(row.page_id));
    if (qs.rules?.approval?.sendDeclinedEmail) void notifyGuest(row, 'declined');
  }
  for (const pid of freedPages) {
    void maybeAutoPromoteWaitlist(pid, false);
  }
  return res.json({ success: true, data: updated.map(normalizeRow), updated: updated.length });
}));

// POST /api/submissions/bulk-delete - Remove many entries at once
submissionsRouter.post('/bulk-delete', requireAuth, route('delete these guests', async (req, res) => {
  const { ids } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, error: 'ids must be a non-empty array.' });
  }
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);

  if (store === 'db') {
    const result = scope
      ? await pool.query('DELETE FROM submissions WHERE id = ANY($1) AND page_id = ANY($2) RETURNING id, page_id, status', [ids, scope])
      : await pool.query('DELETE FROM submissions WHERE id = ANY($1) RETURNING id, page_id, status', [ids]);
    new Set(result.rows.map((r: any) => String(r.page_id))).forEach(touchAvailability);
    await pool.query('DELETE FROM submission_tickets WHERE submission_id = ANY($1)', [result.rows.map((r: any) => r.id)]);
    const freedPages = new Set(
      result.rows.filter((r: any) => HAS_PLACE.includes(String(r.status))).map((r: any) => String(r.page_id))
    );
    for (const pid of freedPages) void maybeAutoPromoteWaitlist(pid, true);
    return res.json({ success: true, deleted: result.rowCount, ids: result.rows.map(r => r.id) });
  }

  refreshMemory();
  const removed: string[] = [];
  const freedPages = new Set<string>();
  inMemorySubmissions = inMemorySubmissions.filter(s => {
    if (ids.includes(s.id) && inScope(scope, s.page_id)) {
      removed.push(s.id);
      if (HAS_PLACE.includes(String(s.status))) freedPages.add(String(s.page_id));
      return false;
    }
    return true;
  });
  persistMemory();
  for (const pid of freedPages) void maybeAutoPromoteWaitlist(pid, false);
  return res.json({ success: true, deleted: removed.length, ids: removed });
}));

/**
 * POST /api/submissions/check-in - Door scanner endpoint.
 * Body: { code, page_ids?, mode?: 'in' | 'out', operator? }
 * The update is conditional on the current state so two door staff scanning the
 * same pass at once can't both admit it. If the guest database cannot be
 * reached the answer is an error, never "invalid pass": door staff must not
 * turn a valid guest away because of a connection problem.
 */
submissionsRouter.post('/check-in', requireAuth, route('check this pass', async (req, res) => {
  const code = String(req.body?.code || '').trim();
  const mode: 'in' | 'out' = req.body?.mode === 'out' ? 'out' : 'in';
  const operator = String(req.body?.operator || 'door').slice(0, 100);
  const partySizeInput = req.body?.party_size ? Math.max(1, Math.min(10, Number(req.body.party_size) || 1)) : undefined;

  if (!code) {
    return res.status(400).json({ success: false, result: 'invalid', error: 'Scan or enter an Access ID.' });
  }
  const codeKey = code.toLowerCase();
  const cleanAlnum = normalizeAccessCodeAlnum(code);
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', false);
  if (scope && scope.length === 0) {
    return res.json({ success: false, result: 'invalid', error: 'No pass matches this Access ID.' });
  }

  // Typing a guest's email also finds them — but never by the shared placeholder.
  const emailLookup = codeKey !== PLACEHOLDER_EMAIL;
  const matches = (s: any) =>
    inScope(scope, s.page_id) &&
    (String(s.ticket_code || '').toLowerCase() === codeKey ||
      (cleanAlnum && normalizeAccessCodeAlnum(s.ticket_code) === cleanAlnum) ||
      String(s.id).toLowerCase() === codeKey ||
      (emailLookup && String(s.form_data?.email || '').toLowerCase() === codeKey));

  if (store === 'db') {
    let row: any = null;
    // Fast-path: hit the unique B-tree index on `ticket_code` in <1ms (covers 99% of QR scans!)
    const exactCandidates = Array.from(new Set([
      code.toUpperCase(),
      cleanAlnum.length >= 4 ? formatAccessCode(cleanAlnum) : '',
      cleanAlnum
    ].filter(Boolean)));
    if (!codeKey.includes('@') && exactCandidates.length > 0) {
      const exactParams: any[] = [exactCandidates];
      let exactWhere = `ticket_code = ANY($1)`;
      if (scope) {
        exactParams.push(scope);
        exactWhere += ` AND page_id = ANY($2)`;
      }
      const exactRes = await pool.query(`SELECT * FROM submissions WHERE ${exactWhere} LIMIT 1`, exactParams);
      row = exactRes.rows[0] || null;
    }

    if (!row) {
      const params: any[] = [codeKey, emailLookup, cleanAlnum];
      let where = `(LOWER(ticket_code) = $1 OR ($3::text <> '' AND REGEXP_REPLACE(UPPER(COALESCE(ticket_code, '')), '[^A-Z0-9]', '', 'g') = $3::text) OR LOWER(id) = $1 OR ($2::boolean AND LOWER(form_data->>'email') = $1))`;
      if (scope) {
        params.push(scope);
        where += ` AND page_id = ANY($${params.length})`;
      }
      // A pass code matches one entry; an email can match a flagged duplicate too — prefer the original.
      const found = await pool.query(
        `SELECT * FROM submissions WHERE ${where}
          ORDER BY (LOWER(ticket_code) = $1) DESC, (duplicate_of IS NULL) DESC, created_at ASC LIMIT 1`,
        params
      );
      row = found.rows[0] || null;
    }
    // Last-3 code policy: allow door staff to submit the last 3+ code characters directly
    if (!row && !codeKey.includes('@') && cleanAlnum.length >= 3) {
      const suffixParams: any[] = [cleanAlnum];
      let suffixWhere = `status <> 'declined' AND RIGHT(REGEXP_REPLACE(UPPER(COALESCE(ticket_code, '')), '[^A-Z0-9]', '', 'g'), LENGTH($1::text)) = $1::text`;
      if (scope) {
        suffixParams.push(scope);
        suffixWhere += ` AND page_id = ANY($${suffixParams.length})`;
      }
      const suffixRes = await pool.query(
        `SELECT * FROM submissions WHERE ${suffixWhere}
          ORDER BY (duplicate_of IS NULL) DESC, created_at ASC LIMIT 10`,
        suffixParams
      );
      const nonDup = suffixRes.rows.filter((r: any) => !r.duplicate_of);
      const candidates = nonDup.length > 0 ? nonDup : suffixRes.rows;
      if (candidates.length === 1) {
        row = candidates[0];
      } else if (candidates.length > 1) {
        return res.json({
          success: false,
          result: 'ambiguous',
          error: 'Multiple guests share those last 3 characters. Select the guest in Lookup or enter the full Access ID.'
        });
      }
    }
    if (!row) return res.json({ success: false, result: 'invalid', error: 'No pass matches this Access ID.' });

    if (mode === 'in' && (row.status === 'waitlisted' || row.status === 'declined' || row.status === 'pending')) {
      return res.json({ success: false, result: row.status, data: normalizeRow(row) });
    }
    if (mode === 'in') {
      const qSettings = await getQueueSettings(row.page_id);
      const doorRules = qSettings?.rules?.door;
      const queueRules = qSettings?.rules?.queue;

      // Modular Rule: Strict Status Verification (Confirmed / Winner only)
      if (doorRules?.strictStatus && row.status !== 'confirmed' && row.status !== 'winner') {
        return res.json({
          success: false,
          result: 'unconfirmed',
          error: 'Only Confirmed or Winner passes are admitted at this gate.',
          data: normalizeRow(row)
        });
      }

      // Modular Rule: Door Check-In Operating Hours
      const hoursCheck = evaluateDoorHours(qSettings?.rules);
      if (!hoursCheck.ok) {
        return res.json({
          success: false,
          result: 'outside_hours',
          error: hoursCheck.message,
          data: normalizeRow(row)
        });
      }

      const project = await findProjectForEntry(row.page_id, store === 'db');
      const eventConfig = project?.event_config || project?.pages?.[0]?.page_settings?.eventConfig;
      const scanMode = doorRules?.scanMode || 'reentry';
      const isRollingOrMulti = eventConfig?.eventType === 'daily_rolling' || eventConfig?.eventType === 'multiday' || eventConfig?.dailyQueueReset;
      if (isRollingOrMulti || doorRules?.strictEventDate) {
        const rowDate = extractGateValidDates(row);
        const now = new Date();
        let isToday = true;
        if (rowDate) {
          isToday = isRowDateMatchingToday(rowDate, now);
        } else if (eventConfig?.eventType === 'daily_rolling' && scanMode !== 'daily' && row.created_at) {
          isToday = isSameCalendarDay(row.created_at, now);
        }
        if (!isToday) {
          return res.json({
            success: false,
            result: 'wrong_date',
            error: `Pass is valid for ${rowDate || 'another date'}, not today.`,
            data: normalizeRow(row)
          });
        }
      }

      // Modular Rule: Time-Slot Window & Per-Slot Check-In Validation (F&F / Timed Entry)
      const now = new Date();
      const rowBookedSlots = extractBookedTimeSlotIds(row);
      let timeSlotEval: TimeSlotScanResult | null = null;
      if (rowBookedSlots.length > 0 && doorRules?.strictTimeSlot !== false) {
        const usedRecords = extractUsedTimeSlotRecords(row);
        timeSlotEval = evaluateTimeSlotScan(
          rowBookedSlots,
          usedRecords.map(r => r.slotId),
          now,
          {
            earlyGraceMinutes: doorRules?.slotEarlyGraceMinutes ?? 30,
            allowLateUntilEnd: doorRules?.slotAllowLateUntilEnd !== false
          }
        );
        if (!timeSlotEval.ok) {
          return res.json({
            success: false,
            result: timeSlotEval.status,
            error: timeSlotEval.error,
            slotMeta: timeSlotEval,
            data: normalizeRow(row)
          });
        }
      }

      // Modular Rule: Scan & Re-Entry Policy (single | reentry | daily) — multi-day & overnight safe
      // When per-slot validation already approved an unused timed slot, allow scanning the same QR for that next slot!
      if (!timeSlotEval?.matchedSlot) {
        const scanDecision = evaluateDoorScanPolicy({
          scanMode,
          checkedInAt: row.checked_in_at,
          checkedOutAt: row.checked_out_at,
          now
        });
        if (!scanDecision.allowed) {
          return res.json({ success: false, result: 'already', error: scanDecision.error, data: normalizeRow(row) });
        }
      }

      // Modular Rule: Live Venue Headcount Cap (counts guests currently inside TODAY so forgotten Day 1 exits never block Day 2)
      const isCounterRedeem = doorRules?.doorFlowMode === 'counter_redeem';
      const partySize = partySizeInput ?? (row.party_size || 1);
      const venueCapEnabled = Boolean(doorRules?.venueCapEnabled);
      const maxInside = Number(doorRules?.maxInside || qSettings?.maxCapacity || 0);
      if (!isCounterRedeem && venueCapEnabled && maxInside > 0) {
        const countByPasses = doorRules?.countBy === 'passes';
        const startOfTodayIso = getStartOfDayUtcIso(now);
        const insideRes = await pool.query(
          `SELECT ${countByPasses ? 'COUNT(*)' : 'COALESCE(SUM(party_size), 0)'} AS total_inside
             FROM submissions
            WHERE page_id = $1
              AND checked_in_at IS NOT NULL
              AND checked_in_at >= $3
              AND (checked_out_at IS NULL OR checked_out_at < checked_in_at)
              AND id != $2`,
          [row.page_id, row.id, startOfTodayIso]
        );
        const totalInside = Number(insideRes.rows[0]?.total_inside) || 0;
        const incoming = countByPasses ? 1 : partySize;
        if (totalInside + incoming > maxInside) {
          return res.json({
            success: false,
            result: 'capacity_exceeded',
            error: `Venue is at maximum capacity (${totalInside}/${maxInside} inside). Cannot admit ${incoming} ${countByPasses ? 'pass' : 'guest(s)'}.`,
            data: normalizeRow(row)
          });
        }
      }

      const rowFormData = typeof row.form_data === 'string' ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })() : (row.form_data || {});
      const isServiceRow =
        doorRules?.doorFlowMode === 'service_dropoff' ||
        doorRules?.doorFlowMode === 'service_line' ||
        (Array.isArray(rowFormData?.[ENGRAVING_KEY]) && rowFormData[ENGRAVING_KEY].length > 0 && !isCounterRedeem);
      const needsDropoffQueueNumber =
        !isCounterRedeem &&
        isServiceRow &&
        (row.queue_number == null || Number(row.queue_number) <= 0);
      const isExplicitContinuousDropoff =
        queueRules?.numberingMode === 'continuous' &&
        eventConfig?.eventType !== 'daily_rolling' &&
        !eventConfig?.dailyQueueReset;
      const shouldDailyResetDropoff = !isExplicitContinuousDropoff;
      const dropoffEventDate = shouldDailyResetDropoff
        ? new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
        : undefined;
      const assignedDropoffQueueNumber = needsDropoffQueueNumber
        ? await getNextQueueNumber(String(row.page_id), true, dropoffEventDate)
        : null;

      const nextFormDataForUpdate = timeSlotEval?.matchedSlot
        ? {
          ...rowFormData,
          __slot_checkins__: [
            ...extractUsedTimeSlotRecords(row),
            { slotId: timeSlotEval.matchedSlot.optionId, checkedInAt: new Date().toISOString(), checkedInBy: operator }
          ]
        }
        : null;

      const upd = await pool.query(
        `UPDATE submissions
            SET checked_in_at = ${scanMode === 'single' && !timeSlotEval?.matchedSlot ? 'COALESCE(checked_in_at, NOW())' : 'NOW()'},
                checked_in_by = $2,
                checked_out_at = ${isCounterRedeem ? 'NOW()' : 'NULL'},
                party_size = $3,
                queue_number = COALESCE(queue_number, $4),
                queue_status = ${isCounterRedeem ? "'completed'" : "'admitted'"},
                form_data = COALESCE($5::jsonb, form_data)
          WHERE id = $1
          RETURNING *`,
        [row.id, operator, partySize, assignedDropoffQueueNumber, nextFormDataForUpdate ? JSON.stringify(nextFormDataForUpdate) : null]
      );
      if (!upd.rows[0]) return res.json({ success: false, result: 'already', data: normalizeRow(row) });

      let finalRow = upd.rows[0];
      if (!isCounterRedeem && isServiceRow) {
        const promotedRows = await autoPromoteServiceEngraving(row.page_id, true);
        const promotedSelf = promotedRows.find(p => String(p.id) === String(row.id));
        if (promotedSelf) finalRow = promotedSelf;
      }

      let updatedCalledNumber = qSettings?.currentCalledNumber || 1;
      if (qSettings?.enabled && queueRules?.autoAdvanceOnScan !== false) {
        const guestQueueNum = Number(finalRow?.queue_number) || Number(row.queue_number) || Number(row.form_data?.queue_number) || 0;
        const targetCalledNumber = isCounterRedeem ? guestQueueNum + 1 : guestQueueNum;
        if (guestQueueNum > 0 && (isCounterRedeem ? targetCalledNumber > updatedCalledNumber : targetCalledNumber >= updatedCalledNumber)) {
          updatedCalledNumber = targetCalledNumber;
          await saveQueueSettings(row.page_id, { currentCalledNumber: updatedCalledNumber });
          void processQueueProgression(row.page_id, updatedCalledNumber, publicBaseUrl(req));
        }
      }

      return res.json({
        success: true,
        result: isCounterRedeem ? 'redeemed' : 'admitted',
        counterRedeem: isCounterRedeem,
        currentCalledNumber: updatedCalledNumber,
        slotMeta: timeSlotEval?.matchedSlot ? timeSlotEval : undefined,
        data: normalizeRow(finalRow)
      });
    }
    // mode === 'out' - Preserve checked_in_at timestamp, record checked_out_at!
    // On service/engraving flows, clear active duplicate-lock keys (email_key, phone_key, client_key)
    // once Pickup QR is completed while preserving all form_data so the guest can register a new order later.
    const outQs = await getQueueSettings(String(row.page_id));
    const outFormData = typeof row.form_data === 'string' ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })() : (row.form_data || {});
    const isServiceCheckout =
      outQs?.rules?.door?.doorFlowMode === 'service_dropoff' ||
      outQs?.rules?.door?.doorFlowMode === 'service_line' ||
      (Array.isArray(outFormData?.[ENGRAVING_KEY]) && outFormData[ENGRAVING_KEY].length > 0);
    const upd = await pool.query(
      isServiceCheckout
        ? `UPDATE submissions
              SET checked_out_at = NOW(),
                  queue_status = 'completed',
                  email_key = NULL,
                  phone_key = NULL,
                  client_key = NULL
            WHERE id = $1
            RETURNING *`
        : `UPDATE submissions
              SET checked_out_at = NOW(),
                  queue_status = 'completed'
            WHERE id = $1
            RETURNING *`,
      [row.id]
    );
    if (upd.rows[0] && isServiceCheckout) {
      await autoPromoteServiceEngraving(String(row.page_id), true);
    }
    return res.json({ success: true, result: 'checked_out', data: normalizeRow(upd.rows[0]) });
  }

  refreshMemory();
  let idx = inMemorySubmissions.findIndex(matches);
  if (idx < 0 && !codeKey.includes('@') && cleanAlnum.length >= 3) {
    const suffixMatches = inMemorySubmissions.filter(s =>
      inScope(scope, s.page_id) &&
      s.status !== 'declined' &&
      normalizeAccessCodeAlnum(s.ticket_code).endsWith(cleanAlnum)
    );
    const nonDup = suffixMatches.filter(s => !s.duplicate_of);
    const candidates = nonDup.length > 0 ? nonDup : suffixMatches;
    if (candidates.length === 1) {
      idx = inMemorySubmissions.findIndex(s => s.id === candidates[0].id);
    } else if (candidates.length > 1) {
      return res.json({
        success: false,
        result: 'ambiguous',
        error: 'Multiple guests share those last 3 characters. Select the guest in Lookup or enter the full Access ID.'
      });
    }
  }
  if (idx < 0) return res.json({ success: false, result: 'invalid', error: 'No pass matches this Access ID.' });
  const current = inMemorySubmissions[idx];

  if (mode === 'in' && (current.status === 'waitlisted' || current.status === 'declined' || current.status === 'pending')) {
    return res.json({ success: false, result: current.status, data: normalizeRow(current) });
  }
  if (mode === 'in') {
    const qSettings = await getQueueSettings(current.page_id);
    const doorRules = qSettings?.rules?.door;
    const queueRules = qSettings?.rules?.queue;

    if (doorRules?.strictStatus && current.status !== 'confirmed' && current.status !== 'winner') {
      return res.json({
        success: false,
        result: 'unconfirmed',
        error: 'Only Confirmed or Winner passes are admitted at this gate.',
        data: normalizeRow(current)
      });
    }

    const hoursCheck = evaluateDoorHours(qSettings?.rules);
    if (!hoursCheck.ok) {
      return res.json({
        success: false,
        result: 'outside_hours',
        error: hoursCheck.message,
        data: normalizeRow(current)
      });
    }

    const project = await findProjectForEntry(current.page_id, false);
    const eventConfig = project?.event_config || project?.pages?.[0]?.page_settings?.eventConfig;
    const scanMode = doorRules?.scanMode || 'reentry';
    const isRollingOrMulti = eventConfig?.eventType === 'daily_rolling' || eventConfig?.eventType === 'multiday' || eventConfig?.dailyQueueReset;
    if (isRollingOrMulti || doorRules?.strictEventDate) {
      const rowDate = extractGateValidDates(current);
      const now = new Date();
      let isToday = true;
      if (rowDate) {
        isToday = isRowDateMatchingToday(rowDate, now);
      } else if (eventConfig?.eventType === 'daily_rolling' && scanMode !== 'daily' && current.created_at) {
        isToday = isSameCalendarDay(current.created_at, now);
      }
      if (!isToday) {
        return res.json({
          success: false,
          result: 'wrong_date',
          error: `Pass is valid for ${rowDate || 'another date'}, not today.`,
          data: normalizeRow(current)
        });
      }
    }

    const now = new Date();
    const memBookedSlots = extractBookedTimeSlotIds(current);
    let memTimeSlotEval: TimeSlotScanResult | null = null;
    if (memBookedSlots.length > 0 && doorRules?.strictTimeSlot !== false) {
      const usedRecords = extractUsedTimeSlotRecords(current);
      memTimeSlotEval = evaluateTimeSlotScan(
        memBookedSlots,
        usedRecords.map(r => r.slotId),
        now,
        {
          earlyGraceMinutes: doorRules?.slotEarlyGraceMinutes ?? 30,
          allowLateUntilEnd: doorRules?.slotAllowLateUntilEnd !== false
        }
      );
      if (!memTimeSlotEval.ok) {
        return res.json({
          success: false,
          result: memTimeSlotEval.status,
          error: memTimeSlotEval.error,
          slotMeta: memTimeSlotEval,
          data: normalizeRow(current)
        });
      }
    }

    if (!memTimeSlotEval?.matchedSlot) {
      const scanDecision = evaluateDoorScanPolicy({
        scanMode,
        checkedInAt: current.checked_in_at,
        checkedOutAt: current.checked_out_at,
        now
      });
      if (!scanDecision.allowed) {
        return res.json({ success: false, result: 'already', error: scanDecision.error, data: normalizeRow(current) });
      }
    }

    const isCounterRedeem = doorRules?.doorFlowMode === 'counter_redeem';
    const partySize = partySizeInput ?? current.party_size ?? 1;
    const venueCapEnabled = Boolean(doorRules?.venueCapEnabled);
    const maxInside = Number(doorRules?.maxInside || qSettings?.maxCapacity || 0);
    if (!isCounterRedeem && venueCapEnabled && maxInside > 0) {
      const countByPasses = doorRules?.countBy === 'passes';
      const totalInside = inMemorySubmissions
        .filter(s => s.page_id === current.page_id && isGuestCurrentlyInsideToday(s.checked_in_at, s.checked_out_at, now) && s.id !== current.id)
        .reduce((sum, s) => sum + (countByPasses ? 1 : (Number(s.party_size) || 1)), 0);
      const incoming = countByPasses ? 1 : partySize;
      if (totalInside + incoming > maxInside) {
        return res.json({
          success: false,
          result: 'capacity_exceeded',
          error: `Venue is at maximum capacity (${totalInside}/${maxInside} inside). Cannot admit ${incoming} ${countByPasses ? 'pass' : 'guest(s)'}.`,
          data: normalizeRow(current)
        });
      }
    }

    const curFormData = typeof current.form_data === 'string' ? (() => { try { return JSON.parse(current.form_data); } catch { return {}; } })() : (current.form_data || {});
    const isServiceRow =
      doorRules?.doorFlowMode === 'service_dropoff' ||
      doorRules?.doorFlowMode === 'service_line' ||
      (Array.isArray(curFormData?.[ENGRAVING_KEY]) && curFormData[ENGRAVING_KEY].length > 0 && !isCounterRedeem);
    const needsDropoffQueueNumber =
      !isCounterRedeem &&
      isServiceRow &&
      (current.queue_number == null || Number(current.queue_number) <= 0);
    const isExplicitContinuousMemDropoff =
      queueRules?.numberingMode === 'continuous' &&
      eventConfig?.eventType !== 'daily_rolling' &&
      !eventConfig?.dailyQueueReset;
    const shouldDailyResetMemDropoff = !isExplicitContinuousMemDropoff;
    const dropoffEventDate = shouldDailyResetMemDropoff
      ? new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
      : undefined;
    const assignedDropoffQueueNumber = needsDropoffQueueNumber
      ? await getNextQueueNumber(String(current.page_id), false, dropoffEventDate)
      : current.queue_number;

    const nowIso = new Date().toISOString();
    const nextMemFormData = memTimeSlotEval?.matchedSlot
      ? {
        ...curFormData,
        __slot_checkins__: [
          ...extractUsedTimeSlotRecords(current),
          { slotId: memTimeSlotEval.matchedSlot.optionId, checkedInAt: nowIso, checkedInBy: operator }
        ]
      }
      : current.form_data;
    inMemorySubmissions[idx] = {
      ...current,
      form_data: nextMemFormData,
      checked_in_at: scanMode === 'single' && !memTimeSlotEval?.matchedSlot ? (current.checked_in_at || nowIso) : nowIso,
      checked_in_by: operator,
      checked_out_at: isCounterRedeem ? nowIso : null,
      party_size: partySize,
      queue_number: assignedDropoffQueueNumber ?? current.queue_number ?? null,
      queue_status: isCounterRedeem ? 'completed' : 'admitted'
    };
    persistMemory();
    if (!isCounterRedeem) {
      await autoPromoteServiceEngraving(current.page_id, false);
    }

    let updatedCalledNumber = qSettings?.currentCalledNumber || 1;
    if (qSettings?.enabled && queueRules?.autoAdvanceOnScan !== false) {
      const guestQueueNum = Number(current.queue_number) || Number(current.form_data?.queue_number) || 0;
      const targetCalledNumber = isCounterRedeem ? guestQueueNum + 1 : guestQueueNum;
      if (guestQueueNum > 0 && (isCounterRedeem ? targetCalledNumber > updatedCalledNumber : targetCalledNumber >= updatedCalledNumber)) {
        updatedCalledNumber = targetCalledNumber;
        await saveQueueSettings(current.page_id, { currentCalledNumber: updatedCalledNumber });
        void processQueueProgression(current.page_id, updatedCalledNumber, publicBaseUrl(req));
      }
    }

    return res.json({
      success: true,
      result: isCounterRedeem ? 'redeemed' : 'admitted',
      counterRedeem: isCounterRedeem,
      currentCalledNumber: updatedCalledNumber,
      slotMeta: memTimeSlotEval?.matchedSlot ? memTimeSlotEval : undefined,
      data: normalizeRow(inMemorySubmissions[idx])
    });
  }
  const outMemQs = await getQueueSettings(String(current.page_id));
  const outMemFormData = typeof current.form_data === 'string' ? (() => { try { return JSON.parse(current.form_data); } catch { return {}; } })() : (current.form_data || {});
  const isServiceCheckout =
    outMemQs?.rules?.door?.doorFlowMode === 'service_dropoff' ||
    outMemQs?.rules?.door?.doorFlowMode === 'service_line' ||
    (Array.isArray(outMemFormData?.[ENGRAVING_KEY]) && outMemFormData[ENGRAVING_KEY].length > 0);
  inMemorySubmissions[idx] = {
    ...current,
    checked_out_at: new Date().toISOString(),
    queue_status: 'completed',
    ...(isServiceCheckout ? { email_key: null, phone_key: null, client_key: null } : {})
  };
  persistMemory();
  await autoPromoteServiceEngraving(current.page_id, false);
  return res.json({ success: true, result: 'checked_out', data: normalizeRow(inMemorySubmissions[idx]) });
}));

function findAccessVerificationWidgetProps(project: any): Record<string, any> | null {
  if (!project || typeof project !== 'object') return null;
  const parseArr = (v: any): any[] => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') {
      try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; }
    }
    return [];
  };
  const liveSnap = typeof project.live_snapshot === 'string'
    ? (() => { try { return JSON.parse(project.live_snapshot); } catch { return null; } })()
    : project.live_snapshot;
  const isPublished = ['approved', 'published'].includes(String(project.status || '').toLowerCase());
  const sources = isPublished
    ? [...parseArr(liveSnap?.pages), ...parseArr(project.pages)]
    : [...parseArr(project.pages), ...parseArr(liveSnap?.pages)];
  for (const page of sources) {
    const tree = parseArr(page?.widget_tree);
    const hit = tree.find((w: any) => w?.type === 'AccessVerification' && !w?.isHidden);
    if (hit?.props && typeof hit.props === 'object') return hit.props;
  }
  const directTree = isPublished
    ? [...parseArr(liveSnap?.widget_tree), ...parseArr(project.widget_tree)]
    : [...parseArr(project.widget_tree), ...parseArr(liveSnap?.widget_tree)];
  const directHit = directTree.find((w: any) => w?.type === 'AccessVerification' && !w?.isHidden);
  return directHit?.props && typeof directHit.props === 'object' ? directHit.props : null;
}

const DEFAULT_ALLOWLIST_FIELD_LABELS: Record<string, string> = {
  full_name: 'Full Name',
  phone: 'WhatsApp',
  email: 'Email',
  note: 'Note'
};

// POST /api/submissions/verify-access - Public verification against seeded Invited Guest Database
submissionsRouter.post('/verify-access', route('verify invited guest access', async (req, res) => {
  const { page_id, value, field, custom_column, use_fallback } = req.body || {};
  const rawInput = String(value || '').trim();
  if (!rawInput) {
    return res.status(400).json({ success: false, error: 'Please enter your verification details.' });
  }
  const store = await storeFor(res);
  if (!store) return;

  const project = await findProjectForEntry(String(page_id || ''), store === 'db', true);
  if (!project || !canViewPublicPage(optionalClaims(req), project)) {
    return res.status(404).json({ success: false, error: 'This campaign is not available.' });
  }
  const pageId = String(project.id);
  const qs = await getQueueSettings(pageId);
  const gate = qs.rules?.accessGate;
  const widgetProps = findAccessVerificationWidgetProps(project) || {};

  // Server-trusted match mode from widget config (supports primary field OR explicitly enabled fallback field)
  const isFallbackRequest = use_fallback === true && widgetProps.fallbackEnabled === true;
  const widgetMode = String(isFallbackRequest ? (widgetProps.fallbackField || '') : (widgetProps.verifyField || ''));
  const requestedField = String(field || '');
  const resolvedMode = (
    ['phone', 'email', 'name', 'any', 'custom'].includes(widgetMode)
      ? widgetMode
      : ['phone', 'email', 'name', 'any', 'custom'].includes(requestedField)
        ? requestedField
        : (gate?.allowlistMatchBy || 'phone')
  ) as AllowlistMatchMode;
  const resolvedCustomColumn = String(
    isFallbackRequest
      ? (widgetProps.fallbackCustomColumn || custom_column || '')
      : (widgetProps.verifyCustomColumn || custom_column || '')
  ).trim();

  const matched = await findMatchingAllowlistEntry(
    pageId,
    { value: rawInput },
    resolvedMode,
    store === 'db',
    resolvedCustomColumn
  );
  if (!matched) {
    return res.status(403).json({
      success: false,
      verified: false,
      code: 'not_on_allowlist',
      title: gate?.allowlistNotFoundTitle?.trim() || 'Not on Invited List',
      error: gate?.allowlistNotFoundMessage?.trim() || 'Sorry, your details were not found on our invited guest list.'
    });
  }

  const verificationToken = signVerificationToken(pageId, matched.id);
  const allowAutoFill = gate?.allowlistAutoFill === true;
  const confirmationEnabled = widgetProps.confirmationEnabled === true;

  // Privacy-safe: only expose the exact spreadsheet columns the editor chose for the confirmation modal
  const confirmationFields: Array<{ key: string; label: string; value: string }> = [];
  if (confirmationEnabled) {
    const configured = Array.isArray(widgetProps.confirmationFields) ? widgetProps.confirmationFields : [];
    const activeItems = configured.filter((item: any) => item && item.key && item.enabled !== false);
    if (activeItems.length > 0) {
      for (const item of activeItems) {
        const key = String(item.key).trim();
        const val = resolveAllowlistFieldValue(matched, key);
        if (!val) continue;
        const label = String(item.label || '').trim() || DEFAULT_ALLOWLIST_FIELD_LABELS[key] || key;
        confirmationFields.push({ key, label, value: val });
      }
    }
    if (confirmationFields.length === 0) {
      // Fallback if editor toggled Confirmation Modal ON without picking columns yet, or if selected columns are blank on this row
      for (const key of ['full_name', 'phone', 'email', 'note']) {
        const val = resolveAllowlistFieldValue(matched, key);
        if (val) confirmationFields.push({ key, label: DEFAULT_ALLOWLIST_FIELD_LABELS[key], value: val });
      }
      if (matched.extra_fields && typeof matched.extra_fields === 'object') {
        for (const [k, v] of Object.entries(matched.extra_fields).slice(0, 6)) {
          if (v) confirmationFields.push({ key: k, label: k, value: String(v) });
        }
      }
    }
  }

  const allowedExtraFields: Record<string, string> = {};
  if (allowAutoFill && matched.extra_fields) {
    Object.assign(allowedExtraFields, matched.extra_fields);
  } else if (confirmationEnabled) {
    for (const f of confirmationFields) {
      if (!['full_name', 'phone', 'email', 'note'].includes(f.key)) {
        allowedExtraFields[f.key] = f.value;
      }
    }
  }

  return res.json({
    success: true,
    verified: true,
    verification_token: verificationToken,
    already_claimed: Boolean(matched.claimed_at),
    confirmation_fields: confirmationFields,
    matched: (allowAutoFill || confirmationEnabled)
      ? {
        fullName: matched.full_name || '',
        email: matched.email || '',
        phone: matched.phone || '',
        note: matched.note || '',
        extraFields: allowedExtraFields
      }
      : undefined
  });
}));

// POST /api/submissions/verify-passcode - Public shared passcode check for Passcode Guest Access
submissionsRouter.post('/verify-passcode', route('verify campaign passcode', async (req, res) => {
  const { page_id, passcode } = req.body || {};
  const store = await storeFor(res);
  if (!store) return;

  const project = await findProjectForEntry(String(page_id || ''), store === 'db', true);
  if (!project || !canViewPublicPage(optionalClaims(req), project)) {
    return res.status(404).json({ success: false, error: 'This campaign is not available.' });
  }
  const pageId = String(project.id);
  const qs = await getQueueSettings(pageId);
  const check = evaluateAccessGate(qs.rules, '', String(passcode || '').trim());
  if (!check.ok && check.code === 'passcode_required') {
    return res.status(403).json({ success: false, verified: false, error: 'Incorrect passcode. Please try again.' });
  }
  return res.json({ success: true, verified: true });
}));

// GET /api/submissions/allowlist - List seeded Invited Guests for a campaign
submissionsRouter.get('/allowlist', requireAuth, route('list invited guests', async (req, res) => {
  const pageId = String(req.query.page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db');
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const entries = await listAllowlist(pageId, store === 'db');
  const revisions = await listAllowlistRevisions(pageId, store === 'db');
  const claimed = entries.filter(e => Boolean(e.claimed_at)).length;
  return res.json({
    success: true,
    data: entries,
    columns: collectAllowlistColumns(entries),
    revisions,
    stats: { total: entries.length, claimed }
  });
}));

// POST /api/submissions/allowlist/sync-preview - Compute non-destructive Column + Row Diff for a new Excel/CSV upload
submissionsRouter.post('/allowlist/sync-preview', requireAuth, route('preview invited database update', async (req, res) => {
  const { page_id, entries, mode, keep_claimed_on_remove } = req.body || {};
  const pageId = String(page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  if (!Array.isArray(entries)) return res.status(400).json({ success: false, error: 'entries must be an array' });
  if (entries.length > 20000) return res.status(413).json({ success: false, error: 'Maximum 20,000 rows per upload.' });

  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const preview = await previewAllowlistSync(
    pageId,
    entries,
    {
      mode: mode === 'merge' ? 'merge' : 'sync',
      keepClaimedOnRemove: keep_claimed_on_remove !== false
    },
    store === 'db'
  );
  return res.json({ success: true, preview });
}));

// POST /api/submissions/allowlist/sync-apply - Snapshot current list & apply verified database update
submissionsRouter.post('/allowlist/sync-apply', requireAuth, route('apply invited database update', async (req, res) => {
  const { page_id, entries, mode, keep_claimed_on_remove, file_name } = req.body || {};
  const pageId = String(page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  if (!Array.isArray(entries)) return res.status(400).json({ success: false, error: 'entries must be an array' });
  if (entries.length > 20000) return res.status(413).json({ success: false, error: 'Maximum 20,000 rows per upload.' });

  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const claims = getClaims(res);
  const result = await applyAllowlistSync(
    pageId,
    entries,
    {
      mode: mode === 'merge' ? 'merge' : 'sync',
      keepClaimedOnRemove: keep_claimed_on_remove !== false
    },
    {
      fileName: String(file_name || 'Updated Spreadsheet'),
      createdBy: String(claims?.email || 'Editor')
    },
    store === 'db'
  );
  const claimed = result.entries.filter(e => Boolean(e.claimed_at)).length;
  return res.json({
    success: true,
    preview: result.preview,
    data: result.entries,
    columns: collectAllowlistColumns(result.entries),
    revisions: result.revisions,
    stats: { total: result.entries.length, claimed }
  });
}));

// GET /api/submissions/allowlist/revisions - List saved database version snapshots
submissionsRouter.get('/allowlist/revisions', requireAuth, route('list invited database versions', async (req, res) => {
  const pageId = String(req.query.page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db');
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const revisions = await listAllowlistRevisions(pageId, store === 'db');
  return res.json({ success: true, revisions });
}));

// POST /api/submissions/allowlist/rollback - Restore a previous database version snapshot
submissionsRouter.post('/allowlist/rollback', requireAuth, route('rollback invited database version', async (req, res) => {
  const { page_id, revision_id } = req.body || {};
  const pageId = String(page_id || '');
  const revisionId = String(revision_id || '');
  if (!pageId || !revisionId) {
    return res.status(400).json({ success: false, error: 'page_id and revision_id are required' });
  }
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const claims = getClaims(res);
  const restored = await rollbackAllowlistRevision(
    pageId,
    revisionId,
    String(claims?.email || 'Editor'),
    store === 'db'
  );
  if (!restored) {
    return res.status(404).json({ success: false, error: 'Database version not found.' });
  }
  const claimed = restored.entries.filter(e => Boolean(e.claimed_at)).length;
  return res.json({
    success: true,
    restoredVersion: restored.restoredVersion,
    data: restored.entries,
    columns: collectAllowlistColumns(restored.entries),
    revisions: restored.revisions,
    stats: { total: restored.entries.length, claimed }
  });
}));

// POST /api/submissions/allowlist/import - Bulk import Excel / CSV rows into Invited List
submissionsRouter.post('/allowlist/import', requireAuth, route('import invited guests', async (req, res) => {
  const { page_id, entries, mode } = req.body || {};
  const pageId = String(page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  if (!Array.isArray(entries)) return res.status(400).json({ success: false, error: 'entries must be an array' });
  if (entries.length > 20000) return res.status(413).json({ success: false, error: 'Maximum 20,000 rows per import.' });

  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const result = await importAllowlist(pageId, entries, mode === 'replace' ? 'replace' : 'append', store === 'db');
  const claimed = result.entries.filter(e => Boolean(e.claimed_at)).length;
  return res.json({
    success: true,
    imported: result.imported,
    skipped: result.skipped,
    data: result.entries,
    columns: collectAllowlistColumns(result.entries),
    stats: { total: result.total, claimed }
  });
}));

// POST /api/submissions/allowlist - Add a single invited guest manually
submissionsRouter.post('/allowlist', requireAuth, route('add invited guest', async (req, res) => {
  const { page_id, full_name, email, phone, note, extra_fields } = req.body || {};
  const pageId = String(page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const result = await importAllowlist(pageId, [{ full_name, email, phone, note, extra_fields }], 'append', store === 'db');
  const claimed = result.entries.filter(e => Boolean(e.claimed_at)).length;
  return res.json({
    success: true,
    imported: result.imported,
    skipped: result.skipped,
    data: result.entries,
    columns: collectAllowlistColumns(result.entries),
    stats: { total: result.total, claimed }
  });
}));

// POST /api/submissions/allowlist/delete - Delete invited guest rows
submissionsRouter.post('/allowlist/delete', requireAuth, route('remove invited guests', async (req, res) => {
  const { page_id, ids } = req.body || {};
  const pageId = String(page_id || '');
  if (!pageId || !Array.isArray(ids)) return res.status(400).json({ success: false, error: 'page_id and ids[] are required' });
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const deleted = await deleteAllowlistEntries(pageId, ids.map(String), store === 'db');
  const entries = await listAllowlist(pageId, store === 'db');
  const claimed = entries.filter(e => Boolean(e.claimed_at)).length;
  return res.json({
    success: true,
    deleted,
    data: entries,
    columns: collectAllowlistColumns(entries),
    stats: { total: entries.length, claimed }
  });
}));

export async function dispatchCampaignReminders(
  pageId: string,
  useDb: boolean,
  base: string
): Promise<{ sent: number; skipped: number; total: number; sentAt: string }> {
  const qs = await getQueueSettings(pageId);
  const reminderCfg = qs.rules?.notifications?.reminder;
  const targetRows = useDb
    ? (await pool.query(`SELECT * FROM submissions WHERE page_id = $1 AND status = ANY($2)`, [pageId, HAS_PLACE])).rows
    : (refreshMemory(), inMemorySubmissions.filter(s => s.page_id === pageId && HAS_PLACE.includes(String(s.status))));

  let sent = 0;
  let skipped = 0;

  for (const row of targetRows) {
    const form = typeof row.form_data === 'string' ? JSON.parse(row.form_data) : (row.form_data || {});
    const email = String(form.email || '').trim();
    const { campaign, liveUrl, liveLabel, isQueuePass } = await campaignAndLiveLink(row);
    let dispatchedAny = false;

    if (qs.emailNotificationEnabled !== false && reminderCfg?.email !== false && email && email !== PLACEHOLDER_EMAIL) {
      const pdf = reminderCfg?.attachPdf !== false && useDb ? await storedTicket(String(row.id)) : null;
      const out: any = await sendReminderEmail({
        email,
        fullName: String(form.fullName || form.name || '').trim(),
        ticketCode: row.ticket_code || '',
        campaign,
        liveUrl,
        liveLabel,
        ticketPdf: pdf,
        queueNumber: row.queue_number,
        isQueuePass
      }, qs.emailTemplates?.reminder);
      if (out?.success) dispatchedAny = true;
    }

    if (qs.waEnabled && reminderCfg?.wa) {
      const phone = extractPhoneNumber(form);
      if (phone) {
        const passUrl = liveUrl || (row.ticket_code ? `${base}/${row.brand_slug}/${row.page_id}?code=${encodeURIComponent(row.ticket_code)}` : '');
        const text = renderTemplate(qs.waTemplates?.reminder || 'Reminder: {{campaign}} is coming up soon!', {
          name: String(form.fullName || form.name || 'Visitor').trim(),
          campaign: campaign || 'our event',
          access_id: row.ticket_code || '',
          queue_number: row.queue_number || '',
          link: passUrl
        });
        const ok = await sendWhatsAppNotification(phone, text, {
          pageId,
          submissionId: row.id,
          event: 'reminder',
          gatewayUrl: qs.waConnection?.gatewayUrl,
          apiToken: qs.waConnection?.apiToken,
          provider: qs.waConnection?.provider
        });
        if (ok) dispatchedAny = true;
      }
    }

    if (dispatchedAny) sent++;
    else skipped++;
  }

  const nowIso = new Date().toISOString();
  if (qs.rules) {
    await saveQueueSettings(pageId, {
      rules: {
        ...qs.rules,
        notifications: {
          ...qs.rules.notifications,
          reminder: { ...qs.rules.notifications.reminder, lastSentAt: nowIso }
        }
      }
    });
  }

  return { sent, skipped, total: targetRows.length, sentAt: nowIso };
}

let reminderTimer: ReturnType<typeof setInterval> | null = null;
const reminderInFlight = new Set<string>();

/** Background scheduler that auto-dispatches scheduled Pre-Event Reminders once due. */
export function startReminderScheduler() {
  if (reminderTimer) return;
  const tick = async () => {
    try {
      const useDb = getDbStatus().isConnected;
      const candidates = await listScheduledReminderCampaigns();
      const base = process.env.PUBLIC_APP_URL || 'https://events.707.co.id';
      for (const { pageId, settings } of candidates) {
        if (reminderInFlight.has(pageId)) continue;
        if (!isReminderDue(settings.rules?.notifications?.reminder)) continue;
        reminderInFlight.add(pageId);
        try {
          const out = await dispatchCampaignReminders(pageId, useDb, base);
          console.log(`[ReminderScheduler] Auto-sent ${out.sent}/${out.total} reminders for ${pageId}`);
        } catch (err) {
          console.error(`[ReminderScheduler] Failed for ${pageId}:`, err);
        } finally {
          reminderInFlight.delete(pageId);
        }
      }
    } catch (err) {
      console.warn('[ReminderScheduler] Tick error:', err);
    }
  };
  reminderTimer = setInterval(() => void tick(), 60_000);
}

// POST /api/submissions/send-reminders - Dispatch Pre-Event Reminder email/WA to confirmed/registered/winner guests
submissionsRouter.post('/send-reminders', requireAuth, route('send event reminders', async (req, res) => {
  const pageId = String(req.body?.page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db');
  if (!inScope(scope, pageId)) return res.status(404).json({ success: false, error: 'Campaign not found.' });

  const out = await dispatchCampaignReminders(pageId, store === 'db', publicBaseUrl(req));
  return res.json({ success: true, ...out });
}));

// GET /api/submissions/queue-settings
submissionsRouter.get('/queue-settings', requireAuth, route('get queue settings', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const pageId = String(req.query.page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  const useDb = getDbStatus().isConnected;
  const settings = await getQueueSettings(pageId);
  const projectForMode = settings.rules?.door?.doorFlowMode && settings.rules.door.doorFlowMode !== 'separate'
    ? null
    : await findProjectForEntry(pageId, useDb);
  const effectiveDoorFlowMode = resolveEffectiveDoorFlowMode(settings, projectForMode);
  const isServiceCampaign =
    effectiveDoorFlowMode === 'service_dropoff' ||
    effectiveDoorFlowMode === 'service_line' ||
    String(req.query.service || '') === '1';

  // Only run engraving station auto-healing (which takes a Postgres advisory lock + scans submissions)
  // for actual engraving/service campaigns. Station list lookup is cached in memory (10s TTL).
  if (isServiceCampaign && effectiveDoorFlowMode !== 'service_line') {
    void autoPromoteServiceEngraving(pageId, useDb);
  }
  const { allStations, activeStations } = await getServiceStationsState(pageId, useDb, settings.pausedStations);
  const effectiveCount = activeStations.length;

  return res.json({
    success: true,
    data: {
      ...settings,
      engravingStations: effectiveCount,
      pausedStations: Array.isArray(settings.pausedStations) ? settings.pausedStations : [],
      serviceStations: allStations,
      rules: settings.rules
        ? {
          ...settings.rules,
          door: {
            ...settings.rules.door,
            doorFlowMode: effectiveDoorFlowMode,
            engravingStations: Math.max(1, effectiveCount)
          }
        }
        : settings.rules
    }
  });
}));

// POST /api/submissions/reassign-station - Manually move an engraving/queued order to another tab or return to Queue
submissionsRouter.post('/reassign-station', requireAuth, route('reassign engraving order station', async (req, res) => {
  const submissionId = String(req.body?.submission_id || '').trim();
  const targetStationId = req.body?.station_id ? String(req.body.station_id).trim() : '';
  if (!submissionId) {
    return res.status(400).json({ success: false, error: 'submission_id is required' });
  }
  const store = await storeFor(res);
  if (!store) return;
  const useDb = store === 'db';
  const scope = await scopedPageIds(req, res, useDb, false);

  const loadRow = async () => {
    if (useDb) {
      const r = await pool.query('SELECT * FROM submissions WHERE id = $1 LIMIT 1', [submissionId]);
      return r.rows[0] || null;
    }
    refreshMemory();
    return inMemorySubmissions.find(s => String(s.id) === submissionId) || null;
  };

  const row = await loadRow();
  if (!row || !inScope(scope, String(row.page_id))) {
    return res.status(404).json({ success: false, error: 'Order not found.' });
  }
  if (row.checked_out_at || row.queue_status === 'completed') {
    return res.status(400).json({ success: false, error: 'Completed orders cannot be reassigned.' });
  }

  const pageId = String(row.page_id);
  const qs = await getQueueSettings(pageId);
  const { allStations } = await getServiceStationsState(pageId, useDb, qs.pausedStations);

  let targetStation: ServiceStationWithState | null = null;
  if (targetStationId) {
    targetStation = allStations.find(s => s.id === targetStationId) || null;
    if (!targetStation) {
      return res.status(400).json({ success: false, error: 'Selected scanner tab is no longer available.' });
    }
  }

  let updatedRow: any = null;
  if (useDb) {
    const upd = targetStation
      ? await pool.query(
        `UPDATE submissions
              SET queue_status = 'engraving',
                  form_data = COALESCE(form_data, '{}'::jsonb) || jsonb_build_object(
                    '_assigned_station_id', $2::text,
                    '_assigned_station', $3::text
                  )
            WHERE id = $1
            RETURNING *`,
        [submissionId, targetStation.id, targetStation.label]
      )
      : await pool.query(
        `UPDATE submissions
              SET queue_status = 'admitted',
                  form_data = COALESCE(form_data, '{}'::jsonb) - '_assigned_station_id' - '_assigned_station'
            WHERE id = $1
            RETURNING *`,
        [submissionId]
      );
    updatedRow = upd.rows[0] || row;
  } else {
    refreshMemory();
    const idx = inMemorySubmissions.findIndex(s => String(s.id) === submissionId);
    if (idx >= 0) {
      const prevFd = typeof inMemorySubmissions[idx].form_data === 'string'
        ? (() => { try { return JSON.parse(inMemorySubmissions[idx].form_data); } catch { return {}; } })()
        : (inMemorySubmissions[idx].form_data || {});
      if (targetStation) {
        inMemorySubmissions[idx] = {
          ...inMemorySubmissions[idx],
          queue_status: 'engraving',
          form_data: {
            ...prevFd,
            _assigned_station_id: targetStation.id,
            _assigned_station: targetStation.label
          }
        };
      } else {
        const { _assigned_station_id: _a, _assigned_station: _b, ...restFd } = prevFd;
        inMemorySubmissions[idx] = {
          ...inMemorySubmissions[idx],
          queue_status: 'admitted',
          form_data: restFd
        };
      }
      persistMemory();
      updatedRow = inMemorySubmissions[idx];
    }
  }

  return res.json({ success: true, data: normalizeRow(updatedRow) });
}));

// POST /api/submissions/station-status - Toggle a Gate Scanner tablet between Active and On Break
// When pausing ("On Break"), politely releases any active `engraving` order on this tab back to the
// front of the FIFO queue (`admitted`) so other active tabs automatically claim it.
submissionsRouter.post('/station-status', requireAuth, route('update scanner station status', async (req, res) => {
  const pageId = String(req.body?.page_id || '').trim();
  const paused = Boolean(req.body?.paused);
  const claims = getClaims(res);
  const stationId = claims?.role === 'gate'
    ? String(claims.sub || '').trim()
    : String(req.body?.station_id || '').trim();
  if (!pageId || !stationId) {
    return res.status(400).json({ success: false, error: 'page_id and station_id are required' });
  }

  const useDb = getDbStatus().isConnected;
  const currentSettings = await getQueueSettings(pageId);
  const prevPaused = new Set(Array.isArray(currentSettings.pausedStations) ? currentSettings.pausedStations : []);
  if (paused) prevPaused.add(stationId);
  else prevPaused.delete(stationId);
  const nextPaused = Array.from(prevPaused);
  await saveQueueSettings(pageId, { pausedStations: nextPaused });

  // If going On Break, release any active `engraving` order currently held by this station back to `admitted`
  // (keeping its original `checked_in_at` so it stays #1 at the front of the queue for other active tabs).
  if (paused) {
    if (useDb) {
      await withClient(pool, async (client) => {
        await client.query('BEGIN');
        try {
          await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`service-engraving:${pageId}`]);
          await client.query(
            `UPDATE submissions
                SET queue_status = 'admitted',
                    form_data = COALESCE(form_data, '{}'::jsonb) - '_assigned_station_id' - '_assigned_station'
              WHERE page_id = $1
                AND queue_status = 'engraving'
                AND checked_out_at IS NULL
                AND form_data->>'_assigned_station_id' = $2`,
            [pageId, stationId]
          );
          await client.query('COMMIT');
        } catch (err) {
          await client.query('ROLLBACK').catch(() => { });
          throw err;
        }
      });
    } else {
      refreshMemory();
      let changed = false;
      for (let i = 0; i < inMemorySubmissions.length; i++) {
        const row = inMemorySubmissions[i];
        if (!row || String(row.page_id) !== pageId || row.queue_status !== 'engraving' || row.checked_out_at) continue;
        const fd = typeof row.form_data === 'string'
          ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })()
          : (row.form_data || {});
        if (String(fd?._assigned_station_id || '') === stationId) {
          const { _assigned_station_id: _a, _assigned_station: _b, ...restFd } = fd;
          inMemorySubmissions[i] = { ...row, queue_status: 'admitted', form_data: restFd };
          changed = true;
        }
      }
      if (changed) persistMemory();
    }
  }

  // Rebalance FIFO assignments: if paused, another free tab immediately picks up the released order;
  // if resumed, this tab immediately claims the oldest waiting order.
  const promoted = await autoPromoteServiceEngraving(pageId, useDb, paused ? null : stationId);
  const { allStations, activeStations } = await getServiceStationsState(pageId, useDb, nextPaused);
  return res.json({
    success: true,
    paused,
    pausedStations: nextPaused,
    serviceStations: allStations,
    activeCount: activeStations.length,
    reassigned: promoted.length
  });
}));

// POST /api/submissions/queue-settings
submissionsRouter.post('/queue-settings', requireAuth, route('update queue settings', async (req, res) => {
  const pageId = String(req.body?.page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  // Runtime state is changed only by its own actions (call-next / call-batch, the WhatsApp
  // link routes). A settings form that was opened earlier carries stale copies of it, and
  // saving them back would rewind the queue or unlink WhatsApp.
  const { currentCalledNumber: _called, ...incoming } = (req.body?.settings || {}) as Record<string, any>;
  if (incoming.waConnection) {
    const { connected: _c, phoneNumber: _p, formattedNumber: _f, linkedAt: _l, deviceInfo: _d, sessionName: _s, ...editable } = incoming.waConnection;
    incoming.waConnection = editable;
  }
  const saved = await saveQueueSettings(pageId, incoming);
  touchAvailability(pageId);
  await autoPromoteServiceEngraving(pageId, getDbStatus().isConnected);
  return res.json({ success: true, data: saved });
}));

// POST /api/submissions/call-next
submissionsRouter.post('/call-next', requireAuth, route('advance queue called number', async (req, res) => {
  const pageId = String(req.body?.page_id || '');
  const calledNumber = Number(req.body?.called_number);
  if (!pageId || isNaN(calledNumber)) return res.status(400).json({ success: false, error: 'page_id and called_number are required' });
  const result = await processQueueProgression(pageId, calledNumber, publicBaseUrl(req));
  return res.json({ success: true, data: result });
}));

// POST /api/submissions/call-batch
submissionsRouter.post('/call-batch', requireAuth, route('call batch of waiting queue guests', async (req, res) => {
  const pageId = String(req.body?.page_id || '');
  const spots = Number(req.body?.spots) || 1;
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  const result = await processQueueBatch(pageId, spots, publicBaseUrl(req));
  return res.json({ success: true, data: result });
}));

// GET /api/submissions/wa-status - Poll current Baileys session status & QR code
submissionsRouter.get('/wa-status', requireAuth, route('get WA session status', async (req, res) => {
  const pageId = String(req.query.page_id || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  await ensureSessionRestored(pageId);
  const status = getPageStatus(pageId);
  return res.json({ success: true, ...status });
}));

// POST /api/submissions/wa-connect - Initialize Baileys socket & generate QR code
submissionsRouter.post('/wa-connect', requireAuth, route('connect WA device', async (req, res) => {
  const { page_id, expectedPhone } = req.body || {};
  if (!page_id) return res.status(400).json({ success: false, error: 'page_id is required' });
  const status = await initPageWhatsApp(page_id, { expectedPhone });
  return res.json({ success: true, ...status });
}));

// POST /api/submissions/wa-disconnect - Disconnect & logout Baileys socket
submissionsRouter.post('/wa-disconnect', requireAuth, route('disconnect WA device', async (req, res) => {
  const { page_id } = req.body || {};
  if (!page_id) return res.status(400).json({ success: false, error: 'page_id is required' });
  const result = await disconnectPageWhatsApp(page_id);
  return res.json(result);
}));

// GET /api/submissions/wa-link-session - Direct WhatsApp link payload and clean number info
submissionsRouter.get('/wa-link-session', requireAuth, route('generate WA link session', async (req, res) => {
  const pageId = String(req.query.page_id || '');
  const phone = String(req.query.phone || '');
  if (!pageId) return res.status(400).json({ success: false, error: 'page_id is required' });
  const payload = generateWaLinkPayload(pageId, phone);
  return res.json({ success: true, data: payload });
}));

// POST /api/submissions/wa-confirm-link - Confirm device connection
submissionsRouter.post('/wa-confirm-link', requireAuth, route('confirm WA device connection', async (req, res) => {
  const { page_id, phoneNumber, sessionName, provider, gatewayUrl, apiToken } = req.body || {};
  if (!page_id) return res.status(400).json({ success: false, error: 'page_id is required' });

  const cleanPhone = normalizeWhatsAppNumber(phoneNumber || '');
  if (!cleanPhone && !gatewayUrl) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid WhatsApp phone number (e.g. +62 812-3456-7890 or 081234567890).'
    });
  }

  const formatted = cleanPhone ? formatWhatsAppDisplay(cleanPhone) : '';
  const waConnection = {
    connected: true,
    phoneNumber: cleanPhone,
    formattedNumber: formatted,
    sessionName: sessionName || '707 Studio Primary WhatsApp',
    provider: provider || (gatewayUrl ? 'fonnte' : 'linked_device'),
    gatewayUrl: gatewayUrl ? String(gatewayUrl).trim() : undefined,
    apiToken: apiToken ? String(apiToken).trim() : undefined,
    linkedAt: new Date().toISOString(),
    deviceInfo: {
      platform: gatewayUrl ? 'Cloud Gateway API' : 'WhatsApp Multi-Device (Web)',
      pushName: sessionName || '707 Activation Hub'
    }
  };

  const saved = await saveQueueSettings(page_id, { waConnection, waEnabled: true });
  return res.json({ success: true, data: saved.waConnection });
}));

// POST /api/submissions/wa-unlink - Disconnect linked WhatsApp session
submissionsRouter.post('/wa-unlink', requireAuth, route('unlink WA device', async (req, res) => {
  const { page_id } = req.body || {};
  if (!page_id) return res.status(400).json({ success: false, error: 'page_id is required' });

  await disconnectPageWhatsApp(page_id);

  const waConnection = {
    connected: false,
    phoneNumber: '',
    sessionName: '',
    provider: 'linked_device' as const
  };

  const saved = await saveQueueSettings(page_id, { waConnection });
  return res.json({ success: true, data: saved.waConnection });
}));

// POST /api/submissions/wa-test-message - Dispatch authentic test message to phone
submissionsRouter.post('/wa-test-message', requireAuth, route('dispatch WA test message', async (req, res) => {
  const { page_id, phone, text, recipientPhone, message } = req.body || {};
  const targetPhone = recipientPhone || phone;
  const messageBody = message || text;

  if (!targetPhone) return res.status(400).json({ success: false, error: 'Recipient phone number is required' });

  const cleanPhone = normalizeWhatsAppNumber(targetPhone);
  if (!cleanPhone || cleanPhone.length < 8) {
    return res.status(400).json({
      success: false,
      error: `Invalid phone number format: "${targetPhone}". Please enter a valid number (e.g. +62 812-3456-7890 or 081234567890).`
    });
  }

  const messageText = messageBody || `[707 Studio Test] Automated WhatsApp notifications are live and connected. Queue system is fully operational!`;
  const directWaUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;

  // 1. Try Baileys Linked Device Socket (The real WhatsApp Web gateway)
  const baileysResult = await sendBaileysMessage(page_id || 'default', cleanPhone, messageText);
  if (baileysResult.success) {
    recordWaLog({ pageId: page_id, phone: cleanPhone, text: messageText, event: 'test_dispatch', status: 'delivered' });
    return res.json({
      success: true,
      mode: 'baileys',
      formattedPhone: formatWhatsAppDisplay(cleanPhone),
      message: `Test notification successfully delivered via Linked WhatsApp to +${cleanPhone}!`,
      messageId: baileysResult.messageId,
      waUrl: directWaUrl
    });
  }

  // 2. Check if third-party gateway is configured
  const settings = page_id ? await getQueueSettings(page_id) : null;
  const gatewayUrl = settings?.waConnection?.gatewayUrl;
  const apiToken = settings?.waConnection?.apiToken;
  const provider = settings?.waConnection?.provider;

  if (gatewayUrl) {
    const dispatched = await sendWhatsAppNotification(cleanPhone, messageText, {
      pageId: page_id,
      event: 'test_dispatch',
      gatewayUrl,
      apiToken,
      provider
    });

    const recent = getWaLogs(page_id);
    const lastLog = recent[0];

    if (!dispatched || lastLog?.status === 'failed') {
      return res.status(400).json({
        success: false,
        mode: 'gateway',
        error: lastLog?.error || 'Gateway failed to deliver message. Please check your Gateway URL, Device Token, or device pairing status.',
        waUrl: directWaUrl
      });
    }

    return res.json({
      success: true,
      mode: 'gateway',
      formattedPhone: formatWhatsAppDisplay(cleanPhone),
      message: `Test notification successfully delivered via ${provider || 'Cloud Gateway'} to +${cleanPhone}!`,
      waUrl: directWaUrl
    });
  }

  // If Baileys is not linked and no gateway configured:
  return res.status(400).json({
    success: false,
    error: baileysResult.error || 'WhatsApp device is not linked or offline. Please click "Link Device (QR Code)" and scan with your WhatsApp camera first.',
    waUrl: directWaUrl
  });
}));

// GET /api/submissions/wa-logs - Retrieve live outgoing WhatsApp audit log
submissionsRouter.get('/wa-logs', requireAuth, route('get recent WA logs', async (req, res) => {
  const pageId = String(req.query.page_id || '');
  const logs = getWaLogs(pageId || undefined);
  return res.json({ success: true, data: logs });
}));

// PATCH /api/submissions/:id - Update status and/or check-in state of one entry
submissionsRouter.patch('/:id', requireAuth, route('update this guest', async (req, res) => {
  const { id } = req.params;
  const { status, queue_status, checked_in, checked_out, operator, force, force_notify } = req.body || {};

  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, error: `Invalid status "${status}".` });
  }
  if (queue_status !== undefined && !ALLOWED_QUEUE_STATUSES.includes(queue_status)) {
    return res.status(400).json({ success: false, error: `Invalid queue_status "${queue_status}".` });
  }
  const store = await storeFor(res);
  if (!store) return;
  // Gate scanner accounts are strictly scoped to their single assigned project by canAccessProject
  // (and gateGuard sanitizes PATCH bodies to check-in/out & service queue stages only).
  // Passing write=true rejects role='gate' via canEditProject -> 404 "Submission not found."
  const isGateCaller = getClaims(res)?.role === 'gate';
  const scope = await scopedPageIds(req, res, store === 'db', !isGateCaller);

  if (store === 'db') {
    type ColUpdate = { sql: string } | { param: any; wrap?: (ph: string) => string };
    const colSets = new Map<string, ColUpdate>();
    if (status !== undefined) {
      colSets.set('status', { param: status });
    }
    if (queue_status !== undefined) {
      colSets.set('queue_status', { param: queue_status });
      if (queue_status === 'ready_pickup' || queue_status === 'engraving' || queue_status === 'admitted') {
        colSets.set('checked_in_at', { sql: 'COALESCE(checked_in_at, NOW())' });
        colSets.set('checked_in_by', { param: String(operator || 'studio').slice(0, 100), wrap: (ph) => `COALESCE(checked_in_by, ${ph})` });
        colSets.set('checked_out_at', { sql: 'NULL' });
      } else if (queue_status === 'completed') {
        colSets.set('checked_in_at', { sql: 'COALESCE(checked_in_at, NOW())' });
        colSets.set('checked_out_at', { sql: 'NOW()' });
      } else if (queue_status === 'waiting' || queue_status === 'called') {
        colSets.set('checked_out_at', { sql: 'NULL' });
      }
    }
    if (checked_in === true) {
      colSets.set('checked_in_at', { sql: 'COALESCE(checked_in_at, NOW())' });
      colSets.set('checked_in_by', { param: String(operator || 'studio').slice(0, 100) });
      colSets.set('checked_out_at', { sql: 'NULL' });
      if (queue_status === undefined) {
        colSets.set('queue_status', { sql: `'admitted'` });
      }
    } else if (checked_in === false) {
      colSets.set('checked_in_at', { sql: 'NULL' });
      colSets.set('checked_in_by', { sql: 'NULL' });
      colSets.set('checked_out_at', { sql: 'NULL' });
      if (queue_status === undefined) {
        colSets.set('queue_status', { sql: `'waiting'` });
      }
    }
    if (checked_out === true) {
      colSets.set('checked_in_at', { sql: 'COALESCE(checked_in_at, NOW())' });
      colSets.set('checked_out_at', { sql: 'NOW()' });
      colSets.set('queue_status', { sql: `'completed'` });
    } else if (checked_out === false) {
      colSets.set('checked_out_at', { sql: 'NULL' });
      if (queue_status === undefined) {
        colSets.set('queue_status', { sql: `CASE WHEN checked_in_at IS NOT NULL THEN 'admitted' ELSE 'waiting' END` });
      }
    }
    if (colSets.size === 0) return res.status(400).json({ success: false, error: 'Nothing to update.' });

    // Read the old status/queue_status first for capacity checks, transition notifications, and service-order unlock.
    const prior = (status !== undefined || queue_status !== undefined || checked_out === true)
      ? await pool.query('SELECT id, page_id, status, queue_status, party_size, form_data, created_at FROM submissions WHERE id = $1', [id])
      : null;

    if ((checked_out === true || queue_status === 'completed') && prior?.rows[0]) {
      const priorFd = typeof prior.rows[0].form_data === 'string'
        ? (() => { try { return JSON.parse(prior.rows[0].form_data); } catch { return {}; } })()
        : (prior.rows[0].form_data || {});
      const priorQs = await getQueueSettings(String(prior.rows[0].page_id));
      const priorDoorMode = priorQs?.rules?.door?.doorFlowMode;
      const isSvcComplete =
        priorDoorMode === 'service_dropoff' ||
        priorDoorMode === 'service_line' ||
        (Array.isArray(priorFd?.[ENGRAVING_KEY]) && priorFd[ENGRAVING_KEY].length > 0);
      if (isSvcComplete) {
        colSets.set('email_key', { sql: 'NULL' });
        colSets.set('phone_key', { sql: 'NULL' });
        colSets.set('client_key', { sql: 'NULL' });
      }
    }

    if (status !== undefined && HAS_PLACE.includes(status) && force !== true && prior?.rows[0]) {
      const row = prior.rows[0];
      if (!scope || scope.includes(String(row.page_id))) {
        const capCheck = await checkApprovalCapacity(String(row.page_id), [row], true);
        if (!capCheck.ok) {
          return res.status(409).json({ success: false, code: 'capacity_exceeded', canForce: true, error: capCheck.error });
        }
      }
    }

    const params: any[] = [id];
    const setClauses: string[] = [];
    for (const [col, spec] of colSets.entries()) {
      if ('sql' in spec) {
        setClauses.push(`${col} = ${spec.sql}`);
      } else {
        params.push(spec.param);
        const ph = `$${params.length}`;
        setClauses.push(`${col} = ${spec.wrap ? spec.wrap(ph) : ph}`);
      }
    }
    let where = 'id = $1';
    if (scope) {
      params.push(scope);
      where += ` AND page_id = ANY($${params.length})`;
    }
    const result = await pool.query(`UPDATE submissions SET ${setClauses.join(', ')} WHERE ${where} RETURNING *`, params);
    if (!result.rows[0]) return res.status(404).json({ success: false, error: 'Submission not found.' });
    touchAvailability(String(result.rows[0].page_id));

    if (prior?.rows[0]?.status === 'waitlisted' && status !== undefined && HAS_PLACE.includes(status)) {
      void notifyGuest(result.rows[0], 'promoted');
    } else if (prior?.rows[0]?.status === 'pending' && status !== undefined && HAS_PLACE.includes(status)) {
      void notifyApprovedWhatsApp(result.rows[0], publicBaseUrl(req));
    } else if (status === 'declined' && prior?.rows[0]?.status !== 'declined') {
      const qs = await getQueueSettings(String(result.rows[0].page_id));
      if (qs.rules?.approval?.sendDeclinedEmail) {
        void notifyGuest(result.rows[0], 'declined');
      }
      if (HAS_PLACE.includes(String(prior?.rows[0]?.status))) {
        void maybeAutoPromoteWaitlist(String(result.rows[0].page_id), true);
      }
    }
    if (queue_status === 'ready_pickup' && (prior?.rows[0]?.queue_status !== 'ready_pickup' || force_notify === true)) {
      void notifyPickupReady(result.rows[0], publicBaseUrl(req));
    }

    const callerClaims = getClaims(res);
    const preferredStationId = callerClaims?.role === 'gate' ? String(callerClaims.sub || '') : null;
    const promoted = (queue_status !== undefined || checked_in !== undefined || checked_out !== undefined)
      ? await autoPromoteServiceEngraving(String(result.rows[0].page_id), true, preferredStationId)
      : [];
    const promotedSelf = promoted.find(p => String(p.id) === String(result.rows[0].id));
    return res.json({
      success: true,
      data: normalizeRow(promotedSelf || result.rows[0]),
      promoted: promoted.map(normalizeRow)
    });
  }

  refreshMemory();
  const idx = inMemorySubmissions.findIndex(s => s.id === id && inScope(scope, s.page_id));
  if (idx < 0) return res.status(404).json({ success: false, error: 'Submission not found.' });
  const next = { ...inMemorySubmissions[idx] };
  const prevStatus = String(next.status);
  const prevQueueStatus = String(next.queue_status || 'waiting');
  if (status !== undefined && HAS_PLACE.includes(status) && force !== true) {
    const capCheck = await checkApprovalCapacity(String(next.page_id), [next], false);
    if (!capCheck.ok) {
      return res.status(409).json({ success: false, code: 'capacity_exceeded', canForce: true, error: capCheck.error });
    }
  }
  const wasWaiting = prevStatus === 'waitlisted';
  const wasPending = prevStatus === 'pending';
  if (status !== undefined) next.status = status;
  if (wasWaiting && status !== undefined && HAS_PLACE.includes(status)) void notifyGuest(next, 'promoted');
  else if (wasPending && status !== undefined && HAS_PLACE.includes(status)) void notifyApprovedWhatsApp(next, publicBaseUrl(req));
  if (queue_status !== undefined) {
    next.queue_status = queue_status;
    if (queue_status === 'ready_pickup' || queue_status === 'engraving' || queue_status === 'admitted') {
      next.checked_in_at = next.checked_in_at || new Date().toISOString();
      next.checked_in_by = next.checked_in_by || String(operator || 'studio').slice(0, 100);
      next.checked_out_at = null;
    } else if (queue_status === 'completed') {
      next.checked_in_at = next.checked_in_at || new Date().toISOString();
      next.checked_out_at = new Date().toISOString();
    } else if (queue_status === 'waiting' || queue_status === 'called') {
      next.checked_out_at = null;
    }
  }
  if (checked_in === true) {
    next.checked_in_at = next.checked_in_at || new Date().toISOString();
    next.checked_in_by = String(operator || 'studio').slice(0, 100);
    next.checked_out_at = null;
    if (queue_status === undefined) next.queue_status = 'admitted';
  } else if (checked_in === false) {
    next.checked_in_at = null;
    next.checked_in_by = null;
    next.checked_out_at = null;
    if (queue_status === undefined) next.queue_status = 'waiting';
  }
  if (checked_out === true) {
    next.checked_in_at = next.checked_in_at || new Date().toISOString();
    next.checked_out_at = new Date().toISOString();
    next.queue_status = 'completed';
  } else if (checked_out === false) {
    next.checked_out_at = null;
    if (queue_status === undefined) next.queue_status = next.checked_in_at ? 'admitted' : 'waiting';
  }
  if (checked_out === true || queue_status === 'completed') {
    const nextFd = typeof next.form_data === 'string'
      ? (() => { try { return JSON.parse(next.form_data); } catch { return {}; } })()
      : (next.form_data || {});
    const nextQs = await getQueueSettings(String(next.page_id));
    const nextDoorMode = nextQs?.rules?.door?.doorFlowMode;
    const isSvcCompleteMem =
      nextDoorMode === 'service_dropoff' ||
      nextDoorMode === 'service_line' ||
      (Array.isArray(nextFd?.[ENGRAVING_KEY]) && nextFd[ENGRAVING_KEY].length > 0);
    if (isSvcCompleteMem) {
      next.email_key = null;
      next.phone_key = null;
      next.client_key = null;
    }
  }
  inMemorySubmissions[idx] = next;
  persistMemory();
  if (status === 'declined' && prevStatus !== 'declined') {
    const qs = await getQueueSettings(String(next.page_id));
    if (qs.rules?.approval?.sendDeclinedEmail) {
      void notifyGuest(next, 'declined');
    }
    if (HAS_PLACE.includes(prevStatus)) {
      void maybeAutoPromoteWaitlist(String(next.page_id), false);
    }
  }
  if (queue_status === 'ready_pickup' && (prevQueueStatus !== 'ready_pickup' || force_notify === true)) {
    void notifyPickupReady(next, publicBaseUrl(req));
  }
  const callerClaimsMem = getClaims(res);
  const preferredStationIdMem = callerClaimsMem?.role === 'gate' ? String(callerClaimsMem.sub || '') : null;
  const promoted = (queue_status !== undefined || checked_in !== undefined || checked_out !== undefined)
    ? await autoPromoteServiceEngraving(String(next.page_id), false, preferredStationIdMem)
    : [];
  const latestSelf = inMemorySubmissions[idx] || next;
  return res.json({
    success: true,
    data: normalizeRow(latestSelf),
    promoted: promoted.map(normalizeRow)
  });
}));

// DELETE /api/submissions/:id - Remove submission
submissionsRouter.delete('/:id', requireAuth, route('remove this guest', async (req, res) => {
  const { id } = req.params;
  const store = await storeFor(res);
  if (!store) return;
  const scope = await scopedPageIds(req, res, store === 'db', true);

  if (store === 'db') {
    const result = scope
      ? await pool.query('DELETE FROM submissions WHERE id = $1 AND page_id = ANY($2) RETURNING page_id, status', [id, scope])
      : await pool.query('DELETE FROM submissions WHERE id = $1 RETURNING page_id, status', [id]);
    if (!result.rowCount) return res.status(404).json({ success: false, error: 'Submission not found.' });
    const pid = String(result.rows[0].page_id);
    touchAvailability(pid);
    await pool.query('DELETE FROM submission_tickets WHERE submission_id = $1', [id]);
    if (HAS_PLACE.includes(String(result.rows[0].status))) {
      void maybeAutoPromoteWaitlist(pid, true);
    }
    return res.json({ success: true, message: 'Submission removed successfully' });
  }

  refreshMemory();
  const target = inMemorySubmissions.find(s => s.id === id && inScope(scope, s.page_id));
  if (!target) return res.status(404).json({ success: false, error: 'Submission not found.' });
  inMemorySubmissions = inMemorySubmissions.filter(s => !(s.id === id && inScope(scope, s.page_id)));
  persistMemory();
  if (HAS_PLACE.includes(String(target.status))) {
    void maybeAutoPromoteWaitlist(String(target.page_id), false);
  }
  return res.json({ success: true, message: 'Submission removed successfully' });
}));
