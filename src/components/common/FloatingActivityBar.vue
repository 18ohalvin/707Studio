<template>
  <Transition name="activity-pill-fade">
    <div
      v-if="primary"
      class="fixed top-[56px] left-[14px] sm:left-[24px] z-[92] pointer-events-none select-none font-sans"
      role="status"
      aria-live="polite"
    >
      <div
        class="relative overflow-hidden rounded-[14px] backdrop-blur-2xl border-[0.5px] px-[13px] pt-[9px] pb-[11px] min-w-[208px] max-w-[312px] flex items-center justify-between gap-[10px] transition-all duration-200"
        :class="isDark
          ? 'bg-[#1c1c1e]/88 border-white/[0.15] text-[#f5f5f5] shadow-[0_14px_36px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,255,255,0.12)]'
          : 'bg-white/88 border-black/[0.09] text-[#111111] shadow-[0_12px_32px_rgba(0,0,0,0.11),inset_0_1px_0_rgba(255,255,255,0.95)]'"
      >
        <!-- Left: 707 Orbital Stippled Mini-Orb (Active) / Check (Done) / Alert (Error) -->
        <div class="relative size-[18px] shrink-0 flex items-center justify-center" aria-hidden="true">
          <template v-if="primary.tone === 'done'">
            <span
              class="size-[16px] rounded-full flex items-center justify-center animate-apple-scale"
              :class="isDark ? 'bg-[#3B9BF0]/20 text-[#60A5FA]' : 'bg-[#0D72CB]/12 text-[#0D72CB]'"
            >
              <Check class="w-[10.5px] h-[10.5px] stroke-[2.75]" />
            </span>
          </template>
          <template v-else-if="primary.tone === 'error'">
            <span class="size-[16px] rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center">
              <AlertCircle class="w-[11px] h-[11px] stroke-[2.25]" />
            </span>
          </template>
          <template v-else>
            <!-- Miniature 707 Stippled Orbital Halo + Luminous Blue Core -->
            <span class="activity-orbital-ring absolute inset-0 rounded-full" />
            <span
              class="size-[5.5px] rounded-full transition-transform duration-300"
              :class="isDark ? 'bg-[#60A5FA] shadow-[0_0_8px_rgba(96,165,250,0.85)]' : 'bg-[#0D72CB] shadow-[0_0_7px_rgba(13,114,203,0.55)]'"
            />
          </template>
        </div>

        <!-- Middle: Activity Copy & Optional Metadata Detail -->
        <div class="flex-1 min-w-0 flex items-baseline gap-[6px]">
          <span class="text-[12px] font-medium leading-[15px] tracking-[-0.01em] truncate">
            {{ primary.label }}
          </span>
          <span
            v-if="primary.detail"
            class="text-[10.5px] font-normal leading-[14px] tabular-nums shrink-0"
            :class="isDark ? 'text-white/45' : 'text-black/45'"
          >
            {{ primary.detail }}
          </span>
        </div>

        <!-- Right: Determinate Progress Percentage or Concurrent Queue Count -->
        <div class="flex items-center gap-[5px] shrink-0">
          <span
            v-if="hasProgress"
            class="text-[11px] font-semibold leading-none tabular-nums"
            :class="isDark ? 'text-[#60A5FA]' : 'text-[#0D72CB]'"
          >
            {{ Math.round(primary.progress!) }}%
          </span>
          <span
            v-if="extraCount > 0"
            class="px-[5px] py-[2px] rounded-full text-[9.5px] font-semibold leading-none tabular-nums"
            :class="isDark ? 'bg-white/[0.10] text-white/75' : 'bg-black/[0.06] text-black/60'"
          >
            +{{ extraCount }}
          </span>
        </div>

        <!-- Bottom Integrated 707 Luminous Progress Track -->
        <div
          class="absolute bottom-0 inset-x-0 h-[2.5px] overflow-hidden"
          :class="isDark ? 'bg-white/[0.07]' : 'bg-black/[0.06]'"
        >
          <div
            v-if="hasProgress || primary.tone === 'done'"
            class="h-full transition-[width] duration-200 ease-out"
            :class="primary.tone === 'error'
              ? 'bg-rose-500'
              : (isDark ? 'bg-[#3B9BF0]' : 'bg-[#0D72CB]')"
            :style="{
              width: `${primary.tone === 'done' ? 100 : Math.max(6, Math.min(100, Number(primary.progress) || 0))}%`,
              boxShadow: primary.tone === 'error' ? 'none' : '0 0 8px rgba(13, 114, 203, 0.5)'
            }"
          />
          <div
            v-else
            class="activity-indeterminate-beam h-full w-[42%]"
            :class="primary.tone === 'error'
              ? 'bg-rose-500'
              : (isDark ? 'bg-[#3B9BF0]' : 'bg-[#0D72CB]')"
          />
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Check, AlertCircle } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);

const primary = computed(() => {
  const list = editorStore.activities;
  if (!list.length) return null;
  // Prioritize active in-progress upload/setup tasks ahead of briefly dwelling 'done' states
  const active = list.find(item => item.tone !== 'done');
  return active || list[list.length - 1];
});

const extraCount = computed(() => Math.max(0, editorStore.activities.length - 1));
const hasProgress = computed(() =>
  primary.value?.progress !== null &&
  primary.value?.progress !== undefined &&
  Number.isFinite(primary.value.progress) &&
  primary.value.tone !== 'done'
);
</script>

<style scoped>
.activity-orbital-ring {
  border: 1.5px dashed #0D72CB;
  opacity: 0.85;
  animation: activitySpin 1.35s linear infinite;
}

.activity-indeterminate-beam {
  box-shadow: 0 0 8px rgba(13, 114, 203, 0.45);
  animation: activitySlide 1.25s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

@keyframes activitySpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes activitySlide {
  0% { transform: translateX(-115%); }
  100% { transform: translateX(260%); }
}

.activity-pill-fade-enter-active,
.activity-pill-fade-leave-active {
  transition: opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.activity-pill-fade-enter-from,
.activity-pill-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}
</style>
