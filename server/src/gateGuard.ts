import { Request, Response, NextFunction } from 'express';
import { optionalClaims, accountStillActive } from './auth.js';
import { scrubSubmission, scrubProject, scrubQueueSettings } from './gateScrub.js';

export { scrubSubmission };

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
    p === '/submissions/station-status' ||
    p === '/submissions/reassign-station'
  )) return true;
  // Cancel a wrong admit or advance an engraving/service stage (body strictly scoped below).
  if (method === 'PATCH' && /^\/submissions\/[^/]+$/.test(p) && p !== '/submissions/check-in') return true;
  return false;
}

/** Rewrites the JSON this request is about to send, per route. */
function scrubBody(path: string, body: any): any {
  if (!body || typeof body !== 'object') return body;
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/pages' && Array.isArray(body.data)) return { ...body, data: body.data.map(scrubProject) };
  if (p === '/submissions/queue-settings') {
    return body.data ? { ...body, data: scrubQueueSettings(body.data) } : body;
  }
  if (p === '/submissions/call-next' || p === '/submissions/call-batch' || p === '/submissions/station-status') {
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

  // A gate tablet may only pause/resume its own station status (claims.sub).
  if (req.method === 'POST' && path.replace(/\/+$/, '') === '/submissions/station-status' && req.body && typeof req.body === 'object') {
    req.body = {
      page_id: req.body.page_id,
      paused: Boolean(req.body.paused),
      station_id: claims.sub
    };
  }

  // Gate tablets may reassign an engraving order to another active station or return it to queue.
  if (req.method === 'POST' && path.replace(/\/+$/, '') === '/submissions/reassign-station' && req.body && typeof req.body === 'object') {
    req.body = {
      submission_id: req.body.submission_id,
      station_id: req.body.station_id ?? null
    };
  }

  const originalJson = res.json.bind(res);
  res.json = ((body: any) => originalJson(scrubBody(path, body))) as typeof res.json;
  next();
}
