/**
 * Pure response-scrubbing helpers for gate-security accounts (zero runtime dependencies
 * so both server middleware and frontend Vitest suites can import them cleanly).
 */

const PHONE_KEY = /whats\s?app|phone|telp|telepon|\bwa\b|mobile|hp\b/i;
const KEPT_ANSWERS = [
  'fullName',
  'First Name',
  'Last Name',
  'Guest Type',
  'VIP Label',
  'Access Valid For',
  'event_iso_date',
  'event_date',
  'eventDate',
  'Event Date',
  'Date',
  'selected_sessions',
  'Engraving Order',
  'Menu Wishlist',
  '_assigned_station',
  '_assigned_station_id'
];

function safeParse(text: string): any {
  try { return JSON.parse(text); } catch { return {}; }
}

export function scrubSubmission(row: any): any {
  if (!row || typeof row !== 'object') return row;
  const form = typeof row.form_data === 'string' ? safeParse(row.form_data) : (row.form_data || {});
  const form_data: Record<string, unknown> = {};
  for (const key of KEPT_ANSWERS) if (form[key] !== undefined) form_data[key] = form[key];
  for (const key of Object.keys(form)) {
    if (PHONE_KEY.test(key) && form[key]) {
      form_data[key] = String(form[key]).replace(/\D/g, '').slice(-4);
      break;
    }
  }
  return {
    id: row.id,
    page_id: row.page_id,
    brand_slug: row.brand_slug,
    submission_type: row.submission_type,
    status: row.status,
    ticket_code: row.ticket_code,
    queue_number: row.queue_number ?? null,
    queue_status: row.queue_status ?? null,
    party_size: row.party_size ?? 1,
    checked_in_at: row.checked_in_at,
    checked_in_by: row.checked_in_by,
    checked_out_at: row.checked_out_at,
    created_at: row.created_at,
    duplicate_of: row.duplicate_of,
    form_data
  };
}

export function scrubScannerWidgets(tree: any): any[] {
  if (!Array.isArray(tree)) return [];
  const out: any[] = [];
  for (const w of tree) {
    if (!w || typeof w !== 'object') continue;
    if (w.type === 'EngravingOrder') {
      out.push({ id: w.id, type: w.type, isHidden: Boolean(w.isHidden), props: {} });
    } else if (w.type === 'MenuCatalog') {
      const items = Array.isArray(w.props?.items)
        ? w.props.items
          .filter((it: any) => it && it.id && it.imageUrl)
          .map((it: any) => ({ id: it.id, imageUrl: it.imageUrl }))
        : [];
      out.push({
        id: w.id,
        type: w.type,
        isHidden: Boolean(w.isHidden),
        props: { wishlistEnabled: Boolean(w.props?.wishlistEnabled), items }
      });
    } else if (w.type === 'GuestEPass' || w.type === 'LiveQueuePass') {
      out.push({
        id: w.id,
        type: w.type,
        isHidden: Boolean(w.isHidden),
        props: {
          vipAccessEnabled: Boolean(w.props?.vipAccessEnabled),
          vipLabel: typeof w.props?.vipLabel === 'string' ? w.props.vipLabel : '',
          ...(w.props?.engravingFlowMode ? { engravingFlowMode: w.props.engravingFlowMode } : {})
        }
      });
    }
  }
  return out;
}

export function scrubProject(p: any) {
  const pages = typeof p?.pages === 'string' ? safeParse(p.pages) : p?.pages;
  const widgetTree = typeof p?.widget_tree === 'string' ? safeParse(p.widget_tree) : p?.widget_tree;
  const eventConfig = typeof p?.event_config === 'string' ? safeParse(p.event_config) : p?.event_config;
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    brand_slug: p.brand_slug,
    status: p.status,
    event_config: eventConfig || null,
    widget_tree: scrubScannerWidgets(widgetTree),
    pages: Array.isArray(pages)
      ? pages.map((pg: any) => ({
          id: pg?.id,
          kind: pg?.kind,
          audience: pg?.audience,
          vipRole: pg?.vipRole,
          page_settings: pg?.page_settings?.eventConfig ? { eventConfig: pg.page_settings.eventConfig } : undefined,
          widget_tree: scrubScannerWidgets(pg?.widget_tree)
        }))
      : []
  };
}

export function scrubQueueSettings(s: any) {
  if (!s || typeof s !== 'object') return s;
  return {
    enabled: Boolean(s.enabled),
    maxCapacity: s.maxCapacity,
    engravingStations: s.engravingStations ?? s.rules?.door?.engravingStations ?? 1,
    pausedStations: Array.isArray(s.pausedStations) ? s.pausedStations : [],
    serviceStations: Array.isArray(s.serviceStations) ? s.serviceStations : [],
    currentCalledNumber: s.currentCalledNumber,
    rules: {
      door: s.rules?.door || undefined,
      queue: s.rules?.queue || undefined
    }
  };
}
