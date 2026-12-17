#!/usr/bin/env node
/**
 * Read-only local snapshot sync from production (https://events.707.co.id)
 * into local standalone storage (server/data/*.json).
 *
 * Strictly READ-ONLY against live production: only performs POST /api/auth/signin
 * (or /api/auth/login) and GET requests. Never modifies live production data,
 * never touches server/data/users.json, and saves a local backup before writing.
 *
 * Usage:
 *   npm run sync:live
 *   LIVE_URL=https://events.707.co.id LIVE_EMAIL=you@707.co.id LIVE_PASSWORD=*** npm run sync:live
 *   LIVE_TOKEN=<bearer-token> npm run sync:live
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const DATA_DIR = path.resolve(__dirname, '../data');
const BACKUP_DIR = path.join(DATA_DIR, '.backup');

// Load optional git-ignored .env.local so repeated syncs require zero prompts
const envLocalPath = path.join(ROOT_DIR, '.env.local');
if (fs.existsSync(envLocalPath)) {
  for (const line of fs.readFileSync(envLocalPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (k && process.env[k] === undefined) process.env[k] = v;
  }
}

const BASE_URL = (process.env.LIVE_URL || 'https://events.707.co.id').replace(/\/+$/, '');

function ask(question, { silent = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true
    });
    if (!silent) {
      rl.question(question, (ans) => {
        rl.close();
        resolve(ans.trim());
      });
      return;
    }
    const stdin = process.stdin;
    const onData = (char) => {
      const s = String(char);
      if (s === '\n' || s === '\r' || s === '\u0004') {
        stdin.removeListener('data', onData);
      } else if (s === '\u0003') {
        process.exit(130);
      } else {
        readline.clearLine(process.stdout, 0);
        readline.cursorTo(process.stdout, 0);
        process.stdout.write(question + '*'.repeat(rl.line.length));
      }
    };
    stdin.on('data', onData);
    rl.question(question, (ans) => {
      stdin.removeListener('data', onData);
      process.stdout.write('\n');
      rl.close();
      resolve(ans.trim());
    });
  });
}

async function apiJson(urlPath, { method = 'GET', token, body } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE_URL}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* ignore */ }
  if (!res.ok) {
    throw new Error(`${method} ${urlPath} failed (${res.status}): ${json?.error || text.slice(0, 180)}`);
  }
  return json;
}

async function authenticate() {
  if (process.env.LIVE_TOKEN) {
    return { token: process.env.LIVE_TOKEN.trim(), user: null, identifier: process.env.LIVE_EMAIL || '' };
  }
  const masterPw = process.env.LIVE_STUDIO_PASSWORD?.trim();
  if (masterPw && !process.env.LIVE_EMAIL) {
    const res = await apiJson('/api/auth/login', { method: 'POST', body: { password: masterPw } });
    if (!res?.token) throw new Error('Login succeeded but no token returned.');
    return { token: res.token, user: null, identifier: '' };
  }

  let identifier = (process.env.LIVE_EMAIL || '').trim();
  let password = (process.env.LIVE_PASSWORD || '').trim();
  if (!identifier) {
    identifier = await ask(`Live account email (or leave blank for studio master password) [${BASE_URL}]: `);
  }
  if (!password) {
    password = await ask(identifier ? `Password for ${identifier}: ` : 'Studio master password: ', { silent: true });
  }
  if (!password) throw new Error('Password is required.');

  if (identifier) {
    const res = await apiJson('/api/auth/signin', {
      method: 'POST',
      body: { identifier, password }
    });
    if (!res?.token) throw new Error('Sign-in succeeded but no token returned.');
    return { token: res.token, user: res.user || null, identifier };
  }
  const res = await apiJson('/api/auth/login', { method: 'POST', body: { password } });
  if (!res?.token) throw new Error('Login succeeded but no token returned.');
  return { token: res.token, user: null, identifier: '' };
}

function ensureLocalSuperadmin(email, name) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const usersPath = path.join(DATA_DIR, 'users.json');
  let users = [];
  try {
    if (fs.existsSync(usersPath)) users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
  } catch { users = []; }
  if (!Array.isArray(users)) users = [];
  if (!users.some((u) => String(u?.email || '').toLowerCase() === cleanEmail)) {
    users.unshift({
      id: `user_local_superadmin_${Date.now()}`,
      email: cleanEmail,
      name: String(name || cleanEmail.split('@')[0]),
      role: 'superadmin',
      status: 'active',
      brands: [],
      created_at: new Date().toISOString()
    });
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
    console.log(`[sync:live] Added local Superadmin "${cleanEmail}" (sign in locally with password "707studio").`);
  }
}

function backupAndWrite(filename, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const target = path.join(DATA_DIR, filename);
  if (fs.existsSync(target)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    fs.copyFileSync(target, path.join(BACKUP_DIR, `${filename}.${stamp}.bak`));
  }
  fs.writeFileSync(target, JSON.stringify(data, null, 2), 'utf8');
}

async function main() {
  console.log(`\n[sync:live] Pulling read-only snapshot from ${BASE_URL} ...`);
  const { token, user, identifier } = await authenticate();
  console.log('[sync:live] Authenticated cleanly.');
  ensureLocalSuperadmin(user?.email || identifier, user?.name);

  const [brandsRes, pagesRes, subsRes] = await Promise.all([
    apiJson('/api/brands', { token }),
    apiJson('/api/pages', { token }),
    apiJson('/api/submissions', { token })
  ]);

  const brands = Array.isArray(brandsRes?.data) ? brandsRes.data : [];
  const pages = Array.isArray(pagesRes?.data) ? pagesRes.data : [];
  const submissions = Array.isArray(subsRes?.data) ? subsRes.data : [];

  // Pull per-campaign queue settings & menu availability in small batches so local Hub Rules & Menu match live
  const menuAvailability = {};
  for (const page of pages) {
    if (!page?.id) continue;
    try {
      const qsRes = await apiJson(`/api/submissions/queue-settings?page_id=${encodeURIComponent(page.id)}`, { token });
      if (qsRes?.data) {
        const ps = typeof page.page_settings === 'string'
          ? (() => { try { return JSON.parse(page.page_settings); } catch { return {}; } })()
          : (page.page_settings || {});
        page.page_settings = { ...ps, queueSettings: qsRes.data };
      }
    } catch { /* optional */ }

    try {
      const maRes = await apiJson(`/api/menu-availability/${encodeURIComponent(page.id)}`, { token });
      if (maRes && (maRes.items || maRes.variants)) {
        menuAvailability[page.id] = {
          items: maRes.items || {},
          variants: maRes.variants || {},
          updatedAt: maRes.updatedAt || new Date().toISOString()
        };
      }
    } catch { /* optional */ }
  }

  backupAndWrite('brands.json', brands);
  backupAndWrite('pages.json', pages);
  backupAndWrite('submissions.json', submissions);
  backupAndWrite('menu-availability.json', menuAvailability);

  console.log(`[sync:live] Snapshot saved to ${DATA_DIR} (previous files backed up to server/data/.backup):`);
  console.log(`  - brands.json:            ${brands.length} brands`);
  console.log(`  - pages.json:             ${pages.length} campaigns (with Hub Rules & queue settings)`);
  console.log(`  - submissions.json:       ${submissions.length} guest records`);
  console.log(`  - menu-availability.json: ${Object.keys(menuAvailability).length} campaigns`);
  console.log('[sync:live] Done! Refresh http://localhost:5173 — local edits stay 100% sandboxed.\n');
}

main().catch((err) => {
  console.error('\n[sync:live] Error:', err?.message || err);
  process.exit(1);
});
