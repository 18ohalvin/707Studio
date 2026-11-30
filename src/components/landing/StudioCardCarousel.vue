<template>
  <div
    ref="stageRef"
    class="carousel-stage relative w-full flex flex-col items-center justify-center select-none outline-none"
    :class="isDark ? 'is-dark' : 'is-light'"
    tabindex="0"
    role="region"
    :aria-label="pick('Studio workspace shortcuts', 'Menu cepat Studio')"
    @wheel.prevent="handleWheel"
    @pointerdown="handlePointerDown"
    @pointermove="handlePointerMove"
    @pointerup="handlePointerUp"
    @pointercancel="handlePointerUp"
    @keydown="handleKeydown"
  >
    <!-- 3D Endless Circular Perspective Track (7 Virtualized Ring Slots -> 5 Visible Cards) -->
    <div class="carousel-viewport">
      <div
        v-for="{ slotIdx, card } in visibleSlots"
        :key="slotIdx"
        class="carousel-slot"
        :style="cardSlotStyle(slotIdx)"
        @mousemove="handleCardPointerMove($event, slotIdx)"
        @mouseleave="handleCardPointerLeave(slotIdx)"
        @click="handleCardClick(slotIdx, card.id)"
      >
        <!-- Tactile 3D Apple Liquid Glass Editorial Card (The Card Itself Is The Container) -->
        <button
          :ref="(el) => setCardEl(slotIdx, el as HTMLElement | null)"
          type="button"
          class="studio-card"
          :class="[
            `card-theme-${card.id}`,
            isDark ? 'is-dark' : 'is-light',
            isFocusedSlot(slotIdx) ? 'is-focused' : 'is-side'
          ]"
          :style="cardInnerStyle(slotIdx)"
          :aria-label="`${card.title} — ${card.subtitle}`"
        >
          <!-- Crisp Optical Liquid Glass Card Layers -->
          <span class="card-specular-rim" aria-hidden="true" />
          <span class="card-liquid-sheen" aria-hidden="true" />
          <span class="card-liquid-glare" aria-hidden="true" />

          <!-- 707 AI APP Signature Single-Lap 16-Layer Feathered Blue Border Sheen (Center Focus Card Only) -->
          <svg
            v-if="isFocusedSlot(slotIdx)"
            :ref="(el) => setFocusLapSvgEl(el as SVGSVGElement | null)"
            class="card-focus-lap-svg"
            :class="isDark ? 'is-dark' : 'is-light'"
            :viewBox="`0 0 ${focusSvgSize.w} ${focusSvgSize.h}`"
            aria-hidden="true"
          >
            <rect
              v-for="(layer, lIdx) in focusLapLayers"
              :key="lIdx"
              :ref="(el) => setFocusLayerEl(lIdx, el as SVGRectElement | null)"
              class="card-focus-lap-seg"
              pathLength="100"
              :x="focusRectGeom.inset"
              :y="focusRectGeom.inset"
              :width="focusRectGeom.w"
              :height="focusRectGeom.h"
              :rx="focusRectGeom.rx"
              :ry="focusRectGeom.rx"
              :stroke="layer.color"
              :stroke-dasharray="layer.dashArray"
              :stroke-opacity="layer.alpha"
            />
          </svg>

          <!-- Pure Center-Aligned Architectural Liquid Glass Composition -->
          <div class="card-center-body" aria-hidden="true">
            <!-- ============================================================
                 CONCEPT 1: NEW PROJECT — Flat Machined Frosted Glass Bloom
                 Crisp spatial glass discs (zero puffy soap-bubble crescents)
                 ============================================================ -->
            <div v-if="card.id === 'new-project'" class="visual-stage bloom-stage">
              <div
                v-for="(sat, sIdx) in newProjectSatellites"
                :key="sat.key"
                class="glass-disc-sat"
                :class="[`is-slot-${sIdx + 1}`, isDark ? 'is-dark' : 'is-light']"
              >
                <svg class="sat-glyph" viewBox="0 0 24 24" fill="none">
                  <template v-if="sat.icon === 'form'">
                    <rect x="5" y="4" width="14" height="16" rx="2.5" stroke="currentColor" stroke-width="1.35" />
                    <path d="M8.5 9.5H15.5M8.5 13H15.5M8.5 16.5H12.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
                  </template>
                  <template v-else-if="sat.icon === 'pass'">
                    <rect x="4.5" y="6.5" width="15" height="11" rx="2.5" stroke="currentColor" stroke-width="1.35" />
                    <path d="M9.5 6.5V17.5M13 10.5H16M13 13.5H15" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
                  </template>
                  <template v-else-if="sat.icon === 'media'">
                    <rect x="4.5" y="5.5" width="15" height="13" rx="2.5" stroke="currentColor" stroke-width="1.35" />
                    <circle cx="9.2" cy="9.8" r="1.2" fill="currentColor" />
                    <path d="M5.5 16.2L10 12.2C10.8 11.5 11.9 11.6 12.6 12.3L14.8 14.5L16.3 13.2C17 12.6 18 12.8 18.6 13.5L19.2 14.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
                  </template>
                  <template v-else-if="sat.icon === 'clock'">
                    <circle cx="12" cy="12" r="7.2" stroke="currentColor" stroke-width="1.35" />
                    <path d="M12 8.2V12L14.6 13.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
                  </template>
                </svg>
              </div>

              <!-- Flat Precision Frosted Glass '+' Disc -->
              <div class="glass-disc-anchor" :class="isDark ? 'is-dark' : 'is-light'">
                <span class="disc-ripple" />
                <svg class="anchor-plus-svg" viewBox="0 0 32 32" fill="none">
                  <path class="anchor-plus-path" d="M16 8V24M8 16H24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" />
                </svg>
              </div>
            </div>

            <!-- ============================================================
                 CONCEPT 2: ALL PROJECTS — 2×2 Machined Spatial Glass Mosaic
                 Gliding precision spotlight frame + staggered tile elevation
                 ============================================================ -->
            <div v-else-if="card.id === 'all-projects'" class="visual-stage mosaic-stage">
              <div class="bento-mosaic-rig">
                <!-- Precision Gliding Focus Frame (orbits clockwise across all 4 tiles) -->
                <span class="mosaic-cursor-frame" :class="isDark ? 'is-dark' : 'is-light'" />

                <div class="bento-mosaic-grid">
                  <!-- Tile 1 (Top-Left): Hero Dark/Glass Editorial Cover -->
                  <div class="mosaic-tile mt-1" :class="isDark ? 'is-dark' : 'is-light'">
                    <span class="mt-sheen" />
                    <span class="mt-hero-block" />
                    <span class="mt-micro-bar is-w64" />
                  </div>
                  <!-- Tile 2 (Top-Right): Split Horizontal Banner Activation -->
                  <div class="mosaic-tile mt-2" :class="isDark ? 'is-dark' : 'is-light'">
                    <span class="mt-sheen" />
                    <span class="mt-split-top" />
                    <span class="mt-micro-bar is-w74" />
                    <span class="mt-micro-bar is-w42 is-dim" />
                  </div>
                  <!-- Tile 3 (Bottom-Left): Minimal Spotlight Drop Disc -->
                  <div class="mosaic-tile mt-3" :class="isDark ? 'is-dark' : 'is-light'">
                    <span class="mt-sheen" />
                    <span class="mt-disc-preview" />
                    <span class="mt-micro-bar is-w52" />
                  </div>
                  <!-- Tile 4 (Bottom-Right): Dual-Column Lookbook Layout -->
                  <div class="mosaic-tile mt-4" :class="isDark ? 'is-dark' : 'is-light'">
                    <span class="mt-sheen" />
                    <div class="mt-dual-cols">
                      <span class="mt-col is-a" />
                      <span class="mt-col is-b" />
                    </div>
                    <span class="mt-micro-bar is-w60" />
                  </div>
                </div>
              </div>
            </div>

            <!-- ============================================================
                 CONCEPT 3: CAMPAIGN HUB — Precision Architectural Glass Blades
                 ============================================================ -->
            <div v-else-if="card.id === 'campaign-hub'" class="visual-stage blades-stage">
              <div class="arch-blades-rig">
                <!-- Precision Horizontal Scan Datum -->
                <span class="blades-datum" />
                <span class="blades-peak-dot" />

                <!-- 5 Sharp-Edged Frosted Architectural Glass Blades -->
                <div class="blades-row">
                  <div class="glass-blade gb-1" :class="isDark ? 'is-dark' : 'is-light'" />
                  <div class="glass-blade gb-2" :class="isDark ? 'is-dark' : 'is-light'" />
                  <div class="glass-blade gb-3" :class="isDark ? 'is-dark' : 'is-light'" />
                  <div class="glass-blade gb-4 is-peak" :class="isDark ? 'is-dark' : 'is-light'" />
                  <div class="glass-blade gb-5" :class="isDark ? 'is-dark' : 'is-light'" />
                </div>

                <!-- Razor-Thin Architectural Baseline -->
                <span class="blades-baseline" />
              </div>
            </div>

            <!-- ============================================================
                 CONCEPT 4: DOOR SCANNER — Pure Square Floating QR Check-In
                 Zero solid white box: QR floats directly on the Liquid Glass card
                 ============================================================ -->
            <div v-else-if="card.id === 'door-scanner'" class="visual-stage door-demo-stage">
              <div class="door-scanner-viewport" :class="isDark ? 'is-dark' : 'is-light'">
                <!-- 4 Crisp Square Optical Viewfinder Corners -->
                <span class="ds-vf ds-vf-tl" />
                <span class="ds-vf ds-vf-tr" />
                <span class="ds-vf ds-vf-bl" />
                <span class="ds-vf ds-vf-br" />

                <!-- Crisp Floating Monochrome QR Code (No White Card Box) -->
                <div class="ds-floating-qr">
                  <svg class="ds-pass-qr" viewBox="0 0 64 64" fill="none">
                    <!-- 3 Finder Patterns -->
                    <rect x="4" y="4" width="18" height="18" rx="2.5" stroke="currentColor" stroke-width="3" />
                    <rect x="10" y="10" width="6" height="6" rx="1" fill="currentColor" />
                    <rect x="42" y="4" width="18" height="18" rx="2.5" stroke="currentColor" stroke-width="3" />
                    <rect x="48" y="10" width="6" height="6" rx="1" fill="currentColor" />
                    <rect x="4" y="42" width="18" height="18" rx="2.5" stroke="currentColor" stroke-width="3" />
                    <rect x="10" y="48" width="6" height="6" rx="1" fill="currentColor" />
                    <!-- Data Modules -->
                    <rect x="27" y="5" width="5" height="5" rx="0.8" fill="currentColor" />
                    <rect x="34" y="12" width="5" height="5" rx="0.8" fill="currentColor" />
                    <rect x="27" y="18" width="5" height="5" rx="0.8" fill="currentColor" />
                    <rect x="5" y="27" width="5" height="5" rx="0.8" fill="currentColor" />
                    <rect x="14" y="27" width="8" height="5" rx="0.8" fill="currentColor" />
                    <rect x="27" y="27" width="9" height="9" rx="1.4" fill="currentColor" />
                    <rect x="41" y="27" width="5" height="5" rx="0.8" fill="currentColor" />
                    <rect x="51" y="27" width="9" height="5" rx="0.8" fill="currentColor" />
                    <rect x="10" y="34" width="5" height="5" rx="0.8" fill="currentColor" />
                    <rect x="41" y="36" width="8" height="5" rx="0.8" fill="currentColor" />
                    <rect x="54" y="36" width="6" height="5" rx="0.8" fill="currentColor" />
                    <rect x="27" y="42" width="5" height="8" rx="0.8" fill="currentColor" />
                    <rect x="35" y="46" width="6" height="5" rx="0.8" fill="currentColor" />
                    <rect x="45" y="46" width="5" height="5" rx="0.8" fill="currentColor" />
                    <rect x="54" y="45" width="6" height="6" rx="0.8" fill="currentColor" />
                    <rect x="27" y="54" width="9" height="6" rx="0.8" fill="currentColor" />
                    <rect x="41" y="54" width="7" height="6" rx="0.8" fill="currentColor" />
                    <rect x="53" y="54" width="7" height="6" rx="0.8" fill="currentColor" />
                  </svg>
                </div>

                <!-- Precision Laser Scan Beam Sweeping Across QR -->
                <div class="ds-laser-bar">
                  <span class="ds-laser-line" />
                </div>

                <!-- Dynamic-Island Style Live Verification Pill ("CHECKED IN") -->
                <div class="ds-verified-pill" :class="isDark ? 'is-dark' : 'is-light'">
                  <svg class="ds-pill-check-svg" viewBox="0 0 16 16" fill="none">
                    <path class="ds-pill-check-path" d="M3.5 8.3L6.6 11.4L12.8 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  <span>CHECKED IN</span>
                </div>
              </div>
            </div>

            <!-- Center-Aligned Editorial Title Block -->
            <div class="card-center-meta" :class="isDark ? 'is-dark' : 'is-light'">
              <span class="card-in-title">{{ card.title }}</span>
            </div>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

export type StudioCardId = 'new-project' | 'all-projects' | 'campaign-hub' | 'door-scanner';

interface StudioCardDef {
  id: StudioCardId;
  title: string;
  subtitle: string;
}

const props = withDefaults(defineProps<{
  dark?: boolean;
  projectCount?: number;
}>(), {
  dark: false,
  projectCount: 0
});

const emit = defineEmits<{
  (e: 'select', id: StudioCardId): void;
}>();

const isDark = computed(() => props.dark);

const newProjectSatellites = [
  { key: 'np-form', icon: 'form' },
  { key: 'np-pass', icon: 'pass' },
  { key: 'np-media', icon: 'media' },
  { key: 'np-clock', icon: 'clock' }
] as const;

// Endless circular order:
// Index 0 = New Project (Hero Center on load)
// Index 1 = All Projects (Immediate right)
// Index 2 = Campaign Hub (Opposite / 0% faded back of ring)
// Index 3 = Door Scanner (Immediate left of New Project!)
const cards = computed<StudioCardDef[]>(() => [
  {
    id: 'new-project',
    title: pick('New Project', 'Proyek Baru'),
    subtitle: pick('Start a fresh form, drop, or event pass', 'Buat form, drop, atau tiket event baru')
  },
  {
    id: 'all-projects',
    title: pick('All Projects', 'Semua Proyek'),
    subtitle: pick('Browse, preview, and manage your campaigns', 'Lihat, preview, dan kelola semua campaign')
  },
  {
    id: 'campaign-hub',
    title: 'Campaign Hub',
    subtitle: pick('Track live sign-ups, spots, and guest lists', 'Pantau pendaftar live, kuota, dan daftar tamu')
  },
  {
    id: 'door-scanner',
    title: 'Door Scanner',
    subtitle: pick('Scan guest QR passes at the door', 'Scan QR tiket tamu di pintu masuk')
  }
]);

const stageRef = ref<HTMLElement | null>(null);
// Unbounded continuous ring positions for seamless endless looping in both directions
const targetPos = ref(0);
const displayPos = ref(0);

function modIndex(pos: number): number {
  const n = cards.value.length;
  return ((Math.round(pos) % n) + n) % n;
}

// 7 virtualized ring slots centered on Math.round(displayPos):
// [-3 (0% buffer), -2 (~12% ghost), -1 (~45% flank), 0 (100% center), +1 (~45% flank), +2 (~12% ghost), +3 (0% buffer)]
const visibleSlots = computed(() => {
  const center = Math.round(displayPos.value);
  const out: Array<{ slotIdx: number; card: StudioCardDef }> = [];
  for (let d = -3; d <= 3; d++) {
    const slotIdx = center + d;
    out.push({ slotIdx, card: cards.value[modIndex(slotIdx)] });
  }
  return out;
});

function isFocusedSlot(slotIdx: number): boolean {
  return Math.round(displayPos.value) === slotIdx;
}

const focusedSlotIdx = computed(() => Math.round(displayPos.value));
const activeCard = computed(() => cards.value[modIndex(displayPos.value)]);

/* =========================================================================
   707 AI APP SIGNATURE SINGLE-LAP FEATHERED BLUE BORDER SHEEN (16-Layer Path)
   Exact parity with the707-ai-uiux/redesign/assets/labs-features.js
   ========================================================================= */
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
  const edgeColor = isDark.value ? '#2563EB' : '#93C5FD';
  const midColor = isDark.value ? '#60A5FA' : '#2563EB';
  const coreColor = isDark.value ? '#DBEAFE' : '#0D72CB';
  return FOCUS_LAYER_SPECS.map((spec) => ({
    ...spec,
    color:
      spec.k < 0.55
        ? lerpHex(edgeColor, midColor, spec.k / 0.55)
        : lerpHex(midColor, coreColor, (spec.k - 0.55) / 0.45)
  }));
});

const cardElMap = new Map<number, HTMLElement>();
let focusLapSvgEl: SVGSVGElement | null = null;
const focusLayerEls: Array<SVGRectElement | null> = Array(FOCUS_LAYER_COUNT).fill(null);

function setCardEl(slotIdx: number, el: HTMLElement | null) {
  if (el) {
    cardElMap.set(slotIdx, el);
  } else {
    cardElMap.delete(slotIdx);
  }
}

function setFocusLapSvgEl(el: SVGSVGElement | null) {
  focusLapSvgEl = el;
}

function setFocusLayerEl(idx: number, el: SVGRectElement | null) {
  focusLayerEls[idx] = el;
}

const focusSvgSize = ref({ w: 340, h: 454 });
const focusRectGeom = computed(() => {
  const inset = 0.85;
  const w = Math.max(100, focusSvgSize.value.w - inset * 2);
  const h = Math.max(100, focusSvgSize.value.h - inset * 2);
  const rx = Math.max(0, Math.min(32 - inset, h / 2));
  return {
    inset: inset.toFixed(2),
    w: w.toFixed(2),
    h: h.toFixed(2),
    rx: rx.toFixed(2)
  };
});

function syncFocusSvgGeometry() {
  const cardEl = cardElMap.get(focusedSlotIdx.value);
  if (!cardEl) return;
  const w = Math.max(120, cardEl.offsetWidth || cardEl.getBoundingClientRect().width);
  const h = Math.max(120, cardEl.offsetHeight || cardEl.getBoundingClientRect().height);
  focusSvgSize.value = { w: Number(w.toFixed(2)), h: Number(h.toFixed(2)) };
}

let focusLapRafId = 0;
let focusLapDelayTimer: number | null = null;

function runFocusSingleLap() {
  if (typeof window === 'undefined') return;
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  if (focusLapRafId) {
    cancelAnimationFrame(focusLapRafId);
    focusLapRafId = 0;
  }

  syncFocusSvgGeometry();
  const svg = focusLapSvgEl;
  if (!svg) return;

  const duration = 2200;
  const startCenter = 12; // glides smoothly clockwise from the top edge
  const startTime = performance.now();

  function frame(now: number) {
    const activeSvg = focusLapSvgEl;
    if (!activeSvg) {
      focusLapRafId = 0;
      return;
    }

    const t = Math.min(1, (now - startTime) / duration);
    const sineEase = 0.5 - 0.5 * Math.cos(Math.PI * t);
    const progress = 0.35 * t + 0.65 * sineEase;
    const center = startCenter + progress * 100;

    for (let i = 0; i < FOCUS_LAYER_COUNT; i++) {
      const rectEl = focusLayerEls[i];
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
      focusLapRafId = requestAnimationFrame(frame);
    } else {
      activeSvg.style.opacity = '0';
      focusLapRafId = 0;
    }
  }

  focusLapRafId = requestAnimationFrame(frame);
}

function scheduleFocusLap(delayMs = 110) {
  if (focusLapDelayTimer) window.clearTimeout(focusLapDelayTimer);
  focusLapDelayTimer = window.setTimeout(() => {
    focusLapDelayTimer = null;
    nextTick(() => runFocusSingleLap());
  }, delayMs);
}

watch(focusedSlotIdx, () => {
  scheduleFocusLap(110);
});

watch(isDark, () => {
  scheduleFocusLap(60);
});

// Subtle pointer tilt + liquid specular glare coordinates for focused card
const tiltX = ref(0);
const tiltY = ref(0);
const glareX = ref(50);
const glareY = ref(18);
const tiltedSlot = ref<number | null>(null);

// Strict 1-card-per-scroll / 1-card-per-swipe gesture state (absorbs macOS trackpad inertia cleanly)
let isDragging = false;
let dragMoved = false;
let dragStartX = 0;
let dragStartTarget = 0;

let wheelAccum = 0;
let wheelLocked = false;
let wheelCooldownUntil = 0;
let lastWheelAbsDelta = 0;
let lastWheelDir = 0;
let wheelIdleTimer: number | null = null;

let rafId = 0;
let lastTs = 0;

function tick(ts: number) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
  lastTs = ts;
  const diff = targetPos.value - displayPos.value;
  if (Math.abs(diff) > 0.0008) {
    displayPos.value += diff * (1 - Math.exp(-12.5 * dt));
  } else {
    displayPos.value = targetPos.value;
  }
  rafId = requestAnimationFrame(tick);
}

const viewportH = ref(typeof window !== 'undefined' ? window.innerHeight : 900);
const viewportW = ref(typeof window !== 'undefined' ? window.innerWidth : 1440);

function handleResize() {
  viewportH.value = window.innerHeight;
  viewportW.value = window.innerWidth;
  syncFocusSvgGeometry();
}

function cardSlotStyle(slotIdx: number) {
  const offset = slotIdx - displayPos.value;
  const abs = Math.abs(offset);

  const estimatedCardW = Math.min(368, Math.max(270, viewportH.value * 0.42), viewportW.value * 0.68);
  const baseStep = Math.round(estimatedCardW * 0.86);
  // Gently tighten spacing for the 2nd outer flank so all 5 cards fit gracefully inside desktop viewports
  const tx = offset * baseStep - Math.sign(offset) * Math.max(0, abs - 1) * Math.round(estimatedCardW * 0.22);
  const tz = -Math.min(460, abs * 155);
  const ry = Math.max(-46, Math.min(46, -offset * 26));
  const scale = Math.max(0.56, 1 - abs * 0.145);

  // 5-card progressive vanish:
  // Center (abs=0): 100% | Inner flanks (abs=1): ~45% | Outer ghost flanks (abs=2): ~12% | Offstage buffer (abs>=3): 0%
  const norm = Math.min(1, abs / 3);
  const opacity = Number(Math.pow(1 - norm, 1.95).toFixed(3));
  const zIndex = Math.round(60 - abs * 14);

  return {
    zIndex,
    opacity,
    pointerEvents: opacity <= 0.03 ? ('none' as const) : ('auto' as const),
    transform: `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(3)})`
  };
}

function cardInnerStyle(slotIdx: number): Record<string, string> {
  const isTilted = tiltedSlot.value === slotIdx && Math.abs(slotIdx - displayPos.value) <= 0.35;
  return {
    '--gx': `${isTilted ? glareX.value.toFixed(1) : 50}%`,
    '--gy': `${isTilted ? glareY.value.toFixed(1) : 18}%`,
    '--glare-o': isTilted ? '1' : '0.45',
    ...(isTilted
      ? { transform: `rotateX(${tiltX.value.toFixed(2)}deg) rotateY(${tiltY.value.toFixed(2)}deg)` }
      : {})
  };
}

function stepCardBy(dir: -1 | 1) {
  // Unbounded endless loop stepping (scroll, swipe, keyboard only — no hover switching)
  targetPos.value = Math.round(targetPos.value) + dir;
}

function handleCardPointerMove(e: MouseEvent, slotIdx: number) {
  if (isDragging || Math.abs(slotIdx - displayPos.value) > 0.35) return;
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const px = (e.clientX - rect.left) / Math.max(1, rect.width);
  const py = (e.clientY - rect.top) / Math.max(1, rect.height);
  tiltedSlot.value = slotIdx;
  tiltY.value = (px - 0.5) * 8;
  tiltX.value = -(py - 0.5) * 7;
  glareX.value = Math.max(6, Math.min(94, px * 100));
  glareY.value = Math.max(6, Math.min(94, py * 100));
}

function handleCardPointerLeave(slotIdx: number) {
  if (tiltedSlot.value === slotIdx) {
    tiltedSlot.value = null;
    tiltX.value = 0;
    tiltY.value = 0;
  }
}

function handleCardClick(slotIdx: number, id: StudioCardId) {
  if (dragMoved) {
    dragMoved = false;
    return;
  }
  // Clicking a visible flank card glides it cleanly to center; clicking the centered card triggers lap + opens it
  if (!isFocusedSlot(slotIdx)) {
    targetPos.value = slotIdx;
    return;
  }
  runFocusSingleLap();
  emit('select', id);
}

/**
 * Strict 1-card-per-scroll / 1-card-per-trackpad-swipe handler with endless looping.
 */
function handleWheel(e: WheelEvent) {
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  const absDelta = Math.abs(delta);
  if (absDelta < 3) return;

  const now = performance.now();
  const dir: -1 | 1 = delta > 0 ? 1 : -1;

  if (wheelIdleTimer) window.clearTimeout(wheelIdleTimer);
  wheelIdleTimer = window.setTimeout(() => {
    wheelLocked = false;
    wheelAccum = 0;
    lastWheelAbsDelta = 0;
    lastWheelDir = 0;
  }, 220);

  if (wheelLocked) {
    const isPastCooldown = now >= wheelCooldownUntil;
    const isDirectionReversal = lastWheelDir !== 0 && dir !== lastWheelDir && absDelta >= 12;
    const isFreshImpulse = absDelta > lastWheelAbsDelta * 1.85 && absDelta >= 26;
    lastWheelAbsDelta = absDelta;
    if (isPastCooldown && (isDirectionReversal || isFreshImpulse)) {
      wheelLocked = false;
      wheelAccum = 0;
    } else {
      return;
    }
  }

  lastWheelAbsDelta = absDelta;
  lastWheelDir = dir;
  wheelAccum += delta;

  if (Math.abs(wheelAccum) >= 22) {
    stepCardBy(wheelAccum > 0 ? 1 : -1);
    wheelAccum = 0;
    wheelLocked = true;
    wheelCooldownUntil = now + 380;
  }
}

function handlePointerDown(e: PointerEvent) {
  if (e.button !== 0) return;
  isDragging = true;
  dragMoved = false;
  dragStartX = e.clientX;
  dragStartTarget = Math.round(targetPos.value);
}

function handlePointerMove(e: PointerEvent) {
  if (!isDragging) return;
  const dx = e.clientX - dragStartX;
  if (Math.abs(dx) > 8) dragMoved = true;
  if (dragMoved) {
    // Clamp live drag strictly to ±1 card per swipe (unbounded across ring wrap!)
    const raw = dragStartTarget - dx / 220;
    targetPos.value = Math.max(dragStartTarget - 1.12, Math.min(dragStartTarget + 1.12, raw));
  }
}

function handlePointerUp(e: PointerEvent) {
  if (!isDragging) return;
  isDragging = false;
  const dx = e.clientX - dragStartX;
  if (Math.abs(dx) >= 36) {
    const dir: -1 | 1 = dx < 0 ? 1 : -1;
    targetPos.value = dragStartTarget + dir;
  } else {
    targetPos.value = dragStartTarget;
  }
  window.setTimeout(() => {
    dragMoved = false;
  }, 40);
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    stepCardBy(1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stepCardBy(-1);
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    emit('select', activeCard.value.id);
  }
}

onMounted(() => {
  rafId = requestAnimationFrame(tick);
  window.addEventListener('resize', handleResize, { passive: true });
  scheduleFocusLap(260);
});

onUnmounted(() => {
  cancelAnimationFrame(rafId);
  if (focusLapRafId) cancelAnimationFrame(focusLapRafId);
  if (focusLapDelayTimer) window.clearTimeout(focusLapDelayTimer);
  if (wheelIdleTimer) window.clearTimeout(wheelIdleTimer);
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
/* =========================================================================
   3D ENDLESS CIRCULAR APPLE LIQUID GLASS STUDIO CAROUSEL
   Precision Machined Architectural Glass · Zero Jelly / Zero Bubble Plastic
   Strictly class-scoped (.is-dark / .is-light) — zero :global() rules
   ========================================================================= */
.carousel-stage {
  padding: 4px 0 0;
  cursor: grab;
}

.carousel-stage:active {
  cursor: grabbing;
}

.carousel-viewport {
  position: relative;
  width: 100%;
  height: clamp(390px, 60vh, 520px);
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 1550px;
}

.carousel-slot {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  will-change: transform, opacity;
}

/* Portrait 3:4 Full-View Apple Liquid Glass Card */
.studio-card {
  position: relative;
  width: min(clamp(270px, 42vh, 368px), 68vw);
  height: min(clamp(360px, 56vh, 490px), 90vw);
  border-radius: 32px;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  outline: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  backdrop-filter: blur(36px) saturate(185%);
  -webkit-backdrop-filter: blur(36px) saturate(185%);
  transition:
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.32s ease,
    box-shadow 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.28s ease;
}

/* Light Mode: Translucent Frosted Glass on Sides, Solid Luminous Porcelain on Center Focus */
.studio-card.is-light {
  color: #111111;
  background: linear-gradient(
    160deg,
    rgba(255, 255, 255, 0.54) 0%,
    rgba(255, 255, 255, 0.26) 50%,
    rgba(255, 255, 255, 0.14) 100%
  );
  border: 0.75px solid rgba(255, 255, 255, 0.72);
  box-shadow:
    0 0 0 0.5px rgba(17, 17, 17, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.92),
    0 28px 60px -18px rgba(15, 23, 42, 0.15),
    0 8px 22px -8px rgba(15, 23, 42, 0.07);
}

.studio-card.is-light.is-focused {
  background: #dedee1;
  border-color: rgba(255, 255, 255, 0.48);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow:
    0 0 0 0.5px rgba(17, 17, 17, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.55),
    0 32px 68px -18px rgba(15, 23, 42, 0.18),
    0 10px 24px -10px rgba(15, 23, 42, 0.08);
}

/* Dark Mode: Translucent Smoked Glass on Sides, Solid Midnight-Slate Surface on Center Focus (Not Black) */
.studio-card.is-dark {
  color: #ffffff;
  background: linear-gradient(
    160deg,
    rgba(255, 255, 255, 0.10) 0%,
    rgba(255, 255, 255, 0.045) 50%,
    rgba(255, 255, 255, 0.02) 100%
  );
  border: 0.75px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    0 0 0 0.5px rgba(0, 0, 0, 0.48),
    inset 0 1px 0 rgba(255, 255, 255, 0.30),
    0 30px 64px -16px rgba(0, 0, 0, 0.74),
    0 8px 22px -6px rgba(0, 0, 0, 0.48);
}

.studio-card.is-dark.is-focused {
  background: linear-gradient(160deg, #222e44 0%, #1a2438 52%, #151e30 100%);
  border-color: rgba(255, 255, 255, 0.18);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow:
    0 0 0 0.5px rgba(0, 0, 0, 0.52),
    inset 0 1px 0 rgba(255, 255, 255, 0.24),
    0 36px 76px -14px rgba(0, 0, 0, 0.76);
}

.studio-card:active {
  transform: scale(0.975) !important;
}

/* Hairline Optical Specular Rim */
.card-specular-rim {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  z-index: 8;
  background: linear-gradient(
    138deg,
    rgba(255, 255, 255, 0.82) 0%,
    rgba(255, 255, 255, 0.14) 32%,
    rgba(255, 255, 255, 0.02) 56%,
    rgba(255, 255, 255, 0.34) 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.68;
}

.studio-card.is-light.is-focused .card-specular-rim {
  opacity: 0.34;
}

.studio-card.is-dark .card-specular-rim {
  background: linear-gradient(
    138deg,
    rgba(255, 255, 255, 0.48) 0%,
    rgba(255, 255, 255, 0.14) 28%,
    rgba(255, 255, 255, 0.02) 56%,
    rgba(255, 255, 255, 0.20) 100%
  );
  opacity: 0.72;
}

.studio-card.is-dark.is-focused .card-specular-rim {
  opacity: 0.42;
}

/* 707 AI APP Signature Single-Lap 16-Layer Feathered Blue Border Sheen */
.card-focus-lap-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 12;
  overflow: visible;
  opacity: 0;
}

.card-focus-lap-seg {
  fill: none;
  stroke-width: 1.75;
  stroke-linecap: round;
}

.card-focus-lap-svg.is-dark .card-focus-lap-seg {
  stroke-width: 1.5;
}

@media (prefers-reduced-motion: reduce) {
  .card-focus-lap-svg {
    opacity: 0 !important;
  }
}

.card-liquid-sheen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 5;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0) 44%);
}

.studio-card.is-light.is-focused .card-liquid-sheen {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 36%);
}

.studio-card.is-dark .card-liquid-sheen {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0) 44%);
}

.studio-card.is-dark.is-focused .card-liquid-sheen {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0) 36%);
}

.card-liquid-glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 6;
  opacity: var(--glare-o, 0.35);
  background: radial-gradient(
    ellipse 135% 115% at var(--gx, 50%) var(--gy, 18%),
    rgba(255, 255, 255, 0.22) 0%,
    rgba(255, 255, 255, 0.11) 34%,
    rgba(255, 255, 255, 0.03) 64%,
    rgba(255, 255, 255, 0) 88%
  );
  transition: opacity 0.4s ease;
}

.studio-card.is-light.is-focused .card-liquid-glare {
  background: radial-gradient(
    ellipse 135% 115% at var(--gx, 50%) var(--gy, 18%),
    rgba(255, 255, 255, 0.11) 0%,
    rgba(255, 255, 255, 0.05) 36%,
    rgba(255, 255, 255, 0.015) 66%,
    rgba(255, 255, 255, 0) 90%
  );
}

.studio-card.is-dark .card-liquid-glare {
  background: radial-gradient(
    ellipse 140% 120% at var(--gx, 50%) var(--gy, 18%),
    rgba(255, 255, 255, 0.085) 0%,
    rgba(255, 255, 255, 0.04) 36%,
    rgba(255, 255, 255, 0.012) 66%,
    rgba(255, 255, 255, 0) 90%
  );
}

/* =========================================================================
   PURE CENTER-ALIGNED CARD BODY
   ========================================================================= */
.card-center-body {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  padding: 20px 20px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
}

.visual-stage {
  position: relative;
  z-index: 2;
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* =========================================================================
   CONCEPT 1: NEW PROJECT — Precision Flat Frosted Glass Disc Bloom
   Machined Apple VisionOS spatial glass wafers (zero puffy soap bubbles)
   ========================================================================= */
.glass-disc-anchor {
  position: relative;
  z-index: 4;
  width: clamp(82px, 11.4vh, 104px);
  height: clamp(82px, 11.4vh, 104px);
  margin-top: clamp(70px, 10vh, 96px);
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.glass-disc-anchor.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.82) 0%, rgba(242, 242, 245, 0.62) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.96);
  box-shadow:
    0 0 0 0.5px rgba(17, 17, 17, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 1),
    0 12px 26px -10px rgba(0, 0, 0, 0.14);
}

.glass-disc-anchor.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.06) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.24);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.34),
    0 16px 32px -10px rgba(0, 0, 0, 0.62);
}

.disc-ripple {
  position: absolute;
  inset: -6px;
  border-radius: 9999px;
  border: 0.75px solid currentColor;
  opacity: 0;
  pointer-events: none;
}

.anchor-plus-svg {
  width: 38%;
  height: 38%;
}

.anchor-plus-path {
  transform-box: fill-box;
  transform-origin: center;
}

.studio-card.is-focused .glass-disc-anchor {
  animation: discAnchorBreathe 5.4s cubic-bezier(0.32, 0.04, 0.2, 1) infinite;
}

.studio-card.is-focused .disc-ripple {
  animation: discAnchorRipple 5.4s ease-out infinite;
}

.studio-card.is-focused .anchor-plus-path {
  animation: discPlusTurn 5.4s cubic-bezier(0.32, 0.04, 0.2, 1) infinite;
}

@keyframes discAnchorBreathe {
  0%, 100% { transform: scale(1); }
  12% { transform: scale(0.94); }
  26%, 72% { transform: scale(1.02); }
  88% { transform: scale(0.97); }
}

@keyframes discAnchorRipple {
  0%, 10% { transform: scale(0.9); opacity: 0; }
  22% { transform: scale(1.06); opacity: 0.22; }
  48%, 100% { transform: scale(1.42); opacity: 0; }
}

@keyframes discPlusTurn {
  0%, 10% { transform: rotate(0deg); }
  26%, 74% { transform: rotate(90deg); }
  90%, 100% { transform: rotate(90deg); }
}

/* Flat Architectural Frosted Satellite Discs */
.glass-disc-sat {
  position: absolute;
  top: 50%;
  left: 50%;
  margin-top: clamp(35px, 5vh, 48px);
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.14);
  will-change: transform, opacity;
  z-index: 3;
}

.glass-disc-sat.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.86) 0%, rgba(244, 244, 247, 0.66) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.96);
  box-shadow:
    0 0 0 0.5px rgba(17, 17, 17, 0.07),
    inset 0 1px 0 rgba(255, 255, 255, 1),
    0 12px 24px -10px rgba(0, 0, 0, 0.14);
}

.glass-disc-sat.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.06) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.22);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.30),
    0 14px 28px -10px rgba(0, 0, 0, 0.60);
}

.sat-glyph {
  width: 44%;
  height: 44%;
  opacity: 0.86;
}

.glass-disc-sat.is-slot-1 { width: clamp(84px, 11.6vh, 108px); height: clamp(84px, 11.6vh, 108px); z-index: 3; }
.glass-disc-sat.is-slot-2 { width: clamp(66px, 9.2vh, 84px); height: clamp(66px, 9.2vh, 84px); z-index: 3; }
.glass-disc-sat.is-slot-3 { width: clamp(54px, 7.6vh, 70px); height: clamp(54px, 7.6vh, 70px); z-index: 2; }
.glass-disc-sat.is-slot-4 { width: clamp(44px, 6.2vh, 56px); height: clamp(44px, 6.2vh, 56px); z-index: 2; }

.studio-card.is-focused .glass-disc-sat.is-slot-1 { animation: satBloom1 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .glass-disc-sat.is-slot-2 { animation: satBloom2 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .glass-disc-sat.is-slot-3 { animation: satBloom3 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .glass-disc-sat.is-slot-4 { animation: satBloom4 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }

@keyframes satBloom1 {
  0%, 10% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
  26% { opacity: 1; transform: translate(calc(-50% + clamp(48px, 6.4vh, 66px)), calc(-50% - clamp(72px, 9.8vh, 98px))) scale(1.03); }
  48% { opacity: 1; transform: translate(calc(-50% + clamp(52px, 6.8vh, 70px)), calc(-50% - clamp(78px, 10.4vh, 104px))) scale(1); }
  72% { opacity: 1; transform: translate(calc(-50% + clamp(47px, 6.3vh, 65px)), calc(-50% - clamp(71px, 9.7vh, 97px))) scale(1.01); }
  88%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
}

@keyframes satBloom2 {
  0%, 14% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
  30% { opacity: 1; transform: translate(calc(-50% - clamp(56px, 7.4vh, 76px)), calc(-50% - clamp(60px, 8.2vh, 84px))) scale(1.03); }
  52% { opacity: 1; transform: translate(calc(-50% - clamp(60px, 7.9vh, 80px)), calc(-50% - clamp(66px, 8.8vh, 90px))) scale(1); }
  74% { opacity: 1; transform: translate(calc(-50% - clamp(55px, 7.3vh, 75px)), calc(-50% - clamp(59px, 8.1vh, 83px))) scale(1.01); }
  90%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
}

@keyframes satBloom3 {
  0%, 18% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
  34% { opacity: 1; transform: translate(calc(-50% - clamp(12px, 1.6vh, 20px)), calc(-50% - clamp(112px, 15vh, 148px))) scale(1.03); }
  56% { opacity: 1; transform: translate(calc(-50% - clamp(9px, 1.2vh, 16px)), calc(-50% - clamp(118px, 15.6vh, 154px))) scale(1); }
  76% { opacity: 1; transform: translate(calc(-50% - clamp(13px, 1.7vh, 21px)), calc(-50% - clamp(111px, 14.9vh, 147px))) scale(1.01); }
  92%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
}

@keyframes satBloom4 {
  0%, 22% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
  38% { opacity: 0.94; transform: translate(calc(-50% - clamp(58px, 7.8vh, 78px)), calc(-50% - clamp(6px, 0.9vh, 12px))) scale(1.02); }
  60% { opacity: 0.94; transform: translate(calc(-50% - clamp(62px, 8.2vh, 82px)), calc(-50% - clamp(11px, 1.5vh, 17px))) scale(1); }
  78% { opacity: 0.94; transform: translate(calc(-50% - clamp(57px, 7.7vh, 77px)), calc(-50% - clamp(5px, 0.8vh, 11px))) scale(1.01); }
  94%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
}

/* =========================================================================
   CONCEPT 2: ALL PROJECTS — 2×2 Machined Spatial Glass Mosaic
   Gliding precision spotlight cursor + staggered tile elevation
   ========================================================================= */
.bento-mosaic-rig {
  position: relative;
  width: 78%;
  aspect-ratio: 1 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bento-mosaic-grid {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 11px;
}

/* Precision Gliding Spotlight Frame (orbits clockwise over all 4 project tiles) */
.mosaic-cursor-frame {
  position: absolute;
  top: -5px;
  left: -5px;
  width: calc(50% - 5.5px + 10px);
  height: calc(50% - 5.5px + 10px);
  border-radius: 17px;
  pointer-events: none;
  z-index: 4;
  opacity: 0;
  will-change: transform, opacity;
}

.mosaic-cursor-frame.is-light {
  border: 1.25px solid rgba(17, 17, 17, 0.55);
  box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.85), 0 10px 24px -10px rgba(0, 0, 0, 0.14);
}

.mosaic-cursor-frame.is-dark {
  border: 1.25px solid rgba(255, 255, 255, 0.72);
  box-shadow: 0 0 18px -4px rgba(255, 255, 255, 0.22);
}

.mosaic-tile {
  position: relative;
  border-radius: 13px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 6px;
  overflow: hidden;
  will-change: transform, opacity;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease;
}

.mosaic-tile.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.82) 0%, rgba(244, 244, 247, 0.58) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.94);
  box-shadow:
    0 0 0 0.5px rgba(17, 17, 17, 0.06),
    inset 0 1px 0 #ffffff,
    0 10px 20px -10px rgba(0, 0, 0, 0.10);
}

.mosaic-tile.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.18);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.24),
    0 12px 24px -10px rgba(0, 0, 0, 0.55);
}

.mt-sheen {
  position: absolute;
  inset: -40%;
  pointer-events: none;
  background: linear-gradient(115deg, transparent 42%, rgba(255, 255, 255, 0.34) 50%, transparent 58%);
  transform: translateX(-115%);
}

/* Tile 1: Dark/High-contrast Editorial Hero Block */
.mt-hero-block {
  flex: 1;
  width: 100%;
  border-radius: 7px;
  background: linear-gradient(155deg, #27272a 0%, #111111 100%);
}
.mosaic-tile.is-dark .mt-hero-block {
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.30) 0%, rgba(255, 255, 255, 0.10) 100%);
}

/* Tile 2: Split Banner Activation */
.mt-split-top {
  height: 48%;
  width: 100%;
  border-radius: 6px;
  background: rgba(17, 17, 17, 0.12);
}
.mosaic-tile.is-dark .mt-split-top { background: rgba(255, 255, 255, 0.16); }

/* Tile 3: Minimal Drop Disc */
.mt-disc-preview {
  width: 52%;
  aspect-ratio: 1 / 1;
  border-radius: 9999px;
  align-self: center;
  margin: auto 0;
  background: linear-gradient(180deg, rgba(17, 17, 17, 0.18) 0%, rgba(17, 17, 17, 0.05) 100%);
  border: 0.75px solid rgba(17, 17, 17, 0.14);
}
.mosaic-tile.is-dark .mt-disc-preview {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 100%);
  border-color: rgba(255, 255, 255, 0.24);
}

/* Tile 4: Dual-Column Lookbook */
.mt-dual-cols {
  flex: 1;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}
.mt-col {
  border-radius: 5px;
  background: rgba(17, 17, 17, 0.10);
}
.mt-col.is-a { background: rgba(17, 17, 17, 0.22); }
.mosaic-tile.is-dark .mt-col { background: rgba(255, 255, 255, 0.10); }
.mosaic-tile.is-dark .mt-col.is-a { background: rgba(255, 255, 255, 0.24); }

.mt-micro-bar {
  display: block;
  height: 3px;
  border-radius: 2px;
  background: rgba(17, 17, 17, 0.42);
}
.mosaic-tile.is-dark .mt-micro-bar { background: rgba(255, 255, 255, 0.56); }
.mt-micro-bar.is-dim { opacity: 0.4; }
.mt-micro-bar.is-w74 { width: 74%; }
.mt-micro-bar.is-w64 { width: 64%; }
.mt-micro-bar.is-w60 { width: 60%; }
.mt-micro-bar.is-w52 { width: 52%; align-self: center; }
.mt-micro-bar.is-w42 { width: 42%; }

/* 6.4s Clockwise Spotlight Choreography on Focus */
.studio-card.is-focused .mosaic-cursor-frame {
  opacity: 1;
  animation: mosaicCursorOrbit 6.4s cubic-bezier(0.32, 0.04, 0.22, 1) infinite;
}
.studio-card.is-focused .mt-1 { animation: mosaicTileSpot1 6.4s ease-in-out infinite; }
.studio-card.is-focused .mt-2 { animation: mosaicTileSpot2 6.4s ease-in-out infinite; }
.studio-card.is-focused .mt-4 { animation: mosaicTileSpot3 6.4s ease-in-out infinite; }
.studio-card.is-focused .mt-3 { animation: mosaicTileSpot4 6.4s ease-in-out infinite; }
.studio-card.is-focused .mt-1 .mt-sheen { animation: mosaicSheen1 6.4s ease-in-out infinite; }
.studio-card.is-focused .mt-2 .mt-sheen { animation: mosaicSheen2 6.4s ease-in-out infinite; }
.studio-card.is-focused .mt-4 .mt-sheen { animation: mosaicSheen3 6.4s ease-in-out infinite; }
.studio-card.is-focused .mt-3 .mt-sheen { animation: mosaicSheen4 6.4s ease-in-out infinite; }

@keyframes mosaicCursorOrbit {
  0%, 18%, 100% { transform: translate(0%, 0%); }
  25%, 43% { transform: translate(calc(100% + 1px), 0%); }
  50%, 68% { transform: translate(calc(100% + 1px), calc(100% + 1px)); }
  75%, 93% { transform: translate(0%, calc(100% + 1px)); }
}

@keyframes mosaicTileSpot1 {
  0%, 18%, 100% { transform: scale(1.04) translateY(-2px); opacity: 1; }
  25%, 93% { transform: scale(0.97); opacity: 0.62; }
}
@keyframes mosaicTileSpot2 {
  0%, 18%, 50%, 100% { transform: scale(0.97); opacity: 0.62; }
  25%, 43% { transform: scale(1.04) translateY(-2px); opacity: 1; }
}
@keyframes mosaicTileSpot3 {
  0%, 43%, 75%, 100% { transform: scale(0.97); opacity: 0.62; }
  50%, 68% { transform: scale(1.04) translateY(-2px); opacity: 1; }
}
@keyframes mosaicTileSpot4 {
  0%, 68%, 100% { transform: scale(0.97); opacity: 0.62; }
  75%, 93% { transform: scale(1.04) translateY(-2px); opacity: 1; }
}

@keyframes mosaicSheen1 {
  0% { transform: translateX(-115%); }
  18%, 100% { transform: translateX(115%); }
}
@keyframes mosaicSheen2 {
  0%, 24% { transform: translateX(-115%); }
  43%, 100% { transform: translateX(115%); }
}
@keyframes mosaicSheen3 {
  0%, 49% { transform: translateX(-115%); }
  68%, 100% { transform: translateX(115%); }
}
@keyframes mosaicSheen4 {
  0%, 74% { transform: translateX(-115%); }
  93%, 100% { transform: translateX(115%); }
}

/* =========================================================================
   CONCEPT 3: CAMPAIGN HUB — Precision Architectural Glass Blades (Zero Jelly)
   ========================================================================= */
.arch-blades-rig {
  position: relative;
  width: 78%;
  aspect-ratio: 1 / 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  padding-bottom: 6px;
}

.blades-datum {
  position: absolute;
  left: 2%;
  right: 2%;
  top: 26%;
  height: 0.75px;
  background: linear-gradient(90deg, transparent 0%, currentColor 20%, currentColor 80%, transparent 100%);
  opacity: 0.18;
  pointer-events: none;
}

.blades-peak-dot {
  position: absolute;
  top: 12%;
  right: 25.5%;
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: currentColor;
  opacity: 0.55;
  transform: scale(1);
}

.blades-row {
  position: relative;
  z-index: 2;
  width: 92%;
  height: 82%;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.glass-blade {
  flex: 1;
  border-radius: 5px 5px 2px 2px;
  transform-origin: bottom center;
  will-change: transform, opacity;
  transform: scaleY(1);
  opacity: 1;
}

.glass-blade.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.84) 0%, rgba(255, 255, 255, 0.34) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.94);
  box-shadow: 0 0 0 0.5px rgba(17, 17, 17, 0.08), inset 0 1px 0 #ffffff;
}

.glass-blade.is-light.is-peak {
  background: linear-gradient(180deg, #18181b 0%, rgba(39, 39, 42, 0.76) 100%);
  border-color: rgba(255, 255, 255, 0.30);
  box-shadow: 0 14px 24px -10px rgba(0, 0, 0, 0.34);
}

.glass-blade.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.20) 0%, rgba(255, 255, 255, 0.05) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32);
}

.glass-blade.is-dark.is-peak {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.38) 100%);
  border-color: rgba(255, 255, 255, 0.85);
  box-shadow: 0 14px 28px -8px rgba(255, 255, 255, 0.16);
}

.gb-1 { height: 38%; }
.gb-2 { height: 62%; }
.gb-3 { height: 48%; }
.gb-4 { height: 88%; }
.gb-5 { height: 58%; }

.blades-baseline {
  width: 96%;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, currentColor 18%, currentColor 82%, transparent 100%);
  opacity: 0.28;
  margin-top: 1px;
}

/* Staggered Grow-From-Nothing Choreography on Center Focus (5.2s loop) */
.studio-card.is-focused .gb-1 { animation: bladeGrow1 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .gb-2 { animation: bladeGrow2 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .gb-3 { animation: bladeGrow3 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .gb-4 { animation: bladeGrow4 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .gb-5 { animation: bladeGrow5 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .blades-datum { animation: datumReveal 5.2s ease-in-out infinite; }
.studio-card.is-focused .blades-peak-dot { animation: peakDotReveal 5.2s ease-in-out infinite; }

@keyframes bladeGrow1 {
  0%, 6% { transform: scaleY(0); opacity: 0; }
  22% { transform: scaleY(1.04); opacity: 1; }
  48% { transform: scaleY(1); opacity: 1; }
  74% { transform: scaleY(1.08); opacity: 1; }
  88%, 100% { transform: scaleY(0); opacity: 0; }
}
@keyframes bladeGrow2 {
  0%, 11% { transform: scaleY(0); opacity: 0; }
  27% { transform: scaleY(1.03); opacity: 1; }
  52% { transform: scaleY(0.92); opacity: 1; }
  76% { transform: scaleY(1); opacity: 1; }
  90%, 100% { transform: scaleY(0); opacity: 0; }
}
@keyframes bladeGrow3 {
  0%, 16% { transform: scaleY(0); opacity: 0; }
  32% { transform: scaleY(1.04); opacity: 1; }
  56% { transform: scaleY(1.10); opacity: 1; }
  78% { transform: scaleY(0.96); opacity: 1; }
  92%, 100% { transform: scaleY(0); opacity: 0; }
}
@keyframes bladeGrow4 {
  0%, 21% { transform: scaleY(0); opacity: 0; }
  37% { transform: scaleY(1.02); opacity: 1; }
  60% { transform: scaleY(1.06); opacity: 1; }
  80% { transform: scaleY(1); opacity: 1; }
  94%, 100% { transform: scaleY(0); opacity: 0; }
}
@keyframes bladeGrow5 {
  0%, 26% { transform: scaleY(0); opacity: 0; }
  42% { transform: scaleY(1.03); opacity: 1; }
  64% { transform: scaleY(0.94); opacity: 1; }
  82% { transform: scaleY(1); opacity: 1; }
  96%, 100% { transform: scaleY(0); opacity: 0; }
}
@keyframes datumReveal {
  0%, 20% { transform: translateY(18px); opacity: 0; }
  38%, 74% { transform: translateY(0px); opacity: 0.24; }
  90%, 100% { transform: translateY(-6px); opacity: 0; }
}
@keyframes peakDotReveal {
  0%, 30% { transform: translateY(8px) scale(0.4); opacity: 0; }
  44%, 76% { transform: translateY(0px) scale(1.1); opacity: 0.95; }
  90%, 100% { transform: translateY(-4px) scale(0.4); opacity: 0; }
}

/* =========================================================================
   CONCEPT 4: DOOR SCANNER — Pure Square Floating QR Check-In
   Zero solid white card box: QR floats directly on the Liquid Glass card
   ========================================================================= */
.door-scanner-viewport {
  position: relative;
  width: 78%;
  aspect-ratio: 1 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* 4 Crisp Square Optical Viewfinder Corner Brackets */
.ds-vf {
  position: absolute;
  width: 24px;
  height: 24px;
  border-color: currentColor;
  border-style: solid;
  border-width: 0;
  opacity: 0.48;
  z-index: 4;
  pointer-events: none;
  will-change: transform, opacity;
}

.ds-vf-tl { top: 4px; left: 4px; border-top-width: 1.6px; border-left-width: 1.6px; border-top-left-radius: 7px; }
.ds-vf-tr { top: 4px; right: 4px; border-top-width: 1.6px; border-right-width: 1.6px; border-top-right-radius: 7px; }
.ds-vf-bl { bottom: 4px; left: 4px; border-bottom-width: 1.6px; border-left-width: 1.6px; border-bottom-left-radius: 7px; }
.ds-vf-br { bottom: 4px; right: 4px; border-bottom-width: 1.6px; border-right-width: 1.6px; border-bottom-right-radius: 7px; }

/* Floating Transparent QR Matrix Directly on Glass */
.ds-floating-qr {
  position: relative;
  z-index: 2;
  width: 68%;
  aspect-ratio: 1 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: transform, opacity;
}

.ds-pass-qr {
  width: 100%;
  height: 100%;
  opacity: 0.86;
}

/* Precision Laser Scan Beam */
.ds-laser-bar {
  position: absolute;
  left: 8%;
  right: 8%;
  top: 50%;
  height: 24px;
  margin-top: -12px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(128, 128, 134, 0.18) 50%, transparent 100%);
}

.ds-laser-line {
  width: 100%;
  height: 1.5px;
  background: linear-gradient(90deg, transparent 0%, currentColor 18%, currentColor 82%, transparent 100%);
}

/* Dynamic-Island Style Live Verification Pill ("CHECKED IN") */
.ds-verified-pill {
  position: absolute;
  bottom: 10px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 13px;
  border-radius: 9999px;
  font-size: 8.5px;
  font-weight: 500;
  letter-spacing: 0.12em;
  white-space: nowrap;
  opacity: 0;
  transform: translateY(14px) scale(0.88);
  will-change: transform, opacity;
}

.ds-verified-pill.is-light {
  background: #111111;
  color: #ffffff;
  box-shadow: 0 10px 22px -6px rgba(0, 0, 0, 0.36);
}

.ds-verified-pill.is-dark {
  background: #ffffff;
  color: #09090b;
  box-shadow: 0 10px 26px -6px rgba(0, 0, 0, 0.72);
}

.ds-pill-check-svg {
  width: 11px;
  height: 11px;
  flex-shrink: 0;
}

.ds-pill-check-path {
  stroke-dasharray: 18;
  stroke-dashoffset: 18;
}

/* 5.6s Live Door Check-In Choreography (Focused Card Only) */
.studio-card.is-focused .ds-floating-qr {
  animation: dsQrCycle 5.6s cubic-bezier(0.24, 0.04, 0.22, 1) infinite;
}
.studio-card.is-focused .ds-vf-tl { animation: dsVfTL 5.6s ease-in-out infinite; }
.studio-card.is-focused .ds-vf-tr { animation: dsVfTR 5.6s ease-in-out infinite; }
.studio-card.is-focused .ds-vf-bl { animation: dsVfBL 5.6s ease-in-out infinite; }
.studio-card.is-focused .ds-vf-br { animation: dsVfBR 5.6s ease-in-out infinite; }
.studio-card.is-focused .ds-laser-bar { animation: dsLaserRead 5.6s cubic-bezier(0.32, 0.04, 0.24, 1) infinite; }
.studio-card.is-focused .ds-verified-pill { animation: dsPillPop 5.6s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .ds-pill-check-path { animation: dsCheckDraw 5.6s ease-out infinite; }

@keyframes dsQrCycle {
  0% { transform: translateY(30px) scale(0.90); opacity: 0; }
  16%, 50% { transform: translateY(0px) scale(1); opacity: 1; }
  58%, 80% { transform: translateY(-10px) scale(0.92); opacity: 0.72; }
  92%, 100% { transform: translateY(-38px) scale(0.86); opacity: 0; }
}

@keyframes dsVfTL {
  0%, 14%, 86%, 100% { transform: translate(0, 0); opacity: 0.38; }
  22%, 78% { transform: translate(7px, 7px); opacity: 0.96; }
}
@keyframes dsVfTR {
  0%, 14%, 86%, 100% { transform: translate(0, 0); opacity: 0.38; }
  22%, 78% { transform: translate(-7px, 7px); opacity: 0.96; }
}
@keyframes dsVfBL {
  0%, 14%, 86%, 100% { transform: translate(0, 0); opacity: 0.38; }
  22%, 78% { transform: translate(7px, -7px); opacity: 0.96; }
}
@keyframes dsVfBR {
  0%, 14%, 86%, 100% { transform: translate(0, 0); opacity: 0.38; }
  22%, 78% { transform: translate(-7px, -7px); opacity: 0.96; }
}

@keyframes dsLaserRead {
  0%, 18% { transform: translateY(-60px); opacity: 0; }
  24% { opacity: 0.95; }
  46% { transform: translateY(58px); opacity: 0.95; }
  52%, 100% { transform: translateY(64px); opacity: 0; }
}

@keyframes dsPillPop {
  0%, 48% { opacity: 0; transform: translateY(14px) scale(0.88); }
  56%, 80% { opacity: 1; transform: translateY(0px) scale(1); }
  88%, 100% { opacity: 0; transform: translateY(8px) scale(0.92); }
}

@keyframes dsCheckDraw {
  0%, 52% { stroke-dashoffset: 18; }
  62%, 82% { stroke-dashoffset: 0; }
  90%, 100% { stroke-dashoffset: 18; }
}

/* =========================================================================
   CENTER-ALIGNED EDITORIAL TITLE BLOCK
   ========================================================================= */
.card-center-meta {
  position: relative;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding-top: 6px;
}

.card-in-title {
  font-size: clamp(20px, 2.45vh, 24px);
  font-weight: 500;
  letter-spacing: -0.024em;
  line-height: 1.15;
  white-space: nowrap;
}

.card-center-meta.is-light .card-in-title { color: #111111; }
.card-center-meta.is-dark .card-in-title { color: #ffffff; }

@media (prefers-reduced-motion: reduce) {
  .studio-card.is-focused .glass-disc-anchor,
  .studio-card.is-focused .disc-ripple,
  .studio-card.is-focused .anchor-plus-path,
  .studio-card.is-focused .glass-disc-sat,
  .studio-card.is-focused .mosaic-cursor-frame,
  .studio-card.is-focused .mosaic-tile,
  .studio-card.is-focused .mt-sheen,
  .studio-card.is-focused .glass-blade,
  .studio-card.is-focused .blades-datum,
  .studio-card.is-focused .blades-peak-dot,
  .studio-card.is-focused .ds-floating-qr,
  .studio-card.is-focused .ds-vf,
  .studio-card.is-focused .ds-laser-bar,
  .studio-card.is-focused .ds-verified-pill,
  .studio-card.is-focused .ds-pill-check-path {
    animation: none !important;
  }
  .studio-card.is-focused .glass-disc-sat.is-slot-1 { opacity: 1; transform: translate(calc(-50% + 52px), calc(-50% - 78px)) scale(1); }
  .studio-card.is-focused .glass-disc-sat.is-slot-2 { opacity: 1; transform: translate(calc(-50% - 60px), calc(-50% - 66px)) scale(1); }
  .studio-card.is-focused .glass-disc-sat.is-slot-3 { opacity: 1; transform: translate(calc(-50% - 12px), calc(-50% - 118px)) scale(1); }
  .studio-card.is-focused .glass-disc-sat.is-slot-4 { opacity: 0.94; transform: translate(calc(-50% - 60px), calc(-50% - 8px)) scale(1); }
  .studio-card.is-focused .mosaic-cursor-frame { opacity: 1; }
  .studio-card.is-focused .glass-blade { transform: scaleY(1); opacity: 1; }
  .studio-card.is-focused .blades-peak-dot { opacity: 0.9; transform: scale(1); }
  .studio-card.is-focused .ds-verified-pill { opacity: 1; transform: translateY(0) scale(1); }
  .studio-card.is-focused .ds-pill-check-path { stroke-dashoffset: 0; }
}
</style>
