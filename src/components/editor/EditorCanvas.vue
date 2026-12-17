<template>
  <!-- Main Adobe-Style Interactive Canvas Stage (iPad Touch & Desktop Ready) -->
  <main 
    ref="canvasRef"
    @mousedown="handleCanvasMouseDown"
    @touchstart="handleCanvasTouchStart"
    @touchmove="handleCanvasTouchMove"
    @touchend="handleCanvasTouchEnd"
    @touchcancel="handleCanvasTouchEnd"
    @click.self="handleCanvasClick"
    @dblclick="handleCanvasDoubleClick"
    @dragover.prevent
    @drop="handleDeskDrop"
    class="editor-canvas-stage flex-1 relative overflow-hidden flex flex-col items-center justify-center select-none transition-colors duration-200"
    style="touch-action: none;"
    :class="[
      isDark ? 'is-dark' : 'is-light',
      isPanning || isTouchPanning ? 'cursor-grabbing' : (isSpacePressed ? 'cursor-grab' : 'cursor-default')
    ]"
    data-node-id="63:37"
  >
    <!-- Center Artboard Area: Adobe Transform Container (True Centering Without my-auto Collapse) -->
    <div 
      @click.self="handleCanvasClick"
      class="absolute inset-x-0 top-[48px] bottom-[80px] flex items-center justify-center overflow-visible pointer-events-auto"
    >
      <div 
        @click.self="handleCanvasClick"
        class="origin-center flex items-center justify-center shrink-0 select-none relative"
        :class="[
          (isPanning || isModeTransitioning) ? 'transition-none' : 'transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'
        ]"
        :style="{
          transform: `translate3d(${editorStore.panX}px, ${editorStore.panY}px, 0px) scale(${editorStore.zoomLevel / 100})`
        }"
      >
        <Transition name="canvas-zoom-switch" mode="out-in">
          <!-- Mode 1: Smart Route Overview (Clean Bus/Metro Flow Map + On-Card Smart Alerts) -->
          <div
            v-if="editorStore.isPagesOpen"
            key="pages-overview-flow"
            class="flex items-center justify-center shrink-0"
            data-name="Pages Flow Overview Mode"
          >
            <PagesFlowOverview
              @select="handleSelectMiniPage"
              @open-edit="handleOpenEditMiniPage"
            />
          </div>

          <!-- Mode 2: Full-Size Editable Artboard Canvas View (Layout 1A: Single Horizontal Line with Separated Delivery Zone) -->
          <div
            v-else
            key="canvas-edit"
            class="flex items-center justify-center shrink-0"
          >
            <!-- ZONE 1: GUEST FLOW (Interactive Web Pages + Trailing Circular "+ Add Page") -->
            <div class="flex flex-col items-start shrink-0">
              <div
                v-if="companionPageEntries.length > 0 || vipPageEntries.length > 0"
                class="h-[34px] mb-[6px] pl-1 flex items-center gap-2 select-none"
              >
                <span
                  class="font-sans text-[11px] font-medium uppercase"
                  :class="isDark ? 'text-white/45' : 'text-black/45'"
                >
                  {{ pick('Guest Pages', 'Halaman Tamu') }}
                </span>
                <span
                  class="font-sans text-[11px] tabular-nums"
                  :class="isDark ? 'text-white/25' : 'text-black/28'"
                >
                  · {{ pick('{n} pages', '{n} halaman', { n: funnelPageEntries.length }) }}
                </span>
              </div>

              <div class="flex items-center justify-center gap-[64px] shrink-0 min-h-[900px]">
                <MobileArtboard
                  v-for="entry in funnelPageEntries"
                  :key="entry.page.id"
                  :page="entry.page"
                  :page-index="entry.index"
                  :is-selected="editorStore.activePageIndex === entry.index"
                  :dragging-page-index="draggingPageIndex"
                  :page-drop-side="pageDropIndicator?.index === entry.index ? pageDropIndicator.side : null"
                  @select-page="editorStore.selectPage(entry.index)"
                  @page-pointer-drag-start="handleCanvasPagePointerDragStart"
                  @page-pointer-drag-move="handleCanvasPagePointerDragMove"
                  @page-pointer-drag-end="handleCanvasPagePointerDragEnd"
                />

                <!-- Weightless Minimal "+ Add Page" Control with 707 Blue Sheen Ambience -->
                <div
                  v-if="!editorStore.isReadOnlyViewer"
                  class="w-[64px] flex flex-col items-center justify-center gap-2 shrink-0 select-none"
                >
                  <button
                    type="button"
                    @click="handleAddNewPageFromCanvas"
                    @mouseenter="onAddPageEnter"
                    @mouseleave="isAddPageHovered = false"
                    class="relative size-[48px] rounded-full border-[0.75px] flex items-center justify-center cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group apple-press"
                    :class="isDark
                      ? 'bg-transparent hover:bg-[#0D72CB]/[0.12] border-white/[0.18] hover:border-[#0D72CB]/55 text-white/75 hover:text-[#4FA3EB] hover:shadow-[0_0_24px_rgba(13,114,203,0.34)] hover:scale-[1.06]'
                      : 'bg-transparent hover:bg-[#0D72CB]/[0.07] border-black/[0.14] hover:border-[#0D72CB]/45 text-neutral-700 hover:text-[#0D72CB] hover:shadow-[0_0_22px_rgba(13,114,203,0.22)] hover:scale-[1.06]'"
                    :title="pick('Add Page {n}', 'Tambah Halaman {n}', { n: funnelPageEntries.length + 1 })"
                    :aria-label="pick('Add Page', 'Tambah Halaman')"
                  >
                    <FocusBlueSheenBorder
                      :active="isAddPageHovered"
                      :radius="999"
                      :stroke-width="2"
                      :delay-ms="0"
                      :trigger-key="addPageSheenTick"
                    />
                    <Plus class="w-[18px] h-[18px] stroke-[1.85] transition-transform duration-300 group-hover:rotate-90" />
                  </button>
                  <span
                    class="font-sans text-[10.5px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors"
                    :class="isAddPageHovered
                      ? (isDark ? 'text-[#4FA3EB]' : 'text-[#0D72CB]')
                      : (isDark ? 'text-white/45' : 'text-neutral-500')"
                  >
                    {{ pick('Add Page', 'Tambah Halaman') }}
                  </span>
                </div>
              </div>
            </div>

            <!-- VIP FLOW ZONE (Shown only when Custom VIP Cover or Custom VIP Form is active) -->
            <template v-if="vipPageEntries.length > 0">
              <div
                class="w-[128px] shrink-0 flex items-center justify-center self-stretch pointer-events-none select-none"
                aria-hidden="true"
              >
                <div
                  class="w-[1px] h-[560px] rounded-full"
                  :class="isDark
                    ? 'bg-gradient-to-b from-transparent via-white/[0.12] to-transparent'
                    : 'bg-gradient-to-b from-transparent via-black/[0.10] to-transparent'"
                />
              </div>

              <div class="flex flex-col items-start shrink-0">
                <div class="h-[34px] mb-[6px] pl-1 flex items-center gap-2 select-none">
                  <span
                    class="inline-flex items-center px-[7px] py-[1.5px] rounded-full font-sans text-[10px] font-medium uppercase"
                    :class="isDark ? 'bg-[#0D72CB]/25 text-[#6BB6F6]' : 'bg-[#0D72CB]/12 text-[#0D72CB]'"
                  >
                    VIP
                  </span>
                  <span
                    class="font-sans text-[11px] font-medium uppercase"
                    :class="isDark ? 'text-white/55' : 'text-black/55'"
                  >
                    {{ pick('VIP Pages', 'Halaman VIP') }}
                  </span>
                  <span
                    class="font-sans text-[11px]"
                    :class="isDark ? 'text-white/25' : 'text-black/28'"
                  >
                    · {{ pick('Private VIP link only', 'Hanya lewat tautan VIP') }}
                  </span>
                </div>

                <div class="flex items-center justify-center gap-[64px] shrink-0 min-h-[900px]">
                  <MobileArtboard
                    v-for="entry in vipPageEntries"
                    :key="entry.page.id"
                    :page="entry.page"
                    :page-index="entry.index"
                    :is-selected="editorStore.activePageIndex === entry.index"
                    :dragging-page-index="null"
                    :page-drop-side="null"
                    @select-page="editorStore.selectPage(entry.index)"
                  />
                </div>
              </div>
            </template>

            <!-- VERTICAL ZONE SEPARATOR (128px breathing space + subtle vertical hairline) -->
            <div
              v-if="companionPageEntries.length > 0"
              class="w-[128px] shrink-0 flex items-center justify-center self-stretch pointer-events-none select-none"
              aria-hidden="true"
            >
              <div
                class="w-px h-[780px] mt-[40px]"
                :class="isDark
                  ? 'bg-gradient-to-b from-transparent via-white/[0.14] to-transparent'
                  : 'bg-gradient-to-b from-transparent via-black/[0.11] to-transparent'"
              />
            </div>

            <!-- ZONE 2: DELIVERY ASSETS (Separated Companion Outputs — Ticket PDF & Guest Email) -->
            <div
              v-if="companionPageEntries.length > 0"
              class="flex flex-col items-start shrink-0"
            >
              <div class="h-[34px] mb-[6px] pl-1 flex items-center gap-2 select-none">
                <span
                  class="font-sans text-[11px] font-medium uppercase"
                  :class="isDark ? 'text-white/45' : 'text-black/45'"
                >
                  {{ pick('Tickets & Emails', 'Tiket & Email') }}
                </span>
                <span
                  class="font-sans text-[11px]"
                  :class="isDark ? 'text-white/25' : 'text-black/28'"
                >
                  · {{ pick('Sent automatically to guests', 'Dikirim otomatis ke tamu') }}
                </span>
              </div>

              <div class="flex items-center justify-center gap-[64px] shrink-0 min-h-[900px]">
                <template
                  v-for="entry in companionPageEntries"
                  :key="entry.page.id"
                >
                  <EmailArtboard
                    v-if="entry.page.kind === 'email'"
                    :page="entry.page"
                    :page-index="entry.index"
                    :is-selected="editorStore.activePageIndex === entry.index"
                    @select-page="editorStore.selectPage(entry.index)"
                  />
                  <TicketArtboard
                    v-else-if="entry.page.kind === 'ticket'"
                    :page="entry.page"
                    :page-index="entry.index"
                    :is-selected="editorStore.activePageIndex === entry.index"
                    @select-page="editorStore.selectPage(entry.index)"
                  />
                  <MobileArtboard
                    v-else
                    :page="entry.page"
                    :page-index="entry.index"
                    :is-selected="editorStore.activePageIndex === entry.index"
                    :dragging-page-index="null"
                    :page-drop-side="null"
                    @select-page="editorStore.selectPage(entry.index)"
                  />
                </template>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Widget Left Sidebar Menu (Figma Node 74:182) -->
    <WidgetLeftSidebar 
      @click.stop
      :is-open="editorStore.isWidgetSidebarOpen"
      @close="editorStore.isWidgetSidebarOpen = false"
    />

    <!-- Level 2 Quick Add Menu (Figma Node 71:50) -->
    <QuickAddLevel2Menu 
      @click.stop
      :is-open="editorStore.isAddMenuOpen"
      @select-widget="handleSelectWidget"
      @select-media="handleSelectMedia"
      @select-new-page="handleSelectNewPage"
      @select-request-widget="handleSelectRequestWidget"
    />

    <!-- Subtle Whisper-Quiet Hint in Pages Overview Mode (No Bottom Dock Clutter) -->
    <Transition name="apple-dock-fade">
      <p
        v-if="editorStore.isPagesOpen && !editorStore.isPreviewMode && !editorStore.isCropStudioOpen"
        class="hidden sm:block fixed left-1/2 -translate-x-1/2 bottom-[22px] z-[60] text-[11px] font-sans tracking-[-0.01em] select-none pointer-events-none whitespace-nowrap"
        :class="isDark ? 'text-white/36' : 'text-black/38'"
      >
        <template v-if="overviewStats.edges.length > 0 && !editorStore.campaignAuditReport.isReady">
          {{ pick('Click any route pill to trace its path · Click a badge for quick fixes', 'Klik jalur untuk melihat alurnya · Klik tanda untuk perbaikan cepat') }}
        </template>
        <template v-else-if="overviewStats.edges.length > 0">
          {{ pick('Click any route pill to trace its path · Double-click a page to edit', 'Klik jalur untuk melihat alurnya · Klik ganda halaman untuk mengedit') }}
        </template>
        <template v-else-if="!editorStore.campaignAuditReport.isReady">
          {{ pick('Click a badge on any page to view quick fixes', 'Klik tanda di halaman untuk melihat perbaikan cepat') }}
        </template>
        <template v-else>
          {{ pick('Double-click any page to edit', 'Klik ganda halaman mana saja untuk mengedit') }}
        </template>
      </p>
    </Transition>

    <!-- Left Bottom Dock: Design | Hub Switcher -->
    <Transition name="apple-dock-fade">
      <EditorLeftDock
        v-if="!editorStore.isPagesOpen && !editorStore.isPreviewMode && !editorStore.isCropStudioOpen"
        @click.stop
      />
    </Transition>

    <!-- Right-Edge Comments Overview Drawer -->
    <CommentsPanel />

    <!-- Center Floating Level 1 Bottom Toolbar (Viewers see Pages & Comment tools only) -->
    <Transition name="apple-dock-fade">
      <FloatingQuickAdd 
        v-if="!editorStore.isPagesOpen && !editorStore.isPreviewMode && !editorStore.isCropStudioOpen"
        @click.stop
        @toggle-layers="toggleLayers"
        @toggle-pages="togglePages"
      />
    </Transition>

    <!-- Floating Pointer Drag Ghost Pill (Renders outside CSS zoom scale for crisp cursor lock) -->
    <Teleport to="body">
      <div
        v-if="pageDragGhost"
        class="fixed top-0 left-0 z-[9999] pointer-events-none h-[30px] px-[12px] rounded-full border-[0.5px] flex items-center gap-[6px] shadow-[0_14px_34px_rgba(0,0,0,0.22)] backdrop-blur-md font-sans text-[11.5px] font-medium whitespace-nowrap select-none"
        :class="isDark
          ? 'bg-white text-[#111111] border-white/80'
          : 'bg-[#111111] text-white border-black'"
        :style="{ transform: `translate3d(${Math.round(pageDragGhost.x + 12)}px, ${Math.round(pageDragGhost.y - 16)}px, 0)` }"
      >
        <GripVertical class="w-[12.5px] h-[12.5px] opacity-65 shrink-0" />
        <span>{{ pick('Page', 'Halaman') }} {{ pageDragGhost.pageNumber }}: {{ pageDragGhost.label }}</span>
      </div>
    </Teleport>

    <!-- Right Bottom Dock Tools (Figma Node 97:3400) - Hidden in Pages Overview Mode & Preview Mode -->
    <Transition name="apple-dock-fade">
      <ViewportControls 
        v-if="!editorStore.isPagesOpen && !editorStore.isPreviewMode && !editorStore.isCropStudioOpen"
        :is-settings-open="showProjectSettingsModal || editorStore.isProjectSettingsOpen || editorStore.isCampaignRulesOpen"
        :is-shortcuts-open="showShortcutsModal"
        @click.stop
        @open-settings="showProjectSettingsModal = true"
        @open-shortcuts="showShortcutsModal = true"
      />
    </Transition>

    <!-- In-Editor Project Info Settings Modal (Unified 3-Tab Settings: Campaign Info | Door & Queue | Delivery) -->
    <ProjectInfoSettingsModal
      :is-open="showProjectSettingsModal || editorStore.isProjectSettingsOpen"
      :can-switch-to-rules="Boolean(editorStore.currentProjectId && !editorStore.isTemplateMode)"
      @close="showProjectSettingsModal = false; editorStore.isProjectSettingsOpen = false"
      @switch-to-rules="(sec) => { showProjectSettingsModal = false; editorStore.openCampaignRules(sec || 'door'); }"
    />

    <!-- Shared Campaign Settings: Rules, Door Check-In & Notifications Modal -->
    <CampaignRulesModal
      v-if="editorStore.currentProjectId && !editorStore.isTemplateMode"
      :is-open="editorStore.isCampaignRulesOpen"
      :page-id="editorStore.currentProjectId"
      :campaign-title="editorStore.projectTitle"
      :pages="editorStore.pages"
      :campaign-goal="editorStore.campaignGoal"
      :initial-section="editorStore.campaignRulesSection"
      :can-switch-to-info="true"
      :dark="isDark"
      @close="editorStore.isCampaignRulesOpen = false"
      @switch-to-info="editorStore.isCampaignRulesOpen = false; editorStore.isProjectSettingsOpen = true"
      @open-invited-list="openInvitedListInHub"
      @toast="(msg) => editorStore.showToast(msg)"
    />

    <!-- Keyboard Shortcuts Guide Modal -->
    <KeyboardShortcutsModal
      :is-open="showShortcutsModal"
      @close="showShortcutsModal = false"
    />

    <!-- Media Gallery Side Drawer (Figma Node 171:5023) -->
    <MediaGallerySidebar 
      @click.stop
      :is-open="editorStore.isMediaGalleryOpen"
      @close="editorStore.isMediaGalleryOpen = false"
    />

    <!-- Media & Banners Setup Sidebar Drawer (Figma Node 113:3887) -->
    <MediaBannerSidebar 
      @click.stop
      :is-open="editorStore.isMediaSidebarOpen"
      @close="editorStore.isMediaSidebarOpen = false"
    />

    <!-- Text Setup Sidebar Drawer (Figma Node 181:5929) -->
    <TextSetupSidebar 
      @click.stop
      :is-open="editorStore.isTextSidebarOpen"
      @close="editorStore.isTextSidebarOpen = false"
    />

    <!-- Button Setup Sidebar Drawer (Figma Node 244:11560) -->
    <ButtonSetupSidebar 
      @click.stop
      :is-open="editorStore.isButtonSidebarOpen"
      @close="editorStore.isButtonSidebarOpen = false"
    />

    <!-- Choice Setup Sidebar Drawer (Figma Node 276:4224) -->
    <ChoiceSetupSidebar 
      @click.stop
      :is-open="editorStore.isChoiceSidebarOpen"
      @close="editorStore.isChoiceSidebarOpen = false"
    />

    <!-- Registration Form Setup Sidebar Drawer -->
    <FormSetupSidebar 
      @click.stop
      :is-open="editorStore.isFormSidebarOpen"
      @close="editorStore.isFormSidebarOpen = false"
    />

    <!-- Document Upload Setup Sidebar Drawer -->
    <DocumentSetupSidebar 
      @click.stop
      :is-open="editorStore.isDocumentSidebarOpen"
      @close="editorStore.isDocumentSidebarOpen = false"
    />

    <!-- Guest Verification Setup Sidebar Drawer -->
    <AccessVerificationSetupSidebar
      @click.stop
      :is-open="editorStore.isVerificationSidebarOpen"
      @close="editorStore.isVerificationSidebarOpen = false"
    />

    <!-- Menu Catalog Setup Sidebar Drawer -->
    <MenuCatalogSetupSidebar
      @click.stop
      :is-open="editorStore.isMenuCatalogSidebarOpen"
      @close="editorStore.isMenuCatalogSidebarOpen = false"
    />

    <!-- Custom Engraving Order Setup Sidebar Drawer -->
    <EngravingSetupSidebar
      @click.stop
      :is-open="editorStore.isEngravingSidebarOpen"
      @close="editorStore.isEngravingSidebarOpen = false"
    />

    <!-- Time Slot Picker Setup Sidebar Drawer -->
    <TimeSlotSetupSidebar
      @click.stop
      :is-open="editorStore.isTimeSlotSidebarOpen"
      @close="editorStore.isTimeSlotSidebarOpen = false"
    />

    <!-- Rules Briefing Slides Setup Sidebar Drawer -->
    <RulesBriefingSetupSidebar
      @click.stop
      :is-open="editorStore.isRulesBriefingSidebarOpen"
      @close="editorStore.isRulesBriefingSidebarOpen = false"
    />

    <!-- Pop Up Modal Setup Sidebar Drawer (Figma Node 276:4722) -->
    <ModalSetupSidebar 
      @click.stop
      :is-open="editorStore.isModalSidebarOpen"
      @close="editorStore.isModalSidebarOpen = false"
    />

    <!-- Guest E-Pass Setup Sidebar Drawer (Figma Node 222:4188) -->
    <EPassSetupSidebar 
      @click.stop
      :is-open="editorStore.isEPassSidebarOpen"
      @close="editorStore.isEPassSidebarOpen = false"
    />

    <!-- Ticket data block setup (Ticket page) -->
    <TicketSetupSidebar 
      @click.stop
      :is-open="editorStore.isTicketSidebarOpen"
      @close="editorStore.isTicketSidebarOpen = false"
    />

    <!-- Structured Email Design setup (Guest Email page) -->
    <EmailSetupSidebar
      @click.stop
      :is-open="editorStore.isEmailSidebarOpen"
      @close="editorStore.isEmailSidebarOpen = false"
    />

    <!-- Global Apple-Glass Floating Toast Notification -->
    <Transition name="apple-dock-fade">
      <div 
        v-if="editorStore.activeToastMessage" 
        class="fixed top-[64px] left-1/2 -translate-x-1/2 z-[80] select-none pointer-events-none"
      >
        <div
          class="editor-glass-popover px-4 py-2.5 rounded-full text-[12px] font-sans font-medium flex items-center gap-2.5 tracking-[-0.01em] animate-apple-pop"
          :class="isDark ? 'is-dark' : ''"
        >
          <AlertCircle class="w-4 h-4 text-moss-500 shrink-0" />
          <span>{{ editorStore.activeToastMessage }}</span>
        </div>
      </div>
    </Transition>

    <!-- Layer Button Sidebar Menu (Figma Node 184:6137) -->
    <LayersSidebar 
      @click.stop
      :is-open="editorStore.isLayersOpen"
      @close="editorStore.isLayersOpen = false"
    />
  </main>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { Plus, AlertCircle, GripVertical } from 'lucide-vue-next';
import MobileArtboard from './MobileArtboard.vue';
import EmailArtboard from './EmailArtboard.vue';
import TicketArtboard from './TicketArtboard.vue';
import PagesFlowOverview from './PagesFlowOverview.vue';
import FocusBlueSheenBorder from '../common/FocusBlueSheenBorder.vue';
import { buildPageFlowLayout } from '../../utils/pageFlowGraph.ts';
import EditorLeftDock from './EditorLeftDock.vue';
import FloatingQuickAdd from './FloatingQuickAdd.vue';
import QuickAddLevel2Menu from './QuickAddLevel2Menu.vue';
import ViewportControls from './ViewportControls.vue';
import MediaBannerSidebar from './MediaBannerSidebar.vue';
import WidgetLeftSidebar from './WidgetLeftSidebar.vue';
import MediaGallerySidebar from './MediaGallerySidebar.vue';
import TextSetupSidebar from './TextSetupSidebar.vue';
import ButtonSetupSidebar from './ButtonSetupSidebar.vue';
import ChoiceSetupSidebar from './ChoiceSetupSidebar.vue';
import FormSetupSidebar from './FormSetupSidebar.vue';
import DocumentSetupSidebar from './DocumentSetupSidebar.vue';
import AccessVerificationSetupSidebar from './AccessVerificationSetupSidebar.vue';
import MenuCatalogSetupSidebar from './MenuCatalogSetupSidebar.vue';
import EngravingSetupSidebar from './EngravingSetupSidebar.vue';
import TimeSlotSetupSidebar from './TimeSlotSetupSidebar.vue';
import RulesBriefingSetupSidebar from './RulesBriefingSetupSidebar.vue';
import ModalSetupSidebar from './ModalSetupSidebar.vue';
import EPassSetupSidebar from './EPassSetupSidebar.vue';
import TicketSetupSidebar from './TicketSetupSidebar.vue';
import EmailSetupSidebar from './EmailSetupSidebar.vue';
import LayersSidebar from './LayersSidebar.vue';
import CommentsPanel from './CommentsPanel.vue';
import { useRouter } from 'vue-router';
import ProjectInfoSettingsModal from './Modals/ProjectInfoSettingsModal.vue';
import CampaignRulesModal from '../hub/CampaignRulesModal.vue';
import KeyboardShortcutsModal from './Modals/KeyboardShortcutsModal.vue';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const router = useRouter();
const editorStore = useEditorStore();
const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);
const canvasRef = ref<HTMLElement | null>(null);
const showProjectSettingsModal = ref(false);
const showShortcutsModal = ref(false);

function openInvitedListInHub() {
  const pid = editorStore.currentProjectId;
  editorStore.isCampaignRulesOpen = false;
  if (!pid) return;
  router.push({ path: '/hub', query: { project: pid, tab: 'guests', filter: 'invited' } });
}
const isAddPageHovered = ref(false);
const addPageSheenTick = ref(0);

const funnelPageEntries = computed(() =>
  editorStore.pages
    .map((page, index) => ({ page, index }))
    .filter(({ page }) => page.kind !== 'ticket' && page.kind !== 'email' && page.audience !== 'vip')
);

const vipPageEntries = computed(() =>
  editorStore.pages
    .map((page, index) => ({ page, index }))
    .filter(({ page }) => page.kind !== 'ticket' && page.kind !== 'email' && page.audience === 'vip')
);

const companionPageEntries = computed(() =>
  editorStore.pages
    .map((page, index) => ({ page, index }))
    .filter(({ page }) => page.kind === 'ticket' || page.kind === 'email')
);

function onAddPageEnter() {
  isAddPageHovered.value = true;
  addPageSheenTick.value += 1;
}

// Overview / Canvas Mode Zoom Transition State
const isModeTransitioning = ref(false);
let modeTransitionTimer: ReturnType<typeof setTimeout> | null = null;

const overviewStats = computed(() => buildPageFlowLayout(editorStore.pages));

function centerOverviewOnSelectedPage(zoom = editorStore.zoomLevel) {
  if (!editorStore.isPagesOpen) return;
  const flow = overviewStats.value;
  if (!flow.nodes.length) {
    editorStore.panX = 0;
    editorStore.panY = 0;
    return;
  }
  const activePage = editorStore.pages[editorStore.activePageIndex];
  const node =
    (activePage && flow.nodes.find(n => n.pageId === activePage.id)) ||
    flow.nodes[0];
  if (!node) return;
  const scale = zoom / 100;
  const nodeCenterX = node.x + node.width / 2;
  const nodeCenterY = node.y + node.height / 2;
  editorStore.panX = Math.round(((flow.width / 2) - nodeCenterX) * scale * 100) / 100;
  editorStore.panY = Math.round(((flow.height / 2) - nodeCenterY) * scale * 100) / 100;
}

function fitOverviewToViewport() {
  if (!editorStore.isPagesOpen) return;
  const rect = canvasRef.value?.getBoundingClientRect();
  if (!rect || rect.width === 0 || rect.height === 0) {
    editorStore.zoomLevel = 88;
    centerOverviewOnSelectedPage(88);
    return;
  }
  const flow = overviewStats.value;
  const availW = Math.max(360, rect.width - 96);
  const availH = Math.max(320, rect.height - 150);
  const scaleW = (availW / Math.max(flow.width, 320)) * 100;
  const scaleH = (availH / Math.max(flow.height, 320)) * 100;
  const fitted = Math.round(Math.min(100, Math.max(48, Math.min(scaleW, scaleH))));
  editorStore.zoomLevel = fitted;
  centerOverviewOnSelectedPage(fitted);
}

watch(() => editorStore.isPagesOpen, (open) => {
  isModeTransitioning.value = true;
  if (modeTransitionTimer) clearTimeout(modeTransitionTimer);
  if (open) {
    fitOverviewToViewport();
  }
  modeTransitionTimer = setTimeout(() => {
    isModeTransitioning.value = false;
  }, 260);
});

// Adobe Artwork Canvas Pan / Zoom State
const isSpacePressed = ref(false);
const isPanning = ref(false);
const isTouchPanning = ref(false);
const isWheelActive = ref(false);
let wheelEndTimer: ReturnType<typeof setTimeout> | null = null;

let startClientX = 0;
let startClientY = 0;
let initialPanX = 0;
let initialPanY = 0;

// iPad Touch Gesture State (1-finger Pan, 2-finger Pinch Zoom, Horizontal Swipe Slides)
let touchStartX = 0;
let touchStartY = 0;
let lastTouchX = 0;
let lastTouchY = 0;
let touchStartTime = 0;
let isPinching = false;
let initialPinchDistance = 0;
let initialPinchZoom = 100;
let initialPinchMidX = 0;
let initialPinchMidY = 0;
let lastTapTime = 0;
let isTouchOriginArtboard = false;

function isInputElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return tagName === 'input' || tagName === 'textarea' || target.isContentEditable;
}

function zoomCanvasByStep(delta: number) {
  const prevZoom = editorStore.zoomLevel || 100;
  const minZoom = editorStore.isPagesOpen ? 25 : 30;
  const maxZoom = editorStore.isPagesOpen ? 180 : 250;
  const nextZoom = Math.min(maxZoom, Math.max(minZoom, Math.round(prevZoom + delta)));
  if (nextZoom === prevZoom) return;
  const scaleRatio = nextZoom / prevZoom;
  editorStore.isFitMode = false;
  editorStore.zoomLevel = nextZoom;
  editorStore.panX = Math.round(editorStore.panX * scaleRatio * 100) / 100;
  editorStore.panY = Math.round(editorStore.panY * scaleRatio * 100) / 100;
}

function handleKeyDown(e: KeyboardEvent) {
  const isCmdOrCtrlEarly = e.metaKey || e.ctrlKey;

  // Canvas Zoom Shortcuts (Cmd/Ctrl + , Cmd/Ctrl - , Cmd/Ctrl 0 , Cmd/Ctrl 1)
  // Always intercept before browser page-zoom so Chrome never scales the studio UI.
  if (isCmdOrCtrlEarly && !e.altKey) {
    if (e.key === '+' || e.key === '=' || e.code === 'Equal' || e.code === 'NumpadAdd') {
      e.preventDefault();
      zoomCanvasByStep(10);
      return;
    }
    if (e.key === '-' || e.key === '_' || e.code === 'Minus' || e.code === 'NumpadSubtract') {
      e.preventDefault();
      zoomCanvasByStep(-10);
      return;
    }
    if (e.key === '0' || e.code === 'Digit0' || e.code === 'Numpad0') {
      e.preventDefault();
      if (editorStore.isPagesOpen) {
        fitOverviewToViewport();
      } else {
        editorStore.isFitMode = true;
        editorStore.zoomLevel = editorStore.fitZoomLevel;
        editorStore.panX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex, editorStore.fitZoomLevel);
        editorStore.panY = editorStore.getPageCenterOffsetY(editorStore.activePageIndex, editorStore.fitZoomLevel);
      }
      return;
    }
    if (e.key === '1' || e.code === 'Digit1' || e.code === 'Numpad1') {
      e.preventDefault();
      editorStore.isFitMode = false;
      editorStore.zoomLevel = 100;
      if (editorStore.isPagesOpen) {
        centerOverviewOnSelectedPage(100);
      } else {
        editorStore.panX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex, 100);
        editorStore.panY = editorStore.getPageCenterOffsetY(editorStore.activePageIndex, 100);
      }
      return;
    }
  }

  if (e.key === 'Escape' || e.code === 'Escape') {
    if (showShortcutsModal.value) {
      showShortcutsModal.value = false;
      return;
    }
    if (editorStore.draftCommentAnchor) {
      editorStore.cancelDraftComment();
      return;
    }
    if (editorStore.activeCommentThreadId) {
      editorStore.openCommentThread(null);
      return;
    }
    if (editorStore.isCommentMode) {
      editorStore.toggleCommentMode(false);
      return;
    }
    if (editorStore.isCommentsPanelOpen) {
      editorStore.toggleCommentsPanel(false);
      return;
    }
    if (editorStore.pinnedAuditPageId) {
      editorStore.pinnedAuditPageId = null;
      return;
    }
    if (editorStore.isPagesOpen) {
      editorStore.closePages();
      return;
    }
    editorStore.closeAllSidebars();
    editorStore.selectWidget(null);
    editorStore.exitCanvasSpotlight();
    return;
  }

  // Never intercept shortcuts while typing in an input / textarea
  if (isInputElement(e.target)) return;

  const isCmdOrCtrl = e.metaKey || e.ctrlKey;
  const key = e.key.toLowerCase();

  // 0. Toggle Shortcuts Guide (? or Cmd+/)
  if ((isCmdOrCtrl && key === '/') || (!isCmdOrCtrl && e.key === '?')) {
    e.preventDefault();
    showShortcutsModal.value = !showShortcutsModal.value;
    return;
  }

  if (e.code === 'Space') {
    if (!isSpacePressed.value) {
      isSpacePressed.value = true;
    }
    e.preventDefault();
    return;
  }

  // 0b. Figma-Style Comment Shortcuts (C = Comment Mode, Shift+C = Toggle Pins) — Available to Editors & Viewers
  if (!isCmdOrCtrl && !e.altKey && key === 'c' && !editorStore.isTemplateMode && !editorStore.isPreviewMode) {
    e.preventDefault();
    if (e.shiftKey) {
      editorStore.showCommentPins = !editorStore.showCommentPins;
      editorStore.showToast(editorStore.showCommentPins ? pick('Comments shown.', 'Komentar ditampilkan.') : pick('Comments hidden.', 'Komentar disembunyikan.'));
    } else {
      editorStore.toggleCommentMode();
    }
    return;
  }

  // View-only collaborators can pan/zoom/inspect shortcuts & comment, never mutate blocks or history
  if (editorStore.isReadOnlyViewer) return;

  // 1. History (Undo: Cmd+Z, Redo: Cmd+Shift+Z or Cmd+Y)
  if (isCmdOrCtrl && key === 'z') {
    e.preventDefault();
    if (e.shiftKey) {
      editorStore.redo();
    } else {
      editorStore.undo();
    }
    return;
  }
  if (isCmdOrCtrl && key === 'y') {
    e.preventDefault();
    editorStore.redo();
    return;
  }

  // 2. Duplicate selected widget (Cmd+D)
  if (isCmdOrCtrl && key === 'd') {
    if (editorStore.selectedWidgetId) {
      e.preventDefault();
      editorStore.duplicateWidget(editorStore.selectedWidgetId);
    }
    return;
  }

  // 3. Cut (Cmd+X)
  if (isCmdOrCtrl && key === 'x') {
    if (editorStore.selectedWidgetId) {
      e.preventDefault();
      editorStore.cutWidget(editorStore.selectedWidgetId);
    }
    return;
  }

  // 4. Copy (Cmd+C)
  if (isCmdOrCtrl && key === 'c') {
    if (editorStore.selectedWidgetId) {
      e.preventDefault();
      editorStore.copyWidget(editorStore.selectedWidgetId);
    }
    return;
  }

  // 5. Paste (Cmd+V)
  if (isCmdOrCtrl && key === 'v') {
    if (editorStore.widgetClipboard) {
      e.preventDefault();
      editorStore.pasteWidget();
    }
    return;
  }

  // 6. Delete / Backspace (Delete widget if selected; else delete page if pages > 1 and not ticket)
  if (e.key === 'Backspace' || e.key === 'Delete') {
    if (editorStore.selectedWidgetId) {
      e.preventDefault();
      editorStore.removeWidget(editorStore.selectedWidgetId);
    } else if (editorStore.pages.length > 1 && editorStore.activePageIndex >= 0) {
      const pIdx = editorStore.activePageIndex;
      if (editorStore.pages[pIdx]?.kind !== 'ticket' && editorStore.pages[pIdx]?.kind !== 'email') {
        e.preventDefault();
        editorStore.removePage(pIdx);
        editorStore.showToast(pick('Page {n} deleted.', 'Halaman {n} dihapus.', { n: pIdx + 1 }));
      }
    }
    return;
  }

  // 7. Reorder Stack (Alt+ArrowUp / Alt+ArrowDown)
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    if (editorStore.selectedWidgetId) {
      e.preventDefault();
      const currentWidgets = editorStore.currentPage.widget_tree;
      const curIdx = currentWidgets.findIndex(w => w.id === editorStore.selectedWidgetId);
      if (curIdx !== -1) {
        const targetIdx = e.key === 'ArrowUp' ? curIdx - 1 : curIdx + 1;
        editorStore.moveWidget(curIdx, targetIdx);
      }
    }
    return;
  }
}

function handleKeyUp(e: KeyboardEvent) {
  if (e.code === 'Space') {
    isSpacePressed.value = false;
  }
}

function handleCanvasMouseDown(e: MouseEvent) {
  // Freeform move requires holding Space (Hand tool), middle click,
  // or dragging empty canvas background inside Pages Overview mode
  const isMiddleClick = e.button === 1;
  const target = e.target as HTMLElement | null;
  const isOverviewBgDrag =
    editorStore.isPagesOpen &&
    e.button === 0 &&
    Boolean(target) &&
    !target!.closest('button, input, textarea, [data-flow-page-id], [data-name="Template Container"], .editor-liquid-dock, .editor-glass-popover');

  if (isSpacePressed.value || isMiddleClick || isOverviewBgDrag) {
    isPanning.value = true;
    startClientX = e.clientX;
    startClientY = e.clientY;
    initialPanX = editorStore.panX;
    initialPanY = editorStore.panY;

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    e.preventDefault();
  }
}

function handleWindowMouseMove(e: MouseEvent) {
  if (!isPanning.value) return;
  const deltaX = e.clientX - startClientX;
  const deltaY = e.clientY - startClientY;
  editorStore.panX = initialPanX + deltaX;
  editorStore.panY = initialPanY + deltaY;
}

function handleWindowMouseUp() {
  if (isPanning.value) {
    isPanning.value = false;
    window.removeEventListener('mousemove', handleWindowMouseMove);
    window.removeEventListener('mouseup', handleWindowMouseUp);
  }
}

function handleWheel(e: WheelEvent) {
  const isZoom = e.ctrlKey || e.metaKey;
  const target = e.target as HTMLElement | null;

  // 1. Isolate scroll if cursor is inside floating sidebars, modals, bottom sheets, or open text editors
  if (target && target.closest('aside, [role="dialog"], input, textarea:focus, select, .apple-bottom-sheet-card')) {
    return;
  }

  // 2. Isolate scroll if cursor is inside active editable page artboard on canvas and not zooming
  if (!isZoom && !editorStore.isPagesOpen && target && target.closest('[data-artboard-frame], .artboard-scroll-container')) {
    return;
  }

  if (isZoom) {
    // 1. Pinch to zoom on trackpad or Cmd/Ctrl + Wheel everywhere on artwork & canvas
    e.preventDefault();
    isWheelActive.value = true;
    if (wheelEndTimer) clearTimeout(wheelEndTimer);
    wheelEndTimer = setTimeout(() => {
      isWheelActive.value = false;
    }, 90);

    const clampedDelta = Math.min(Math.max(e.deltaY, -50), 50);
    const factor = Math.exp(-clampedDelta * 0.006);
    const oldZoom = editorStore.zoomLevel;
    const targetZoom = Math.min(Math.max(oldZoom * factor, 15), 350);

    // Focal point zoom: maintain point under cursor stationary
    if (canvasRef.value) {
      const rect = canvasRef.value.getBoundingClientRect();
      const cursorX = e.clientX - (rect.left + rect.width / 2);
      const cursorY = e.clientY - (rect.top + rect.height / 2);
      const scaleRatio = targetZoom / oldZoom;
      editorStore.panX = cursorX - (cursorX - editorStore.panX) * scaleRatio;
      editorStore.panY = cursorY - (cursorY - editorStore.panY) * scaleRatio;
    }

    editorStore.isFitMode = false;
    editorStore.zoomLevel = Math.round(targetZoom * 100) / 100;
  }
  // Freeform canvas movement via trackpad swipe / mouse scroll is disabled (must hold Space)
}

function handleCanvasDoubleClick(e: MouseEvent) {
  if (isInputElement(e.target)) return;
  const target = e.target as HTMLElement | null;
  if (
    target &&
    !target.closest('aside, header, button, [role="dialog"], .editor-liquid-dock, .apple-card-hover, [data-name="Template Container"]')
  ) {
    editorStore.focusPage(editorStore.activePageIndex);
  }
}

// ==============================================================
// iPad & Touch Operations: 1-Finger Pan, 2-Finger Pinch Zoom, Slide/Swipe
// ==============================================================
function handleCanvasTouchStart(e: TouchEvent) {
  // Ignore touches inside modals, floating sidebars, or active input fields
  const target = e.target as HTMLElement | null;
  if (target && (target.closest('aside, [role="dialog"], input, textarea:focus, select, button, .apple-dock-shelf') || isInputElement(target))) {
    return;
  }

  if (e.touches.length === 1) {
    const t = e.touches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
    lastTouchX = t.clientX;
    lastTouchY = t.clientY;
    touchStartTime = Date.now();
    initialPanX = editorStore.panX;
    initialPanY = editorStore.panY;

    // Check if the touch originated inside an artboard frame or scrollable content
    isTouchOriginArtboard = Boolean(target && target.closest('[data-artboard-frame], .artboard-scroll-container'));

    // Check double-tap on canvas background (to zoom-fit & center active page)
    const now = Date.now();
    if (now - lastTapTime < 320 && !isTouchOriginArtboard) {
      editorStore.focusPage(editorStore.activePageIndex);
      lastTapTime = 0;
      return;
    }
    lastTapTime = now;

    // Only initiate canvas panning if touch is outside the phone content or in pages overview
    if (!isTouchOriginArtboard || editorStore.isPagesOpen) {
      isTouchPanning.value = true;
    }
  } else if (e.touches.length >= 2) {
    // 2-Finger Pinch-to-Zoom & Pan (Universal across the entire viewport)
    isTouchPanning.value = false;
    isPinching = true;
    const t1 = e.touches[0];
    const t2 = e.touches[1];
    initialPinchDistance = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
    initialPinchZoom = editorStore.zoomLevel;
    initialPinchMidX = (t1.clientX + t2.clientX) / 2;
    initialPinchMidY = (t1.clientY + t2.clientY) / 2;
    initialPanX = editorStore.panX;
    initialPanY = editorStore.panY;
  }
}

function handleCanvasTouchMove(e: TouchEvent) {
  if (isPinching && e.touches.length >= 2) {
    e.preventDefault();
    const t1 = e.touches[0];
    const t2 = e.touches[1];
    const curDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
    const curMidX = (t1.clientX + t2.clientX) / 2;
    const curMidY = (t1.clientY + t2.clientY) / 2;

    if (initialPinchDistance > 10) {
      const scale = curDist / initialPinchDistance;
      const targetZoom = Math.min(Math.max(initialPinchZoom * scale, 20), 320);

      if (canvasRef.value) {
        const rect = canvasRef.value.getBoundingClientRect();
        const cursorX = initialPinchMidX - (rect.left + rect.width / 2);
        const cursorY = initialPinchMidY - (rect.top + rect.height / 2);
        const scaleRatio = targetZoom / initialPinchZoom;
        editorStore.panX = cursorX - (cursorX - initialPanX) * scaleRatio + (curMidX - initialPinchMidX);
        editorStore.panY = cursorY - (cursorY - initialPanY) * scaleRatio + (curMidY - initialPinchMidY);
      }
      editorStore.isFitMode = false;
      editorStore.zoomLevel = Math.round(targetZoom * 10) / 10;
    }
  } else if (isTouchPanning.value && e.touches.length === 1) {
    const t = e.touches[0];
    lastTouchX = t.clientX;
    lastTouchY = t.clientY;
    const deltaX = t.clientX - touchStartX;
    const deltaY = t.clientY - touchStartY;

    // Freeform 1-finger canvas pan
    editorStore.panX = initialPanX + deltaX;
    editorStore.panY = initialPanY + deltaY;
    e.preventDefault();
  }
}

function handleCanvasTouchEnd(e: TouchEvent) {
  if (isPinching && e.touches.length < 2) {
    isPinching = false;
  }
  if (isTouchPanning.value && e.touches.length === 0) {
    isTouchPanning.value = false;
    const duration = Date.now() - touchStartTime;
    const deltaX = lastTouchX - touchStartX;
    const deltaY = lastTouchY - touchStartY;

    // Fluid Horizontal Swipe to Slide Between Pages (iPad gesture)
    if (duration < 360 && Math.abs(deltaX) > 65 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      if (deltaX < -65) {
        // Swipe Left -> Navigate to Next Page
        if (editorStore.activePageIndex < editorStore.pages.length - 1) {
          editorStore.selectPage(editorStore.activePageIndex + 1);
          const pageTitle = editorStore.currentPage?.page_name || editorStore.inferPageName(editorStore.currentPage, editorStore.activePageIndex) || `Page ${editorStore.activePageIndex + 1}`;
          editorStore.showToast(`Page ${editorStore.activePageIndex + 1}: ${pageTitle}`);
          return;
        }
      } else if (deltaX > 65) {
        // Swipe Right -> Navigate to Previous Page
        if (editorStore.activePageIndex > 0) {
          editorStore.selectPage(editorStore.activePageIndex - 1);
          const pageTitle = editorStore.currentPage?.page_name || editorStore.inferPageName(editorStore.currentPage, editorStore.activePageIndex) || `Page ${editorStore.activePageIndex + 1}`;
          editorStore.showToast(`Page ${editorStore.activePageIndex + 1}: ${pageTitle}`);
          return;
        }
      }
    }

    // Re-center smoothly if user panned slightly
    if (!editorStore.isPagesOpen) {
      const expectedPanX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex);
      const expectedPanY = editorStore.getPageCenterOffsetY(editorStore.activePageIndex);
      if (Math.abs(editorStore.panX - expectedPanX) < 50 && Math.abs(editorStore.panY - expectedPanY) < 50) {
        editorStore.panX = expectedPanX;
        editorStore.panY = expectedPanY;
      }
    }
  }
}

const draggingPageIndex = ref<number | null>(null);
const pageDropIndicator = ref<{ index: number; side: 'left' | 'right' } | null>(null);
const pageDragGhost = ref<{ pageNumber: number; label: string; x: number; y: number } | null>(null);
let autoPanTimer: ReturnType<typeof setInterval> | null = null;
let lastDragPointerX = 0;

function stopAutoPanTimer() {
  if (autoPanTimer) {
    clearInterval(autoPanTimer);
    autoPanTimer = null;
  }
}

function computePageDropIndicatorForX(clientX: number): { index: number; side: 'left' | 'right' } | null {
  const from = draggingPageIndex.value;
  if (from === null) return null;
  const container = canvasRef.value;
  if (!container) return null;
  const nodes = (Array.from(container.querySelectorAll('[data-canvas-funnel-index]')) as HTMLElement[])
    .map(el => ({
      index: Number(el.dataset.canvasFunnelIndex),
      rect: el.getBoundingClientRect()
    }))
    .filter(item => Number.isFinite(item.index))
    .sort((a, b) => a.index - b.index);
  if (nodes.length < 2) return null;

  let rawTarget: { index: number; side: 'left' | 'right' } = {
    index: nodes[nodes.length - 1].index,
    side: 'right'
  };
  for (const item of nodes) {
    const center = item.rect.left + item.rect.width / 2;
    if (clientX < center) {
      rawTarget = { index: item.index, side: 'left' };
      break;
    }
  }

  let to = rawTarget.side === 'right' ? rawTarget.index + 1 : rawTarget.index;
  if (from < to) to -= 1;
  if (to === from) return null;
  return rawTarget;
}

function handleCanvasPagePointerDragStart(payload: { index: number; pageNumber: number; label: string; clientX: number; clientY: number }) {
  draggingPageIndex.value = payload.index;
  pageDragGhost.value = {
    pageNumber: payload.pageNumber,
    label: payload.label,
    x: payload.clientX,
    y: payload.clientY
  };
  lastDragPointerX = payload.clientX;
  pageDropIndicator.value = computePageDropIndicatorForX(payload.clientX);
  stopAutoPanTimer();
  autoPanTimer = setInterval(() => {
    if (draggingPageIndex.value === null || !canvasRef.value) return;
    const vr = canvasRef.value.getBoundingClientRect();
    const edge = 76;
    if (lastDragPointerX < vr.left + edge) {
      editorStore.panX += 18;
      pageDropIndicator.value = computePageDropIndicatorForX(lastDragPointerX);
    } else if (lastDragPointerX > vr.right - edge) {
      editorStore.panX -= 18;
      pageDropIndicator.value = computePageDropIndicatorForX(lastDragPointerX);
    }
  }, 16);
}

function handleCanvasPagePointerDragMove(payload: { clientX: number; clientY: number }) {
  if (draggingPageIndex.value === null) return;
  lastDragPointerX = payload.clientX;
  if (pageDragGhost.value) {
    pageDragGhost.value = {
      ...pageDragGhost.value,
      x: payload.clientX,
      y: payload.clientY
    };
  }
  pageDropIndicator.value = computePageDropIndicatorForX(payload.clientX);
}

function handleCanvasPagePointerDragEnd() {
  stopAutoPanTimer();
  if (draggingPageIndex.value !== null && pageDropIndicator.value) {
    const from = draggingPageIndex.value;
    let to = pageDropIndicator.value.side === 'right'
      ? pageDropIndicator.value.index + 1
      : pageDropIndicator.value.index;
    if (from < to) to -= 1;
    if (from !== to) {
      editorStore.movePage(from, to);
    }
  }
  draggingPageIndex.value = null;
  pageDropIndicator.value = null;
  pageDragGhost.value = null;
}

function handleSelectMiniPage(index: number) {
  editorStore.selectPage(index);
}

function handleOpenEditMiniPage(index: number) {
  editorStore.focusPage(index);
}

function handleSelectWidget() {
  editorStore.openWidgetSidebar();
}

function handleSelectMedia() {
  editorStore.openMediaGallery('addNewMedia');
}

function handleSelectNewPage() {
  editorStore.addPage();
  editorStore.closeAddMenu();
}

function handleDeskDrop(e: DragEvent) {
  let dragData = editorStore.draggedWidget;
  if (!dragData && e.dataTransfer) {
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (raw) dragData = JSON.parse(raw);
    } catch {
      // ignore non-json drag payloads
    }
  }
  if (dragData?.customProps?.isEmailCompanion) {
    e.preventDefault();
    editorStore.draggedWidget = null;
    editorStore.isDraggingOverCanvas = false;
    editorStore.addEmailPage();
    return;
  }
  if (dragData?.customProps?.isTicketCompanion) {
    e.preventDefault();
    editorStore.draggedWidget = null;
    editorStore.isDraggingOverCanvas = false;
    editorStore.addTicketPage();
  }
}

function handleAddNewPageFromCanvas() {
  editorStore.addPage();
  editorStore.showToast(`Page ${editorStore.activePageIndex + 1} created.`);
}

function handleSelectRequestWidget() {
  editorStore.isRequestWidgetModalOpen = true;
  editorStore.closeAddMenu();
}

function handleCanvasClick() {
  editorStore.selectWidget(null);
  editorStore.closeAllSidebars();
  editorStore.exitCanvasSpotlight();
}

function toggleLayers() {
  editorStore.toggleLayers();
}

function togglePages() {
  editorStore.togglePages();
}

watch(
  () => [
    editorStore.activePageIndex,
    editorStore.pages.length,
    editorStore.zoomLevel,
    overviewStats.value.width,
    overviewStats.value.height
  ],
  () => {
    if (isPanning.value || isWheelActive.value) return;
    if (editorStore.isPagesOpen) {
      centerOverviewOnSelectedPage(editorStore.zoomLevel);
    } else {
      editorStore.panX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex);
      editorStore.panY = editorStore.getPageCenterOffsetY(editorStore.activePageIndex);
    }
  }
);

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  if (canvasRef.value) {
    canvasRef.value.addEventListener('wheel', handleWheel, { passive: false });

    // Intelligently fit iPhone 16/17 Pro canvas artboard to user's desktop display
    const rect = canvasRef.value.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      editorStore.updateFitZoom(rect.width, rect.height);
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          editorStore.updateFitZoom(width, height);
        }
      });
      resizeObserver.observe(canvasRef.value);
    }
  }
  // Guarantee active selected page is centered in viewport
  editorStore.panX = editorStore.getPageCenterOffsetX(editorStore.activePageIndex);
  editorStore.panY = editorStore.getPageCenterOffsetY(editorStore.activePageIndex);
});

onUnmounted(() => {
  stopAutoPanTimer();
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('keyup', handleKeyUp);
  window.removeEventListener('mousemove', handleWindowMouseMove);
  window.removeEventListener('mouseup', handleWindowMouseUp);
  if (wheelEndTimer) clearTimeout(wheelEndTimer);
  if (modeTransitionTimer) clearTimeout(modeTransitionTimer);
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  if (canvasRef.value) {
    canvasRef.value.removeEventListener('wheel', handleWheel);
  }
});
</script>
