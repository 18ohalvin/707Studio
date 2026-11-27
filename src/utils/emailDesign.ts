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
    key: 'ready',
    label: 'Turn Ready Alert',
    shortLabel: 'Turn Ready',
    triggerHint: 'Sent when a queued guest is called to enter at the door.',
    showCtaAndPdf: true,
    showPdfCard: false
  }
];

/**
 * Returns only the email stages relevant to the current campaign type:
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
      ? EMAIL_VARIANTS[0]
      : {
          key: 'pass',
          label: 'Confirmation Email',
          shortLabel: 'Confirmation',
          triggerHint: 'Sent automatically when a guest submits the form.',
          showCtaAndPdf: false,
          showPdfCard: false
        },
    EMAIL_VARIANTS[1]
  ];

  if (isQueueCampaign) {
    list.push(EMAIL_VARIANTS[2]);
  }

  return list;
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
  ready: {
    enabled: false,
    subject: "It's your turn to enter: {{campaign}}",
    heading: "It's Your Turn to Enter!",
    body: 'Hi {{name}}, your turn has arrived for {{campaign}}. Please proceed to the entrance area now and present your live pass to the door staff.',
    footer: 'Please proceed to the entrance promptly. Present your pass on screen at the door.',
    bannerUrl: '',
    includeLiveTrackingButton: true,
    liveTrackingButtonLabel: 'VIEW LIVE QUEUE'
  }
};

export function cloneEmailDesign(
  raw?: Partial<CampaignEmailDesignConfig> | null
): CampaignEmailDesignConfig {
  const active: EmailTemplateVariantKey =
    raw?.activeVariant === 'applicationReceived' || raw?.activeVariant === 'ready'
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
    ready: {
      ...DEFAULT_EMAIL_DESIGN.ready,
      ...(raw?.ready || {})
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
