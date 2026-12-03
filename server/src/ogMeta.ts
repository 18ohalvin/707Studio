import fs from 'fs';
import type { Request } from 'express';
import { pool, getDbStatus } from './db.js';
import { readDataFile } from './fileStorage.js';
import { isLiveProject } from './access.js';
import { isReservedSlug } from './reservedSlugs.js';
import { publicBaseUrl } from './publicUrl.js';

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)(?:[?#].*)?$/i;
const RASTER_UPLOAD_RE = /^\/uploads\/[A-Za-z0-9._-]+\.(jpe?g|png|webp|avif|tiff?|heic|heif)$/i;
const EXTRA_NON_CAMPAIGN_PREFIXES = new Set([
  'dev', 'about', 'release-notes', 'contact', 'icons', 'manifest.webmanifest', 'sw.js', 'ws'
]);

const GENERIC_SEO_TITLES = new Set([
  '707 activation page',
  'page 1',
  'landing',
  'cover',
  'untitled',
  'untitled page'
]);

const GENERIC_SEO_DESCS = new Set([
  'enter the official 707 activation.'
]);

function escapeHtmlAttr(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function cleanSingleLine(value: unknown, maxLen = 180): string {
  const str = String(value ?? '')
    .replace(/\r?\n+/g, ' · ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (str.length <= maxLen) return str;
  return `${str.slice(0, maxLen - 1).trimEnd()}…`;
}

function parseJsonField<T>(raw: unknown, fallback: T): T {
  if (raw == null) return fallback;
  if (typeof raw === 'string') {
    try { return JSON.parse(raw) as T; } catch { return fallback; }
  }
  return raw as T;
}

function isUsableStillImageUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return false;
  if (VIDEO_EXT_RE.test(trimmed)) return false;
  return trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed);
}

function toAbsoluteOgImage(rawUrl: string, baseUrl: string): string {
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // Convert uploaded raster images to WhatsApp-safe JPEG (1080px, <300KB) via imageVariantMiddleware
  if (RASTER_UPLOAD_RE.test(trimmed)) {
    return `${baseUrl}${trimmed}?w=1080&f=jpeg`;
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${baseUrl}${normalized}`;
}

function formatBrandDisplayName(slug: string, brandsList: Array<{ slug?: string; name?: string }>): string {
  const norm = slug.toLowerCase().replace(/[^a-z0-9]/g, '');
  const found = brandsList.find(b => String(b.slug || '').toLowerCase().replace(/[^a-z0-9]/g, '') === norm);
  if (found?.name) return found.name;
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ') || '707 Events';
}

function formatEventScheduleSnippet(eventConfig: any): string {
  if (!eventConfig || typeof eventConfig !== 'object') return '';
  if (eventConfig.eventType === 'single' && eventConfig.eventDate) {
    return String(eventConfig.eventDate).trim();
  }
  if ((eventConfig.eventType === 'multiday' || eventConfig.eventType === 'daily_rolling') && eventConfig.startDate) {
    const start = String(eventConfig.startDate).trim();
    const end = String(eventConfig.endDate || '').trim();
    return end && end !== start ? `${start} – ${end}` : start;
  }
  return '';
}

async function lookupLiveCampaignBySlug(brandSlug: string, pageSlug: string): Promise<{ project: any; brandName: string } | null> {
  const normalize = (v: string) => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const normBrand = normalize(brandSlug);
  const normPage = normalize(pageSlug);

  let project: any = null;
  let brandName = '';

  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query(
        `SELECT id, brand_slug, title, slug, status, live_version, pages, widget_tree, page_settings, live_snapshot
         FROM pages
         WHERE (brand_slug = $1 OR regexp_replace(lower(brand_slug), '[^a-z0-9]', '', 'g') = $2)
           AND (slug = $3 OR regexp_replace(lower(slug), '[^a-z0-9]', '', 'g') = $4)
         ORDER BY updated_at DESC
         LIMIT 1`,
        [brandSlug, normBrand, pageSlug, normPage]
      );
      if (result.rows[0]) {
        project = result.rows[0];
      }
      if (project) {
        const bRes = await pool.query(
          `SELECT name, slug FROM brands WHERE slug = $1 OR regexp_replace(lower(slug), '[^a-z0-9]', '', 'g') = $2 LIMIT 1`,
          [project.brand_slug, normalize(project.brand_slug)]
        ).catch(() => ({ rows: [] as any[] }));
        brandName = bRes.rows[0]?.name || '';
      }
    } catch {
      // Fallback below
    }
  }

  if (!project) {
    const all = readDataFile<any[]>('pages.json', []);
    project = all.find((p) => {
      const pBrand = normalize(p.brand_slug);
      const pSlug = normalize(p.slug);
      const firstPageSlug = normalize(Array.isArray(p.pages) && p.pages[0]?.slug ? p.pages[0].slug : '');
      return (pBrand === normBrand || p.brand_slug === brandSlug) && (pSlug === normPage || firstPageSlug === normPage);
    }) || null;
  }

  if (!project || !isLiveProject(project)) return null;

  if (!brandName) {
    const brands = readDataFile<any[]>('brands.json', []);
    brandName = formatBrandDisplayName(String(project.brand_slug || brandSlug), brands);
  }

  return { project, brandName };
}

export interface ResolvedOgMeta {
  title: string;
  description: string;
  image: string;
  url: string;
  siteName: string;
  type: 'website';
}

export function extractCampaignOgMeta(
  project: any,
  brandName: string,
  baseUrl: string,
  requestPath: string
): ResolvedOgMeta {
  const snapshot = parseJsonField<any>(project.live_snapshot, null);
  const effective = snapshot && typeof snapshot === 'object' ? { ...project, ...snapshot } : project;
  const pages = parseJsonField<any[]>(effective.pages, []);
  const rootSettings = parseJsonField<any>(effective.page_settings, {}) || {};
  const firstPage = Array.isArray(pages)
    ? pages.find((p) => p && p.kind !== 'ticket' && p.kind !== 'email') || pages[0]
    : null;
  const firstSettings = parseJsonField<any>(firstPage?.page_settings, {}) || {};

  const funnelWidgets: any[] = Array.isArray(firstPage?.widget_tree)
    ? firstPage.widget_tree
    : parseJsonField<any[]>(effective.widget_tree, []);
  const allWidgets: any[] = Array.isArray(pages)
    ? pages.flatMap((p) => (Array.isArray(p?.widget_tree) ? p.widget_tree : []))
    : funnelWidgets;

  const visibleFunnelWidgets = funnelWidgets.filter((w) => w && !w.isHidden);
  const hero = visibleFunnelWidgets.find((w) => w.type === 'HeroDrop') || allWidgets.find((w) => w && !w.isHidden && w.type === 'HeroDrop');
  const passWidget = allWidgets.find((w) => w && !w.isHidden && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass'));

  // 1. Title priority: custom seoTitle -> campaign title -> hero headline
  const rawSeoTitle = cleanSingleLine(firstSettings.seoTitle || rootSettings.seoTitle || '', 110);
  const customSeoTitle = rawSeoTitle && !GENERIC_SEO_TITLES.has(rawSeoTitle.toLowerCase()) ? rawSeoTitle : '';
  const heroHeadline = cleanSingleLine(hero?.props?.headline || hero?.props?.title || '', 110);
  const projectTitle = cleanSingleLine(effective.title || project.title || '', 110);
  const title = customSeoTitle || projectTitle || heroHeadline || `${brandName} Event`;

  // 2. Description priority: custom seoDescription -> hero subtitle -> date + venue + helpful CTA
  const rawSeoDesc = cleanSingleLine(firstSettings.seoDescription || rootSettings.seoDescription || '', 200);
  const customSeoDesc = rawSeoDesc && !GENERIC_SEO_DESCS.has(rawSeoDesc.toLowerCase()) ? rawSeoDesc : '';
  const heroSub = cleanSingleLine(hero?.props?.subtitle || hero?.props?.subheadline || '', 200);
  const scheduleSnippet = formatEventScheduleSnippet(firstSettings.eventConfig || rootSettings.eventConfig);
  const venueSnippet = cleanSingleLine(passWidget?.props?.venue || '', 80);

  let autoDescription = '';
  if (heroSub) {
    autoDescription = heroSub;
  } else {
    const details = [scheduleSnippet, venueSnippet].filter(Boolean).join(' · ');
    autoDescription = details
      ? `${details} — Register and claim your official digital access pass by ${brandName}.`
      : `Official event registration & digital access pass by ${brandName}.`;
  }
  const description = customSeoDesc || cleanSingleLine(autoDescription, 200);

  // 3. Still Image priority (WhatsApp/iMessage require still image, never .mp4):
  // custom ogImage -> non-video HeroDrop imageUrl -> Ticket banner -> Email banner -> 707 OG default
  const ticketPage = Array.isArray(pages) ? pages.find((p) => p?.kind === 'ticket') : null;
  const emailPage = Array.isArray(pages) ? pages.find((p) => p?.kind === 'email') : null;
  const imageCandidates = [
    firstSettings.ogImage,
    rootSettings.ogImage,
    hero && !hero.props?.isSolidSpace ? hero.props?.imageUrl : '',
    ...allWidgets
      .filter((w) => w && !w.isHidden && w.type === 'HeroDrop' && !w.props?.isSolidSpace)
      .map((w) => w.props?.imageUrl),
    ticketPage?.page_settings?.ticketDesign?.bannerUrl,
    emailPage?.page_settings?.emailDesign?.bannerUrl
  ];

  const chosenImage = imageCandidates.find(isUsableStillImageUrl);
  const image = chosenImage
    ? toAbsoluteOgImage(chosenImage, baseUrl)
    : `${baseUrl}/icons/og-default.jpg`;

  const cleanPath = requestPath.startsWith('/') ? requestPath : `/${requestPath}`;
  return {
    title,
    description,
    image,
    url: `${baseUrl}${cleanPath}`,
    siteName: brandName || '707 Design Studio',
    type: 'website'
  };
}

function buildMetaTagsHtml(meta: ResolvedOgMeta): string {
  return [
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta property="og:type" content="${meta.type}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(meta.siteName)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(meta.url)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(meta.image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(meta.image)}" />`
  ].join('\n    ');
}

let cachedIndexHtml: { mtimeMs: number; html: string } | null = null;

function readIndexHtml(indexPath: string): string {
  const stat = fs.statSync(indexPath);
  if (!cachedIndexHtml || cachedIndexHtml.mtimeMs !== stat.mtimeMs) {
    cachedIndexHtml = {
      mtimeMs: stat.mtimeMs,
      html: fs.readFileSync(indexPath, 'utf-8')
    };
  }
  return cachedIndexHtml.html;
}

/**
 * Renders dist/index.html with server-injected Open Graph & Twitter metadata
 * for live public campaign routes (/:brandSlug/:pageSlug) so WhatsApp, iMessage,
 * Slack, and Telegram show rich campaign cards automatically.
 */
export async function renderIndexWithOgMeta(req: Request, indexPath: string): Promise<string> {
  const baseHtml = readIndexHtml(indexPath);
  const baseUrl = publicBaseUrl(req) || `${req.protocol}://${req.get('host') || 'events.707.co.id'}`;

  const segments = req.path.split('/').filter(Boolean);
  let meta: ResolvedOgMeta | null = null;

  if (segments.length === 2) {
    const [brandSlug, pageSlug] = segments.map(s => {
      try { return decodeURIComponent(s); } catch { return s; }
    });
    if (
      brandSlug &&
      pageSlug &&
      !isReservedSlug(brandSlug) &&
      !EXTRA_NON_CAMPAIGN_PREFIXES.has(brandSlug.toLowerCase()) &&
      !pageSlug.includes('.')
    ) {
      try {
        const found = await lookupLiveCampaignBySlug(brandSlug, pageSlug);
        if (found) {
          meta = extractCampaignOgMeta(found.project, found.brandName, baseUrl, req.path);
        }
      } catch (err: any) {
        console.warn('[OG Meta] Campaign lookup skipped:', err?.message || err);
      }
    }
  }

  if (!meta) {
    meta = {
      title: '707 Design Studio',
      description: 'Design, publish, and manage brand events, drops, and digital guest passes.',
      image: `${baseUrl}/icons/og-default.jpg`,
      url: `${baseUrl}${req.path === '/' ? '' : req.path}`,
      siteName: '707 Design Studio',
      type: 'website'
    };
  }

  const tags = buildMetaTagsHtml(meta);
  const withTitle = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(meta.title)}</title>`);
  if (withTitle.includes('<!-- OG_META_START -->') && withTitle.includes('<!-- OG_META_END -->')) {
    return withTitle.replace(
      /<!-- OG_META_START -->[\s\S]*?<!-- OG_META_END -->/,
      `<!-- OG_META_START -->\n    ${tags}\n    <!-- OG_META_END -->`
    );
  }
  return withTitle.replace('</head>', `    ${tags}\n  </head>`);
}
