<template>
  <svg
    v-if="active"
    ref="svgRef"
    class="focus-blue-sheen-svg"
    :class="[isDark ? 'is-dark' : 'is-light', `tone-${tone}`, loop ? 'is-loop' : '']"
    :viewBox="`0 0 ${svgSize.w} ${svgSize.h}`"
    aria-hidden="true"
  >
    <rect
      v-for="(layer, lIdx) in focusLapLayers"
      :key="lIdx"
      :ref="(el) => setLayerEl(lIdx, el as SVGRectElement | null)"
      class="focus-blue-sheen-seg"
      pathLength="100"
      :x="rectGeom.inset"
      :y="rectGeom.inset"
      :width="rectGeom.w"
      :height="rectGeom.h"
      :rx="rectGeom.rx"
      :ry="rectGeom.rx"
      :stroke="layer.color"
      :stroke-width="effectiveStrokeWidth"
      :stroke-dasharray="layer.dashArray"
      :stroke-opacity="layer.alpha"
    />
  </svg>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useThemeStore } from '../../stores/themeStore.ts';

const props = withDefaults(
  defineProps<{
    active: boolean;
    radius?: number;
    strokeWidth?: number;
    triggerKey?: string | number;
    tone?: 'blue' | 'amber' | 'rose';
    delayMs?: number;
    loop?: boolean;
    loopDurationMs?: number;
  }>(),
  {
    radius: 16,
    strokeWidth: 2.25,
    triggerKey: 0,
    tone: 'blue',
    delayMs: 110,
    loop: false,
    loopDurationMs: 2600
  }
);

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);

const FOCUS_LAYER_COUNT = 16;
const FOCUS_MAX_SPAN = 56;
const FOCUS_MIN_SPAN = 7;

interface FocusLayerSpec {
  len: number;
  alpha: string;
  dashArray: string;
  k: number;
}

const FOCUS_LAYER_SPECS: FocusLayerSpec[] = Array.from({ length: FOCUS_LAYER_COUNT }, (_, i) => {
  const k = i / (FOCUS_LAYER_COUNT - 1);
  const len = FOCUS_MAX_SPAN - (FOCUS_MAX_SPAN - FOCUS_MIN_SPAN) * Math.pow(k, 0.92);
  // Exact StudioCardCarousel optical feathering curve (silky translucent blend)
  const alpha = 0.038 + 0.068 * Math.pow(k, 1.35);
  return {
    len,
    alpha: alpha.toFixed(3),
    dashArray: `${len.toFixed(2)} ${(100 - len).toFixed(2)}`,
    k
  };
});

function lerpHex(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `rgb(${r},${g},${bl})`;
}

const focusLapLayers = computed(() => {
  let edgeColor: string;
  let midColor: string;
  let coreColor: string;

  if (props.tone === 'amber') {
    edgeColor = isDark.value ? '#D97706' : '#FCD34D';
    midColor = isDark.value ? '#FBBF24' : '#F59E0B';
    coreColor = isDark.value ? '#FEF3C7' : '#D97706';
  } else if (props.tone === 'rose') {
    edgeColor = isDark.value ? '#BE123C' : '#FDA4AF';
    midColor = isDark.value ? '#FB7185' : '#F43F5E';
    coreColor = isDark.value ? '#FFE4E6' : '#BE123C';
  } else {
    // Authentic 707 Blue (vivid optical core for crisp contrast on dark & light glass)
    edgeColor = isDark.value ? '#0D72CB' : '#76B8F1';
    midColor = isDark.value ? '#3B9BF0' : '#0D72CB';
    coreColor = isDark.value ? '#DBEAFE' : '#0A5CA5';
  }

  return FOCUS_LAYER_SPECS.map((spec) => ({
    ...spec,
    color:
      spec.k < 0.55
        ? lerpHex(edgeColor, midColor, spec.k / 0.55)
        : lerpHex(midColor, coreColor, (spec.k - 0.55) / 0.45)
  }));
});

const effectiveStrokeWidth = computed(() => {
  if (props.strokeWidth !== 2.25) return props.strokeWidth;
  return isDark.value ? 1.55 : 1.75;
});

const svgRef = ref<SVGSVGElement | null>(null);
const layerEls: Array<SVGRectElement | null> = Array(FOCUS_LAYER_COUNT).fill(null);
const svgSize = ref({ w: 393, h: 852 });

function setLayerEl(idx: number, el: SVGRectElement | null) {
  layerEls[idx] = el;
}

const rectGeom = computed(() => {
  const inset = Math.max(0.75, effectiveStrokeWidth.value * 0.5);
  const w = Math.max(12, svgSize.value.w - inset * 2);
  const h = Math.max(12, svgSize.value.h - inset * 2);
  const isFullPillOrCircle = props.radius >= Math.min(svgSize.value.w, svgSize.value.h) / 2;
  const rx = isFullPillOrCircle
    ? Math.min(w / 2, h / 2)
    : Math.max(0, Math.min(props.radius - inset, w / 2, h / 2));
  return {
    inset: inset.toFixed(2),
    w: w.toFixed(2),
    h: h.toFixed(2),
    rx: rx.toFixed(2)
  };
});

function syncGeometry() {
  const parent = svgRef.value?.parentElement;
  if (!parent) return;
  const w = Math.max(16, parent.offsetWidth || parent.clientWidth || 393);
  const h = Math.max(16, parent.offsetHeight || parent.clientHeight || 852);
  svgSize.value = { w: Number(w.toFixed(2)), h: Number(h.toFixed(2)) };
}

let rafId = 0;
let delayTimer: number | null = null;
let resizeObserver: ResizeObserver | null = null;

function cancelAnimation() {
  if (delayTimer) {
    window.clearTimeout(delayTimer);
    delayTimer = null;
  }
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function runSingleLap() {
  if (typeof window === 'undefined' || !props.active) return;
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  syncGeometry();
  const svg = svgRef.value;
  if (!svg) return;

  const duration = props.loop ? props.loopDurationMs : 2200;
  const startCenter = 12;
  const startTime = performance.now();

  function frame(now: number) {
    const activeSvg = svgRef.value;
    if (!activeSvg || !props.active) {
      rafId = 0;
      return;
    }

    const elapsed = Math.max(0, now - startTime);

    if (props.loop) {
      const cycleT = (elapsed % duration) / duration;
      const center = startCenter + cycleT * 100;

      for (let i = 0; i < FOCUS_LAYER_COUNT; i++) {
        const rectEl = layerEls[i];
        if (rectEl) {
          rectEl.setAttribute('stroke-dashoffset', (FOCUS_LAYER_SPECS[i].len / 2 - center).toFixed(3));
        }
      }

      const fadeIn = Math.min(1, elapsed / 320);
      const breathe = 0.8 + 0.2 * Math.sin(cycleT * Math.PI * 2);
      activeSvg.style.opacity = (fadeIn * breathe).toFixed(3);
      rafId = requestAnimationFrame(frame);
      return;
    }

    const t = Math.min(1, elapsed / duration);
    const sineEase = 0.5 - 0.5 * Math.cos(Math.PI * t);
    const progress = 0.35 * t + 0.65 * sineEase;
    const center = startCenter + progress * 100;

    for (let i = 0; i < FOCUS_LAYER_COUNT; i++) {
      const rectEl = layerEls[i];
      if (rectEl) {
        rectEl.setAttribute('stroke-dashoffset', (FOCUS_LAYER_SPECS[i].len / 2 - center).toFixed(3));
      }
    }

    let alpha = 1;
    if (t < 0.18) {
      alpha = Math.sin((t / 0.18) * (Math.PI / 2));
    } else if (t > 0.72) {
      alpha = Math.cos(((t - 0.72) / 0.28) * (Math.PI / 2));
    }
    activeSvg.style.opacity = alpha.toFixed(3);

    if (t < 1) {
      rafId = requestAnimationFrame(frame);
    } else {
      activeSvg.style.opacity = '0';
      rafId = 0;
    }
  }

  rafId = requestAnimationFrame(frame);
}

function scheduleLap(delayMs = 90) {
  if (!props.active) {
    cancelAnimation();
    return;
  }
  cancelAnimation();
  delayTimer = window.setTimeout(() => {
    delayTimer = null;
    nextTick(() => runSingleLap());
  }, delayMs);
}

watch(
  () => props.active,
  (isActive) => {
    if (isActive) {
      scheduleLap(90);
    } else {
      cancelAnimation();
    }
  }
);

watch(
  () => props.triggerKey,
  () => {
    if (props.active) scheduleLap(60);
  }
);

watch(isDark, () => {
  if (props.active) scheduleLap(60);
});

onMounted(() => {
  nextTick(() => {
    syncGeometry();
    const parent = svgRef.value?.parentElement;
    if (parent && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => syncGeometry());
      resizeObserver.observe(parent);
    }
    if (props.active) {
      scheduleLap(props.delayMs);
    }
  });
});

onUnmounted(() => {
  cancelAnimation();
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
});
</script>

<style scoped>
.focus-blue-sheen-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 40;
  opacity: 0;
  overflow: visible;
}

.focus-blue-sheen-svg.is-light.tone-blue {
  filter: drop-shadow(0 0 4px rgba(13, 114, 203, 0.36));
}

.focus-blue-sheen-svg.is-dark.tone-blue {
  filter: drop-shadow(0 0 5.5px rgba(59, 155, 240, 0.65));
}

.focus-blue-sheen-svg.is-loop.is-light.tone-blue {
  filter: drop-shadow(0 0 6px rgba(13, 114, 203, 0.5));
}

.focus-blue-sheen-svg.is-loop.is-dark.tone-blue {
  filter: drop-shadow(0 0 8px rgba(96, 165, 250, 0.85));
}

.focus-blue-sheen-svg.is-light.tone-amber {
  filter: drop-shadow(0 0 4.5px rgba(217, 119, 6, 0.38));
}

.focus-blue-sheen-svg.is-dark.tone-amber {
  filter: drop-shadow(0 0 6px rgba(251, 191, 36, 0.68));
}

.focus-blue-sheen-svg.is-loop.is-light.tone-amber {
  filter: drop-shadow(0 0 6px rgba(217, 119, 6, 0.52));
}

.focus-blue-sheen-svg.is-loop.is-dark.tone-amber {
  filter: drop-shadow(0 0 8.5px rgba(251, 191, 36, 0.85));
}

.focus-blue-sheen-svg.is-light.tone-rose {
  filter: drop-shadow(0 0 2.5px rgba(225, 29, 72, 0.20));
}

.focus-blue-sheen-svg.is-dark.tone-rose {
  filter: drop-shadow(0 0 3.5px rgba(251, 113, 133, 0.32));
}

.focus-blue-sheen-seg {
  fill: none;
  stroke-linecap: round;
}

@media (prefers-reduced-motion: reduce) {
  .focus-blue-sheen-svg {
    opacity: 0 !important;
  }
}
</style>
