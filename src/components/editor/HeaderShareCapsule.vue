<template>
  <div
    ref="capsuleRef"
    class="header-share-capsule"
    :class="{
      'is-dark': isDark,
      'has-presence': hasPresence,
      'is-expanded': isExpanded,
      'is-joining-island': showingJoinIsland
    }"
    @mouseleave="hoveredPeer = null"
  >
    <!-- Dynamic Island Expandable Presence Slot (Stage 1: Joined Pill -> Stage 2: Avatar Stack) -->
    <div
      ref="presenceWrapRef"
      class="thread-presence-wrap"
      :class="{ 'is-swapping': isSwapping }"
      :style="{ '--presence-open-w': `${presenceOpenWidth}px` }"
    >
      <!-- Stage 1: Electric 707 Blue Dynamic Island "<Name> joined" -->
      <div
        v-if="showingJoinIsland && joiningPeer"
        ref="innerMeasureRef"
        class="share-join-island-shell"
      >
        <button
          type="button"
          class="share-join-island-btn"
          :aria-label="pick('{name} joined', '{name} baru bergabung', { name: joiningPeerShortName })"
          @click.stop="handlePeerClick(joiningPeer)"
        >
          <span
            class="share-join-av overflow-hidden"
            :style="{ background: joiningPeer.color || '#525252' }"
          >
            <img
              v-if="joiningPeer.avatarUrl"
              :src="joiningPeer.avatarUrl"
              :alt="joiningPeer.name"
              class="w-full h-full object-cover rounded-full"
            />
            <template v-else>{{ joiningPeer.initials }}</template>
          </span>
          <span class="share-join-text">{{ pick('{name} joined', '{name} bergabung', { name: joiningPeerShortName }) }}</span>
        </button>
      </div>

      <!-- Stage 2: Active Collaborators Avatar Stack -->
      <div
        v-else-if="hasPresence"
        ref="innerMeasureRef"
        class="presence-avatar-stack"
        :aria-label="pick('Active collaborators', 'Kolaborator aktif')"
      >
        <button
          v-for="peer in visiblePeers"
          :key="peer.userId"
          type="button"
          class="presence-avatar-btn is-online"
          :class="{
            'is-joining': newlyJoinedPeerId === peer.userId,
            'is-following': presenceStore.followingUserId === peer.userId,
            'is-superadmin': peer.role === 'superadmin'
          }"
          :style="{ background: peer.color || '#525252' }"
          :aria-label="pick('{name} · Active now', '{name} · Aktif sekarang', { name: peer.name })"
          @mouseenter="hoveredPeer = peer"
          @focus="hoveredPeer = peer"
          @blur="hoveredPeer = null"
          @click.stop="handlePeerClick(peer)"
        >
          <img
            v-if="peer.avatarUrl"
            :src="peer.avatarUrl"
            :alt="peer.name"
            class="w-full h-full object-cover rounded-full"
          />
          <template v-else>{{ peer.initials }}</template>
        </button>
      </div>
    </div>

    <!-- 707 AI APP Exact Icon-Only Invite Trigger + Bottom Hover Tooltip + Presence Count Badge -->
    <div class="header-dock-item">
      <div class="header-dock-tooltip" :class="{ 'is-dark': isDark }">
        {{ tooltipText }}
      </div>
      <button
        type="button"
        class="header-share-btn apple-press"
        :aria-label="ariaLabelText"
        @click="emit('open-share')"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="8.5" cy="7" r="4" />
          <line x1="20" y1="8" x2="20" y2="14" />
          <line x1="23" y1="11" x2="17" y2="11" />
        </svg>
        <span
          class="share-presence-badge"
          :class="{ 'is-visible': hasPresence }"
          aria-hidden="true"
        >
          {{ hasPresence ? activePeers.length : '' }}
        </span>
      </button>
    </div>

    <!-- Floating Peer Detail / Follow Mode Card (rendered outside overflow-hidden wrap) -->
    <Transition name="peer-tip">
      <div
        v-if="hoveredPeer && !showingJoinIsland"
        class="editor-glass-popover absolute top-[44px] right-0 pointer-events-none z-[96] whitespace-nowrap text-[11px] font-sans px-3 py-2 rounded-[12px] flex flex-col gap-0.5"
        :class="isDark ? 'is-dark' : ''"
      >
        <div class="flex items-center gap-1.5 font-medium">
          <span>{{ hoveredPeer.name }}</span>
          <span
            v-if="hoveredPeer.role === 'superadmin'"
            class="text-[9px] px-1.5 py-0.5 bg-[#7e2c32] text-white rounded-full uppercase font-medium"
          >
            Superadmin
          </span>
          <span
            v-else-if="hoveredPeer.role === 'viewer'"
            class="text-[9px] px-1.5 py-0.5 rounded-full uppercase font-medium"
            :class="isDark ? 'bg-white/15 text-white/90' : 'bg-black/[0.08] text-black/80'"
          >
            {{ pick('Viewer', 'Hanya lihat') }}
          </span>
        </div>
        <div class="text-[10.5px] opacity-60 font-normal">
          {{ hoveredPeer.activePageTitle || pick('Page {n}', 'Halaman {n}', { n: hoveredPeer.activePageIndex + 1 }) }}
          <span v-if="hoveredPeer.selectedWidgetType"> · {{ formatWidgetType(hoveredPeer.selectedWidgetType) }}</span>
        </div>
        <div class="text-[9.5px] text-moss-500 font-medium tracking-wide uppercase pt-0.5 text-right">
          {{ presenceStore.followingUserId === hoveredPeer.userId ? pick('● Following (click to stop)', '● Mengikuti (klik untuk berhenti)') : pick('Click to follow', 'Klik untuk ikuti') }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onUnmounted } from 'vue';
import { usePresenceStore } from '../../stores/presenceStore.ts';
import { useI18n } from '../../i18n/index.ts';
import type { PresenceUser } from '../../types/presence.ts';

const props = defineProps<{
  dark?: boolean;
}>();

const emit = defineEmits<{
  (e: 'open-share'): void;
  (e: 'follow-peer', peer: PresenceUser): void;
}>();

const presenceStore = usePresenceStore();
const { pick } = useI18n();
const isDark = computed(() => Boolean(props.dark));

const MAX_VISIBLE_AVATARS = 4;

const capsuleRef = ref<HTMLElement | null>(null);
const presenceWrapRef = ref<HTMLElement | null>(null);
const innerMeasureRef = ref<HTMLElement | null>(null);

const isExpanded = ref(false);
const isSwapping = ref(false);
const activeJoinPeerId = ref('');
const newlyJoinedPeerId = ref('');
const presenceOpenWidth = ref(0);
const hoveredPeer = ref<PresenceUser | null>(null);

let expandCollapseTimer: ReturnType<typeof setTimeout> | null = null;
let joinBannerTimer: ReturnType<typeof setTimeout> | null = null;
let swapTimer: ReturnType<typeof setTimeout> | null = null;
let newlyJoinedClearTimer: ReturnType<typeof setTimeout> | null = null;

// Track previously seen peer IDs per connected room so new arrivals trigger the Joined Dynamic Island
const knownPeerIds = new Set<string>();
let awaitingInitialRoomSnapshot = false;
let initialSnapshotGraceTimer: ReturnType<typeof setTimeout> | null = null;

const activePeers = computed<PresenceUser[]>(() => presenceStore.onlineCollaborators);
const hasPresence = computed(() => activePeers.value.length > 0);
const visiblePeers = computed(() => activePeers.value.slice(0, MAX_VISIBLE_AVATARS));

const joiningPeer = computed<PresenceUser | null>(() => {
  if (!activeJoinPeerId.value) return null;
  return activePeers.value.find(p => p.userId === activeJoinPeerId.value) || null;
});

const showingJoinIsland = computed(() => Boolean(joiningPeer.value));

const joiningPeerShortName = computed(() => {
  const raw = joiningPeer.value?.name?.trim() || pick('Teammate', 'Rekan tim');
  return raw;
});

const tooltipText = computed(() => {
  if (hasPresence.value) {
    return pick('{count} active · Share', '{count} aktif · Bagikan', { count: activePeers.value.length });
  }
  return pick('Share', 'Bagikan');
});

const ariaLabelText = computed(() => {
  if (hasPresence.value) {
    return pick('Share & invite ({count} active)', 'Bagikan & undang ({count} aktif)', { count: activePeers.value.length });
  }
  return pick('Share & invite', 'Bagikan & undang');
});

function formatWidgetType(type?: string | null): string {
  switch (type) {
    case 'HeroDrop':
      return pick('Image', 'Gambar');
    case 'TextBanner':
      return pick('Text', 'Teks');
    case 'ActionButton':
      return pick('Button', 'Tombol');
    case 'MultipleChoice':
      return pick('Choice', 'Pilihan');
    case 'RegistrationForm':
      return pick('Form', 'Formulir');
    case 'DocumentUpload':
      return pick('File Upload', 'Unggah Dokumen');
    case 'AccessVerification':
      return pick('Invite Check', 'Cek Undangan');
    case 'ModalOverlay':
      return pick('Pop-up', 'Pop-up');
    case 'FieldInput':
      return pick('Form Field', 'Kolom Formulir');
    case 'GuestEPass':
      return pick('Guest Pass', 'Tiket QR');
    case 'LiveQueuePass':
      return pick('Live Queue', 'Antrean Live');
    case 'TicketField':
      return pick('Ticket Info', 'Info Tiket');
    case 'CountdownTimer':
      return pick('Countdown', 'Hitung Mundur');
    case 'LookbookCarousel':
      return pick('Gallery', 'Galeri');
    default:
      return type || '';
  }
}

function clearAnimationTimers() {
  if (expandCollapseTimer) {
    clearTimeout(expandCollapseTimer);
    expandCollapseTimer = null;
  }
  if (joinBannerTimer) {
    clearTimeout(joinBannerTimer);
    joinBannerTimer = null;
  }
  if (swapTimer) {
    clearTimeout(swapTimer);
    swapTimer = null;
  }
  if (newlyJoinedClearTimer) {
    clearTimeout(newlyJoinedClearTimer);
    newlyJoinedClearTimer = null;
  }
}

function clearAllTimers() {
  clearAnimationTimers();
  if (initialSnapshotGraceTimer) {
    clearTimeout(initialSnapshotGraceTimer);
    initialSnapshotGraceTimer = null;
  }
}

async function syncMeasuredWidth() {
  await nextTick();
  const el = innerMeasureRef.value || (presenceWrapRef.value?.firstElementChild as HTMLElement | null);
  if (!el) {
    presenceOpenWidth.value = 0;
    return;
  }
  const rectW = Math.ceil(el.getBoundingClientRect().width || el.scrollWidth || 0);
  presenceOpenWidth.value = rectW;
}

function triggerPresenceExpand(durationMs = 3600) {
  if (!hasPresence.value) return;
  if (expandCollapseTimer) {
    clearTimeout(expandCollapseTimer);
    expandCollapseTimer = null;
  }
  isExpanded.value = true;
  expandCollapseTimer = setTimeout(() => {
    isExpanded.value = false;
    expandCollapseTimer = null;
  }, durationMs);
}

function transitionJoinToPresenceSummary() {
  if (joinBannerTimer) {
    clearTimeout(joinBannerTimer);
    joinBannerTimer = null;
  }
  const justJoinedId = activeJoinPeerId.value;
  if (!justJoinedId) {
    isSwapping.value = false;
    syncMeasuredWidth().then(() => {
      if (hasPresence.value) triggerPresenceExpand(2200);
    });
    return;
  }
  // Smoothly cross-dissolve Stage 1 blue "joined" pill -> Stage 2 avatar stack + glide width
  isSwapping.value = true;
  swapTimer = setTimeout(() => {
    swapTimer = null;
    activeJoinPeerId.value = '';
    newlyJoinedPeerId.value = justJoinedId;
    if (newlyJoinedClearTimer) clearTimeout(newlyJoinedClearTimer);
    newlyJoinedClearTimer = setTimeout(() => {
      newlyJoinedPeerId.value = '';
    }, 900);
    syncMeasuredWidth().then(() => {
      requestAnimationFrame(() => {
        isSwapping.value = false;
        if (hasPresence.value) {
          triggerPresenceExpand(2200);
        } else {
          isExpanded.value = false;
        }
      });
    });
  }, 150);
}

function announceCollaboratorJoin(peerId: string) {
  if (joinBannerTimer) clearTimeout(joinBannerTimer);
  if (swapTimer) clearTimeout(swapTimer);
  if (expandCollapseTimer) clearTimeout(expandCollapseTimer);
  hoveredPeer.value = null;
  isSwapping.value = false;
  activeJoinPeerId.value = peerId;
  syncMeasuredWidth().then(() => {
    requestAnimationFrame(() => {
      isExpanded.value = true;
    });
  });
  joinBannerTimer = setTimeout(transitionJoinToPresenceSummary, 2400);
}

function handlePeerClick(peer: PresenceUser) {
  emit('follow-peer', peer);
}

// Reset baseline when switching projects
watch(
  () => presenceStore.currentProjectId,
  (projId) => {
    clearAllTimers();
    knownPeerIds.clear();
    activeJoinPeerId.value = '';
    newlyJoinedPeerId.value = '';
    isSwapping.value = false;
    isExpanded.value = false;
    hoveredPeer.value = null;
    presenceOpenWidth.value = 0;

    // Brief grace window on room entry so already-present peers expand Stage 2 avatar stack
    // cleanly, while any peer arriving afterwards triggers Stage 1 Blue Joined Dynamic Island.
    awaitingInitialRoomSnapshot = Boolean(projId);
    if (projId) {
      initialSnapshotGraceTimer = setTimeout(() => {
        awaitingInitialRoomSnapshot = false;
        initialSnapshotGraceTimer = null;
      }, 900);
    }
  },
  { immediate: true }
);

// React to live peer joins/leaves — Stage 1 Joined Dynamic Island on new join, Stage 2 expand on entry
watch(
  activePeers,
  (peers) => {
    const currentIds = new Set(peers.map(p => p.userId));

    // Remove peers who left from knownPeerIds so if they rejoin later, the Dynamic Island announces them again
    for (const id of [...knownPeerIds]) {
      if (!currentIds.has(id)) {
        knownPeerIds.delete(id);
      }
    }

    if (peers.length === 0) {
      clearAnimationTimers();
      activeJoinPeerId.value = '';
      newlyJoinedPeerId.value = '';
      isSwapping.value = false;
      isExpanded.value = false;
      hoveredPeer.value = null;
      presenceOpenWidth.value = 0;
      return;
    }

    // Room entry snapshot with pre-existing peers -> Stage 2 avatar stack glide-open
    if (awaitingInitialRoomSnapshot && knownPeerIds.size === 0) {
      awaitingInitialRoomSnapshot = false;
      if (initialSnapshotGraceTimer) {
        clearTimeout(initialSnapshotGraceTimer);
        initialSnapshotGraceTimer = null;
      }
      peers.forEach(p => knownPeerIds.add(p.userId));
      syncMeasuredWidth().then(() => {
        requestAnimationFrame(() => triggerPresenceExpand(3600));
      });
      return;
    }

    const newlyArrived = peers.filter(p => !knownPeerIds.has(p.userId));
    peers.forEach(p => knownPeerIds.add(p.userId));

    if (newlyArrived.length > 0) {
      const latest = newlyArrived[newlyArrived.length - 1];
      announceCollaboratorJoin(latest.userId);
    } else {
      syncMeasuredWidth();
    }
  },
  { deep: true, immediate: true }
);

onUnmounted(() => {
  clearAllTimers();
});
</script>

<style scoped>
/* ============================================================================
   707 AI APP — Identical Separated Liquid Glass Share Capsule & Dynamic Island
   ============================================================================ */
.header-share-capsule {
  display: inline-flex;
  align-items: center;
  gap: 0;
  height: 36px;
  padding: 3px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.24) 0%,
    rgba(249, 250, 252, 0.16) 52%,
    rgba(243, 245, 248, 0.22) 100%
  );
  -webkit-backdrop-filter: blur(12px) saturate(180%);
  backdrop-filter: blur(12px) saturate(180%);
  box-shadow:
    0 0 0 0.5px rgba(27, 27, 27, 0.08),
    inset 0 1.5px 1.5px rgba(255, 255, 255, 0.88),
    inset 0 -1.5px 2px rgba(255, 255, 255, 0.65),
    inset 0 -8px 14px -8px rgba(27, 27, 27, 0.055),
    0 18px 40px -10px rgba(27, 27, 27, 0.12),
    0 4px 12px -2px rgba(27, 27, 27, 0.05);
  position: relative;
  z-index: 60;
  transition:
    background-color 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.32s ease,
    border-color 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.44s cubic-bezier(0.32, 0.72, 0, 1);
}

.header-share-capsule.is-dark {
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: linear-gradient(
    180deg,
    rgba(40, 40, 40, 0.24) 0%,
    rgba(29, 29, 29, 0.18) 52%,
    rgba(25, 25, 25, 0.24) 100%
  );
  -webkit-backdrop-filter: blur(12px) saturate(180%);
  backdrop-filter: blur(12px) saturate(180%);
  box-shadow:
    0 0 0 0.5px rgba(0, 0, 0, 0.5),
    inset 0 1.5px 1.5px rgba(255, 255, 255, 0.18),
    inset 0 -1.5px 2px rgba(255, 255, 255, 0.06),
    inset 0 -8px 14px -8px rgba(0, 0, 0, 0.35),
    0 18px 42px -10px rgba(0, 0, 0, 0.55);
  color: #f5f5f5;
}

/* Stage 1 Joined Dynamic Island Pill (Electric 707 Blue) */
.header-share-capsule.is-joining-island,
.header-share-capsule.is-joining-island.is-expanded {
  background: #0D72CB !important;
  border-color: rgba(255, 255, 255, 0.22) !important;
  box-shadow: 0 6px 20px rgba(13, 114, 203, 0.28) !important;
  color: #ffffff !important;
}

.header-share-capsule.is-dark.is-joining-island,
.header-share-capsule.is-dark.is-joining-island.is-expanded {
  background: #2563eb !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
  box-shadow: 0 6px 22px rgba(37, 99, 235, 0.36) !important;
}

/* Expandable Dynamic Island Presence Wrap */
.thread-presence-wrap {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
}

.header-share-capsule:not(.has-presence) .thread-presence-wrap {
  display: none;
}

.header-share-capsule.has-presence .thread-presence-wrap {
  display: inline-flex;
  align-items: center;
  height: 30px;
  width: 0;
  opacity: 0;
  padding: 0;
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
  pointer-events: none;
  transform: translateX(6px) scale(0.94);
  transform-origin: right center;
  will-change: width, opacity, transform;
  transition:
    width 0.44s cubic-bezier(0.32, 0.72, 0, 1),
    opacity 0.24s cubic-bezier(0.32, 0.72, 0, 1),
    transform 0.44s cubic-bezier(0.32, 0.72, 0, 1);
}

.header-share-capsule.has-presence .thread-presence-wrap > * {
  width: max-content;
  flex-shrink: 0;
  transition: opacity 0.16s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.header-share-capsule.has-presence .thread-presence-wrap.is-swapping > * {
  opacity: 0;
  transform: scale(0.94);
}

.header-share-capsule.has-presence.is-expanded .thread-presence-wrap,
.header-share-capsule.has-presence:hover .thread-presence-wrap,
.header-share-capsule.has-presence:focus-within .thread-presence-wrap {
  width: var(--presence-open-w, 0px);
  opacity: 1;
  pointer-events: auto;
  transform: translateX(0) scale(1);
}

/* Stage 1: Joined Dynamic Island Inner Shell & Button */
.share-join-island-shell {
  display: inline-flex;
  align-items: center;
  padding: 0 5px 0 2px;
}

.header-share-capsule.is-joining-island .share-join-island-shell {
  padding: 0 2px 0 0;
}

.share-join-island-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px 2px 2px;
  border: none;
  border-radius: 9999px;
  background: #0D72CB;
  color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Inter', sans-serif;
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  animation: joinIslandReveal 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition: background-color 0.14s ease;
}

.header-share-capsule.is-joining-island .share-join-island-btn {
  background: transparent !important;
  color: #ffffff !important;
  padding: 2px 6px 2px 2px;
}

.header-share-capsule.is-joining-island .share-join-island-btn:hover {
  background: rgba(255, 255, 255, 0.14) !important;
}

.share-join-av {
  width: 22px;
  height: 22px;
  border-radius: 9999px;
  border: 1.5px solid #ffffff;
  color: #ffffff;
  font-size: 9px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-share-capsule.is-dark .share-join-av {
  border-color: rgba(255, 255, 255, 0.9);
}

.share-join-text {
  max-width: 170px;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Stage 2: Overlapping Active Collaborator Avatar Stack */
.presence-avatar-stack {
  display: inline-flex;
  align-items: center;
  padding: 3px 6px 3px 4px;
}

.header-share-capsule.has-presence:not(.is-joining-island).is-expanded .presence-avatar-stack {
  animation: presenceStackIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.presence-avatar-btn {
  position: relative;
  width: 24px;
  height: 24px;
  margin-left: -6px;
  border-radius: 9999px;
  border: 1.5px solid #ffffff;
  color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Inter', sans-serif;
  font-size: 9.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}

.header-share-capsule.is-dark .presence-avatar-btn {
  border-color: #171717;
}

.presence-avatar-btn:first-child {
  margin-left: 0;
}

.presence-avatar-btn:hover {
  transform: translateY(-1px) scale(1.05);
  z-index: 2;
}

.presence-avatar-btn.is-online {
  box-shadow: 0 0 0 2px #2e7d32;
}

.presence-avatar-btn.is-superadmin.is-online {
  box-shadow: 0 0 0 2px #7e2c32;
}

.presence-avatar-btn.is-following {
  transform: scale(1.06);
  box-shadow: 0 0 0 2px #0D72CB;
  z-index: 3;
}

.presence-avatar-btn.is-online::after {
  content: '';
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: #2e7d32;
  border: 1.5px solid #ffffff;
}

.presence-avatar-btn.is-superadmin.is-online::after {
  background: #7e2c32;
}

.header-share-capsule.is-dark .presence-avatar-btn.is-online::after {
  border-color: #171717;
}

.presence-avatar-btn.is-joining {
  animation: presenceAvatarPop 0.46s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Invite Icon-Only Button & Dock Item */
.header-dock-item {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.header-share-btn {
  position: relative;
  width: 30px;
  height: 30px;
  padding: 0;
  border-radius: 9999px;
  border: none;
  background: transparent;
  color: #333333;
  box-shadow: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  outline: none;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.12s ease;
}

.header-share-btn svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.header-share-btn:hover {
  background: rgba(27, 27, 27, 0.085);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 0 0 0.5px rgba(27, 27, 27, 0.06);
  color: #000000;
}

.header-share-capsule.is-dark .header-share-btn {
  color: #f5f5f5;
}

.header-share-capsule.is-dark .header-share-btn:hover {
  background: rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 0 0.5px rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.header-share-capsule.is-joining-island .header-share-btn,
.header-share-capsule.is-joining-island .header-share-btn svg {
  color: #ffffff !important;
}

.header-share-capsule.is-joining-island .header-share-btn:hover {
  background: rgba(255, 255, 255, 0.16) !important;
  box-shadow: none !important;
}

/* Top-Right Active Presence Count Badge (visible when collapsed) */
.share-presence-badge {
  position: absolute;
  top: -3px;
  right: -3px;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 9999px;
  background: #171717;
  color: #ffffff;
  border: 1.5px solid rgba(255, 255, 255, 0.96);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Inter', sans-serif;
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1;
  display: none;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  transition: opacity 0.22s ease 0.16s, transform 0.28s cubic-bezier(0.32, 0.72, 0, 1) 0.16s;
}

.header-share-capsule.is-dark .share-presence-badge {
  background: #f5f5f5;
  color: #111111;
  border-color: #171717;
}

.header-share-capsule.has-presence .share-presence-badge.is-visible {
  display: inline-flex;
  opacity: 1;
  transform: scale(1);
}

.header-share-capsule.has-presence.is-expanded .share-presence-badge.is-visible,
.header-share-capsule.has-presence:hover .share-presence-badge.is-visible,
.header-share-capsule.has-presence:focus-within .share-presence-badge.is-visible {
  opacity: 0;
  transform: scale(0.75);
  transition-delay: 0s;
}

/* Exact 707 AI APP Bottom Hover Tooltip Pill */
.header-dock-tooltip {
  position: absolute;
  top: calc(100% + 9px);
  left: 50%;
  transform: translateX(-50%) translateY(-2px) scale(0.95);
  opacity: 0;
  pointer-events: none;
  z-index: 95;
  padding: 4.5px 12px;
  border-radius: 9999px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.1);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.1);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Inter', sans-serif;
  font-size: 11px;
  font-weight: 500;
  color: #111111;
  white-space: nowrap;
  transition: opacity 0.15s ease, transform 0.16s cubic-bezier(0.16, 1, 0.3, 1);
}

.header-dock-tooltip::after {
  content: '';
  position: absolute;
  top: -4.5px;
  left: 50%;
  width: 8px;
  height: 8px;
  background: #ffffff;
  border-left: 1px solid rgba(0, 0, 0, 0.1);
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 1.5px 0 0 0;
  transform: translateX(-50%) rotate(45deg);
}

.header-dock-tooltip.is-dark {
  background: #262626;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.48);
  color: #f5f5f5;
}

.header-dock-tooltip.is-dark::after {
  background: #262626;
  border-left-color: rgba(255, 255, 255, 0.14);
  border-top-color: rgba(255, 255, 255, 0.14);
}

.header-dock-item:hover .header-dock-tooltip {
  opacity: 1;
  transform: translateX(-50%) translateY(0) scale(1);
}

/* Keyframes (Identical to 707 AI APP) */
@keyframes joinIslandReveal {
  0% {
    opacity: 0;
    transform: translateX(-6px) scale(0.96);
  }
  100% {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes presenceAvatarPop {
  0% {
    opacity: 0;
    transform: scale(0.55) translateX(6px);
  }
  70% {
    opacity: 1;
    transform: scale(1.08) translateX(0);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateX(0);
  }
}

@keyframes presenceStackIn {
  0% {
    opacity: 0;
    transform: scale(0.92);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.peer-tip-enter-active,
.peer-tip-leave-active {
  transition: opacity 0.14s ease, transform 0.16s cubic-bezier(0.16, 1, 0.3, 1);
}
.peer-tip-enter-from,
.peer-tip-leave-to {
  opacity: 0;
  transform: translateY(-2px) scale(0.96);
}

@media (max-width: 600px) {
  .share-join-av {
    width: 20px;
    height: 20px;
    font-size: 8.5px;
  }
  .share-join-text {
    max-width: 112px;
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .header-share-capsule.has-presence .thread-presence-wrap,
  .presence-avatar-btn.is-joining {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
</style>
