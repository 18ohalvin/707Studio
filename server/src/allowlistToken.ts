import crypto from 'crypto';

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
