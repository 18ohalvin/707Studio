import { pool, getDbStatus } from './db.js';
import { readDataFile, writeDataFile } from './fileStorage.js';
import { sendTurnReadyEmail, sendPickupReadyEmail } from './mailer.js';
import {
  type WhatsAppDeviceInfo,
  type WhatsAppConnection,
  type WhatsAppLogEntry,
  type QueueSettings,
  type CampaignRulesConfig,
  DEFAULT_QUEUE_SETTINGS,
  DEFAULT_CAMPAIGN_RULES,
  mergeCampaignRules,
  evaluateRegistrationWindow,
  evaluateAccessGate,
  evaluateDoorHours,
  getWaLogs,
  generateWaLinkPayload,
  renderTemplate,
  sendWhatsAppNotification,
  extractPhoneNumber,
  normalizeWhatsAppNumber,
  formatWhatsAppDisplay,
  pickNextServiceEngravingIds,
  assignServiceEngravingStations,
  type ServiceStationSlot
} from './queueHelpers.js';

export type { WhatsAppDeviceInfo, WhatsAppConnection, WhatsAppLogEntry, QueueSettings, CampaignRulesConfig };
export {
  DEFAULT_QUEUE_SETTINGS,
  DEFAULT_CAMPAIGN_RULES,
  mergeCampaignRules,
  evaluateRegistrationWindow,
  evaluateAccessGate,
  evaluateDoorHours,
  getWaLogs,
  generateWaLinkPayload,
  renderTemplate,
  sendWhatsAppNotification,
  extractPhoneNumber,
  normalizeWhatsAppNumber,
  formatWhatsAppDisplay,
  pickNextServiceEngravingIds,
  assignServiceEngravingStations,
  type ServiceStationSlot
};

function mergeQueueSettings(stored: Partial<QueueSettings> = {}, existing: QueueSettings = DEFAULT_QUEUE_SETTINGS): QueueSettings {
  const mergedRules = mergeCampaignRules(stored.rules, existing.rules || DEFAULT_CAMPAIGN_RULES, {
    requireApproval: stored.requireApproval,
    maxCapacity: stored.maxCapacity,
    notifyThreshold: stored.notifyThreshold,
    skippedTolerance: stored.skippedTolerance
  });
  const effectiveStations = Math.max(
    1,
    Math.min(
      6,
      Math.floor(
        Number(
          stored.rules?.door?.engravingStations
          ?? stored.engravingStations
          ?? existing.rules?.door?.engravingStations
          ?? existing.engravingStations
          ?? 1
        ) || 1
      )
    )
  );
  mergedRules.door.engravingStations = effectiveStations;

  const pausedStations = Array.isArray(stored.pausedStations)
    ? Array.from(new Set(stored.pausedStations.map(s => String(s || '').trim()).filter(Boolean)))
    : (Array.isArray(existing.pausedStations) ? existing.pausedStations : []);

  return {
    ...existing,
    ...stored,
    engravingStations: effectiveStations,
    pausedStations,
    requireApproval: mergedRules.approval.enabled,
    maxCapacity: mergedRules.door.maxInside,
    notifyThreshold: mergedRules.queue.notifyThreshold,
    skippedTolerance: mergedRules.queue.skippedTolerance,
    rules: mergedRules,
    waConnection: {
      ...DEFAULT_QUEUE_SETTINGS.waConnection,
      ...(existing.waConnection || {}),
      ...(stored.waConnection || {}),
      connected: stored.waConnection?.connected ?? existing.waConnection?.connected ?? false
    },
    waTemplates: {
      ...DEFAULT_QUEUE_SETTINGS.waTemplates,
      ...(existing.waTemplates || {}),
      ...(stored.waTemplates || {})
    },
    emailTemplates: {
      applicationReceived: {
        ...DEFAULT_QUEUE_SETTINGS.emailTemplates!.applicationReceived!,
        ...(existing.emailTemplates?.applicationReceived || {}),
        ...(stored.emailTemplates?.applicationReceived || {})
      },
      pass: {
        ...DEFAULT_QUEUE_SETTINGS.emailTemplates!.pass!,
        ...(existing.emailTemplates?.pass || {}),
        ...(stored.emailTemplates?.pass || {})
      },
      ready: {
        ...DEFAULT_QUEUE_SETTINGS.emailTemplates!.ready!,
        ...(existing.emailTemplates?.ready || {}),
        ...(stored.emailTemplates?.ready || {})
      },
      pickupReady: {
        ...DEFAULT_QUEUE_SETTINGS.emailTemplates!.pickupReady!,
        ...(existing.emailTemplates?.pickupReady || {}),
        ...(stored.emailTemplates?.pickupReady || {})
      },
      declined: {
        ...DEFAULT_QUEUE_SETTINGS.emailTemplates!.declined!,
        ...(existing.emailTemplates?.declined || {}),
        ...(stored.emailTemplates?.declined || {})
      },
      reminder: {
        ...DEFAULT_QUEUE_SETTINGS.emailTemplates!.reminder!,
        ...(existing.emailTemplates?.reminder || {}),
        ...(stored.emailTemplates?.reminder || {})
      }
    }
  };
}

const QUEUE_SETTINGS_CACHE_TTL_MS = 5_000;
const queueSettingsCache = new Map<string, { at: number; value: QueueSettings }>();

/** Get queue settings for a specific campaign / page (short 5s TTL cache; immediately updated on save). */
export async function getQueueSettings(pageId: string, opts?: { fresh?: boolean }): Promise<QueueSettings> {
  if (!opts?.fresh && pageId) {
    const hit = queueSettingsCache.get(pageId);
    if (hit && Date.now() - hit.at < QUEUE_SETTINGS_CACHE_TTL_MS) return hit.value;
  }
  try {
    if (getDbStatus().isConnected) {
      // Live queue state has its own table: the editor re-saves a project's whole
      // page_settings on every autosave (and restores/discards replace it), and any
      // stale copy used to wipe the called number, the WhatsApp link and the templates.
      const own = await pool.query('SELECT settings FROM queue_state WHERE page_id = $1', [pageId]);
      let stored = own.rows[0]?.settings;
      if (!stored) {
        // Campaigns from before the table existed still keep it inside page_settings
        const res = await pool.query('SELECT page_settings FROM pages WHERE id = $1', [pageId]);
        stored = res.rows[0]?.page_settings?.queue_settings || {};
      }
      const merged = mergeQueueSettings(stored || {});
      if (pageId) queueSettingsCache.set(pageId, { at: Date.now(), value: merged });
      return merged;
    } else {
      const pages = readDataFile<any[]>('pages.json', []);
      const p = pages.find(item => item.id === pageId);
      const settings = p?.page_settings || {};
      const merged = mergeQueueSettings(settings.queue_settings || {});
      if (pageId) queueSettingsCache.set(pageId, { at: Date.now(), value: merged });
      return merged;
    }
  } catch (err) {
    console.warn('[QueueManager] Could not read queue settings, using defaults:', err);
    return mergeQueueSettings();
  }
}

/** Save updated queue settings */
export async function saveQueueSettings(pageId: string, updates: Partial<QueueSettings>): Promise<QueueSettings> {
  const current = await getQueueSettings(pageId, { fresh: true });
  const merged = mergeQueueSettings(updates, current);
  if (pageId) queueSettingsCache.set(pageId, { at: Date.now(), value: merged });

  try {
    if (getDbStatus().isConnected) {
      await pool.query(
        `INSERT INTO queue_state (page_id, settings, updated_at) VALUES ($1, $2, NOW())
         ON CONFLICT (page_id) DO UPDATE SET settings = EXCLUDED.settings, updated_at = NOW()`,
        [pageId, JSON.stringify(merged)]
      );
    } else {
      const pages = readDataFile<any[]>('pages.json', []);
      const idx = pages.findIndex(item => item.id === pageId);
      if (idx >= 0) {
        pages[idx].page_settings = pages[idx].page_settings || {};
        pages[idx].page_settings.queue_settings = merged;
        writeDataFile('pages.json', pages);
      }
    }
  } catch (err) {
    console.error('[QueueManager] Failed to save queue settings:', err);
  }

  return merged;
}

/** Lists all campaigns that have an active, unsent scheduled Pre-Event Reminder configured. */
export async function listScheduledReminderCampaigns(): Promise<Array<{ pageId: string; settings: QueueSettings }>> {
  const results: Array<{ pageId: string; settings: QueueSettings }> = [];
  try {
    if (getDbStatus().isConnected) {
      const res = await pool.query('SELECT page_id, settings FROM queue_state');
      for (const row of res.rows) {
        const merged = mergeQueueSettings(row.settings || {});
        if (merged.rules?.notifications?.reminder?.enabled && merged.rules.notifications.reminder.eventStartAt && !merged.rules.notifications.reminder.lastSentAt) {
          results.push({ pageId: String(row.page_id), settings: merged });
        }
      }
    } else {
      const pages = readDataFile<any[]>('pages.json', []);
      for (const p of pages) {
        if (!p?.id || !p?.page_settings?.queue_settings) continue;
        const merged = mergeQueueSettings(p.page_settings.queue_settings);
        if (merged.rules?.notifications?.reminder?.enabled && merged.rules.notifications.reminder.eventStartAt && !merged.rules.notifications.reminder.lastSentAt) {
          results.push({ pageId: String(p.id), settings: merged });
        }
      }
    }
  } catch (err) {
    console.warn('[QueueManager] Failed to scan scheduled reminders:', err);
  }
  return results;
}

/** Calculates the next queue number sequentially for a campaign (optionally scoped per WIB calendar date) */
export async function getNextQueueNumber(pageId: string, storeIsDb: boolean, eventDate?: string): Promise<number> {
  const cleanDate = (eventDate || '').trim();
  const isIsoDate = /^\d{4}-\d{2}-\d{2}$/.test(cleanDate);
  if (storeIsDb) {
    if (cleanDate) {
      const res = await pool.query(
        isIsoDate
          ? `SELECT COALESCE(MAX(queue_number), 0) + 1 AS next_num 
             FROM submissions 
             WHERE page_id = $1 
               AND status <> 'declined'
               AND (
                 form_data->>'event_iso_date' = $2
                 OR form_data->>'event_date' = $2
                 OR form_data->>'eventDate' = $2
                 OR (checked_in_at IS NOT NULL AND to_char(checked_in_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') = $2)
                 OR (checked_in_at IS NULL AND to_char(created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') = $2)
               )`
          : `SELECT COALESCE(MAX(queue_number), 0) + 1 AS next_num 
             FROM submissions 
             WHERE page_id = $1 
               AND status <> 'declined'
               AND (
                 form_data->>'event_date' = $2 
                 OR form_data->>'eventDate' = $2 
                 OR form_data->>'Access Valid For' ILIKE '%' || $2 || '%'
                 OR to_char(created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') = $2
               )`,
        [pageId, cleanDate]
      );
      return Number(res.rows[0]?.next_num) || 1;
    }
    const res = await pool.query('SELECT COALESCE(MAX(queue_number), 0) + 1 AS next_num FROM submissions WHERE page_id = $1 AND status <> \'declined\'', [pageId]);
    return Number(res.rows[0]?.next_num) || 1;
  } else {
    const subs = readDataFile<any[]>('submissions.json', []);
    const toWibIso = (ts: any) => {
      if (!ts) return '';
      const d = new Date(ts);
      return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    };
    const matching = subs.filter(s => {
      if (s.page_id !== pageId || s.status === 'declined') return false;
      if (cleanDate) {
        if (isIsoDate) {
          const isoField = String(s.form_data?.event_iso_date || '').trim();
          if (isoField === cleanDate) return true;
          const activeDay = s.checked_in_at ? toWibIso(s.checked_in_at) : toWibIso(s.created_at);
          return activeDay === cleanDate;
        }
        const d = String(s.form_data?.event_date || s.form_data?.eventDate || s.form_data?.['Access Valid For'] || '');
        const createdDate = toWibIso(s.created_at);
        return d.toLowerCase().includes(cleanDate.toLowerCase()) || createdDate === cleanDate;
      }
      return true;
    });
    const maxNum = matching.reduce((max, s) => Math.max(max, Number(s.queue_number) || 0), 0);
    return maxNum + 1;
  }
}

/**
 * Progress the queue call number and trigger automated approaching/expired logic
 */
export async function processQueueProgression(pageId: string, newCalledNumber: number, reqBaseUrl?: string) {
  const settings = await getQueueSettings(pageId);
  await saveQueueSettings(pageId, { currentCalledNumber: newCalledNumber });

  if (!settings.enabled) return { calledNumber: newCalledNumber, approachingCount: 0, expiredCount: 0 };

  const storeIsDb = getDbStatus().isConnected;
  let approachingCount = 0;
  let expiredCount = 0;

  let brandSlug = 'atmos';
  let pageSlug = 'drop';

  if (storeIsDb) {
    try {
      const pRes = await pool.query('SELECT brand_slug, slug FROM pages WHERE id = $1 LIMIT 1', [pageId]);
      if (pRes.rows[0]) {
        brandSlug = pRes.rows[0].brand_slug || brandSlug;
        pageSlug = pRes.rows[0].slug || pageSlug;
      }
    } catch {
      // fallback
    }
  } else {
    try {
      const allPages = readDataFile<any[]>('pages.json', []);
      const pObj = allPages.find(p => p.id === pageId);
      if (pObj) {
        brandSlug = pObj.brand_slug || brandSlug;
        pageSlug = pObj.slug || pageSlug;
      }
    } catch {
      // fallback
    }
  }

  const baseAppUrl = reqBaseUrl || 
    (typeof process !== 'undefined' ? (process.env.APP_URL || process.env.PUBLIC_APP_URL || '') : '');

  const buildPassUrl = (sub: any) => {
    const bSlug = sub.brand_slug || brandSlug;
    const code = sub.ticket_code || '';
    const linkPath = `/${bSlug}/${pageSlug}?code=${code}`;
    return baseAppUrl ? `${baseAppUrl.replace(/\/$/, '')}${linkPath}` : linkPath;
  };

  if (storeIsDb) {
    // 1. Approaching notification: within notifyThreshold (only if WA notifications enabled and stage is active)
    if (settings.waEnabled && settings.activeWaStage === 'approaching') {
      const approachLimit = newCalledNumber + settings.notifyThreshold;
      const approachingSubs = await pool.query(
        `SELECT * FROM submissions
          WHERE page_id = $1
            AND queue_number > $2
            AND queue_number <= $3
            AND status NOT IN ('declined', 'waitlisted')
            AND NOT (COALESCE(wa_notified_states, '[]'::jsonb) ? 'approaching')`,
        [pageId, newCalledNumber, approachLimit]
      );

      for (const sub of approachingSubs.rows) {
        const form = typeof sub.form_data === 'string' ? JSON.parse(sub.form_data) : (sub.form_data || {});
        const phone = extractPhoneNumber(form);
        const name = form.fullName || form.name || 'Visitor';
        if (phone) {
          const passUrl = buildPassUrl(sub);
          const text = renderTemplate(settings.waTemplates.approaching, {
            name,
            queue_number: sub.queue_number,
            party_size: sub.party_size || 1,
            access_id: sub.ticket_code,
            current_called: newCalledNumber,
            link: passUrl,
            epass_link: passUrl,
            pass_link: passUrl,
            pass_url: passUrl
          });
          await sendWhatsAppNotification(phone, text, {
            pageId,
            submissionId: sub.id,
            event: 'approaching',
            gatewayUrl: settings.waConnection?.gatewayUrl,
            apiToken: settings.waConnection?.apiToken,
            provider: settings.waConnection?.provider
          });
          await pool.query(
            `UPDATE submissions
                SET wa_notified_states = COALESCE(wa_notified_states, '[]'::jsonb) || '["approaching"]'::jsonb
              WHERE id = $1`,
            [sub.id]
          );
          approachingCount++;
        }
      }
    }

    // 2. Skipped / Expired: skipped beyond skippedTolerance (Never expire in service_dropoff flow)
    const isServiceDropoff = settings.rules?.door?.doorFlowMode === 'service_dropoff';
    const expiredCutoff = newCalledNumber - settings.skippedTolerance;
    const expiredSubs = isServiceDropoff ? { rows: [] } : await pool.query(
      `SELECT * FROM submissions
        WHERE page_id = $1
          AND queue_number < $2
          AND checked_in_at IS NULL
          AND queue_status NOT IN ('admitted', 'engraving', 'ready_pickup', 'completed', 'expired')
          AND status NOT IN ('declined', 'waitlisted')`,
      [pageId, expiredCutoff]
    );

    for (const sub of expiredSubs.rows) {
      const form = typeof sub.form_data === 'string' ? JSON.parse(sub.form_data) : (sub.form_data || {});
      const phone = extractPhoneNumber(form);
      const name = form.fullName || form.name || 'Visitor';
      await pool.query(
        `UPDATE submissions
            SET queue_status = 'expired',
                wa_notified_states = COALESCE(wa_notified_states, '[]'::jsonb) || '["expired"]'::jsonb
          WHERE id = $1`,
        [sub.id]
      );
      if (phone && settings.waEnabled && settings.activeWaStage === 'expired') {
        const passUrl = buildPassUrl(sub);
        const text = renderTemplate(settings.waTemplates.expired, {
          name,
          queue_number: sub.queue_number,
          skipped_tolerance: settings.skippedTolerance,
          access_id: sub.ticket_code,
          link: passUrl,
          epass_link: passUrl,
          pass_link: passUrl,
          pass_url: passUrl,
          requeue_link: passUrl
        });
        await sendWhatsAppNotification(phone, text, {
          pageId,
          submissionId: sub.id,
          event: 'expired',
          gatewayUrl: settings.waConnection?.gatewayUrl,
          apiToken: settings.waConnection?.apiToken,
          provider: settings.waConnection?.provider
        });
      }
      expiredCount++;
    }
  } else {
    // Memory store fallback
    const subs = readDataFile<any[]>('submissions.json', []);
    const matching = subs.filter(s => s.page_id === pageId);

    // Approaching
    if (settings.waEnabled && settings.activeWaStage === 'approaching') {
      const approachLimit = newCalledNumber + settings.notifyThreshold;
      for (const sub of matching) {
        const qNum = Number(sub.queue_number) || 0;
        const notified = Array.isArray(sub.wa_notified_states) ? sub.wa_notified_states : [];
        if (qNum > newCalledNumber && qNum <= approachLimit && !notified.includes('approaching') && !['declined', 'waitlisted'].includes(sub.status)) {
          const form = sub.form_data || {};
          const phone = extractPhoneNumber(form);
          const name = form.fullName || form.name || 'Visitor';
          if (phone) {
            const passUrl = buildPassUrl(sub);
            const text = renderTemplate(settings.waTemplates.approaching, {
              name,
              queue_number: qNum,
              party_size: sub.party_size || 1,
              access_id: sub.ticket_code,
              current_called: newCalledNumber,
              link: passUrl,
              epass_link: passUrl,
              pass_link: passUrl,
              pass_url: passUrl
            });
            await sendWhatsAppNotification(phone, text, {
              pageId,
              submissionId: sub.id,
              event: 'approaching',
              gatewayUrl: settings.waConnection?.gatewayUrl,
              apiToken: settings.waConnection?.apiToken,
              provider: settings.waConnection?.provider
            });
            sub.wa_notified_states = [...notified, 'approaching'];
            approachingCount++;
          }
        }
      }
    }

    // Expired (Never expire in service_dropoff flow)
    const isServiceDropoffMem = settings.rules?.door?.doorFlowMode === 'service_dropoff';
    const expiredCutoff = newCalledNumber - settings.skippedTolerance;
    if (!isServiceDropoffMem) for (const sub of matching) {
      const qNum = Number(sub.queue_number) || 0;
      if (qNum < expiredCutoff && !sub.checked_in_at && !['admitted', 'engraving', 'ready_pickup', 'completed', 'expired', 'declined', 'waitlisted'].includes(sub.queue_status)) {
        sub.queue_status = 'expired';
        const notified = Array.isArray(sub.wa_notified_states) ? sub.wa_notified_states : [];
        sub.wa_notified_states = [...notified, 'expired'];
        const form = sub.form_data || {};
        const phone = extractPhoneNumber(form);
        const name = form.fullName || form.name || 'Visitor';
        if (phone && settings.waEnabled && settings.activeWaStage === 'expired') {
          const passUrl = buildPassUrl(sub);
          const text = renderTemplate(settings.waTemplates.expired, {
            name,
            queue_number: qNum,
            skipped_tolerance: settings.skippedTolerance,
            access_id: sub.ticket_code,
            link: passUrl,
            epass_link: passUrl,
            pass_link: passUrl,
            pass_url: passUrl,
            requeue_link: passUrl
          });
          await sendWhatsAppNotification(phone, text, {
            pageId,
            submissionId: sub.id,
            event: 'expired',
            gatewayUrl: settings.waConnection?.gatewayUrl,
            apiToken: settings.waConnection?.apiToken,
            provider: settings.waConnection?.provider
          });
        }
        expiredCount++;
      }
    }
    writeDataFile('submissions.json', subs);
  }

  return { calledNumber: newCalledNumber, approachingCount, expiredCount };
}

/**
 * Call the next batch of guests automatically based on available venue spots
 */
export async function processQueueBatch(pageId: string, requestedSpots: number, reqBaseUrl?: string) {
  const settings = await getQueueSettings(pageId);
  const spots = Math.max(1, requestedSpots || 1);
  const storeIsDb = getDbStatus().isConnected;

  let calledGuests: any[] = [];
  let newCalledNumber = settings.currentCalledNumber || 1;
  let approachingCount = 0;
  let expiredCount = 0;

  let brandSlug = 'atmos';
  let pageSlug = 'drop';

  let campaignTitle = 'Event';

  if (storeIsDb) {
    try {
      const pRes = await pool.query('SELECT brand_slug, slug, title FROM pages WHERE id = $1 LIMIT 1', [pageId]);
      if (pRes.rows[0]) {
        brandSlug = pRes.rows[0].brand_slug || brandSlug;
        pageSlug = pRes.rows[0].slug || pageSlug;
        campaignTitle = pRes.rows[0].title || brandSlug;
      }
    } catch {
      // fallback
    }
  } else {
    try {
      const allPages = readDataFile<any[]>('pages.json', []);
      const pObj = allPages.find(p => p.id === pageId);
      if (pObj) {
        brandSlug = pObj.brand_slug || brandSlug;
        pageSlug = pObj.slug || pageSlug;
        campaignTitle = pObj.title || brandSlug;
      }
    } catch {
      // fallback
    }
  }

  const baseAppUrl = reqBaseUrl || 
    (typeof process !== 'undefined' ? (process.env.APP_URL || process.env.PUBLIC_APP_URL || '') : '');

  const buildPassUrl = (sub: any) => {
    const bSlug = sub.brand_slug || brandSlug;
    const code = sub.ticket_code || '';
    const linkPath = `/${bSlug}/${pageSlug}?code=${code}`;
    return baseAppUrl ? `${baseAppUrl.replace(/\/$/, '')}${linkPath}` : linkPath;
  };

  if (storeIsDb) {
    // 1. Fetch unadmitted, waiting guests in queue order
    const waitingRes = await pool.query(
      `SELECT * FROM submissions
        WHERE page_id = $1
          AND checked_in_at IS NULL
          AND (queue_status = 'waiting' OR queue_status IS NULL)
          AND status NOT IN ('declined', 'waitlisted')
        ORDER BY queue_number ASC
        LIMIT 20`,
      [pageId]
    );

    let accumulatedParty = 0;
    for (const sub of waitingRes.rows) {
      const pSize = Number(sub.party_size) || 1;
      // If we haven't picked anyone yet, or if adding this party fits within available spots
      if (calledGuests.length === 0 || accumulatedParty + pSize <= spots) {
        accumulatedParty += pSize;
        calledGuests.push(sub);
        newCalledNumber = Math.max(newCalledNumber, Number(sub.queue_number) || 0);

        // Mark as called
        await pool.query(
          `UPDATE submissions
              SET queue_status = 'called',
                  wa_notified_states = COALESCE(wa_notified_states, '[]'::jsonb) || '["ready"]'::jsonb
            WHERE id = $1`,
          [sub.id]
        );

        const form = typeof sub.form_data === 'string' ? JSON.parse(sub.form_data) : (sub.form_data || {});
        const phone = extractPhoneNumber(form);
        const email = String(form.email || form['Email Address'] || form['email'] || '').trim();
        const name = form.fullName || form.name || 'Visitor';
        const passUrl = buildPassUrl(sub);

        // Send Turn Ready Email (Primary notification, immune to WhatsApp burst bans)
        if (email && settings.emailNotificationEnabled !== false) {
          void sendTurnReadyEmail({
            email,
            fullName: name,
            ticketCode: sub.ticket_code,
            queueNumber: sub.queue_number,
            campaign: campaignTitle,
            liveUrl: passUrl
          } as any, settings.emailTemplates?.ready);
        }

        // Send ready WhatsApp notification (Only if enabled and active stage is 'ready')
        if (settings.waEnabled && (settings.activeWaStage || 'ready') === 'ready') {
          if (phone) {
            const text = renderTemplate(settings.waTemplates.ready, {
              name,
              queue_number: sub.queue_number,
              party_size: pSize,
              access_id: sub.ticket_code,
              link: passUrl,
              epass_link: passUrl,
              pass_link: passUrl,
              pass_url: passUrl
            });
            await sendWhatsAppNotification(phone, text, {
              pageId,
              submissionId: sub.id,
              event: 'ready',
              gatewayUrl: settings.waConnection?.gatewayUrl,
              apiToken: settings.waConnection?.apiToken,
              provider: settings.waConnection?.provider
            });
          }
        }
      } else {
        // Spots filled
        break;
      }
    }
  } else {
    // Standalone memory / fileStorage
    const subs = readDataFile<any[]>('submissions.json', []);
    const matching = subs
      .filter(s => s.page_id === pageId && !s.checked_in_at && (!s.queue_status || s.queue_status === 'waiting') && !['declined', 'waitlisted'].includes(s.status))
      .sort((a, b) => (Number(a.queue_number) || 0) - (Number(b.queue_number) || 0));

    let accumulatedParty = 0;
    for (const sub of matching) {
      const pSize = Number(sub.party_size) || 1;
      if (calledGuests.length === 0 || accumulatedParty + pSize <= spots) {
        accumulatedParty += pSize;
        calledGuests.push(sub);
        newCalledNumber = Math.max(newCalledNumber, Number(sub.queue_number) || 0);
        sub.queue_status = 'called';
        sub.wa_notified_states = [...(sub.wa_notified_states || []), 'ready'];

        const form = sub.form_data || {};
        const phone = extractPhoneNumber(form);
        const email = String(form.email || form['Email Address'] || form['email'] || '').trim();
        const name = form.fullName || form.name || 'Visitor';
        const passUrl = buildPassUrl(sub);

        // Send Turn Ready Email (Primary notification)
        if (email && settings.emailNotificationEnabled !== false) {
          void sendTurnReadyEmail({
            email,
            fullName: name,
            ticketCode: sub.ticket_code,
            queueNumber: sub.queue_number,
            campaign: campaignTitle,
            liveUrl: passUrl
          } as any, settings.emailTemplates?.ready);
        }

        // Send ready WhatsApp notification (Only if enabled and active stage is 'ready')
        if (settings.waEnabled && (settings.activeWaStage || 'ready') === 'ready') {
          if (phone) {
            const text = renderTemplate(settings.waTemplates.ready, {
              name,
              queue_number: sub.queue_number,
              party_size: pSize,
              access_id: sub.ticket_code,
              link: passUrl,
              epass_link: passUrl,
              pass_link: passUrl,
              pass_url: passUrl
            });
            await sendWhatsAppNotification(phone, text, {
              pageId,
              submissionId: sub.id,
              event: 'ready',
              gatewayUrl: settings.waConnection?.gatewayUrl,
              apiToken: settings.waConnection?.apiToken,
              provider: settings.waConnection?.provider
            });
          }
        }
      } else {
        break;
      }
    }
    writeDataFile('submissions.json', subs);
  }

  // Update currentCalledNumber and trigger approaching & expired logic
  if (calledGuests.length > 0) {
    await saveQueueSettings(pageId, { currentCalledNumber: newCalledNumber });
    const prog = await processQueueProgression(pageId, newCalledNumber, reqBaseUrl);
    approachingCount = prog.approachingCount;
    expiredCount = prog.expiredCount;
  }

  return {
    calledGuests,
    calledCount: calledGuests.length,
    newCalledNumber,
    approachingCount,
    expiredCount
  };
}

/**
 * Notify a service/engraving guest via Email & WhatsApp that their item is finished and ready for pickup.
 */
export async function notifyPickupReady(sub: any, reqBaseUrl?: string) {
  if (!sub || !sub.page_id) return { emailed: false, whatsapp: false };
  const pageId = String(sub.page_id);
  const settings = await getQueueSettings(pageId);
  const trigger = settings.rules?.notifications?.triggers?.pickupReady;
  if (trigger && trigger.enabled === false) return { emailed: false, whatsapp: false };

  const storeIsDb = getDbStatus().isConnected;
  let brandSlug = sub.brand_slug || 'atmos';
  let pageSlug = 'drop';
  let campaignTitle = 'Event Pass';

  if (storeIsDb) {
    try {
      const pRes = await pool.query('SELECT brand_slug, slug, title FROM pages WHERE id = $1 LIMIT 1', [pageId]);
      if (pRes.rows[0]) {
        brandSlug = pRes.rows[0].brand_slug || brandSlug;
        pageSlug = pRes.rows[0].slug || pageSlug;
        campaignTitle = pRes.rows[0].title || campaignTitle;
      }
    } catch { /* fallback */ }
  } else {
    try {
      const allPages = readDataFile<any[]>('pages.json', []);
      const pObj = allPages.find(p => p.id === pageId);
      if (pObj) {
        brandSlug = pObj.brand_slug || brandSlug;
        pageSlug = pObj.slug || pageSlug;
        campaignTitle = pObj.title || campaignTitle;
      }
    } catch { /* fallback */ }
  }

  const baseAppUrl = reqBaseUrl ||
    (typeof process !== 'undefined' ? (process.env.APP_URL || process.env.PUBLIC_APP_URL || '') : '');
  const linkPath = `/${brandSlug}/${pageSlug}?code=${sub.ticket_code || ''}`;
  const passUrl = baseAppUrl ? `${baseAppUrl.replace(/\/$/, '')}${linkPath}` : linkPath;

  const form = typeof sub.form_data === 'string' ? JSON.parse(sub.form_data) : (sub.form_data || {});
  const phone = extractPhoneNumber(form);
  const email = String(form.email || form['Email Address'] || form['email'] || '').trim();
  const name = form.fullName || form.name || 'Visitor';
  const pSize = Number(sub.party_size) || Number(form.party_size) || 1;

  let emailed = false;
  let whatsapp = false;

  const allowEmail = (trigger?.email ?? true) && settings.emailNotificationEnabled !== false;
  if (email && !email.includes('@activation.internal') && allowEmail) {
    try {
      const mailRes = await sendPickupReadyEmail({
        email,
        fullName: name,
        ticketCode: sub.ticket_code,
        queueNumber: sub.queue_number,
        campaign: campaignTitle,
        liveUrl: passUrl
      } as any, settings.emailTemplates?.pickupReady);
      emailed = Boolean(mailRes?.success);
    } catch { /* non-blocking */ }
  }

  const allowWa = (trigger?.wa ?? true) && settings.waEnabled;
  if (phone && allowWa) {
    const tpl = settings.waTemplates?.pickupReady || DEFAULT_QUEUE_SETTINGS.waTemplates.pickupReady;
    const text = renderTemplate(tpl, {
      name,
      queue_number: sub.queue_number,
      party_size: pSize,
      access_id: sub.ticket_code,
      campaign: campaignTitle,
      link: passUrl,
      epass_link: passUrl,
      pass_link: passUrl,
      pass_url: passUrl
    });
    whatsapp = await sendWhatsAppNotification(phone, text, {
      pageId,
      submissionId: sub.id,
      event: 'pickup_ready',
      gatewayUrl: settings.waConnection?.gatewayUrl,
      apiToken: settings.waConnection?.apiToken,
      provider: settings.waConnection?.provider
    });
  }

  return { emailed, whatsapp };
}

