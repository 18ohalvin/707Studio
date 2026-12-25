import { pool, getDbStatus } from './db.js';
import { readDataFile } from './fileStorage.js';
import { SessionClaims, isSuperAdminClaims } from './auth.js';

/**
 * Which projects an account may see — the server-side twin of `userProjects`
 * in the editor store. The client filter only hides; this one is what actually
 * keeps one brand's projects and guest lists away from another brand's team.
 */

const normalizeBrand = (s: string) => String(s || '').toLowerCase().replace(/_/g, '-').trim();

/** Whether this account may assign or move a campaign to the given brand slug. */
export function canUseBrandSlug(claims: SessionClaims, targetSlug: string): boolean {
  if (isSuperAdminClaims(claims)) return true;
  const brands = claims.brands.map(normalizeBrand);
  if (brands.includes('all')) return true;
  const target = normalizeBrand(targetSlug);
  if (!target) return false;
  return brands.includes(target);
}

export type EffectiveProjectRole = 'owner' | 'editor' | 'viewer' | 'gate' | null;

function parseCollaborators(project: any): Array<{ userId?: string; email?: string; role?: string }> {
  let raw = project?.collaborators;
  if (typeof raw === 'string') {
    try { raw = JSON.parse(raw); } catch { raw = []; }
  }
  return Array.isArray(raw) ? raw : [];
}

/** Whether a user's assignedBrands array covers the given brand slug. */
export function userHasBrandEligibility(assignedBrands: string[] | undefined, brandSlug: string): boolean {
  const brands = (assignedBrands || []).map(normalizeBrand);
  if (brands.includes('all')) return true;
  const slug = normalizeBrand(brandSlug);
  if (!slug) return false;
  return brands.includes(slug);
}

/**
 * Resolves this account's effective role on a campaign:
 * - Superadmin -> 'owner'
 * - Gate security -> 'gate' (only for their single assigned project)
 * - Project creator -> 'owner'
 * - Same-brand eligibility is strictly required for any collaborator (no cross-brand unless multi-brand eligible)
 * - Invited collaborator -> their owner-assigned role ('editor' | 'viewer')
 * - Projects with access_mode === 'invite_only' reject uninvited teammates (Studio 2.0 default)
 * - Legacy projects without access_mode keep brand-level sharing for backwards compatibility
 */
export function getProjectRole(claims: SessionClaims, project: any): EffectiveProjectRole {
  if (!project) return null;
  if (isSuperAdminClaims(claims)) return 'owner';

  // Gate security sees the one campaign they were assigned, whoever owns it or whatever brand it is.
  if (claims.role === 'gate') {
    return (Boolean(claims.project) && String(project.id) === claims.project) ? 'gate' : null;
  }

  const ownerId = String(project.owner_id || '');
  const ownerEmail = String(project.owner_email || '').toLowerCase().trim();
  const email = claims.email.toLowerCase().trim();

  if (ownerId && ownerId === claims.sub) return 'owner';
  if (ownerEmail && email && ownerEmail === email) return 'owner';

  // Hard brand boundary: cross-brand access is never allowed unless this account
  // has been granted multi-brand eligibility by a Superadmin.
  if (!userHasBrandEligibility(claims.brands, project.brand_slug)) return null;

  // Check explicit owner-assigned collaborator entry first
  const collaborators = parseCollaborators(project);
  const match = collaborators.find((c) => {
    const cId = String(c?.userId || '');
    const cEmail = String(c?.email || '').toLowerCase().trim();
    return (cId && cId === claims.sub) || (cEmail && email && cEmail === email);
  });
  if (match) {
    return match.role === 'viewer' ? 'viewer' : 'editor';
  }

  // Invite-only mode (Studio 2.0 default): only owner, superadmin, and invited teammates may access.
  if (project.access_mode === 'invite_only') return null;

  // Legacy projects without access_mode keep same-brand team sharing.
  return 'editor';
}

export function canAccessProject(claims: SessionClaims, project: any): boolean {
  return getProjectRole(claims, project) !== null;
}

export function canEditProject(claims: SessionClaims, project: any): boolean {
  const role = getProjectRole(claims, project);
  return role === 'owner' || role === 'editor';
}

export function canManageCollaborators(claims: SessionClaims, project: any): boolean {
  return getProjectRole(claims, project) === 'owner';
}

/**
 * Approved projects are published automatically, so both count as live.
 * Anything else is visible only to its owner and the superadmin.
 */
export const LIVE_STATUSES = ['approved', 'published'];

export function isLiveProject(project: any): boolean {
  return LIVE_STATUSES.includes(String(project?.status || '')) || Number(project?.live_version || 0) > 0;
}

/** Who may open a project's public URL: everyone once live, otherwise only those who may edit it. */
export function canViewPublicPage(claims: SessionClaims | null, project: any): boolean {
  if (isLiveProject(project)) return true;
  return Boolean(claims && canAccessProject(claims, project));
}

/** Every id a submission may carry for this project: the project id and each funnel page id. */
export function projectPageIds(project: any): string[] {
  let pages = project?.pages;
  if (typeof pages === 'string') {
    try { pages = JSON.parse(pages); } catch { pages = []; }
  }
  const ids = [project?.id, ...(Array.isArray(pages) ? pages.map((p: any) => p?.id) : [])];
  return ids.filter(Boolean).map(String);
}

/**
 * strict: the caller is deciding about guest data and must not be handed
 * stale or empty results. When the database is in use and a query fails, the
 * error is thrown (the route answers "try again") instead of quietly reading
 * pages.json, which would make an existing campaign look missing.
 */
async function loadAllProjects(strict = false): Promise<any[]> {
  if (getDbStatus().isConnected || strict) {
    try {
      // status / live_version are needed by callers that decide whether a
      // campaign is public (findProjectForPageId → canViewPublicPage).
      const result = await pool.query('SELECT id, brand_slug, owner_id, owner_email, collaborators, access_mode, pages, status, live_version FROM pages');
      return result.rows;
    } catch (err: any) {
      console.error('[Access] Could not read projects:', err.message);
      if (strict) throw err;
    }
  }
  return readDataFile<any[]>('pages.json', []);
}

export async function findProject(id: string): Promise<any | null> {
  if (getDbStatus().isConnected) {
    try {
      const result = await pool.query('SELECT * FROM pages WHERE id = $1 LIMIT 1', [id]);
      if (result.rows[0]) return result.rows[0];
      return null;
    } catch (err: any) {
      console.error('[Access] Could not read project:', err.message);
    }
  }
  return readDataFile<any[]>('pages.json', []).find(p => p.id === id) || null;
}

const GATE_PAGE_IDS_CACHE_TTL_MS = 15_000;
const gatePageIdsCache = new Map<string, { at: number; ids: string[] }>();

const ENTRY_PROJECT_CACHE_TTL_MS = 10_000;
const entryProjectMetaCache = new Map<string, { at: number; project: any | null }>();

async function loadProjectPageIdsForSingle(projectId: string, strict = false): Promise<string[]> {
  const hit = gatePageIdsCache.get(projectId);
  if (hit && Date.now() - hit.at < GATE_PAGE_IDS_CACHE_TTL_MS) return hit.ids;
  if (getDbStatus().isConnected || strict) {
    try {
      const result = await pool.query(
        `SELECT id,
                COALESCE(
                  (SELECT jsonb_agg(pg->>'id')
                     FROM jsonb_array_elements(CASE WHEN jsonb_typeof(pages) = 'array' THEN pages ELSE '[]'::jsonb END) pg
                    WHERE pg->>'id' IS NOT NULL),
                  '[]'::jsonb
                ) AS page_ids
           FROM pages
          WHERE id = $1
          LIMIT 1`,
        [projectId]
      );
      const row = result.rows[0];
      const ids = row
        ? [String(row.id), ...(Array.isArray(row.page_ids) ? row.page_ids.map(String) : [])].filter(Boolean)
        : [];
      gatePageIdsCache.set(projectId, { at: Date.now(), ids });
      return ids;
    } catch (err: any) {
      console.error('[Access] Could not read gate project page IDs:', err.message);
      if (strict) throw err;
    }
  }
  const found = readDataFile<any[]>('pages.json', []).find(p => String(p.id) === projectId);
  const ids = found ? projectPageIds(found) : [];
  gatePageIdsCache.set(projectId, { at: Date.now(), ids });
  return ids;
}

/** Lightweight project list carrying only access metadata + page IDs (never the multi-MB widget trees). */
async function loadAllProjectsLight(strict = false): Promise<any[]> {
  if (getDbStatus().isConnected || strict) {
    try {
      const result = await pool.query(
        `SELECT id, brand_slug, owner_id, owner_email, collaborators, access_mode, status, live_version,
                COALESCE(
                  (SELECT jsonb_agg(pg->>'id')
                     FROM jsonb_array_elements(CASE WHEN jsonb_typeof(pages) = 'array' THEN pages ELSE '[]'::jsonb END) pg
                    WHERE pg->>'id' IS NOT NULL),
                  '[]'::jsonb
                ) AS page_ids
           FROM pages`
      );
      return result.rows;
    } catch (err: any) {
      console.error('[Access] Could not read projects (light):', err.message);
      if (strict) throw err;
    }
  }
  return readDataFile<any[]>('pages.json', []);
}

/**
 * Page ids whose submissions this account may read (or modify when `write: true`).
 * null means unrestricted (superadmin).
 */
export async function accessiblePageIds(
  claims: SessionClaims,
  opts: { strict?: boolean; write?: boolean } = {}
): Promise<Set<string> | null> {
  if (isSuperAdminClaims(claims)) return null;

  // Fast path for Gate Staff scanners: JWT already binds them to a single project — never scan all projects.
  if (claims.role === 'gate') {
    if (opts.write || !claims.project) return new Set<string>();
    const ids = await loadProjectPageIdsForSingle(String(claims.project), opts.strict);
    return new Set(ids);
  }

  const ids = new Set<string>();
  const check = opts.write ? canEditProject : canAccessProject;
  (await loadAllProjectsLight(opts.strict))
    .filter(p => check(claims, p))
    .forEach(p => {
      if (Array.isArray(p.page_ids)) {
        if (p.id) ids.add(String(p.id));
        p.page_ids.forEach((id: any) => id && ids.add(String(id)));
      } else {
        projectPageIds(p).forEach(id => ids.add(id));
      }
    });
  return ids;
}

/** Resolves a submission's page id (project id or funnel page id) to its project. */
export async function findProjectForPageId(pageId: string): Promise<any | null> {
  if (!pageId) return null;
  const direct = await findProject(pageId);
  if (direct) return direct;
  return (await loadAllProjects()).find(p => projectPageIds(p).includes(pageId)) || null;
}

/**
 * The campaign a guest's entry belongs to, for the public endpoint that runs
 * on every registration. It reads only the few columns that decide access (a
 * project row can carry hundreds of KB of design) and finds a funnel page id
 * with an index-friendly JSON containment query rather than loading every
 * project. Throws on a database error so the guest is told to retry — a
 * lookup that quietly returned "not found" would reject a real campaign.
 */
export async function findProjectForEntry(
  pageId: string,
  useDb: boolean,
  includeDesign = false
): Promise<any | null> {
  if (!pageId) return null;
  if (useDb) {
    if (!includeDesign) {
      const hit = entryProjectMetaCache.get(pageId);
      if (hit && Date.now() - hit.at < ENTRY_PROJECT_CACHE_TTL_MS) return hit.project;
    }
    const eventConfigExpr = `COALESCE(live_snapshot->'page_settings'->'eventConfig', live_snapshot->'pages'->0->'page_settings'->'eventConfig', page_settings->'eventConfig', pages->0->'page_settings'->'eventConfig') AS event_config`;
    const columns = includeDesign
      ? `id, brand_slug, slug, owner_id, owner_email, status, live_version, pages, page_settings, widget_tree, live_snapshot, ${eventConfigExpr}`
      : `id, brand_slug, slug, owner_id, owner_email, status, live_version, ${eventConfigExpr}`;
    const direct = await pool.query(`SELECT ${columns} FROM pages WHERE id = $1 LIMIT 1`, [pageId]);
    if (direct.rows[0]) {
      if (!includeDesign) entryProjectMetaCache.set(pageId, { at: Date.now(), project: direct.rows[0] });
      return direct.rows[0];
    }
    const viaFunnelPage = await pool.query(
      `SELECT ${columns} FROM pages WHERE pages @> $1::jsonb OR COALESCE(live_snapshot->'pages', '[]'::jsonb) @> $1::jsonb LIMIT 1`,
      [JSON.stringify([{ id: pageId }])]
    );
    const found = viaFunnelPage.rows[0] || null;
    if (!includeDesign) entryProjectMetaCache.set(pageId, { at: Date.now(), project: found });
    return found;
  }
  const all = readDataFile<any[]>('pages.json', []);
  const foundMem = all.find(p => p.id === pageId) || all.find(p => projectPageIds(p).includes(pageId)) || null;
  if (foundMem && !foundMem.event_config) {
    const cfg = foundMem.live_snapshot?.page_settings?.eventConfig
      || foundMem.live_snapshot?.pages?.[0]?.page_settings?.eventConfig
      || foundMem.page_settings?.eventConfig
      || foundMem.pages?.[0]?.page_settings?.eventConfig;
    if (cfg) return { ...foundMem, event_config: cfg };
  }
  return foundMem;
}
