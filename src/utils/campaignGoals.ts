import type { ActivationPage, CampaignGoal, EventConfig, WidgetItem } from '../types/editor.ts';
import { defaultTicketWidgets } from '../components/editor/ticket/ticketFields.ts';
import { createDefaultMenuCatalogProps } from './menuCatalogDefaults.ts';

export interface CampaignGoalPreset {
  id: CampaignGoal;
  label: string;
  shortLabel: string;
  tagline: string;
  stepsPreview: string[];
  hasStarterFlow: boolean;
}

export const CAMPAIGN_GOAL_PRESETS: CampaignGoalPreset[] = [
  {
    id: 'ticketing',
    label: 'Event Ticketing / RSVP',
    shortLabel: 'Ticketing',
    tagline: 'Register guests, issue QR E-Pass & downloadable PDF ticket.',
    stepsPreview: ['Cover', 'Registration', 'E-Pass', 'PDF Ticket'],
    hasStarterFlow: true
  },
  {
    id: 'invite_only',
    label: 'VIP / Invite-Only',
    shortLabel: 'Invite-Only',
    tagline: 'Check WhatsApp, email, or name against your uploaded guest list before unlocking the form.',
    stepsPreview: ['Cover', 'Invite Check', 'RSVP Form', 'E-Pass'],
    hasStarterFlow: true
  },
  {
    id: 'queue',
    label: 'Live Queue / Store Drop',
    shortLabel: 'Live Queue',
    tagline: 'Collect guest contact & issue a real-time numbered queue pass.',
    stepsPreview: ['Cover', 'Check-in Form', 'Queue Pass'],
    hasStarterFlow: true
  },
  {
    id: 'fnb_popup',
    label: 'F&B Pop-Up Queue + Menu',
    shortLabel: 'F&B Pop-Up',
    tagline: 'Hybrid queue pass with live menu catalog, guest wishlists, and real-time sold-out sync.',
    stepsPreview: ['Cover', 'Menu Catalog', 'Join Queue', 'Queue Pass'],
    hasStarterFlow: true
  },
  {
    id: 'raffle',
    label: 'Raffle / Product Drop',
    shortLabel: 'Raffle',
    tagline: 'Capture size/entry details and confirm raffle participation.',
    stepsPreview: ['Drop Cover', 'Raffle Entry', 'Confirmed'],
    hasStarterFlow: true
  },
  {
    id: 'form',
    label: 'Form / Survey / Lead',
    shortLabel: 'Form',
    tagline: 'Collect guest info, choices, or documents with a thank-you end.',
    stepsPreview: ['Intro', 'Form', 'Thank You'],
    hasStarterFlow: true
  },
  {
    id: 'announcement',
    label: 'Announcement / Link',
    shortLabel: 'Announcement',
    tagline: 'Single-page poster, countdown, or button linking to a web page.',
    stepsPreview: ['Poster + Button'],
    hasStarterFlow: true
  },
  {
    id: 'auto',
    label: 'Blank Canvas',
    shortLabel: 'Blank Canvas',
    tagline: 'Start freeform — launch checks adapt automatically to what you build.',
    stepsPreview: ['Blank Page'],
    hasStarterFlow: false
  }
];

const GOAL_ID_OVERRIDES: Record<CampaignGoal, { label: string; shortLabel: string; tagline: string }> = {
  ticketing: {
    label: 'Tiket Acara / RSVP',
    shortLabel: 'Tiket',
    tagline: 'Daftarkan tamu, terbitkan tiket QR, dan PDF siap unduh.'
  },
  invite_only: {
    label: 'VIP / Khusus Undangan',
    shortLabel: 'Undangan',
    tagline: 'Cek WhatsApp, email, atau nama dari daftar undangan sebelum membuka formulir.'
  },
  queue: {
    label: 'Antrean Live / Toko',
    shortLabel: 'Antrean Live',
    tagline: 'Catat data tamu dan berikan nomor antrean langsung.'
  },
  fnb_popup: {
    label: 'Pop-Up F&B + Katalog Menu',
    shortLabel: 'Pop-Up F&B',
    tagline: 'Antrean live dengan katalog menu, wishlist tamu, dan status sold-out real-time.'
  },
  raffle: {
    label: 'Undian / Rilis Produk',
    shortLabel: 'Undian',
    tagline: 'Kumpulkan pilihan ukuran dan data peserta undian.'
  },
  form: {
    label: 'Formulir / Survei',
    shortLabel: 'Formulir',
    tagline: 'Kumpulkan data, pilihan, atau dokumen dengan halaman terima kasih.'
  },
  announcement: {
    label: 'Pengumuman / Link',
    shortLabel: 'Pengumuman',
    tagline: 'Poster satu halaman, hitung mundur, atau tombol ke link luar.'
  },
  auto: {
    label: 'Kanvas Kosong',
    shortLabel: 'Kanvas Kosong',
    tagline: 'Mulai bebas — pengecekan otomatis menyesuaikan isi halamanmu.'
  }
};

export function getCampaignGoalPreset(goal?: CampaignGoal, isId = false): CampaignGoalPreset {
  const base = CAMPAIGN_GOAL_PRESETS.find(p => p.id === goal) || CAMPAIGN_GOAL_PRESETS[CAMPAIGN_GOAL_PRESETS.length - 1];
  if (!isId) return base;
  const ov = GOAL_ID_OVERRIDES[base.id];
  return ov ? { ...base, ...ov } : base;
}

/**
 * Smartly infers what kind of activation a campaign is trying to accomplish
 * from its current widgets (used when CampaignGoal is unset or set to 'auto').
 */
export function inferCampaignGoal(pages: ReadonlyArray<ActivationPage>): CampaignGoal {
  const funnelPages = (pages || []).filter(p => p && p.kind !== 'ticket' && p.kind !== 'email');
  let hasEPass = false;
  let hasVerification = false;
  let hasQueuePass = false;
  let hasMenuCatalog = false;
  let hasRaffleForm = false;
  let hasFormOrInput = false;
  let hasCountdownOrLink = false;

  for (const page of funnelPages) {
    for (const w of page.widget_tree || []) {
      if (!w || w.isHidden) continue;
      if (w.type === 'AccessVerification') hasVerification = true;
      if (w.type === 'GuestEPass') hasEPass = true;
      if (w.type === 'LiveQueuePass') hasQueuePass = true;
      if (w.type === 'MenuCatalog') hasMenuCatalog = true;
      if (w.type === 'RaffleForm') hasRaffleForm = true;
      if (
        w.type === 'RegistrationForm' ||
        w.type === 'RsvpForm' ||
        w.type === 'DocumentUpload' ||
        w.type === 'MultipleChoice'
      ) {
        hasFormOrInput = true;
      }
      if (
        w.type === 'CountdownTimer' ||
        (w.type === 'ActionButton' && (w.props?.actionType === 'link' || w.props?.actionType === 'modal'))
      ) {
        hasCountdownOrLink = true;
      }
    }
  }

  if (hasVerification) return 'invite_only';
  if (hasMenuCatalog && hasQueuePass) return 'fnb_popup';
  if (hasEPass) return 'ticketing';
  if (hasQueuePass) return 'queue';
  if (hasRaffleForm) return 'raffle';
  if (hasFormOrInput) return 'form';
  if (funnelPages.length === 1 && hasCountdownOrLink) return 'announcement';
  return 'auto';
}

export function resolveEffectiveCampaignGoal(
  explicitGoal: CampaignGoal | undefined,
  pages: ReadonlyArray<ActivationPage>
): {
  explicit: CampaignGoal;
  effective: CampaignGoal;
  isInferred: boolean;
  preset: CampaignGoalPreset;
} {
  const explicit: CampaignGoal = explicitGoal && explicitGoal !== 'auto' ? explicitGoal : 'auto';
  if (explicit !== 'auto') {
    return {
      explicit,
      effective: explicit,
      isInferred: false,
      preset: getCampaignGoalPreset(explicit)
    };
  }
  const inferred = inferCampaignGoal(pages);
  return {
    explicit: 'auto',
    effective: inferred,
    isInferred: inferred !== 'auto',
    preset: getCampaignGoalPreset(inferred)
  };
}

function makeStarterPage(
  id: string,
  pageName: string,
  slug: string,
  brandSlug: string,
  campaignTitle: string,
  widgetTree: WidgetItem[],
  opts: {
    kind?: 'ticket';
    eventConfig?: EventConfig;
    campaignGoal?: CampaignGoal;
    isRoot?: boolean;
  } = {}
): ActivationPage {
  const now = new Date().toISOString();
  return {
    id,
    kind: opts.kind,
    brand_id: '1',
    brand_slug: brandSlug,
    title: pageName,
    page_name: pageName,
    is_custom_name: true,
    slug,
    description: `${pageName} for ${campaignTitle}`,
    status: 'draft',
    current_version: 1,
    widget_tree: widgetTree,
    page_settings: {
      seoTitle: campaignTitle,
      seoDescription: `Official 707 activation for ${campaignTitle}.`,
      theme: 'the-707-standard',
      ...(opts.isRoot
        ? {
            eventConfig: opts.eventConfig || { eventType: 'single', eventDate: '' },
            campaignGoal: opts.campaignGoal || 'auto',
            ignoredAuditIssueIds: []
          }
        : {})
    },
    created_at: now,
    updated_at: now
  };
}

/**
 * Generates a cleanly wired starter funnel for the chosen Campaign Goal.
 * All widgets remain fully editable, replaceable, and unconstrained in the studio.
 */
export function buildGoalStarterPages(
  goal: CampaignGoal,
  opts: {
    title: string;
    slug: string;
    brandSlug: string;
    eventConfig?: EventConfig;
    useRecommendedFlow?: boolean;
  }
): ActivationPage[] {
  const baseTs = Date.now();
  const { title, slug, brandSlug, eventConfig } = opts;

  if (!opts.useRecommendedFlow || goal === 'auto') {
    return [
      makeStarterPage(`page_${baseTs}`, 'Landing Page', slug, brandSlug, title, [], {
        eventConfig,
        campaignGoal: goal,
        isRoot: true
      })
    ];
  }

  const heroCover = (suffix: string, subcopy = 'Tap below to continue.'): WidgetItem => ({
    id: `herodrop_${baseTs}_${suffix}`,
    type: 'HeroDrop',
    props: {
      title: title.toUpperCase(),
      headline: title.toUpperCase(),
      subtitle: subcopy,
      subheadline: subcopy,
      imageUrl: '',
      isSolidSpace: true,
      ratio: 'Full screen landing page',
      mediaFit: 'Fill the screen',
      showBannerText: true,
      layoutMode: 'single',
      isCtaEnabled: false
    }
  });

  const stickyCta = (suffix: string, label: string, targetPageId: string, actionType: 'submit' | 'link' = 'submit'): WidgetItem => ({
    id: `actionbutton_${baseTs}_${suffix}`,
    type: 'ActionButton',
    props: {
      label,
      variant: 'black',
      positionMode: 'sticky-bottom',
      stickyScope: 'current',
      actionType,
      targetPageId,
      url: actionType === 'link' ? 'https://' : ''
    }
  });

  if (goal === 'invite_only') {
    const p1Id = `page_${baseTs}_1`;
    const p2Id = `page_${baseTs}_2`;
    const p3Id = `page_${baseTs}_3`;
    const ticketId = `page_ticket_${baseTs}_4`;

    return [
      makeStarterPage(p1Id, 'VIP Cover', slug, brandSlug, title, [
        heroCover('1', 'Exclusive invitation-only experience. Verify your details to claim your pass.'),
        stickyCta('1', 'VERIFY INVITATION', p2Id)
      ], { eventConfig, campaignGoal: 'invite_only', isRoot: true }),
      makeStarterPage(p2Id, 'Guest Verification', 'verify', brandSlug, title, [
        {
          id: `accessverification_${baseTs}_2`,
          type: 'AccessVerification',
          props: {
            title: 'VIP ACCESS VERIFICATION',
            subtitle: 'Enter your registered WhatsApp number to verify your invitation and claim your pass.',
            titleTypographyStyle: 'heading-3',
            typographyStyle: 'heading-3',
            verifyField: 'phone',
            countryCode: '+62',
            placeholder: '812 1234 5678',
            confirmationEnabled: true,
            confirmationTitle: 'CONFIRM YOUR DETAILS',
            confirmationSubtitle: 'Please confirm that the details below belong to you.',
            confirmationPrimaryLabel: "YES, THAT'S ME",
            confirmationSecondaryLabel: 'NOT ME, TRY AGAIN',
            showWhyWeNeedThis: true,
            whyWeNeedThisLabel: '',
            whyWeNeedThisBody: '',
            buttonLabel: 'VERIFY & CONTINUE',
            buttonVariant: 'black',
            variant: 'black',
            positionMode: 'sticky-bottom',
            targetPageId: p3Id
          }
        }
      ]),
      makeStarterPage(p3Id, 'Your VIP Pass', 'pass', brandSlug, title, [
        {
          id: `guestepass_${baseTs}_3`,
          type: 'GuestEPass',
          props: {
            passMode: 'ticket',
            showBrandLogo: true,
            logoColorMode: 'black',
            showQrCode: true,
            heading: 'WELCOME.\nYOUR VIP PASS\nIS READY.',
            venue: 'VENUE TBA',
            guestType: 'VIP',
            showFooterNotice: true,
            footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
            footerNoticeText: 'Check your spam folder or contact support',
            footerNoticeLinkWords: 'contact support',
            footerNoticeLinkUrl: '',
            isCtaEnabled: false,
            buttonText: 'DOWNLOAD E-PASS',
            ctaLabel: 'DOWNLOAD E-PASS',
            buttonVariant: 'black'
          }
        }
      ]),
      makeStarterPage(
        ticketId,
        'Ticket (PDF)',
        'ticket',
        brandSlug,
        title,
        defaultTicketWidgets().map((w, i) => ({
          id: `${w.type.toLowerCase()}_${baseTs}_t${i}`,
          type: w.type,
          props: w.props
        })),
        { kind: 'ticket' }
      )
    ];
  }

  if (goal === 'ticketing') {
    const p1Id = `page_${baseTs}_1`;
    const p2Id = `page_${baseTs}_2`;
    const p3Id = `page_${baseTs}_3`;
    const ticketId = `page_ticket_${baseTs}_4`;

    return [
      makeStarterPage(p1Id, 'Event Cover', slug, brandSlug, title, [
        heroCover('1', 'Register below to receive your official QR E-Pass.'),
        stickyCta('1', 'RSVP NOW', p2Id)
      ], { eventConfig, campaignGoal: 'ticketing', isRoot: true }),
      makeStarterPage(p2Id, 'Guest Registration', 'register', brandSlug, title, [
        {
          id: `registrationform_${baseTs}_2`,
          type: 'RegistrationForm',
          props: {
            title: 'GUEST REGISTRATION',
            subtitle: 'Fill in your details below to receive your QR E-Pass.',
            titleTypographyStyle: 'heading-3',
            typographyStyle: 'heading-3',
            fields: [
              { id: `fld_name_${baseTs}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
              { id: `fld_email_${baseTs}`, name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
              { id: `fld_wa_${baseTs}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
            ]
          }
        },
        stickyCta('2', 'CLAIM E-PASS', p3Id)
      ]),
      makeStarterPage(p3Id, 'Your E-Pass', 'pass', brandSlug, title, [
        {
          id: `guestepass_${baseTs}_3`,
          type: 'GuestEPass',
          props: {
            passMode: 'ticket',
            showBrandLogo: true,
            logoColorMode: 'black',
            showQrCode: true,
            heading: 'SUCCESS.\nYOUR PASS HAS\nBEEN SENT.',
            venue: '707 EVENT SPACE',
            guestType: 'Public',
            eventTitle: title,
            showFooterNotice: true,
            footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
            footerNoticeText: 'Check your spam folder or contact support',
            footerNoticeLinkWords: 'contact support',
            footerNoticeLinkUrl: '',
            isCtaEnabled: false,
            showButton: false,
            showStickyButton: false
          }
        }
      ]),
      makeStarterPage(
        ticketId,
        'Ticket (PDF)',
        'ticket',
        brandSlug,
        title,
        defaultTicketWidgets().map((w, i) => ({
          id: `${w.type.toLowerCase()}_${baseTs}_t${i}`,
          type: w.type,
          props: w.props
        })),
        { kind: 'ticket' }
      )
    ];
  }

  if (goal === 'fnb_popup') {
    const p1Id = `page_${baseTs}_1`;
    const p2Id = `page_${baseTs}_2`;
    const p3Id = `page_${baseTs}_3`;
    const p4Id = `page_${baseTs}_4`;

    return [
      makeStarterPage(p1Id, 'Pop-Up Cover', slug, brandSlug, title, [
        heroCover('1', 'Join the live queue or browse today’s freshly made menu first.'),
        {
          id: `actionbutton_${baseTs}_1`,
          type: 'ActionButton',
          props: {
            layoutMode: 'dual',
            dualOrientation: 'horizontal',
            label: 'JOIN QUEUE',
            buttonText: 'JOIN QUEUE',
            variant: 'black',
            actionType: 'submit',
            targetPageId: p3Id,
            secondaryLabel: 'VIEW MENU',
            secondaryVariant: 'white',
            secondaryActionType: 'submit',
            secondaryTargetPageId: p2Id,
            positionMode: 'sticky-bottom',
            stickyScope: 'current',
            height: 60
          }
        }
      ], { eventConfig, campaignGoal: 'fnb_popup', isRoot: true }),
      makeStarterPage(p2Id, "Today's Menu", 'menu', brandSlug, title, [
        {
          id: `menucatalog_${baseTs}_2`,
          type: 'MenuCatalog',
          props: {
            ...createDefaultMenuCatalogProps(),
            buttonLabel: 'JOIN QUEUE',
            targetPageId: p3Id
          }
        }
      ]),
      makeStarterPage(p3Id, 'Join Queue', 'check-in', brandSlug, title, [
        {
          id: `registrationform_${baseTs}_3`,
          type: 'RegistrationForm',
          props: {
            title: 'JOIN THE QUEUE',
            subtitle: 'Enter your details below — we’ll WhatsApp you when your turn is close.',
            titleTypographyStyle: 'heading-3',
            typographyStyle: 'heading-3',
            fields: [
              { id: `fld_name_${baseTs}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
              { id: `fld_wa_${baseTs}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
            ]
          }
        },
        stickyCta('3', 'GET QUEUE NUMBER', p4Id)
      ]),
      makeStarterPage(p4Id, 'Live Queue Pass', 'queue-pass', brandSlug, title, [
        {
          id: `livequeuepass_${baseTs}_4`,
          type: 'LiveQueuePass',
          props: {
            passMode: 'queue',
            showBrandLogo: true,
            logoColorMode: 'black',
            sampleQueueNumber: 42,
            sampleCalledNumber: 23,
            samplePartySize: 1,
            venue: 'POP-UP BOOTH',
            guestType: 'Public',
            eventTitle: title,
            isCtaEnabled: true,
            showButton: true,
            showStickyButton: true
          }
        }
      ])
    ];
  }

  if (goal === 'queue') {
    const p1Id = `page_${baseTs}_1`;
    const p2Id = `page_${baseTs}_2`;
    const p3Id = `page_${baseTs}_3`;

    return [
      makeStarterPage(p1Id, 'Queue Cover', slug, brandSlug, title, [
        heroCover('1', 'Check in below to claim your live queue number.'),
        stickyCta('1', 'JOIN QUEUE', p2Id)
      ], { eventConfig, campaignGoal: 'queue', isRoot: true }),
      makeStarterPage(p2Id, 'Guest Check-In', 'check-in', brandSlug, title, [
        {
          id: `registrationform_${baseTs}_2`,
          type: 'RegistrationForm',
          props: {
            title: 'JOIN THE QUEUE',
            subtitle: 'Fill in your details below — we will notify you when your turn is called.',
            titleTypographyStyle: 'heading-3',
            typographyStyle: 'heading-3',
            fields: [
              { id: `fld_name_${baseTs}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
              { id: `fld_wa_${baseTs}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' },
              { id: `fld_email_${baseTs}`, name: 'Email Address', placeholder: 'Email Address', type: 'email', required: false, value: '' }
            ]
          }
        },
        stickyCta('2', 'GET QUEUE NUMBER', p3Id)
      ]),
      makeStarterPage(p3Id, 'Live Queue Pass', 'queue-pass', brandSlug, title, [
        {
          id: `livequeuepass_${baseTs}_3`,
          type: 'LiveQueuePass',
          props: {
            passMode: 'queue',
            showBrandLogo: true,
            logoColorMode: 'black',
            heading: 'SUCCESS.\nYOU ARE IN QUEUE.',
            sampleQueueNumber: 42,
            sampleCalledNumber: 23,
            samplePartySize: 2,
            previewState: 'green',
            venue: '707 EVENT SPACE',
            guestType: 'Public',
            showFooterNotice: true,
            footerNoticeTitle: "DIDN'T RECEIVE THE EMAIL?",
            footerNoticeText: 'Check your spam folder or contact support',
            footerNoticeLinkWords: 'contact support',
            footerNoticeLinkUrl: '',
            isCtaEnabled: false,
            showButton: false,
            showStickyButton: false
          }
        }
      ])
    ];
  }

  if (goal === 'raffle') {
    const p1Id = `page_${baseTs}_1`;
    const p2Id = `page_${baseTs}_2`;
    const p3Id = `page_${baseTs}_3`;

    return [
      makeStarterPage(p1Id, 'Drop Cover', slug, brandSlug, title, [
        heroCover('1', 'Enter the official raffle below for your chance to purchase.'),
        stickyCta('1', 'ENTER RAFFLE', p2Id)
      ], { eventConfig, campaignGoal: 'raffle', isRoot: true }),
      makeStarterPage(p2Id, 'Raffle Entry', 'entry', brandSlug, title, [
        {
          id: `raffleform_${baseTs}_2`,
          type: 'RaffleForm',
          props: {
            title: 'ENTER RAFFLE',
            subtitle: 'One entry per verified guest.',
            heading: 'ENTER RAFFLE',
            subheading: 'One entry per verified guest.',
            titleTypographyStyle: 'heading-3',
            typographyStyle: 'heading-3',
            showSizePicker: true,
            sizeLabel: 'Select Size',
            sizeSystem: 'US Mens',
            sizeRequired: true,
            sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12'],
            fields: [
              { id: `fld_name_${baseTs}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
              { id: `fld_email_${baseTs}`, name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
              { id: `fld_wa_${baseTs}`, name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
            ]
          }
        },
        stickyCta('2', 'SUBMIT ENTRY', p3Id)
      ]),
      makeStarterPage(p3Id, 'Entry Confirmed', 'confirmed', brandSlug, title, [
        {
          id: `textbanner_${baseTs}_3_h`,
          type: 'TextBanner',
          props: {
            text: 'ENTRY CONFIRMED',
            content: 'ENTRY CONFIRMED',
            typographyStyle: 'heading-1',
            fontSize: '24px',
            fontWeight: 'medium',
            textAlign: 'center',
            color: '#000000'
          }
        },
        {
          id: `textbanner_${baseTs}_3_sub`,
          type: 'TextBanner',
          props: {
            text: 'Thank you for entering. Selected winners will be contacted directly via Email & WhatsApp.',
            content: 'Thank you for entering. Selected winners will be contacted directly via Email & WhatsApp.',
            typographyStyle: 'body-text',
            fontSize: '13px',
            fontWeight: 'normal',
            textAlign: 'center',
            color: '#525252'
          }
        }
      ])
    ];
  }

  if (goal === 'form') {
    const p1Id = `page_${baseTs}_1`;
    const p2Id = `page_${baseTs}_2`;
    const p3Id = `page_${baseTs}_3`;

    return [
      makeStarterPage(p1Id, 'Intro Cover', slug, brandSlug, title, [
        heroCover('1', 'Tap below to fill out the form.'),
        stickyCta('1', 'START', p2Id)
      ], { eventConfig, campaignGoal: 'form', isRoot: true }),
      makeStarterPage(p2Id, 'Registration Form', 'form', brandSlug, title, [
        {
          id: `registrationform_${baseTs}_2`,
          type: 'RegistrationForm',
          props: {
            title: 'REGISTRATION FORM',
            subtitle: 'Fill in your details below to register.',
            titleTypographyStyle: 'heading-3',
            typographyStyle: 'heading-3',
            fields: [
              { id: `fld_name_${baseTs}`, name: 'Full Name', placeholder: 'Full Name*', type: 'text', required: true, value: '' },
              { id: `fld_email_${baseTs}`, name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' }
            ]
          }
        },
        stickyCta('2', 'SUBMIT', p3Id)
      ]),
      makeStarterPage(p3Id, 'Thank You', 'thank-you', brandSlug, title, [
        {
          id: `textbanner_${baseTs}_3_h`,
          type: 'TextBanner',
          props: {
            text: 'THANK YOU',
            content: 'THANK YOU',
            typographyStyle: 'heading-1',
            fontSize: '24px',
            fontWeight: 'medium',
            textAlign: 'center',
            color: '#000000'
          }
        },
        {
          id: `textbanner_${baseTs}_3_sub`,
          type: 'TextBanner',
          props: {
            text: 'Your submission has been recorded.',
            content: 'Your submission has been recorded.',
            typographyStyle: 'body-text',
            fontSize: '13px',
            fontWeight: 'normal',
            textAlign: 'center',
            color: '#525252'
          }
        }
      ])
    ];
  }

  // announcement
  return [
    makeStarterPage(`page_${baseTs}_1`, 'Announcement', slug, brandSlug, title, [
      heroCover('1', 'Tap below to learn more.'),
      stickyCta('1', 'LEARN MORE', '', 'link')
    ], { eventConfig, campaignGoal: 'announcement', isRoot: true })
  ];
}
