<template>
  <!-- Mini Page Card Container (Figma Node 185:6590) with Drag to Order Support -->
  <div 
    class="relative flex flex-col items-center select-none"
    :class="[
      isDraggingThis ? 'opacity-40 scale-[0.98]' : 'opacity-100 scale-100',
      'transition-all duration-200'
    ]"
  >
    <!-- Drop Insertion Indicator Line (Left / Before Target) -->
    <div 
      v-if="isDragOver && isDropBefore"
      class="absolute -left-[14px] top-0 bottom-0 w-[3px] bg-moss-500 rounded-full shadow-[0_0_10px_rgba(13,114,203,0.45)] z-40 pointer-events-none animate-pulse"
    />

    <!-- Drop Insertion Indicator Line (Right / After Target) -->
    <div 
      v-if="isDragOver && !isDropBefore"
      class="absolute -right-[14px] top-0 bottom-0 w-[3px] bg-moss-500 rounded-full shadow-[0_0_10px_rgba(13,114,203,0.45)] z-40 pointer-events-none animate-pulse"
    />

    <!-- Scaled-down Mini Card Phone Frame (Figma Node 185:6541 / 185:6562) -->
    <div 
      draggable="true"
      @dragstart="handleDragStart"
      @dragover.prevent="handleDragOver"
      @dragenter.prevent="handleDragEnter"
      @drop.prevent="handleDrop"
      @dragend="handleDragEnd"
      @click="handleSelect"
      @dblclick="handleDoubleClick"
      class="w-[138.6px] h-[300.5px] bg-[#f5f5f5] relative flex flex-col overflow-hidden cursor-grab active:cursor-grabbing shrink-0 rounded-[10px] apple-card-hover transition-all duration-200"
      :class="[
        isDragOver
          ? 'ring-2 ring-moss-500 border-moss-500 shadow-[0px_16px_40px_rgba(13,114,203,0.22)] scale-[1.03]'
          : isSelected 
            ? (isDark ? 'border-[0.75px] border-white/75 shadow-[0px_18px_44px_rgba(0,0,0,0.68)]' : 'border-[0.75px] border-black shadow-[0px_16px_40px_rgba(0,0,0,0.16)]')
            : (isDark ? 'border-[0.5px] border-white/15 shadow-[0px_8px_28px_rgba(0,0,0,0.5)] hover:border-white/35' : 'border-[0.5px] border-black/15 shadow-[0px_4px_24px_rgba(0,0,0,0.06)] hover:border-black/35')
      ]"
      data-node-id="185:6562"
      data-name="Template Container"
      :title="pick('Drag to reorder Page {n}', 'Seret untuk ubah urutan Halaman {n}', { n: pageIndex + 1 })"
    >
      <!-- Scaled Live Artboard Container (100% Identical to User's Real Page Content) -->
      <div 
        class="origin-top-left pointer-events-none absolute inset-0 overflow-hidden"
        style="transform: scale(0.352672); width: 393px; height: 852px;"
      >
        <MobileArtboard 
          :page="page"
          :page-index="pageIndex"
          :is-selected="false"
          :is-mini-preview="true"
        />
      </div>
    </div>

    <!-- Floating Action Function Bar Centered Directly Under Selected Mini Page (Figma Node 185:6570) -->
    <div 
      v-if="isSelected && !isDraggingThis"
      @click.stop
      @dblclick.stop
      class="editor-liquid-dock absolute top-[296px] left-1/2 content-stretch flex gap-[24px] h-[38px] items-center px-[14px] py-[6px] select-none whitespace-nowrap z-30 transition-all animate-apple-pop-center pointer-events-auto"
      :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
      data-node-id="185:6570"
      data-name="Buttons Container"
    >
      <!-- Page Number & Name (Figma Node 185:6588) -->
      <div class="content-stretch flex gap-[6px] items-center text-[12px] whitespace-nowrap" data-node-id="185:6588">
        <p class="font-sans font-medium" data-node-id="185:6584">
          {{ pick('Page {n}', 'Halaman {n}', { n: pageIndex + 1 }) }}
        </p>
        <p class="font-sans font-normal opacity-70" data-node-id="185:6585">
          {{ page.page_name && page.page_name !== 'Untitled Page' ? page.page_name : inferPageName(page, pageIndex) }}
        </p>
      </div>

      <!-- Duplicate & Delete Action Buttons (Figma Node 185:6587) -->
      <div class="content-stretch flex gap-[6px] items-center" data-node-id="185:6587">
        <!-- Duplicate Button (Figma Node 185:6573) -->
        <button 
          @click.stop="editorStore.duplicatePage(pageIndex)"
          class="flex items-center justify-center rounded-full size-[26px] cursor-pointer transition-colors apple-press"
          :class="isDark ? 'hover:bg-white/15 text-white' : 'hover:bg-black/8 text-[#111111]'"
          :title="pick('Duplicate page', 'Duplikat halaman')"
          data-node-id="185:6573"
          data-name="Button"
        >
          <Copy class="w-[13px] h-[13px] stroke-[1.7]" />
        </button>

        <!-- Remove / Delete Button (Figma Node 185:6577) -->
        <button 
          @click.stop="editorStore.removePage(pageIndex)"
          :disabled="editorStore.pages.length <= 1"
          class="flex items-center justify-center rounded-full size-[26px] cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed apple-press"
          :class="isDark ? 'hover:bg-red-500/20 hover:text-red-400 text-white' : 'hover:bg-red-50 hover:text-red-600 text-[#111111]'"
          :title="pick('Remove page', 'Hapus halaman')"
          data-node-id="185:6577"
          data-name="Button"
        >
          <Trash2 class="w-[13px] h-[13px] stroke-[1.7]" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEditorStore, inferPageName } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { Copy, Trash2 } from 'lucide-vue-next';
import MobileArtboard from './MobileArtboard.vue';
import type { ActivationPage } from '../../types/editor.ts';

const props = defineProps<{
  page: ActivationPage;
  pageIndex: number;
  isSelected: boolean;
}>();

const emit = defineEmits<{
  (e: 'select', index: number): void;
  (e: 'open-edit', index: number): void;
}>();

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick, isId } = useI18n();
const isDark = computed(() => themeStore.isDark);

const isDraggingThis = computed(() => {
  return editorStore.draggedPageIndex === props.pageIndex;
});

const isDragOver = computed(() => {
  return (
    editorStore.dragOverPageIndex === props.pageIndex &&
    editorStore.draggedPageIndex !== null &&
    editorStore.draggedPageIndex !== props.pageIndex
  );
});

const isDropBefore = computed(() => {
  if (editorStore.draggedPageIndex === null) return true;
  return editorStore.draggedPageIndex > props.pageIndex;
});

function handleDragStart(e: DragEvent) {
  if (e.dataTransfer) {
    e.dataTransfer.setData('text/plain', String(props.pageIndex));
    e.dataTransfer.effectAllowed = 'move';
  }
  editorStore.draggedPageIndex = props.pageIndex;
}

function handleDragOver(e: DragEvent) {
  if (editorStore.draggedPageIndex !== null) {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
    }
    if (editorStore.dragOverPageIndex !== props.pageIndex) {
      editorStore.dragOverPageIndex = props.pageIndex;
    }
  }
}

function handleDragEnter(_e: DragEvent) {
  if (editorStore.draggedPageIndex !== null) {
    editorStore.dragOverPageIndex = props.pageIndex;
  }
}

function handleDrop(e: DragEvent) {
  e.preventDefault();
  const fromIndex = editorStore.draggedPageIndex ?? (e.dataTransfer ? parseInt(e.dataTransfer.getData('text/plain'), 10) : null);
  if (fromIndex !== null && !isNaN(fromIndex) && fromIndex !== props.pageIndex) {
    editorStore.movePage(fromIndex, props.pageIndex);
  }
  editorStore.draggedPageIndex = null;
  editorStore.dragOverPageIndex = null;
}

function handleDragEnd() {
  editorStore.draggedPageIndex = null;
  editorStore.dragOverPageIndex = null;
}

function handleSelect() {
  emit('select', props.pageIndex);
}

function handleDoubleClick() {
  emit('open-edit', props.pageIndex);
}
</script>
