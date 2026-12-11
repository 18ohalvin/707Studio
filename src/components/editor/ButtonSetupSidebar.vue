<template>
  <!-- Button Setup Floating Glass Inspector (Pixelmator Pro Zero-Tab Disclosure Pattern) -->
  <aside
    v-if="isOpen && targetWidget"
    ref="sidebarRef"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-node-id="244:11560"
    data-name="Button Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <div class="flex items-center gap-2 min-w-0">
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('Button', 'Pengaturan Tombol') }}
        </p>
        <span
          v-if="targetWidget.props?.layoutMode === 'dual'"
          class="text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded-full bg-black/5 text-neutral-600 border border-black/10"
        >
          {{ pick('Dual', '2 Tombol') }}
        </span>
      </div>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press"
        :title="pick('Close', 'Tutup')"
        :aria-label="pick('Close', 'Tutup')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Single Scrollable Apple Disclosure Body (Zero Tabs) -->
    <div class="flex-1 overflow-y-auto w-full pb-[20px] no-scrollbar flex flex-col">
      <!-- 1. Content (Open by default) -->
      <InspectorSection :title="pick('Content', 'Isi Tombol')" :default-open="true">
        <CtaButtonConfigSections :widget="targetWidget" section="content" />
      </InspectorSection>

      <!-- 2. Action & Destination (Open by default — zero tab hunting!) -->
      <InspectorSection :title="pick('Button Action', 'Aksi Tombol')" :default-open="true" :summary="actionSummary">
        <CtaButtonConfigSections :widget="targetWidget" section="action" control-width-class="w-full" />
      </InspectorSection>

      <!-- 3. Appearance & Layout (Collapsible Disclosure) -->
      <InspectorSection :title="pick('Style & Position', 'Tampilan & Posisi')" :summary="styleSummary">
        <CtaButtonConfigSections
          :widget="targetWidget"
          section="style"
          :should-show-style-presets="shouldShowStylePresets"
        />
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { X } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import CtaButtonConfigSections from './CtaButtonConfigSections.vue';
import InspectorSection from './InspectorSection.vue';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick } = useI18n();
const sidebarRef = ref<HTMLElement | null>(null);

const targetWidget = computed(() => {
  if (editorStore.selectedWidget && (editorStore.selectedWidget.type === 'ActionButton' || editorStore.selectedWidget.type === 'HeroDrop')) {
    return editorStore.selectedWidget;
  }
  const local = editorStore.currentPage.widget_tree.find(w => w.type === 'ActionButton') || null;
  if (local) return local;

  for (const p of editorStore.pages) {
    const btn = p.widget_tree.find(w => w.type === 'ActionButton' && w.props?.positionMode === 'sticky-bottom');
    if (btn) {
      const scope = btn.props?.stickyScope || 'current';
      if (scope === 'all' || (scope === 'custom' && (btn.props?.stickyPageIds || []).includes(editorStore.currentPage.id))) {
        return btn;
      }
    }
  }
  return null;
});

const styleSummary = computed(() => {
  const p = targetWidget.value?.props;
  if (!p) return '';
  const variant = p.variant === 'custom' && p.customColor
    ? String(p.customColor).toUpperCase()
    : (p.variant === 'ghost'
        ? pick('Outline', 'Garis')
        : (p.variant === 'white' ? pick('Light', 'Terang') : pick('Dark', 'Gelap')));
  const isSticky = (p.positionMode || 'in-flow') === 'sticky-bottom';
  const rawH = Number(p.height);
  const height = isSticky
    ? (Number.isFinite(rawH) && rawH > 48 ? `${rawH}px` : '60px')
    : (Number.isFinite(rawH) && rawH > 0 ? `${rawH}px` : '48px');
  return `${variant} · ${height}`;
});

const actionSummary = computed(() => {
  const a = targetWidget.value?.props?.actionType || 'submit';
  if (a === 'link') return pick('Open Link', 'Buka Tautan');
  if (a === 'next-page') return pick('Go to Page', 'Pindah Halaman');
  if (a === 'open-modal' || a === 'modal') return pick('Show Pop-up', 'Tampilkan Pop-up');
  if (a === 'download-pass') return pick('Download E-Pass', 'Unduh E-Pass');
  return pick('Submit Form', 'Kirim Formulir');
});

const originPageIndex = computed(() => {
  if (!targetWidget.value) return -1;
  return editorStore.pages.findIndex(p => p.widget_tree.some(w => w.id === targetWidget.value?.id));
});

const isMultiPageButton = computed(() => {
  const w = targetWidget.value;
  if (!w || w.type === 'HeroDrop') return false;
  if ((w.props?.positionMode || 'in-flow') !== 'sticky-bottom') return false;
  const scope = w.props?.stickyScope || 'current';
  if (scope === 'all') return true;
  if (scope === 'custom') {
    return (w.props?.stickyPageIds || []).length > 1;
  }
  return false;
});

const isOtherPage = computed(() => {
  if (originPageIndex.value === -1) return false;
  return editorStore.activePageIndex !== originPageIndex.value;
});

const shouldShowStylePresets = computed(() => {
  return !(isMultiPageButton.value && isOtherPage.value);
});
</script>
