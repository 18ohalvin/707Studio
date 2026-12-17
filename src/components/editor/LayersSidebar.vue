<template>
  <!-- Adobe Illustrator × Apple Creator Studio Liquid Glass Pages & Layers Tree -->
  <aside
    v-if="isOpen"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-left max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    :class="isDark ? 'is-dark' : ''"
    data-node-id="184:6137"
    data-name="Layering Modal"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div
      class="sm:hidden w-10 h-1 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center"
      :class="isDark ? 'bg-white/25' : 'bg-black/20'"
    />

    <!-- Top Bar: Pages & Layers Title · + Page · Close -->
    <div
      class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full"
      data-node-id="184:6139"
      data-name="Widget Container"
    >
      <div class="flex items-center gap-[7px] min-w-0">
        <p
          class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] whitespace-nowrap truncate"
          :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
        >
          {{ pick('Pages & Layers', 'Halaman & Lapisan') }}
        </p>
        <span
          class="inline-flex items-center h-[20px] px-[7px] rounded-full text-[10px] font-medium border-[0.5px] shrink-0"
          :class="isDark
            ? 'bg-white/[0.07] border-white/[0.12] text-[#d4d4d8]'
            : 'bg-black/[0.05] border-black/[0.08] text-[#525252]'"
          data-node-id="184:6141"
        >
          {{ funnelPageCount === 1 ? pick('1 page', '1 halaman') : pick('{count} pages', '{count} halaman', { count: funnelPageCount }) }}
        </span>
      </div>

      <div class="flex items-center gap-[6px] shrink-0">
        <button
          v-if="!editorStore.isReadOnlyViewer"
          type="button"
          @click="handleAddPageAtEnd"
          class="h-[24px] px-[9px] rounded-full inline-flex items-center gap-[3.5px] text-[11px] font-medium border-[0.5px] transition-colors cursor-pointer apple-press"
          :class="isDark
            ? 'bg-white/[0.08] hover:bg-white/[0.14] border-white/[0.14] text-white/90'
            : 'bg-black/[0.045] hover:bg-black/[0.09] border-black/[0.09] text-[#111111]'"
          :title="pick('Add a new page', 'Tambah halaman baru')"
        >
          <Plus class="w-[11px] h-[11px] stroke-[2.2]" />
          <span>{{ pick('Page', 'Halaman') }}</span>
        </button>

        <button
          type="button"
          @click="$emit('close')"
          class="editor-drawer-close apple-press"
          :class="isDark ? 'is-dark' : ''"
          :title="pick('Close Pages & Layers', 'Tutup Halaman & Lapisan')"
          :aria-label="pick('Close Pages & Layers', 'Tutup Halaman & Lapisan')"
          data-name="carbon:close-large"
        >
          <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
        </button>
      </div>
    </div>

    <!-- Subtle Sub-bar (Drag hint + Expand/Collapse all toggle) -->
    <div
      class="flex items-center justify-between gap-2 px-[16px] pb-[10px] shrink-0 border-b-[0.5px]"
      :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'"
    >
      <p
        class="font-sans text-[11px] font-normal truncate"
        :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
        data-node-id="184:6144"
      >
        {{ pick('Drag pages or layers to reorder', 'Tarik halaman atau lapisan untuk mengatur urutan') }}
      </p>
      <button
        type="button"
        @click="toggleExpandAll"
        class="font-sans text-[10.5px] font-medium shrink-0 cursor-pointer transition-colors"
        :class="isDark ? 'text-white/55 hover:text-white' : 'text-black/50 hover:text-black'"
      >
        {{ allExpanded ? pick('Collapse all', 'Tutup semua') : pick('Expand all', 'Buka semua') }}
      </button>
    </div>

    <!-- Scrollable Illustrator-Style Artboard + Layer Hierarchy -->
    <div
      class="flex-1 overflow-y-auto px-[10px] py-[10px] pb-[18px] flex flex-col gap-[6px] w-full no-scrollbar"
      data-node-id="184:6199"
      data-name="Container"
    >
      <div
        v-for="(page, pIdx) in editorStore.pages"
        :key="page.id"
        class="flex flex-col"
      >
        <!-- PAGE (ARTBOARD) PARENT ROW -->
        <div
          :draggable="!editorStore.isReadOnlyViewer && page.kind !== 'ticket' && page.kind !== 'email'"
          @dragstart="handlePageDragStart($event, pIdx)"
          @dragover.prevent="handlePageDragOver($event, pIdx)"
          @dragleave="handlePageDragLeave(pIdx)"
          @drop.prevent="handlePageDrop($event, pIdx)"
          @dragend="resetDragState"
          @click="handleSelectPageRow(pIdx)"
          class="group/page relative flex items-center justify-between gap-[6px] px-[7px] py-[7px] rounded-[12px] transition-all cursor-pointer border-[0.5px]"
          :class="[
            editorStore.activePageIndex === pIdx
              ? (isDark
                  ? 'bg-white/[0.11] border-white/25 shadow-[0_2px_10px_rgba(0,0,0,0.32)]'
                  : 'bg-black/[0.06] border-black/22 shadow-[0_2px_8px_rgba(0,0,0,0.04)]')
              : (isDark
                  ? 'bg-white/[0.03] hover:bg-white/[0.065] border-white/[0.07]'
                  : 'bg-white/55 hover:bg-white/90 border-black/[0.06]'),
            pageDropTargetIndex === pIdx && dragKind === 'page' && pageDropPosition === 'before'
              ? '!border-t-2 !border-t-[#0D72CB]'
              : '',
            pageDropTargetIndex === pIdx && dragKind === 'page' && pageDropPosition === 'after'
              ? '!border-b-2 !border-b-[#0D72CB]'
              : '',
            pageDropTargetIndex === pIdx && dragKind === 'widget'
              ? '!border-[#0D72CB] !bg-[#0D72CB]/10'
              : ''
          ]"
        >
          <!-- Left: Disclosure + Grip + Page Badge + Editable Name -->
          <div class="flex items-center gap-[5px] min-w-0 flex-1">
            <!-- Expand / Collapse Disclosure Chevron -->
            <button
              type="button"
              @click.stop="togglePageExpanded(page.id)"
              class="size-[20px] rounded-[6px] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              :class="isDark ? 'text-white/50 hover:text-white hover:bg-white/10' : 'text-black/45 hover:text-black hover:bg-black/[0.06]'"
              :title="isPageExpanded(page.id) ? pick('Collapse layers', 'Tutup lapisan') : pick('Expand layers', 'Buka lapisan')"
            >
              <ChevronDown v-if="isPageExpanded(page.id)" class="w-[12.5px] h-[12.5px] stroke-[2]" />
              <ChevronRight v-else class="w-[12.5px] h-[12.5px] stroke-[2]" />
            </button>

            <!-- Drag Handle (Funnel Pages) -->
            <GripVertical
              v-if="page.kind !== 'ticket' && page.kind !== 'email' && !editorStore.isReadOnlyViewer"
              class="w-[11px] h-[11px] shrink-0 opacity-30 group-hover/page:opacity-70 cursor-grab active:cursor-grabbing transition-opacity"
              :class="isDark ? 'text-white' : 'text-black'"
            />

            <!-- Page Number / PDF / Email Pill -->
            <span
              class="inline-flex items-center justify-center h-[19px] min-w-[24px] px-[5px] rounded-[6px] text-[10px] font-medium shrink-0 tracking-[-0.01em]"
              :class="page.kind === 'ticket' || page.kind === 'email'
                ? (editorStore.activePageIndex === pIdx
                    ? 'bg-[#0D72CB] text-white'
                    : (isDark ? 'bg-white/[0.10] text-white/75' : 'bg-black/[0.07] text-neutral-600'))
                : (editorStore.activePageIndex === pIdx
                    ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
                    : (isDark ? 'bg-white/[0.09] text-white/75' : 'bg-black/[0.065] text-[#404040]'))"
            >
              {{ page.kind === 'ticket' ? 'PDF' : page.kind === 'email' ? 'Email' : `P${pIdx + 1}` }}
            </span>

            <!-- Page Name (Double-click to rename inline) -->
            <div class="min-w-0 flex-1 flex items-center gap-[5px]">
              <input
                v-if="renamingPageId === page.id"
                ref="renameInputRef"
                v-model="renamingValue"
                @click.stop
                @keydown.enter.prevent="commitPageRename(pIdx)"
                @keydown.esc.prevent="cancelPageRename"
                @blur="commitPageRename(pIdx)"
                class="w-full h-[20px] px-1 rounded-[5px] text-[12px] font-medium outline-none border-[0.5px]"
                :class="isDark
                  ? 'bg-white/10 border-[#0D72CB] text-white'
                  : 'bg-white border-[#0D72CB] text-[#111111]'"
              />
              <template v-else>
                <p
                  @dblclick.stop="page.kind !== 'ticket' && page.kind !== 'email' && !editorStore.isReadOnlyViewer && startPageRename(page)"
                  class="font-sans font-medium text-[12.5px] leading-[16px] truncate"
                  :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                  :title="page.kind === 'ticket' ? pick('Downloadable Ticket PDF layout', 'Tata letak Tiket PDF siap unduh') : page.kind === 'email' ? pick('Guest email template', 'Desain email tamu') : pick('Double-click to rename page', 'Klik dua kali untuk ubah nama halaman')"
                >
                  {{ getPageLabel(page, pIdx) }}
                </p>
                <span
                  class="text-[9.5px] font-normal shrink-0 opacity-50"
                  :class="isDark ? 'text-white' : 'text-black'"
                >
                  {{ page.kind === 'email' ? contextualEmailVariants.length : page.widget_tree.length }}
                </span>
              </template>
            </div>
          </div>

          <!-- Right: Hover Page Reorder / Insert Before / Duplicate / Delete Actions -->
          <div
            v-if="page.kind !== 'ticket' && page.kind !== 'email' && !editorStore.isReadOnlyViewer && renamingPageId !== page.id"
            class="flex items-center gap-[2px] opacity-0 group-hover/page:opacity-100 transition-opacity shrink-0"
          >
            <button
              type="button"
              :disabled="pIdx === 0"
              @click.stop="editorStore.movePage(pIdx, pIdx - 1)"
              class="editor-drawer-icon-btn !size-[22px] disabled:opacity-25 disabled:cursor-not-allowed"
              :class="isDark ? 'is-dark' : ''"
              :title="pick('Move page up', 'Geser halaman ke atas')"
            >
              <ChevronUp class="w-3 h-3" />
            </button>
            <button
              type="button"
              :disabled="pIdx >= funnelPageCount - 1"
              @click.stop="editorStore.movePage(pIdx, pIdx + 1)"
              class="editor-drawer-icon-btn !size-[22px] disabled:opacity-25 disabled:cursor-not-allowed"
              :class="isDark ? 'is-dark' : ''"
              :title="pick('Move page down', 'Geser halaman ke bawah')"
            >
              <ChevronDown class="w-3 h-3" />
            </button>
            <button
              type="button"
              @click.stop="handleInsertPageBefore(pIdx)"
              class="editor-drawer-icon-btn !size-[22px]"
              :class="isDark ? 'is-dark' : ''"
              :title="pick('Insert blank page before Page {n}', 'Sisipkan halaman kosong sebelum Halaman {n}', { n: pIdx + 1 })"
            >
              <Plus class="w-3 h-3" />
            </button>
            <button
              type="button"
              @click.stop="editorStore.duplicatePage(pIdx)"
              class="editor-drawer-icon-btn !size-[22px]"
              :class="isDark ? 'is-dark' : ''"
              :title="pick('Duplicate page', 'Duplikat halaman')"
            >
              <Copy class="w-2.5 h-2.5" />
            </button>
            <button
              v-if="funnelPageCount > 1"
              type="button"
              @click.stop="editorStore.removePage(pIdx)"
              class="editor-drawer-icon-btn !size-[22px] hover:!text-red-500"
              :class="isDark ? 'is-dark' : ''"
              :title="pick('Delete page', 'Hapus halaman')"
            >
              <Trash2 class="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

        <!-- NESTED CHILD WIDGET LAYERS TREE (Adobe Illustrator Style Indented Stack) -->
        <div
          v-if="isPageExpanded(page.id)"
          class="ml-[16px] pl-[9px] mt-[4px] mb-[4px] border-l-[0.5px] flex flex-col gap-[4px]"
          :class="isDark ? 'border-white/[0.12]' : 'border-black/[0.10]'"
        >
          <!-- Email Page Child Stages (Filtered dynamically to this campaign's type) -->
          <template v-if="page.kind === 'email'">
            <button
              v-for="v in contextualEmailVariants"
              :key="v.key"
              type="button"
              @click.stop="handleSelectEmailVariantRow(pIdx, v.key)"
              class="flex items-center justify-between gap-[7px] px-[8px] py-[6px] rounded-[10px] transition-all cursor-pointer text-left border-[0.5px]"
              :class="editorStore.activePageIndex === pIdx && resolveEmailDesign(page).activeVariant === v.key
                ? (isDark
                    ? 'bg-[#0D72CB]/20 border-[#0D72CB]/55 text-white'
                    : 'bg-[#0D72CB]/[0.09] border-[#0D72CB]/45 text-[#111111]')
                : (isDark
                    ? 'bg-white/[0.025] hover:bg-white/[0.065] border-white/[0.05] text-white/80'
                    : 'bg-white/45 hover:bg-white/85 border-black/[0.045] text-[#111111]')"
            >
              <div class="flex items-center gap-[7px] min-w-0">
                <Mail class="w-[12px] h-[12px] opacity-65 shrink-0" />
                <span class="font-sans text-[11.5px] font-medium truncate">{{ getEmailVariantLabel(v) }}</span>
              </div>
              <span
                class="text-[9.5px] font-medium px-1.5 py-[1px] rounded-[4px] shrink-0"
                :class="resolveEmailDesign(page)[v.key]?.enabled !== false
                  ? 'bg-[#0D72CB]/15 text-[#0D72CB]'
                  : (isDark ? 'bg-white/[0.06] text-white/40' : 'bg-black/[0.05] text-black/40')"
              >
                {{ resolveEmailDesign(page)[v.key]?.enabled !== false ? pick('On', 'Aktif') : pick('Off', 'Nonaktif') }}
              </span>
            </button>
          </template>

          <!-- Empty Page Child Notice -->
          <div
            v-else-if="page.widget_tree.length === 0"
            @dragover.prevent="handlePageDragOver($event, pIdx)"
            @drop.prevent="handlePageDrop($event, pIdx)"
            class="px-[8px] py-[7px] rounded-[9px] text-[11px] border-[0.5px] border-dashed transition-colors"
            :class="pageDropTargetIndex === pIdx && dragKind === 'widget'
              ? 'border-[#0D72CB] bg-[#0D72CB]/10 text-[#0D72CB]'
              : (isDark ? 'border-white/[0.10] text-white/40' : 'border-black/[0.10] text-black/40')"
          >
            {{ pick('Empty page — drag a layer here or tap + below', 'Halaman kosong — tarik lapisan ke sini atau klik + di bawah') }}
          </div>

          <!-- Nested Widget Layer Rows -->
          <div
            v-for="(widget, wIdx) in page.widget_tree"
            :key="widget.id"
            :draggable="!editorStore.isReadOnlyViewer"
            @dragstart.stop="handleWidgetDragStart($event, pIdx, wIdx, widget.id)"
            @dragover.prevent.stop="handleWidgetDragOver($event, pIdx, wIdx)"
            @dragleave.stop="handleWidgetDragLeave"
            @drop.prevent.stop="handleWidgetDrop($event, pIdx, wIdx)"
            @dragend="resetDragState"
            @click.stop="handleSelectLayer(pIdx, widget)"
            class="group/layer flex items-center justify-between gap-[7px] px-[7px] py-[6px] rounded-[11px] transition-all cursor-pointer relative border-[0.5px]"
            :class="[
              widget.isHidden ? 'opacity-45' : '',
              editorStore.activePageIndex === pIdx && editorStore.selectedWidgetId === widget.id
                ? (isDark
                    ? 'bg-[#0D72CB]/20 border-[#0D72CB]/55 shadow-[0_2px_10px_rgba(13,114,203,0.18)]'
                    : 'bg-[#0D72CB]/[0.09] border-[#0D72CB]/45 shadow-[0_2px_8px_rgba(13,114,203,0.08)]')
                : (isDark
                    ? 'bg-white/[0.025] hover:bg-white/[0.065] border-white/[0.05]'
                    : 'bg-white/45 hover:bg-white/85 border-black/[0.045]'),
              widgetDropTarget && widgetDropTarget.pageIndex === pIdx && widgetDropTarget.widgetIndex === wIdx
                ? '!border-t-2 !border-t-[#0D72CB]'
                : ''
            ]"
            data-node-id="184:6172"
            data-name="Media Header"
          >
            <!-- Left: Compact 28×28 Visual Thumbnail + Name & Summary -->
            <div class="flex items-center gap-[8px] min-w-0 flex-1">
              <div
                class="relative size-[28px] rounded-[8px] shrink-0 overflow-hidden flex items-center justify-center border-[0.5px]"
                :class="isDark
                  ? 'bg-[#1a1a1a] border-white/[0.12] text-[#e5e5e5]'
                  : 'bg-white border-black/[0.09] text-[#262626] shadow-[0_1px_2px_rgba(0,0,0,0.04)]'"
                :title="pick('Drag to reorder or move to another page', 'Tarik untuk ubah urutan atau pindah ke halaman lain')"
              >
                <img
                  v-if="getLayerThumbUrl(widget)"
                  :src="sizedUrl(getLayerThumbUrl(widget), 160)"
                  loading="lazy"
                  decoding="async"
                  alt=""
                  class="size-full object-cover"
                />
                <span
                  v-else-if="widget.type === 'TextBanner'"
                  class="font-sans text-[11px] font-medium tracking-[-0.03em]"
                >
                  Aa
                </span>
                <component
                  v-else
                  :is="getLayerIcon(widget)"
                  class="size-[13.5px] stroke-[1.75] opacity-85"
                />
              </div>

              <div class="flex flex-col gap-[0.5px] items-start min-w-0 flex-1" data-node-id="184:6179" data-name="Content">
                <p
                  class="font-sans font-medium text-[12px] leading-[15px] truncate w-full"
                  :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                  data-node-id="184:6176"
                >
                  {{ getWidgetDisplayName(widget, page.kind === 'ticket') }}
                </p>
                <p
                  class="font-sans font-normal text-[10px] leading-[13px] truncate w-full"
                  :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                  data-node-id="184:6177"
                >
                  {{ getWidgetSummary(widget) }}
                </p>
              </div>
            </div>

            <!-- Right: Illustrator Eye Visibility Toggle + Hover Layer Actions -->
            <div v-if="!editorStore.isReadOnlyViewer" class="flex items-center gap-[2px] shrink-0">
              <button
                type="button"
                @click.stop="editorStore.toggleWidgetVisibility(pIdx, widget.id)"
                class="editor-drawer-icon-btn !size-[22px] transition-opacity"
                :class="[
                  isDark ? 'is-dark' : '',
                  widget.isHidden ? 'opacity-100' : 'opacity-0 group-hover/layer:opacity-100'
                ]"
                :title="widget.isHidden ? pick('Show layer', 'Tampilkan lapisan') : pick('Hide layer', 'Sembunyikan lapisan')"
              >
                <EyeOff v-if="widget.isHidden" class="w-3 h-3" />
                <Eye v-else class="w-3 h-3" />
              </button>

              <button
                type="button"
                @click.stop="editorStore.duplicateWidgetOnPage(pIdx, widget.id)"
                class="editor-drawer-icon-btn !size-[22px] opacity-0 group-hover/layer:opacity-100 transition-opacity"
                :class="isDark ? 'is-dark' : ''"
                :title="pick('Duplicate layer', 'Duplikat lapisan')"
              >
                <Copy class="w-2.5 h-2.5" />
              </button>

              <button
                type="button"
                @click.stop="editorStore.removeWidgetOnPage(pIdx, widget.id)"
                class="editor-drawer-icon-btn !size-[22px] hover:!text-red-500 transition-opacity"
                :class="[
                  isDark ? 'is-dark' : '',
                  editorStore.activePageIndex === pIdx && editorStore.selectedWidgetId === widget.id
                    ? 'opacity-100'
                    : 'opacity-0 group-hover/layer:opacity-100'
                ]"
                :title="pick('Delete layer', 'Hapus lapisan')"
              >
                <Trash2 class="w-2.5 h-2.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import { useEditorStore, inferPageName } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { sizedUrl } from '../../services/responsiveImage.ts';
import type { ActivationPage, WidgetItem } from '../../types/editor.ts';
import {
  X,
  Plus,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  GripVertical,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  MousePointerClick,
  ClipboardList,
  CheckSquare,
  FileUp,
  PanelTop,
  QrCode,
  Ticket,
  Mail,
  TextCursorInput,
  Clock
} from 'lucide-vue-next';
import { ticketFieldMeta } from './ticket/ticketFields.ts';
import { getContextualEmailVariants, resolveEmailDesign, type EmailVariantMeta } from '../../utils/emailDesign.ts';
import type { EmailTemplateVariantKey } from '../../types/editor.ts';

const props = defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick } = useI18n();
const isDark = computed(() => themeStore.isDark);

const funnelPageCount = computed(
  () => editorStore.pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email').length
);

const contextualEmailVariants = computed(() =>
  getContextualEmailVariants(editorStore.pages, editorStore.campaignGoal)
);

// Expanded state per pageId (active page automatically stays expanded)
const expandedPageIds = ref<Set<string>>(new Set());

function ensureActivePageExpanded() {
  const active = editorStore.pages[editorStore.activePageIndex];
  if (active && !expandedPageIds.value.has(active.id)) {
    const next = new Set(expandedPageIds.value);
    next.add(active.id);
    expandedPageIds.value = next;
  }
}

watch(
  () => [props.isOpen, editorStore.activePageIndex, editorStore.pages.length],
  () => {
    if (props.isOpen) {
      ensureActivePageExpanded();
    }
  },
  { immediate: true }
);

function isPageExpanded(pageId: string): boolean {
  return expandedPageIds.value.has(pageId);
}

function togglePageExpanded(pageId: string) {
  const next = new Set(expandedPageIds.value);
  if (next.has(pageId)) next.delete(pageId);
  else next.add(pageId);
  expandedPageIds.value = next;
}

const allExpanded = computed(() =>
  editorStore.pages.length > 0 && editorStore.pages.every(p => expandedPageIds.value.has(p.id))
);

function toggleExpandAll() {
  if (allExpanded.value) {
    expandedPageIds.value = new Set();
  } else {
    expandedPageIds.value = new Set(editorStore.pages.map(p => p.id));
  }
}

// Inline page renaming
const renamingPageId = ref<string | null>(null);
const renamingValue = ref('');
const renameInputRef = ref<HTMLInputElement[] | HTMLInputElement | null>(null);

function startPageRename(page: ActivationPage) {
  renamingPageId.value = page.id;
  renamingValue.value = page.page_name || page.title || '';
  nextTick(() => {
    const el = Array.isArray(renameInputRef.value) ? renameInputRef.value[0] : renameInputRef.value;
    el?.focus();
    el?.select();
  });
}

function commitPageRename(pageIndex: number) {
  if (!renamingPageId.value) return;
  const trimmed = renamingValue.value.trim();
  if (trimmed) {
    editorStore.renamePage(pageIndex, trimmed);
  }
  renamingPageId.value = null;
}

function cancelPageRename() {
  renamingPageId.value = null;
}

function getPageLabel(page: ActivationPage, index: number): string {
  if (page.kind === 'ticket') return pick('Ticket (PDF)', 'Tiket (PDF)');
  if (page.kind === 'email') return pick('Guest Email', 'Email Tamu');
  if (page.page_name && page.page_name !== 'Untitled Page') return page.page_name;
  return inferPageName(page, index);
}

function getEmailVariantLabel(v: EmailVariantMeta): string {
  switch (v.key) {
    case 'pass':
      return v.label === 'Confirmation Email'
        ? pick('Confirmation Email', 'Email Konfirmasi')
        : pick('Guest Pass Email', 'Email Tiket QR');
    case 'applicationReceived':
      return pick('Submission Received', 'Pendaftaran Diterima');
    case 'declined':
      return pick('Not Selected', 'Belum Terpilih');
    case 'waitlist':
      return pick('Waitlist Confirmation', 'Konfirmasi Daftar Tunggu');
    case 'promoted':
      return pick('Waitlist Promoted', 'Lolos Daftar Tunggu');
    case 'ready':
      return pick('Your Turn Alert', 'Notifikasi Giliran Masuk');
    case 'reminder':
      return pick('Event Reminder', 'Pengingat Acara');
    default:
      return v.label;
  }
}

function handleAddPageAtEnd() {
  const created = editorStore.addPage();
  if (created) {
    const next = new Set(expandedPageIds.value);
    next.add(created.id);
    expandedPageIds.value = next;
  }
}

function handleInsertPageBefore(index: number) {
  const created = editorStore.insertPageAt(index);
  if (created) {
    const next = new Set(expandedPageIds.value);
    next.add(created.id);
    expandedPageIds.value = next;
  }
}

function handleSelectPageRow(pageIndex: number) {
  editorStore.selectPage(pageIndex);
  const p = editorStore.pages[pageIndex];
  if (p) {
    const next = new Set(expandedPageIds.value);
    next.add(p.id);
    expandedPageIds.value = next;
    if (p.kind === 'email' && !editorStore.isReadOnlyViewer) {
      editorStore.openEmailSidebar();
    } else if (p.kind === 'ticket' && !editorStore.isReadOnlyViewer) {
      editorStore.openTicketSidebar();
    }
  }
}

function handleSelectEmailVariantRow(pageIndex: number, variant: EmailTemplateVariantKey) {
  editorStore.selectPage(pageIndex);
  editorStore.setActiveEmailVariant(variant);
  if (!editorStore.isReadOnlyViewer) {
    editorStore.openEmailSidebar();
  }
}

// Unified Drag-and-Drop State (Supports both Page Reordering AND Intra/Cross-Page Widget Dragging!)
const dragKind = ref<'page' | 'widget' | null>(null);
const draggedPageIndex = ref<number | null>(null);
const pageDropTargetIndex = ref<number | null>(null);
const pageDropPosition = ref<'before' | 'after'>('before');

const draggedWidget = ref<{ pageIndex: number; widgetIndex: number; widgetId: string } | null>(null);
const widgetDropTarget = ref<{ pageIndex: number; widgetIndex: number } | null>(null);

function resetDragState() {
  dragKind.value = null;
  draggedPageIndex.value = null;
  pageDropTargetIndex.value = null;
  draggedWidget.value = null;
  widgetDropTarget.value = null;
}

function handlePageDragStart(event: DragEvent, pageIndex: number) {
  const kind = editorStore.pages[pageIndex]?.kind;
  if (kind === 'ticket' || kind === 'email') {
    event.preventDefault();
    return;
  }
  dragKind.value = 'page';
  draggedPageIndex.value = pageIndex;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', `page:${pageIndex}`);
  }
}

function handlePageDragOver(event: DragEvent, targetPageIndex: number) {
  const kind = editorStore.pages[targetPageIndex]?.kind;
  if (dragKind.value === 'page') {
    if (kind === 'ticket' || kind === 'email') return;
    pageDropTargetIndex.value = targetPageIndex;
    const rect = (event.currentTarget as HTMLElement | null)?.getBoundingClientRect();
    if (rect) {
      pageDropPosition.value = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    }
  } else if (dragKind.value === 'widget') {
    if (kind === 'email') return;
    pageDropTargetIndex.value = targetPageIndex;
    widgetDropTarget.value = null;
  }
}

function handlePageDragLeave(targetPageIndex: number) {
  if (pageDropTargetIndex.value === targetPageIndex) {
    pageDropTargetIndex.value = null;
  }
}

function handlePageDrop(_event: DragEvent, targetPageIndex: number) {
  const kind = editorStore.pages[targetPageIndex]?.kind;
  if (dragKind.value === 'page' && draggedPageIndex.value !== null) {
    if (kind !== 'ticket' && kind !== 'email') {
      const from = draggedPageIndex.value;
      let to = pageDropPosition.value === 'after' ? targetPageIndex + 1 : targetPageIndex;
      if (from < to) to -= 1;
      if (from !== to) {
        editorStore.movePage(from, to);
      }
    }
  } else if (dragKind.value === 'widget' && draggedWidget.value) {
    if (kind === 'email') {
      resetDragState();
      return;
    }
    const { widgetId, pageIndex } = draggedWidget.value;
    if (pageIndex !== targetPageIndex) {
      editorStore.moveWidgetToPage(widgetId, targetPageIndex);
      const target = editorStore.pages[targetPageIndex];
      if (target) {
        const next = new Set(expandedPageIds.value);
        next.add(target.id);
        expandedPageIds.value = next;
      }
    }
  }
  resetDragState();
}

function handleWidgetDragStart(event: DragEvent, pageIndex: number, widgetIndex: number, widgetId: string) {
  dragKind.value = 'widget';
  draggedWidget.value = { pageIndex, widgetIndex, widgetId };
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', `widget:${widgetId}`);
  }
}

function handleWidgetDragOver(_event: DragEvent, pageIndex: number, widgetIndex: number) {
  if (dragKind.value !== 'widget') return;
  pageDropTargetIndex.value = null;
  widgetDropTarget.value = { pageIndex, widgetIndex };
}

function handleWidgetDragLeave() {
  widgetDropTarget.value = null;
}

function handleWidgetDrop(_event: DragEvent, targetPageIndex: number, targetWidgetIndex: number) {
  if (dragKind.value === 'widget' && draggedWidget.value) {
    const { pageIndex: fromPageIdx, widgetIndex: fromWidgetIdx, widgetId } = draggedWidget.value;
    if (fromPageIdx === targetPageIndex) {
      if (fromWidgetIdx !== targetWidgetIndex) {
        editorStore.moveWidgetOnPage(targetPageIndex, fromWidgetIdx, targetWidgetIndex);
      }
    } else {
      editorStore.moveWidgetToPage(widgetId, targetPageIndex, targetWidgetIndex);
    }
  }
  resetDragState();
}

function getLayerThumbUrl(widget: WidgetItem): string {
  if (widget.type === 'HeroDrop' && !widget.props?.isSolidSpace) {
    if (widget.props?.backgroundMode === 'slideshow' && Array.isArray(widget.props?.slideshowImages)) {
      const firstSlide = widget.props.slideshowImages.find((s: any) => s && typeof s.url === 'string' && s.url.trim());
      if (firstSlide) return String(firstSlide.url);
    }
    if (widget.props?.imageUrl) {
      return String(widget.props.imageUrl);
    }
  }
  return '';
}

function getLayerIcon(widget: WidgetItem) {
  switch (widget.type) {
    case 'HeroDrop':
      return ImageIcon;
    case 'ActionButton':
      return MousePointerClick;
    case 'RegistrationForm':
    case 'RaffleForm':
    case 'RsvpForm':
      return ClipboardList;
    case 'MultipleChoice':
      return CheckSquare;
    case 'DocumentUpload':
      return FileUp;
    case 'ModalOverlay':
      return PanelTop;
    case 'GuestEPass':
    case 'LiveQueuePass':
      return QrCode;
    case 'TicketField':
      return Ticket;
    case 'CountdownTimer':
      return Clock;
    case 'FieldInput':
    default:
      return TextCursorInput;
  }
}

function ticketFieldsLabel(widget: WidgetItem): string {
  const fields: string[] = Array.isArray(widget.props?.fields) ? widget.props.fields : [];
  const labels = fields.map(f => ticketFieldMeta(f).label);
  if (!labels.length) return pick('Ticket Info', 'Info Tiket');
  if (labels.length <= 2) return labels.join(' + ');
  return pick('{items} + {count} more', '{items} + {count} lainnya', {
    items: labels.slice(0, 2).join(' + '),
    count: labels.length - 2
  });
}

function ratioLabel(ratio?: string): string {
  if (!ratio || ratio === 'Full screen landing page') return pick('Full Screen', 'Layar Penuh');
  if (ratio === 'Dynamic Fit') return pick('Dynamic Fit', 'Pas Layar');
  return ratio;
}

function imageName(url?: string): string {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url ? pick('Uploading image…', 'Mengunggah gambar…') : '';
  const file = url.split('?')[0].split('/').pop() || '';
  return file.replace(/^upload_\d+_/, '').replace(/^inline_/, '');
}

function getWidgetDisplayName(widget: WidgetItem, ticketMode = false): string {
  switch (widget.type) {
    case 'TicketField':
      return ticketFieldsLabel(widget);
    case 'TextBanner':
      return widget.props.text || widget.props.content ? pick('Text', 'Teks') : pick('Text (empty)', 'Teks (kosong)');
    case 'ActionButton':
      return widget.props?.layoutMode === 'dual' ? pick('Dual Buttons', 'Tombol Ganda') : pick('Button', 'Tombol');
    case 'MultipleChoice':
      return pick('Choice', 'Pilihan');
    case 'RegistrationForm':
      return pick('Form', 'Formulir');
    case 'DocumentUpload':
      return pick('File Upload', 'Unggah Dokumen');
    case 'AccessVerification':
      return pick('Invite Check', 'Cek Undangan');
    case 'MenuCatalog':
      return pick('Menu Catalog', 'Katalog Menu');
    case 'EngravingOrder':
      return pick('Custom Engraving', 'Ukir Kustom');
    case 'ModalOverlay':
      return pick('Pop-up', 'Pop-up');
    case 'FieldInput':
      return widget.props.label
        ? pick('{label} Field', 'Kolom {label}', { label: widget.props.label })
        : pick('Form Field', 'Kolom Formulir');
    case 'HeroDrop':
      if (widget.props.ratio === 'Buttons') return pick('Button', 'Tombol');
      if (widget.props.backgroundMode === 'slideshow') {
        return pick('Slideshow · {ratio}', 'Slideshow · {ratio}', { ratio: ratioLabel(widget.props.ratio) });
      }
      return ticketMode
        ? pick('Banner · {ratio}', 'Banner · {ratio}', {
            ratio: ratioLabel(widget.props.ratio === 'Full screen landing page' || widget.props.ratio === 'Dynamic Fit' ? '16:9' : widget.props.ratio)
          })
        : pick('Image · {ratio}', 'Gambar · {ratio}', { ratio: ratioLabel(widget.props.ratio) });
    case 'RaffleForm':
      return pick('Raffle Form', 'Formulir Undian');
    case 'RsvpForm':
      return pick('RSVP Form', 'Formulir RSVP');
    case 'CountdownTimer':
      return pick('Countdown', 'Hitung Mundur');
    case 'LookbookCarousel':
      return pick('Gallery', 'Galeri');
    case 'ProductGrid':
      return pick('Product Grid', 'Grid Produk');
    case 'RulesAccordion':
      return pick('Rules & FAQ', 'Aturan & FAQ');
    case 'LocationCard':
      return pick('Venue Location', 'Lokasi Acara');
    case 'GuestEPass':
      return pick('Guest Pass', 'Tiket QR');
    case 'LiveQueuePass':
      return pick('Live Queue', 'Antrean Live');
    default:
      return widget.type;
  }
}

function getWidgetSummary(widget: WidgetItem): string {
  switch (widget.type) {
    case 'TicketField': {
      const fields: string[] = Array.isArray(widget.props?.fields) ? widget.props.fields : [];
      const kind = fields.length === 1 && ticketFieldMeta(fields[0]).solo
        ? pick('Ticket block', 'Blok tiket')
        : (fields.length === 1
            ? pick('Ticket info · 1 field', 'Info tiket · 1 kolom')
            : pick('Ticket info · {count} fields', 'Info tiket · {count} kolom', { count: fields.length }));
      const rawAlign = widget.props?.align ? String(widget.props.align) : '';
      const alignLabel = rawAlign === 'center'
        ? pick('Center', 'Tengah')
        : rawAlign === 'right'
          ? pick('Right', 'Kanan')
          : '';
      return alignLabel ? `${kind} · ${alignLabel}` : kind;
    }
    case 'GuestEPass':
      return widget.props.heading ? widget.props.heading.replace(/\n/g, ' ') : pick('Guest Pass summary', 'Ringkasan Tiket QR');
    case 'LiveQueuePass':
      return widget.props.heading ? widget.props.heading.replace(/\n/g, ' ') : pick('Live Queue', 'Antrean Live');
    case 'TextBanner':
      return widget.props.text || widget.props.content
        ? String(widget.props.text || widget.props.content).replace(/\n/g, ' ')
        : pick('No text yet', 'Belum ada teks');
    case 'ActionButton':
      return widget.props?.layoutMode === 'dual'
        ? `${widget.props?.label || pick('Agree', 'Setuju')} · ${widget.props?.secondaryLabel || pick('Disagree', 'Tidak setuju')}`
        : (widget.props?.label || pick('Button', 'Tombol'));
    case 'MultipleChoice':
      return widget.props.title || widget.props.subtitle || pick('Choice options', 'Opsi pilihan');
    case 'RegistrationForm':
      return widget.props.title || widget.props.subtitle || pick('Registration form', 'Formulir registrasi');
    case 'DocumentUpload':
      return widget.props.label || widget.props.title || pick('File upload', 'Unggah dokumen');
    case 'AccessVerification':
      return widget.props.title || widget.props.heading || pick('Verify invited guest', 'Verifikasi tamu undangan');
    case 'MenuCatalog': {
      const count = Array.isArray(widget.props?.items) ? widget.props.items.length : 0;
      const mode = widget.props?.layoutMode === 'grid' ? pick('Grid', 'Grid') : pick('Turntable', 'Turntable');
      return `${mode} · ${count} ${count === 1 ? 'item' : 'items'}`;
    }
    case 'EngravingOrder': {
      const maxChars = Number(widget.props?.maxChars) || 7;
      return pick(`5 fonts · max ${maxChars} chars`, `5 font · maks ${maxChars} karakter`);
    }
    case 'ModalOverlay':
      return widget.props.title || pick('Pop-up message', 'Pesan pop-up');
    case 'FieldInput':
      return widget.props.placeholder || widget.props.label || pick('Input field', 'Kolom isian');
    case 'HeroDrop':
      if (widget.props.ratio === 'Buttons') {
        return widget.props.buttonText || widget.props.ctaLabel || pick('Button', 'Tombol');
      }
      if (widget.props.backgroundMode === 'slideshow') {
        const slideCount = Array.isArray(widget.props.slideshowImages)
          ? widget.props.slideshowImages.filter((s: any) => s && s.url).length
          : 0;
        if (slideCount === 0) return pick('No slides yet', 'Belum ada slide');
        return slideCount === 1
          ? pick('1 slide', '1 slide')
          : pick('{count} slides', '{count} slide', { count: slideCount });
      }
      return widget.props.headline || widget.props.title
        || (widget.props.isSolidSpace || !widget.props.imageUrl ? pick('No image yet', 'Belum ada gambar') : imageName(widget.props.imageUrl));
    case 'RaffleForm':
      return widget.props.heading || widget.props.title || pick('Raffle form', 'Formulir undian');
    case 'RsvpForm':
      return widget.props.heading || pick('RSVP & sizing', 'RSVP & ukuran');
    case 'CountdownTimer':
      return widget.props.targetDate
        ? pick('Target date: {date}', 'Tanggal target: {date}', { date: widget.props.targetDate })
        : pick('Countdown timer', 'Hitung mundur');
    default:
      return widget.props.headline || widget.props.title || widget.props.label || pick('Page block', 'Blok halaman');
  }
}

function openInspectorFor(pageIndex: number, widget: WidgetItem) {
  if (editorStore.activePageIndex !== pageIndex) {
    editorStore.selectPage(pageIndex);
  }
  editorStore.selectWidget(widget.id);
  if (widget.type === 'HeroDrop') {
    editorStore.openMediaSidebar(widget.props.ratio || 'Full screen landing page');
  } else if (widget.type === 'TextBanner') {
    editorStore.openTextSidebar();
  } else if (widget.type === 'ActionButton') {
    editorStore.openButtonSidebar();
  } else if (widget.type === 'MultipleChoice') {
    editorStore.openChoiceSidebar();
  } else if (widget.type === 'RegistrationForm') {
    editorStore.openFormSidebar();
  } else if (widget.type === 'DocumentUpload') {
    editorStore.openDocumentSidebar();
  } else if (widget.type === 'AccessVerification') {
    editorStore.openVerificationSidebar();
  } else if (widget.type === 'MenuCatalog') {
    editorStore.openMenuCatalogSidebar();
  } else if (widget.type === 'EngravingOrder') {
    editorStore.openEngravingSidebar();
  } else if (widget.type === 'ModalOverlay') {
    editorStore.openModalSidebar();
  } else if (widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass') {
    editorStore.openEPassSidebar();
  } else if (widget.type === 'TicketField') {
    editorStore.openTicketSidebar();
  }
}

function handleSelectLayer(pageIndex: number, widget: WidgetItem) {
  openInspectorFor(pageIndex, widget);
}
</script>
