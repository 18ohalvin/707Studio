import { Request, Response, NextFunction } from 'express';
import { optionalClaims, accountStillActive } from './auth.js';

/**
 * Gate-security accounts (door staff, possibly from outside the company) may use the
 * door scanner and nothing else. This guard sits in front of every /api route and, for
 * such an account only:
 *  - refuses the request if the account was suspended or has expired, even with a token
 *    that is still valid;
 *  - refuses every route the scanner does not use (editing, guest export, status changes,
 *    deleting, raffle, ticket emails, team, media, ...);
 *  - and trims what the scanner is given: a guest's email, other answers and device data
 *    never reach the tablet, and only the last four digits of the phone number do.
 * Everyone else passes through untouched.
 */

const PHONE_KEY = /whats\s?app|phone|telp|telepon|\bwa\b|mobile|hp\b/i;
const KEPT_ANSWERS = [
  'fullName',
  'First Name',
  'Last Name',
  'Guest Type',
  'VIP Label',
  'Access Valid For',
  'Engraving Order',
  'Menu Wishlist'
];
const ALLOWED_GATE_QUEUE_STATUSES = new Set(['admitted', 'engraving', 'ready_pickup', 'completed']);

/** What a gate account may call. Paths are relative to /api. */
function allowed(method: string, path: string): boolean {
  const p = path.replace(/\/+$/, '') || '/';
  if (method === 'GET' && (p === '/health' || p === '/auth/session' || p === '/brands')) return true;
  if (method === 'POST' && p === '/auth/logout') return true;
  if (method === 'GET' && (p === '/pages' || p === '/submissions' || p === '/submissions/queue-settings')) return true;
  if (method === 'GET' && /^\/submissions\/pass\/[^/]+$/.test(p)) return true;
  if (method === 'GET' && /^\/menu-availability\/[^/]+$/.test(p)) return true;
  if (method === 'POST' && (
    p === '/submissions/check-in' ||
    p === '/submissions/call-next' ||
    p === '/submissions/call-batch' ||
    p === '/submissions/queue-settings'
  )) return true;
  // Cancel a wrong admit or advance an engraving/service stage (body strictly scoped below).
  if (method === 'PATCH' && /^\/submissions\/[^/]+$/.test(p) && p !== '/submissions/check-in') return true;
  return false;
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

function scrubScannerWidgets(tree: any): any[] {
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
          vipLabel: typeof w.props?.vipLabel === 'string' ? w.props.vipLabel : ''
        }
      });
    }
  }
  return out;
}

function scrubProject(p: any) {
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

function scrubQueueSettings(s: any) {
  if (!s || typeof s !== 'object') return s;
  return {
    enabled: Boolean(s.enabled),
    maxCapacity: s.maxCapacity,
    engravingStations: s.engravingStations ?? s.rules?.door?.engravingStations ?? 1,
    currentCalledNumber: s.currentCalledNumber,
    rules: {
      door: s.rules?.door || undefined,
      queue: s.rules?.queue || undefined
    }
  };
}

function safeParse(text: string): any {
  try { return JSON.parse(text); } catch { return {}; }
}

/** Rewrites the JSON this request is about to send, per route. */
function scrubBody(path: string, body: any): any {
  if (!body || typeof body !== 'object') return body;
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/pages' && Array.isArray(body.data)) return { ...body, data: body.data.map(scrubProject) };
  if (p === '/submissions/queue-settings') {
    return body.data ? { ...body, data: scrubQueueSettings(body.data) } : body;
  }
  if (p === '/submissions/call-next' || p === '/submissions/call-batch') {
    return body;
  }
  if (p.startsWith('/submissions')) {
    const next: any = { ...body };
    if (Array.isArray(body.data)) next.data = body.data.map(scrubSubmission);
    else if (body.data && typeof body.data === 'object') next.data = scrubSubmission(body.data);
    if (Array.isArray(body.promoted)) next.promoted = body.promoted.map(scrubSubmission);
    return next;
  }
  return body;
}

export async function gateGuard(req: Request, res: Response, next: NextFunction) {
  const claims = optionalClaims(req);
  if (!claims || claims.role !== 'gate') return next();

  try {
    if (!(await accountStillActive(claims.sub))) {
      return res.status(401).json({ success: false, error: 'This account is no longer active. Please sign in again or contact Superadmin.' });
    }
  } catch {
    return res.status(503).json({ success: false, error: 'Could not verify this account right now. Please try again.' });
  }

  // Taken now: inside a router req.path is relative to where the router is mounted.
  const path = req.path;
  if (!allowed(req.method, path)) {
    return res.status(403).json({ success: false, error: 'This account can only use the door scanner.' });
  }

  // Gate staff may only adjust check-in/out or safe service queue stages (never approval/decline status).
  if (req.method === 'PATCH' && req.body && typeof req.body === 'object') {
    const { checked_in, checked_out, operator, queue_status } = req.body;
    const sanitized: Record<string, unknown> = { checked_in, checked_out, operator };
    if (typeof queue_status === 'string' && ALLOWED_GATE_QUEUE_STATUSES.has(queue_status)) {
      sanitized.queue_status = queue_status;
    }
    req.body = sanitized;
  }

  // On queue-settings POST, gate staff may only adjust active engraving station count (1..6).
  if (req.method === 'POST' && path.replace(/\/+$/, '') === '/submissions/queue-settings' && req.body && typeof req.body === 'object') {
    const rawStations = req.body?.settings?.engravingStations ?? req.body?.settings?.rules?.door?.engravingStations;
    const clamped = Math.max(1, Math.min(6, Math.round(Number(rawStations) || 1)));
    req.body = {
      page_id: req.body.page_id,
      settings: {
        engravingStations: clamped,
        rules: { door: { engravingStations: clamped } }
      }
    };
  }

  const originalJson = res.json.bind(res);
  res.json = ((body: any) => originalJson(scrubBody(path, body))) as typeof res.json;
  next();
}
