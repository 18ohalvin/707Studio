import type { ProjectHistoryEntry, ProjectItem } from '../types/editor.ts';

type VersionedProjectLike = Partial<
  Pick<
    ProjectItem,
    'live_version' | 'draft_version' | 'build_version' | 'status' | 'has_unpublished_changes' | 'pending_update_at'
  >
> | null | undefined;

/**
 * Computes the human-readable v<live>.<draft> build version for any project.
 *
 * - `v0.1`, `v0.2`, ... : Pre-launch drafts (never published yet; minor bumps on each revision cycle)
 * - `v1.0`, `v2.0`, ... : Clean live releases
 * - `v1.1`, `v1.2`, ... : Live release with unpublished edits or update in review
 */
export function resolveBuildVersionParts(project: VersionedProjectLike): { major: number; minor: number } {
  if (!project) return { major: 0, minor: 1 };

  const rawLive = Number(project.live_version || 0);
  const isLegacyLive = rawLive === 0 && (project.status === 'approved' || project.status === 'published');
  const major = Math.max(0, Math.floor(isLegacyLive ? 1 : rawLive));

  const storedDraft =
    project.draft_version !== undefined && project.draft_version !== null && !Number.isNaN(Number(project.draft_version))
      ? Math.max(0, Math.floor(Number(project.draft_version)))
      : null;

  if (major === 0) {
    return { major: 0, minor: Math.max(1, storedDraft ?? 1) };
  }

  const hasQueuedDraft = Boolean(project.has_unpublished_changes) || Boolean(project.pending_update_at);
  if (hasQueuedDraft) {
    return { major, minor: Math.max(1, storedDraft ?? 1) };
  }

  return { major, minor: 0 };
}

/** Formats the active working/live build version (e.g. `v0.1`, `v1.0`, `v1.1`, `v2.0`). */
export function formatBuildVersion(project: VersionedProjectLike): string {
  if (!project) return 'v0.1';
  if (typeof project.build_version === 'string' && /^v\d+\.\d+$/.test(project.build_version.trim())) {
    return project.build_version.trim();
  }
  const { major, minor } = resolveBuildVersionParts(project);
  return `v${major}.${minor}`;
}

/** Formats the currently published live version (e.g. `v1.0`, `v2.0`), or null if never published. */
export function formatLiveBuildVersion(project: VersionedProjectLike): string | null {
  const { major } = resolveBuildVersionParts(project);
  if (major <= 0) return null;
  return `v${major}.0`;
}

/** Formats the version number that the next Publish action will produce (`v1.0`, `v2.0`, ...). */
export function formatNextPublishVersion(project: VersionedProjectLike): string {
  const { major } = resolveBuildVersionParts(project);
  return `v${major + 1}.0`;
}

/** Formats a project_history entry's build version (`v1.0`, `v0.2`, etc.). */
export function formatHistoryBuildVersion(entry: Pick<ProjectHistoryEntry, 'kind' | 'live_version' | 'build_version' | 'revision'>): string {
  if (typeof entry.build_version === 'string' && /^v\d+\.\d+$/.test(entry.build_version.trim())) {
    return entry.build_version.trim();
  }
  const lv = Number(entry.live_version || 0);
  if (entry.kind === 'published') {
    return `v${Math.max(1, lv)}.0`;
  }
  return `v${Math.max(0, lv)}.${Math.max(1, entry.revision || 1)}`;
}
