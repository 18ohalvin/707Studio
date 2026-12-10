import { Router } from 'express';
import { requireAuth } from '../auth.js';
import { pool, getDbStatus } from '../db.js';
import { readDataFile, writeDataFile } from '../fileStorage.js';
import {
  type WhatsAppConnection,
  getQueueSettings,
  sendWhatsAppNotification,
  extractPhoneNumber,
  normalizeWhatsAppNumber
} from '../queueManager.js';

export interface MenuAvailabilityState {
  projectId: string;
  items: Record<string, boolean>;
  variants: Record<string, boolean>;
  /** Live mid-day quantity caps (0 or null = unlimited / inherit Studio default). */
  maxTotalPerGuest?: number | null;
  maxPerItem?: number | null;
  updatedAt: string;
  lastAlertAt?: string;
  lastAlertSummary?: string;
  lastAlertSentCount?: number;
}

const STORAGE_FILE = 'menu-availability.json';

function readStore(): Record<string, MenuAvailabilityState> {
  return readDataFile<Record<string, MenuAvailabilityState>>(STORAGE_FILE, {});
}

function writeStore(store: Record<string, MenuAvailabilityState>): void {
  writeDataFile(STORAGE_FILE, store);
}

function getOrCreateRecord(projectId: string): MenuAvailabilityState {
  const store = readStore();
  const existing = store[projectId];
  if (existing) {
    return {
      projectId,
      items: existing.items || {},
      variants: existing.variants || {},
      maxTotalPerGuest:
        typeof existing.maxTotalPerGuest === 'number' && existing.maxTotalPerGuest > 0
          ? existing.maxTotalPerGuest
          : null,
      maxPerItem:
        typeof existing.maxPerItem === 'number' && existing.maxPerItem > 0
          ? existing.maxPerItem
          : null,
      updatedAt: existing.updatedAt || '',
      lastAlertAt: existing.lastAlertAt,
      lastAlertSummary: typeof existing.lastAlertSummary === 'string' ? existing.lastAlertSummary : undefined,
      lastAlertSentCount: existing.lastAlertSentCount
    };
  }
  return {
    projectId,
    items: {},
    variants: {},
    updatedAt: ''
  };
}

const EXCLUDED_STATUSES = new Set([
  'cancelled',
  'canceled',
  'declined',
  'rejected',
  'expired',
  'no_show',
  'noshow',
  'completed',
  'checked_in',
  'exited'
]);

interface WaitingRecipient {
  id: string;
  name: string;
  phone: string;
  queueNumber?: number;
  inActiveQueue: boolean;
}

async function fetchWaitingRecipients(projectId: string): Promise<{
  campaignTitle: string;
  queueWaiting: WaitingRecipient[];
  allPending: WaitingRecipient[];
}> {
  let campaignTitle = 'Menu Update';
  let rawRows: any[] = [];

  if (getDbStatus().isConnected) {
    try {
      const pRes = await pool.query('SELECT title FROM pages WHERE id = $1 LIMIT 1', [projectId]);
      if (pRes.rows[0]?.title) campaignTitle = String(pRes.rows[0].title);
      const sRes = await pool.query(
        `SELECT id, status, checked_in_at, queue_number, queue_status, form_data
         FROM submissions
         WHERE page_id = $1
         ORDER BY COALESCE(queue_number, 999999) ASC, created_at ASC`,
        [projectId]
      );
      rawRows = sRes.rows || [];
    } catch (err) {
      console.warn('[MenuAvailability] Failed to query DB submissions, falling back to file store:', err);
      const subs = readDataFile<any[]>('submissions.json', []);
      rawRows = subs.filter(s => s?.page_id === projectId);
    }
  } else {
    const pages = readDataFile<any[]>('pages.json', []);
    const page = pages.find(p => p?.id === projectId);
    if (page?.title) campaignTitle = String(page.title);
    const subs = readDataFile<any[]>('submissions.json', []);
    rawRows = subs.filter(s => s?.page_id === projectId);
  }

  const seenQueuePhones = new Set<string>();
  const seenPendingPhones = new Set<string>();
  const queueWaiting: WaitingRecipient[] = [];
  const allPending: WaitingRecipient[] = [];

  for (const row of rawRows) {
    if (!row || row.checked_in_at) continue;
    const status = String(row.status || '').trim().toLowerCase();
    const queueStatus = String(row.queue_status || '').trim().toLowerCase();
    if (EXCLUDED_STATUSES.has(status) || EXCLUDED_STATUSES.has(queueStatus)) continue;

    const formData = typeof row.form_data === 'string'
      ? (() => { try { return JSON.parse(row.form_data); } catch { return {}; } })()
      : (row.form_data || {});

    const rawPhone = extractPhoneNumber(formData);
    const cleanPhone = rawPhone ? normalizeWhatsAppNumber(rawPhone) : '';
    if (!cleanPhone || cleanPhone.length < 8) continue;

    const fullName = String(
      formData.fullName ||
      formData['Full Name'] ||
      formData.name ||
      formData.Name ||
      [formData.firstName || formData['First Name'], formData.lastName || formData['Last Name']].filter(Boolean).join(' ') ||
      'Guest'
    ).trim();
    const firstName = fullName.split(/\s+/)[0] || 'Guest';

    const qNum = Number(row.queue_number);
    const hasQueueNum = Number.isFinite(qNum) && qNum > 0;
    const inActiveQueue =
      hasQueueNum ||
      queueStatus === 'waiting' ||
      queueStatus === 'approaching' ||
      queueStatus === 'called' ||
      status === 'waitlisted';

    const recipient: WaitingRecipient = {
      id: String(row.id || ''),
      name: firstName,
      phone: cleanPhone,
      queueNumber: hasQueueNum ? qNum : undefined,
      inActiveQueue
    };

    if (!seenPendingPhones.has(cleanPhone)) {
      seenPendingPhones.add(cleanPhone);
      allPending.push(recipient);
    }

    if (inActiveQueue && !seenQueuePhones.has(cleanPhone)) {
      seenQueuePhones.add(cleanPhone);
      queueWaiting.push(recipient);
    }
  }

  return { campaignTitle, queueWaiting, allPending };
}

export const menuAvailabilityRouter = Router();

/**
 * PUBLIC: Live menu availability overrides for guest phones & Campaign Hub.
 */
menuAvailabilityRouter.get('/:projectId', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const projectId = String(req.params.projectId || '').trim();
  if (!projectId) {
    return res.status(400).json({ error: 'Missing projectId' });
  }
  return res.json(getOrCreateRecord(projectId));
});

/**
 * PROTECTED: Flip item or size-variant availability in 1 tap.
 */
menuAvailabilityRouter.put('/:projectId', requireAuth, (req, res) => {
  const projectId = String(req.params.projectId || '').trim();
  if (!projectId) {
    return res.status(400).json({ error: 'Missing projectId' });
  }

  const store = readStore();
  const prev = getOrCreateRecord(projectId);
  const nextItems: Record<string, boolean> = { ...(prev.items || {}) };
  const nextVariants: Record<string, boolean> = { ...(prev.variants || {}) };

  const body = req.body || {};
  if (body.items && typeof body.items === 'object') {
    for (const [k, v] of Object.entries(body.items)) {
      if (v) nextItems[k] = true;
      else delete nextItems[k];
    }
  }
  if (body.variants && typeof body.variants === 'object') {
    for (const [k, v] of Object.entries(body.variants)) {
      if (v) nextVariants[k] = true;
      else delete nextVariants[k];
    }
  }
  if (body.toggleItem && typeof body.toggleItem.id === 'string') {
    if (body.toggleItem.soldOut) nextItems[body.toggleItem.id] = true;
    else delete nextItems[body.toggleItem.id];
  }
  if (body.toggleVariant && typeof body.toggleVariant.key === 'string') {
    if (body.toggleVariant.soldOut) nextVariants[body.toggleVariant.key] = true;
    else delete nextVariants[body.toggleVariant.key];
  }

  let nextMaxTotal = prev.maxTotalPerGuest ?? null;
  if ('maxTotalPerGuest' in body) {
    const n = Number(body.maxTotalPerGuest);
    nextMaxTotal = Number.isFinite(n) && n > 0 ? Math.min(99, Math.floor(n)) : null;
  }

  let nextMaxPerItem = prev.maxPerItem ?? null;
  if ('maxPerItem' in body) {
    const n = Number(body.maxPerItem);
    nextMaxPerItem = Number.isFinite(n) && n > 0 ? Math.min(99, Math.floor(n)) : null;
  }

  const updated: MenuAvailabilityState = {
    ...prev,
    projectId,
    items: nextItems,
    variants: nextVariants,
    maxTotalPerGuest: nextMaxTotal,
    maxPerItem: nextMaxPerItem,
    updatedAt: new Date().toISOString()
  };

  store[projectId] = updated;
  writeStore(store);

  return res.json(updated);
});

/**
 * PROTECTED: Count waiting queue guests reachable on WhatsApp.
 */
menuAvailabilityRouter.get('/:projectId/waiting-count', requireAuth, async (req, res) => {
  const projectId = String(req.params.projectId || '').trim();
  if (!projectId) {
    return res.status(400).json({ error: 'Missing projectId' });
  }

  try {
    const [{ campaignTitle, queueWaiting, allPending }, settings] = await Promise.all([
      fetchWaitingRecipients(projectId),
      getQueueSettings(projectId)
    ]);
    const effectiveWaiting = queueWaiting.length > 0 ? queueWaiting.length : allPending.length;
    return res.json({
      projectId,
      campaignTitle,
      waitingWithPhone: effectiveWaiting,
      queueWaitingCount: queueWaiting.length,
      allPendingCount: allPending.length,
      waConnected: Boolean(settings.waConnection?.connected)
    });
  } catch (err: any) {
    console.error('[MenuAvailability] waiting-count error:', err);
    return res.status(500).json({ error: err?.message || 'Failed to check waiting queue count' });
  }
});

/**
 * PROTECTED: Smart batched WhatsApp alert notifying waiting queue guests about Sold-Out menu items.
 */
menuAvailabilityRouter.post('/:projectId/notify-queue', requireAuth, async (req, res) => {
  const projectId = String(req.params.projectId || '').trim();
  if (!projectId) {
    return res.status(400).json({ error: 'Missing projectId' });
  }

  const rawLabels = Array.isArray(req.body?.soldOutLabels)
    ? req.body.soldOutLabels
    : (Array.isArray(req.body?.soldOutItems) ? req.body.soldOutItems : []);
  const soldOutLabels: string[] = rawLabels.map((s: any) => String(s || '').trim()).filter(Boolean);
  const customMessage = typeof req.body?.customMessage === 'string'
    ? req.body.customMessage.trim()
    : (typeof req.body?.message === 'string' ? req.body.message.trim() : '');
  const requestedTitle = typeof req.body?.campaignTitle === 'string' ? req.body.campaignTitle.trim() : '';

  if (!customMessage && soldOutLabels.length === 0) {
    return res.status(400).json({ error: 'Provide at least one sold-out item or a custom message.' });
  }

  try {
    const [{ campaignTitle, queueWaiting, allPending }, settings] = await Promise.all([
      fetchWaitingRecipients(projectId),
      getQueueSettings(projectId)
    ]);

    const title = requestedTitle || campaignTitle;
    const recipients = queueWaiting.length > 0 ? queueWaiting : allPending;
    const bullets = soldOutLabels.map(item => `• ${item}`).join('\n');
    const baseTemplate = customMessage || (
      `*${title} — Availability Update*\n\n` +
      `Hi {{name}}, quick heads-up while you're waiting in queue:\n` +
      `The following menu item(s) have just sold out:\n` +
      `${bullets}\n\n` +
      `Other flavors are still freshly available. Thank you for waiting!`
    );

    const waConn: Partial<WhatsAppConnection> = settings.waConnection || {};
    let sentCount = 0;
    let failedCount = 0;

    for (const recipient of recipients) {
      const personalized = baseTemplate
        .replace(/\{\{\s*name\s*\}\}/gi, recipient.name)
        .replace(/\{\{\s*queue\s*\}\}/gi, recipient.queueNumber ? `#${String(recipient.queueNumber).padStart(3, '0')}` : '');
      const ok = await sendWhatsAppNotification(recipient.phone, personalized, {
        pageId: projectId,
        event: 'menu_sold_out',
        provider: waConn.provider,
        gatewayUrl: waConn.gatewayUrl,
        apiToken: waConn.apiToken,
        guestName: recipient.name,
        queueNumber: recipient.queueNumber
      });
      if (ok) sentCount += 1;
      else failedCount += 1;
    }

    const nowIso = new Date().toISOString();
    const store = readStore();
    const prev = getOrCreateRecord(projectId);
    store[projectId] = {
      ...prev,
      lastAlertAt: nowIso,
      lastAlertSummary: soldOutLabels.join(', '),
      lastAlertSentCount: sentCount
    };
    writeStore(store);

    return res.json({
      ok: true,
      projectId,
      sentCount,
      failedCount,
      waitingWithPhone: recipients.length,
      waConnected: Boolean(waConn.connected),
      lastAlertAt: nowIso,
      lastAlertSummary: soldOutLabels.join(', '),
      messagePreview: baseTemplate.replace(/\{\{\s*name\s*\}\}/gi, 'Guest')
    });
  } catch (err: any) {
    console.error('[MenuAvailability] notify-queue error:', err);
    return res.status(500).json({ error: err?.message || 'Failed to send menu sold-out alert' });
  }
});
