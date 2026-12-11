import express, { Request, Response } from 'express';
import {
  getWalletCapabilities,
  buildApplePkpassBuffer,
  buildGoogleWalletSaveUrl,
  verifyPassAuthToken,
  registerAppleDevice,
  unregisterAppleDevice,
  listAppleSerialsForDevice,
  type WalletPassData
} from '../walletService.js';
import { findSubmissionByCode, resolveCampaignPassContext } from './submissions.js';
import { publicBaseUrl } from '../publicUrl.js';
import { WISHLIST_KEY } from '../submissionHelpers.js';

export const walletRouter = express.Router();

function formatWishlistForWallet(raw: unknown): string {
  if (!Array.isArray(raw) || raw.length === 0) return '';
  return raw
    .filter((x: any) => x && typeof x === 'object' && x.itemName && Number(x.qty) > 0)
    .slice(0, 10)
    .map((x: any) => `${Number(x.qty)}x ${String(x.itemName)}${x.variantLabel ? ` (${String(x.variantLabel)})` : ''}`)
    .join('\n');
}

function queueStatusLabelFor(row: any): string {
  const qs = String(row?.queue_status || '').toLowerCase();
  if (qs === 'calling') return "IT'S YOUR TURN";
  if (qs === 'completed' || row?.checked_in_at) return 'CHECKED IN';
  if (qs === 'expired' || qs === 'skipped') return 'QUEUE EXPIRED';
  if (row?.status === 'waitlisted') return 'WAITLISTED';
  return 'IN QUEUE';
}

async function loadWalletPassData(code: string, req: Request): Promise<WalletPassData | null> {
  const row = await findSubmissionByCode(code);
  if (!row || row.status === 'declined') return null;

  const ctx = await resolveCampaignPassContext(row);
  const form = typeof row.form_data === 'string'
    ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })()
    : (row.form_data || {});

  const base = publicBaseUrl() || `${req.protocol}://${req.get('host')}`;
  const ticketCode = String(row.ticket_code || code).toUpperCase();
  const livePassUrl = ctx.liveUrl || (base && ctx.slug
    ? `${base}/${ctx.brandSlug || row.brand_slug}/${ctx.slug}?code=${encodeURIComponent(ticketCode)}`
    : '');

  return {
    submissionId: String(row.id),
    pageId: String(row.page_id),
    ticketCode,
    campaignTitle: ctx.campaign || '707 Event',
    brandSlug: ctx.brandSlug || String(row.brand_slug || '707'),
    guestName: form.fullName && form.fullName !== 'Guest Participant'
      ? String(form.fullName)
      : String(form.name || 'Guest'),
    guestType: String(form['Guest Type'] || ctx.defaultGuestType || 'Public'),
    venue: ctx.venue || '',
    eventDate: ctx.eventDate || '',
    queueNumber: Number(row.queue_number) || Number(form.queue_number) || 0,
    queueStatusLabel: queueStatusLabelFor(row),
    wishlistSummary: formatWishlistForWallet(form[WISHLIST_KEY]),
    livePassUrl,
    webServiceBaseUrl: base,
    updatedAt: String(row.updated_at || row.created_at || new Date().toISOString())
  };
}

// GET /api/wallet/capabilities — Reports which Wallet providers have live signing credentials
walletRouter.get('/capabilities', (_req: Request, res: Response) => {
  const caps = getWalletCapabilities();
  res.json({ success: true, ...caps });
});

// GET /api/wallet/apple/:code.pkpass — Generates & downloads a signed Apple Wallet pass
walletRouter.get('/apple/:code', async (req: Request, res: Response) => {
  try {
    const rawCode = String(req.params.code || '').replace(/\.pkpass$/i, '').trim();
    if (!rawCode) return res.status(400).json({ success: false, error: 'Pass code is required.' });
    if (!getWalletCapabilities().apple) {
      return res.status(503).json({ success: false, error: 'Apple Wallet is not configured yet.' });
    }
    const passData = await loadWalletPassData(rawCode, req);
    if (!passData) return res.status(404).json({ success: false, error: 'Pass not found.' });

    const pkpass = await buildApplePkpassBuffer(passData);
    res.setHeader('Content-Type', 'application/vnd.apple.pkpass');
    res.setHeader('Content-Disposition', `attachment; filename="707-pass-${passData.ticketCode}.pkpass"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.send(pkpass);
  } catch (err: any) {
    console.error('[Wallet] Apple pkpass error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Failed to generate Apple Wallet pass.' });
  }
});

// GET /api/wallet/google/:code — Generates a signed Save to Google Wallet link
walletRouter.get('/google/:code', async (req: Request, res: Response) => {
  try {
    const rawCode = String(req.params.code || '').trim();
    if (!rawCode) return res.status(400).json({ success: false, error: 'Pass code is required.' });
    if (!getWalletCapabilities().google) {
      return res.status(503).json({ success: false, error: 'Google Wallet is not configured yet.' });
    }
    const passData = await loadWalletPassData(rawCode, req);
    if (!passData) return res.status(404).json({ success: false, error: 'Pass not found.' });

    const origin = publicBaseUrl() || `${req.protocol}://${req.get('host')}`;
    const saveUrl = buildGoogleWalletSaveUrl(passData, origin);
    if (req.query.redirect === '1') {
      return res.redirect(302, saveUrl);
    }
    return res.json({ success: true, saveUrl });
  } catch (err: any) {
    console.error('[Wallet] Google Wallet error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Failed to generate Google Wallet link.' });
  }
});

/* ============================================================================
 * Apple PassKit Web Service v1 (Live Pass Updates on iOS Lock Screen)
 * ============================================================================ */

walletRouter.post('/apple/v1/devices/:deviceId/registrations/:passTypeId/:serialNumber', async (req: Request, res: Response) => {
  const deviceId = String(req.params.deviceId || '');
  const passTypeId = String(req.params.passTypeId || '');
  const serialNumber = String(req.params.serialNumber || '');
  if (!verifyPassAuthToken(serialNumber, req.headers.authorization)) {
    return res.status(401).end();
  }
  const pushToken = String(req.body?.pushToken || '').trim();
  if (!pushToken) return res.status(400).end();
  const status = await registerAppleDevice(deviceId, passTypeId, serialNumber, pushToken);
  return res.status(status === 'created' ? 201 : 200).end();
});

walletRouter.delete('/apple/v1/devices/:deviceId/registrations/:passTypeId/:serialNumber', async (req: Request, res: Response) => {
  const deviceId = String(req.params.deviceId || '');
  const passTypeId = String(req.params.passTypeId || '');
  const serialNumber = String(req.params.serialNumber || '');
  if (!verifyPassAuthToken(serialNumber, req.headers.authorization)) {
    return res.status(401).end();
  }
  await unregisterAppleDevice(deviceId, passTypeId, serialNumber);
  return res.status(200).end();
});

walletRouter.get('/apple/v1/devices/:deviceId/registrations/:passTypeId', async (req: Request, res: Response) => {
  const deviceId = String(req.params.deviceId || '');
  const passTypeId = String(req.params.passTypeId || '');
  const serialNumbers = await listAppleSerialsForDevice(deviceId, passTypeId);
  if (!serialNumbers.length) return res.status(204).end();
  return res.json({
    serialNumbers,
    lastUpdated: new Date().toISOString()
  });
});

walletRouter.get('/apple/v1/passes/:passTypeId/:serialNumber', async (req: Request, res: Response) => {
  const serialNumber = String(req.params.serialNumber || '');
  if (!verifyPassAuthToken(serialNumber, req.headers.authorization)) {
    return res.status(401).end();
  }
  const passData = await loadWalletPassData(serialNumber, req);
  if (!passData) return res.status(404).end();
  const pkpass = await buildApplePkpassBuffer(passData);
  res.setHeader('Content-Type', 'application/vnd.apple.pkpass');
  res.setHeader('Last-Modified', new Date(passData.updatedAt).toUTCString());
  return res.send(pkpass);
});

walletRouter.post('/apple/v1/log', (req: Request, res: Response) => {
  const logs = Array.isArray(req.body?.logs) ? req.body.logs : [];
  if (logs.length) console.warn('[ApplePassKit]', logs);
  return res.status(200).end();
});
