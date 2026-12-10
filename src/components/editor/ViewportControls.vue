<template>
  <!-- Right Bottom Controls Dock (707 AI APP v2.5 Apple Liquid Glass Dock) -->
  <div
    class="editor-liquid-dock hidden sm:flex fixed right-[12px] sm:right-[16px] md:right-[24px] bottom-[16px] md:bottom-[20px] z-[60] select-none gap-[2px] items-center p-[5px] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] font-sans"
    :class="[
      isDark ? 'is-dark' : '',
      isRightSidebarOpen
        ? 'opacity-0 pointer-events-none translate-y-2'
        : 'opacity-100 translate-y-0'
    ]"
  >
    <!-- ═══════════════════════════════════════════════════════════════════════
         CLUSTER 1: CANVAS EDIT & VIEWPORT (Closest to Canvas & Creation Dock)
         Undo · Redo · Zoom
         ═══════════════════════════════════════════════════════════════════════ -->

    <!-- 1. Undo Button (Editors & Owners Only) -->
    <div
      v-if="!editorStore.isReadOnlyViewer"
      class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item"
    >
      <span class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ editorStore.canUndo ? pick('Undo (⌘Z)', 'Urungkan (⌘Z)') : pick('Nothing to undo', 'Tidak ada yang bisa diurungkan') }}
      </span>
      <button
        type="button"
        @click="triggerUndo"
        :disabled="!editorStore.canUndo"
        class="group flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] transition-all duration-200"
        :class="editorStore.canUndo
          ? [dockBtnClass(false), 'apple-press cursor-pointer']
          : (isDark ? 'bg-transparent text-white/25 cursor-not-allowed' : 'bg-transparent text-black/25 cursor-not-allowed')"
        aria-label="Undo"
      >
        <Undo2
          class="w-[16px] h-[16px] stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="[
            editorStore.canUndo ? 'group-hover:-translate-x-[1.5px] group-hover:-rotate-6' : '',
            undoKicking ? '-translate-x-[2.5px] -rotate-12 scale-95' : ''
          ]"
        />
      </button>
    </div>

    <!-- 2. Redo Button (Editors & Owners Only) -->
    <div
      v-if="!editorStore.isReadOnlyViewer"
      class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item"
    >
      <span class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ editorStore.canRedo ? pick('Redo (⌘⇧Z)', 'Ulangi (⌘⇧Z)') : pick('Nothing to redo', 'Tidak ada yang bisa diulangi') }}
      </span>
      <button
        type="button"
        @click="triggerRedo"
        :disabled="!editorStore.canRedo"
        class="group flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] transition-all duration-200"
        :class="editorStore.canRedo
          ? [dockBtnClass(false), 'apple-press cursor-pointer']
          : (isDark ? 'bg-transparent text-white/25 cursor-not-allowed' : 'bg-transparent text-black/25 cursor-not-allowed')"
        aria-label="Redo"
      >
        <Redo2
          class="w-[16px] h-[16px] stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="[
            editorStore.canRedo ? 'group-hover:translate-x-[1.5px] group-hover:rotate-6' : '',
            redoKicking ? 'translate-x-[2.5px] rotate-12 scale-95' : ''
          ]"
        />
      </button>
    </div>

    <!-- 3. Zoom Indicator Pill & Teleported Liquid Glass Popover -->
    <div
      ref="zoomMenuRef"
      class="relative flex h-[40px] items-center justify-center rounded-full shrink-0 apple-dock-item"
    >
      <span v-if="!isZoomMenuOpen" class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ pick('Zoom & Fit', 'Zoom & Pas Layar') }}
      </span>
      <button
        type="button"
        @click="toggleZoomMenu"
        :class="dockBtnClass(isZoomMenuOpen)"
        class="group flex gap-[5px] h-[40px] items-center justify-center overflow-clip px-3 relative rounded-full shrink-0 min-w-[76px] md:min-w-[88px] apple-press cursor-pointer transition-all duration-200"
        aria-label="Zoom Options & Presets"
        :aria-expanded="isZoomMenuOpen"
      >
        <Search
          class="w-[13.5px] h-[13.5px] stroke-[1.75] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="isZoomMenuOpen ? 'scale-105' : 'group-hover:scale-110'"
        />
        <span class="font-sans text-[12px] font-medium whitespace-nowrap tabular-nums tracking-[-0.01em]">
          <span v-if="editorStore.isFitMode" class="font-normal text-[10.5px] opacity-65">{{ pick('Fit', 'Pas') }} · </span>{{ Math.round(editorStore.zoomLevel) }}%
        </span>
        <ChevronUp
          class="w-[11px] h-[11px] stroke-[2] shrink-0 opacity-55 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="isZoomMenuOpen ? 'rotate-180 opacity-85' : 'group-hover:-translate-y-[0.5px] group-hover:opacity-80'"
        />
      </button>

      <!-- Teleported Apple Liquid Glass Zoom Popover (True Live Canvas Blur) -->
      <Teleport to="body">
        <Transition name="apple-dock-fade">
          <div
            v-if="isZoomMenuOpen"
            ref="zoomPopoverRef"
            :style="zoomPopoverStyle"
            class="editor-glass-popover z-[90] w-[204px] p-2.5 rounded-[16px] flex flex-col gap-2 animate-apple-pop font-sans"
            :class="isDark ? 'is-dark' : ''"
            role="menu"
            aria-label="Canvas zoom options"
            @click.stop
          >
            <!-- Quick Presets -->
            <div class="flex flex-col gap-0.5">
              <button
                type="button"
                @click="setFitMode"
                class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[9px] text-[12px] font-sans cursor-pointer transition-colors"
                :class="editorStore.isFitMode
                  ? (isDark ? 'font-medium text-white bg-white/[0.11]' : 'font-medium text-[#111111] bg-black/[0.06]')
                  : (isDark ? 'text-[#d4d4d8] hover:bg-white/[0.07]' : 'text-[#404040] hover:bg-black/[0.045]')"
              >
                <span>{{ pick('Fit to Screen', 'Pas ke Layar') }}</span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="text-[10.5px] font-mono opacity-55 tabular-nums">{{ Math.round(editorStore.fitZoomLevel) }}%</span>
                  <Check v-if="editorStore.isFitMode" class="size-3.5 text-[#0D72CB] stroke-[2.2]" />
                </span>
              </button>
              <button
                v-for="preset in [50, 75, 100, 125, 150]"
                :key="preset"
                type="button"
                @click="setZoomLevel(preset)"
                class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[9px] text-[12px] font-sans cursor-pointer transition-colors tabular-nums"
                :class="(!editorStore.isFitMode && Math.round(editorStore.zoomLevel) === preset)
                  ? (isDark ? 'font-medium text-white bg-white/[0.11]' : 'font-medium text-[#111111] bg-black/[0.06]')
                  : (isDark ? 'text-[#d4d4d8] hover:bg-white/[0.07]' : 'text-[#404040] hover:bg-black/[0.045]')"
              >
                <span>{{ preset }}%</span>
                <Check
                  v-if="!editorStore.isFitMode && Math.round(editorStore.zoomLevel) === preset"
                  class="size-3.5 text-[#0D72CB] stroke-[2.2]"
                />
              </button>
            </div>

            <!-- Stepper & Range Slider -->
            <div
              class="pt-2 border-t-[0.5px] flex flex-col gap-2"
              :class="isDark ? 'border-white/[0.10]' : 'border-black/[0.08]'"
            >
              <div class="flex items-center justify-between gap-2">
                <button
                  type="button"
                  @click="stepZoom(-10)"
                  class="size-6 rounded-full flex items-center justify-center font-mono text-[14px] cursor-pointer transition-colors"
                  :class="isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-black/[0.06] text-black'"
                  title="Zoom out"
                >−</button>
                <input
                  type="range"
                  min="30"
                  max="200"
                  step="5"
                  :value="editorStore.zoomLevel"
                  @input="onSliderInput"
                  class="flex-1 cursor-pointer accent-[#0D72CB]"
                  aria-label="Canvas zoom level"
                />
                <button
                  type="button"
                  @click="stepZoom(10)"
                  class="size-6 rounded-full flex items-center justify-center font-mono text-[14px] cursor-pointer transition-colors"
                  :class="isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-black/[0.06] text-black'"
                  title="Zoom in"
                >+</button>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>

    <!-- Subtle Hairline Divider -->
    <span
      class="w-[0.5px] h-[18px] shrink-0 mx-[2px]"
      :class="isDark ? 'bg-white/[0.14]' : 'bg-black/[0.10]'"
      aria-hidden="true"
    />

    <!-- ═══════════════════════════════════════════════════════════════════════
         CLUSTER 2: REVIEW & VERSIONS
         Preview · Build History (Side by Side)
         ═══════════════════════════════════════════════════════════════════════ -->

    <!-- 4. Preview Mode Button -->
    <div class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item">
      <span class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ pick('Preview as guest', 'Pratinjau tamu') }}
      </span>
      <button
        type="button"
        @click="togglePreview"
        :class="dockBtnClass(editorStore.isPreviewMode)"
        class="group flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :aria-label="pick('Preview as guest', 'Pratinjau tamu')"
        :aria-pressed="editorStore.isPreviewMode"
      >
        <Eye class="w-[17px] h-[17px] stroke-[1.65] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110" />
      </button>
    </div>

    <!-- 5. Build History Button (Next to Preview) -->
    <div
      v-if="!editorStore.isTemplateMode"
      ref="historyAnchorRef"
      class="relative flex items-center justify-center rounded-full shrink-0 size-[40px] apple-dock-item"
    >
      <span v-if="!showHistory" class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ hasUnpublishedChanges ? pick('History · edits not live yet', 'Riwayat · ada perubahan baru') : pick('Version history', 'Riwayat versi') }}
      </span>
      <button
        type="button"
        @click="toggleHistory"
        :class="dockBtnClass(showHistory)"
        class="group flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :aria-label="pick('Version history', 'Riwayat versi')"
        :aria-expanded="showHistory"
      >
        <History
          class="w-[16.5px] h-[16.5px] stroke-[1.65] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="showHistory ? '-rotate-45' : 'group-hover:-rotate-45'"
        />
        <!-- Subtle 707 Blue status dot when unpublished changes exist -->
        <span
          v-if="hasUnpublishedChanges && !showHistory"
          class="absolute top-[8px] right-[8px] size-[6px] rounded-full bg-[#0D72CB] ring-[1.5px] pointer-events-none"
          :class="isDark ? 'ring-[#1d1d1d]' : 'ring-white'"
          aria-hidden="true"
        />
      </button>

      <ProjectHistoryPanel
        v-if="showHistory"
        :anchor="historyAnchorRef"
        :dark="isDark"
        placement="top-right"
        @close="showHistory = false"
      />
    </div>

    <!-- Subtle Hairline Divider -->
    <span
      class="w-[0.5px] h-[18px] shrink-0 mx-[2px]"
      :class="isDark ? 'bg-white/[0.14]' : 'bg-black/[0.10]'"
      aria-hidden="true"
    />

    <!-- ═══════════════════════════════════════════════════════════════════════
         CLUSTER 3: STUDIO & PROJECT UTILITIES (Outer Corner Anchor)
         Shortcuts · Project Settings
         ═══════════════════════════════════════════════════════════════════════ -->

    <!-- 6. Keyboard Shortcuts Cheatsheet Button -->
    <div class="hidden lg:flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item">
      <span v-if="!props.isShortcutsOpen" class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ pick('Shortcuts (⌘/)', 'Pintasan (⌘/)') }}
      </span>
      <button
        type="button"
        @click="openShortcuts"
        :class="dockBtnClass(props.isShortcutsOpen)"
        class="group flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :aria-label="pick('Keyboard shortcuts', 'Pintasan keyboard')"
        :aria-pressed="props.isShortcutsOpen"
      >
        <Command
          class="w-[16px] h-[16px] stroke-[1.65] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="props.isShortcutsOpen ? 'scale-105' : 'group-hover:scale-110'"
        />
      </button>
    </div>

    <!-- 7. Project Settings Gear Button -->
    <div class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item">
      <span v-if="!props.isSettingsOpen" class="dock-tooltip is-align-right" :class="isDark ? 'is-dark' : ''">
        {{ pick('Campaign Settings', 'Pengaturan Campaign') }}
      </span>
      <button
        type="button"
        @click="openSettings"
        :class="dockBtnClass(props.isSettingsOpen)"
        class="group flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :aria-label="pick('Campaign Settings', 'Pengaturan Campaign')"
        :aria-pressed="props.isSettingsOpen"
      >
        <Settings
          class="w-[16.5px] h-[16.5px] stroke-[1.65] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          :class="props.isSettingsOpen ? 'rotate-90' : 'group-hover:rotate-45'"
        />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import {
  Check,
  ChevronUp,
  Command,
  Eye,
  History,
  Redo2,
  Search,
  Settings,
  Undo2
} from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useAnchoredPopover } from '../common/anchoredPopover.ts';
import ProjectHistoryPanel from './ProjectHistoryPanel.vue';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const props = withDefaults(defineProps<{
  isSettingsOpen?: boolean;
  isShortcutsOpen?: boolean;
}>(), {
  isSettingsOpen: false,
  isShortcutsOpen: false
});

const emit = defineEmits<{
  (e: 'open-settings'): void;
  (e: 'open-shortcuts'): void;
}>();

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);

const isZoomMenuOpen = ref(false);
const zoomMenuRef = ref<HTMLElement | null>(null);
const zoomPopoverRef = ref<HTMLElement | null>(null);
const { style: zoomPopoverStyle, track: trackZoom } = useAnchoredPopover(zoomMenuRef, 12, 'top-right');

const showHistory = ref(false);
const historyAnchorRef = ref<HTMLElement | null>(null);

const undoKicking = ref(false);
const redoKicking = ref(false);
let undoKickTimer: ReturnType<typeof setTimeout> | null = null;
let redoKickTimer: ReturnType<typeof setTimeout> | null = null;

const currentProject = computed(
  () => editorStore.userProjects.find(p => p.id === editorStore.currentProjectId) || null
);

const hasUnpublishedChanges = computed(() => Boolean(currentProject.value?.has_unpublished_changes));

const isRightSidebarOpen = computed(() => {
  const page = editorStore.currentPage;
  const w = editorStore.selectedWidgetId
    ? page?.widget_tree?.find(item => item.id === editorStore.selectedWidgetId) || null
    : null;
  return (
    (editorStore.isMediaSidebarOpen && w?.type === 'HeroDrop') ||
    (editorStore.isTextSidebarOpen && w?.type === 'TextBanner') ||
    (editorStore.isButtonSidebarOpen && w?.type === 'ActionButton') ||
    (editorStore.isChoiceSidebarOpen && w?.type === 'MultipleChoice') ||
    (editorStore.isFormSidebarOpen && (w?.type === 'RegistrationForm' || w?.type === 'RaffleForm')) ||
    (editorStore.isDocumentSidebarOpen && w?.type === 'RulesAccordion') ||
    (editorStore.isVerificationSidebarOpen && w?.type === 'AccessVerification') ||
    (editorStore.isMenuCatalogSidebarOpen && w?.type === 'MenuCatalog') ||
    editorStore.isModalSidebarOpen ||
    (editorStore.isEPassSidebarOpen && (w?.type === 'GuestEPass' || w?.type === 'LiveQueuePass')) ||
    (editorStore.isTicketSidebarOpen && page?.kind === 'ticket') ||
    (editorStore.isEmailSidebarOpen && page?.kind === 'email')
  );
});

watch(isZoomMenuOpen, (open) => {
  trackZoom(open);
});

watch(isRightSidebarOpen, (open) => {
  if (open) {
    isZoomMenuOpen.value = false;
    showHistory.value = false;
  }
});

function dockBtnClass(active: boolean) {
  if (active) {
    return isDark.value
      ? 'bg-white text-[#09090b] shadow-[0_4px_16px_rgba(0,0,0,0.45)]'
      : 'bg-[#111111] text-white shadow-[0_4px_16px_rgba(0,0,0,0.22)]';
  }
  return isDark.value
    ? 'bg-transparent border-[0.5px] border-transparent text-white/75 hover:text-white hover:bg-[#2d2d2d] active:bg-[#383838] hover:border-white/14 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_6px_16px_rgba(0,0,0,0.48)]'
    : 'bg-transparent border-[0.5px] border-transparent text-[#4a4a50] hover:text-[#111111] hover:bg-[#ebebee] active:bg-[#e1e1e5] hover:border-black/10 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(0,0,0,0.10)]';
}

function triggerUndo() {
  if (!editorStore.canUndo) return;
  editorStore.undo();
  undoKicking.value = true;
  if (undoKickTimer) clearTimeout(undoKickTimer);
  undoKickTimer = setTimeout(() => { undoKicking.value = false; }, 180);
}

function triggerRedo() {
  if (!editorStore.canRedo) return;
  editorStore.redo();
  redoKicking.value = true;
  if (redoKickTimer) clearTimeout(redoKickTimer);
  redoKickTimer = setTimeout(() => { redoKicking.value = false; }, 180);
}

function toggleZoomMenu() {
  showHistory.value = false;
  isZoomMenuOpen.value = !isZoomMenuOpen.value;
}

function toggleHistory() {
  isZoomMenuOpen.value = false;
  showHistory.value = !showHistory.value;
}

function togglePreview() {
  isZoomMenuOpen.value = false;
  showHistory.value = false;
  editorStore.togglePreviewMode();
}

function openShortcuts() {
  isZoomMenuOpen.value = false;
  showHistory.value = false;
  emit('open-shortcuts');
}

function openSettings() {
  isZoomMenuOpen.value = false;
  showHistory.value = false;
  emit('open-settings');
}

function setFitMode() {
  editorStore.isFitMode = true;
  editorStore.zoomLevel = editorStore.fitZoomLevel;
  editorStore.panX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex);
  editorStore.panY = editorStore.isPagesOpen ? 0 : editorStore.getPageCenterOffsetY(editorStore.activePageIndex);
  isZoomMenuOpen.value = false;
}

function setZoomLevel(level: number) {
  editorStore.isFitMode = false;
  editorStore.zoomLevel = level;
  editorStore.panX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex);
  editorStore.panY = editorStore.isPagesOpen ? 0 : editorStore.getPageCenterOffsetY(editorStore.activePageIndex);
  isZoomMenuOpen.value = false;
}

function stepZoom(delta: number) {
  editorStore.isFitMode = false;
  const next = Math.min(250, Math.max(30, Math.round(editorStore.zoomLevel + delta)));
  editorStore.zoomLevel = next;
  editorStore.panX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex);
  editorStore.panY = editorStore.isPagesOpen ? 0 : editorStore.getPageCenterOffsetY(editorStore.activePageIndex);
}

function onSliderInput(e: Event) {
  const target = e.target as HTMLInputElement;
  const val = Number(target.value);
  editorStore.isFitMode = false;
  editorStore.zoomLevel = val;
  editorStore.panX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex);
  editorStore.panY = editorStore.isPagesOpen ? 0 : editorStore.getPageCenterOffsetY(editorStore.activePageIndex);
}

function handleClickOutside(e: MouseEvent) {
  if (!isZoomMenuOpen.value) return;
  const target = e.target as Node;
  if (zoomMenuRef.value?.contains(target) || zoomPopoverRef.value?.contains(target)) return;
  isZoomMenuOpen.value = false;
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (isZoomMenuOpen.value) isZoomMenuOpen.value = false;
    if (showHistory.value) showHistory.value = false;
  }
}

onMounted(() => {
  window.addEventListener('mousedown', handleClickOutside);
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('mousedown', handleClickOutside);
  window.removeEventListener('keydown', handleKeydown);
  if (undoKickTimer) clearTimeout(undoKickTimer);
  if (redoKickTimer) clearTimeout(redoKickTimer);
});
</script>
