import { computed, reactive, watch } from 'vue';
import {
  fetchQueueSettings,
  saveQueueSettingsApi,
  mergeFrontendCampaignRules,
  createDefaultCampaignRules,
  type CampaignRulesConfig,
  type QueueSettingsData
} from '../components/hub/hubUtils.ts';

async function getActivityStore() {
  try {
    const { useEditorStore } = await import('../stores/editorStore.ts');
    return useEditorStore();
  } catch {
    return null;
  }
}

interface RulesBucket {
  loaded: boolean;
  isLoading: boolean;
  isSaving: boolean;
  lastSavedAt: number;
  raw: QueueSettingsData | null;
  rules: CampaignRulesConfig;
}

const buckets = reactive<Record<string, RulesBucket>>({});
const inflightLoads = new Map<string, Promise<void>>();
const saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

function ensureBucket(pageId: string): RulesBucket {
  if (!buckets[pageId]) {
    buckets[pageId] = {
      loaded: false,
      isLoading: false,
      isSaving: false,
      lastSavedAt: 0,
      raw: null,
      rules: createDefaultCampaignRules()
    };
  }
  return buckets[pageId];
}

export function syncCampaignRulesCache(pageId: string, data: QueueSettingsData) {
  if (!pageId || !data) return;
  const bucket = ensureBucket(pageId);
  bucket.raw = { ...(bucket.raw || {}), ...data };
  bucket.rules = mergeFrontendCampaignRules(data.rules, {
    requireApproval: data.requireApproval,
    maxCapacity: data.maxCapacity,
    notifyThreshold: data.notifyThreshold,
    skippedTolerance: data.skippedTolerance
  });
  bucket.loaded = true;
}

export async function loadCampaignRules(pageId: string, force = false): Promise<CampaignRulesConfig> {
  const bucket = ensureBucket(pageId);
  if (bucket.loaded && !force) return bucket.rules;
  if (inflightLoads.has(pageId)) {
    await inflightLoads.get(pageId);
    return bucket.rules;
  }

  const p = (async () => {
    bucket.isLoading = true;
    const actId = `rules-load:${pageId}`;
    let actTimer: ReturnType<typeof setTimeout> | null = setTimeout(async () => {
      const st = await getActivityStore();
      if (bucket.isLoading && st) st.startActivity('Loading setup…', { id: actId });
    }, 280);
    try {
      const data = await fetchQueueSettings(pageId);
      if (data) {
        syncCampaignRulesCache(pageId, data);
      } else {
        bucket.loaded = true;
      }
    } catch (err) {
      console.warn('[useCampaignRules] Failed to load rules:', err);
    } finally {
      if (actTimer) clearTimeout(actTimer);
      bucket.isLoading = false;
      inflightLoads.delete(pageId);
      const st = await getActivityStore();
      st?.finishActivity(actId);
    }
  })();

  inflightLoads.set(pageId, p);
  await p;
  return bucket.rules;
}

async function flushSave(pageId: string): Promise<void> {
  const bucket = ensureBucket(pageId);
  bucket.isSaving = true;
  const actId = `rules-save:${pageId}`;
  const st = await getActivityStore();
  st?.startActivity('Saving setup…', { id: actId });
  try {
    const syncedRules = mergeFrontendCampaignRules(bucket.rules, {
      requireApproval: bucket.rules.approval.enabled,
      maxCapacity: bucket.rules.door.maxInside,
      notifyThreshold: bucket.rules.queue.notifyThreshold,
      skippedTolerance: bucket.rules.queue.skippedTolerance
    });
    const base = bucket.raw || {};
    const payload: Partial<QueueSettingsData> = {
      ...base,
      requireApproval: syncedRules.approval.enabled,
      maxCapacity: syncedRules.door.maxInside,
      notifyThreshold: syncedRules.queue.notifyThreshold,
      skippedTolerance: syncedRules.queue.skippedTolerance,
      rules: syncedRules
    };
    const res = await saveQueueSettingsApi(pageId, payload);
    if (res) {
      syncCampaignRulesCache(pageId, res);
      bucket.lastSavedAt = Date.now();
    }
    st?.finishActivity(actId, 'Setup saved');
  } catch (err) {
    console.warn('[useCampaignRules] Failed to save rules:', err);
    st?.failActivity(actId);
  } finally {
    bucket.isSaving = false;
  }
}

export function useCampaignRules(getPageId: () => string | null | undefined) {
  const fallbackRules = reactive(createDefaultCampaignRules());

  const activeBucket = computed<RulesBucket | null>(() => {
    const pid = getPageId();
    if (!pid) return null;
    return ensureBucket(pid);
  });

  const rules = computed<CampaignRulesConfig>(() => activeBucket.value?.rules || fallbackRules);
  const isLoading = computed(() => Boolean(activeBucket.value?.isLoading));
  const isSaving = computed(() => Boolean(activeBucket.value?.isSaving));
  const lastSavedAt = computed(() => activeBucket.value?.lastSavedAt || 0);

  watch(
    getPageId,
    (pid) => {
      if (pid) {
        void loadCampaignRules(pid);
      }
    },
    { immediate: true }
  );

  function load(force = false) {
    const pid = getPageId();
    if (!pid) return Promise.resolve(fallbackRules);
    return loadCampaignRules(pid, force);
  }

  function patch(mutator: (draft: CampaignRulesConfig) => void, options?: { debounceMs?: number }) {
    const pid = getPageId();
    if (!pid) return;
    const bucket = ensureBucket(pid);
    mutator(bucket.rules);

    const existing = saveTimers.get(pid);
    if (existing) clearTimeout(existing);

    const delay = options?.debounceMs ?? 250;
    if (delay <= 0) {
      saveTimers.delete(pid);
      void flushSave(pid);
    } else {
      saveTimers.set(
        pid,
        setTimeout(() => {
          saveTimers.delete(pid);
          void flushSave(pid);
        }, delay)
      );
    }
  }

  return {
    rules,
    isLoading,
    isSaving,
    lastSavedAt,
    load,
    patch
  };
}
