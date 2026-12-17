<template>
  <div
    ref="trackRef"
    class="slide-confirm-button relative w-full h-[54px] rounded-full overflow-hidden select-none touch-none border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
    :class="[
      disabled
        ? 'bg-[#e6e6e6] border-black/10 opacity-50 cursor-not-allowed'
        : confirmed
          ? 'bg-[#0D72CB] border-[#0D72CB] shadow-[0_8px_28px_rgba(13,114,203,0.42)]'
          : 'bg-[#e6e6e6] border-black/10'
    ]"
    data-name="Slide Confirm Button"
  >
    <!-- Black -> 707 Blue Liquid Bloom Fill -->
    <div
      class="absolute inset-y-0 left-0 rounded-full pointer-events-none"
      :style="{
        width: confirmed ? '100%' : `${knobSize + offsetPx}px`,
        background: confirmed
          ? '#0D72CB'
          : `linear-gradient(90deg, #000000 0%, ${progress > 0.65 ? '#0D72CB' : '#111111'} 100%)`,
        transition: isDragging ? 'none' : 'width 420ms cubic-bezier(0.22, 1, 0.36, 1), background 500ms ease'
      }"
    />

    <!-- Centered Label -->
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none px-[58px]">
      <span
        class="font-707 font-medium text-[12px] uppercase tracking-[0.07em] truncate transition-all duration-300"
        :class="confirmed || progress > 0.45 ? 'text-white' : 'text-black/75'"
      >
        {{ confirmed ? confirmedLabel : label }}
      </span>
    </div>

    <!-- Draggable Circular Thumb -->
    <div
      @pointerdown.stop="onPointerDown"
      @pointermove.stop="onPointerMove"
      @pointerup.stop="onPointerUp"
      @pointercancel.stop="onPointerUp"
      class="absolute top-[4px] left-[4px] size-[46px] rounded-full flex items-center justify-center shadow-[0_3px_12px_rgba(0,0,0,0.22)] z-10"
      :class="[
        disabled ? 'bg-black/45 text-white cursor-not-allowed' : (confirmed ? 'bg-white text-[#0D72CB] cursor-default' : 'bg-black text-white cursor-grab active:cursor-grabbing')
      ]"
      :style="{
        transform: `translate3d(${offsetPx}px, 0, 0)`,
        transition: isDragging ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), background-color 420ms ease, color 420ms ease'
      }"
    >
      <Check v-if="confirmed" class="size-[20px] stroke-[2.5]" />
      <ChevronRight v-else class="size-[20px] stroke-[2.2]" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { ChevronRight, Check } from 'lucide-vue-next';

const props = withDefaults(defineProps<{
  label?: string;
  confirmedLabel?: string;
  disabled?: boolean;
  interactive?: boolean;
}>(), {
  label: 'SLIDE TO CONTINUE',
  confirmedLabel: 'CONFIRMED',
  disabled: false,
  interactive: true
});

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'disabled-tap'): void;
}>();

const trackRef = ref<HTMLElement | null>(null);
const knobSize = 54;
const offsetPx = ref(0);
const isDragging = ref(false);
const confirmed = ref(false);
let activePointerId: number | null = null;
let startClientX = 0;
let maxTravel = 240;
let zoomScale = 1;

const progress = computed(() => {
  if (maxTravel <= 0) return 0;
  return Math.max(0, Math.min(1, offsetPx.value / maxTravel));
});

function measureTrack() {
  const el = trackRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const layoutW = el.offsetWidth || rect.width || 320;
  zoomScale = layoutW > 0 && rect.width > 0 ? rect.width / layoutW : 1;
  maxTravel = Math.max(120, layoutW - 54);
}

function onPointerDown(e: PointerEvent) {
  if (!props.interactive) return;
  if (props.disabled) {
    emit('disabled-tap');
    return;
  }
  if (confirmed.value) return;
  measureTrack();
  isDragging.value = true;
  activePointerId = e.pointerId;
  startClientX = e.clientX;
  try {
    (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
  } catch { /* ignore */ }
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging.value || confirmed.value) return;
  if (activePointerId !== null && e.pointerId !== activePointerId) return;
  const deltaCss = (e.clientX - startClientX) / (zoomScale || 1);
  offsetPx.value = Math.max(0, Math.min(maxTravel, deltaCss));
}

function onPointerUp(e: PointerEvent) {
  if (!isDragging.value) return;
  if (activePointerId !== null && e.pointerId !== activePointerId) return;
  isDragging.value = false;
  activePointerId = null;

  if (progress.value >= 0.78) {
    offsetPx.value = maxTravel;
    confirmed.value = true;
    setTimeout(() => {
      emit('confirm');
      setTimeout(() => {
        confirmed.value = false;
        offsetPx.value = 0;
      }, 450);
    }, 340);
  } else {
    offsetPx.value = 0;
  }
}
</script>
