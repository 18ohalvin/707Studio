<template>
  <div
    class="hero-slideshow-layer w-full overflow-hidden bg-black select-none"
    :class="naturalRatio ? 'relative' : 'absolute inset-0 h-full'"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
    data-name="Hero Slideshow Layer"
  >
    <!-- Invisible sizer for Original (Source Ratio) mode so container matches first slide's native aspect ratio -->
    <template v-if="naturalRatio && slides.length > 0">
      <img
        v-if="!isVideoUrl(slides[0].url)"
        :src="sizedUrl(slides[0].url, 800)"
        alt=""
        aria-hidden="true"
        class="w-full h-auto block invisible pointer-events-none select-none"
      />
      <div v-else class="w-full aspect-[4/3] invisible pointer-events-none" aria-hidden="true" />
    </template>
    <!-- Overlapping GPU-composited slide layers (zero flash / zero unmount blink) -->
    <div
      v-for="(slide, idx) in slides"
      :key="slide.id || `${idx}_${slide.url}`"
      class="hero-slide-frame absolute inset-0 w-full h-full overflow-hidden"
      :class="getSlideFrameClasses(idx)"
      :style="getSlideFrameStyle(idx)"
      :aria-hidden="idx !== activeIndex"
    >
      <div
        class="hero-slide-motion w-full h-full relative"
        :class="{
          'is-kenburns-active': transitionStyle === 'kenburns' && idx === activeIndex && slides.length > 1 && !prefersReducedMotion
        }"
        :style="kenBurnsDurationStyle"
      >
        <video
          v-if="isVideoUrl(slide.url)"
          :src="slide.url"
          autoplay
          muted
          loop
          playsinline
          webkit-playsinline
          preload="auto"
          class="w-full h-full absolute inset-0 pointer-events-none"
          :class="mediaFitClass"
          :style="heroFramingStyle"
        />
        <img
          v-else
          v-bind="getImgAttrs(slide.url, idx)"
          :alt="slide.alt || `Slide ${idx + 1}`"
          class="w-full h-full absolute inset-0 pointer-events-none"
          :class="mediaFitClass"
          :style="heroFramingStyle"
          crossorigin="anonymous"
          draggable="false"
          @load="detectSlideTopTone(idx, $event)"
        />
      </div>
    </div>

    <!-- Continuous Gapless Top Progress Bar (Auto-adapts White on dark slides / Black on light slides) -->
    <div
      v-if="showIndicators && slides.length > 1"
      class="absolute top-0 inset-x-0 z-[18] w-full flex items-stretch gap-0"
      @click.stop
    >
      <button
        v-for="(slide, idx) in slides"
        :key="`ind_${slide.id || idx}`"
        type="button"
        @click.stop="jumpTo(idx)"
        class="hero-slide-ind-btn flex-1 pt-0 pb-[10px] px-0 bg-transparent border-0 cursor-pointer flex items-start"
        :class="isInteractive ? 'pointer-events-auto' : 'pointer-events-none'"
        :aria-label="`Slide ${idx + 1} of ${slides.length}`"
      >
        <span
          class="relative block w-full h-[3px] overflow-hidden transition-colors duration-500"
          :class="isActiveSlideLightTop ? 'bg-black/15' : 'bg-white/28'"
        >
          <span
            v-if="idx < activeIndex"
            class="block h-full w-full transition-colors duration-500"
            :class="isActiveSlideLightTop ? 'bg-black' : 'bg-white'"
          />
          <span
            v-else-if="idx === activeIndex"
            :key="`bar_${activeIndex}_${progressRunId}`"
            class="hero-slide-bar-fill block h-full origin-left transition-colors duration-500"
            :class="[
              isActiveSlideLightTop ? 'bg-black' : 'bg-white',
              { 'is-paused': isPaused }
            ]"
            :style="{ '--slide-duration': `${intervalMs}ms` }"
          />
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { responsiveImgAttrs, sizedUrl, isVideoUrl } from '../../../services/responsiveImage.ts';

export interface HeroSlideItem {
  id: string;
  url: string;
  alt?: string;
}

export type HeroSlideshowTransition = 'kenburns' | 'crossfade' | 'editorial-slide';

const props = withDefaults(defineProps<{
  slides: HeroSlideItem[];
  transitionStyle?: HeroSlideshowTransition;
  intervalSec?: number;
  showIndicators?: boolean;
  hasBottomOverlayContent?: boolean;
  mediaFitClass?: string;
  heroFramingStyle?: Record<string, any>;
  isInteractive?: boolean;
  pinnedSlideIndex?: number | null;
  naturalRatio?: boolean;
  priority?: boolean;
}>(), {
  transitionStyle: 'kenburns',
  intervalSec: 4,
  showIndicators: true,
  hasBottomOverlayContent: false,
  mediaFitClass: 'object-cover',
  heroFramingStyle: undefined,
  isInteractive: false,
  pinnedSlideIndex: null,
  priority: false
});

const activeIndex = ref(0);
const previousIndex = ref<number | null>(null);
const slideDirection = ref<'next' | 'prev'>('next');
const progressRunId = ref(0);
const prefersReducedMotion = ref(false);

const intervalMs = computed(() => {
  const sec = Number(props.intervalSec);
  const clamped = Number.isFinite(sec) ? Math.min(12, Math.max(2, sec)) : 4;
  return Math.round(clamped * 1000);
});

const isPaused = computed(() => {
  if (props.slides.length <= 1) return true;
  if (typeof props.pinnedSlideIndex === 'number' && props.pinnedSlideIndex >= 0) return true;
  return false;
});

const kenBurnsDurationStyle = computed(() => ({
  '--kb-duration': `${intervalMs.value + 1200}ms`
}));

// Per-slide top-edge luminance detection: true = light background -> Black bar; false = dark -> White bar
const slideTopIsLight = ref<Record<number, boolean>>({});
const isActiveSlideLightTop = computed(() => Boolean(slideTopIsLight.value[activeIndex.value]));

function detectSlideTopTone(idx: number, event: Event) {
  const img = event.target as HTMLImageElement | null;
  if (!img || !img.naturalWidth || !img.naturalHeight) return;
  try {
    const canvas = document.createElement('canvas');
    const sampleW = 24;
    const sampleH = 6;
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    // Sample the top 12% band of the image directly behind the top progress bar
    const srcH = Math.max(1, Math.round(img.naturalHeight * 0.12));
    ctx.drawImage(img, 0, 0, img.naturalWidth, srcH, 0, 0, sampleW, sampleH);
    const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
    let lumSum = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 32) continue;
      // Rec. 709 relative luminance (0..255)
      lumSum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      count += 1;
    }
    if (count > 0) {
      const avgLum = lumSum / count;
      slideTopIsLight.value = { ...slideTopIsLight.value, [idx]: avgLum >= 165 };
    }
  } catch {
    // Cross-origin image without CORS headers: keep default crisp white bar
  }
}

function getImgAttrs(url: string, idx: number) {
  const isPriority = props.priority && idx === 0;
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) {
    return { src: url, loading: 'eager' as const, decoding: 'async' as const };
  }
  const attrs = responsiveImgAttrs(url, { priority: isPriority });
  // Eagerly decode active + immediate next slide so transitions never stutter
  const nextIdx = props.slides.length > 0 ? (activeIndex.value + 1) % props.slides.length : 0;
  const shouldEager = idx === activeIndex.value || idx === nextIdx || idx === 0;
  return {
    ...attrs,
    src: attrs.src || sizedUrl(url, 1080),
    loading: shouldEager ? ('eager' as const) : ('lazy' as const)
  };
}

function getSlideFrameClasses(idx: number) {
  const isCurrent = idx === activeIndex.value;
  const isPrev = idx === previousIndex.value && idx !== activeIndex.value;

  if (props.transitionStyle === 'editorial-slide') {
    return {
      'is-editorial': true,
      'is-active': isCurrent,
      'is-leaving-next': isPrev && slideDirection.value === 'next',
      'is-leaving-prev': isPrev && slideDirection.value === 'prev',
      'is-waiting-next': !isCurrent && !isPrev && slideDirection.value === 'next',
      'is-waiting-prev': !isCurrent && !isPrev && slideDirection.value === 'prev'
    };
  }

  return {
    'is-dissolve': true,
    'is-active': isCurrent,
    'is-previous': isPrev
  };
}

function getSlideFrameStyle(idx: number) {
  const isCurrent = idx === activeIndex.value;
  const isPrev = idx === previousIndex.value && idx !== activeIndex.value;
  return {
    zIndex: isCurrent ? 3 : (isPrev ? 2 : 1)
  };
}

let timer: ReturnType<typeof setInterval> | null = null;

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function startTimer() {
  stopTimer();
  if (isPaused.value || props.slides.length <= 1) return;
  timer = setInterval(() => {
    goTo((activeIndex.value + 1) % props.slides.length, 'next');
  }, intervalMs.value);
}

function goTo(nextIdx: number, dir: 'next' | 'prev' = 'next') {
  const len = props.slides.length;
  if (len <= 1) return;
  const normalized = ((nextIdx % len) + len) % len;
  if (normalized === activeIndex.value) return;
  slideDirection.value = dir;
  previousIndex.value = activeIndex.value;
  activeIndex.value = normalized;
  progressRunId.value += 1;
}

function jumpTo(idx: number) {
  if (idx === activeIndex.value) return;
  goTo(idx, idx > activeIndex.value ? 'next' : 'prev');
  startTimer();
}

// Swipe support on touch devices (live / preview)
let touchStartX = 0;
let touchStartY = 0;

function onTouchStart(e: TouchEvent) {
  if (!props.isInteractive || props.slides.length <= 1) return;
  const t = e.touches[0];
  if (!t) return;
  touchStartX = t.clientX;
  touchStartY = t.clientY;
}

function onTouchEnd(e: TouchEvent) {
  if (!props.isInteractive || props.slides.length <= 1) return;
  const t = e.changedTouches[0];
  if (!t) return;
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    if (dx < 0) {
      goTo(activeIndex.value + 1, 'next');
    } else {
      goTo(activeIndex.value - 1, 'prev');
    }
    startTimer();
  }
}

watch(() => props.pinnedSlideIndex, (pinned) => {
  if (typeof pinned === 'number' && pinned >= 0 && pinned < props.slides.length) {
    if (pinned !== activeIndex.value) {
      slideDirection.value = pinned >= activeIndex.value ? 'next' : 'prev';
      previousIndex.value = activeIndex.value;
      activeIndex.value = pinned;
      progressRunId.value += 1;
    }
    stopTimer();
  } else {
    startTimer();
  }
}, { immediate: true });

watch(() => props.slides.length, (len) => {
  if (activeIndex.value >= len) {
    activeIndex.value = Math.max(0, len - 1);
    previousIndex.value = null;
  }
  startTimer();
});

watch(intervalMs, () => {
  progressRunId.value += 1;
  startTimer();
});

onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    prefersReducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  startTimer();
});

onBeforeUnmount(() => {
  stopTimer();
});
</script>

<style scoped>
/* Silk Crossfade & Cinematic Dissolve */
.hero-slide-frame.is-dissolve {
  opacity: 0;
  pointer-events: none;
  transition: opacity 1150ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity;
}

.hero-slide-frame.is-dissolve.is-previous {
  opacity: 1;
  transition: opacity 1150ms cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-slide-frame.is-dissolve.is-active {
  opacity: 1;
}

/* Subtle luxury Ken Burns breathing drift (GPU transform only) */
.hero-slide-motion {
  transform: scale(1) translate3d(0, 0, 0);
  will-change: transform;
}

.hero-slide-motion.is-kenburns-active {
  animation: hero-kenburns-drift var(--kb-duration, 5200ms) cubic-bezier(0.16, 0.6, 0.3, 1) forwards;
}

@keyframes hero-kenburns-drift {
  0% {
    transform: scale(1.005) translate3d(0, 0, 0);
  }
  100% {
    transform: scale(1.068) translate3d(0, -0.8%, 0);
  }
}

/* Editorial Parallax Slide */
.hero-slide-frame.is-editorial {
  opacity: 0;
  pointer-events: none;
  transform: translate3d(12%, 0, 0) scale(1.025);
  filter: brightness(1);
  transition:
    opacity 950ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 1050ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 1050ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform;
}

.hero-slide-frame.is-editorial.is-waiting-prev {
  transform: translate3d(-12%, 0, 0) scale(1.025);
}

.hero-slide-frame.is-editorial.is-active {
  opacity: 1;
  transform: translate3d(0, 0, 0) scale(1);
  filter: brightness(1);
}

.hero-slide-frame.is-editorial.is-leaving-next {
  opacity: 1;
  transform: translate3d(-8%, 0, 0) scale(0.975);
  filter: brightness(0.72);
}

.hero-slide-frame.is-editorial.is-leaving-prev {
  opacity: 1;
  transform: translate3d(8%, 0, 0) scale(0.975);
  filter: brightness(0.72);
}

/* Minimal 707 Hairline Progress Sweep */
.hero-slide-bar-fill {
  width: 100%;
  transform: scaleX(0);
  animation: hero-slide-progress var(--slide-duration, 4000ms) linear forwards;
  will-change: transform;
}

.hero-slide-bar-fill.is-paused {
  animation: none;
  transform: scaleX(1);
}

@keyframes hero-slide-progress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-slide-frame.is-dissolve,
  .hero-slide-frame.is-editorial {
    transition: opacity 250ms ease !important;
    transform: none !important;
  }
  .hero-slide-motion.is-kenburns-active {
    animation: none !important;
  }
}
</style>
