/**
 * Pure helpers, templates, types, and logging for queue management and WhatsApp alerts.
 * Has no database imports so it can be safely imported by frontend tests without
 * pulling in server-only packages (pg, dotenv).
 */

export interface WhatsAppDeviceInfo {
  platform?: string;
  battery?: number;
  pushName?: string;
}

export interface WhatsAppConnection {
  connected: boolean;
  phoneNumber?: string;
  formattedNumber?: string;
  sessionName?: string;
  provider?: 'direct_sender' | 'fonnte' | 'wablas' | 'custom_gateway' | 'linked_device' | 'pairing_code';
  gatewayUrl?: string;
  apiToken?: string;
  linkedAt?: string;
  deviceInfo?: WhatsAppDeviceInfo;
}

export interface WhatsAppLogEntry {
  id: string;
  pageId?: string;
  phone: string;
  text: string;
  event: string;
  status: 'sent' | 'delivered' | 'failed';
  error?: string;
  timestamp: string;
}

export interface EmailTemplateConfig {
  enabled?: boolean;
  subject: string;
  heading: string;
  body: string;
  footer?: string;
  bannerUrl?: string;
  includeLiveTrackingButton?: boolean;
  liveTrackingButtonLabel?: string;
}

export interface NotificationTriggerRule {
  enabled: boolean;
  email: boolean;
  wa: boolean;
  attachPdf?: boolean;
}

export type PausedDisplayStyle = 'bottom_sheet' | 'centered_modal' | 'inline_alert';

export interface CampaignRulesConfig {
  window: {
    enabled: boolean;
    paused?: boolean;
    pausedTitle?: string;
    pausedMessage?: string;
    pausedDisplay?: PausedDisplayStyle;
    openAt: string;
    closeAt: string;
    beforeOpenTitle?: string;
    beforeOpenMessage: string;
    afterCloseTitle?: string;
    afterCloseMessage: string;
  };
  duplicateGuard: {
    enabled: boolean;
    matchBy: 'email' | 'phone' | 'both';
    onDuplicate: 'return_existing' | 'block';
  };
  accessGate: {
    enabled: boolean;
    mode: 'passcode' | 'email_domain' | 'allowlist';
    passcode: string;
    allowedDomains: string;
    allowlistMatchBy?: 'phone' | 'email' | 'name' | 'any';
    allowlistAutoFill?: boolean;
    allowlistNotFoundTitle?: string;
    allowlistNotFoundMessage?: string;
  };
  approval: {
    enabled: boolean;
    dispatchMode: 'confirm' | 'auto';
    sendDeclinedEmail: boolean;
  };
  capacity: {
    enabled: boolean;
    limitMode: 'overall' | 'per_day' | 'per_option';
    maxRegistrations: number;
    countUnit: 'entries' | 'pax';
    whenFull: 'stop' | 'waitlist';
    waitlistCap: number;
    waitlistPromotion: 'manual' | 'auto';
  };
  door: {
    venueCapEnabled: boolean;
    maxInside: number;
    countBy: 'passes' | 'pax';
    scanMode: 'single' | 'reentry' | 'daily';
    doorFlowMode?: 'separate' | 'counter_redeem' | 'smart_single' | 'service_dropoff' | 'service_line';
    /** Concurrent active engraving/service stations (1 = single engraver, 2+ = multi-station FIFO). */
    engravingStations?: number;
    strictEventDate: boolean;
    strictTimeSlot?: boolean;
    slotEarlyGraceMinutes?: number;
    slotAllowLateUntilEnd?: boolean;
    strictStatus: boolean;
    doorHoursEnabled: boolean;
    doorOpenTime: string;
    doorCloseTime: string;
  };
  queue: {
    enabled: boolean;
    numberingMode: 'continuous' | 'daily_reset';
    maxPartySize: number;
    notifyThreshold: number;
    skippedTolerance: number;
    allowSelfRequeue: boolean;
    autoAdvanceOnScan: boolean;
  };
  notifications: {
    triggers: {
      pass: NotificationTriggerRule;
      applicationReceived: NotificationTriggerRule;
      approved: NotificationTriggerRule;
      declined: NotificationTriggerRule;
      waitlist: NotificationTriggerRule;
      promoted: NotificationTriggerRule;
      approaching: NotificationTriggerRule;
      ready: NotificationTriggerRule;
      pickupReady?: NotificationTriggerRule;
      expired: NotificationTriggerRule;
    };
    reminder: {
      enabled: boolean;
      hoursBefore: number;
      eventStartAt: string;
      email: boolean;
      wa: boolean;
      attachPdf: boolean;
      lastSentAt?: string;
    };
  };
}

export const DEFAULT_CAMPAIGN_RULES: CampaignRulesConfig = {
  window: {
    enabled: false,
    paused: false,
    pausedTitle: 'Registration Paused',
    pausedMessage: 'Registration is temporarily paused. Existing passes remain active.',
    pausedDisplay: 'bottom_sheet',
    openAt: '',
    closeAt: '',
    beforeOpenTitle: 'Opening Soon',
    beforeOpenMessage: 'Registration has not opened yet. Check back soon.',
    afterCloseTitle: 'Registration Closed',
    afterCloseMessage: 'Registration for this campaign is now closed.'
  },
  duplicateGuard: {
    enabled: true,
    matchBy: 'both',
    onDuplicate: 'return_existing'
  },
  accessGate: {
    enabled: false,
    mode: 'passcode',
    passcode: '',
    allowedDomains: '',
    allowlistMatchBy: 'phone',
    allowlistAutoFill: false,
    allowlistNotFoundTitle: 'Not on Invited List',
    allowlistNotFoundMessage: 'Sorry, your details were not found on our invited guest list.'
  },
  approval: {
    enabled: false,
    dispatchMode: 'confirm',
    sendDeclinedEmail: false
  },
  capacity: {
    enabled: false,
    limitMode: 'overall',
    maxRegistrations: 200,
    countUnit: 'entries',
    whenFull: 'waitlist',
    waitlistCap: 0,
    waitlistPromotion: 'manual'
  },
  door: {
    venueCapEnabled: false,
    maxInside: 50,
    countBy: 'pax',
    scanMode: 'reentry',
    doorFlowMode: 'separate',
    strictEventDate: false,
    strictTimeSlot: true,
    slotEarlyGraceMinutes: 30,
    slotAllowLateUntilEnd: true,
    strictStatus: false,
    doorHoursEnabled: false,
    doorOpenTime: '10:00',
    doorCloseTime: '22:00'
  },
  queue: {
    enabled: false,
    numberingMode: 'daily_reset',
    maxPartySize: 4,
    notifyThreshold: 10,
    skippedTolerance: 5,
    allowSelfRequeue: true,
    autoAdvanceOnScan: true
  },
  notifications: {
    triggers: {
      pass: { enabled: true, email: true, wa: false, attachPdf: true },
      applicationReceived: { enabled: true, email: true, wa: false },
      approved: { enabled: true, email: true, wa: true, attachPdf: true },
      declined: { enabled: false, email: true, wa: false },
      waitlist: { enabled: true, email: true, wa: false },
      promoted: { enabled: true, email: true, wa: true, attachPdf: true },
      approaching: { enabled: true, email: false, wa: true },
      ready: { enabled: true, email: true, wa: true },
      pickupReady: { enabled: true, email: true, wa: true },
      expired: { enabled: true, email: false, wa: true }
    },
    reminder: {
      enabled: false,
      hoursBefore: 24,
      eventStartAt: '',
      email: true,
      wa: false,
      attachPdf: true
    }
  }
};

export interface QueueSettings {
  enabled: boolean;
  /** When true, new registrations start as 'pending' and receive Application Received instead of a QR ticket. */
  requireApproval?: boolean;
  waEnabled: boolean;
  activeWaStage?: 'ready' | 'welcome' | 'approaching' | 'expired' | 'approved';
  emailNotificationEnabled?: boolean;
  maxCapacity: number;
  notifyThreshold: number;
  skippedTolerance: number;
  currentCalledNumber: number;
  /** Concurrent active engraving/service stations (mirrors rules.door.engravingStations). */
  engravingStations?: number;
  /** Gate scanner account IDs currently paused ("On Break") — excluded from auto-assignment. */
  pausedStations?: string[];
  waConnection?: WhatsAppConnection;
  waTemplates: Record<string, string>;
  emailTemplates?: {
    pass?: EmailTemplateConfig;
    ready?: EmailTemplateConfig;
    pickupReady?: EmailTemplateConfig;
    applicationReceived?: EmailTemplateConfig;
    declined?: EmailTemplateConfig;
    waitlist?: EmailTemplateConfig;
    promoted?: EmailTemplateConfig;
    reminder?: EmailTemplateConfig;
  };
  rules?: CampaignRulesConfig;
  stages?: any[];
}

export const DEFAULT_QUEUE_SETTINGS: QueueSettings = {
  enabled: true,
  requireApproval: false,
  waEnabled: false,
  activeWaStage: 'ready',
  emailNotificationEnabled: true,
  maxCapacity: 50,
  notifyThreshold: 10,
  skippedTolerance: 5,
  currentCalledNumber: 1,
  waConnection: {
    connected: false,
    phoneNumber: '',
    formattedNumber: '',
    sessionName: '707 Studio Primary WhatsApp',
    provider: 'direct_sender',
    deviceInfo: {
      platform: 'WhatsApp Multi-Device (Web)',
      pushName: '707 Activation Hub'
    }
  },
  waTemplates: {
    welcome: 'Hello {{name}}! You are registered in the queue with Queue Number #{{queue_number}} (Party: {{party_size}} guests). Track your live status here: {{link}}',
    approaching: 'Hello {{name}}! Your turn is approaching. The queue is currently serving near your number (#{{queue_number}}). Please proceed to the entrance area now. Live status: {{link}}',
    ready: 'Hello {{name}}! It is your turn to enter. Please present your Access ID {{access_id}} to the door staff at the entrance. Your pass: {{link}}',
    pickupReady: 'Hello {{name}}! Your custom item ({{access_id}}) is finished and READY FOR PICKUP. Please return to the counter and show your QR pass: {{link}}',
    expired: 'Notice: {{name}}, queue number #{{queue_number}} was skipped past the grace margin and has expired. You can rejoin and regenerate a new queue number on your live pass here: {{link}}',
    approved: 'Hello {{name}}! Great news — your application for {{campaign}} has been approved. Present your Access ID {{access_id}} or open your official QR pass here: {{link}}',
    reminder: 'Hi {{name}}! Friendly reminder — {{campaign}} is coming up soon. Keep your Access ID {{access_id}} ready at the door.'
  },
  emailTemplates: {
    applicationReceived: {
      subject: 'Application received — {{campaign}}',
      heading: 'Application received.',
      body: "Thanks for registering for {{campaign}}.\nOur team will review all submissions and curate the final participant list. If selected, you'll receive an official invitation and event details via email or WhatsApp.\n\nPlease keep an eye on your inbox."
    },
    pass: {
      subject: 'Your 707 ticket for {{campaign}}',
      heading: 'Your ticket',
      body: 'Your e-ticket is attached to this email as a PDF. Track your live queue status and show your pass at the door.'
    },
    ready: {
      subject: "It's your turn to enter: {{campaign}}",
      heading: "It's Your Turn to Enter!",
      body: 'Your turn has arrived for {{campaign}}. Please proceed to the entrance area now and present your live pass to the door staff.'
    },
    pickupReady: {
      subject: 'Ready for pickup — {{campaign}}',
      heading: 'Your Item Is Ready for Pickup.',
      body: 'Good news {{name}}, your order for {{campaign}} is complete and waiting at the counter. Please return and present your QR pass ({{access_id}}) to collect it.'
    },
    declined: {
      subject: 'Update on your application — {{campaign}}',
      heading: 'Thank you for applying.',
      body: "Thank you for your interest in {{campaign}}.\nDue to limited capacity, we aren't able to offer you a spot this time. We truly appreciate your support and hope to welcome you at our next activation."
    },
    waitlist: {
      subject: "You're on the waitlist for {{campaign}}",
      heading: 'You are on the waitlist.',
      body: 'Hi {{name}}, {{campaign}} is full right now. You are on the waitlist, and we will email you your ticket the moment a spot opens up.'
    },
    promoted: {
      subject: 'A spot opened up: your 707 ticket for {{campaign}}',
      heading: 'A spot opened up.',
      body: 'Good news {{name}}, you are off the waitlist for {{campaign}}! Your official QR e-ticket is attached to this email as a PDF. Present your pass at the door.'
    },
    reminder: {
      subject: 'Reminder: {{campaign}} is coming up',
      heading: 'See you soon.',
      body: 'Friendly reminder that {{campaign}} is coming up soon. Your official QR e-ticket is attached to this email — simply show it at the door for fast check-in.'
    }
  },
  rules: DEFAULT_CAMPAIGN_RULES
};

/** Deep-merges partial CampaignRulesConfig with defaults and keeps legacy top-level fields in sync. */
export function mergeCampaignRules(
  storedRules?: Partial<CampaignRulesConfig>,
  existingRules: CampaignRulesConfig = DEFAULT_CAMPAIGN_RULES,
  legacy?: {
    requireApproval?: boolean;
    maxCapacity?: number;
    notifyThreshold?: number;
    skippedTolerance?: number;
  }
): CampaignRulesConfig {
  const base = existingRules || DEFAULT_CAMPAIGN_RULES;
  const src = storedRules || {};
  const tBase = base.notifications?.triggers || DEFAULT_CAMPAIGN_RULES.notifications.triggers;
  const tSrc = src.notifications?.triggers || ({} as Partial<CampaignRulesConfig['notifications']['triggers']>);

  const approvalEnabled = src.approval?.enabled !== undefined
    ? Boolean(src.approval.enabled)
    : (legacy?.requireApproval !== undefined ? Boolean(legacy.requireApproval) : Boolean(base.approval?.enabled));

  const maxInside = src.door?.maxInside !== undefined
    ? Number(src.door.maxInside) || 50
    : (legacy?.maxCapacity !== undefined ? Number(legacy.maxCapacity) || 50 : base.door?.maxInside ?? 50);

  const engravingStations = Math.max(
    1,
    Math.min(6, Math.floor(Number(src.door?.engravingStations ?? base.door?.engravingStations ?? 1) || 1))
  );

  const notifyThreshold = src.queue?.notifyThreshold !== undefined
    ? Number(src.queue.notifyThreshold)
    : (legacy?.notifyThreshold !== undefined ? Number(legacy.notifyThreshold) : base.queue?.notifyThreshold ?? 10);

  const skippedTolerance = src.queue?.skippedTolerance !== undefined
    ? Number(src.queue.skippedTolerance)
    : (legacy?.skippedTolerance !== undefined ? Number(legacy.skippedTolerance) : base.queue?.skippedTolerance ?? 5);

  return {
    window: { ...DEFAULT_CAMPAIGN_RULES.window, ...(base.window || {}), ...(src.window || {}) },
    duplicateGuard: { ...DEFAULT_CAMPAIGN_RULES.duplicateGuard, ...(base.duplicateGuard || {}), ...(src.duplicateGuard || {}) },
    accessGate: { ...DEFAULT_CAMPAIGN_RULES.accessGate, ...(base.accessGate || {}), ...(src.accessGate || {}) },
    approval: {
      ...DEFAULT_CAMPAIGN_RULES.approval,
      ...(base.approval || {}),
      ...(src.approval || {}),
      enabled: approvalEnabled
    },
    capacity: { ...DEFAULT_CAMPAIGN_RULES.capacity, ...(base.capacity || {}), ...(src.capacity || {}) },
    door: {
      ...DEFAULT_CAMPAIGN_RULES.door,
      ...(base.door || {}),
      ...(src.door || {}),
      maxInside,
      engravingStations
    },
    queue: {
      ...DEFAULT_CAMPAIGN_RULES.queue,
      ...(base.queue || {}),
      ...(src.queue || {}),
      notifyThreshold,
      skippedTolerance
    },
    notifications: {
      triggers: {
        pass: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.pass, ...(tBase.pass || {}), ...(tSrc.pass || {}) },
        applicationReceived: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.applicationReceived, ...(tBase.applicationReceived || {}), ...(tSrc.applicationReceived || {}) },
        approved: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.approved, ...(tBase.approved || {}), ...(tSrc.approved || {}) },
        declined: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.declined, ...(tBase.declined || {}), ...(tSrc.declined || {}) },
        waitlist: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.waitlist, ...(tBase.waitlist || {}), ...(tSrc.waitlist || {}) },
        promoted: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.promoted, ...(tBase.promoted || {}), ...(tSrc.promoted || {}) },
        approaching: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.approaching, ...(tBase.approaching || {}), ...(tSrc.approaching || {}) },
        ready: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.ready, ...(tBase.ready || {}), ...(tSrc.ready || {}) },
        pickupReady: { ...(DEFAULT_CAMPAIGN_RULES.notifications.triggers.pickupReady || { enabled: true, email: true, wa: true }), ...(tBase.pickupReady || {}), ...(tSrc.pickupReady || {}) },
        expired: { ...DEFAULT_CAMPAIGN_RULES.notifications.triggers.expired, ...(tBase.expired || {}), ...(tSrc.expired || {}) }
      },
      reminder: {
        ...DEFAULT_CAMPAIGN_RULES.notifications.reminder,
        ...(base.notifications?.reminder || {}),
        ...(src.notifications?.reminder || {})
      }
    }
  };
}

export function evaluateRegistrationWindow(
  rules?: CampaignRulesConfig,
  nowMs = Date.now()
): { ok: true } | { ok: false; code: 'registration_paused' | 'not_open_yet' | 'registration_closed'; message: string } {
  if (rules?.window?.paused) {
    return {
      ok: false,
      code: 'registration_paused',
      message: rules.window.pausedMessage?.trim() || DEFAULT_CAMPAIGN_RULES.window.pausedMessage || 'Registration is temporarily paused.'
    };
  }
  if (!rules?.window?.enabled) return { ok: true };
  if (rules.window.openAt) {
    const openMs = Date.parse(rules.window.openAt);
    if (!Number.isNaN(openMs) && nowMs < openMs) {
      return {
        ok: false,
        code: 'not_open_yet',
        message: rules.window.beforeOpenMessage?.trim() || DEFAULT_CAMPAIGN_RULES.window.beforeOpenMessage
      };
    }
  }
  if (rules.window.closeAt) {
    const closeMs = Date.parse(rules.window.closeAt);
    if (!Number.isNaN(closeMs) && nowMs > closeMs) {
      return {
        ok: false,
        code: 'registration_closed',
        message: rules.window.afterCloseMessage?.trim() || DEFAULT_CAMPAIGN_RULES.window.afterCloseMessage
      };
    }
  }
  return { ok: true };
}

/**
 * Pure check for whether a campaign's scheduled Pre-Event Reminder is due to auto-fire now.
 * Fires once when nowMs >= (eventStartAt - hoursBefore) and before eventStartAt + 1 hour.
 */
export function isReminderDue(
  reminder?: CampaignRulesConfig['notifications']['reminder'],
  nowMs = Date.now()
): boolean {
  if (!reminder?.enabled || !reminder.eventStartAt || reminder.lastSentAt) return false;
  const startMs = Date.parse(reminder.eventStartAt);
  if (Number.isNaN(startMs)) return false;
  const hours = Math.max(1, Number(reminder.hoursBefore) || 24);
  const fireAtMs = startMs - hours * 3600 * 1000;
  return nowMs >= fireAtMs && nowMs <= startMs + 3600 * 1000;
}

export function evaluateAccessGate(
  rules?: CampaignRulesConfig,
  email = '',
  providedPasscode = ''
): { ok: true } | { ok: false; code: 'passcode_required' | 'domain_restricted'; message: string } {
  if (!rules?.accessGate?.enabled) return { ok: true };
  if (rules.accessGate.mode === 'passcode') {
    const expected = String(rules.accessGate.passcode || '').trim();
    if (expected && String(providedPasscode || '').trim().toLowerCase() !== expected.toLowerCase()) {
      return {
        ok: false,
        code: 'passcode_required',
        message: 'A valid invitation passcode is required to register for this campaign.'
      };
    }
  } else if (rules.accessGate.mode === 'email_domain') {
    const domains = String(rules.accessGate.allowedDomains || '')
      .split(/[,;\s]+/)
      .map(d => d.trim().toLowerCase().replace(/^@/, ''))
      .filter(Boolean);
    if (domains.length > 0) {
      const domain = String(email || '').trim().toLowerCase().split('@')[1] || '';
      if (!domains.includes(domain)) {
        return {
          ok: false,
          code: 'domain_restricted',
          message: `Registration is restricted to authorized email domains (${domains.map(d => `@${d}`).join(', ')}).`
        };
      }
    }
  }
  return { ok: true };
}

export function evaluateDoorHours(
  rules?: CampaignRulesConfig,
  now = new Date()
): { ok: true } | { ok: false; message: string } {
  if (!rules?.door?.doorHoursEnabled) return { ok: true };
  const parseMinutes = (hhmm?: string): number | null => {
    const m = String(hhmm || '').trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  };
  const openMin = parseMinutes(rules.door.doorOpenTime);
  const closeMin = parseMinutes(rules.door.doorCloseTime);
  if (openMin === null || closeMin === null) return { ok: true };
  const curMin = now.getHours() * 60 + now.getMinutes();
  const inWindow = closeMin >= openMin
    ? (curMin >= openMin && curMin <= closeMin)
    : (curMin >= openMin || curMin <= closeMin);
  if (!inWindow) {
    return {
      ok: false,
      message: `Door check-in is only active between ${rules.door.doorOpenTime} and ${rules.door.doorCloseTime}.`
    };
  }
  return { ok: true };
}

export interface AllowlistEntry {
  id: string;
  page_id: string;
  full_name: string;
  email: string;
  phone: string;
  phone_key: string;
  email_key: string;
  name_key: string;
  note?: string;
  extra_fields?: Record<string, string>;
  claimed_at?: string | null;
  submission_id?: string | null;
  created_at: string;
}

export type AllowlistMatchMode = 'phone' | 'email' | 'name' | 'any' | 'custom';

export function normalizeInviteName(raw: string): string {
  return String(raw || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function normalizeInviteEmail(raw: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function normalizeExtraFieldValue(raw: string): string {
  return String(raw || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Resolves either a built-in allowlist column (full_name, phone, email, note)
 * or any dynamic column inside entry.extra_fields (case-insensitive fallback).
 */
export function resolveAllowlistFieldValue(entry: AllowlistEntry, key: string): string {
  const k = String(key || '').trim();
  if (!k) return '';
  const lower = k.toLowerCase();
  if (lower === 'full_name' || lower === 'fullname') return String(entry.full_name || '').trim();
  if (lower === 'phone' || lower === 'whatsapp') return String(entry.phone || '').trim();
  if (lower === 'email') return String(entry.email || '').trim();
  if (lower === 'note') return String(entry.note || '').trim();

  const extras = entry.extra_fields;
  if (extras && typeof extras === 'object') {
    if (k in extras && extras[k]) return String(extras[k]).trim();
    const matchedKey = Object.keys(extras).find(ek => ek.trim().toLowerCase() === lower);
    if (matchedKey && extras[matchedKey]) return String(extras[matchedKey]).trim();
  }
  return '';
}

/** Collects all unique dynamic column names across a campaign's allowlist, preserving first-seen order. */
export function collectAllowlistColumns(entries: AllowlistEntry[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const entry of entries) {
    const extras = entry.extra_fields;
    if (!extras || typeof extras !== 'object') continue;
    for (const key of Object.keys(extras)) {
      const clean = String(key || '').trim();
      if (!clean) continue;
      const lower = clean.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        ordered.push(clean);
      }
    }
  }
  return ordered;
}

/**
 * Matches a visitor's verification input (single string or multi-field object) against
 * a campaign's seeded Allowlist entries using the configured matchBy rule (including custom columns like Employee ID).
 */
export function matchAllowlistEntry(
  entries: AllowlistEntry[],
  query: { value?: string; phone?: string; email?: string; fullName?: string },
  matchBy: AllowlistMatchMode = 'phone',
  customColumn?: string
): AllowlistEntry | null {
  if (!entries.length) return null;
  const rawVal = String(query.value || '').trim();
  const phoneCandidate = normalizeWhatsAppNumber(String(query.phone || rawVal));
  const emailCandidate = normalizeInviteEmail(String(query.email || rawVal));
  const nameCandidate = normalizeInviteName(String(query.fullName || rawVal));
  const customCandidate = normalizeExtraFieldValue(rawVal);

  const tryPhone = () => {
    if (!phoneCandidate || phoneCandidate.length < 7) return null;
    return entries.find(e => e.phone_key && e.phone_key === phoneCandidate) || null;
  };
  const tryEmail = () => {
    if (!emailCandidate || !emailCandidate.includes('@')) return null;
    return entries.find(e => e.email_key && e.email_key === emailCandidate) || null;
  };
  const tryName = () => {
    if (!nameCandidate || nameCandidate.length < 2) return null;
    return entries.find(e => e.name_key && e.name_key === nameCandidate) || null;
  };
  const tryCustomColumn = (colName: string) => {
    if (!customCandidate || !colName.trim()) return null;
    return entries.find(e => {
      const val = normalizeExtraFieldValue(resolveAllowlistFieldValue(e, colName));
      return Boolean(val) && val === customCandidate;
    }) || null;
  };
  const tryAnyCustom = () => {
    if (!customCandidate || customCandidate.length < 2) return null;
    return entries.find(e => {
      const extras = e.extra_fields;
      if (!extras || typeof extras !== 'object') return false;
      return Object.values(extras).some(v => normalizeExtraFieldValue(v) === customCandidate);
    }) || null;
  };

  if (matchBy === 'custom' && customColumn?.trim()) {
    return tryCustomColumn(customColumn.trim());
  }
  if (matchBy === 'phone') return tryPhone();
  if (matchBy === 'email') return tryEmail();
  if (matchBy === 'name') return tryName();
  // 'any' tries phone, then email, then custom column (if specified), then exact normalized name, then any extra column
  return tryPhone() || tryEmail() || (customColumn ? tryCustomColumn(customColumn) : null) || tryName() || tryAnyCustom();
}

/** Normalizes any international or Indonesian phone format to strict E.164 digits without leading zeros */
export function normalizeWhatsAppNumber(raw: string, defaultCountry = '62'): string {
  if (!raw) return '';
  let digits = String(raw).replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  digits = digits.replace(/\D/g, '');
  if (!digits) return '';

  // Local Indonesian format e.g. 0812... -> 62812...
  if (digits.startsWith('0')) {
    digits = defaultCountry + digits.slice(1);
  }
  // Missing country code e.g. 8123456789 (9 to 13 digits) -> 628123456789
  else if (digits.startsWith('8') && digits.length >= 9 && digits.length <= 13) {
    digits = defaultCountry + digits;
  }
  return digits;
}

/** Formats clean digits into an international display string e.g. +62 812-3456-7890 */
export function formatWhatsAppDisplay(raw: string): string {
  const norm = normalizeWhatsAppNumber(raw);
  if (!norm) return '';
  if (norm.startsWith('62') && norm.length >= 10) {
    const rest = norm.slice(2);
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 7);
    const p3 = rest.slice(7);
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ''}`;
  }
  return `+${norm}`;
}

/** Extracts phone or WhatsApp number from any guest answer object regardless of exact key casing */
const PHONE_KEY_REGEX = /whats\s?app|phone|telp|telepon|\bwa\b|mobile|hp\b/i;
export function extractPhoneNumber(formData: Record<string, any> = {}): string {
  if (!formData || typeof formData !== 'object') return '';
  if (formData.phone) return String(formData.phone);
  if (formData.whatsapp) return String(formData.whatsapp);
  for (const [key, val] of Object.entries(formData)) {
    if (val && PHONE_KEY_REGEX.test(key)) {
      return String(val);
    }
  }
  return '';
}

/** In-memory buffer of recent outgoing notifications for live audit */
const recentWaLogs: WhatsAppLogEntry[] = [];

export function recordWaLog(entry: Omit<WhatsAppLogEntry, 'id' | 'timestamp'>) {
  recentWaLogs.push({
    ...entry,
    id: 'walog_' + Math.random().toString(36).substring(2, 10),
    timestamp: new Date().toISOString()
  });
  if (recentWaLogs.length > 200) recentWaLogs.shift();
}

export function getWaLogs(pageId?: string): WhatsAppLogEntry[] {
  if (!pageId) return [...recentWaLogs].reverse().slice(0, 30);
  return recentWaLogs.filter(l => !l.pageId || l.pageId === pageId).reverse().slice(0, 30);
}

/** Generate direct WhatsApp URL payload and normalized numbers */
export function generateWaLinkPayload(pageId: string, phoneNumber?: string) {
  const norm = normalizeWhatsAppNumber(phoneNumber || '');
  return {
    cleanPhone: norm,
    formattedDisplay: formatWhatsAppDisplay(norm),
    directLink: norm ? `https://wa.me/${norm}` : '',
    generatedAt: new Date().toISOString()
  };
}

/** Formats template string with dynamic values */
export function renderTemplate(template: string, vars: Record<string, any>): string {
  let output = template;
  for (const [key, value] of Object.entries(vars)) {
    const pattern = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    output = output.replace(pattern, String(value ?? ''));
  }
  return output;
}

type BaileysDispatcher = (pageId: string, phone: string, text: string) => Promise<{ success: boolean; error?: string; messageId?: string; [key: string]: any }>;
let globalBaileysDispatcher: BaileysDispatcher | null = null;

export function setBaileysDispatcher(dispatcher: BaileysDispatcher | null) {
  globalBaileysDispatcher = dispatcher;
}

/**
 * Dispatch or log WhatsApp notification.
 * Works seamlessly via Linked WhatsApp Web (Baileys), Cloud Gateway (Fonnte/Wablas/Meta), or direct link.
 */
export async function sendWhatsAppNotification(
  phone: string,
  text: string,
  meta?: Record<string, any>
): Promise<boolean> {
  const cleanPhone = normalizeWhatsAppNumber(phone);
  if (!cleanPhone || cleanPhone.length < 8) {
    console.warn(`[sendWhatsAppNotification] Invalid recipient phone number provided: "${phone}"`);
    recentWaLogs.push({
      id: 'walog_' + Math.random().toString(36).substring(2, 10),
      pageId: meta?.pageId,
      phone: phone || '(empty)',
      text,
      event: meta?.event || 'notification',
      status: 'failed',
      error: 'Invalid phone number format (min 8 digits required, e.g. 0812... or +62...)',
      timestamp: new Date().toISOString()
    });
    return false;
  }

  console.log(`\n================== [WHATSAPP OUTGOING NOTIFICATION] ==================`);
  console.log(`To: +${cleanPhone} (${formatWhatsAppDisplay(cleanPhone)})`);
  console.log(`Message:\n${text}`);
  if (meta) console.log(`Context:`, meta);
  console.log(`======================================================================\n`);

  let status: 'sent' | 'delivered' | 'failed' = 'sent';
  let deliveryError: string | undefined = undefined;

  // 1. Try Baileys Linked Device Dispatcher first (Zero Cost Direct)
  if (globalBaileysDispatcher) {
    const pageId = meta?.pageId || 'default';
    try {
      const baileysRes = await globalBaileysDispatcher(pageId, cleanPhone, text);
      if (baileysRes && baileysRes.success) {
        status = 'delivered';
        const logEntry: WhatsAppLogEntry = {
          id: 'walog_' + Math.random().toString(36).substring(2, 10),
          pageId: meta?.pageId,
          phone: cleanPhone,
          text,
          event: meta?.event || 'notification',
          status: 'delivered',
          timestamp: new Date().toISOString()
        };
        recentWaLogs.push(logEntry);
        if (recentWaLogs.length > 200) recentWaLogs.shift();
        return true;
      } else if (baileysRes && !baileysRes.success) {
        status = 'failed';
        deliveryError = baileysRes.error || 'Linked WhatsApp device is not connected';
        console.warn(`[WA-GATEWAY] Baileys dispatch failed for page "${pageId}": ${deliveryError}`);
      }
    } catch (bErr: any) {
      console.warn('[QueueManager] Baileys dispatch exception:', bErr?.message);
    }
  }

  // 2. If a WhatsApp Gateway webhook or URL is configured
  const gatewayUrl = meta?.gatewayUrl || (typeof process !== 'undefined' ? process.env.WA_GATEWAY_URL : undefined);
  const apiToken = meta?.apiToken || (typeof process !== 'undefined' ? process.env.WA_GATEWAY_TOKEN : undefined);
  const provider = meta?.provider || 'direct_sender';

  if (gatewayUrl) {
    try {
      let headers: Record<string, string> = { 'Content-Type': 'application/json' };
      let body: any = {};

      if (gatewayUrl.includes('api.fonnte.com') || provider === 'fonnte') {
        if (apiToken) headers['Authorization'] = apiToken.trim();
        body = { target: cleanPhone, message: text };
      } else if (gatewayUrl.includes('wablas.com') || provider === 'wablas') {
        if (apiToken) headers['Authorization'] = apiToken.trim();
        body = { phone: cleanPhone, message: text };
      } else if (gatewayUrl.includes('graph.facebook.com') || provider === 'meta_cloud') {
        if (apiToken) headers['Authorization'] = apiToken.startsWith('Bearer ') ? apiToken : `Bearer ${apiToken.trim()}`;
        body = {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: cleanPhone,
          type: 'text',
          text: { preview_url: false, body: text }
        };
      } else {
        if (apiToken) headers['Authorization'] = apiToken.startsWith('Bearer ') ? apiToken : `Bearer ${apiToken.trim()}`;
        body = { phone: cleanPhone, target: cleanPhone, to: cleanPhone, message: text, text, ...meta };
      }

      const res = await fetch(gatewayUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      const resText = await res.text();
      let resJson: any = null;
      try {
        resJson = JSON.parse(resText);
      } catch {
        // Not JSON
      }

      if (!res.ok) {
        status = 'failed';
        const errorDetail = resJson?.message || resJson?.reason || resJson?.error?.message || resText.slice(0, 150);
        deliveryError = `Gateway returned HTTP ${res.status}: ${errorDetail}`;
        console.warn(`[QueueManager] Gateway dispatch error (${res.status}):`, deliveryError);
      } else if (resJson) {
        // Providers like Fonnte return HTTP 200 with { status: false, reason: "device disconnect" }
        if (resJson.status === false || resJson.success === false) {
          status = 'failed';
          deliveryError = resJson.reason || resJson.message || resJson.error || 'Gateway rejected message dispatch';
          console.warn('[QueueManager] Gateway returned rejection:', deliveryError);
        } else {
          status = 'delivered';
        }
      } else {
        status = 'delivered';
      }
    } catch (e: any) {
      status = 'failed';
      deliveryError = e?.message || String(e);
      console.warn('[QueueManager] Gateway dispatch exception:', deliveryError);
    }
  } else if (status !== 'failed') {
    // Direct WhatsApp mode: Recorded as sent / available for 1-tap wa.me link
    status = 'sent';
  }

  // Record into audit log
  const logEntry: WhatsAppLogEntry = {
    id: 'walog_' + Math.random().toString(36).substring(2, 10),
    pageId: meta?.pageId,
    phone: cleanPhone,
    text,
    event: meta?.event || 'notification',
    status,
    error: deliveryError,
    timestamp: new Date().toISOString()
  };
  recentWaLogs.push(logEntry);
  if (recentWaLogs.length > 200) recentWaLogs.shift();

  return status !== 'failed';
}

export interface ServiceQueueCandidate {
  id: string;
  status?: string | null;
  queue_status?: string | null;
  checked_in_at?: string | null;
  checked_out_at?: string | null;
  queue_number?: number | null;
  created_at?: string | null;
  duplicate_of?: string | null;
  form_data?: Record<string, any> | string | null;
}

function rowHasEngravingItems(row: ServiceQueueCandidate): boolean {
  const rawForm = row?.form_data;
  const fd = typeof rawForm === 'string'
    ? (() => { try { return JSON.parse(rawForm); } catch { return {}; } })()
    : (rawForm || {});
  const items = fd?.['Engraving Order'];
  if (Array.isArray(items)) return items.length > 0;
  if (typeof items === 'string' && items.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(items);
      return Array.isArray(parsed) && parsed.length > 0;
    } catch { return false; }
  }
  return false;
}

export interface ServiceStationSlot {
  id: string;
  label: string;
}

export interface ServiceEngravingAssignment {
  rowId: string;
  stationId: string;
  stationLabel: string;
  needsStatusPromotion: boolean;
}

/**
 * Pure FIFO per-station auto-assignment for Drop-Off & Pickup (Engraving) service queues.
 * Automatically fills active gate scanner stations (e.g. Tab 1..Tab 4) in FIFO order:
 * - Orders #1..#N are assigned to stations 1..N automatically.
 * - When a station finishes an order (Ready / Pick Up), its freed slot claims the oldest
 *   waiting `admitted` order immediately.
 */
export function assignServiceEngravingStations(
  rows: ReadonlyArray<ServiceQueueCandidate>,
  stationsInput: ReadonlyArray<ServiceStationSlot>,
  opts: { isServiceFlow?: boolean; preferredStationId?: string | null; allowZeroStations?: boolean } = {}
): ServiceEngravingAssignment[] {
  if (opts.allowZeroStations && (!Array.isArray(stationsInput) || stationsInput.length === 0)) {
    return [];
  }
  const stations: ServiceStationSlot[] = Array.isArray(stationsInput) && stationsInput.length > 0
    ? stationsInput.slice(0, 12)
    : [{ id: 'station-1', label: 'Station 1' }];

  const eligible = rows.filter(r => {
    if (!r || !r.id) return false;
    if (String(r.status || '').toLowerCase() === 'declined') return false;
    if (r.duplicate_of) return false;
    if (!r.checked_in_at || r.checked_out_at) return false;
    return Boolean(opts.isServiceFlow) || rowHasEngravingItems(r);
  });

  const timeMs = (iso?: string | null) => {
    if (!iso) return Number.MAX_SAFE_INTEGER;
    const ms = Date.parse(iso);
    return Number.isNaN(ms) ? Number.MAX_SAFE_INTEGER : ms;
  };
  const sortFifo = (a: ServiceQueueCandidate, b: ServiceQueueCandidate) =>
    timeMs(a.checked_in_at) - timeMs(b.checked_in_at) ||
    (Number(a.queue_number) || 999999) - (Number(b.queue_number) || 999999) ||
    timeMs(a.created_at) - timeMs(b.created_at);

  const validStationIds = new Set(stations.map(s => s.id));
  const engravingRows = eligible
    .filter(r => String(r.queue_status || '').toLowerCase() === 'engraving')
    .sort(sortFifo);
  const admittedRows = eligible
    .filter(r => String(r.queue_status || '').toLowerCase() === 'admitted')
    .sort(sortFifo);

  const busyStationIds = new Set<string>();
  const untaggedEngravingRows: ServiceQueueCandidate[] = [];
  for (const row of engravingRows) {
    const rawForm = row.form_data;
    const fd = typeof rawForm === 'string'
      ? (() => { try { return JSON.parse(rawForm); } catch { return {}; } })()
      : (rawForm || {});
    const stId = String(fd?._assigned_station_id || '').trim();
    if (stId && validStationIds.has(stId) && !busyStationIds.has(stId)) {
      busyStationIds.add(stId);
    } else {
      untaggedEngravingRows.push(row);
    }
  }

  let freeStations = stations.filter(s => !busyStationIds.has(s.id));
  const pref = String(opts.preferredStationId || '').trim();
  if (pref) {
    const prefIdx = freeStations.findIndex(s => s.id === pref);
    if (prefIdx > 0) {
      const [picked] = freeStations.splice(prefIdx, 1);
      freeStations = [picked, ...freeStations];
    }
  }

  const assignments: ServiceEngravingAssignment[] = [];

  for (const row of untaggedEngravingRows) {
    const slot = freeStations.shift();
    if (!slot) break;
    assignments.push({
      rowId: String(row.id),
      stationId: slot.id,
      stationLabel: slot.label,
      needsStatusPromotion: false
    });
  }

  for (const row of admittedRows) {
    const slot = freeStations.shift();
    if (!slot) break;
    assignments.push({
      rowId: String(row.id),
      stationId: slot.id,
      stationLabel: slot.label,
      needsStatusPromotion: true
    });
  }

  return assignments;
}

/**
 * Pure FIFO multi-station promoter for Drop-Off & Pickup (Engraving) service queues.
 * Keeps up to `stations` (1..12) dropped-off guests actively in `queue_status = 'engraving'`
 * ordered by earliest drop-off (`checked_in_at ASC`, then `queue_number ASC`, then `created_at ASC`).
 */
export function pickNextServiceEngravingIds(
  rows: ReadonlyArray<ServiceQueueCandidate>,
  opts: { stations?: number; isServiceFlow?: boolean } = {}
): string[] {
  const stationCount = Math.max(1, Math.min(12, Math.floor(Number(opts.stations) || 1)));
  const slots: ServiceStationSlot[] = Array.from({ length: stationCount }, (_, i) => ({
    id: `station-${i + 1}`,
    label: `Station ${i + 1}`
  }));
  return assignServiceEngravingStations(rows, slots, { isServiceFlow: opts.isServiceFlow })
    .filter(a => a.needsStatusPromotion)
    .map(a => a.rowId);
}
