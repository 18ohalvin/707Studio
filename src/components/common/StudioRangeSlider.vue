<template>
  <div
    class="studio-thin-slider relative flex items-center w-full h-[20px] select-none group"
    :class="isDark ? 'is-dark' : 'is-light'"
  >
    <!-- Ultra-thin 0.5px Unselected Track -->
    <div
      class="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[0.5px] rounded-full transition-colors"
      :class="isDark ? 'bg-white/[0.22]' : 'bg-black/[0.20]'"
    />

    <!-- Selected Left-Side 0.75px 707 Blue Track with Subtle Ambience Shimmer -->
    <div
      class="studio-thin-slider-fill pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-[0.75px] rounded-full"
      :class="isDark ? 'is-dark' : 'is-light'"
      :style="{ width: `${percent}%` }"
    />

    <!-- Native Accessible Range Input (Transparent Track, Crisp Precision Thumb) -->
    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      :aria-label="ariaLabel"
      @input="onInput"
      class="studio-thin-slider-input relative z-10 w-full h-[20px] m-0 p-0 cursor-pointer"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useThemeStore } from '../../stores/themeStore.ts';

const props = withDefaults(defineProps<{
  modelValue: number;
  min?: number;
  max?: number;
  step?: number;
  ariaLabel?: string;
}>(), {
  min: 0,
  max: 100,
  step: 1,
  ariaLabel: 'Range slider'
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
}>();

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);

const percent = computed(() => {
  const span = props.max - props.min;
  if (span <= 0) return 0;
  const clamped = Math.min(props.max, Math.max(props.min, props.modelValue));
  return ((clamped - props.min) / span) * 100;
});

function onInput(e: Event) {
  const val = Number((e.target as HTMLInputElement).value);
  emit('update:modelValue', val);
}
</script>

<style scoped>
@keyframes studioSliderAmbience {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.studio-thin-slider-fill {
  background: linear-gradient(90deg, #0D72CB 0%, #4FA3EB 48%, #0D72CB 100%);
  background-size: 220% 100%;
  animation: studioSliderAmbience 3.4s ease-in-out infinite;
  box-shadow: 0 0 6px rgba(13, 114, 203, 0.42), 0 0 2px rgba(79, 163, 235, 0.35);
}

.studio-thin-slider-fill.is-dark {
  background: linear-gradient(90deg, #0D72CB 0%, #4FA3EB 48%, #76B8F1 100%);
  background-size: 220% 100%;
  box-shadow: 0 0 8px rgba(13, 114, 203, 0.55), 0 0 2px rgba(79, 163, 235, 0.45);
}

.studio-thin-slider-input {
  -webkit-appearance: none;
  appearance: none;
  background: transparent !important;
  border: none !important;
  outline: none;
}

.studio-thin-slider-input::-webkit-slider-runnable-track {
  -webkit-appearance: none;
  height: 0.5px;
  background: transparent !important;
  border: none !important;
}

.studio-thin-slider-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  background: #ffffff;
  border: 0.75px solid rgba(13, 114, 203, 0.55);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.65);
  margin-top: -5.75px;
  transition: transform 0.14s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.14s ease, border-color 0.14s ease;
}

.studio-thin-slider-input:hover::-webkit-slider-thumb {
  transform: scale(1.16);
  border-color: #0D72CB;
  box-shadow: 0 1px 5px rgba(13, 114, 203, 0.35), 0 0 8px rgba(79, 163, 235, 0.28);
}

.studio-thin-slider-input:active::-webkit-slider-thumb {
  transform: scale(1.04);
  border-color: #0D72CB;
}

.studio-thin-slider-input::-moz-range-track {
  height: 0.5px;
  background: transparent !important;
  border: none !important;
}

.studio-thin-slider-input::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  background: #ffffff;
  border: 0.75px solid rgba(13, 114, 203, 0.55);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}
</style>
