<template>
  <div 
    v-if="isOpen"
    class="editor-liquid-dock fixed left-[calc(50%+1px)] bottom-[84px] z-[60] select-none content-stretch flex gap-[5px] items-center p-[5px] rounded-full transition-all animate-apple-pop-center font-sans"
    :class="isDark ? 'is-dark' : ''"
    data-node-id="71:50"
    data-name="Quick Add Container"
  >
    <!-- 1. Add Block Button -->
    <button 
      type="button"
      @click="$emit('select-widget')"
      class="flex gap-[7px] h-[34px] items-center justify-center px-[13px] rounded-full shrink-0 apple-press cursor-pointer transition-all duration-150"
      :class="isDark
        ? 'text-[#e5e5e5] hover:text-white hover:bg-white/[0.11] active:bg-white/[0.16]'
        : 'text-[#111111] hover:bg-black/[0.06] active:bg-black/[0.10]'"
    >
      <LayoutGrid class="w-[14.5px] h-[14.5px] stroke-[1.7] shrink-0" />
      <span class="text-[12px] leading-[16px] font-medium whitespace-nowrap">
        {{ pick('Add Block', 'Tambah Blok') }}
      </span>
    </button>

    <!-- 2. Gallery Button -->
    <button 
      type="button"
      @click="$emit('select-media')"
      class="flex gap-[7px] h-[34px] items-center justify-center px-[13px] rounded-full shrink-0 apple-press cursor-pointer transition-all duration-150"
      :class="isDark
        ? 'text-[#e5e5e5] hover:text-white hover:bg-white/[0.11] active:bg-white/[0.16]'
        : 'text-[#111111] hover:bg-black/[0.06] active:bg-black/[0.10]'"
    >
      <ImageIcon class="w-[14.5px] h-[14.5px] stroke-[1.7] shrink-0" />
      <span class="text-[12px] leading-[16px] font-medium whitespace-nowrap">
        {{ pick('Gallery', 'Galeri') }}
      </span>
    </button>

    <div
      class="w-[0.5px] h-[16px] shrink-0 mx-[1px]"
      :class="isDark ? 'bg-white/[0.14]' : 'bg-black/[0.10]'"
    />

    <!-- 3. Use Template Button (Coming Soon) -->
    <div 
      class="flex gap-[6px] h-[34px] items-center justify-center px-[11px] rounded-full shrink-0 opacity-50 cursor-not-allowed select-none"
      :class="isDark ? 'text-white/60' : 'text-neutral-500'"
      :title="pick('Templates are coming soon', 'Koleksi template segera hadir')"
    >
      <LayoutTemplate class="w-[14px] h-[14px] stroke-[1.6] shrink-0" />
      <span class="text-[12px] leading-[16px] font-medium whitespace-nowrap">
        {{ pick('Use Template', 'Pakai Template') }}
      </span>
      <span
        class="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full font-medium"
        :class="isDark ? 'bg-white/10 text-white/70' : 'bg-black/[0.06] text-neutral-600'"
      >
        {{ pick('Soon', 'Segera') }}
      </span>
    </div>

    <!-- 4. Request New Block Button -->
    <button 
      type="button"
      @click="$emit('select-request-widget')"
      class="flex gap-[7px] h-[34px] items-center justify-center px-[13px] rounded-full shrink-0 apple-press cursor-pointer transition-all duration-150"
      :class="isDark
        ? 'text-[#e5e5e5] hover:text-white hover:bg-white/[0.11] active:bg-white/[0.16]'
        : 'text-[#111111] hover:bg-black/[0.06] active:bg-black/[0.10]'"
    >
      <Sparkles class="w-[14px] h-[14px] stroke-[1.7] shrink-0" />
      <span class="text-[12px] leading-[16px] font-medium whitespace-nowrap">
        {{ pick('Request Block', 'Minta Blok') }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { LayoutGrid, Image as ImageIcon, LayoutTemplate, Sparkles } from 'lucide-vue-next';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'select-widget'): void;
  (e: 'select-media'): void;
  (e: 'select-new-page'): void;
  (e: 'select-request-widget'): void;
}>();

const themeStore = useThemeStore();
const { pick } = useI18n();
const isDark = computed(() => themeStore.isDark);
</script>
