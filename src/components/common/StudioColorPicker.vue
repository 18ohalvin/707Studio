<template>
  <div class="w-full flex flex-col gap-[10px] select-none">
    <!-- Top Bar: Live Color Swatch + Editable HEX Code Input + Spectrum Toggle -->
    <div class="flex items-center gap-[8px] w-full">
      <button
        type="button"
        @click="isExpanded = !isExpanded"
        class="relative size-[36px] rounded-[8px] shrink-0 border border-black/15 shadow-xs cursor-pointer overflow-hidden transition-transform active:scale-95"
        :style="{ backgroundColor: normalizedColor }"
        :title="isExpanded ? 'Hide color spectrum' : 'Open color spectrum'"
      >
        <span
          class="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-[8px] pointer-events-none"
        />
      </button>

      <div class="flex-1 min-w-0 border-[0.5px] border-[#aaa] focus-within:border-black flex h-[36px] items-center px-[10px] rounded-[8px] bg-white transition-colors gap-[4px]">
        <span class="font-mono text-[12px] text-neutral-400 select-none">#</span>
        <input
          type="text"
          :value="hexInputText"
          maxlength="7"
          spellcheck="false"
          autocomplete="off"
          placeholder="111111"
          @input="handleHexInput"
          @blur="commitHexInput"
          @keydown.enter.prevent="commitHexInput"
          class="w-full bg-transparent font-mono text-[12.5px] font-medium uppercase tracking-[0.04em] text-black focus:outline-none placeholder:text-neutral-300"
        />
      </div>

      <button
        type="button"
        @click="handleEyedropperPick"
        :disabled="isPickingColor"
        class="apple-glass-btn h-[36px] w-[36px] rounded-[8px] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
        :class="isPickingColor ? '!border-[#0D72CB] !text-[#0D72CB] bg-[#0D72CB]/10' : 'text-neutral-700'"
        title="Pick color from canvas or screen"
        aria-label="Pick color from canvas or screen"
      >
        <Pipette class="size-[14px]" />
      </button>

      <button
        type="button"
        @click="isExpanded = !isExpanded"
        class="apple-glass-btn h-[36px] w-[32px] rounded-[8px] flex items-center justify-center text-neutral-700 cursor-pointer shrink-0"
        :title="isExpanded ? 'Collapse spectrum' : 'Expand spectrum'"
        :aria-label="isExpanded ? 'Collapse spectrum' : 'Expand spectrum'"
      >
        <ChevronDown
          class="size-[13px] opacity-65 transition-transform duration-150"
          :class="isExpanded ? 'rotate-180' : ''"
        />
      </button>
    </div>

    <!-- Adobe-Style Interactive 2D Saturation/Brightness Canvas + Hue Spectrum Slider -->
    <div
      v-if="isExpanded"
      class="w-full flex flex-col gap-[10px] p-[10px] rounded-[10px] bg-neutral-50 border border-black/10"
    >
      <!-- 2D Saturation (X) × Brightness (Y) Interactive Field -->
      <div
        ref="svBoardRef"
        @pointerdown.prevent="startSvDrag"
        class="relative w-full h-[148px] rounded-[6px] overflow-hidden cursor-crosshair touch-none border border-black/10"
        :style="{ backgroundColor: pureHueHex }"
      >
        <!-- White → Transparent horizontal saturation gradient -->
        <div
          class="absolute inset-0 pointer-events-none"
          style="background: linear-gradient(to right, #ffffff 0%, rgba(255,255,255,0) 100%);"
        />
        <!-- Transparent → Black vertical brightness gradient -->
        <div
          class="absolute inset-0 pointer-events-none"
          style="background: linear-gradient(to bottom, rgba(0,0,0,0) 0%, #000000 100%);"
        />
        <!-- Adobe-style Circular Reticle Cursor -->
        <div
          class="absolute size-[14px] -ml-[7px] -mt-[7px] rounded-full border-[2px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45),0_2px_6px_rgba(0,0,0,0.35)] pointer-events-none"
          :style="{
            left: `${hsv.s}%`,
            top: `${100 - hsv.v}%`,
            backgroundColor: normalizedColor
          }"
        />
      </div>

      <!-- Full-Spectrum Hue Rail (0°–360°) -->
      <div class="flex items-center gap-[10px] w-full">
        <!-- Live Preview Chip -->
        <div
          class="size-[26px] rounded-[6px] shrink-0 border border-black/15 shadow-xs"
          :style="{ backgroundColor: normalizedColor }"
        />
        <div
          ref="hueRailRef"
          @pointerdown.prevent="startHueDrag"
          class="relative flex-1 h-[14px] rounded-full cursor-ew-resize touch-none border border-black/10"
          style="background: linear-gradient(to right, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%);"
        >
          <div
            class="absolute top-1/2 -translate-y-1/2 -ml-[8px] size-[16px] rounded-full bg-white border-[2px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35),0_2px_5px_rgba(0,0,0,0.28)] pointer-events-none"
            :style="{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: pureHueHex }"
          />
        </div>
      </div>

      <!-- Curated Quick Brand Swatches -->
      <div class="flex items-center justify-between gap-[6px] pt-[2px]">
        <button
          v-for="swatch in presets"
          :key="swatch"
          type="button"
          @click="selectPreset(swatch)"
          class="size-[22px] rounded-[5px] border cursor-pointer transition-transform hover:scale-110 active:scale-95"
          :class="normalizedColor === swatch ? 'ring-2 ring-[#0D72CB] ring-offset-1 border-black/25' : 'border-black/15'"
          :style="{ backgroundColor: swatch }"
          :title="swatch"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { ChevronDown, Pipette } from 'lucide-vue-next';
import { hexToHsv, hsvToHex, isValidHex, normalizeHex } from '../../utils/colorUtils.ts';
import { pickScreenColor } from '../../utils/screenEyeDropper.ts';

const props = withDefaults(defineProps<{
  modelValue?: string;
  defaultColor?: string;
  defaultOpen?: boolean;
  presets?: string[];
}>(), {
  defaultColor: '#111111',
  defaultOpen: true,
  presets: () => ['#111111', '#F2F2F2', '#FFFFFF', '#0D72CB', '#9B0707', '#1E3A2F', '#D97706', '#E8D5C4']
});

const emit = defineEmits<{
  (e: 'update:modelValue', hex: string): void;
}>();

const isExpanded = ref(props.defaultOpen);
const isPickingColor = ref(false);
const svBoardRef = ref<HTMLElement | null>(null);
const hueRailRef = ref<HTMLElement | null>(null);

const normalizedColor = computed(() => normalizeHex(props.modelValue, props.defaultColor));
const hsv = ref(hexToHsv(normalizedColor.value));
const hexInputText = ref(normalizedColor.value.slice(1));

let isDragging = false;

watch(normalizedColor, (nextHex) => {
  if (!isDragging) {
    const parsed = hexToHsv(nextHex);
    // Preserve current hue when moving along pure greyscale (s === 0 or v === 0)
    hsv.value = {
      h: parsed.s === 0 || parsed.v === 0 ? hsv.value.h : parsed.h,
      s: parsed.s,
      v: parsed.v
    };
  }
  if (hexInputText.value.toUpperCase() !== nextHex.slice(1)) {
    hexInputText.value = nextHex.slice(1);
  }
});

const pureHueHex = computed(() => hsvToHex({ h: hsv.value.h, s: 100, v: 100 }));

function emitHsvColor() {
  const hex = hsvToHex(hsv.value);
  hexInputText.value = hex.slice(1);
  emit('update:modelValue', hex);
}

function updateSvFromEvent(e: PointerEvent) {
  const el = svBoardRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
  hsv.value = {
    ...hsv.value,
    s: x * 100,
    v: (1 - y) * 100
  };
  emitHsvColor();
}

function updateHueFromEvent(e: PointerEvent) {
  const el = hueRailRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  hsv.value = {
    ...hsv.value,
    h: x * 360
  };
  emitHsvColor();
}

let activeMoveHandler: ((e: PointerEvent) => void) | null = null;

function stopDrag() {
  isDragging = false;
  if (activeMoveHandler) {
    window.removeEventListener('pointermove', activeMoveHandler);
    activeMoveHandler = null;
  }
  window.removeEventListener('pointerup', stopDrag);
  window.removeEventListener('pointercancel', stopDrag);
}

function startSvDrag(e: PointerEvent) {
  stopDrag();
  isDragging = true;
  updateSvFromEvent(e);
  activeMoveHandler = (ev: PointerEvent) => updateSvFromEvent(ev);
  window.addEventListener('pointermove', activeMoveHandler);
  window.addEventListener('pointerup', stopDrag);
  window.addEventListener('pointercancel', stopDrag);
}

function startHueDrag(e: PointerEvent) {
  stopDrag();
  isDragging = true;
  updateHueFromEvent(e);
  activeMoveHandler = (ev: PointerEvent) => updateHueFromEvent(ev);
  window.addEventListener('pointermove', activeMoveHandler);
  window.addEventListener('pointerup', stopDrag);
  window.addEventListener('pointercancel', stopDrag);
}

function handleHexInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value.replace(/[^0-9a-fA-F#]/g, '').replace(/^#/, '');
  hexInputText.value = raw.toUpperCase();
  if (raw.length === 6 && isValidHex(raw)) {
    const clean = normalizeHex(raw, props.defaultColor);
    hsv.value = hexToHsv(clean);
    emit('update:modelValue', clean);
  }
}

function commitHexInput() {
  if (isValidHex(hexInputText.value)) {
    const clean = normalizeHex(hexInputText.value, props.defaultColor);
    hexInputText.value = clean.slice(1);
    hsv.value = hexToHsv(clean);
    emit('update:modelValue', clean);
  } else {
    hexInputText.value = normalizedColor.value.slice(1);
  }
}

function selectPreset(hex: string) {
  const clean = normalizeHex(hex, props.defaultColor);
  hsv.value = hexToHsv(clean);
  hexInputText.value = clean.slice(1);
  emit('update:modelValue', clean);
}

async function handleEyedropperPick() {
  if (isPickingColor.value) return;
  isPickingColor.value = true;
  try {
    const picked = await pickScreenColor();
    if (picked) {
      const clean = normalizeHex(picked, props.defaultColor);
      hsv.value = hexToHsv(clean);
      hexInputText.value = clean.slice(1);
      emit('update:modelValue', clean);
    }
  } finally {
    isPickingColor.value = false;
  }
}

onBeforeUnmount(() => {
  stopDrag();
});
</script>
