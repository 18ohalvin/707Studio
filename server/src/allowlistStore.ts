import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { pool } from './db.js';
import {
  type AllowlistEntry,
  normalizeWhatsAppNumber,
  normalizeInviteEmail,
  normalizeInviteName,
  matchAllowlistEntry
} from './queueHelpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const ALLOWLIST_FILE = path.join(DATA_DIR, 'allowlist.json');

let tableEnsured = false;
let memAllowlist: AllowlistEntry[] = [];
let memLoaded = false;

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
      claimed_at TIMESTAMPTZ,
      submission_id TEXT,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_campaign_allowlist_page ON campaign_allowlist (page_id);
    CREATE INDEX IF NOT EXISTS idx_campaign_allowlist_phone ON campaign_allowlist (page_id, phone_key);
    CREATE INDEX IF NOT EXISTS idx_campaign_allowlist_email ON campaign_allowlist (page_id, email_key);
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
}

function sanitizeInput(pageId: string, raw: AllowlistInputRow): AllowlistEntry | null {
  const fullName = String(raw.full_name ?? raw.fullName ?? raw.name ?? '').trim().slice(0, 200);
  const email = String(raw.email ?? '').trim().slice(0, 254);
  const phone = String(raw.phone ?? raw.whatsapp ?? '').trim().slice(0, 60);
  const note = String(raw.note ?? '').trim().slice(0, 240);

  const phoneKey = normalizeWhatsAppNumber(phone);
  const emailKey = normalizeInviteEmail(email);
  const nameKey = normalizeInviteName(fullName);

  // Skip completely empty rows
  if (!phoneKey && !emailKey && !nameKey) return null;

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
    claimed_at: null,
    submission_id: null,
    created_at: new Date().toISOString()
  };
}

function dedupeKey(entry: AllowlistEntry): string {
  if (entry.phone_key) return `p:${entry.phone_key}`;
  if (entry.email_key) return `e:${entry.email_key}`;
  return `n:${entry.name_key}`;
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
      claimed_at: r.claimed_at ? new Date(r.claimed_at).toISOString() : null,
      submission_id: r.submission_id ? String(r.submission_id) : null,
      created_at: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
    }));
  }

  refreshMem();
  return memAllowlist
    .filter(e => e.page_id === pageId)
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
             (id, page_id, full_name, email, phone, phone_key, email_key, name_key, note, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [e.id, e.page_id, e.full_name, e.email, e.phone, e.phone_key, e.email_key, e.name_key, e.note || '', e.created_at]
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
  matchBy: 'phone' | 'email' | 'name' | 'any',
  useDb: boolean
): Promise<AllowlistEntry | null> {
  const entries = await listAllowlist(pageId, useDb);
  return matchAllowlistEntry(entries, query, matchBy);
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

/* ---------- Stateless Tamper-Proof Verification Token (HMAC-SHA256) ---------- */
function tokenSecret(): string {
  return process.env.JWT_SECRET || process.env.STUDIO_PASSWORD || '707-allowlist-dev-secret';
}

export function signVerificationToken(pageId: string, entryId: string, ttlMs = 2 * 60 * 60 * 1000): string {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(JSON.stringify({ p: pageId, e: entryId, x: exp }), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', tokenSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyVerificationToken(
  token: string,
  expectedPageId: string
): { ok: true; entryId: string } | { ok: false } {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 2) return { ok: false };
    const [payload, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', tokenSecret()).update(payload).digest('base64url');
    if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return { ok: false };
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (!decoded || decoded.p !== expectedPageId || typeof decoded.e !== 'string' || typeof decoded.x !== 'number') {
      return { ok: false };
    }
    if (Date.now() > decoded.x) return { ok: false };
    return { ok: true, entryId: decoded.e };
  } catch {
    return { ok: false };
  }
}
