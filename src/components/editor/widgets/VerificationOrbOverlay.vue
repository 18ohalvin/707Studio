<template>
  <Transition name="orb-overlay-fade">
    <div
      v-if="isVisible"
      :class="inline
        ? 'absolute inset-0 z-20 flex items-center justify-center overflow-visible select-none pointer-events-none bg-transparent'
        : ['absolute inset-0 z-40 flex flex-col items-center justify-center overflow-hidden select-none pointer-events-auto font-707', transparentBg ? 'bg-transparent' : 'bg-[#f5f5f5]']"
      role="status"
      aria-live="polite"
    >
      <!-- Centerpiece Stage: Charcoal Orb -> Brief Luminous Blue Bloom & Evaporate -> Pure 0-to-100 SVG Check-Circle -->
      <div
        :class="inline
          ? 'relative w-[196px] h-[196px] shrink-0 flex items-center justify-center'
          : 'relative w-[320px] h-[320px] max-w-[86%] aspect-square flex items-center justify-center'"
      >
        <!-- 60fps Stippled Particle Canvas (Turns Luminous Blue on Verified, Then Completely Fades Out to 0) -->
        <canvas
          ref="canvasRef"
          class="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />

        <!-- Crisp Monochrome SVG Check-Circle: Draws cleanly from 0% to 100% Once Dots Evaporate, Then Softly Exhales Before Page Swap -->
        <Transition name="verify-svg-pop">
          <div
            v-if="status === 'verified' && !hideVerifiedCheck"
            class="relative z-10 flex items-center justify-center"
            aria-hidden="true"
          >
            <svg
              class="verify-check-svg w-[76px] h-[76px]"
              viewBox="0 0 76 76"
              fill="none"
            >
              <!-- Outer Circle Path (0 -> 100% draw starting cleanly from top) -->
              <circle
                class="verify-circle-stroke"
                cx="38"
                cy="38"
                r="34"
                stroke="#111111"
                stroke-width="1.65"
                stroke-linecap="round"
                pathLength="100"
                transform="rotate(-90 38 38)"
              />
              <!-- Inner Checkmark Path (0 -> 100% draw) -->
              <path
                class="verify-tick-stroke"
                d="M24.5 39.2L33.8 48.5L52.2 29.2"
                stroke="#111111"
                stroke-width="1.85"
                stroke-linecap="round"
                stroke-linejoin="round"
                pathLength="100"
              />
            </svg>
          </div>
        </Transition>
      </div>

      <!-- Quiet Monochrome Status Caption (Zero Blue Text; hidden in inline hero mode) -->
      <div v-if="!inline" class="absolute bottom-[58px] inset-x-0 flex flex-col items-center justify-center gap-1 px-6 text-center">
        <Transition name="orb-label-swap" mode="out-in">
          <div v-if="status === 'verified'" key="verified" class="flex flex-col items-center gap-1">
            <p class="font-707 font-medium text-[14px] leading-[18px] tracking-[0.01em] text-black">
              {{ verifiedTitle }}
            </p>
            <p class="font-707 font-normal text-[12px] leading-[16px] text-[#737373]">
              {{ verifiedSubtitle }}
            </p>
          </div>
          <p
            v-else-if="status === 'checking'"
            key="checking"
            class="font-707 font-normal text-[13px] leading-[18px] tracking-[0.01em] text-[#8a8a8a] animate-pulse"
          >
            {{ checkingLabel }}
          </p>
        </Transition>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';

const props = withDefaults(defineProps<{
  status: 'idle' | 'checking' | 'verified' | 'exiting' | 'error';
  checkingLabel?: string;
  verifiedTitle?: string;
  verifiedSubtitle?: string;
  transparentBg?: boolean;
  hideVerifiedCheck?: boolean;
  inline?: boolean;
}>(), {
  checkingLabel: 'Checking…',
  verifiedTitle: 'Verified',
  verifiedSubtitle: 'Taking you to the next step…',
  transparentBg: false,
  hideVerifiedCheck: false,
  inline: false
});

const canvasRef = ref<HTMLCanvasElement | null>(null);
const isVisible = computed(() => props.status === 'checking' || props.status === 'verified' || props.status === 'exiting');

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ringAngle: number;
  ringJitter: number;
  sx: number;
  sy: number;
  sz: number;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
  blueShade: number;
  size: number;
  baseAlpha: number;
  phase: number;
}

const PARTICLE_COUNT = 540;
let particles: Particle[] = [];
let rafId: number | null = null;
let startTime = 0;
let verifiedAt: number | null = null;

function seedParticles(): Particle[] {
  const list: Particle[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const yNorm = 1 - (i / (PARTICLE_COUNT - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;
    const radialWeight = 0.58 + 0.42 * Math.pow(Math.random(), 0.42);
    const sx = Math.cos(theta) * radiusAtY * radialWeight;
    const sy = yNorm * radialWeight;
    const sz = Math.sin(theta) * radiusAtY * radialWeight;

    const ringAngle = (i / PARTICLE_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
    const ringJitter = (Math.random() - 0.5) * 0.2;

    const orbitAngle = (i / PARTICLE_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
    const orbitBand = Math.pow(Math.random(), 0.65);
    const orbitRadius = 56 + orbitBand * 56;
    const orbitSpeed = (0.34 + (1 - orbitBand) * 0.36) * (i % 7 === 0 ? -0.6 : 1);

    list.push({
      x: Math.cos(ringAngle) * 34,
      y: Math.sin(ringAngle) * 34,
      vx: 0,
      vy: 0,
      ringAngle,
      ringJitter,
      sx,
      sy,
      sz,
      orbitAngle,
      orbitRadius,
      orbitSpeed,
      blueShade: Math.random(),
      size: 0.78 + Math.random() * 0.85,
      baseAlpha: 0.22 + Math.random() * 0.58,
      phase: Math.random() * Math.PI * 2
    });
  }
  return list;
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function startLoop() {
  stopLoop();
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const cssSize = 320;
  canvas.width = Math.round(cssSize * dpr);
  canvas.height = Math.round(cssSize * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  particles = seedParticles();
  startTime = performance.now();
  verifiedAt = props.status === 'verified' ? startTime : null;

  const center = cssSize / 2;
  const maxSphereRadius = 96;
  const tightRingRadius = 36;

  const tick = (now: number) => {
    const elapsed = (now - startTime) / 1000;
    ctx.clearRect(0, 0, cssSize, cssSize);

    if ((props.status === 'verified' || props.status === 'exiting') && verifiedAt === null) {
      verifiedAt = now;
    } else if (props.status !== 'verified' && props.status !== 'exiting') {
      verifiedAt = null;
    }

    const verifiedElapsed = verifiedAt !== null ? (now - verifiedAt) / 1000 : 0;

    // Beat A (0.00s -> 0.34s after verified): Dots morph charcoal -> luminous 707 Blue with ambient light
    const blueRaw = verifiedAt !== null ? Math.min(1, verifiedElapsed / 0.34) : 0;
    const blueEase = 1 - Math.pow(1 - blueRaw, 3);

    // Beat B (0.36s -> 0.82s after verified): Dots + blue ambience smoothly evaporate to 0, leaving pure clean checkmark
    const vanishRaw = verifiedAt !== null ? Math.max(0, Math.min(1, (verifiedElapsed - 0.36) / 0.46)) : 0;
    const vanishEase = vanishRaw * vanishRaw * (3 - 2 * vanishRaw);
    const orbPresence = 1 - vanishEase;

    // Once completely evaporated, clear canvas cleanly and stop burning frames
    if (orbPresence <= 0.002) {
      stopLoop();
      return;
    }

    const bloomProgress = Math.min(1, elapsed / 0.42);
    const bloomEase = 1 - Math.pow(1 - bloomProgress, 3);

    const cycleT = elapsed * 1.15;
    const waveEnvelope = Math.max(0, Math.sin(Math.max(0, elapsed - 0.32) * 1.75)) * bloomEase * (1 - blueEase);

    const rotY = elapsed * 0.52;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);

    const vortexAngle = cycleT * 1.05 - 0.8;
    const vortexX = Math.cos(vortexAngle) * 44;
    const vortexY = Math.sin(vortexAngle * 0.85) * 38;

    // Soft ambient blue light blooming briefly from the dots, then fading completely to 0
    const ambientStrength = blueEase * orbPresence;
    if (ambientStrength > 0.01) {
      const haloRadius = 118 + vanishEase * 32;
      const haloGrad = ctx.createRadialGradient(center, center, 24, center, center, haloRadius);
      haloGrad.addColorStop(0, `rgba(96, 165, 250, ${(0.06 * ambientStrength).toFixed(3)})`);
      haloGrad.addColorStop(0.45, `rgba(13, 114, 203, ${(0.22 * ambientStrength).toFixed(3)})`);
      haloGrad.addColorStop(0.75, `rgba(59, 130, 246, ${(0.09 * ambientStrength).toFixed(3)})`);
      haloGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(center, center, haloRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const rx = p.sx * cosY - p.sz * sinY;
      const rz = p.sx * sinY + p.sz * cosY;
      const ry = p.sy;

      const rRing = tightRingRadius * (1 + p.ringJitter * 0.35);
      const ringX = Math.cos(p.ringAngle + elapsed * 0.4) * rRing;
      const ringY = Math.sin(p.ringAngle + elapsed * 0.4) * rRing;

      const breathe = 1 + Math.sin(elapsed * 2.1 + p.phase) * 0.032;
      const sphereX = rx * maxSphereRadius * breathe;
      const sphereY = ry * maxSphereRadius * breathe;

      let checkingX = ringX + (sphereX - ringX) * bloomEase;
      let checkingY = ringY + (sphereY - ringY) * bloomEase;

      if (waveEnvelope > 0.001) {
        const dx = checkingX - vortexX;
        const dy = checkingY - vortexY;
        const dist = Math.hypot(dx, dy) + 0.001;

        const curlX = Math.sin(checkingY * 0.026 + cycleT * 1.4 + p.phase * 0.25) * 26 * waveEnvelope;
        const curlY = Math.cos(checkingX * 0.026 - cycleT * 1.2 + p.phase * 0.25) * 26 * waveEnvelope;

        const pushRadius = 78;
        let pushX = 0;
        let pushY = 0;
        if (dist < pushRadius) {
          const strength = Math.pow(1 - dist / pushRadius, 1.65) * 52 * waveEnvelope;
          pushX = ((dx / dist) * 0.78 - (dy / dist) * 0.45) * strength;
          pushY = ((dy / dist) * 0.78 + (dx / dist) * 0.45) * strength;
        }

        checkingX += curlX + pushX;
        checkingY += curlY + pushY;
      }

      // Gently expand outward as the blue dots evaporate into clean air
      const orbA = p.orbitAngle + elapsed * p.orbitSpeed;
      const expandOut = 1 + vanishEase * 0.28;
      const orbitX = Math.cos(orbA) * p.orbitRadius * expandOut;
      const orbitY = Math.sin(orbA) * p.orbitRadius * expandOut;

      const targetX = checkingX + (orbitX - checkingX) * blueEase;
      const targetY = checkingY + (orbitY - checkingY) * blueEase;

      const stiffness = 0.11 + blueEase * 0.05;
      const damping = 0.76 - blueEase * 0.03;
      p.vx = (p.vx + (targetX - p.x) * stiffness) * damping;
      p.vy = (p.vy + (targetY - p.y) * stiffness) * damping;
      p.x += p.vx;
      p.y += p.vy;

      const depthFactor = 0.55 + 0.45 * ((rz + 1) * 0.5);
      const alpha =
        p.baseAlpha *
        (depthFactor * (1 - blueEase) + 0.92 * blueEase) *
        (0.45 + 0.55 * bloomEase) *
        orbPresence;

      const blueR = 13 + p.blueShade * 83;
      const blueG = 114 + p.blueShade * 51;
      const blueB = 203 + p.blueShade * 47;
      const r = Math.round(17 + (blueR - 17) * blueEase);
      const g = Math.round(17 + (blueG - 17) * blueEase);
      const b = Math.round(17 + (blueB - 17) * blueEase);

      const drawX = center + p.x;
      const drawY = center + p.y;

      if (ambientStrength > 0.08 && i % 4 === 0) {
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.24 * blueEase).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.size * (3.2 + blueEase * 1.4), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(drawX, drawY, p.size * (1 + blueEase * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}

watch(
  isVisible,
  async (visible) => {
    if (visible) {
      await nextTick();
      startLoop();
    } else {
      stopLoop();
      verifiedAt = null;
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  stopLoop();
});
</script>

<style scoped>
/* Crisp 0 -> 100% SVG Line Draw Choreography (Starts right as blue dots evaporate cleanly away) */
.verify-check-svg {
  animation: verifySvgSettle 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.42s both;
}

.verify-circle-stroke {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: verifyLineDraw 0.56s cubic-bezier(0.65, 0, 0.35, 1) 0.48s forwards;
}

.verify-tick-stroke {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: verifyLineDraw 0.38s cubic-bezier(0.22, 1, 0.36, 1) 0.88s forwards;
}

@keyframes verifyLineDraw {
  from {
    stroke-dashoffset: 100;
  }
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes verifySvgSettle {
  0% {
    transform: scale(0.92);
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
  72% {
    transform: scale(1.03);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.verify-svg-pop-enter-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.verify-svg-pop-leave-active {
  transition: opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1), transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}
.verify-svg-pop-enter-from {
  opacity: 0;
}
.verify-svg-pop-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}

.orb-overlay-fade-enter-active {
  transition: opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}
.orb-overlay-fade-leave-active {
  transition: opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}
.orb-overlay-fade-enter-from,
.orb-overlay-fade-leave-to {
  opacity: 0;
}

.orb-label-swap-enter-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}
.orb-label-swap-leave-active {
  transition: opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1), transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
.orb-label-swap-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.orb-label-swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
