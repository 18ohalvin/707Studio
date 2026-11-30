<template>
  <div class="w-full flex flex-col items-center gap-2.5 select-none">
    <!-- Centered Exact 393 × 852 Canvas Artboard (104px × 225px, sharp 0px edges like MobileArtboard) -->
    <button
      type="button"
      :disabled="!active"
      @click="active && replay()"
      class="group relative w-[104px] h-[225px] rounded-[1px] border-[0.5px] overflow-hidden flex flex-col justify-between text-left bg-[#f5f5f5] transition-all duration-200"
      :class="[
        dark
          ? 'border-white/[0.16] shadow-[0_10px_28px_rgba(0,0,0,0.5)]'
          : 'border-black/15 shadow-[0_8px_22px_rgba(0,0,0,0.1)]',
        active ? 'cursor-pointer hover:scale-[1.015]' : 'cursor-default opacity-65'
      ]"
      :title="active ? pick('Click to replay preview', 'Klik untuk ulang pratinjau') : pick('Turn on to preview', 'Aktifkan untuk melihat pratinjau')"
    >
      <!-- 707 Brand Header Bar -->
      <div class="h-[16px] px-2 border-b-[0.5px] border-black/[0.08] bg-white flex items-center justify-center shrink-0">
        <span class="w-4.5 h-[2px] bg-black/80" />
      </div>

      <!-- Real 707 Canvas Widget Wireframe Stack -->
      <div class="flex-1 flex flex-col gap-[8px] pt-[7px] pb-[7px] px-[7px]">
        <!-- Sharp 0px Editorial Hero Media Banner -->
        <div class="w-full h-[48px] bg-black/[0.08] border-[0.5px] border-black/[0.06] shrink-0" />

        <!-- Editorial Headline + Subtitle -->
        <div class="flex flex-col gap-[3px] px-[1px]">
          <div class="w-4/5 h-[3.5px] bg-black/75" />
          <div class="w-3/5 h-[2px] bg-black/25" />
        </div>

        <!-- 707 Minimalist Underline RegistrationForm Fields -->
        <div class="flex flex-col gap-[7px] px-[1px] pt-[2px]">
          <div class="border-b-[0.5px] border-black/35 pb-[2.5px]">
            <span class="block w-1/2 h-[2px] bg-black/20" />
          </div>
          <div class="border-b-[0.5px] border-black/35 pb-[2.5px]">
            <span class="block w-2/3 h-[2px] bg-black/20" />
          </div>
          <div class="border-b-[0.5px] border-black/35 pb-[2.5px]">
            <span class="block w-2/5 h-[2px] bg-black/20" />
          </div>
        </div>
      </div>

      <!-- Real 707 Edge-to-Edge Sharp 0px Sticky Bottom CTA -->
      <div class="h-[16px] w-full bg-[#111111] flex items-center justify-center shrink-0">
        <span class="w-7 h-[2px] bg-white/85" />
      </div>

      <!-- Frosted Dim Backdrop -->
      <div
        class="absolute inset-0 bg-black/30 backdrop-blur-[1px] pointer-events-none transition-opacity duration-300"
        :class="[
          active ? 'opacity-100 sheet-backdrop-in' : 'opacity-20',
          replaying ? 'is-replaying' : ''
        ]"
      />

      <!-- Replay micro icon on hover -->
      <span
        v-if="active"
        class="absolute top-1.5 right-1.5 z-20 size-4 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150"
      >
        <RotateCcw class="w-2.5 h-2.5" />
      </span>

      <!-- Live 707 Sticky Bottom Modal (matches MobileArtboard Bottom Modal Popup) -->
      <div
        class="absolute inset-x-0 bottom-0 z-10 rounded-t-[9px] bg-white/95 backdrop-blur-xl border-t border-white/80 text-[#111111] px-[8px] pt-[8px] pb-[9px] shadow-[0_-6px_18px_rgba(0,0,0,0.18)] flex flex-col gap-[3.5px] transition-all duration-300"
        :class="[
          active ? 'sheet-card-active' : 'translate-y-[8px] opacity-80',
          replaying ? 'is-replaying' : ''
        ]"
      >
        <div
          v-if="badge"
          class="font-mono text-[5.5px] leading-[7px] uppercase tracking-wider text-[#0D72CB] font-medium truncate"
        >
          {{ badge }}
        </div>
        <div class="font-707 text-[7.8px] font-medium leading-[9.5px] tracking-tight text-black line-clamp-2 break-words">
          {{ displayTitle }}
        </div>
        <p class="font-707 text-[6.2px] leading-[8.2px] text-neutral-600 line-clamp-3 break-words">
          {{ displayMessage }}
        </p>
        <div class="font-707 text-[5.4px] leading-[7px] text-neutral-400 pt-[3.5px] mt-[1.5px] border-t-[0.5px] border-black/10 truncate">
          {{ footerText }}
        </div>
      </div>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RotateCcw } from 'lucide-vue-next';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const props = withDefaults(defineProps<{
  active?: boolean;
  title?: string;
  message?: string;
  badge?: string;
  footerText?: string;
  previewKey?: string;
  dark?: boolean;
}>(), {
  active: false,
  title: '',
  message: '',
  badge: '',
  footerText: 'Existing passes remain active.',
  previewKey: '',
  dark: false
});

const displayTitle = computed(() =>
  props.title?.trim() || 'Registration Paused'
);

const displayMessage = computed(() =>
  props.message?.trim() || 'Registration is temporarily paused. Existing passes remain active.'
);

const replaying = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

function replay() {
  replaying.value = false;
  if (timer) clearTimeout(timer);
  requestAnimationFrame(() => {
    replaying.value = true;
    timer = setTimeout(() => {
      replaying.value = false;
    }, 560);
  });
}

// Automatically play the slide-up animation when activated or when switching preview mode/tab
watch(() => [props.active, props.previewKey] as const, ([nextActive, nextKey], [prevActive, prevKey]) => {
  if (nextActive && (!prevActive || nextKey !== prevKey)) {
    replay();
  }
});
</script>

<style scoped>
.sheet-card-active {
  transform: translateY(0%);
  opacity: 1;
}
.sheet-card-active.is-replaying {
  animation: sheetSlideReplay 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.sheet-backdrop-in.is-replaying {
  animation: backdropFadeReplay 0.4s ease-out both;
}

@keyframes sheetSlideReplay {
  0% { transform: translateY(100%); opacity: 0.25; }
  100% { transform: translateY(0%); opacity: 1; }
}
@keyframes backdropFadeReplay {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .sheet-card-active.is-replaying, .sheet-backdrop-in.is-replaying {
    animation: none !important;
  }
}
</style>
