import crypto from 'crypto';
import { Router, Request, Response, NextFunction } from 'express';
import { pool, getDbStatus } from './db.js';
import { readDataFile, writeDataFile } from './fileStorage.js';
import { hashPassword, verifyPassword, isHashed, withoutPassword } from './password.js';
import { sendOtpEmail } from './mailer.js';
import { publicBaseUrl } from './publicUrl.js';
import { generateOtpCountdownGif } from './otpTimerGif.js';

/**
 * Studio access control.
 *
 * Every route in this app is staff tooling — the studio home and the editor —
 * so the whole API is closed by default and opened per request with a bearer
 * token. Tokens are HMAC-signed rather than stored, so they survive a restart
 * without a session table.
 *
 * Deliberately absent: hardcoded fallback passwords and "offline" tokens the
 * server trusts on sight. Both have bitten this stack before; a token is only
 * valid if this server signed it.
 */

const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Convenience for running the studio locally without setting anything up. It
// applies outside production only — in production a missing password must stop
// the server, not silently fall back to one that is public in this repository.
const DEV_FALLBACK_PASSWORD = '707studio';

const STUDIO_PASSWORD =
  process.env.STUDIO_PASSWORD || (IS_PRODUCTION ? '' : DEV_FALLBACK_PASSWORD);

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

if (IS_PRODUCTION) {
  if (!STUDIO_PASSWORD) {
    console.error(
      '[FATAL] STUDIO_PASSWORD is not set — refusing to start rather than exposing the studio and its submissions publicly.'
    );
    process.exit(1);
  }

  if (STUDIO_PASSWORD.length < 8) {
    console.error('[FATAL] STUDIO_PASSWORD must be at least 8 characters in production.');
    process.exit(1);
  }
} else if (!process.env.STUDIO_PASSWORD) {
  console.warn(
    `[AUTH] STUDIO_PASSWORD not set — using the development password "${DEV_FALLBACK_PASSWORD}". Production will refuse to start without a real one.`
  );
}

// Derived from the password so tokens stay valid across restarts, and are
// invalidated automatically whenever the password is rotated.
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  crypto.createHash('sha256').update(`${STUDIO_PASSWORD}:707studio:session`).digest('hex');

function sign(payload: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
}

/** Constant-time compare that does not leak length through an early return. */
function safeEqual(a: string, b: string): boolean {
  const ah = crypto.createHash('sha256').update(a).digest();
  const bh = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ah, bh);
}

/**
 * Who a token was issued to. Signed into the token itself so routes can scope
 * data to the account (its brands, its own projects) without a session table.
 */
export interface SessionClaims {
  sub: string;
  email: string;
  role: string;
  brands: string[];
  /** Gate-security accounts only: the one campaign (project id) they may scan. */
  project?: string;
}

export const SUPERADMIN_CLAIMS: SessionClaims = {
  sub: 'superadmin_master',
  email: 'admin@707designstudio.internal',
  role: 'superadmin',
  brands: ['all']
};

function encodeClaims(claims: SessionClaims): string {
  return Buffer.from(JSON.stringify(claims)).toString('base64url');
}

function decodeClaims(raw: string): SessionClaims | null {
  try {
    const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.sub !== 'string') return null;
    return {
      sub: parsed.sub,
      email: String(parsed.email || ''),
      role: String(parsed.role || 'editor'),
      brands: Array.isArray(parsed.brands) ? parsed.brands.map(String) : [],
      ...(parsed.project ? { project: String(parsed.project) } : {})
    };
  } catch {
    return null;
  }
}

export function issueToken(claims: SessionClaims): string {
  const issuedAt = Date.now().toString(36);
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${issuedAt}.${nonce}.${encodeClaims(claims)}`;
  return `${payload}.${sign(payload)}`;
}

/**
 * Returns the claims of a valid, unexpired token, or null. Tokens from before
 * claims existed (three parts) are refused: they cannot be scoped to an
 * account, so their holders sign in once more.
 */
export function verifyToken(token: string | undefined | null): SessionClaims | null {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 4) return null;

  const [issuedAt, nonce, rawClaims, signature] = parts;
  if (!safeEqual(signature, sign(`${issuedAt}.${nonce}.${rawClaims}`))) return null;

  const issuedAtMs = parseInt(issuedAt, 36);
  if (Number.isNaN(issuedAtMs)) return null;
  if (Date.now() - issuedAtMs > SESSION_TTL_MS) return null;

  return decodeClaims(rawClaims);
}

export function isSuperAdminClaims(claims: SessionClaims | null | undefined): boolean {
  return claims?.role === 'superadmin';
}

/** Claims set by requireAuth for the current request. */
export function getClaims(res: Response): SessionClaims {
  return res.locals.claims as SessionClaims;
}

function readBearer(req: Request): string | null {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

/** Claims of the caller if it sent a valid token; public routes use this to recognise staff. */
export function optionalClaims(req: Request): SessionClaims | null {
  return verifyToken(readBearer(req));
}

/**
 * Runs before every /api route. Tokens are stateless, so a session issued before an
 * account was suspended, removed, or (for older sessions) while it was still pending
 * would keep working for up to SESSION_TTL_MS. If the account behind the token is not
 * active any more, the token is dropped: protected routes then answer 401 (the studio
 * signs the person out) and public routes treat the request as anonymous.
 */
export async function activeAccountGuard(req: Request, res: Response, next: NextFunction) {
  const claims = optionalClaims(req);
  // The built-in studio superadmin has no users row; gate accounts are handled by gateGuard.
  if (!claims || claims.sub === SUPERADMIN_CLAIMS.sub || claims.role === 'gate') return next();
  try {
    if (!(await accountStillActive(claims.sub))) {
      delete req.headers.authorization;
    }
  } catch {
    return res.status(503).json({ success: false, error: 'Could not verify this account right now. Please try again.' });
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const claims = verifyToken(readBearer(req));
  if (!claims) {
    return res.status(401).json({ error: 'Unauthorized: studio sign-in required' });
  }
  res.locals.claims = claims;
  next();
}

export const authRouter = Router();

authRouter.post('/login', (req: Request, res: Response) => {
  const password = String(req.body?.password ?? '');

  if (!password || !safeEqual(password, STUDIO_PASSWORD)) {
    return res.status(401).json({ success: false, error: 'Incorrect studio password.' });
  }

  res.json({ success: true, token: issueToken(SUPERADMIN_CLAIMS), expiresInMs: SESSION_TTL_MS });
});


// ----------------------------------------------------
// Team sign-in
// ----------------------------------------------------
// Until now the browser downloaded every account — passwords included — and
// compared them itself, and the superadmin passkeys were constants in a public
// repository. Both checks now happen here, and no password ever leaves the
// server.

type Account = Record<string, any>;

/**
 * Every account the identifier could mean, best match first: an email beats an id beats a name.
 * Names are not guaranteed unique (older accounts were never checked), so sign-in tries each
 * candidate's password rather than trusting whichever row the database returned first.
 */
async function findAccounts(identifier: string): Promise<Account[]> {
  const needle = identifier.trim().toLowerCase();
  if (!needle) return [];

  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query(
        `SELECT * FROM users
          WHERE LOWER(email) = $1 OR LOWER(name) = $1 OR LOWER(id) = $1 OR LOWER(COALESCE(device_label, '')) = $1
          ORDER BY (LOWER(email) = $1) DESC, (LOWER(id) = $1) DESC, created_at ASC
          LIMIT 20`,
        [needle]
      );
      return result.rows;
    } catch (err: any) {
      console.warn('[Auth] Could not query users:', err.message);
    }
  }

  const rank = (u: any) =>
    String(u.email || '').toLowerCase() === needle ? 0 : String(u.id || '').toLowerCase() === needle ? 1 : 2;
  return readDataFile<any[]>('users.json', [])
    .filter(
      (u) =>
        String(u.email || '').toLowerCase() === needle ||
        String(u.name || '').toLowerCase() === needle ||
        String(u.id || '').toLowerCase() === needle
    )
    .sort((x, y) => rank(x) - rank(y));
}

/** One account by its exact id. */
async function findAccountById(id: string): Promise<Account | null> {
  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
      return result.rows[0] || null;
    } catch (err: any) {
      console.warn('[Auth] Could not query users:', err.message);
    }
  }
  return readDataFile<any[]>('users.json', []).find((u) => String(u.id) === id) || null;
}

/** Replaces a legacy clear-text password with a hash, once, on a good sign-in. */
async function upgradeStoredPassword(account: Account, plain: string): Promise<void> {
  const hashed = hashPassword(plain);
  if (getDbStatus().isConnected) {
    try {
      await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, account.id]);
      return;
    } catch (err: any) {
      console.warn('[Auth] Could not upgrade stored password:', err.message);
    }
  }
  const stored = readDataFile<any[]>('users.json', []);
  const idx = stored.findIndex((u) => u.id === account.id);
  if (idx >= 0) {
    stored[idx].password = hashed;
    writeDataFile('users.json', stored);
  }
}

function toClientUser(account: Account) {
  const assigned = account.assigned_brands ?? account.assignedBrands ?? ['all'];
  return withoutPassword({
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone || '',
    role: account.role || 'editor',
    assignedBrands: typeof assigned === 'string' ? JSON.parse(assigned) : assigned,
    avatarUrl: account.avatar_url ?? account.avatarUrl ?? '',
    status: account.status || 'active',
    createdAt: account.created_at ?? account.createdAt,
    lastActiveAt: account.last_active_at ?? account.lastActiveAt ?? 'Recently',
    assignedProject: account.assigned_project ?? account.assignedProject ?? '',
    expiresAt: account.expires_at ?? account.expiresAt ?? null,
    stationMode: account.station_mode ?? account.stationMode ?? 'both',
    deviceLabel: account.device_label ?? account.deviceLabel ?? ''
  });
}

/** A gate account stops working at its expiry time, whatever token it still holds. */
export function accountExpired(account: Account): boolean {
  const raw = account.expires_at ?? account.expiresAt;
  if (!raw) return false;
  const at = new Date(raw).getTime();
  return !Number.isNaN(at) && at <= Date.now();
}

/**
 * Whether this account may still act right now — checked on every request of a gate
 * account, because tokens are stateless: suspending an account or reaching its expiry
 * must cut off a tablet that is already signed in. Cached for a few seconds so the
 * scanner's polling is not a database read each time.
 */
const activeCache = new Map<string, { ok: boolean; at: number }>();
/** Called when an account is suspended, removed or its expiry changes, so the change bites at once. */
export function forgetAccountCache(id: string) {
  activeCache.delete(id);
}
export async function accountStillActive(id: string): Promise<boolean> {
  const hit = activeCache.get(id);
  if (hit && Date.now() - hit.at < 10_000) return hit.ok;
  const account = await findAccountById(id);
  // Only an approved account may act: a pending applicant, a suspended or a removed
  // account is cut off even while its (stateless) token is still valid.
  const ok = Boolean(account) && String(account!.status || 'active') === 'active' && !accountExpired(account!);
  activeCache.set(id, { ok, at: Date.now() });
  return ok;
}

const SUPERADMIN_USER = {
  id: 'superadmin_master',
  name: 'Superadmin',
  email: 'admin@707designstudio.internal',
  role: 'superadmin',
  assignedBrands: ['all'],
  status: 'active',
  createdAt: new Date().toISOString()
};

interface PendingOtpRecord {
  email: string;
  codeHash: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const EMAIL_VERIFIED_TAG = 'Email verified · Pending approval';
const pendingOtpStore = new Map<string, PendingOtpRecord>();

function hashOtpCode(email: string, code: string): string {
  return crypto.createHash('sha256').update(`${email.toLowerCase().trim()}:${code.trim()}`).digest('hex');
}

function pruneExpiredOtps() {
  const now = Date.now();
  for (const [key, rec] of pendingOtpStore.entries()) {
    if (rec.expiresAt <= now) pendingOtpStore.delete(key);
  }
}

function parseRequestedBrands(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    const cleaned = raw.map(v => String(v || '').trim()).filter(Boolean);
    return cleaned.length ? Array.from(new Set(cleaned)) : ['all'];
  }
  const str = String(raw ?? '').trim();
  if (!str) return ['all'];
  const parts = str.split(',').map(s => s.trim()).filter(Boolean);
  return parts.length ? Array.from(new Set(parts)) : ['all'];
}

function isAccountEmailVerified(account: any): boolean {
  if (!account) return false;
  if (String(account.status || 'active') !== 'pending') return true;
  const lastActive = String(account.lastActiveAt || account.last_active_at || '').toLowerCase();
  return lastActive.includes('email verified');
}

async function issueAndSendOtp(
  email: string,
  name: string,
  baseUrl?: string
): Promise<{ ok: true; expiresInSeconds: number } | { ok: false; status: number; error: string; retryAfter?: number }> {
  pruneExpiredOtps();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = pendingOtpStore.get(normalizedEmail);
  const now = Date.now();
  if (existing && now - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
    const retryAfter = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
    return {
      ok: false,
      status: 429,
      retryAfter,
      error: `Please wait ${retryAfter}s before requesting a new code.`
    };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = now + OTP_TTL_MS;
  const mailResult = await sendOtpEmail(normalizedEmail, name, code, Math.round(OTP_TTL_MS / 60000), {
    expiresAt,
    baseUrl
  });
  if (!mailResult.success) {
    return {
      ok: false,
      status: mailResult.skipped ? 503 : 502,
      error: mailResult.error || 'Could not send the verification email. Please try again or contact IT.'
    };
  }

  pendingOtpStore.set(normalizedEmail, {
    email: normalizedEmail,
    codeHash: hashOtpCode(normalizedEmail, code),
    expiresAt,
    lastSentAt: now,
    attempts: 0
  });
  return { ok: true, expiresInSeconds: Math.round(OTP_TTL_MS / 1000) };
}

/**
 * Live animated GIF89a countdown pill for OTP verification emails.
 * Opens dynamically in Gmail & Apple Mail and ticks down 1s/frame from `exp`.
 */
authRouter.get('/otp-timer.gif', (req: Request, res: Response) => {
  const rawExp = Number(req.query.exp);
  // Accept both Unix ms (> 1e12) and Unix seconds (> 1e9)
  const expMs = Number.isFinite(rawExp) && rawExp > 0
    ? (rawExp < 1e12 ? rawExp * 1000 : rawExp)
    : 0;
  const gif = generateOtpCountdownGif(expMs, Date.now());
  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Content-Length', String(gif.length));
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.status(200).send(gif);
});

authRouter.post('/check-email', async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ success: false, error: 'Email is required.' });
  }

  const candidates = await findAccounts(email);
  const matched = candidates.find(
    (c) =>
      String(c.email || '').toLowerCase() === email ||
      String(c.id || '').toLowerCase() === email ||
      (String(c.role || '') === 'gate' && String(c.name || '').toLowerCase() === email)
  );

  if (matched) {
    return res.json({
      success: true,
      exists: true,
      name: matched.name,
      email: matched.email,
      role: String(matched.role || 'editor'),
      status: String(matched.status || 'active'),
      emailVerified: isAccountEmailVerified(matched)
    });
  }

  if (email === 'admin' || email === 'superadmin' || email === 'admin@707designstudio.internal') {
    return res.json({
      success: true,
      exists: true,
      name: 'Superadmin',
      email: 'admin@707designstudio.internal',
      status: 'active',
      emailVerified: true
    });
  }

  return res.json({
    success: true,
    exists: false
  });
});

authRouter.post('/register-request', async (req: Request, res: Response) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '').trim();
  const role = String(req.body?.role ?? 'Brand PIC').trim();
  const brand = String(req.body?.brand ?? '').trim();
  const skipOtp = req.body?.skipOtp === true;

  if (!name || !email) {
    return res.status(400).json({ success: false, error: 'Name and email are required.' });
  }

  const assignedBrands = parseRequestedBrands(req.body?.brands ?? brand);

  // Check if account already exists
  const candidates = await findAccounts(email);
  const existingAccount = candidates.find(c => String(c.email || '').toLowerCase() === email);
  if (existingAccount) {
    const canResumeUnverifiedPending =
      !skipOtp &&
      String(existingAccount.status || '') === 'pending' &&
      !isAccountEmailVerified(existingAccount);

    if (!canResumeUnverifiedPending) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists. Please sign in instead.' });
    }

    // Resume an unverified pending @sosco.id registration: update details and send a real OTP
    const updatedPassword = password ? hashPassword(password) : String(existingAccount.password || '');
    if (getDbStatus().isConnected) {
      try {
        await pool.query(
          `UPDATE users SET name = $1, password = $2, assigned_brands = $3, last_active_at = $4 WHERE LOWER(email) = $5 AND status = 'pending'`,
          [name, updatedPassword, JSON.stringify(assignedBrands), 'Pending OTP verification', email]
        );
      } catch (err: any) {
        console.error('[Auth] DB resume pending register error:', err.message);
        return res.status(500).json({ success: false, error: 'We could not update your registration. Please try again.' });
      }
    } else {
      const stored = readDataFile<any[]>('users.json', []);
      const idx = stored.findIndex(u => String(u.email || '').toLowerCase() === email);
      if (idx >= 0) {
        stored[idx] = {
          ...stored[idx],
          name,
          password: updatedPassword,
          assignedBrands,
          lastActiveAt: 'Pending OTP verification'
        };
        writeDataFile('users.json', stored);
      }
    }

    const otpRes = await issueAndSendOtp(email, name, publicBaseUrl(req));
    if (!otpRes.ok) {
      return res.status(otpRes.status).json({
        success: false,
        otpSent: false,
        retryAfter: otpRes.retryAfter,
        error: otpRes.error
      });
    }

    return res.status(200).json({
      success: true,
      otpSent: true,
      expiresInSeconds: otpRes.expiresInSeconds,
      data: {
        id: existingAccount.id,
        name,
        email,
        role,
        brand: assignedBrands.join(', '),
        status: 'pending'
      }
    });
  }

  const newUser = {
    id: `user_${Date.now()}`,
    name,
    email,
    phone: '',
    password: password ? hashPassword(password) : '', // Generated/set by Superadmin upon review
    role: 'editor',
    assignedBrands,
    avatarUrl: '',
    status: 'pending',
    createdAt: new Date().toISOString(),
    lastActiveAt: skipOtp ? 'Pending review' : 'Pending OTP verification'
  };

  if (getDbStatus().isConnected) {
    try {
      const inserted = await pool.query(
        `INSERT INTO users (id, name, email, phone, password, role, assigned_brands, avatar_url, status, created_at, last_active_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (email) DO NOTHING`,
        [
          newUser.id,
          newUser.name,
          newUser.email,
          newUser.phone,
          newUser.password,
          newUser.role,
          JSON.stringify(newUser.assignedBrands),
          newUser.avatarUrl,
          newUser.status,
          newUser.createdAt,
          newUser.lastActiveAt
        ]
      );
      if (!inserted.rowCount) {
        return res.status(409).json({ success: false, error: 'An account with this email already exists. Please sign in instead.' });
      }
    } catch (err: any) {
      // The roster reads the database, so a request saved only to users.json would never be seen.
      console.error('[Auth] DB register request error:', err.message);
      return res.status(500).json({ success: false, error: 'We could not submit your application. Please try again.' });
    }
  } else {
    const stored = readDataFile<any[]>('users.json', []);
    stored.unshift(newUser);
    writeDataFile('users.json', stored);
  }

  if (!skipOtp) {
    const otpRes = await issueAndSendOtp(email, name, publicBaseUrl(req));
    if (!otpRes.ok) {
      return res.status(otpRes.status).json({
        success: false,
        otpSent: false,
        retryAfter: otpRes.retryAfter,
        error: otpRes.error
      });
    }
    return res.status(201).json({
      success: true,
      otpSent: true,
      expiresInSeconds: otpRes.expiresInSeconds,
      data: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role,
        brand: assignedBrands.join(', '),
        status: 'pending'
      }
    });
  }

  return res.status(201).json({
    success: true,
    otpSent: false,
    data: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role,
      brand: assignedBrands.join(', '),
      status: 'pending'
    }
  });
});

authRouter.post('/resend-otp', async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ success: false, error: 'Email is required.' });
  }

  const candidates = await findAccounts(email);
  const matched = candidates.find(c => String(c.email || '').toLowerCase() === email);
  if (!matched) {
    return res.status(404).json({ success: false, error: 'No pending registration found for this email.' });
  }
  if (String(matched.status || '') === 'suspended') {
    return res.status(403).json({ success: false, error: 'This account has been suspended. Please contact Superadmin.' });
  }
  if (String(matched.status || '') === 'active') {
    return res.status(400).json({ success: false, error: 'This account is already active. Please sign in instead.' });
  }

  const otpRes = await issueAndSendOtp(email, String(matched.name || ''), publicBaseUrl(req));
  if (!otpRes.ok) {
    return res.status(otpRes.status).json({
      success: false,
      otpSent: false,
      retryAfter: otpRes.retryAfter,
      error: otpRes.error
    });
  }

  return res.json({
    success: true,
    otpSent: true,
    expiresInSeconds: otpRes.expiresInSeconds
  });
});

authRouter.post('/verify-otp', async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const code = String(req.body?.code ?? '').replace(/\D/g, '').trim();

  if (!email || code.length !== 6) {
    return res.status(400).json({ success: false, error: 'Please enter the complete 6-digit verification code.' });
  }

  pruneExpiredOtps();
  const record = pendingOtpStore.get(email);
  if (!record) {
    return res.status(400).json({
      success: false,
      code: 'otp_expired',
      error: 'Verification code expired or not found. Please request a new code.'
    });
  }

  if (Date.now() > record.expiresAt) {
    pendingOtpStore.delete(email);
    return res.status(400).json({
      success: false,
      code: 'otp_expired',
      error: 'Verification code expired. Please tap Resend code.'
    });
  }

  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    pendingOtpStore.delete(email);
    return res.status(429).json({
      success: false,
      code: 'otp_locked',
      error: 'Too many incorrect attempts. Please request a new verification code.'
    });
  }

  const expectedHash = record.codeHash;
  const suppliedHash = hashOtpCode(email, code);
  if (!safeEqual(suppliedHash, expectedHash)) {
    record.attempts += 1;
    const remaining = Math.max(0, OTP_MAX_ATTEMPTS - record.attempts);
    if (remaining === 0) {
      pendingOtpStore.delete(email);
      return res.status(429).json({
        success: false,
        code: 'otp_locked',
        error: 'Too many incorrect attempts. Please tap Resend code for a new code.'
      });
    }
    return res.status(400).json({
      success: false,
      code: 'otp_invalid',
      attemptsRemaining: remaining,
      error: `Incorrect verification code. ${remaining} ${remaining === 1 ? 'attempt' : 'attempts'} left.`
    });
  }

  // Valid 6-digit OTP confirmed — consume immediately so it cannot be replayed
  pendingOtpStore.delete(email);

  const candidates = await findAccounts(email);
  const matched = candidates.find(c => String(c.email || '').toLowerCase() === email);
  if (!matched) {
    return res.status(404).json({ success: false, error: 'Registration record not found. Please start again.' });
  }

  if (String(matched.status || 'pending') === 'pending') {
    if (getDbStatus().isConnected) {
      try {
        await pool.query(
          `UPDATE users SET last_active_at = $1 WHERE LOWER(email) = $2 AND status = 'pending'`,
          [EMAIL_VERIFIED_TAG, email]
        );
      } catch (err: any) {
        console.warn('[Auth] Could not mark email verified on pending user:', err.message);
      }
    } else {
      const stored = readDataFile<any[]>('users.json', []);
      const idx = stored.findIndex(u => String(u.email || '').toLowerCase() === email);
      if (idx >= 0) {
        stored[idx] = { ...stored[idx], lastActiveAt: EMAIL_VERIFIED_TAG };
        writeDataFile('users.json', stored);
      }
    }
  }

  return res.json({
    success: true,
    verified: true,
    status: String(matched.status || 'pending')
  });
});

authRouter.post('/signin', async (req: Request, res: Response) => {
  const identifier = String(req.body?.identifier ?? '').trim();
  const password = String(req.body?.password ?? '').trim();

  if (!password) {
    return res.status(400).json({ success: false, error: 'Please enter your password or PIN.' });
  }

  // 1. If an identifier was provided, find that specific account first.
  // This guarantees each Superadmin (e.g. Lioviani, Alvin) or Brand Editor gets their OWN user object and claims,
  // never getting overwritten by a generic Superadmin payload.
  if (identifier) {
    const candidates = await findAccounts(identifier);

    // Find candidate matching password OR master passkey (for superadmin accounts)
    const account = candidates.find((c) => {
      const hash = String(c.password || '');
      const matchesPassword = hash && verifyPassword(password, hash);
      const isSuperWithMaster = String(c.role) === 'superadmin' && safeEqual(password, STUDIO_PASSWORD);
      return matchesPassword || isSuperWithMaster;
    });

    if (account) {
      if (String(account.status || 'active') === 'suspended') {
        return res.status(403).json({
          success: false,
          error: 'This account has been suspended. Please contact Superadmin.'
        });
      }

      // Applied from the login page but not approved yet: no session until the superadmin approves.
      if (String(account.status || 'active') === 'pending') {
        return res.status(403).json({
          success: false,
          code: 'pending_approval',
          error: 'Your access request is still awaiting Superadmin approval. You can sign in once it has been approved.'
        });
      }

      if (String(account.status || 'active') !== 'active') {
        return res.status(403).json({
          success: false,
          error: 'This account is not active. Please contact Superadmin.'
        });
      }

      if (String(account.role) === 'gate' && !String(account.assigned_project ?? account.assignedProject ?? '').trim()) {
        return res.status(403).json({
          success: false,
          error: 'This gate account has no campaign assigned. Please contact the campaign owner.'
        });
      }

      if (accountExpired(account)) {
        return res.status(403).json({
          success: false,
          error: 'This account has expired. Please contact the campaign owner.'
        });
      }

      const stored = String(account.password || '');
      if (!isHashed(stored)) {
        await upgradeStoredPassword(account, password);
      }

      const clientUser = toClientUser(account);
      const isSuper = String(account.role) === 'superadmin';
      return res.json({
        success: true,
        token: issueToken({
          sub: String(account.id),
          email: String(account.email || ''),
          role: String(account.role || 'editor'),
          brands: Array.isArray(clientUser.assignedBrands) ? clientUser.assignedBrands.map(String) : (isSuper ? ['all'] : []),
          ...(String(account.role) === 'gate' ? { project: String(clientUser.assignedProject || '') } : {})
        }),
        user: clientUser,
        isSuperAdmin: isSuper,
        expiresInMs: SESSION_TTL_MS
      });
    }

    // If identifier was provided and didn't match an account, only fall back to master superadmin if identifier explicitly specifies admin
    const isAdminIdentifier = ['admin', 'superadmin', 'admin@707designstudio.internal'].includes(identifier.toLowerCase());
    if (isAdminIdentifier && safeEqual(password, STUDIO_PASSWORD)) {
      return res.json({
        success: true,
        token: issueToken(SUPERADMIN_CLAIMS),
        user: SUPERADMIN_USER,
        isSuperAdmin: true,
        expiresInMs: SESSION_TTL_MS
      });
    }

    if (!candidates.length) {
      return res.status(401).json({
        success: false,
        error: 'Account not found. Access is restricted to team accounts registered by Superadmin.'
      });
    }

    return res.status(401).json({
      success: false,
      error: 'Incorrect password. Please verify your credentials and try again.'
    });
  }

  // 2. Anonymous / PIN-only Superadmin fallback (when no specific identifier is provided)
  if (safeEqual(password, STUDIO_PASSWORD)) {
    return res.json({
      success: true,
      token: issueToken(SUPERADMIN_CLAIMS),
      user: SUPERADMIN_USER,
      isSuperAdmin: true,
      expiresInMs: SESSION_TTL_MS
    });
  }

  return res.status(401).json({ success: false, error: 'Incorrect master passkey PIN for Superadmin.' });
});

// Rate limit for single-code gate scanner login (prevents brute-force guessing across active gate codes)
const gateLoginAttempts = new Map<string, { count: number; resetAt: number }>();
function checkGateLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = gateLoginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    gateLoginAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 25) return false;
  entry.count += 1;
  return true;
}

/**
 * POST /api/auth/gate-signin { code }
 * Lets Door Scanner tablets sign in directly with the 12-character Access Code shown in
 * Campaign Hub (no studio @sosco.id email or username required).
 */
authRouter.post('/gate-signin', async (req: Request, res: Response) => {
  const clientIp = String(req.ip || req.socket?.remoteAddress || 'unknown');
  if (!checkGateLoginRateLimit(clientIp)) {
    return res.status(429).json({
      success: false,
      error: 'Too many sign-in attempts. Please wait a minute and try again.'
    });
  }

  const code = String(req.body?.code ?? '').trim();
  if (!code || code.length < 6) {
    return res.status(400).json({
      success: false,
      error: 'Please enter the scanner Access Code.'
    });
  }

  let gateAccounts: Account[] = [];
  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query(
        "SELECT * FROM users WHERE role = 'gate' ORDER BY created_at DESC LIMIT 200"
      );
      gateAccounts = result.rows;
    } catch (err: any) {
      console.warn('[Auth] Could not query gate accounts:', err.message);
    }
  } else {
    gateAccounts = readDataFile<any[]>('users.json', []).filter(u => String(u.role) === 'gate');
  }

  const matched = gateAccounts.find((c) => {
    const hash = String(c.password || '');
    return Boolean(hash && verifyPassword(code, hash));
  });

  if (!matched) {
    return res.status(401).json({
      success: false,
      error: 'Invalid scanner Access Code. Check the code and try again.'
    });
  }

  if (String(matched.status || 'active') === 'suspended') {
    return res.status(403).json({
      success: false,
      error: 'This scanner access has been suspended by the campaign manager.'
    });
  }

  if (String(matched.status || 'active') !== 'active') {
    return res.status(403).json({
      success: false,
      error: 'This scanner access is no longer active.'
    });
  }

  if (!String(matched.assigned_project ?? matched.assignedProject ?? '').trim()) {
    return res.status(403).json({
      success: false,
      error: 'This scanner has no campaign assigned. Please contact the campaign manager.'
    });
  }

  if (accountExpired(matched)) {
    return res.status(403).json({
      success: false,
      error: 'This scanner Access Code has expired. Ask the campaign manager to reset or create a new one.'
    });
  }

  const stored = String(matched.password || '');
  if (!isHashed(stored)) {
    await upgradeStoredPassword(matched, code);
  }

  const clientUser = toClientUser(matched);
  return res.json({
    success: true,
    token: issueToken({
      sub: String(matched.id),
      email: String(matched.email || ''),
      role: 'gate',
      brands: [],
      project: String(clientUser.assignedProject || '')
    }),
    user: clientUser,
    isSuperAdmin: false,
    expiresInMs: SESSION_TTL_MS
  });
});

// Tokens are stateless, so signing out is a client-side discard. Kept as an
// endpoint so the frontend has one obvious thing to call.
authRouter.post('/logout', (_req: Request, res: Response) => {
  res.json({ success: true });
});

authRouter.get('/session', (req: Request, res: Response) => {
  res.json({ authenticated: Boolean(verifyToken(readBearer(req))) });
});
