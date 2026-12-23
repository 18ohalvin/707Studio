import type { ActivationPage, WidgetItem } from '../types/editor.ts';

export interface VipAccessConfig {
  enabled: boolean;
  token: string;
  vipLabel: string;
  vipBannerUrl: string;
  hasCustomCover: boolean;
  hasCustomForm: boolean;
  previewTier: 'Public' | 'VIP';
}

export function resolveVipLabel(raw?: unknown): string {
  const cleaned = String(raw ?? '').trim().slice(0, 24);
  return cleaned || 'VIP';
}

const TOKEN_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/** Generates a short, unguessable, URL-safe VIP invite token (12 chars). */
export function generateVipToken(length = 12): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  }
  return out;
}

export function isVipPage(page?: Pick<ActivationPage, 'audience'> | null): boolean {
  return page?.audience === 'vip';
}

export function findPassWidgetInPages(
  pages?: ActivationPage[] | null,
  fallbackWidgets?: WidgetItem[] | null
): WidgetItem | null {
  const pageList = Array.isArray(pages) ? pages : [];
  for (const p of pageList) {
    if (!p || p.kind === 'ticket' || p.kind === 'email') continue;
    const found = (p.widget_tree || []).find(
      (w) => w && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass')
    );
    if (found) return found;
  }
  if (Array.isArray(fallbackWidgets)) {
    const found = fallbackWidgets.find(
      (w) => w && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass')
    );
    if (found) return found;
  }
  return null;
}

export function extractCampaignVipConfig(
  pages?: ActivationPage[] | null,
  fallbackWidgets?: WidgetItem[] | null
): VipAccessConfig {
  const pageList = Array.isArray(pages) ? pages : [];
  const pass = findPassWidgetInPages(pageList, fallbackWidgets);
  const props = pass?.props || {};
  const hasCustomCover = pageList.some((p) => p?.audience === 'vip' && p?.vipRole === 'cover');
  const hasCustomForm = pageList.some((p) => p?.audience === 'vip' && p?.vipRole === 'form');
  const enabled = Boolean(props.vipAccessEnabled);
  const token = String(props.vipToken || '').trim();
  const vipLabel = resolveVipLabel(props.vipLabel);
  const vipBannerUrl = String(props.vipBannerUrl || '').trim();
  const previewTier: 'Public' | 'VIP' =
    String(props.vipPreviewTier || '').toLowerCase() === 'vip' ? 'VIP' : 'Public';

  return {
    enabled,
    token,
    vipLabel,
    vipBannerUrl,
    hasCustomCover,
    hasCustomForm,
    previewTier
  };
}

export function buildVipCampaignUrl(publicUrl: string, vipToken: string): string {
  const cleanUrl = String(publicUrl || '').trim();
  const cleanToken = String(vipToken || '').trim();
  if (!cleanUrl || !cleanToken) return '';
  try {
    const u = new URL(cleanUrl);
    u.searchParams.set('vip', cleanToken);
    return u.toString();
  } catch {
    const sep = cleanUrl.includes('?') ? '&' : '?';
    return `${cleanUrl}${sep}vip=${encodeURIComponent(cleanToken)}`;
  }
}

function pageHasWidgetTypes(page: ActivationPage, types: string[]): boolean {
  return (page.widget_tree || []).some((w) => w && types.includes(w.type));
}

function remapTargetPageIds(pages: ActivationPage[], idMap: Record<string, string>): void {
  const keys = Object.keys(idMap);
  if (!keys.length) return;
  const remap = (val: any) => (typeof val === 'string' && idMap[val] ? idMap[val] : val);

  for (const page of pages) {
    for (const w of page.widget_tree || []) {
      if (!w?.props) continue;
      if (w.props.targetPageId) w.props.targetPageId = remap(w.props.targetPageId);
      if (w.props.secondaryTargetPageId) w.props.secondaryTargetPageId = remap(w.props.secondaryTargetPageId);
      if (w.props.buttonTargetPageId) w.props.buttonTargetPageId = remap(w.props.buttonTargetPageId);
      if (w.props.secondaryButtonTargetPageId) w.props.secondaryButtonTargetPageId = remap(w.props.secondaryButtonTargetPageId);
      if (w.props.modalProps?.buttonTargetPageId) {
        w.props.modalProps.buttonTargetPageId = remap(w.props.modalProps.buttonTargetPageId);
      }
      if (w.props.modalProps?.secondaryButtonTargetPageId) {
        w.props.modalProps.secondaryButtonTargetPageId = remap(w.props.modalProps.secondaryButtonTargetPageId);
      }
      if (Array.isArray(w.props.options)) {
        for (const opt of w.props.options) {
          if (opt && typeof opt === 'object' && opt.routeTargetPageId) {
            opt.routeTargetPageId = remap(opt.routeTargetPageId);
          }
        }
      }
    }
  }
}

/**
 * Replaces the pass page's single top banner with the dedicated VIP E-Pass banner image when configured.
 * - If the pass page already has a HeroDrop top banner, replace ONLY that HeroDrop and suppress
 *   the internal GuestEPass header banner so the banner is never doubled.
 * - Otherwise, replace the GuestEPass/LiveQueuePass internal header banner.
 */
export function applyVipBannerToPassPages(pages: ActivationPage[], vipBannerUrl?: string): ActivationPage[] {
  const cleanUrl = String(vipBannerUrl || '').trim();
  if (!cleanUrl) return pages;
  return pages.map((page) => {
    if (!page || !pageHasWidgetTypes(page, ['GuestEPass', 'LiveQueuePass'])) return page;
    const hasPassHero = (page.widget_tree || []).some((w) => w?.type === 'HeroDrop' && !w.isHidden);
    return {
      ...page,
      widget_tree: (page.widget_tree || []).map((w) => {
        if (!w) return w;
        if (w.type === 'GuestEPass' || w.type === 'LiveQueuePass') {
          return {
            ...w,
            props: {
              ...(w.props || {}),
              vipBannerUrl: cleanUrl,
              ...(hasPassHero
                ? { showHeaderBanner: false }
                : { showHeaderBanner: true, bannerUrl: cleanUrl })
            }
          };
        }
        if (w.type === 'HeroDrop' && hasPassHero) {
          return {
            ...w,
            props: {
              ...(w.props || {}),
              imageUrl: cleanUrl,
              mediaMode: 'single',
              slides: [],
              isSolidSpace: false,
              backgroundMode: 'media'
            }
          };
        }
        return w;
      })
    };
  });
}

/**
 * Builds the guest-facing page funnel for either Public or verified VIP visitors.
 * - Public guests only ever receive non-VIP funnel pages.
 * - Verified VIP guests get any Custom VIP Cover, Custom VIP Form, and Custom VIP E-Pass Banner
 *   seamlessly swapped into the flow, with explicit CTA target IDs remapped automatically.
 */
export function assembleFunnelPagesForAudience(
  pages: ActivationPage[],
  isVipSession: boolean
): ActivationPage[] {
  const funnelOnly = (pages || []).filter((p) => p && p.kind !== 'ticket' && p.kind !== 'email');
  const publicPages = funnelOnly.filter((p) => p.audience !== 'vip');
  if (!isVipSession) return publicPages;

  const vipCfg = extractCampaignVipConfig(pages);
  const vipPages = funnelOnly.filter((p) => p.audience === 'vip');
  if (!vipPages.length) {
    return vipCfg.vipBannerUrl ? applyVipBannerToPassPages(publicPages, vipCfg.vipBannerUrl) : publicPages;
  }

  const result = publicPages.slice();
  const idMap: Record<string, string> = {};

  const vipCover = vipPages.find((p) => p.vipRole === 'cover');
  if (vipCover) {
    const coverIdx = result.findIndex(
      (p, idx) =>
        idx === 0 &&
        !pageHasWidgetTypes(p, ['RegistrationForm', 'RaffleForm', 'GuestEPass', 'LiveQueuePass'])
    );
    if (coverIdx >= 0) {
      idMap[result[coverIdx].id] = vipCover.id;
      result[coverIdx] = vipCover;
    } else {
      result.unshift(vipCover);
    }
  }

  const vipForm = vipPages.find((p) => p.vipRole === 'form');
  if (vipForm) {
    const formIdx = result.findIndex((p) =>
      pageHasWidgetTypes(p, ['RegistrationForm', 'RaffleForm'])
    );
    if (formIdx >= 0) {
      idMap[result[formIdx].id] = vipForm.id;
      result[formIdx] = vipForm;
    } else {
      const passIdx = result.findIndex((p) =>
        pageHasWidgetTypes(p, ['GuestEPass', 'LiveQueuePass'])
      );
      if (passIdx >= 0) {
        result.splice(passIdx, 0, vipForm);
      } else {
        result.push(vipForm);
      }
    }
  }

  remapTargetPageIds(result, idMap);
  return vipCfg.vipBannerUrl ? applyVipBannerToPassPages(result, vipCfg.vipBannerUrl) : result;
}
