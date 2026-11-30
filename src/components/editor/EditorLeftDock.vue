<template>
  <!-- Left Bottom Workspace Mode Switcher (707 AI APP v2.5 Apple Liquid Glass Dock) -->
  <div
    v-if="!editorStore.isTemplateMode"
    class="editor-liquid-dock hidden sm:flex fixed left-[12px] sm:left-[16px] bottom-[16px] md:bottom-[20px] z-[60] select-none items-center p-[5px] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] font-sans"
    :class="isDark ? 'is-dark' : ''"
  >
    <!-- Project Mode Segmented Pill: Design | Campaign Hub (Equal-Width Symmetric Tabs) -->
    <div
      class="grid grid-cols-2 items-center p-[2px] rounded-full h-[40px]"
      :class="isDark ? 'bg-white/[0.06]' : 'bg-black/[0.045]'"
      role="tablist"
      aria-label="Project workspace mode"
    >
      <button
        type="button"
        role="tab"
        aria-selected="true"
        class="h-[36px] w-[84px] rounded-full inline-flex items-center justify-center gap-[5px] text-[12px] font-medium tracking-[-0.01em] cursor-default transition-all"
        :class="isDark
          ? 'bg-white text-[#09090b] shadow-[0_2px_10px_rgba(0,0,0,0.45)]'
          : 'bg-[#111111] text-white shadow-[0_2px_10px_rgba(0,0,0,0.18)]'"
      >
        <PenTool class="w-[13px] h-[13px] stroke-[1.8]" />
        <span>{{ pick('Design', 'Desain') }}</span>
      </button>

      <div class="relative flex items-center justify-center apple-dock-item !w-[84px] !h-[36px]">
        <span class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
          {{ pick('Campaign Hub · guests, rules & scanner', 'Campaign Hub · tamu, aturan & scanner') }}
        </span>
        <button
          type="button"
          role="tab"
          aria-selected="false"
          @click="openCampaignHub"
          class="group h-[36px] w-full rounded-full inline-flex items-center justify-center gap-[5px] text-[12px] font-medium tracking-[-0.01em] cursor-pointer apple-press transition-all duration-150 border-[0.5px] border-transparent"
          :class="isDark
            ? 'text-white/75 hover:text-white hover:bg-[#2d2d2d] active:bg-[#383838] hover:border-white/[0.14] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_6px_16px_rgba(0,0,0,0.48)]'
            : 'text-[#525252] hover:text-[#111111] hover:bg-[#ebebee] active:bg-[#e1e1e5] hover:border-black/10 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(0,0,0,0.10)]'"
        >
          <BarChart2 class="w-[13.5px] h-[13.5px] stroke-[1.75] transition-transform duration-200 group-hover:scale-105" />
          <span>Hub</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { PenTool, BarChart2 } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const router = useRouter();
const editorStore = useEditorStore();
const themeStore = useThemeStore();

const isDark = computed(() => themeStore.isDark);

async function openCampaignHub() {
  await editorStore.flushPendingSave();
  router.push({
    path: '/hub',
    query: editorStore.currentProjectId ? { project: editorStore.currentProjectId } : {}
  });
}
</script>
