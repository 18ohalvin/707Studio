import { ref, shallowRef, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import type { ProjectItem } from '../../types/editor.ts';
import { fetchSubmissionsWithMeta, type Submission } from './hubUtils.ts';

/**
 * The guest list of the selected campaign (or all campaigns this account can
 * see), kept near-live by polling. Shared by the Campaign Hub and the
 * stand-alone Door Scanner page, which both pick the campaign from ?project=.
 */
export function useCampaignGuests(opts: { pollMs?: number; requireProject?: boolean; deltaPoll?: boolean; fullSyncEveryMs?: number } = {}) {
  const route = useRoute();
  const editorStore = useEditorStore();
  const authStore = useAuthStore();

  // shallowRef avoids recursively proxying thousands of nested form_data objects on mobile scanners
  const rows = shallowRef<Submission[]>([]);
  const isLoading = ref(false);
  const isInitialLoad = ref(true);
  const loadError = ref('');
  const lastSyncedAt = ref<number | null>(null);
  const selectedProjectId = ref<string>(String(route.query.project || ''));

  const projects = computed<ProjectItem[]>(() => editorStore.userProjects);
  const selectedProject = computed(() => projects.value.find(p => p.id === selectedProjectId.value) || null);

  function idsForProject(p: ProjectItem): string[] {
    return [p.id, ...(p.pages || []).map(pg => pg.id)].filter(Boolean);
  }

  /** null = no filter (superadmin, all campaigns). [] = nothing this account may see. */
  const pageIds = computed<string[] | null>(() => {
    if (selectedProject.value) return idsForProject(selectedProject.value);
    // When no specific campaign is selected, don't query submissions
    if (opts.requireProject || !selectedProjectId.value) return [];
    if (authStore.isSuperAdmin) return null;
    return projects.value.flatMap(idsForProject);
  });

  const titleByPageId = computed(() => {
    const map = new Map<string, string>();
    projects.value.forEach(p => idsForProject(p).forEach(id => map.set(id, p.title)));
    return map;
  });

  function campaignTitle(pageId: string): string {
    return titleByPageId.value.get(pageId) || 'Unlinked campaign';
  }

  let requestSeq = 0;
  let inFlightRefresh: Promise<number | null> | null = null;
  let lastServerTimeIso = '';
  let lastFullSyncAt = 0;
  const fullSyncIntervalMs = opts.fullSyncEveryMs ?? 120_000;

  async function refresh(force = false): Promise<number | null> {
    if (pageIds.value && pageIds.value.length === 0) {
      rows.value = [];
      lastServerTimeIso = '';
      lastFullSyncAt = 0;
      isInitialLoad.value = false;
      lastSyncedAt.value = Date.now();
      return 0;
    }
    // Prevent overlapping multi-MB guest list downloads from saturating the browser connection pool
    if (inFlightRefresh && !force) return inFlightRefresh;
    const seq = ++requestSeq;
    const canDelta =
      Boolean(opts.deltaPoll) &&
      !force &&
      Boolean(lastServerTimeIso) &&
      rows.value.length > 0 &&
      Date.now() - lastFullSyncAt < fullSyncIntervalMs;
    const sinceIso = canDelta
      ? new Date(Math.max(0, Date.parse(lastServerTimeIso) - 15_000)).toISOString()
      : undefined;

    isLoading.value = true;
    const run = (async (): Promise<number | null> => {
      try {
        const res = await fetchSubmissionsWithMeta(pageIds.value, sinceIso ? { since: sinceIso } : {});
        if (seq !== requestSeq) return null; // a newer campaign selection superseded this request
        if (sinceIso) {
          if (res.data.length > 0) mergeRows(res.data);
        } else {
          rows.value = res.data;
          lastFullSyncAt = Date.now();
        }
        lastServerTimeIso = res.serverTime || new Date().toISOString();
        loadError.value = '';
        lastSyncedAt.value = Date.now();
        return rows.value.length;
      } catch (err: any) {
        if (seq !== requestSeq) return null;
        const msg = String(err?.message || '');
        const isDraftOrNotFound =
          err?.status === 404 ||
          msg.includes('404') ||
          (selectedProject.value && (selectedProject.value.status === 'draft' || !selectedProject.value.status) && msg.includes('401'));
        if (isDraftOrNotFound) {
          rows.value = [];
          loadError.value = '';
          lastSyncedAt.value = Date.now();
          return 0;
        }
        loadError.value = msg ? `Couldn't reach the guest database (${msg}).` : "Couldn't reach the guest database.";
        return null;
      } finally {
        if (seq === requestSeq) {
          isLoading.value = false;
          isInitialLoad.value = false;
          inFlightRefresh = null;
        }
      }
    })();
    inFlightRefresh = run;
    return run;
  }

  function mergeRows(updated: Submission[]) {
    if (!updated.length) return;
    const byId = new Map(updated.map(u => [u.id, u]));
    const existingIds = new Set<string>();
    const next = rows.value.map(r => {
      existingIds.add(r.id);
      return byId.get(r.id) || r;
    });
    const unseen = updated.filter(u => !existingIds.has(u.id));
    rows.value = unseen.length ? [...unseen, ...next] : next;
  }

  function removeRows(ids: string[]) {
    const set = new Set(ids);
    rows.value = rows.value.filter(r => !set.has(r.id));
  }

  watch(() => pageIds.value?.join(','), () => {
    lastServerTimeIso = '';
    lastFullSyncAt = 0;
    isInitialLoad.value = rows.value.length === 0;
    refresh(true);
  });

  let pollTimer: ReturnType<typeof setInterval> | null = null;

  onMounted(async () => {
    if (!editorStore.userProjects.length) {
      try { await editorStore.loadProjects(); } catch { /* falls back to cached projects */ }
    }
    refresh();
    // Door staff and raffle hosts need near-live numbers from other devices.
    pollTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && !isLoading.value) refresh();
    }, opts.pollMs ?? 15000);
  });

  onUnmounted(() => {
    if (pollTimer) clearInterval(pollTimer);
  });

  return {
    rows, isLoading, isInitialLoad, loadError, lastSyncedAt,
    selectedProjectId, projects, selectedProject, pageIds,
    campaignTitle, refresh, mergeRows, removeRows
  };
}
