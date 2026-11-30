<template>
  <!-- Center Bottom Toolbar Container (707 AI APP v2.5 Apple Liquid Glass Dock) -->
  <div 
    class="editor-liquid-dock fixed left-1/2 -translate-x-1/2 bottom-[16px] md:bottom-[20px] z-[60] select-none flex gap-[4px] items-center p-[5px] apple-dock-shelf transition-colors duration-200"
    :class="isDark ? 'is-dark' : ''"
    style="transform: translateX(-50%);"
  >
    <!-- 1. Plus / Add Block Button (Editors & Owners Only) -->
    <div v-if="!editorStore.isReadOnlyViewer" class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item">
      <span v-if="!isLevel2Active" class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ pick('Add Block', 'Tambah Blok') }}
      </span>

      <button 
        type="button"
        @click="editorStore.toggleWidgetSidebar()"
        :class="dockBtnClass(editorStore.isWidgetSidebarOpen)"
        class="flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :aria-label="pick('Add Block', 'Tambah Blok')"
      >
        <div class="relative shrink-0 size-[18px] transition-transform duration-200">
          <img 
            :alt="pick('Add', 'Tambah')" 
            class="absolute block inset-0 max-w-none size-full transition-all duration-200" 
            :class="[
              dockIconFilter(editorStore.isWidgetSidebarOpen),
              editorStore.isWidgetSidebarOpen ? 'rotate-45' : 'rotate-0'
            ]"
            :src="FIGMA_ASSETS.addIcon" 
          />
        </div>
      </button>
    </div>

    <!-- 2. Media Gallery Tool Button (Editors & Owners Only) -->
    <div v-if="!editorStore.isReadOnlyViewer" class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item">
      <span v-if="!isLevel2Active" class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ pick('Gallery', 'Galeri') }}
      </span>

      <button 
        type="button"
        @click="toggleMediaGallery"
        :class="dockBtnClass(editorStore.isMediaGalleryOpen)"
        class="flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :aria-label="pick('Gallery', 'Galeri')"
      >
        <div class="relative shrink-0 size-[18px] flex items-center justify-center">
          <ImageIcon class="w-[17px] h-[17px] stroke-[1.65]" />
        </div>
      </button>
    </div>

    <!-- 3. Layers Tool Button (Editors & Owners Only) -->
    <div v-if="!editorStore.isReadOnlyViewer" class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item">
      <span v-if="!isLevel2Active" class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ pick('Pages & Layers', 'Halaman & Lapisan') }}
      </span>

      <button 
        type="button"
        @click="$emit('toggle-layers')"
        :class="dockBtnClass(editorStore.isLayersOpen)"
        class="flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :aria-label="pick('View Pages & Layers', 'Lihat Halaman & Lapisan')"
      >
        <div class="relative shrink-0 size-[18px] transition-transform duration-200">
          <img 
            :alt="pick('Layers', 'Lapisan')" 
            class="absolute block inset-0 max-w-none size-full transition-all duration-200" 
            :class="dockIconFilter(editorStore.isLayersOpen)"
            :src="FIGMA_ASSETS.layersIcon" 
          />
        </div>
      </button>
    </div>

    <!-- 4. Figma-Style Live Comment Pin Mode Button (C) — Available to Owner, Editor & Viewer -->
    <div
      v-if="!editorStore.isTemplateMode"
      class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item"
    >
      <span v-if="!isLevel2Active" class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
        {{ editorStore.isCommentMode ? pick('Exit comments (Esc)', 'Tutup komentar (Esc)') : pick('Comment (C)', 'Komentar (C)') }}
      </span>

      <button
        type="button"
        @click="editorStore.toggleCommentMode()"
        :class="dockBtnClass(editorStore.isCommentMode || editorStore.isCommentsPanelOpen)"
        class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :aria-label="pick('Toggle comment mode', 'Aktifkan mode komentar')"
      >
        <MessageCircle class="w-[17px] h-[17px] stroke-[1.7]" />
        <span
          v-if="editorStore.openCommentCount > 0 && !(editorStore.isCommentMode || editorStore.isCommentsPanelOpen)"
          class="absolute -top-[1px] -right-[1px] min-w-[16px] h-[16px] px-1 rounded-full border-[1.5px] text-[9px] font-semibold flex items-center justify-center leading-none pointer-events-none"
          :class="isDark ? 'bg-[#f5f5f5] text-[#111111] border-[#1d1d1d]' : 'bg-[#171717] text-white border-white'"
        >
          {{ editorStore.openCommentCount > 9 ? '9+' : editorStore.openCommentCount }}
        </span>
      </button>
    </div>

    <!-- 5. Mobile-Only: 1-Tap Zoom Toggle (Fit / 100%) -->
    <div 
      class="sm:hidden flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item"
    >
      <button 
        type="button"
        @click="editorStore.toggleFitOr100()"
        :class="dockBtnClass(false)"
        class="flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200"
        :title="Math.abs(editorStore.zoomLevel - 100) < 5 ? pick('Fit to screen', 'Paskan ke layar') : pick('Zoom 100%', 'Perbesar 100%')"
      >
        <Maximize2 v-if="Math.abs(editorStore.zoomLevel - 100) < 5" class="w-4 h-4" />
        <Minimize2 v-else class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { FIGMA_ASSETS } from '../../constants/figmaAssets.ts';
import { Image as ImageIcon, Maximize2, Minimize2, MessageCircle } from 'lucide-vue-next';

defineEmits<{
  (e: 'toggle-layers'): void;
  (e: 'toggle-pages'): void;
}>();

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick } = useI18n();
const isDark = computed(() => themeStore.isDark);

const isLevel2Active = computed(() => editorStore.isAddMenuOpen);

function dockBtnClass(active: boolean) {
  if (active) {
    return isDark.value
      ? 'bg-white text-[#09090b] shadow-[0_4px_16px_rgba(0,0,0,0.45)]'
      : 'bg-[#111111] text-white shadow-[0_4px_16px_rgba(0,0,0,0.22)]';
  }
  return isDark.value
    ? 'bg-transparent border-[0.5px] border-transparent hover:bg-[#2d2d2d] active:bg-[#383838] hover:border-white/14 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_6px_16px_rgba(0,0,0,0.48)] text-white/90 hover:text-white'
    : 'bg-transparent border-[0.5px] border-transparent hover:bg-[#ebebee] active:bg-[#e1e1e5] hover:border-black/10 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(0,0,0,0.10)] text-[#111111]';
}

function dockIconFilter(active: boolean) {
  if (isDark.value) {
    return active ? 'brightness-0' : 'brightness-0 invert';
  }
  return active ? 'brightness-0 invert' : 'brightness-0';
}

function toggleMediaGallery() {
  if (editorStore.isMediaGalleryOpen) {
    editorStore.closeMediaGallery();
  } else {
    editorStore.openMediaGallery('addNewMedia');
  }
}
</script>
