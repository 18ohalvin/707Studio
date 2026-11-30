import { Router, Request, Response } from 'express';
import { getClaims, isSuperAdminClaims } from '../auth.js';
import { accessiblePageIds, findProject } from '../access.js';
import { recentHistory, rowToProject, type HistoryKind } from '../publishing.js';
import { pool, getDbStatus } from '../db.js';
import { readDataFile } from '../fileStorage.js';

export const notificationsRouter = Router();

async function loadProjectsForCommentMentions(allowed: Set<string> | null): Promise<any[]> {
  if (getDbStatus().isConnected) {
    const res = await pool.query('SELECT id, brand_slug, title, slug, status, owner_id, owner_email, collaborators, comments, live_version FROM pages');
    const rows = res.rows.map(rowToProject);
    return allowed ? rows.filter(p => allowed.has(p.id)) : rows;
  }
  const raw = readDataFile<any[]>('pages.json', []);
  const rows = raw.map(rowToProject);
  return allowed ? rows.filter(p => allowed.has(p.id)) : rows;
}

/**
 * GET /api/notifications — derived from project history and canvas comment @mentions,
 * so there is nothing extra to keep in sync. The superadmin hears about submissions
 * waiting for review and @Superadmin comment mentions; owners and collaborators hear
 * about approvals, change requests, and comment @mentions (including Superadmin pins).
 * Read/unread is tracked per device by the client (last-seen time).
 */
notificationsRouter.get('/', async (_req: Request, res: Response) => {
  const claims = getClaims(res);
  const superadmin = isSuperAdminClaims(claims);
  const kinds: HistoryKind[] = superadmin ? ['submitted'] : ['published', 'declined'];

  try {
    const allowed = await accessiblePageIds(claims);
    const entries = await recentHistory(allowed ? [...allowed] : null, kinds, 40);

    const projects = new Map<string, any>();
    for (const id of new Set(entries.map((e: any) => e.page_id))) {
      const row = await findProject(String(id));
      if (row) projects.set(String(id), rowToProject(row));
    }

    // Only a project's most recent submission can still be waiting; older ones
    // were superseded by it. (entries are newest first.)
    const latestSubmission = new Map<string, string>();
    entries.forEach((e: any) => {
      if (e.kind === 'submitted' && !latestSubmission.has(e.page_id)) latestSubmission.set(e.page_id, e.id);
    });

    const historyItems: any[] = entries
      .filter((e: any) => projects.has(e.page_id))
      .map((e: any) => {
        const p = projects.get(e.page_id);
        const stillPending = e.kind === 'submitted' && latestSubmission.get(e.page_id) === e.id && Boolean(p.pending_update_at);
        return {
          id: e.id,
          kind: e.kind,
          project_id: e.page_id,
          project_title: p.title,
          brand_slug: p.brand_slug,
          // Shareable public path while the campaign is live (its published slug).
          live_path: p.live_version > 0 || ['approved', 'published'].includes(p.status)
            ? `/${encodeURIComponent(String(p.brand_slug || '').toLowerCase())}/${encodeURIComponent(String(p.live_snapshot?.slug || p.slug || ''))}`
            : null,
          revision: e.revision,
          live_version: e.live_version,
          // Submitted while a version was already live: an update, not a first publish.
          is_update: e.kind === 'submitted' ? Number(e.live_version || 0) > 0 : undefined,
          note: e.note || '',
          created_by: e.created_by,
          created_at: e.created_at,
          still_pending: stillPending
        };
      });

    // Derive @mention notifications from canvas widget comments & replies
    const myId = String(claims.sub || '').trim();
    const myEmail = String(claims.email || '').toLowerCase().trim();
    const mentionItems: any[] = [];
    const commentProjects = await loadProjectsForCommentMentions(allowed);

    const isForMe = (mentions: string[] | undefined, body: string, project: any, authorId: string, authorEmail: string): boolean => {
      if ((myId && authorId === myId) || (myEmail && authorEmail.toLowerCase() === myEmail)) return false;
      const list = Array.isArray(mentions) ? mentions.map(m => String(m).toLowerCase()) : [];
      if (superadmin) {
        return list.includes('superadmin') || /(?:^|\s)@(superadmin|707\s*admin|admin)\b/i.test(body);
      }
      if (myId && list.includes(myId.toLowerCase())) return true;
      if (myEmail && list.includes(myEmail)) return true;
      const ownerId = String(project.owner_id || '').trim();
      const ownerEmail = String(project.owner_email || '').toLowerCase().trim();
      const isOwner = Boolean((myId && ownerId && ownerId === myId) || (myEmail && ownerEmail && ownerEmail === myEmail));
      // Project owner is always notified when an admin leaves a comment on their campaign
      if (isOwner && list.length > 0 && (list.includes(ownerId.toLowerCase()) || (ownerEmail && list.includes(ownerEmail)))) {
        return true;
      }
      return false;
    };

    for (const p of commentProjects) {
      const threads = Array.isArray(p.comments) ? p.comments : [];
      for (const t of threads) {
        if (isForMe(t.mentions, String(t.body || ''), p, String(t.authorId || ''), String(t.authorEmail || ''))) {
          mentionItems.push({
            id: `mention_${t.id}`,
            kind: 'mention',
            project_id: p.id,
            project_title: p.title,
            brand_slug: p.brand_slug,
            thread_id: t.id,
            widget_label: t.widgetLabel || `Page ${Number(t.pageIndex || 0) + 1}`,
            note: String(t.body || ''),
            created_by: t.authorName || 'Teammate',
            created_at: t.createdAt,
            still_pending: false
          });
        }
        const replies = Array.isArray(t.replies) ? t.replies : [];
        for (const r of replies) {
          if (isForMe(r.mentions, String(r.body || ''), p, String(r.authorId || ''), String(r.authorEmail || ''))) {
            mentionItems.push({
              id: `mention_${r.id}`,
              kind: 'mention',
              project_id: p.id,
              project_title: p.title,
              brand_slug: p.brand_slug,
              thread_id: t.id,
              widget_label: t.widgetLabel || `Page ${Number(t.pageIndex || 0) + 1}`,
              note: String(r.body || ''),
              created_by: r.authorName || 'Teammate',
              created_at: r.createdAt,
              still_pending: false
            });
          }
        }
      }
    }

    const items = [...historyItems, ...mentionItems]
      .sort((a, b) => Date.parse(b.created_at || '') - Date.parse(a.created_at || ''))
      .slice(0, 50);

    return res.json({ success: true, data: items, pending_count: items.filter(i => i.still_pending).length });
  } catch (err: any) {
    console.error('[Notifications] Could not load:', err.message);
    return res.status(500).json({ success: false, error: 'Could not load notifications.' });
  }
});
