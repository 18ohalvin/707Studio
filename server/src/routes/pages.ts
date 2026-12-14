import { Router, Request, Response } from 'express';
import { pool, getDbStatus } from '../db.js';
import { readDataFile, writeDataFile } from '../fileStorage.js';
import { externalizeInlineImages } from '../inlineImages.js';
import { requireAuth, getClaims, isSuperAdminClaims, optionalClaims, type SessionClaims } from '../auth.js';
import { canAccessProject, canEditProject, canManageCollaborators, canUseBrandSlug, findProject, userHasBrandEligibility } from '../access.js';
import { broadcastProjectEvent } from '../presence.js';
import { clearSlotCache } from '../slots.js';
import {
  rowToProject, forClient, liveView, isLive, listHistory,
  submitForReview, publishProject, declineProject, discardChanges, restoreFromHistory, unpublishProject
} from '../publishing.js';
import {
  extractProjectVipConfig,
  generateServerVipToken,
  isValidVipToken,
  sanitizePublicProjectForAudience,
  setVipTokenInContainer
} from '../vipAccess.js';

export const pagesRouter = Router();

// Persistent fallback pages storage (survives restarts and standalone sessions)
let inMemoryPages: any[] = readDataFile<any[]>('pages.json', []);

/**
 * Refuses a write to a project this account cannot see. A missing project is
 * allowed through — that is a create. Without this, a device holding a stale
 * local copy of another team's project would overwrite it on its next sync.
 */
async function denyIfForeign(res: Response, id: string): Promise<boolean> {
  const existing = await findProject(id);
  if (existing && !canAccessProject(getClaims(res), existing)) {
    res.status(403).json({ success: false, error: 'This project belongs to another account.' });
    return true;
  }
  return false;
}

async function denyIfReadOnly(res: Response, id: string): Promise<boolean> {
  const existing = await findProject(id);
  if (!existing) return false;
  const claims = getClaims(res);
  if (!canAccessProject(claims, existing)) {
    res.status(403).json({ success: false, error: 'This project belongs to another account.' });
    return true;
  }
  if (!canEditProject(claims, existing)) {
    res.status(403).json({ success: false, error: 'You have view-only access to this campaign.' });
    return true;
  }
  return false;
}

async function loadAllUsersSafe(): Promise<any[]> {
  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query('SELECT id, name, email, role, assigned_brands, avatar_url, status FROM users ORDER BY name ASC');
      return result.rows.map((r: any) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        role: r.role || 'editor',
        assignedBrands: typeof r.assigned_brands === 'string' ? JSON.parse(r.assigned_brands) : (r.assigned_brands || []),
        avatarUrl: r.avatar_url || '',
        status: r.status || 'active'
      }));
    } catch (err: any) {
      console.error('[DB] Error reading users for collaborator lookup:', err.message);
    }
  }
  const raw = readDataFile<any[]>('users.json', []);
  return raw.map((u: any) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role || 'editor',
    assignedBrands: Array.isArray(u.assignedBrands) ? u.assignedBrands : (Array.isArray(u.assigned_brands) ? u.assigned_brands : []),
    avatarUrl: u.avatarUrl || u.avatar_url || '',
    status: u.status || 'active'
  }));
}

function makeInitials(name: string): string {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  return String(name || 'U').slice(0, 2).toUpperCase();
}

/** Display name for history entries ("who did this"), sent by the studio UI. */
function actorFrom(req: Request): string | undefined {
  const name = String(req.body?.actor || '').trim();
  return name ? name.slice(0, 150) : undefined;
}

// GET /api/pages - list this account's projects (optionally filter by brand_slug or status)
pagesRouter.get('/', requireAuth, async (req: Request, res: Response) => {
  const { brand_slug, status } = req.query;
  const claims = getClaims(res);

  if (getDbStatus().isConnected) {
    try {
      let query = 'SELECT * FROM pages WHERE 1=1';
      const params: any[] = [];
      if (brand_slug) {
        params.push(brand_slug);
        query += ` AND brand_slug = $${params.length}`;
      }
      if (status) {
        params.push(status);
        query += ` AND status = $${params.length}`;
      }
      query += ' ORDER BY updated_at DESC';
      const result = await pool.query(query, params);
      const tombstones = await pool.query('SELECT id FROM deleted_pages');
      const rows = result.rows.map(rowToProject).filter(r => canAccessProject(claims, r)).map(forClient);
      // Devices prune their local copies from this list; without it a stale
      // copy keeps reappearing in the project list after a delete.
      return res.json({ success: true, data: rows, deleted: tombstones.rows.map(t => t.id) });
    } catch (err: any) {
      console.error('[DB] Error querying pages from DB:', err.message);
    }
  }

  inMemoryPages = readDataFile<any[]>('pages.json', inMemoryPages);
  let filtered = [...inMemoryPages];
  if (brand_slug) {
    filtered = filtered.filter(p => p.brand_slug === brand_slug);
  }
  if (status) {
    filtered = filtered.filter(p => p.status === status);
  }
  return res.json({ success: true, data: filtered.map(rowToProject).filter(p => canAccessProject(claims, p)).map(forClient) });
});

// GET /api/pages/:id/eligible-collaborators - Same-brand active team members eligible to be invited
pagesRouter.get('/:id/eligible-collaborators', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const project = await findProject(id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });
  const claims = getClaims(res);
  if (!canAccessProject(claims, project)) {
    return res.status(403).json({ success: false, error: 'This project belongs to another account.' });
  }

  const brandSlug = String(project.brand_slug || 'atmos');
  const ownerId = String(project.owner_id || '');
  const ownerEmail = String(project.owner_email || '').toLowerCase().trim();
  const users = await loadAllUsersSafe();

  const eligible = users
    .filter((u) => {
      if (u.status && u.status !== 'active') return false;
      if (u.role === 'gate') return false;
      const uEmail = String(u.email || '').toLowerCase().trim();
      if ((ownerId && u.id === ownerId) || (ownerEmail && uEmail === ownerEmail)) return false;
      if (u.role === 'superadmin') return true;
      return userHasBrandEligibility(u.assignedBrands, brandSlug);
    })
    .map((u) => ({
      userId: u.id,
      name: u.name,
      email: u.email,
      initials: makeInitials(u.name),
      avatarUrl: u.avatarUrl || '',
      role: u.role,
      assignedBrands: u.assignedBrands
    }));

  return res.json({ success: true, data: eligible, brand_slug: brandSlug });
});

// PUT /api/pages/:id/collaborators - Owner/Superadmin manages invited same-brand teammates & roles
pagesRouter.put('/:id/collaborators', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const project = await findProject(id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });
  const claims = getClaims(res);
  if (!canManageCollaborators(claims, project)) {
    return res.status(403).json({ success: false, error: 'Only the project owner or superadmin can manage collaborators.' });
  }

  const brandSlug = String(project.brand_slug || 'atmos');
  const requestedList = Array.isArray(req.body?.collaborators) ? req.body.collaborators : [];
  const requestedMode = req.body?.access_mode === 'brand' ? 'brand' : 'invite_only';
  const users = await loadAllUsersSafe();
  const now = new Date().toISOString();
  const ownerId = String(project.owner_id || '');
  const ownerEmail = String(project.owner_email || '').toLowerCase().trim();

  const sanitized: any[] = [];
  const seen = new Set<string>();

  for (const item of requestedList) {
    const rawId = String(item?.userId || '').trim();
    const rawEmail = String(item?.email || '').toLowerCase().trim();
    const matched = users.find((u) =>
      (rawId && u.id === rawId) || (rawEmail && String(u.email || '').toLowerCase().trim() === rawEmail)
    );
    if (!matched) {
      return res.status(400).json({ success: false, error: `Team member "${item?.email || item?.name || 'unknown'}" was not found.` });
    }
    if (matched.status && matched.status !== 'active') {
      return res.status(400).json({ success: false, error: `${matched.name} is not an active account.` });
    }
    if (matched.role === 'gate') {
      return res.status(400).json({ success: false, error: 'Door scanner (gate) accounts cannot be invited as campaign collaborators.' });
    }
    const mEmail = String(matched.email || '').toLowerCase().trim();
    if ((ownerId && matched.id === ownerId) || (ownerEmail && mEmail === ownerEmail)) continue;
    if (matched.role !== 'superadmin' && !userHasBrandEligibility(matched.assignedBrands, brandSlug)) {
      return res.status(403).json({
        success: false,
        error: `${matched.name} does not have access to the "${brandSlug}" brand workspace. Ask a Superadmin to grant multi-brand access first.`
      });
    }
    if (seen.has(matched.id)) continue;
    seen.add(matched.id);

    sanitized.push({
      userId: matched.id,
      email: mEmail,
      name: matched.name,
      initials: makeInitials(matched.name),
      avatarUrl: matched.avatarUrl || '',
      role: item?.role === 'viewer' ? 'viewer' : 'editor',
      invitedAt: item?.invitedAt || now,
      invitedBy: item?.invitedBy || claims.email || claims.sub
    });
  }

  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query(
        `UPDATE pages SET collaborators = $1, access_mode = $2, updated_at = $3 WHERE id = $4 RETURNING *`,
        [JSON.stringify(sanitized), requestedMode, now, id]
      );
      if (!result.rows[0]) return res.status(404).json({ success: false, error: 'Project not found.' });
      broadcastProjectEvent(id, {
        type: 'collaborators_updated',
        projectId: id,
        collaborators: sanitized,
        access_mode: requestedMode
      });
      return res.json({ success: true, data: forClient(rowToProject(result.rows[0])) });
    } catch (err: any) {
      console.error('[DB] Error saving collaborators:', err.message);
      return res.status(500).json({ success: false, error: 'Could not save collaborators.' });
    }
  }

  inMemoryPages = readDataFile<any[]>('pages.json', inMemoryPages);
  const idx = inMemoryPages.findIndex(p => p.id === id);
  if (idx < 0) return res.status(404).json({ success: false, error: 'Project not found.' });
  inMemoryPages[idx] = { ...inMemoryPages[idx], collaborators: sanitized, access_mode: requestedMode, updated_at: now };
  writeDataFile('pages.json', inMemoryPages);
  broadcastProjectEvent(id, {
    type: 'collaborators_updated',
    projectId: id,
    collaborators: sanitized,
    access_mode: requestedMode
  });
  return res.json({ success: true, data: forClient(rowToProject(inMemoryPages[idx])) });
});

// ============================================================================
// FIGMA-STYLE LIVE WIDGET & CANVAS COMMENTS (Owner, Editor, Viewer, Superadmin)
// ============================================================================

const COMMENT_COLORS = ['#0D72CB', '#2e7d32', '#7e2c32', '#8f7c50', '#6366f1', '#0f766e', '#c2410c'];

function pickAuthorColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = ((hash << 5) - hash) + seed.charCodeAt(i);
  return COMMENT_COLORS[Math.abs(hash) % COMMENT_COLORS.length];
}

function parseCommentsList(raw: any): any[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function extractCommentMentions(body: string, rawMentions: any, project: any, claims: SessionClaims): string[] {
  const out = new Set<string>();
  if (Array.isArray(rawMentions)) {
    for (const m of rawMentions) {
      const v = String(m || '').trim();
      if (v) out.add(v);
    }
  }
  const lowerBody = body.toLowerCase();
  if (/(?:^|\s)@(superadmin|707\s*admin|admin)\b/i.test(body)) {
    out.add('superadmin');
  }
  const ownerId = String(project?.owner_id || '').trim();
  const ownerEmail = String(project?.owner_email || '').toLowerCase().trim();
  const ownerName = String(project?.created_by || '').trim();
  if (ownerName && lowerBody.includes(`@${ownerName.toLowerCase()}`)) {
    if (ownerId) out.add(ownerId);
    if (ownerEmail) out.add(ownerEmail);
  }
  if (ownerEmail && lowerBody.includes(`@${ownerEmail}`)) {
    if (ownerId) out.add(ownerId);
    out.add(ownerEmail);
  }
  const collabs = Array.isArray(project?.collaborators) ? project.collaborators : [];
  for (const c of collabs) {
    const cName = String(c?.name || '').trim();
    const cEmail = String(c?.email || '').toLowerCase().trim();
    const cId = String(c?.userId || '').trim();
    if ((cName && lowerBody.includes(`@${cName.toLowerCase()}`)) || (cEmail && lowerBody.includes(`@${cEmail}`))) {
      if (cId) out.add(cId);
      if (cEmail) out.add(cEmail);
    }
  }
  // Whenever Superadmin comments on a brand campaign, automatically tag the project owner
  if (isSuperAdminClaims(claims)) {
    const isSelfOwned = (ownerId && ownerId === claims.sub) || (ownerEmail && ownerEmail === String(claims.email || '').toLowerCase());
    if (!isSelfOwned) {
      if (ownerId) out.add(ownerId);
      if (ownerEmail) out.add(ownerEmail);
    }
  }
  return Array.from(out);
}

async function resolveCommentAuthor(claims: SessionClaims): Promise<{ id: string; name: string; email: string; initials: string; color: string }> {
  const users = await loadAllUsersSafe();
  const matched = users.find(
    u => u.id === claims.sub || (claims.email && String(u.email || '').toLowerCase() === String(claims.email).toLowerCase())
  );
  const name = matched?.name || (claims.email ? claims.email.split('@')[0] : 'Studio Member');
  const email = matched?.email || claims.email || '';
  const id = matched?.id || claims.sub || email || 'member';
  return {
    id,
    name,
    email,
    initials: makeInitials(name),
    color: claims.role === 'superadmin' ? '#7e2c32' : pickAuthorColor(id)
  };
}

async function persistProjectComments(projectId: string, comments: any[], actorName?: string, threadId?: string) {
  const now = new Date().toISOString();
  if (getDbStatus().isConnected) {
    await pool.query(
      `UPDATE pages SET comments = $1::jsonb, updated_at = $2 WHERE id = $3`,
      [JSON.stringify(comments), now, projectId]
    );
  } else {
    inMemoryPages = readDataFile<any[]>('pages.json', inMemoryPages);
    const idx = inMemoryPages.findIndex(p => p.id === projectId);
    if (idx >= 0) {
      inMemoryPages[idx] = { ...inMemoryPages[idx], comments, updated_at: now };
      writeDataFile('pages.json', inMemoryPages);
    }
  }
  broadcastProjectEvent(projectId, {
    type: 'comments_updated',
    projectId,
    comments,
    actorName,
    threadId
  });
}

// GET /api/pages/:id/comments/threads - List all canvas comment threads for a campaign
pagesRouter.get('/:id/comments/threads', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const project = await findProject(id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });
  const claims = getClaims(res);
  if (claims.role === 'gate' || !canAccessProject(claims, project)) {
    return res.status(403).json({ success: false, error: 'You do not have access to this campaign.' });
  }
  return res.json({ success: true, data: parseCommentsList(project.comments) });
});

// POST /api/pages/:id/comments/threads - Drop a new Figma-style comment pin (Owner, Editor, Viewer, Superadmin)
pagesRouter.post('/:id/comments/threads', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const project = await findProject(id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });
  const claims = getClaims(res);
  if (claims.role === 'gate' || !canAccessProject(claims, project)) {
    return res.status(403).json({ success: false, error: 'You do not have access to comment on this campaign.' });
  }

  const body = String(req.body?.body || '').trim().slice(0, 1500);
  if (!body) return res.status(400).json({ success: false, error: 'Comment text is required.' });

  const author = await resolveCommentAuthor(claims);
  const mentions = extractCommentMentions(body, req.body?.mentions, project, claims);
  const now = new Date().toISOString();
  const thread = {
    id: `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    pageId: String(req.body?.pageId || ''),
    pageIndex: Math.max(0, Number(req.body?.pageIndex ?? 0) || 0),
    widgetId: req.body?.widgetId ? String(req.body.widgetId) : null,
    widgetLabel: req.body?.widgetLabel ? String(req.body.widgetLabel).slice(0, 80) : null,
    xPct: Math.min(98, Math.max(2, Number(req.body?.xPct ?? 50) || 50)),
    yPct: Math.min(98, Math.max(2, Number(req.body?.yPct ?? 50) || 50)),
    status: 'open' as const,
    authorId: author.id,
    authorName: author.name,
    authorEmail: author.email,
    authorInitials: author.initials,
    authorColor: author.color,
    body,
    mentions,
    replies: [],
    createdAt: now,
    updatedAt: now,
    resolvedAt: null,
    resolvedBy: null
  };

  const comments = [...parseCommentsList(project.comments), thread];
  try {
    await persistProjectComments(id, comments, author.name, thread.id);
    return res.status(201).json({ success: true, data: thread, comments });
  } catch (err: any) {
    console.error('[Comments] Create error:', err.message);
    return res.status(500).json({ success: false, error: 'Could not save comment.' });
  }
});

// POST /api/pages/:id/comments/:threadId/replies - Reply to an existing comment thread
pagesRouter.post('/:id/comments/:threadId/replies', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const threadId = String(req.params.threadId);
  const project = await findProject(id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });
  const claims = getClaims(res);
  if (claims.role === 'gate' || !canAccessProject(claims, project)) {
    return res.status(403).json({ success: false, error: 'You do not have access to reply on this campaign.' });
  }

  const body = String(req.body?.body || '').trim().slice(0, 1500);
  if (!body) return res.status(400).json({ success: false, error: 'Reply text is required.' });

  const comments = parseCommentsList(project.comments);
  const idx = comments.findIndex(c => c.id === threadId);
  if (idx < 0) return res.status(404).json({ success: false, error: 'Comment thread not found.' });

  const author = await resolveCommentAuthor(claims);
  const mentions = extractCommentMentions(body, req.body?.mentions, project, claims);
  const now = new Date().toISOString();
  const reply = {
    id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    authorId: author.id,
    authorName: author.name,
    authorEmail: author.email,
    authorInitials: author.initials,
    authorColor: author.color,
    body,
    mentions,
    createdAt: now
  };

  const nextThread = {
    ...comments[idx],
    replies: [...(Array.isArray(comments[idx].replies) ? comments[idx].replies : []), reply],
    updatedAt: now
  };
  const nextComments = [...comments];
  nextComments[idx] = nextThread;

  try {
    await persistProjectComments(id, nextComments, author.name, threadId);
    return res.status(201).json({ success: true, data: nextThread, comments: nextComments });
  } catch (err: any) {
    console.error('[Comments] Reply error:', err.message);
    return res.status(500).json({ success: false, error: 'Could not save reply.' });
  }
});

// PATCH /api/pages/:id/comments/:threadId - Resolve/Reopen or reposition a comment pin
pagesRouter.patch('/:id/comments/:threadId', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const threadId = String(req.params.threadId);
  const project = await findProject(id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });
  const claims = getClaims(res);
  if (claims.role === 'gate' || !canAccessProject(claims, project)) {
    return res.status(403).json({ success: false, error: 'You do not have access to this campaign.' });
  }

  const comments = parseCommentsList(project.comments);
  const idx = comments.findIndex(c => c.id === threadId);
  if (idx < 0) return res.status(404).json({ success: false, error: 'Comment thread not found.' });

  const current = comments[idx];
  const isAuthor = current.authorId === claims.sub || (claims.email && String(current.authorEmail || '').toLowerCase() === claims.email.toLowerCase());
  if (!canEditProject(claims, project) && !isAuthor) {
    return res.status(403).json({ success: false, error: 'Only Editors, the Owner, or the comment author can update this thread.' });
  }

  const author = await resolveCommentAuthor(claims);
  const now = new Date().toISOString();
  const nextStatus = req.body?.status === 'resolved' ? 'resolved' : (req.body?.status === 'open' ? 'open' : current.status);
  const nextThread = {
    ...current,
    status: nextStatus,
    resolvedAt: nextStatus === 'resolved' ? (current.resolvedAt || now) : null,
    resolvedBy: nextStatus === 'resolved' ? (current.resolvedBy || author.name) : null,
    xPct: req.body?.xPct !== undefined ? Math.min(98, Math.max(2, Number(req.body.xPct))) : current.xPct,
    yPct: req.body?.yPct !== undefined ? Math.min(98, Math.max(2, Number(req.body.yPct))) : current.yPct,
    updatedAt: now
  };
  const nextComments = [...comments];
  nextComments[idx] = nextThread;

  try {
    await persistProjectComments(id, nextComments, author.name, threadId);
    return res.json({ success: true, data: nextThread, comments: nextComments });
  } catch (err: any) {
    console.error('[Comments] Patch error:', err.message);
    return res.status(500).json({ success: false, error: 'Could not update comment.' });
  }
});

// DELETE /api/pages/:id/comments/:threadId - Delete a comment thread
pagesRouter.delete('/:id/comments/:threadId', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const threadId = String(req.params.threadId);
  const project = await findProject(id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });
  const claims = getClaims(res);
  if (claims.role === 'gate' || !canAccessProject(claims, project)) {
    return res.status(403).json({ success: false, error: 'You do not have access to this campaign.' });
  }

  const comments = parseCommentsList(project.comments);
  const target = comments.find(c => c.id === threadId);
  if (!target) return res.status(404).json({ success: false, error: 'Comment thread not found.' });

  const isAuthor = target.authorId === claims.sub || (claims.email && String(target.authorEmail || '').toLowerCase() === claims.email.toLowerCase());
  if (!canEditProject(claims, project) && !isAuthor) {
    return res.status(403).json({ success: false, error: 'Only Editors, the Owner, or the comment author can delete this thread.' });
  }

  const nextComments = comments.filter(c => c.id !== threadId);
  const author = await resolveCommentAuthor(claims);
  try {
    await persistProjectComments(id, nextComments, author.name, threadId);
    return res.json({ success: true, comments: nextComments });
  } catch (err: any) {
    console.error('[Comments] Delete error:', err.message);
    return res.status(500).json({ success: false, error: 'Could not delete comment.' });
  }
});

// GET /api/pages/:id/history/entries - Build history of a project, newest first.
// Three segments so it can never collide with the public /:brandSlug/:pageSlug
// route (a campaign could be called "history").
pagesRouter.get('/:id/history/entries', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (await denyIfForeign(res, id)) return;
  try {
    return res.json({ success: true, data: await listHistory(id) });
  } catch (err: any) {
    console.error('[DB] Error reading project history:', err.message);
    return res.status(500).json({ success: false, error: 'Could not load the history.' });
  }
});

// GET /api/pages/:brandSlug/:pageSlug - Public live page endpoint
// Visitors get the live version — the snapshot frozen at the last publish —
// never the working copy being edited. A campaign that was never published
// answers only to its owner and the superadmin (recognised by their token);
// anyone else gets the same 404 as a page that does not exist.
pagesRouter.get('/:brandSlug/:pageSlug', async (req: Request, res: Response) => {
  const brandSlug = String(req.params.brandSlug || '');
  const pageSlug = String(req.params.pageSlug || '');
  const normalize = (str: string) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const normBrand = normalize(brandSlug);
  const normPage = normalize(pageSlug);

  let row: any = null;

  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query(
        `SELECT * FROM pages
         WHERE (brand_slug = $1 OR regexp_replace(lower(brand_slug), '[^a-z0-9]', '', 'g') = $2)
           AND (slug = $3 OR regexp_replace(lower(slug), '[^a-z0-9]', '', 'g') = $4
                OR regexp_replace(lower(live_snapshot->>'slug'), '[^a-z0-9]', '', 'g') = $4)
         ORDER BY (live_snapshot IS NOT NULL) DESC, updated_at DESC
         LIMIT 1`,
        [brandSlug, normBrand, pageSlug, normPage]
      );
      row = result.rows[0] || null;
    } catch (err: any) {
      console.error('[DB] Error querying single page from DB:', err.message);
      return res.status(500).json({ success: false, error: 'Could not load this page — please try again.' });
    }
  } else {
    inMemoryPages = readDataFile<any[]>('pages.json', inMemoryPages);
    const matches = inMemoryPages.filter(p => {
      const pBrand = normalize(p.brand_slug);
      const slugs = [p.slug, p.live_snapshot?.slug].filter(Boolean).map(normalize);
      return (pBrand === normBrand || p.brand_slug === brandSlug) && (slugs.includes(normPage) || p.slug === pageSlug);
    });
    row = matches.find(p => p.live_snapshot) || matches.find(p => ['approved', 'published'].includes(p.status)) || matches[0] || null;
  }

  if (!row) return res.status(404).json({ success: false, error: 'Activation page not found' });
  const project = rowToProject(row);
  const claims = optionalClaims(req);
  const isStaff = Boolean(claims && canAccessProject(claims, project));
  const rawVipQuery = String(req.query?.vip || '').trim();

  if (isLive(project)) {
    const liveRaw = liveView(project);
    const vipCfg = extractProjectVipConfig(liveRaw);
    const vipVerified = Boolean(vipCfg.enabled && vipCfg.token && rawVipQuery && isValidVipToken(rawVipQuery, vipCfg.token));
    const live = forClient(liveRaw);
    if (isStaff) return res.json({ success: true, data: { ...live, vip_verified: vipVerified } });
    // Visitors get the page, not who on the team made it or who collaborates on it,
    // and never receive the secret VIP token or private VIP pages without a verified ?vip= token.
    const { owner_id, owner_email, created_by, published_by, collaborators, access_mode, comments, ...publicPage } = live;
    return res.json({ success: true, data: sanitizePublicProjectForAudience(publicPage, vipVerified) });
  }

  if (!isStaff) return res.status(404).json({ success: false, error: 'Activation page not found' });
  const draftVipCfg = extractProjectVipConfig(project);
  const draftVipVerified = Boolean(draftVipCfg.enabled && draftVipCfg.token && rawVipQuery && isValidVipToken(rawVipQuery, draftVipCfg.token));
  return res.json({ success: true, data: { ...forClient(project), vip_verified: draftVipVerified } });
});

// POST /api/pages/:id/vip-token/regenerate - Rotate the campaign's private VIP invite token immediately (working + live)
pagesRouter.post('/:id/vip-token/regenerate', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (await denyIfReadOnly(res, id)) return;
  const project = await findProject(id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });

  const nextToken = generateServerVipToken();
  const now = new Date().toISOString();

  if (getDbStatus().isConnected) {
    try {
      const existing = await pool.query('SELECT * FROM pages WHERE id = $1', [id]);
      const row = existing.rows[0];
      if (!row) return res.status(404).json({ success: false, error: 'Project not found.' });
      const parsed = rowToProject(row);
      const nextWorking = {
        pages: Array.isArray(parsed.pages) ? JSON.parse(JSON.stringify(parsed.pages)) : [],
        widget_tree: Array.isArray(parsed.widget_tree) ? JSON.parse(JSON.stringify(parsed.widget_tree)) : []
      };
      setVipTokenInContainer(nextWorking, nextToken);

      let nextLiveSnapshot = row.live_snapshot ? JSON.parse(JSON.stringify(row.live_snapshot)) : null;
      if (nextLiveSnapshot && typeof nextLiveSnapshot === 'object') {
        setVipTokenInContainer(nextLiveSnapshot, nextToken);
      }

      const result = await pool.query(
        `UPDATE pages SET pages = $1, widget_tree = $2, live_snapshot = $3, updated_at = $4 WHERE id = $5 RETURNING *`,
        [
          JSON.stringify(nextWorking.pages),
          JSON.stringify(nextWorking.widget_tree),
          nextLiveSnapshot ? JSON.stringify(nextLiveSnapshot) : null,
          now,
          id
        ]
      );
      return res.json({
        success: true,
        vip_token: nextToken,
        data: forClient(rowToProject(result.rows[0]))
      });
    } catch (err: any) {
      console.error('[VIP] Error regenerating VIP token in DB:', err.message);
      return res.status(500).json({ success: false, error: 'Could not regenerate VIP link.' });
    }
  }

  inMemoryPages = readDataFile<any[]>('pages.json', inMemoryPages);
  const idx = inMemoryPages.findIndex(p => p.id === id);
  if (idx < 0) return res.status(404).json({ success: false, error: 'Project not found.' });
  const copy = JSON.parse(JSON.stringify(inMemoryPages[idx]));
  setVipTokenInContainer(copy, nextToken);
  if (copy.live_snapshot && typeof copy.live_snapshot === 'object') {
    setVipTokenInContainer(copy.live_snapshot, nextToken);
  }
  copy.updated_at = now;
  inMemoryPages[idx] = copy;
  writeDataFile('pages.json', inMemoryPages);
  return res.json({
    success: true,
    vip_token: nextToken,
    data: forClient(rowToProject(copy))
  });
});

/**
 * Status transitions. Autosave never changes status; these are the only way a
 * project moves between draft, in review and live.
 */
function transition(handler: (id: string, req: Request, res: Response) => Promise<any>, opts: { superadminOnly?: boolean } = {}) {
  return async (req: Request, res: Response) => {
    const id = String(req.params.id);
    if (opts.superadminOnly && !isSuperAdminClaims(getClaims(res))) {
      return res.status(403).json({ success: false, error: 'Only the superadmin can publish or decline a project.' });
    }
    if (await denyIfReadOnly(res, id)) return;
    try {
      const project = await handler(id, req, res);
      // Publishing, discarding or restoring can change the places a campaign offers: apply them now, not in ten seconds.
      clearSlotCache(id);
      if (res.headersSent) return;
      if (!project) return res.status(404).json({ success: false, error: 'Project not found.' });
      return res.json({ success: true, data: forClient(project) });
    } catch (err: any) {
      console.error('[Publishing] Transition failed:', err.message);
      return res.status(500).json({ success: false, error: 'Could not update the project — please try again.' });
    }
  };
}

// POST /api/pages/:id/submit - Owner asks the superadmin to review (first publish or an update)
pagesRouter.post('/:id/submit', requireAuth, transition((id, req, res) =>
  submitForReview(id, getClaims(res), String(req.body?.note || ''), actorFrom(req))
));

// POST /api/pages/:id/publish - Superadmin makes the working copy the live version
pagesRouter.post('/:id/publish', requireAuth, transition((id, req, res) =>
  publishProject(id, getClaims(res), String(req.body?.note || ''), actorFrom(req))
, { superadminOnly: true }));

// POST /api/pages/:id/decline - Superadmin sends a submission back
pagesRouter.post('/:id/decline', requireAuth, transition((id, req, res) =>
  declineProject(id, getClaims(res), String(req.body?.note || ''), actorFrom(req))
, { superadminOnly: true }));

// POST /api/pages/:id/discard - Drop unpublished edits; working copy returns to the live version
pagesRouter.post('/:id/discard', requireAuth, transition((id, req, res) =>
  discardChanges(id, getClaims(res), actorFrom(req))
));

// POST /api/pages/:id/unpublish - Take a live campaign offline without deleting guest records
pagesRouter.post('/:id/unpublish', requireAuth, transition((id, req, res) =>
  unpublishProject(id, getClaims(res), String(req.body?.note || ''), actorFrom(req))
));

// POST /api/pages/:id/history/:entryId/restore - Load an older build into the working copy
pagesRouter.post('/:id/history/:entryId/restore', requireAuth, transition((id, req, res) =>
  restoreFromHistory(id, String(req.params.entryId), getClaims(res), actorFrom(req))
));

// POST /api/pages - Create or update a project's working copy (the editor's autosave)
pagesRouter.post('/', requireAuth, async (req: Request, res: Response) => {
  const { id, brand_slug, title, slug, widget_tree, pages, page_settings, owner_id, owner_email, created_by } = req.body;
  const claims = getClaims(res);

  const now = new Date().toISOString();
  const pageId = id || `page-${Date.now()}`;
  const existingDbRow = id ? await findProject(pageId) : null;
  const cleanRequestedBrand = String(brand_slug || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const previousBrandSlug = String(existingDbRow?.brand_slug || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const targetBrandSlug = cleanRequestedBrand || previousBrandSlug || 'atmos';
  const pageTitle = title || 'Untitled Activation Drop';
  const pageSlug = slug || pageTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (await denyIfReadOnly(res, pageId)) return;
  if (previousBrandSlug && targetBrandSlug !== previousBrandSlug && !canUseBrandSlug(claims, targetBrandSlug)) {
    return res.status(403).json({ success: false, error: 'You do not have permission to move this campaign to that brand.' });
  }
  // Refuse to resurrect a project someone deleted. An older client that does
  // not know about tombstones still cannot bring it back this way.
  if (getDbStatus().isConnected) {
    try {
      const gone = await pool.query('SELECT 1 FROM deleted_pages WHERE id = $1', [pageId]);
      if (gone.rows.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'This project was deleted and cannot be restored by a sync from another device.'
        });
      }
    } catch (err: any) {
      console.warn('[DB] Could not check deleted_pages:', err.message);
    }
  }

  // Embedded base64 images are moved to the uploads volume before storing, so
  // a project stays a few KB instead of tens of MB that every device re-polls.
  const pageWidgets = externalizeInlineImages(widget_tree || []);
  const pageList = externalizeInlineImages(pages || []);
  const settings = externalizeInlineImages(page_settings || {});

  inMemoryPages = readDataFile<any[]>('pages.json', inMemoryPages);
  const existingIdx = inMemoryPages.findIndex(p => p.id === pageId);
  const existing = existingIdx >= 0 ? inMemoryPages[existingIdx] : null;

  // Status is deliberately not taken from the body: a new project starts as a
  // draft, and only the transition endpoints above move it after that.
  const pageData = {
    id: pageId,
    brand_slug: targetBrandSlug,
    title: pageTitle,
    slug: pageSlug,
    status: existing?.status || 'draft',
    current_version: 1,
    widget_tree: pageWidgets,
    pages: pageList,
    page_settings: settings,
    owner_id: owner_id || existing?.owner_id || claims.sub || '',
    owner_email: owner_email || existing?.owner_email || claims.email || '',
    created_by: created_by || existing?.created_by || claims.email || '',
    collaborators: existingDbRow?.collaborators ?? existing?.collaborators ?? [],
    access_mode: existingDbRow?.access_mode ?? existing?.access_mode ?? (req.body?.access_mode === 'brand' ? 'brand' : 'invite_only'),
    comments: existingDbRow?.comments ?? existing?.comments ?? [],
    updated_at: now,
    created_at: existing?.created_at || now
  };

  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query(
        `INSERT INTO pages (id, brand_slug, title, slug, status, current_version, widget_tree, pages, page_settings, owner_id, owner_email, created_by, collaborators, access_mode, updated_at, created_at)
         VALUES ($1, $2, $3, $4, 'draft', $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         ON CONFLICT (id) DO UPDATE SET
           title = EXCLUDED.title,
           brand_slug = EXCLUDED.brand_slug,
           slug = EXCLUDED.slug,
           widget_tree = EXCLUDED.widget_tree,
           pages = EXCLUDED.pages,
           page_settings = EXCLUDED.page_settings,
           owner_id = COALESCE(EXCLUDED.owner_id, pages.owner_id),
           owner_email = COALESCE(EXCLUDED.owner_email, pages.owner_email),
           created_by = COALESCE(EXCLUDED.created_by, pages.created_by),
           updated_at = EXCLUDED.updated_at
         RETURNING *`,
        [
          pageData.id,
          pageData.brand_slug,
          pageData.title,
          pageData.slug,
          pageData.current_version,
          JSON.stringify(pageData.widget_tree),
          JSON.stringify(pageData.pages),
          JSON.stringify(pageData.page_settings),
          pageData.owner_id || null,
          pageData.owner_email || null,
          pageData.created_by || null,
          JSON.stringify(pageData.collaborators),
          pageData.access_mode,
          pageData.updated_at,
          pageData.created_at
        ]
      );
      // When a campaign moves to a different brand slug, keep its recorded submissions aligned too.
      if (previousBrandSlug && targetBrandSlug !== previousBrandSlug) {
        await pool.query(`UPDATE submissions SET brand_slug = $1 WHERE page_id = $2`, [targetBrandSlug, pageId]).catch(() => {});
      }
      // The saved row tells the editor whether it now differs from the live version.
      return res.json({ success: true, data: forClient(rowToProject(result.rows[0])) });
    } catch (err: any) {
      // The database is up but rejected the write, so the file fallback below
      // would strand this project where nothing reads it: GET serves from the
      // database whenever it is connected. Answering 200 here is what hid a
      // broken schema for days — every device reported "Saved" while the
      // database stayed empty and nothing synced. Fail loudly instead.
      console.error('[DB] Error saving page to DB:', err.message);
      return res.status(500).json({
        success: false,
        error: 'Could not save to the database — your changes are NOT synced to other devices.',
        detail: err.message
      });
    }
  }

  if (existingIdx >= 0) {
    inMemoryPages[existingIdx] = { ...inMemoryPages[existingIdx], ...pageData };
  } else {
    inMemoryPages.unshift(pageData);
  }
  writeDataFile('pages.json', inMemoryPages);

  return res.json({ success: true, data: forClient(rowToProject(existingIdx >= 0 ? inMemoryPages[existingIdx] : pageData)) });
});

// PUT /api/pages/:id - Update a project's content fields. Status moves only
// through the transition endpoints, so a status in the body is ignored.
pagesRouter.put('/:id', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const { status: _ignored, ...updates } = req.body || {};
  const now = new Date().toISOString();
  if (await denyIfReadOnly(res, id)) return;

  const allowed = ['title', 'slug', 'brand_slug', 'widget_tree', 'pages', 'page_settings'];
  const fields = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)));
  if (fields.brand_slug !== undefined) {
    const cleanBrand = String(fields.brand_slug || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!cleanBrand) {
      delete fields.brand_slug;
    } else {
      const claims = getClaims(res);
      if (!canUseBrandSlug(claims, cleanBrand)) {
        return res.status(403).json({ success: false, error: 'You do not have permission to move this campaign to that brand.' });
      }
      fields.brand_slug = cleanBrand;
    }
  }

  if (getDbStatus().isConnected) {
    try {
      const keys = Object.keys(fields);
      const values = keys.map(k => (['widget_tree', 'pages', 'page_settings'].includes(k) ? JSON.stringify(fields[k]) : fields[k]));
      const set = [...keys.map((k, i) => `${k} = $${i + 1}`), `updated_at = $${keys.length + 1}`].join(', ');
      const result = await pool.query(`UPDATE pages SET ${set} WHERE id = $${keys.length + 2} RETURNING *`, [...values, now, id]);
      if (!result.rows[0]) return res.status(404).json({ success: false, error: 'Project not found.' });
      if (fields.brand_slug) {
        await pool.query(`UPDATE submissions SET brand_slug = $1 WHERE page_id = $2`, [fields.brand_slug, id]).catch(() => {});
      }
      return res.json({ success: true, data: forClient(rowToProject(result.rows[0])) });
    } catch (err: any) {
      console.error('[DB] Error updating page in DB:', err.message);
      return res.status(500).json({ success: false, error: 'Could not update the project.' });
    }
  }

  inMemoryPages = readDataFile<any[]>('pages.json', inMemoryPages);
  const idx = inMemoryPages.findIndex(p => p.id === id);
  if (idx < 0) return res.status(404).json({ success: false, error: 'Project not found.' });
  inMemoryPages[idx] = { ...inMemoryPages[idx], ...fields, updated_at: now };
  writeDataFile('pages.json', inMemoryPages);
  return res.json({ success: true, data: forClient(rowToProject(inMemoryPages[idx])) });
});

// DELETE /api/pages/:id - Delete page / project permanently from cloud DB (Owner / Superadmin only)
pagesRouter.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const existing = await findProject(String(id));
  if (existing && !canManageCollaborators(getClaims(res), existing)) {
    return res.status(403).json({ success: false, error: 'Only the project owner or superadmin can delete this campaign.' });
  }
  inMemoryPages = readDataFile<any[]>('pages.json', inMemoryPages);
  inMemoryPages = inMemoryPages.filter(p => p.id !== id);
  writeDataFile('pages.json', inMemoryPages);

  if (getDbStatus().isConnected) {
    try {
      await pool.query('DELETE FROM pages WHERE id = $1', [id]);
      // Remember the deletion so a device still holding this project cannot
      // upload it again on its next poll.
      await pool.query(
        'INSERT INTO deleted_pages (id) VALUES ($1) ON CONFLICT (id) DO NOTHING',
        [id]
      );
    } catch (err: any) {
      console.error('[DB] Error deleting page from DB:', err.message);
      return res.status(500).json({ success: false, error: 'Could not delete on the server.' });
    }
  }

  return res.json({ success: true, message: 'Page removed successfully' });
});

// PATCH /api/pages/:id/review - Older review call, kept for compatibility:
// maps onto the transition endpoints.
pagesRouter.patch('/:id/review', requireAuth, transition((id, req, res) => {
  const status = String(req.body?.status || '');
  const claims = getClaims(res);
  const actor = actorFrom(req) || req.body?.reviewed_by;
  const note = String(req.body?.review_notes || '');
  if (status === 'pending_review') return submitForReview(id, claims, note, actor);
  if (!isSuperAdminClaims(claims)) {
    res.status(403).json({ success: false, error: 'Only the superadmin can publish or decline a project.' });
    return Promise.resolve(null);
  }
  if (status === 'approved' || status === 'published') return publishProject(id, claims, note, actor);
  return declineProject(id, claims, note, actor);
}));
