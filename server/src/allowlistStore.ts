import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { pool } from './db.js';
import {
  type AllowlistEntry,
  type AllowlistMatchMode,
  normalizeWhatsAppNumber,
  normalizeInviteEmail,
  normalizeInviteName,
  normalizeExtraFieldValue,
  matchAllowlistEntry
} from './queueHelpers.js';
import {
  computeAllowlistDiff,
  type AllowlistSyncOptions,
  type AllowlistSyncPreview
} from './allowlistDiff.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const ALLOWLIST_FILE = path.join(DATA_DIR, 'allowlist.json');
const ALLOWLIST_REVISIONS_FILE = path.join(DATA_DIR, 'allowlist_revisions.json');
const MAX_REVISIONS_PER_CAMPAIGN = 15;

let tableEnsured = false;
let memAllowlist: AllowlistEntry[] = [];
let memLoaded = false;

export interface AllowlistRevisionSummary {
  addedCount: number;
  updatedCount: number;
  removedCount: number;
  unchangedCount: number;
  addedColumns: string[];
  removedColumns: string[];
  mode?: 'sync' | 'merge' | 'import' | 'rollback';
  rolledBackToVersion?: number;
}

export interface AllowlistRevisionMeta {
  id: string;
  page_id: string;
  version_number: number;
  action: 'import' | 'update' | 'rollback' | 'snapshot';
  file_name: string;
  created_by: string;
  row_count: number;
  summary: AllowlistRevisionSummary;
  created_at: string;
}

interface StoredAllowlistRevision extends AllowlistRevisionMeta {
  snapshot: AllowlistEntry[];
}

let memRevisions: StoredAllowlistRevision[] = [];
let memRevisionsLoaded = false;

function refreshMemRevisions() {
  try {
    if (fs.existsSync(ALLOWLIST_REVISIONS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ALLOWLIST_REVISIONS_FILE, 'utf-8'));
      if (Array.isArray(parsed)) memRevisions = parsed;
    } else if (!memRevisionsLoaded) {
      memRevisions = [];
    }
    memRevisionsLoaded = true;
  } catch {
    if (!memRevisionsLoaded) memRevisions = [];
    memRevisionsLoaded = true;
  }
}

function persistMemRevisions() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(ALLOWLIST_REVISIONS_FILE, JSON.stringify(memRevisions, null, 2), 'utf-8');
  } catch (err) {
    console.error('[ALLOWLIST] Failed to persist local allowlist_revisions.json:', err);
  }
}

function refreshMem() {
  try {
    if (fs.existsSync(ALLOWLIST_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ALLOWLIST_FILE, 'utf-8'));
      if (Array.isArray(parsed)) memAllowlist = parsed;
    } else if (!memLoaded) {
      memAllowlist = [];
    }
    memLoaded = true;
  } catch {
    if (!memLoaded) memAllowlist = [];
    memLoaded = true;
  }
}

function persistMem() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(ALLOWLIST_FILE, JSON.stringify(memAllowlist, null, 2), 'utf-8');
  } catch (err) {
    console.error('[ALLOWLIST] Failed to persist local allowlist.json:', err);
  }
}

export async function ensureAllowlistTable(): Promise<void> {
  if (tableEnsured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS campaign_allowlist (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL,
      full_name TEXT DEFAULT '',
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      phone_key TEXT DEFAULT '',
      email_key TEXT DEFAULT '',
      name_key TEXT DEFAULT '',
      note TEXT DEFAULT '',
      extra_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
      claimed_at TIMESTAMPTZ,
      submission_id TEXT,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
    ALTER TABLE campaign_allowlist ADD COLUMN IF NOT EXISTS extra_fields JSONB NOT NULL DEFAULT '{}'::jsonb;
    CREATE INDEX IF NOT EXISTS idx_campaign_allowlist_page ON campaign_allowlist (page_id);
    CREATE INDEX IF NOT EXISTS idx_campaign_allowlist_phone ON campaign_allowlist (page_id, phone_key);
    CREATE INDEX IF NOT EXISTS idx_campaign_allowlist_email ON campaign_allowlist (page_id, email_key);

    CREATE TABLE IF NOT EXISTS campaign_allowlist_revisions (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL,
      version_number INT NOT NULL,
      action VARCHAR(24) NOT NULL DEFAULT 'import',
      file_name TEXT NOT NULL DEFAULT '',
      created_by TEXT NOT NULL DEFAULT '',
      row_count INT NOT NULL DEFAULT 0,
      summary JSONB NOT NULL DEFAULT '{}'::jsonb,
      snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_campaign_allowlist_rev_page ON campaign_allowlist_revisions (page_id, version_number DESC);
  `);
  tableEnsured = true;
}

export interface AllowlistInputRow {
  full_name?: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  note?: string;
  extra_fields?: Record<string, unknown>;
}

function sanitizeExtraFields(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 40) break;
    const key = String(k || '').trim().slice(0, 80);
    if (!key) continue;
    const val = String(v ?? '').trim().slice(0, 300);
    if (!val) continue;
    clean[key] = val;
    count++;
  }
  return clean;
}

function sanitizeInput(pageId: string, raw: AllowlistInputRow): AllowlistEntry | null {
  const fullName = String(raw.full_name ?? raw.fullName ?? raw.name ?? '').trim().slice(0, 200);
  const email = String(raw.email ?? '').trim().slice(0, 254);
  const phone = String(raw.phone ?? raw.whatsapp ?? '').trim().slice(0, 60);
  const note = String(raw.note ?? '').trim().slice(0, 240);
  const extraFields = sanitizeExtraFields(raw.extra_fields);

  const phoneKey = normalizeWhatsAppNumber(phone);
  const emailKey = normalizeInviteEmail(email);
  const nameKey = normalizeInviteName(fullName);
  const hasExtra = Object.keys(extraFields).length > 0;

  // Skip completely empty rows
  if (!phoneKey && !emailKey && !nameKey && !hasExtra) return null;

  return {
    id: `inv-${Date.now()}-${crypto.randomBytes(5).toString('hex')}`,
    page_id: pageId,
    full_name: fullName,
    email,
    phone,
    phone_key: phoneKey,
    email_key: emailKey,
    name_key: nameKey,
    note,
    extra_fields: extraFields,
    claimed_at: null,
    submission_id: null,
    created_at: new Date().toISOString()
  };
}

function dedupeKey(entry: AllowlistEntry): string {
  // Always prioritize an explicit ID-like custom column (e.g. Employee ID "707-011-1193")
  // so two distinct employees sharing a family/store phone number never collapse into one row.
  const extras = entry.extra_fields || {};
  const idKey = Object.keys(extras).find(k => /^(id|employee[\s_-]*id|nip|nik|member[\s_-]*id|code|badge[\s_-]*id)$/i.test(k.trim()));
  if (idKey && extras[idKey]) return `x:${idKey.toLowerCase()}:${normalizeExtraFieldValue(extras[idKey])}`;
  if (entry.phone_key) return `p:${entry.phone_key}`;
  if (entry.email_key) return `e:${entry.email_key}`;
  if (entry.name_key) return `n:${entry.name_key}`;
  const firstExtra = Object.entries(extras)[0];
  if (firstExtra) return `x:${firstExtra[0].toLowerCase()}:${normalizeExtraFieldValue(firstExtra[1])}`;
  return `id:${entry.id}`;
}

function parseStoredExtraFields(raw: unknown): Record<string, string> {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return sanitizeExtraFields(parsed);
    } catch {
      return {};
    }
  }
  return sanitizeExtraFields(raw);
}

export async function listAllowlist(pageId: string, useDb: boolean): Promise<AllowlistEntry[]> {
  if (useDb) {
    await ensureAllowlistTable();
    const res = await pool.query(
      `SELECT * FROM campaign_allowlist WHERE page_id = $1 ORDER BY created_at DESC`,
      [pageId]
    );
    return res.rows.map((r: any) => ({
      id: String(r.id),
      page_id: String(r.page_id),
      full_name: String(r.full_name || ''),
      email: String(r.email || ''),
      phone: String(r.phone || ''),
      phone_key: String(r.phone_key || ''),
      email_key: String(r.email_key || ''),
      name_key: String(r.name_key || ''),
      note: String(r.note || ''),
      extra_fields: parseStoredExtraFields(r.extra_fields),
      claimed_at: r.claimed_at ? new Date(r.claimed_at).toISOString() : null,
      submission_id: r.submission_id ? String(r.submission_id) : null,
      created_at: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
    }));
  }

  refreshMem();
  return memAllowlist
    .filter(e => e.page_id === pageId)
    .map(e => ({ ...e, extra_fields: parseStoredExtraFields(e.extra_fields) }))
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
}

export async function importAllowlist(
  pageId: string,
  rows: AllowlistInputRow[],
  mode: 'append' | 'replace',
  useDb: boolean
): Promise<{ imported: number; skipped: number; total: number; entries: AllowlistEntry[] }> {
  const existing = mode === 'replace' ? [] : await listAllowlist(pageId, useDb);
  const seen = new Set(existing.map(dedupeKey));
  const toInsert: AllowlistEntry[] = [];
  let skipped = 0;

  for (const r of rows) {
    const entry = sanitizeInput(pageId, r);
    if (!entry) {
      skipped++;
      continue;
    }
    const key = dedupeKey(entry);
    if (seen.has(key)) {
      skipped++;
      continue;
    }
    seen.add(key);
    toInsert.push(entry);
  }

  if (useDb) {
    await ensureAllowlistTable();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      if (mode === 'replace') {
        await client.query(`DELETE FROM campaign_allowlist WHERE page_id = $1`, [pageId]);
      }
      for (const e of toInsert) {
        await client.query(
          `INSERT INTO campaign_allowlist
             (id, page_id, full_name, email, phone, phone_key, email_key, name_key, note, extra_fields, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11)`,
          [
            e.id,
            e.page_id,
            e.full_name,
            e.email,
            e.phone,
            e.phone_key,
            e.email_key,
            e.name_key,
            e.note || '',
            JSON.stringify(e.extra_fields || {}),
            e.created_at
          ]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    const entries = await listAllowlist(pageId, true);
    return { imported: toInsert.length, skipped, total: entries.length, entries };
  }

  refreshMem();
  if (mode === 'replace') {
    memAllowlist = memAllowlist.filter(e => e.page_id !== pageId);
  }
  memAllowlist.unshift(...toInsert);
  persistMem();
  const entries = await listAllowlist(pageId, false);
  return { imported: toInsert.length, skipped, total: entries.length, entries };
}

export async function deleteAllowlistEntries(pageId: string, ids: string[], useDb: boolean): Promise<number> {
  if (!ids.length) return 0;
  if (useDb) {
    await ensureAllowlistTable();
    const res = await pool.query(
      `DELETE FROM campaign_allowlist WHERE page_id = $1 AND id = ANY($2)`,
      [pageId, ids]
    );
    return res.rowCount || 0;
  }

  refreshMem();
  const idSet = new Set(ids);
  const before = memAllowlist.length;
  memAllowlist = memAllowlist.filter(e => !(e.page_id === pageId && idSet.has(e.id)));
  persistMem();
  return before - memAllowlist.length;
}

export async function findMatchingAllowlistEntry(
  pageId: string,
  query: { value?: string; phone?: string; email?: string; fullName?: string },
  matchBy: AllowlistMatchMode,
  useDb: boolean,
  customColumn?: string
): Promise<AllowlistEntry | null> {
  const entries = await listAllowlist(pageId, useDb);
  return matchAllowlistEntry(entries, query, matchBy, customColumn);
}

export async function findAllowlistEntryById(
  pageId: string,
  entryId: string,
  useDb: boolean
): Promise<AllowlistEntry | null> {
  if (!entryId) return null;
  const entries = await listAllowlist(pageId, useDb);
  return entries.find(e => e.id === entryId) || null;
}

export async function markAllowlistClaimed(
  pageId: string,
  entryId: string,
  submissionId: string,
  useDb: boolean
): Promise<void> {
  if (!entryId) return;
  const nowIso = new Date().toISOString();
  if (useDb) {
    await ensureAllowlistTable();
    await pool.query(
      `UPDATE campaign_allowlist
          SET claimed_at = COALESCE(claimed_at, $3),
              submission_id = COALESCE(submission_id, $4)
        WHERE page_id = $1 AND id = $2`,
      [pageId, entryId, nowIso, submissionId]
    );
    return;
  }

  refreshMem();
  const idx = memAllowlist.findIndex(e => e.page_id === pageId && e.id === entryId);
  if (idx >= 0) {
    memAllowlist[idx] = {
      ...memAllowlist[idx],
      claimed_at: memAllowlist[idx].claimed_at || nowIso,
      submission_id: memAllowlist[idx].submission_id || submissionId
    };
    persistMem();
  }
}

function sanitizeIncomingRows(pageId: string, rows: AllowlistInputRow[]): AllowlistEntry[] {
  const seen = new Set<string>();
  const clean: AllowlistEntry[] = [];
  for (const r of rows) {
    const entry = sanitizeInput(pageId, r);
    if (!entry) continue;
    const key = dedupeKey(entry);
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push(entry);
  }
  return clean;
}

function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === 'string') {
    try { return JSON.parse(raw) as T; } catch { return fallback; }
  }
  return raw as T;
}

export async function listAllowlistRevisions(
  pageId: string,
  useDb: boolean
): Promise<AllowlistRevisionMeta[]> {
  if (useDb) {
    await ensureAllowlistTable();
    const res = await pool.query(
      `SELECT id, page_id, version_number, action, file_name, created_by, row_count, summary, created_at
         FROM campaign_allowlist_revisions
        WHERE page_id = $1
        ORDER BY version_number DESC
        LIMIT $2`,
      [pageId, MAX_REVISIONS_PER_CAMPAIGN]
    );
    return res.rows.map((r: any) => ({
      id: String(r.id),
      page_id: String(r.page_id),
      version_number: Number(r.version_number) || 1,
      action: (r.action || 'import') as AllowlistRevisionMeta['action'],
      file_name: String(r.file_name || ''),
      created_by: String(r.created_by || ''),
      row_count: Number(r.row_count) || 0,
      summary: parseJsonSafe<AllowlistRevisionSummary>(r.summary, {
        addedCount: 0,
        updatedCount: 0,
        removedCount: 0,
        unchangedCount: 0,
        addedColumns: [],
        removedColumns: []
      }),
      created_at: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
    }));
  }

  refreshMemRevisions();
  return memRevisions
    .filter(r => r.page_id === pageId)
    .sort((a, b) => b.version_number - a.version_number)
    .slice(0, MAX_REVISIONS_PER_CAMPAIGN)
    .map(({ snapshot: _snap, ...meta }) => meta);
}

async function saveAllowlistRevision(
  pageId: string,
  params: {
    action: AllowlistRevisionMeta['action'];
    fileName: string;
    createdBy: string;
    summary: AllowlistRevisionSummary;
    snapshot: AllowlistEntry[];
  },
  useDb: boolean
): Promise<AllowlistRevisionMeta> {
  const existingRevs = await listAllowlistRevisions(pageId, useDb);
  const nextVersion = existingRevs.length > 0 ? Math.max(...existingRevs.map(r => r.version_number)) + 1 : 1;
  const rev: StoredAllowlistRevision = {
    id: `arev-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    page_id: pageId,
    version_number: nextVersion,
    action: params.action,
    file_name: String(params.fileName || '').slice(0, 180),
    created_by: String(params.createdBy || '').slice(0, 160),
    row_count: params.snapshot.length,
    summary: params.summary,
    snapshot: params.snapshot,
    created_at: new Date().toISOString()
  };

  if (useDb) {
    await ensureAllowlistTable();
    await pool.query(
      `INSERT INTO campaign_allowlist_revisions
         (id, page_id, version_number, action, file_name, created_by, row_count, summary, snapshot, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10)`,
      [
        rev.id,
        rev.page_id,
        rev.version_number,
        rev.action,
        rev.file_name,
        rev.created_by,
        rev.row_count,
        JSON.stringify(rev.summary),
        JSON.stringify(rev.snapshot),
        rev.created_at
      ]
    );
    // Prune older revisions beyond MAX_REVISIONS_PER_CAMPAIGN
    await pool.query(
      `DELETE FROM campaign_allowlist_revisions
        WHERE page_id = $1
          AND id NOT IN (
            SELECT id FROM campaign_allowlist_revisions
             WHERE page_id = $1
             ORDER BY version_number DESC
             LIMIT $2
          )`,
      [pageId, MAX_REVISIONS_PER_CAMPAIGN]
    );
    const { snapshot: _s, ...meta } = rev;
    return meta;
  }

  refreshMemRevisions();
  memRevisions.push(rev);
  const forPage = memRevisions
    .filter(r => r.page_id === pageId)
    .sort((a, b) => b.version_number - a.version_number);
  const keepIds = new Set(forPage.slice(0, MAX_REVISIONS_PER_CAMPAIGN).map(r => r.id));
  memRevisions = memRevisions.filter(r => r.page_id !== pageId || keepIds.has(r.id));
  persistMemRevisions();
  const { snapshot: _s, ...meta } = rev;
  return meta;
}

async function replaceAllEntries(pageId: string, entries: AllowlistEntry[], useDb: boolean): Promise<AllowlistEntry[]> {
  if (useDb) {
    await ensureAllowlistTable();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`DELETE FROM campaign_allowlist WHERE page_id = $1`, [pageId]);
      for (const e of entries) {
        await client.query(
          `INSERT INTO campaign_allowlist
             (id, page_id, full_name, email, phone, phone_key, email_key, name_key, note, extra_fields, claimed_at, submission_id, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $13)`,
          [
            e.id,
            pageId,
            e.full_name,
            e.email,
            e.phone,
            e.phone_key,
            e.email_key,
            e.name_key,
            e.note || '',
            JSON.stringify(e.extra_fields || {}),
            e.claimed_at || null,
            e.submission_id || null,
            e.created_at || new Date().toISOString()
          ]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    return listAllowlist(pageId, true);
  }

  refreshMem();
  memAllowlist = [
    ...entries.map(e => ({ ...e, page_id: pageId })),
    ...memAllowlist.filter(e => e.page_id !== pageId)
  ];
  persistMem();
  return listAllowlist(pageId, false);
}

export async function previewAllowlistSync(
  pageId: string,
  rows: AllowlistInputRow[],
  options: AllowlistSyncOptions,
  useDb: boolean
): Promise<AllowlistSyncPreview> {
  const existing = await listAllowlist(pageId, useDb);
  const incoming = sanitizeIncomingRows(pageId, rows);
  const { preview } = computeAllowlistDiff(existing, incoming, options);
  return preview;
}

export async function applyAllowlistSync(
  pageId: string,
  rows: AllowlistInputRow[],
  options: AllowlistSyncOptions,
  meta: { fileName?: string; createdBy?: string },
  useDb: boolean
): Promise<{
  preview: AllowlistSyncPreview;
  entries: AllowlistEntry[];
  revisions: AllowlistRevisionMeta[];
}> {
  const existing = await listAllowlist(pageId, useDb);
  const existingRevs = await listAllowlistRevisions(pageId, useDb);

  // If the campaign already had guests before version history existed, capture v1 baseline so rollback is always possible
  if (existing.length > 0 && existingRevs.length === 0) {
    await saveAllowlistRevision(
      pageId,
      {
        action: 'snapshot',
        fileName: 'Previous Database (Baseline)',
        createdBy: meta.createdBy || 'system',
        summary: {
          addedCount: existing.length,
          updatedCount: 0,
          removedCount: 0,
          unchangedCount: 0,
          addedColumns: [],
          removedColumns: [],
          mode: 'import'
        },
        snapshot: existing
      },
      useDb
    );
  }

  const incoming = sanitizeIncomingRows(pageId, rows);
  const { preview, finalEntries } = computeAllowlistDiff(existing, incoming, options);
  const savedEntries = await replaceAllEntries(pageId, finalEntries, useDb);

  await saveAllowlistRevision(
    pageId,
    {
      action: existing.length > 0 ? 'update' : 'import',
      fileName: meta.fileName || 'Uploaded Spreadsheet',
      createdBy: meta.createdBy || '',
      summary: {
        addedCount: preview.addedCount,
        updatedCount: preview.updatedCount,
        removedCount: preview.removedCount,
        unchangedCount: preview.unchangedCount,
        addedColumns: preview.addedColumns,
        removedColumns: preview.removedColumns,
        mode: options.mode === 'merge' ? 'merge' : 'sync'
      },
      snapshot: savedEntries
    },
    useDb
  );

  const revisions = await listAllowlistRevisions(pageId, useDb);
  return { preview, entries: savedEntries, revisions };
}

export async function rollbackAllowlistRevision(
  pageId: string,
  revisionId: string,
  createdBy: string,
  useDb: boolean
): Promise<{
  restoredVersion: number;
  entries: AllowlistEntry[];
  revisions: AllowlistRevisionMeta[];
} | null> {
  let target: StoredAllowlistRevision | null = null;

  if (useDb) {
    await ensureAllowlistTable();
    const res = await pool.query(
      `SELECT * FROM campaign_allowlist_revisions WHERE page_id = $1 AND id = $2 LIMIT 1`,
      [pageId, revisionId]
    );
    const r = res.rows[0];
    if (r) {
      target = {
        id: String(r.id),
        page_id: String(r.page_id),
        version_number: Number(r.version_number) || 1,
        action: (r.action || 'import') as AllowlistRevisionMeta['action'],
        file_name: String(r.file_name || ''),
        created_by: String(r.created_by || ''),
        row_count: Number(r.row_count) || 0,
        summary: parseJsonSafe<AllowlistRevisionSummary>(r.summary, {
          addedCount: 0,
          updatedCount: 0,
          removedCount: 0,
          unchangedCount: 0,
          addedColumns: [],
          removedColumns: []
        }),
        snapshot: parseJsonSafe<AllowlistEntry[]>(r.snapshot, []),
        created_at: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
      };
    }
  } else {
    refreshMemRevisions();
    target = memRevisions.find(r => r.page_id === pageId && r.id === revisionId) || null;
  }

  if (!target) return null;

  // Preserve any newly claimed QR passes from the current live list when restoring
  const current = await listAllowlist(pageId, useDb);
  const currentClaimById = new Map<string, { claimed_at: string; submission_id: string | null }>();
  const currentClaimByPhone = new Map<string, { claimed_at: string; submission_id: string | null }>();
  const currentClaimByEmail = new Map<string, { claimed_at: string; submission_id: string | null }>();
  for (const e of current) {
    if (!e.claimed_at) continue;
    const claim = { claimed_at: e.claimed_at, submission_id: e.submission_id || null };
    currentClaimById.set(e.id, claim);
    if (e.phone_key) currentClaimByPhone.set(e.phone_key, claim);
    if (e.email_key) currentClaimByEmail.set(e.email_key, claim);
  }

  const restoredEntries: AllowlistEntry[] = (target.snapshot || []).map(row => {
    const liveClaim =
      currentClaimById.get(row.id) ||
      (row.phone_key ? currentClaimByPhone.get(row.phone_key) : undefined) ||
      (row.email_key ? currentClaimByEmail.get(row.email_key) : undefined);
    return {
      ...row,
      page_id: pageId,
      extra_fields: parseStoredExtraFields(row.extra_fields),
      claimed_at: row.claimed_at || liveClaim?.claimed_at || null,
      submission_id: row.submission_id || liveClaim?.submission_id || null
    };
  });

  const { preview } = computeAllowlistDiff(current, restoredEntries, {
    mode: 'sync',
    keepClaimedOnRemove: false
  });
  const savedEntries = await replaceAllEntries(pageId, restoredEntries, useDb);

  await saveAllowlistRevision(
    pageId,
    {
      action: 'rollback',
      fileName: target.file_name || `Version ${target.version_number}`,
      createdBy,
      summary: {
        addedCount: preview.addedCount,
        updatedCount: preview.updatedCount,
        removedCount: preview.removedCount,
        unchangedCount: preview.unchangedCount,
        addedColumns: preview.addedColumns,
        removedColumns: preview.removedColumns,
        mode: 'rollback',
        rolledBackToVersion: target.version_number
      },
      snapshot: savedEntries
    },
    useDb
  );

  const revisions = await listAllowlistRevisions(pageId, useDb);
  return {
    restoredVersion: target.version_number,
    entries: savedEntries,
    revisions
  };
}

export { signVerificationToken, verifyVerificationToken } from './allowlistToken.js';
export type { AllowlistSyncOptions, AllowlistSyncPreview } from './allowlistDiff.js';
