<template>
  <div class="relative inline-flex items-center justify-center" ref="rootRef">
    <NotificationBell
      :has-unread="unreadCount > 0"
      :ringing="isRinging"
      :dark="isDark"
      @click="toggle"
    />

    <Teleport to="body">
      <Transition name="notif-pop">
        <div
          v-if="isOpen"
          ref="panelRef"
          :style="popoverStyle"
          class="notif-popover w-[min(368px,calc(100vw-24px))] max-h-[76vh] flex flex-col rounded-[18px] p-[10px] z-[110] font-sans select-none overflow-hidden"
          :class="isDark ? 'notif-popover-dark text-[#f5f5f5]' : 'notif-popover-light text-[#111111]'"
          role="dialog"
          aria-label="Notifications"
        >
          <!-- Compact Single-Row Header (707 AI Studio Minimal Liquid Glass Spec) -->
          <div class="flex items-center justify-between gap-2 px-[6px] pt-[4px] pb-[8px] shrink-0">
            <span
              class="text-[13px] font-medium leading-[18px] tracking-[-0.01em] whitespace-nowrap shrink-0"
              :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
            >
              {{ pick('Notifications', 'Notifikasi') }}
            </span>

            <div class="inline-flex items-center gap-[6px] shrink-0">
              <!-- Compact Pill Filter Group -->
              <div
                class="inline-flex items-center p-[2px] rounded-full shrink-0"
                :class="isDark ? 'bg-white/[0.08]' : 'bg-[#111111]/[0.06]'"
                role="tablist"
                aria-label="Filter notifications"
              >
                <button
                  type="button"
                  role="tab"
                  :aria-selected="activeFilter === 'all'"
                  @click="activeFilter = 'all'"
                  class="min-h-[22px] px-[8px] rounded-full border-0 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-all"
                  :class="activeFilter === 'all'
                    ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                    : (isDark ? 'bg-transparent text-[#a1a1aa] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
                >
                  {{ pick('All', 'Semua') }}
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="activeFilter === 'unread'"
                  @click="activeFilter = 'unread'"
                  class="min-h-[22px] px-[8px] rounded-full border-0 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-all inline-flex items-center gap-1"
                  :class="activeFilter === 'unread'
                    ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                    : (isDark ? 'bg-transparent text-[#a1a1aa] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
                >
                  <span>{{ pick('Unread', 'Belum dibaca') }}</span>
                  <span
                    v-if="unreadCount > 0"
                    class="size-[5px] rounded-full shrink-0"
                    :class="isDark ? 'bg-[#60a5fa]' : 'bg-[#0D72CB]'"
                  />
                </button>
                <button
                  v-if="authStore.isSuperAdmin || pendingCount > 0"
                  type="button"
                  role="tab"
                  :aria-selected="activeFilter === 'pending'"
                  @click="activeFilter = 'pending'"
                  class="min-h-[22px] px-[8px] rounded-full border-0 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-all inline-flex items-center gap-1"
                  :class="activeFilter === 'pending'
                    ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                    : (isDark ? 'bg-transparent text-[#a1a1aa] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
                >
                  <span>{{ pick('Reviews', 'Tinjauan') }}</span>
                  <span v-if="pendingCount > 0" class="size-[5px] rounded-full bg-bronze-500 shrink-0" />
                </button>
              </div>

              <!-- Mark Read (707 Studio Blue — always single line) -->
              <button
                v-if="hasUnreadItems"
                type="button"
                @click="markAllSeen"
                class="border-0 bg-transparent text-[11px] font-medium whitespace-nowrap shrink-0 px-[6px] py-[4px] rounded-[6px] cursor-pointer transition-colors"
                :class="isDark ? 'text-[#60a5fa] hover:bg-[#60a5fa]/10' : 'text-[#0D72CB] hover:bg-[#0D72CB]/[0.08]'"
                :title="pick('Mark all as read', 'Tandai semua sudah dibaca')"
              >
                {{ pick('Mark read', 'Tandai dibaca') }}
              </button>
            </div>
          </div>

          <!-- Scrollable Minimal Borderless List -->
          <div class="flex-1 overflow-y-auto flex flex-col gap-[2px] max-h-[340px]">
            <!-- Error Banner -->
            <p
              v-if="error"
              class="text-[12px] px-3 py-2.5 rounded-[10px] border-[0.5px]"
              :class="isDark ? 'text-oxblood-300 bg-oxblood-800/40 border-oxblood-600/40' : 'text-oxblood-600 bg-oxblood-50 border-oxblood-200'"
            >
              {{ error }}
            </p>

            <!-- Empty State -->
            <div
              v-else-if="!filteredItems.length"
              class="py-[28px] px-[12px] text-center flex flex-col items-center justify-center gap-1"
            >
              <span
                class="text-[12.5px] font-normal"
                :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
              >
                {{ activeFilter === 'pending' ? pick('No pending reviews', 'Belum ada tinjauan') : pick('All caught up', 'Semua sudah terbaca') }}
              </span>
              <span
                class="text-[11px] max-w-[240px] leading-[15px]"
                :class="isDark ? 'text-[#6b7280]' : 'text-[#a3a3a3]'"
              >
                {{ authStore.isSuperAdmin
                  ? pick('Campaign submissions, reviews, and live updates appear here.', 'Pengajuan campaign, tinjauan, dan pembaruan akan muncul di sini.')
                  : pick('Approvals and updates for your campaigns appear here.', 'Persetujuan dan pembaruan campaign kamu akan muncul di sini.')
                }}
              </span>
            </div>

            <!-- Minimal Notification Rows -->
            <div
              v-for="item in filteredItems"
              :key="item.id"
              @click="openItem(item)"
              class="group relative w-full min-h-[48px] flex items-start gap-[10px] px-[9px] py-[8px] rounded-[12px] text-left cursor-pointer transition-colors"
              :class="isDark ? 'hover:bg-white/[0.07] active:bg-white/[0.11]' : 'hover:bg-[#111111]/[0.045] active:bg-[#111111]/[0.08]'"
              role="menuitem"
            >
              <!-- Compact Borderless Status Icon -->
              <span
                class="w-[22px] h-[22px] inline-flex items-center justify-center shrink-0 mt-[1px]"
                :class="iconAccentClass(item)"
              >
                <Clock v-if="item.kind === 'submitted'" class="w-[16px] h-[16px] stroke-[1.6]" />
                <CheckCircle2 v-else-if="item.kind === 'published'" class="w-[16px] h-[16px] stroke-[1.6]" />
                <MessageCircle v-else-if="item.kind === 'mention'" class="w-[16px] h-[16px] stroke-[1.7] text-[#0D72CB]" />
                <AlertCircle v-else class="w-[16px] h-[16px] stroke-[1.6]" />
              </span>

              <!-- Body -->
              <div class="flex-1 min-w-0 flex flex-col gap-[2px]">
                <span
                  class="text-[12.5px] font-medium leading-[17px] truncate pr-4"
                  :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                >
                  {{ item.project_title }}
                </span>

                <span
                  class="text-[11.5px] leading-[15px] truncate"
                  :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                >
                  {{ describe(item) }} · {{ formatWhen(item.created_at) }}
                </span>

                <p
                  v-if="item.note"
                  class="mt-[3px] text-[11px] leading-[15px] line-clamp-2 italic"
                  :class="isDark ? 'text-[#d1d5db]' : 'text-[#525252]'"
                >
                  “{{ item.note }}”
                </p>

                <!-- Inline Action Row (only shown when pending Review or live Link exists) -->
                <div
                  v-if="item.still_pending || item.live_path"
                  class="flex items-center justify-between gap-2 mt-[5px]"
                >
                  <span
                    class="text-[10.5px] truncate"
                    :class="isDark ? 'text-[#6b7280]' : 'text-[#a3a3a3]'"
                  >
                    {{ item.created_by || 'Studio' }} · {{ (item.brand_slug || 'studio').toUpperCase() }}
                  </span>

                  <div class="flex items-center gap-1.5 shrink-0">
                    <span
                      v-if="item.still_pending"
                      class="h-[22px] px-[9px] rounded-full text-[10.5px] font-medium inline-flex items-center justify-center transition-colors apple-press"
                      :class="isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-[#111111] text-white hover:bg-neutral-800'"
                    >
                      {{ pick('Review', 'Tinjau') }}
                    </span>
                    <button
                      v-else-if="item.live_path"
                      type="button"
                      @click.stop="copy(item.id, absoluteLink(item.live_path))"
                      class="h-[22px] px-[8px] rounded-full border-[0.5px] inline-flex items-center gap-1 text-[10.5px] font-medium transition-colors apple-press cursor-pointer"
                      :class="isDark
                        ? 'bg-white/[0.08] hover:bg-white/[0.15] border-white/15 text-[#f5f5f5]'
                        : 'bg-white hover:bg-[#f5f5f5] border-black/10 text-[#404040]'"
                      :title="pick('Copy link: {url}', 'Salin link: {url}', { url: absoluteLink(item.live_path) })"
                    >
                      <Check v-if="copiedKey === item.id" class="w-3 h-3 text-moss-500" />
                      <LinkIcon v-else class="w-3 h-3" :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'" />
                      <span>{{ copiedKey === item.id ? pick('Copied', 'Disalin') : pick('Copy Link', 'Salin Link') }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Right column: Unread Blue Dot + Hover Dismiss -->
              <div class="flex flex-col items-end justify-between self-stretch shrink-0 pt-[5px]">
                <span
                  class="w-[6.5px] h-[6.5px] rounded-full transition-opacity"
                  :class="[
                    isDark ? 'bg-[#60a5fa]' : 'bg-[#0D72CB]',
                    isUnread(item) || item.still_pending ? 'opacity-100' : 'opacity-0'
                  ]"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  @click.stop="dismissNotification(item.id)"
                  class="size-[18px] rounded-full bg-transparent opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer border-0 outline-none mt-1"
                  :class="isDark ? 'text-[#9ca3af] hover:bg-white/15 hover:text-white' : 'text-[#a3a3a3] hover:bg-black/10 hover:text-black'"
                  :title="pick('Dismiss notification', 'Tutup notifikasi')"
                  :aria-label="pick('Dismiss notification', 'Tutup notifikasi')"
                >
                  <X class="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          <!-- Subtle Clear Link (only when multiple items exist) -->
          <div
            v-if="activeItems.length > 0"
            class="flex items-center justify-between px-[8px] pt-[6px] mt-[4px] border-t-[0.5px] shrink-0"
            :class="isDark ? 'border-white/10' : 'border-black/[0.06]'"
          >
            <span
              class="text-[10.5px]"
              :class="isDark ? 'text-[#6b7280]' : 'text-[#a3a3a3]'"
            >
              {{ usingDevMock ? pick('Preview notifications', 'Notifikasi pratinjau') : pick('{n} notifications', '{n} notifikasi', { n: activeItems.length }) }}
            </span>
            <button
              type="button"
              @click="clearAllNotifications"
              class="border-0 bg-transparent p-0 text-[10.5px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'text-[#9ca3af] hover:text-white' : 'text-[#737373] hover:text-[#111111]'"
            >
              {{ pick('Clear all', 'Hapus semua') }}
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Check, Link as LinkIcon, Clock, CheckCircle2, AlertCircle, MessageCircle, X } from 'lucide-vue-next';
import NotificationBell from './NotificationBell.vue';
import { useAnchoredPopover } from './anchoredPopover.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useCopiedFlag, absoluteLink } from '../../services/campaignLink.ts';
import { apiJson } from '../../services/apiClient.ts';
import { useI18n } from '../../i18n/index.ts';

const { pick, isId } = useI18n();

interface NotificationItem {
  id: string;
  kind: 'submitted' | 'published' | 'declined' | 'mention';
  project_id: string;
  project_title: string;
  brand_slug: string;
  live_version?: number | null;
  is_update?: boolean;
  note?: string;
  created_by?: string;
  created_at: string;
  still_pending?: boolean;
  /** Public path while the campaign is live, e.g. /atmos/drop. */
  live_path?: string | null;
  thread_id?: string | null;
  widget_label?: string | null;
}

const props = withDefaults(defineProps<{
  dark?: boolean;
}>(), {
  dark: undefined,
});

const isDevPreview = import.meta.env.DEV;
const { copiedKey, copy } = useCopiedFlag();

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const editorStore = useEditorStore();
const themeStore = useThemeStore();

const isDark = computed(() => {
  if (typeof props.dark === 'boolean') return props.dark;
  return themeStore.isDark;
});

const rawItems = ref<NotificationItem[]>([]);
const pendingCount = ref(0);
const error = ref('');
const isOpen = ref(false);
const activeFilter = ref<'all' | 'unread' | 'pending'>('all');
const isRinging = ref(false);
const usingDevMock = ref(false);

const rootRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const { style: popoverStyle, track } = useAnchoredPopover(rootRef);
watch(isOpen, open => track(open));

/** Read state is per account, per device: the time the list was last opened. */
const seenKey = computed(() => `707_notifications_seen_at:${authStore.currentUser?.id || 'anon'}`);
const seenAt = ref(0);

/** Dismissed notification IDs stored in localStorage */
const dismissedKey = computed(() => `707_notifications_dismissed:${authStore.currentUser?.id || 'anon'}`);
const dismissedIds = ref<Set<string>>(new Set());

/** Track previously seen notification IDs so newly arrived items ring the bell in production */
const knownIds = new Set<string>();
let initialLoadDone = false;
let ringTimer: ReturnType<typeof setTimeout> | null = null;
let devAutoRingTimer: ReturnType<typeof setTimeout> | null = null;

function buildDevPreviewItems(): NotificationItem[] {
  const now = Date.now();
  return [
    {
      id: 'dev_notif_published_1',
      kind: 'published',
      project_id: 'dev_preview_1',
      project_title: 'Elite Court Session — On Tennis',
      brand_slug: 'orp',
      live_version: 16,
      created_by: 'Superadmin',
      created_at: new Date(now - 4 * 60 * 1000).toISOString(),
      live_path: '/orp/elite-court-session'
    },
    {
      id: 'dev_notif_submitted_2',
      kind: 'submitted',
      project_id: 'dev_preview_2',
      project_title: 'Atmos Tokyo Exclusive Drop',
      brand_slug: 'atmos',
      is_update: true,
      note: 'Updated Question 2 Yes/No capacity slots and dual-button popup modal.',
      created_by: 'Rian Atmos PIC',
      created_at: new Date(now - 18 * 60 * 1000).toISOString(),
      still_pending: true
    },
    {
      id: 'dev_notif_published_3',
      kind: 'published',
      project_id: 'dev_preview_3',
      project_title: '707 Community Run Jakarta',
      brand_slug: 'general',
      live_version: 4,
      created_by: 'Superadmin',
      created_at: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      live_path: '/general/community-run'
    }
  ];
}

function triggerNotifAlert() {
  if (ringTimer) clearTimeout(ringTimer);
  isRinging.value = false;
  requestAnimationFrame(() => {
    isRinging.value = true;
    ringTimer = setTimeout(() => {
      isRinging.value = false;
    }, 1900);
  });
}

function loadSeenAt() {
  try { seenAt.value = Number(localStorage.getItem(seenKey.value) || 0); } catch { seenAt.value = 0; }
}

function loadDismissed() {
  try {
    const raw = localStorage.getItem(dismissedKey.value);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) dismissedIds.value = new Set(parsed);
    }
  } catch {
    dismissedIds.value = new Set();
  }
}

function persistDismissed() {
  try {
    localStorage.setItem(dismissedKey.value, JSON.stringify(Array.from(dismissedIds.value)));
  } catch { /* storage unavailable */ }
}

function markAllSeen() {
  seenAt.value = Date.now();
  try { localStorage.setItem(seenKey.value, String(seenAt.value)); } catch { /* storage unavailable */ }
}

function dismissNotification(id: string) {
  dismissedIds.value.add(id);
  persistDismissed();
}

function clearAllNotifications() {
  activeItems.value.forEach(item => dismissedIds.value.add(item.id));
  persistDismissed();
  markAllSeen();
}

/** Active items are raw items minus user-dismissed notifications */
const activeItems = computed(() => {
  return rawItems.value.filter(item => !dismissedIds.value.has(item.id));
});

const isUnread = (item: NotificationItem) => new Date(item.created_at).getTime() > seenAt.value;
const unreadCount = computed(() => activeItems.value.filter(i => isUnread(i) || i.still_pending).length);
const hasUnreadItems = computed(() => activeItems.value.some(i => isUnread(i)));

const filteredItems = computed(() => {
  if (activeFilter.value === 'unread') {
    return activeItems.value.filter(i => isUnread(i) || i.still_pending);
  }
  if (activeFilter.value === 'pending') {
    return activeItems.value.filter(i => i.still_pending || i.kind === 'submitted');
  }
  return activeItems.value;
});

function iconAccentClass(item: NotificationItem): string {
  if (item.kind === 'published') {
    return isUnread(item)
      ? (isDark.value ? 'text-[#60a5fa]' : 'text-[#2563eb]')
      : (isDark.value ? 'text-[#a1a1aa]' : 'text-[#52525b]');
  }
  if (item.kind === 'submitted') {
    return item.still_pending
      ? (isDark.value ? 'text-[#60a5fa]' : 'text-[#0D72CB]')
      : (isDark.value ? 'text-[#a1a1aa]' : 'text-[#52525b]');
  }
  return isDark.value ? 'text-oxblood-300' : 'text-oxblood-500';
}

async function load() {
  if (!authStore.isAuthenticated) {
    rawItems.value = [];
    usingDevMock.value = false;
    return;
  }
  try {
    const json = await apiJson<{ success: boolean; data: NotificationItem[]; pending_count: number }>('/api/notifications');
    const serverItems = Array.isArray(json?.data) ? json.data : [];

    if (serverItems.length > 0) {
      rawItems.value = serverItems;
      pendingCount.value = Number(json?.pending_count || 0);
      usingDevMock.value = false;
    } else if (isDevPreview) {
      rawItems.value = buildDevPreviewItems();
      pendingCount.value = 1;
      usingDevMock.value = true;
    } else {
      rawItems.value = [];
      pendingCount.value = 0;
      usingDevMock.value = false;
    }
    error.value = '';

    // Ring the bell when a genuinely new unread notification arrives after initial load
    const newlyArrivedUnread = rawItems.value.some(
      (item) => !knownIds.has(item.id) && (isUnread(item) || item.still_pending)
    );
    rawItems.value.forEach((item) => knownIds.add(item.id));
    if (initialLoadDone && newlyArrivedUnread) {
      triggerNotifAlert();
    }
    initialLoadDone = true;
  } catch (err: any) {
    if (isDevPreview && !rawItems.value.length) {
      rawItems.value = buildDevPreviewItems();
      pendingCount.value = 1;
      usingDevMock.value = true;
      error.value = '';
    } else {
      error.value = err?.status === 401 ? '' : pick('Could not load notifications.', 'Gagal memuat notifikasi.');
    }
  }
}

function describe(item: NotificationItem): string {
  if (item.kind === 'mention') {
    const who = item.created_by || pick('Teammate', 'Rekan tim');
    return item.widget_label
      ? pick('{who} mentioned you on {label}', '{who} menyebut kamu di {label}', { who, label: item.widget_label })
      : pick('{who} mentioned you in a comment', '{who} menyebut kamu di komentar', { who });
  }
  if (item.kind === 'submitted') {
    return item.is_update
      ? pick('Update sent for review', 'Pembaruan dikirim untuk ditinjau')
      : pick('Sent for review', 'Dikirim untuk ditinjau');
  }
  if (item.kind === 'published') return pick('Published v{v}', 'Tayang v{v}', { v: item.live_version || 1 });
  return pick('Changes requested', 'Perlu revisi');
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return pick('just now', 'baru saja');
  if (mins < 60) return pick('{n}m', '{n} mnt', { n: mins });
  if (mins < 60 * 24) return pick('{n}h', '{n} jam', { n: Math.round(mins / 60) });
  return d.toLocaleDateString(isId.value ? 'id-ID' : 'en-GB', { day: '2-digit', month: 'short' });
}

function toggle() {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    load();
  }
}

async function openItem(item: NotificationItem) {
  isOpen.value = false;
  markAllSeen();
  if (usingDevMock.value) return;
  await router.push(`/editor/${encodeURIComponent((item.brand_slug || 'brand').toLowerCase())}/${encodeURIComponent(item.project_id)}`);
  if (item.kind === 'mention' && item.thread_id) {
    setTimeout(() => {
      editorStore.openCommentThread(item.thread_id || null);
    }, 180);
  }
}

function handleOutside(e: MouseEvent) {
  const target = e.target as Node;
  if (isOpen.value && rootRef.value && !rootRef.value.contains(target) && !panelRef.value?.contains(target)) {
    isOpen.value = false;
  }
}

let pollTimer: ReturnType<typeof setInterval> | null = null;

watch(() => authStore.currentUser?.id, () => {
  knownIds.clear();
  initialLoadDone = false;
  loadSeenAt();
  loadDismissed();
  load();
});

onMounted(() => {
  loadSeenAt();
  loadDismissed();

  if (isDevPreview) {
    // Localhost preview: reset seenAt on each page refresh so the blue bell rings automatically for testing
    seenAt.value = Date.now() - 30 * 60 * 1000;
    (window as any).triggerNotifAlert = triggerNotifAlert;
    devAutoRingTimer = setTimeout(() => {
      if (authStore.isAuthenticated) triggerNotifAlert();
    }, 650);
  }

  load();
  document.addEventListener('mousedown', handleOutside);
  pollTimer = setInterval(() => {
    if (document.visibilityState === 'visible') load();
  }, 30000);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleOutside);
  if (pollTimer) clearInterval(pollTimer);
  if (ringTimer) clearTimeout(ringTimer);
  if (devAutoRingTimer) clearTimeout(devAutoRingTimer);
});
</script>

<style scoped>
.notif-popover {
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  backdrop-filter: blur(22px) saturate(180%);
  transform-origin: top right;
}

.notif-popover-light {
  border: 0.5px solid rgba(27, 27, 27, 0.10);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(250, 250, 250, 0.94) 100%);
  box-shadow:
    0 24px 52px -12px rgba(0, 0, 0, 0.16),
    0 6px 16px -4px rgba(0, 0, 0, 0.06);
}

.notif-popover-dark {
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  background: linear-gradient(180deg, rgba(28, 28, 30, 0.96) 0%, rgba(20, 20, 22, 0.96) 100%);
  box-shadow: 0 28px 60px -12px rgba(0, 0, 0, 0.72);
}

.notif-pop-enter-active,
.notif-pop-leave-active {
  transition: opacity 0.16s ease, transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.notif-pop-enter-from,
.notif-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}
</style>
