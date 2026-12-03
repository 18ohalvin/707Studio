import type { ActivationPage, TicketDesignConfig } from '../../../types/editor.ts';
import { defaultTicketWidgets, type TicketContext } from './ticketFields.ts';
import { resolveCampaignEventConfig } from '../../../utils/eventDate.ts';

/**
 * Which ticket design and which details a campaign's PDF is made from. Shared by
 * the live page, the editor and the hub so a ticket never differs by where it is made.
 */
const isPass = (w: any) => w?.type === 'GuestEPass' || w?.type === 'LiveQueuePass';
const hasBrandLogoField = (w: any) =>
  w?.type === 'TicketField' && (Array.isArray(w.props?.fields) ? w.props.fields.includes('brandLogo') : w.props?.field === 'brandLogo');

export const DEFAULT_TICKET_DESIGN: TicketDesignConfig = {
  theme: 'light',
  title: 'ACCESS PASS',
  badgeLabel: 'OFFICIAL E-PASS',
  showHeaderBanner: false,
  bannerUrl: '',
  showBrandLogo: true,
  logoColorMode: 'black',
  logoHeight: 26,
  showQr: true,
  showGuestName: true,
  showGuestType: true,
  showAccessId: true,
  showVenue: true,
  showEmail: false,
  showSessions: true,
  showQueueNumber: true,
  footerNote: 'Present this pass at the venue entrance for check-in.'
};

/**
 * Resolves the structured TicketDesignConfig for a Ticket page, transparently
 * inheriting defaults from legacy TicketField / HeroDrop blocks on older campaigns.
 */
export function resolveTicketDesignConfig(page?: ActivationPage | null): TicketDesignConfig {
  const explicit = page?.page_settings?.ticketDesign;
  if (explicit) {
    return {
      ...DEFAULT_TICKET_DESIGN,
      ...explicit,
      theme: explicit.theme === 'dark' ? 'dark' : 'light',
      logoColorMode: explicit.logoColorMode === 'normal' ? 'normal' : 'black',
      logoHeight: typeof explicit.logoHeight === 'number' && Number.isFinite(explicit.logoHeight)
        ? Math.min(64, Math.max(5, Math.round(explicit.logoHeight)))
        : DEFAULT_TICKET_DESIGN.logoHeight
    };
  }

  // Legacy migration: derive structured settings from existing widget_tree blocks
  const tree = Array.isArray(page?.widget_tree) ? page!.widget_tree : [];
  if (!tree.length) return { ...DEFAULT_TICKET_DESIGN };

  const allFieldKeys = new Set<string>();
  let legacyLogoHeight = DEFAULT_TICKET_DESIGN.logoHeight;
  let legacyLogoColorMode: 'normal' | 'black' = 'black';
  let legacyBannerUrl = '';
  let legacyTitle = DEFAULT_TICKET_DESIGN.title;

  for (const w of tree) {
    if (w.type === 'HeroDrop' && w.props?.imageUrl && !w.props?.isSolidSpace && !legacyBannerUrl) {
      legacyBannerUrl = String(w.props.imageUrl);
    }
    if (w.type === 'TextBanner' && w.props?.text && legacyTitle === DEFAULT_TICKET_DESIGN.title) {
      legacyTitle = String(w.props.text).trim() || DEFAULT_TICKET_DESIGN.title;
    }
    if (w.type === 'TicketField') {
      const fList = Array.isArray(w.props?.fields) ? w.props.fields : (w.props?.field ? [w.props.field] : []);
      for (const k of fList) allFieldKeys.add(String(k));
      if (fList.includes('brandLogo')) {
        if (typeof w.props?.logoHeight === 'number') {
          legacyLogoHeight = Math.min(64, Math.max(5, Math.round(w.props.logoHeight)));
        }
        if (w.props?.logoColorMode === 'normal') legacyLogoColorMode = 'normal';
      }
    }
  }

  const hasLegacyFields = allFieldKeys.size > 0;
  return {
    ...DEFAULT_TICKET_DESIGN,
    title: legacyTitle,
    showHeaderBanner: Boolean(legacyBannerUrl),
    bannerUrl: legacyBannerUrl,
    showBrandLogo: hasLegacyFields ? allFieldKeys.has('brandLogo') : true,
    logoColorMode: legacyLogoColorMode,
    logoHeight: legacyLogoHeight,
    showQr: hasLegacyFields ? allFieldKeys.has('qr') : true,
    showGuestName: hasLegacyFields ? allFieldKeys.has('guestName') : true,
    showGuestType: hasLegacyFields ? allFieldKeys.has('guestType') : true,
    showAccessId: hasLegacyFields ? allFieldKeys.has('accessId') : true,
    showVenue: hasLegacyFields ? allFieldKeys.has('venue') : true,
    showEmail: hasLegacyFields ? allFieldKeys.has('email') : false,
    showSessions: hasLegacyFields ? allFieldKeys.has('sessions') : true
  };
}

/** The standard ticket layout, for campaigns that never got a Ticket page of their own. */
export function defaultTicketPage(brandSlug = ''): ActivationPage {
  const now = new Date().toISOString();
  return {
    id: 'ticket_default',
    brand_id: '1',
    brand_slug: brandSlug,
    kind: 'ticket',
    title: 'Ticket',
    page_name: 'Ticket (PDF)',
    slug: 'ticket',
    description: 'Design of the downloadable PDF ticket',
    status: 'published',
    current_version: 1,
    widget_tree: defaultTicketWidgets().map((w, i) => ({ id: `${w.type.toLowerCase()}_default_${i}`, type: w.type, props: w.props })),
    page_settings: {
      seoTitle: 'Ticket',
      seoDescription: '',
      theme: 'the-707-standard',
      ticketDesign: { ...DEFAULT_TICKET_DESIGN }
    },
    created_at: now,
    updated_at: now
  } as ActivationPage;
}

/** The campaign's own Ticket page, or the standard layout — the PDF always uses the current ticket design. */
export function resolveTicketDesign(pages: ActivationPage[], title = '', brandSlug = ''): { page: ActivationPage; context: TicketContext } {
  const ticketPage = pages.find(p => p.kind === 'ticket') || null;
  const page = ticketPage || defaultTicketPage(brandSlug);
  const design = resolveTicketDesignConfig(page);
  const widgets = pages.flatMap(p => p.widget_tree || []);
  const pass = widgets.find(isPass) || null;
  const heroLogoOwner = widgets.find(w => w.type === 'HeroDrop' && w.props?.brandLogoUrl) || null;
  const logoOwner = heroLogoOwner
    || (pass?.props?.brandLogoUrl ? pass : null)
    || widgets.find(w => w.props?.brandLogoUrl)
    || null;
  const ticketField = page.widget_tree?.find(hasBrandLogoField);
  const rawAlign = heroLogoOwner?.props?.brandLogoAlign || pass?.props?.brandLogoAlign;
  const logoAlign: 'left' | 'center' | 'right' =
    rawAlign === 'center' || rawAlign === 'right' ? rawAlign : 'left';
  const rawHeroHeight = Number(heroLogoOwner?.props?.brandLogoHeight);
  const logoHeight = Number.isFinite(rawHeroHeight) && rawHeroHeight > 0
    ? Math.min(200, Math.max(5, Math.round(rawHeroHeight)))
    : undefined;
  return {
    page,
    context: {
      passWidget: pass,
      logoUrl: String(logoOwner?.props?.brandLogoUrl || ''),
      campaignTitle: title,
      logoColorMode: design.logoColorMode || ticketField?.props?.logoColorMode || pass?.props?.logoColorMode || 'black',
      logoAlign,
      logoHeight,
      eventConfig: resolveCampaignEventConfig(pages)
    }
  };
}
