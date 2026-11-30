import type {
  ActivationPage,
  CampaignEmailDesignConfig,
  CampaignGoal,
  EmailTemplateDesign,
  EmailTemplateVariantKey
} from '../types/editor.ts';

export const EMAIL_ARTBOARD_WIDTH = 393;

export function isCompanionPage(page: Pick<ActivationPage, 'kind'> | null | undefined): boolean {
  return page?.kind === 'ticket' || page?.kind === 'email';
}

export interface EmailVariantMeta {
  key: EmailTemplateVariantKey;
  label: string;
  shortLabel: string;
  triggerHint: string;
  showCtaAndPdf: boolean;
  showPdfCard: boolean;
}

export const EMAIL_VARIANT_KEYS: ReadonlyArray<EmailTemplateVariantKey> = [
  'pass',
  'applicationReceived',
  'declined',
  'waitlist',
  'promoted',
  'ready',
  'reminder'
];

export function isValidEmailVariant(raw: unknown): raw is EmailTemplateVariantKey {
  return typeof raw === 'string' && EMAIL_VARIANT_KEYS.includes(raw as EmailTemplateVariantKey);
}

export const EMAIL_VARIANTS: ReadonlyArray<EmailVariantMeta> = [
  {
    key: 'pass',
    label: 'Ticket & Pass Email',
    shortLabel: 'Ticket & Pass',
    triggerHint: 'Sent automatically when a guest registers or is approved.',
    showCtaAndPdf: true,
    showPdfCard: true
  },
  {
    key: 'applicationReceived',
    label: 'Application Received',
    shortLabel: 'App Received',
    triggerHint: 'Sent immediately on curated / approval-required campaigns.',
    showCtaAndPdf: false,
    showPdfCard: false
  },
  {
    key: 'declined',
    label: 'Not Selected / Declined',
    shortLabel: 'Declined',
    triggerHint: 'Sent politely when a curated applicant is not selected.',
    showCtaAndPdf: false,
    showPdfCard: false
  },
  {
    key: 'waitlist',
    label: 'Waitlist Confirmation',
    shortLabel: 'Waitlist',
    triggerHint: 'Sent when capacity is full and a guest joins the waitlist.',
    showCtaAndPdf: false,
    showPdfCard: false
  },
  {
    key: 'promoted',
    label: 'Waitlist Promoted',
    shortLabel: 'Promoted',
    triggerHint: 'Sent with their official QR pass when a spot opens up.',
    showCtaAndPdf: true,
    showPdfCard: true
  },
  {
    key: 'ready',
    label: 'Turn Ready Alert',
    shortLabel: 'Turn Ready',
    triggerHint: 'Sent when a queued guest is called to enter at the door.',
    showCtaAndPdf: true,
    showPdfCard: false
  },
  {
    key: 'reminder',
    label: 'Pre-Event Reminder',
    shortLabel: 'Reminder',
    triggerHint: 'Sent before doors open with the guest QR pass re-attached.',
    showCtaAndPdf: true,
    showPdfCard: true
  }
];

const EMAIL_VARIANT_MAP: Record<EmailTemplateVariantKey, EmailVariantMeta> = Object.fromEntries(
  EMAIL_VARIANTS.map(v => [v.key, v])
) as Record<EmailTemplateVariantKey, EmailVariantMeta>;

/**
 * Returns the core email stages relevant to the current campaign type:
 * - Hides `Turn Ready` on non-Live-Queue campaigns.
 * - Adapts `Ticket & Pass` → `Confirmation` on plain forms / raffles without a Pass or Ticket PDF.
 */
export function getContextualEmailVariants(
  pages: ReadonlyArray<ActivationPage>,
  goal?: CampaignGoal
): EmailVariantMeta[] {
  const funnelPages = (pages || []).filter(p => p && p.kind !== 'ticket' && p.kind !== 'email');
  const hasQueueWidget = funnelPages.some(p =>
    (p.widget_tree || []).some(w => !w.isHidden && w.type === 'LiveQueuePass')
  );
  const hasEPassWidget = funnelPages.some(p =>
    (p.widget_tree || []).some(w => !w.isHidden && w.type === 'GuestEPass')
  );
  const hasTicketPdf = (pages || []).some(p => p && p.kind === 'ticket');

  const isQueueCampaign = goal === 'queue' || hasQueueWidget;
  const hasPassOrTicket = goal === 'ticketing' || isQueueCampaign || hasEPassWidget || hasTicketPdf;

  const list: EmailVariantMeta[] = [
    hasPassOrTicket
      ? EMAIL_VARIANT_MAP.pass
      : {
          key: 'pass',
          label: 'Confirmation Email',
          shortLabel: 'Confirmation',
          triggerHint: 'Sent automatically when a guest submits the form.',
          showCtaAndPdf: false,
          showPdfCard: false
        },
    EMAIL_VARIANT_MAP.applicationReceived
  ];

  if (isQueueCampaign) {
    list.push(EMAIL_VARIANT_MAP.ready);
  }

  return list;
}

/**
 * Returns ALL campaign email templates designable inside Email Studio,
 * adapting `Ticket & Pass` → `Confirmation` for plain form campaigns.
 */
export function getAllStudioEmailVariants(
  pages: ReadonlyArray<ActivationPage>,
  goal?: CampaignGoal
): EmailVariantMeta[] {
  const core = getContextualEmailVariants(pages, goal);
  const passMeta = core[0];
  return [
    passMeta,
    EMAIL_VARIANT_MAP.applicationReceived,
    EMAIL_VARIANT_MAP.declined,
    EMAIL_VARIANT_MAP.waitlist,
    EMAIL_VARIANT_MAP.promoted,
    EMAIL_VARIANT_MAP.ready,
    EMAIL_VARIANT_MAP.reminder
  ];
}

export const EMAIL_VARIABLE_TOKENS: ReadonlyArray<{
  key: string;
  token: string;
  label: string;
  sample: string;
}> = [
  { key: 'name', token: '{{name}}', label: 'Guest Name', sample: 'Sarah Jenkins' },
  { key: 'campaign', token: '{{campaign}}', label: 'Campaign', sample: '707 Event' },
  { key: 'queue_number', token: '{{queue_number}}', label: 'Queue #', sample: '#042' },
  { key: 'access_id', token: '{{access_id}}', label: 'Access ID', sample: '707-K92F' }
];

export const DEFAULT_EMAIL_DESIGN: CampaignEmailDesignConfig = {
  activeVariant: 'pass',
  pass: {
    enabled: true,
    subject: 'Your 707 ticket for {{campaign}}',
    heading: 'Your ticket',
    body: 'Hi {{name}}, your e-ticket is attached to this email as a PDF. Track your live status and present your pass at the door.',
    footer: 'Keep this email. Your ticket is the attached PDF.',
    bannerUrl: '',
    includeLiveTrackingButton: true,
    liveTrackingButtonLabel: 'VIEW LIVE PASS'
  },
  applicationReceived: {
    enabled: false,
    subject: 'Application received — {{campaign}}',
    heading: 'Application received.',
    body: "Thanks for registering for {{campaign}}.\nOur team will review all submissions and curate the final participant list. If selected, you'll receive an official invitation and event details via email or WhatsApp.\n\nPlease keep an eye on your inbox.",
    footer: 'No ticket or QR code has been issued yet. If selected, you will receive your official pass separately.',
    bannerUrl: '',
    includeLiveTrackingButton: false,
    liveTrackingButtonLabel: ''
  },
  declined: {
    enabled: false,
    subject: 'Update on your application — {{campaign}}',
    heading: 'Thank you for applying.',
    body: "Thank you for your interest in {{campaign}}.\nDue to limited capacity, we aren't able to offer you a spot this time. We truly appreciate your support and hope to welcome you at our next activation.",
    footer: 'Thank you for being part of the 707 community.',
    bannerUrl: '',
    includeLiveTrackingButton: false,
    liveTrackingButtonLabel: ''
  },
  waitlist: {
    enabled: false,
    subject: "You're on the waitlist for {{campaign}}",
    heading: 'You are on the waitlist.',
    body: 'Hi {{name}}, {{campaign}} is full right now. You are on the waitlist, and we will email you your ticket the moment a spot opens up.',
    footer: 'No action needed. This is not a ticket yet — wait for your confirmation email.',
    bannerUrl: '',
    includeLiveTrackingButton: false,
    liveTrackingButtonLabel: ''
  },
  promoted: {
    enabled: false,
    subject: 'A spot opened up: your 707 ticket for {{campaign}}',
    heading: 'A spot opened up.',
    body: 'Good news {{name}}, you are off the waitlist for {{campaign}}! Your official QR e-ticket is attached to this email as a PDF. Present your pass at the door.',
    footer: 'Keep this email. Your ticket is the attached PDF.',
    bannerUrl: '',
    includeLiveTrackingButton: true,
    liveTrackingButtonLabel: 'VIEW LIVE PASS'
  },
  ready: {
    enabled: false,
    subject: "It's your turn to enter: {{campaign}}",
    heading: "It's Your Turn to Enter!",
    body: 'Hi {{name}}, your turn has arrived for {{campaign}}. Please proceed to the entrance area now and present your live pass to the door staff.',
    footer: 'Please proceed to the entrance promptly. Present your pass on screen at the door.',
    bannerUrl: '',
    includeLiveTrackingButton: true,
    liveTrackingButtonLabel: 'VIEW LIVE QUEUE'
  },
  reminder: {
    enabled: false,
    subject: 'Reminder: {{campaign}} is coming up',
    heading: 'See you soon.',
    body: 'Friendly reminder that {{campaign}} is coming up soon. Keep your official QR pass ready for fast check-in at the door.',
    footer: 'Your official QR e-ticket is attached to this email.',
    bannerUrl: '',
    includeLiveTrackingButton: true,
    liveTrackingButtonLabel: 'VIEW LIVE PASS'
  }
};

export function cloneEmailDesign(
  raw?: Partial<CampaignEmailDesignConfig> | null
): CampaignEmailDesignConfig {
  const active: EmailTemplateVariantKey = isValidEmailVariant(raw?.activeVariant)
    ? raw.activeVariant
    : 'pass';

  return {
    activeVariant: active,
    pass: {
      ...DEFAULT_EMAIL_DESIGN.pass,
      ...(raw?.pass || {})
    },
    applicationReceived: {
      ...DEFAULT_EMAIL_DESIGN.applicationReceived,
      ...(raw?.applicationReceived || {})
    },
    declined: {
      ...DEFAULT_EMAIL_DESIGN.declined,
      ...(raw?.declined || {})
    },
    waitlist: {
      ...DEFAULT_EMAIL_DESIGN.waitlist,
      ...(raw?.waitlist || {})
    },
    promoted: {
      ...DEFAULT_EMAIL_DESIGN.promoted,
      ...(raw?.promoted || {})
    },
    ready: {
      ...DEFAULT_EMAIL_DESIGN.ready,
      ...(raw?.ready || {})
    },
    reminder: {
      ...DEFAULT_EMAIL_DESIGN.reminder,
      ...(raw?.reminder || {})
    }
  };
}

export function resolveEmailDesign(
  page?: ActivationPage | null
): CampaignEmailDesignConfig {
  return cloneEmailDesign(page?.page_settings?.emailDesign);
}

export function getEmailVariantTemplate(
  design: CampaignEmailDesignConfig,
  variant: EmailTemplateVariantKey
): EmailTemplateDesign {
  return design[variant] || DEFAULT_EMAIL_DESIGN[variant];
}

export function renderEmailPreviewText(
  template: string | undefined,
  vars: { campaignTitle?: string; guestName?: string; queueNumber?: string; accessId?: string }
): string {
  if (!template) return '';
  const map: Record<string, string> = {
    name: vars.guestName || 'Sarah Jenkins',
    fullName: vars.guestName || 'Sarah Jenkins',
    campaign: vars.campaignTitle || '707 Event',
    queue_number: vars.queueNumber || '#042',
    access_id: vars.accessId || '707-K92F',
    link: 'https://events.707.co.id/pass/707-K92F'
  };
  return template.replace(/\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (_, key) => {
    return map[key] !== undefined ? map[key] : '';
  });
}

export function recommendedVariantsForGoal(goal: CampaignGoal): EmailTemplateVariantKey[] {
  if (goal === 'queue') return ['pass', 'ready', 'applicationReceived'];
  if (goal === 'ticketing') return ['pass', 'applicationReceived'];
  if (goal === 'raffle' || goal === 'form') return ['applicationReceived', 'pass'];
  return ['pass', 'applicationReceived', 'ready'];
}

export function defaultEmailPage(opts?: {
  brand_id?: string;
  brand_slug?: string;
  slug?: string;
  emailDesign?: Partial<CampaignEmailDesignConfig>;
}): ActivationPage {
  const now = new Date().toISOString();
  return {
    id: `email_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    kind: 'email',
    brand_id: opts?.brand_id || 'brand_707',
    brand_slug: opts?.brand_slug || '707',
    title: 'Guest Email',
    page_name: 'Guest Email',
    is_custom_name: true,
    slug: opts?.slug || `email-${Date.now().toString(36)}`,
    status: 'draft',
    current_version: 1,
    widget_tree: [],
    page_settings: {
      seoTitle: 'Guest Email',
      seoDescription: 'Confirmation & notification email design',
      theme: 'the-707-standard',
      emailDesign: cloneEmailDesign(opts?.emailDesign)
    },
    created_at: now,
    updated_at: now
  };
}
