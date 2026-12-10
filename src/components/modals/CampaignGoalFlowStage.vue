<template>
  <Teleport to="body">
    <Transition name="goal-stage-fade">
      <div
        v-if="isOpen"
        ref="stageRef"
        class="goal-flow-overlay fixed inset-0 z-[70] flex flex-col justify-between select-none outline-none font-sans overflow-hidden"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'is-light text-[#111111]'"
        tabindex="0"
        role="dialog"
        aria-modal="true"
        :aria-label="pick('What are you building?', 'Mau bikin apa hari ini?')"
        @wheel.prevent="handleWheel"
        @pointerdown="handlePointerDown"
        @pointermove="handlePointerMove"
        @pointerup="handlePointerUp"
        @pointercancel="handlePointerUp"
        @keydown="handleKeydown"
      >
        <!-- Floating Top-Right Close Pill (Exact Landing Page Minimalism, Prompts Unsaved Progress) -->
        <button
          type="button"
          @pointerdown.stop
          @click.stop="requestCancel"
          class="goal-header-pill apple-press fixed top-[20px] right-[24px] z-30 size-[34px] rounded-full inline-flex items-center justify-center cursor-pointer"
          :class="isDark ? 'is-dark' : 'is-light'"
          :title="pick('Cancel new campaign (Esc)', 'Batal buat campaign (Esc)')"
          :aria-label="pick('Cancel new campaign', 'Batal buat campaign')"
        >
          <X class="w-4 h-4 stroke-[1.9]" />
        </button>

        <!-- Centered Gallery Main Stage (100% Matched to LandingPageView.vue Rhythm & Typography) -->
        <main class="relative z-10 flex-1 w-full h-full overflow-hidden flex flex-col items-center justify-center select-none">
          <div class="flex flex-col items-center justify-center w-full gap-[18px] md:gap-[22px]">
            <!-- Editorial Instruction Header (Exact LandingPageView.vue Placement & Scale) -->
            <section class="flex flex-col items-center gap-[6px] w-full shrink-0 px-6 pointer-events-none">
              <h1
                class="font-sans text-[28px] md:text-[34px] font-normal text-center tracking-[-0.028em] leading-[1.18] max-w-[760px] [text-wrap:balance] transition-colors duration-300"
                :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
              >
                {{ pick('What are you building?', 'Mau bikin apa hari ini?') }}
              </h1>
              <p
                class="font-sans text-[13.5px] md:text-[14.5px] font-normal text-center tracking-[-0.01em] leading-[20px] max-w-[540px] transition-colors duration-300"
                :class="isDark ? 'text-[#a3a3a3]' : 'text-[#525252]'"
              >
                {{ projectTitle
                  ? pick('Scroll or use ← → to pick a template for {title}, then click or press Enter.', 'Geser atau pakai ← → buat pilih template untuk {title}, lalu klik atau tekan Enter.', { title: projectTitle })
                  : pick('Scroll or use ← → to browse starter templates, then click or press Enter.', 'Geser atau pakai ← → buat lihat pilihan template, lalu klik atau tekan Enter.') }}
              </p>
            </section>

            <!-- 3D Endless Circular Liquid Glass Card Deck -->
            <div class="carousel-viewport">
            <div
              v-for="{ slotIdx, preset } in visibleSlots"
              :key="slotIdx"
              class="carousel-slot"
              :style="cardSlotStyle(slotIdx)"
              @mousemove="handleCardPointerMove($event, slotIdx)"
              @mouseleave="handleCardPointerLeave(slotIdx)"
              @click="handleCardClick(slotIdx, preset.id)"
            >
              <button
                :ref="(el) => setCardEl(slotIdx, el as HTMLElement | null)"
                type="button"
                class="studio-card"
                :class="[
                  isDark ? 'is-dark' : 'is-light',
                  isFocusedSlot(slotIdx) ? 'is-focused' : 'is-side'
                ]"
                :style="cardInnerStyle(slotIdx)"
                :aria-label="`${getLocalizedGoalCopy(preset.id).title} — ${getLocalizedGoalCopy(preset.id).tagline}`"
              >
                <!-- Crisp Optical Liquid Glass Card Layers -->
                <span class="card-specular-rim" aria-hidden="true" />
                <span class="card-liquid-sheen" aria-hidden="true" />
                <span class="card-liquid-glare" aria-hidden="true" />

                <!-- 707 AI APP Signature Single-Lap 16-Layer Feathered Blue Border Sheen (Center Focus Only) -->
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

                <!-- Pure Monochrome Machined Frosted Glass Kinetic Artwork -->
                <div class="card-center-body" aria-hidden="true">
                  <!-- ============================================================
                       1. TICKETING — 3-Step Sequential Spotlight + QR Laser Scan
                       ============================================================ -->
                  <div v-if="preset.id === 'ticketing'" class="visual-stage">
                    <div class="tk-rig" :class="isDark ? 'is-dark' : 'is-light'">
                      <span class="tk-rail" />
                      <span class="tk-orbit-frame" />

                      <!-- Step 1: Cover -->
                      <div class="tk-step tk-s1" :class="isDark ? 'is-dark' : 'is-light'">
                        <span class="tk-sheen" />
                        <span class="tk-hero-box" />
                        <span class="tk-cta-bar" />
                      </div>

                      <!-- Step 2: Registration Form -->
                      <div class="tk-step tk-s2" :class="isDark ? 'is-dark' : 'is-light'">
                        <span class="tk-sheen" />
                        <div class="tk-lines">
                          <span class="tk-line w-full" />
                          <span class="tk-line w-4/5 is-dim" />
                          <span class="tk-line w-3/5 is-dim" />
                        </div>
                        <span class="tk-cta-bar" />
                      </div>

                      <!-- Step 3: QR E-Pass with Sweeping Laser -->
                      <div class="tk-step tk-s3" :class="isDark ? 'is-dark' : 'is-light'">
                        <span class="tk-sheen" />
                        <div class="tk-qr-wrap">
                          <svg class="tk-qr-svg" viewBox="0 0 36 36" fill="none">
                            <rect x="3" y="3" width="11" height="11" rx="2" stroke="currentColor" stroke-width="2.2" />
                            <rect x="6.5" y="6.5" width="4" height="4" rx="0.6" fill="currentColor" />
                            <rect x="22" y="3" width="11" height="11" rx="2" stroke="currentColor" stroke-width="2.2" />
                            <rect x="25.5" y="6.5" width="4" height="4" rx="0.6" fill="currentColor" />
                            <rect x="3" y="22" width="11" height="11" rx="2" stroke="currentColor" stroke-width="2.2" />
                            <rect x="6.5" y="25.5" width="4" height="4" rx="0.6" fill="currentColor" />
                            <rect x="17" y="17" width="5" height="5" rx="0.8" fill="currentColor" />
                            <rect x="25" y="21" width="7" height="4" rx="0.8" fill="currentColor" />
                            <rect x="18" y="26" width="5" height="6" rx="0.8" fill="currentColor" />
                            <rect x="26" y="28" width="6" height="4" rx="0.8" fill="currentColor" />
                          </svg>
                          <span class="tk-laser" />
                        </div>
                        <span class="tk-pass-chip" />
                      </div>

                      <!-- Floating Monochrome Status Pill -->
                      <div class="tk-status-pill" :class="isDark ? 'is-dark' : 'is-light'">
                        <svg class="pill-check-svg" viewBox="0 0 16 16" fill="none">
                          <path class="pill-check-path" d="M3.5 8.3L6.6 11.4L12.8 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        <span>{{ pick('QR PASS READY', 'TIKET QR SIAP') }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- ============================================================
                       2. LIVE QUEUE — Cycling Machined Glass Ticket Conveyor
                       ============================================================ -->
                  <div v-else-if="preset.id === 'queue' || preset.id === 'fnb_popup'" class="visual-stage">
                    <div class="qq-rig" :class="isDark ? 'is-dark' : 'is-light'">
                      <div class="qq-card qq-c1" :class="isDark ? 'is-dark' : 'is-light'">
                        <span class="qq-sheen" />
                        <div class="qq-top-row">
                          <span class="qq-dot" />
                          <span class="qq-tag">{{ pick('NOW SERVING', 'DILAYANI') }}</span>
                        </div>
                        <span class="qq-num">#01</span>
                        <span class="qq-track"><span class="qq-fill" /></span>
                      </div>
                      <div class="qq-card qq-c2" :class="isDark ? 'is-dark' : 'is-light'">
                        <span class="qq-sheen" />
                        <div class="qq-top-row">
                          <span class="qq-dot" />
                          <span class="qq-tag">{{ pick('UP NEXT', 'BERIKUTNYA') }}</span>
                        </div>
                        <span class="qq-num">#02</span>
                        <span class="qq-track"><span class="qq-fill" /></span>
                      </div>
                      <div class="qq-card qq-c3" :class="isDark ? 'is-dark' : 'is-light'">
                        <span class="qq-sheen" />
                        <div class="qq-top-row">
                          <span class="qq-dot" />
                          <span class="qq-tag">{{ pick('IN LINE', 'MENGANTRE') }}</span>
                        </div>
                        <span class="qq-num">#03</span>
                        <span class="qq-track"><span class="qq-fill" /></span>
                      </div>
                    </div>
                  </div>

                  <!-- ============================================================
                       3. RAFFLE — 2×2 Machined Size Mosaic + Orbiting Spotlight
                       ============================================================ -->
                  <div v-else-if="preset.id === 'raffle'" class="visual-stage">
                    <div class="rf-rig" :class="isDark ? 'is-dark' : 'is-light'">
                      <div class="rf-grid-wrap">
                        <span class="rf-cursor-frame" :class="isDark ? 'is-dark' : 'is-light'" />
                        <div class="rf-grid">
                          <div class="rf-tile rf-t1" :class="isDark ? 'is-dark' : 'is-light'">
                            <span class="rf-sheen" />
                            <span class="rf-label">US</span>
                            <span class="rf-size">8</span>
                          </div>
                          <div class="rf-tile rf-t2" :class="isDark ? 'is-dark' : 'is-light'">
                            <span class="rf-sheen" />
                            <span class="rf-label">US</span>
                            <span class="rf-size">9</span>
                          </div>
                          <div class="rf-tile rf-t3" :class="isDark ? 'is-dark' : 'is-light'">
                            <span class="rf-sheen" />
                            <span class="rf-label">US</span>
                            <span class="rf-size">10</span>
                          </div>
                          <div class="rf-tile rf-t4" :class="isDark ? 'is-dark' : 'is-light'">
                            <span class="rf-sheen" />
                            <span class="rf-label">US</span>
                            <span class="rf-size">11</span>
                          </div>
                        </div>
                      </div>

                      <div class="rf-confirm-pill" :class="isDark ? 'is-dark' : 'is-light'">
                        <svg class="pill-check-svg" viewBox="0 0 16 16" fill="none">
                          <path class="pill-check-path" d="M3.5 8.3L6.6 11.4L12.8 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        <span>{{ pick('ENTRY SAVED', 'ENTRI TERCATAT') }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- ============================================================
                       4. FORM / SURVEY — Sequential Live Field Fill + Submit Press
                       ============================================================ -->
                  <div v-else-if="preset.id === 'form'" class="visual-stage">
                    <div class="fm-sheet" :class="isDark ? 'is-dark' : 'is-light'">
                      <span class="fm-sheen" />
                      <div class="fm-row fm-r1">
                        <span class="fm-bar" />
                        <span class="fm-tick" />
                      </div>
                      <div class="fm-row fm-r2">
                        <span class="fm-bar" />
                        <span class="fm-tick" />
                      </div>
                      <div class="fm-row fm-r3">
                        <span class="fm-bar" />
                        <span class="fm-tick" />
                      </div>
                      <div class="fm-submit" :class="isDark ? 'is-dark' : 'is-light'">
                        <span class="fm-submit-label">{{ pick('SUBMIT', 'KIRIM') }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- ============================================================
                       5. ANNOUNCEMENT — Editorial Glass Poster + Specular Sweep
                       ============================================================ -->
                  <div v-else-if="preset.id === 'announcement'" class="visual-stage">
                    <div class="an-frame" :class="isDark ? 'is-dark' : 'is-light'">
                      <span class="an-sheen" />
                      <div class="an-emblem">
                        <span class="an-ring" />
                        <span class="an-core" />
                      </div>
                      <div class="an-copy">
                        <span class="an-line w-3/4" />
                        <span class="an-line w-1/2 is-dim" />
                      </div>
                      <div class="an-cta" :class="isDark ? 'is-dark' : 'is-light'">
                        <span>{{ pick('EXPLORE', 'LIHAT') }}</span>
                        <span class="an-arrow">↗</span>
                      </div>
                    </div>
                  </div>

                  <!-- ============================================================
                       6. BLANK CANVAS — Exact StudioCardCarousel Frosted Disc Bloom
                       ============================================================ -->
                  <div v-else class="visual-stage bloom-stage">
                    <div
                      v-for="(sat, sIdx) in blankSatellites"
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
                        <template v-else>
                          <circle cx="12" cy="12" r="7.2" stroke="currentColor" stroke-width="1.35" />
                          <path d="M12 8.2V12L14.6 13.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
                        </template>
                      </svg>
                    </div>

                    <div class="glass-disc-anchor" :class="isDark ? 'is-dark' : 'is-light'">
                      <span class="disc-ripple" />
                      <svg class="anchor-plus-svg" viewBox="0 0 32 32" fill="none">
                        <path class="anchor-plus-path" d="M16 8V24M8 16H24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" />
                      </svg>
                    </div>
                  </div>

                  <!-- Center-Aligned Editorial Title Block (Exact StudioCardCarousel Hierarchy) -->
                  <div class="card-center-meta" :class="isDark ? 'is-dark' : 'is-light'">
                    <span class="card-in-title">{{ getLocalizedGoalCopy(preset.id).title }}</span>
                    <span class="card-in-sub">{{ getLocalizedGoalCopy(preset.id).tagline }}</span>
                  </div>
                </div>
              </button>
            </div>
            </div>

            <!-- Static Flow Pills Only (Clean, Minimal, Perfectly Aligned Across All 6 Cards) -->
            <div
              class="relative z-20 flex items-center flex-wrap justify-center gap-2 px-4 min-h-[30px] shrink-0"
              @pointerdown.stop
            >
              <template v-for="(step, idx) in activeStepsPreview" :key="`${activePreset.id}-${idx}`">
                <span
                  class="flow-step-pill inline-flex items-center gap-1.5 px-3 h-[28px] rounded-full text-[12px] font-medium tracking-[-0.01em]"
                  :class="isDark ? 'is-dark' : 'is-light'"
                >
                  <span class="flow-step-num">{{ idx + 1 }}</span>
                  <span>{{ step }}</span>
                </span>
                <ArrowRight
                  v-if="idx < activeStepsPreview.length - 1"
                  class="w-3.5 h-3.5 shrink-0"
                  :class="isDark ? 'text-white/35' : 'text-black/32'"
                />
              </template>
            </div>
          </div>
        </main>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { ArrowRight, X } from 'lucide-vue-next';
import { glassConfirm } from '../../services/glassDialog.ts';
import type { CampaignGoal } from '../../types/editor.ts';
import { CAMPAIGN_GOAL_PRESETS, type CampaignGoalPreset } from '../../utils/campaignGoals.ts';
import { useI18n } from '../../i18n/index.ts';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  dark?: boolean;
  projectTitle?: string;
}>(), {
  dark: false,
  projectTitle: ''
});

const emit = defineEmits<{
  (e: 'back'): void;
  (e: 'close'): void;
  (e: 'select', payload: { goal: CampaignGoal; useRecommendedFlow: boolean }): void;
}>();

const { pick } = useI18n();
const isDark = computed(() => props.dark);

function getLocalizedGoalCopy(goal: CampaignGoal): { title: string; tagline: string; steps: string[] } {
  switch (goal) {
    case 'ticketing':
      return {
        title: pick('Event Sign-Up & QR Pass', 'Pendaftaran Event & Tiket QR'),
        tagline: pick(
          'Collect RSVPs and send a QR pass plus PDF ticket automatically.',
          'Tamu daftar langsung dapat tiket QR dan PDF siap scan di pintu.'
        ),
        steps: [
          pick('Cover', 'Sampul'),
          pick('Sign-Up Form', 'Form Daftar'),
          pick('QR Pass', 'Tiket QR'),
          pick('PDF Ticket', 'Tiket PDF')
        ]
      };
    case 'invite_only':
      return {
        title: pick('VIP & Invite-Only', 'Khusus Tamu Undangan'),
        tagline: pick(
          'Check guests against your invite list before opening the sign-up form.',
          'Verifikasi daftar undangan dulu sebelum tamu bisa isi form.'
        ),
        steps: [
          pick('Cover', 'Sampul'),
          pick('Verify Invite', 'Cek Undangan'),
          pick('Sign-Up', 'Form Daftar'),
          pick('QR Pass', 'Tiket QR')
        ]
      };
    case 'queue':
      return {
        title: pick('Live Store Queue', 'Antrean Langsung di Toko'),
        tagline: pick(
          'Let guests check in and get a live numbered queue pass on their phone.',
          'Tamu daftar langsung dapat nomor antrean real-time di HP.'
        ),
        steps: [
          pick('Cover', 'Sampul'),
          pick('Check-In', 'Daftar Antrean'),
          pick('Queue Number', 'Nomor Antrean')
        ]
      };
    case 'fnb_popup':
      return {
        title: pick('F&B Pop-Up Queue', 'Antrean Pop-Up F&B'),
        tagline: pick(
          'Hybrid live queue + menu catalog where guests drop wishlists while waiting.',
          'Antrean live + katalog menu lengkap dengan wishlist tamu dan status sold-out.'
        ),
        steps: [
          pick('Cover', 'Sampul'),
          pick('Menu', 'Menu'),
          pick('Join Queue', 'Daftar'),
          pick('Queue Pass', 'Antrean')
        ]
      };
    case 'raffle':
      return {
        title: pick('Product Raffle', 'Raffle Produk'),
        tagline: pick(
          'Collect size and entry details with instant confirmation.',
          'Kumpulkan pilihan ukuran dan data peserta dengan konfirmasi instan.'
        ),
        steps: [
          pick('Cover', 'Sampul'),
          pick('Raffle Entry', 'Form Raffle'),
          pick('Confirmed', 'Terkonfirmasi')
        ]
      };
    case 'form':
      return {
        title: pick('Form & Survey', 'Form & Survei'),
        tagline: pick(
          'Gather guest details, feedback, or uploads with a thank-you page.',
          'Kumpulkan data tamu, survei, atau file lengkap dengan halaman terima kasih.'
        ),
        steps: [
          pick('Intro', 'Pembuka'),
          pick('Form', 'Formulir'),
          pick('Thank You', 'Terima Kasih')
        ]
      };
    case 'announcement':
      return {
        title: pick('Event Page & Link', 'Halaman Info & Link'),
        tagline: pick(
          'A clean single-page poster with a countdown or link button.',
          'Satu halaman poster simpel dengan hitung mundur atau tombol link.'
        ),
        steps: [pick('Poster & Button', 'Poster & Tombol')]
      };
    default:
      return {
        title: pick('Blank Canvas', 'Mulai dari Kosong'),
        tagline: pick(
          'Start from scratch and arrange your own pages freely.',
          'Susun sendiri halaman dan blok sesuka hati dari awal.'
        ),
        steps: [pick('Blank Page', 'Halaman Kosong')]
      };
  }
}

const blankSatellites = [
  { key: 'bc-form', icon: 'form' },
  { key: 'bc-pass', icon: 'pass' },
  { key: 'bc-media', icon: 'media' },
  { key: 'bc-clock', icon: 'clock' }
] as const;

const orderedPresets: CampaignGoalPreset[] = [
  CAMPAIGN_GOAL_PRESETS.find(p => p.id === 'ticketing')!,
  CAMPAIGN_GOAL_PRESETS.find(p => p.id === 'fnb_popup')!,
  CAMPAIGN_GOAL_PRESETS.find(p => p.id === 'queue')!,
  CAMPAIGN_GOAL_PRESETS.find(p => p.id === 'raffle')!,
  CAMPAIGN_GOAL_PRESETS.find(p => p.id === 'form')!,
  CAMPAIGN_GOAL_PRESETS.find(p => p.id === 'announcement')!,
  CAMPAIGN_GOAL_PRESETS.find(p => p.id === 'auto')!
];

const stageRef = ref<HTMLElement | null>(null);
const targetPos = ref(0);
const displayPos = ref(0);

function modIndex(pos: number): number {
  const n = orderedPresets.length;
  return ((Math.round(pos) % n) + n) % n;
}

const visibleSlots = computed(() => {
  const center = Math.round(displayPos.value);
  const out: Array<{ slotIdx: number; preset: CampaignGoalPreset }> = [];
  for (let d = -3; d <= 3; d++) {
    const slotIdx = center + d;
    out.push({ slotIdx, preset: orderedPresets[modIndex(slotIdx)] });
  }
  return out;
});

function isFocusedSlot(slotIdx: number): boolean {
  return Math.round(displayPos.value) === slotIdx;
}

const focusedSlotIdx = computed(() => Math.round(displayPos.value));
const activePreset = computed(() => orderedPresets[modIndex(displayPos.value)]);
const activeStepsPreview = computed(() => getLocalizedGoalCopy(activePreset.value.id).steps);
const isConfirmingCancel = ref(false);

async function requestCancel() {
  if (isConfirmingCancel.value) return;
  isConfirmingCancel.value = true;
  try {
    const confirmed = await glassConfirm({
      title: pick('Leave without saving?', 'Keluar tanpa simpan?'),
      message: pick(
        'Your new campaign details haven’t been saved yet. Closing now will discard them.',
        'Detail campaign baru ini belum disimpan. Kalau ditutup sekarang, isiannya bakal hilang.'
      ),
      confirmLabel: pick('Discard', 'Buang'),
      cancelLabel: pick('Keep Choosing', 'Lanjut Pilih'),
      danger: true
    });
    if (confirmed) {
      emit('close');
    } else {
      await nextTick();
      stageRef.value?.focus();
    }
  } finally {
    isConfirmingCancel.value = false;
  }
}

// ── Exact 707 AI APP 16-Layer Feathered Blue Border Sheen ───────────────────
const FOCUS_LAYER_COUNT = 16;
const FOCUS_MAX_SPAN = 56;
const FOCUS_MIN_SPAN = 7;

const FOCUS_LAYER_SPECS = Array.from({ length: FOCUS_LAYER_COUNT }, (_, i) => {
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
  if (el) cardElMap.set(slotIdx, el);
  else cardElMap.delete(slotIdx);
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
  if (typeof window === 'undefined' || !props.isOpen) return;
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
  const startCenter = 12;
  const startTime = performance.now();

  function frame(now: number) {
    const activeSvg = focusLapSvgEl;
    if (!activeSvg || !props.isOpen) {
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
    if (t < 0.18) alpha = Math.sin((t / 0.18) * (Math.PI / 2));
    else if (t > 0.72) alpha = Math.cos(((t - 0.72) / 0.28) * (Math.PI / 2));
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
  if (props.isOpen) {
    scheduleFocusLap(110);
  }
});

watch(() => props.isOpen, async (open) => {
  if (open) {
    targetPos.value = 0;
    displayPos.value = 0;
    await nextTick();
    stageRef.value?.focus();
    scheduleFocusLap(240);
  }
});

// ── 3D Perspective Ring Physics (Exact StudioCardCarousel.vue) ──────────────
const tiltX = ref(0);
const tiltY = ref(0);
const glareX = ref(50);
const glareY = ref(18);
const tiltedSlot = ref<number | null>(null);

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
  const tx = offset * baseStep - Math.sign(offset) * Math.max(0, abs - 1) * Math.round(estimatedCardW * 0.22);
  const tz = -Math.min(460, abs * 155);
  const ry = Math.max(-46, Math.min(46, -offset * 26));
  const scale = Math.max(0.56, 1 - abs * 0.145);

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

function confirmGoal(goal: CampaignGoal) {
  runFocusSingleLap();
  emit('select', {
    goal,
    useRecommendedFlow: goal !== 'auto'
  });
}

function handleCardClick(slotIdx: number, goal: CampaignGoal) {
  if (dragMoved) {
    dragMoved = false;
    return;
  }
  if (!isFocusedSlot(slotIdx)) {
    targetPos.value = slotIdx;
    return;
  }
  confirmGoal(goal);
}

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
  if (!props.isOpen || isConfirmingCancel.value) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    requestCancel();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    stepCardBy(1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stepCardBy(-1);
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    confirmGoal(activePreset.value.id);
  }
}

onMounted(() => {
  rafId = requestAnimationFrame(tick);
  window.addEventListener('resize', handleResize, { passive: true });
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
   FULL-PAGE 3D CAMPAIGN FLOW PICKER — 100% STUDIO CARD CAROUSEL DNA
   Pure Monochrome Machined Frosted Glass Artwork (Blue ONLY on Focus Sheen)
   ========================================================================= */
.goal-flow-overlay.is-light {
  background: #f2f2f2;
  cursor: grab;
}

.goal-flow-overlay.is-dark {
  background: #181818;
  cursor: grab;
}

.goal-flow-overlay:active {
  cursor: grabbing;
}

.goal-header-pill {
  border: 0.5px solid transparent;
  backdrop-filter: blur(28px) saturate(180%);
  -webkit-backdrop-filter: blur(28px) saturate(180%);
  transition: background 0.2s ease, border-color 0.2s ease;
}

.goal-header-pill.is-light {
  background: rgba(255, 255, 255, 0.72);
  border-color: rgba(17, 17, 17, 0.10);
  color: #111111;
}
.goal-header-pill.is-light:hover { background: rgba(255, 255, 255, 0.96); }

.goal-header-pill.is-dark {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.14);
  color: #f5f5f5;
}
.goal-header-pill.is-dark:hover { background: rgba(255, 255, 255, 0.14); }

/* ── Clean Static Floating Step Pills (No Outer Container, Uniform Contrast) ── */
.flow-step-pill.is-light {
  background: rgba(255, 255, 255, 0.86);
  border: 0.75px solid rgba(17, 17, 17, 0.11);
  color: #111111;
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 6px 16px -6px rgba(15, 23, 42, 0.10);
}

.flow-step-pill.is-dark {
  background: rgba(255, 255, 255, 0.09);
  border: 0.75px solid rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.90);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 8px 18px -6px rgba(0, 0, 0, 0.45);
}

.flow-step-num {
  width: 16px;
  height: 16px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
}

.flow-step-pill.is-light .flow-step-num {
  background: rgba(17, 17, 17, 0.08);
  color: rgba(17, 17, 17, 0.72);
}

.flow-step-pill.is-dark .flow-step-num {
  background: rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.85);
}

/* ── Exact StudioCardCarousel.vue 3D Perspective Stage ── */
.carousel-viewport {
  position: relative;
  width: 100%;
  height: clamp(350px, 54vh, 476px);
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

.studio-card {
  position: relative;
  width: min(clamp(256px, 38vh, 348px), 68vw);
  height: min(clamp(340px, 51vh, 456px), 88vw);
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

.studio-card.is-light {
  color: #111111;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.54) 0%, rgba(255, 255, 255, 0.26) 50%, rgba(255, 255, 255, 0.14) 100%);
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

.studio-card.is-dark {
  color: #ffffff;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0.045) 50%, rgba(255, 255, 255, 0.02) 100%);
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

.card-specular-rim {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  z-index: 8;
  background: linear-gradient(138deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.14) 32%, rgba(255, 255, 255, 0.02) 56%, rgba(255, 255, 255, 0.34) 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.48;
}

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

.card-liquid-sheen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 5;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 40%);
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
    rgba(255, 255, 255, 0.20) 0%,
    rgba(255, 255, 255, 0.08) 38%,
    rgba(255, 255, 255, 0) 80%
  );
  transition: opacity 0.4s ease;
}

.card-center-body {
  position: relative;
  z-index: 10;
  width: 100%;
  height: 100%;
  padding: 28px 24px 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
}

.visual-stage {
  position: relative;
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-center-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding-top: 8px;
}

.card-in-title {
  font-size: 21px;
  font-weight: 500;
  letter-spacing: -0.024em;
  line-height: 1.2;
}

.card-in-sub {
  font-size: 12px;
  line-height: 1.45;
  max-width: 245px;
  opacity: 0.58;
}

.pill-check-svg {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}

.pill-check-path {
  stroke-dasharray: 20;
  stroke-dashoffset: 0;
}

/* =========================================================================
   1. TICKETING — 3-Step Machined Glass Flow + Orbiting Spotlight + QR Scan
   ========================================================================= */
.tk-rig {
  position: relative;
  width: 236px;
  height: 170px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px 20px;
}

.tk-rail {
  position: absolute;
  top: 75px;
  left: 28px;
  right: 28px;
  height: 1px;
  background: currentColor;
  opacity: 0.16;
}

.tk-orbit-frame {
  position: absolute;
  top: 15px;
  left: 0px;
  width: 72px;
  height: 120px;
  border-radius: 17px;
  pointer-events: none;
  z-index: 5;
  opacity: 0;
  border: 1.25px solid rgba(17, 17, 17, 0.58);
  box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.85), 0 10px 24px -10px rgba(0, 0, 0, 0.16);
}

.tk-rig.is-dark .tk-orbit-frame {
  border-color: rgba(255, 255, 255, 0.74);
  box-shadow: 0 0 18px -4px rgba(255, 255, 255, 0.24);
}

.studio-card.is-focused .tk-orbit-frame {
  opacity: 1;
  animation: tkOrbit 6s cubic-bezier(0.32, 0.04, 0.22, 1) infinite;
}

@keyframes tkOrbit {
  0%, 24%, 100% { transform: translateX(0px); }
  32%, 56% { transform: translateX(82px); }
  64%, 90% { transform: translateX(164px); }
}

.tk-step {
  position: relative;
  z-index: 2;
  width: 64px;
  height: 112px;
  border-radius: 13px;
  padding: 9px 7px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  will-change: transform, opacity;
}

.tk-step.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.86) 0%, rgba(244, 244, 247, 0.62) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 0 0 0.5px rgba(17, 17, 17, 0.07), inset 0 1px 0 #ffffff, 0 12px 22px -10px rgba(0, 0, 0, 0.12);
}

.tk-step.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.05) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.20);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 14px 26px -10px rgba(0, 0, 0, 0.58);
}

.tk-sheen {
  position: absolute;
  inset: -40%;
  background: linear-gradient(115deg, transparent 42%, rgba(255, 255, 255, 0.36) 50%, transparent 58%);
  transform: translateX(-120%);
}

.studio-card.is-focused .tk-s1 { animation: tkSpot1 6s ease-in-out infinite; }
.studio-card.is-focused .tk-s2 { animation: tkSpot2 6s ease-in-out infinite; }
.studio-card.is-focused .tk-s3 { animation: tkSpot3 6s ease-in-out infinite; }
.studio-card.is-focused .tk-s1 .tk-sheen { animation: sheenSweep1 6s ease-in-out infinite; }
.studio-card.is-focused .tk-s2 .tk-sheen { animation: sheenSweep2 6s ease-in-out infinite; }
.studio-card.is-focused .tk-s3 .tk-sheen { animation: sheenSweep3 6s ease-in-out infinite; }

@keyframes tkSpot1 {
  0%, 24%, 100% { transform: scale(1.05) translateY(-3px); opacity: 1; }
  32%, 92% { transform: scale(0.96); opacity: 0.58; }
}
@keyframes tkSpot2 {
  0%, 24%, 64%, 100% { transform: scale(0.96); opacity: 0.58; }
  32%, 56% { transform: scale(1.05) translateY(-3px); opacity: 1; }
}
@keyframes tkSpot3 {
  0%, 56%, 100% { transform: scale(0.96); opacity: 0.58; }
  64%, 90% { transform: scale(1.05) translateY(-3px); opacity: 1; }
}

@keyframes sheenSweep1 {
  0%, 6% { transform: translateX(-120%); }
  22%, 100% { transform: translateX(120%); }
}
@keyframes sheenSweep2 {
  0%, 34% { transform: translateX(-120%); }
  52%, 100% { transform: translateX(120%); }
}
@keyframes sheenSweep3 {
  0%, 66% { transform: translateX(-120%); }
  84%, 100% { transform: translateX(120%); }
}

.tk-hero-box {
  width: 100%;
  height: 68px;
  border-radius: 7px;
  background: linear-gradient(155deg, #27272a 0%, #111111 100%);
}
.tk-step.is-dark .tk-hero-box {
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.08) 100%);
}

.tk-lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.tk-line {
  height: 4px;
  border-radius: 99px;
  background: currentColor;
  opacity: 0.52;
}
.tk-line.is-dim { opacity: 0.22; }

.tk-cta-bar {
  width: 100%;
  height: 11px;
  border-radius: 5px;
  background: #111111;
}
.tk-step.is-dark .tk-cta-bar { background: rgba(255, 255, 255, 0.86); }

.tk-qr-wrap {
  position: relative;
  width: 42px;
  height: 42px;
  margin: 12px auto 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tk-qr-svg {
  width: 38px;
  height: 38px;
  opacity: 0.85;
}

.tk-laser {
  position: absolute;
  left: -3px;
  right: -3px;
  top: 0;
  height: 1.5px;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
  opacity: 0;
}

.studio-card.is-focused .tk-laser {
  animation: tkQrScan 6s ease-in-out infinite;
}

@keyframes tkQrScan {
  0%, 63%, 88%, 100% { top: 2px; opacity: 0; }
  66% { top: 2px; opacity: 0.9; }
  76% { top: 38px; opacity: 0.9; }
  85% { top: 4px; opacity: 0; }
}

.tk-pass-chip {
  width: 34px;
  height: 5px;
  margin: 0 auto 4px;
  border-radius: 99px;
  background: currentColor;
  opacity: 0.65;
}

.tk-status-pill {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%) translateY(6px);
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.09em;
  opacity: 0;
  white-space: nowrap;
}

.tk-status-pill.is-light {
  background: #111111;
  color: #ffffff;
  box-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.32);
}

.tk-status-pill.is-dark {
  background: #ffffff;
  color: #09090b;
  box-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.55);
}

.studio-card.is-focused .tk-status-pill {
  animation: tkPillBloom 6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes tkPillBloom {
  0%, 66%, 94%, 100% { opacity: 0; transform: translateX(-50%) translateY(8px) scale(0.94); }
  73%, 88% { opacity: 1; transform: translateX(-50%) translateY(0px) scale(1); }
}

/* =========================================================================
   2. LIVE QUEUE — 3-Card Continuous Conveyor Cycling (#01 -> #02 -> #03)
   ========================================================================= */
.qq-rig {
  position: relative;
  width: 190px;
  height: 164px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qq-card {
  position: absolute;
  width: 148px;
  height: 118px;
  border-radius: 18px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  will-change: transform, opacity;
}

.qq-card.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(244, 244, 247, 0.92) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  box-shadow: 0 0 0 0.5px rgba(17, 17, 17, 0.08), inset 0 1px 0 #ffffff, 0 16px 32px -12px rgba(0, 0, 0, 0.16);
}

.qq-card.is-dark {
  background: linear-gradient(180deg, rgba(42, 54, 76, 0.95) 0%, rgba(28, 38, 56, 0.92) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 18px 36px -12px rgba(0, 0, 0, 0.68);
}

.qq-c1 { transform: translateY(14px) scale(1); opacity: 1; z-index: 3; }
.qq-c2 { transform: translateY(-6px) scale(0.90); opacity: 0.62; z-index: 2; }
.qq-c3 { transform: translateY(-24px) scale(0.80); opacity: 0.30; z-index: 1; }

.studio-card.is-focused .qq-c1 { animation: qqCycle 6.3s cubic-bezier(0.32, 0.04, 0.2, 1) infinite 0s; }
.studio-card.is-focused .qq-c2 { animation: qqCycle 6.3s cubic-bezier(0.32, 0.04, 0.2, 1) infinite -2.1s; }
.studio-card.is-focused .qq-c3 { animation: qqCycle 6.3s cubic-bezier(0.32, 0.04, 0.2, 1) infinite -4.2s; }

@keyframes qqCycle {
  0%, 24% { transform: translateY(14px) scale(1); opacity: 1; z-index: 3; }
  33% { transform: translateY(34px) scale(1.04); opacity: 0; z-index: 4; }
  34%, 58% { transform: translateY(-24px) scale(0.80); opacity: 0.30; z-index: 1; }
  67%, 92% { transform: translateY(-6px) scale(0.90); opacity: 0.65; z-index: 2; }
  100% { transform: translateY(14px) scale(1); opacity: 1; z-index: 3; }
}

.qq-sheen {
  position: absolute;
  inset: -40%;
  background: linear-gradient(115deg, transparent 42%, rgba(255, 255, 255, 0.34) 50%, transparent 58%);
  transform: translateX(-120%);
}

.studio-card.is-focused .qq-sheen {
  animation: qqSheenSweep 2.1s ease-in-out infinite;
}

@keyframes qqSheenSweep {
  0%, 20% { transform: translateX(-120%); }
  65%, 100% { transform: translateX(120%); }
}

.qq-top-row {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.qq-dot {
  width: 5.5px;
  height: 5.5px;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.85;
  animation: qqPulse 1.6s ease-in-out infinite;
}

@keyframes qqPulse {
  0%, 100% { transform: scale(1); opacity: 0.85; }
  50% { transform: scale(1.45); opacity: 0.35; }
}

.qq-tag {
  font-size: 8.5px;
  letter-spacing: 0.12em;
  font-weight: 600;
  opacity: 0.55;
}

.qq-num {
  font-size: 34px;
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
}

.qq-track {
  width: 68%;
  height: 3.5px;
  border-radius: 99px;
  background: rgba(128, 128, 128, 0.22);
  overflow: hidden;
}

.qq-fill {
  display: block;
  height: 100%;
  width: 45%;
  border-radius: 99px;
  background: currentColor;
  opacity: 0.8;
}

.studio-card.is-focused .qq-fill {
  animation: qqFillSlide 2.1s ease-in-out infinite;
}

@keyframes qqFillSlide {
  0% { width: 18%; }
  75% { width: 100%; }
  100% { width: 100%; }
}

/* =========================================================================
   3. RAFFLE — 2×2 Machined Size Mosaic + Orbiting Spotlight + Check Pill
   ========================================================================= */
.rf-rig {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.rf-grid-wrap {
  position: relative;
  width: 146px;
  height: 126px;
}

.rf-grid {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 10px;
}

.rf-cursor-frame {
  position: absolute;
  top: -4px;
  left: -4px;
  width: calc(50% - 5px + 8px);
  height: calc(50% - 5px + 8px);
  border-radius: 16px;
  z-index: 4;
  opacity: 0;
  pointer-events: none;
}

.rf-cursor-frame.is-light {
  border: 1.25px solid rgba(17, 17, 17, 0.62);
  box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.85), 0 8px 20px -8px rgba(0, 0, 0, 0.16);
}

.rf-cursor-frame.is-dark {
  border: 1.25px solid rgba(255, 255, 255, 0.78);
  box-shadow: 0 0 16px -4px rgba(255, 255, 255, 0.25);
}

.studio-card.is-focused .rf-cursor-frame {
  opacity: 1;
  animation: rfOrbit 5.6s cubic-bezier(0.32, 0.04, 0.22, 1) infinite;
}

@keyframes rfOrbit {
  0%, 16%, 100% { transform: translate(0%, 0%); }
  22%, 38% { transform: translate(calc(100% + 2px), 0%); }
  46%, 74% { transform: translate(0%, calc(100% + 2px)); }
  80%, 92% { transform: translate(calc(100% + 2px), calc(100% + 2px)); }
}

.rf-tile {
  position: relative;
  border-radius: 13px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  will-change: transform, opacity;
}

.rf-tile.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.86) 0%, rgba(244, 244, 247, 0.62) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 0 0 0.5px rgba(17, 17, 17, 0.07), inset 0 1px 0 #ffffff, 0 10px 20px -10px rgba(0, 0, 0, 0.12);
}

.rf-tile.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.05) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.20);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 12px 24px -10px rgba(0, 0, 0, 0.56);
}

.rf-sheen {
  position: absolute;
  inset: -40%;
  background: linear-gradient(115deg, transparent 42%, rgba(255, 255, 255, 0.36) 50%, transparent 58%);
  transform: translateX(-120%);
}

.studio-card.is-focused .rf-t3 { animation: rfLock 5.6s ease-in-out infinite; }
.studio-card.is-focused .rf-t3 .rf-sheen { animation: rfSheen 5.6s ease-in-out infinite; }

@keyframes rfLock {
  0%, 42%, 78%, 100% { transform: scale(1); }
  50%, 70% { transform: scale(1.06); }
}
@keyframes rfSheen {
  0%, 46% { transform: translateX(-120%); }
  64%, 100% { transform: translateX(120%); }
}

.rf-label {
  font-size: 8.5px;
  letter-spacing: 0.12em;
  opacity: 0.45;
  font-weight: 500;
}

.rf-size {
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.rf-confirm-pill {
  height: 26px;
  padding: 0 12px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.09em;
  opacity: 0.35;
}

.rf-confirm-pill.is-light {
  background: #111111;
  color: #ffffff;
  box-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.28);
}

.rf-confirm-pill.is-dark {
  background: #ffffff;
  color: #09090b;
  box-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.55);
}

.studio-card.is-focused .rf-confirm-pill {
  animation: rfPillPop 5.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes rfPillPop {
  0%, 44%, 82%, 100% { opacity: 0.35; transform: translateY(3px) scale(0.95); }
  52%, 74% { opacity: 1; transform: translateY(0) scale(1.02); }
}

/* =========================================================================
   4. FORM / SURVEY — Sequential Live Field Typing + Submit Press
   ========================================================================= */
.fm-sheet {
  position: relative;
  width: 186px;
  padding: 16px;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
}

.fm-sheet.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(244, 244, 247, 0.64) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 0 0 0.5px rgba(17, 17, 17, 0.07), inset 0 1px 0 #ffffff, 0 16px 32px -12px rgba(0, 0, 0, 0.14);
}

.fm-sheet.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.05) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.20);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26), 0 18px 34px -12px rgba(0, 0, 0, 0.62);
}

.fm-sheen {
  position: absolute;
  inset: -40%;
  background: linear-gradient(115deg, transparent 42%, rgba(255, 255, 255, 0.28) 50%, transparent 58%);
  transform: translateX(-120%);
}

.studio-card.is-focused .fm-sheen {
  animation: fmSheenSweep 5.2s ease-in-out infinite;
}

@keyframes fmSheenSweep {
  0%, 66% { transform: translateX(-120%); }
  88%, 100% { transform: translateX(120%); }
}

.fm-row {
  height: 24px;
  border-radius: 8px;
  padding: 0 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 0.75px solid rgba(128, 128, 128, 0.24);
  background: rgba(128, 128, 128, 0.06);
}

.fm-bar {
  height: 4px;
  border-radius: 99px;
  background: currentColor;
  width: 0%;
  opacity: 0.65;
}

.fm-tick {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.14;
}

.studio-card.is-focused .fm-r1 .fm-bar { animation: fmFill1 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .fm-r2 .fm-bar { animation: fmFill2 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .fm-r3 .fm-bar { animation: fmFill3 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .fm-r1 .fm-tick { animation: fmTick1 5.2s ease infinite; }
.studio-card.is-focused .fm-r2 .fm-tick { animation: fmTick2 5.2s ease infinite; }
.studio-card.is-focused .fm-r3 .fm-tick { animation: fmTick3 5.2s ease infinite; }

@keyframes fmFill1 { 0%, 6% { width: 8%; } 22%, 88% { width: 72%; } 96%, 100% { width: 8%; } }
@keyframes fmFill2 { 0%, 22% { width: 8%; } 40%, 88% { width: 84%; } 96%, 100% { width: 8%; } }
@keyframes fmFill3 { 0%, 40% { width: 8%; } 58%, 88% { width: 58%; } 96%, 100% { width: 8%; } }
@keyframes fmTick1 { 0%, 20%, 94%, 100% { opacity: 0.14; transform: scale(1); } 25%, 88% { opacity: 0.85; transform: scale(1.2); } }
@keyframes fmTick2 { 0%, 38%, 94%, 100% { opacity: 0.14; transform: scale(1); } 43%, 88% { opacity: 0.85; transform: scale(1.2); } }
@keyframes fmTick3 { 0%, 56%, 94%, 100% { opacity: 0.14; transform: scale(1); } 61%, 88% { opacity: 0.85; transform: scale(1.2); } }

.fm-submit {
  height: 26px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9.5px;
  letter-spacing: 0.11em;
  font-weight: 600;
  margin-top: 2px;
}

.fm-submit.is-light { background: #111111; color: #ffffff; }
.fm-submit.is-dark { background: #ffffff; color: #09090b; }

.studio-card.is-focused .fm-submit {
  animation: fmSubmitPress 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@keyframes fmSubmitPress {
  0%, 64%, 100% { transform: scale(1); }
  70% { transform: scale(0.93); }
  78%, 88% { transform: scale(1.03); }
}

/* =========================================================================
   5. ANNOUNCEMENT — Machined Editorial Frame + Specular Sweep + Arrow Nudge
   ========================================================================= */
.an-frame {
  position: relative;
  width: 126px;
  height: 174px;
  border-radius: 20px;
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
}

.an-frame.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(244, 244, 247, 0.62) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 0 0 0.5px rgba(17, 17, 17, 0.08), inset 0 1px 0 #ffffff, 0 16px 32px -12px rgba(0, 0, 0, 0.16);
}

.an-frame.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.05) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 18px 34px -12px rgba(0, 0, 0, 0.64);
}

.an-sheen {
  position: absolute;
  inset: -40%;
  background: linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, 0.38) 50%, transparent 60%);
  transform: translateX(-120%);
}

.studio-card.is-focused .an-sheen {
  animation: anSweep 4.4s ease-in-out infinite;
}

@keyframes anSweep {
  0%, 20% { transform: translateX(-120%); }
  60%, 100% { transform: translateX(120%); }
}

.an-emblem {
  position: relative;
  width: 52px;
  height: 52px;
  margin-top: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.an-ring {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  border: 1px solid currentColor;
  opacity: 0.22;
}

.studio-card.is-focused .an-ring {
  animation: anRingPulse 3.6s ease-out infinite;
}

@keyframes anRingPulse {
  0% { transform: scale(0.85); opacity: 0.42; }
  70%, 100% { transform: scale(1.55); opacity: 0; }
}

.an-core {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(17, 17, 17, 0.22) 0%, rgba(17, 17, 17, 0.06) 100%);
  border: 0.75px solid rgba(17, 17, 17, 0.16);
}
.an-frame.is-dark .an-core {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.06) 100%);
  border-color: rgba(255, 255, 255, 0.28);
}

.an-copy {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.an-line {
  height: 4.5px;
  border-radius: 99px;
  background: currentColor;
  opacity: 0.56;
}
.an-line.is-dim { opacity: 0.24; }

.an-cta {
  width: 100%;
  height: 26px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 9px;
  letter-spacing: 0.1em;
  font-weight: 600;
}

.an-cta.is-light { background: #111111; color: #ffffff; }
.an-cta.is-dark { background: #ffffff; color: #09090b; }

.an-arrow {
  display: inline-block;
}

.studio-card.is-focused .an-arrow {
  animation: anArrowNudge 2.4s ease-in-out infinite;
}

@keyframes anArrowNudge {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(2.5px, -2.5px); }
}

/* =========================================================================
   6. BLANK CANVAS — Exact StudioCardCarousel Frosted Satellite Disc Bloom
   ========================================================================= */
.bloom-stage {
  position: relative;
}

.glass-disc-anchor {
  position: relative;
  z-index: 4;
  width: clamp(68px, 9.4vh, 86px);
  height: clamp(68px, 9.4vh, 86px);
  margin-top: clamp(32px, 4.4vh, 42px);
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.glass-disc-anchor.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.90) 0%, rgba(244, 244, 247, 0.70) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 0 0 0.5px rgba(17, 17, 17, 0.08), inset 0 1px 0 #ffffff, 0 14px 28px -10px rgba(0, 0, 0, 0.16);
}

.glass-disc-anchor.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.17) 0%, rgba(255, 255, 255, 0.07) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.24);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 16px 32px -10px rgba(0, 0, 0, 0.65);
}

.disc-ripple {
  position: absolute;
  inset: -4px;
  border-radius: 9999px;
  border: 1px solid currentColor;
  opacity: 0;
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
  22% { transform: scale(1.06); opacity: 0.24; }
  48%, 100% { transform: scale(1.44); opacity: 0; }
}

@keyframes discPlusTurn {
  0%, 10% { transform: rotate(0deg); }
  26%, 74% { transform: rotate(90deg); }
  90%, 100% { transform: rotate(90deg); }
}

.glass-disc-sat {
  position: absolute;
  top: 50%;
  left: 50%;
  margin-top: clamp(32px, 4.4vh, 42px);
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
  box-shadow: 0 0 0 0.5px rgba(17, 17, 17, 0.07), inset 0 1px 0 #ffffff, 0 12px 24px -10px rgba(0, 0, 0, 0.14);
}

.glass-disc-sat.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.06) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.30), 0 14px 28px -10px rgba(0, 0, 0, 0.60);
}

.sat-glyph {
  width: 44%;
  height: 44%;
  opacity: 0.86;
}

.glass-disc-sat.is-slot-1 { width: clamp(72px, 9.8vh, 92px); height: clamp(72px, 9.8vh, 92px); z-index: 3; }
.glass-disc-sat.is-slot-2 { width: clamp(58px, 8vh, 74px); height: clamp(58px, 8vh, 74px); z-index: 3; }
.glass-disc-sat.is-slot-3 { width: clamp(48px, 6.6vh, 62px); height: clamp(48px, 6.6vh, 62px); z-index: 2; }
.glass-disc-sat.is-slot-4 { width: clamp(40px, 5.6vh, 52px); height: clamp(40px, 5.6vh, 52px); z-index: 2; }

.studio-card.is-focused .glass-disc-sat.is-slot-1 { animation: satBloom1 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .glass-disc-sat.is-slot-2 { animation: satBloom2 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .glass-disc-sat.is-slot-3 { animation: satBloom3 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.studio-card.is-focused .glass-disc-sat.is-slot-4 { animation: satBloom4 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }

@keyframes satBloom1 {
  0%, 10% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
  26% { opacity: 1; transform: translate(calc(-50% + clamp(44px, 5.8vh, 60px)), calc(-50% - clamp(64px, 8.6vh, 86px))) scale(1.03); }
  48% { opacity: 1; transform: translate(calc(-50% + clamp(48px, 6.2vh, 64px)), calc(-50% - clamp(70px, 9.2vh, 92px))) scale(1); }
  72% { opacity: 1; transform: translate(calc(-50% + clamp(43px, 5.7vh, 59px)), calc(-50% - clamp(63px, 8.5vh, 85px))) scale(1.01); }
  88%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
}

@keyframes satBloom2 {
  0%, 14% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
  30% { opacity: 1; transform: translate(calc(-50% - clamp(50px, 6.6vh, 68px)), calc(-50% - clamp(52px, 7.2vh, 74px))) scale(1.03); }
  52% { opacity: 1; transform: translate(calc(-50% - clamp(54px, 7.1vh, 72px)), calc(-50% - clamp(58px, 7.8vh, 80px))) scale(1); }
  74% { opacity: 1; transform: translate(calc(-50% - clamp(49px, 6.5vh, 67px)), calc(-50% - clamp(51px, 7.1vh, 73px))) scale(1.01); }
  90%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
}

@keyframes satBloom3 {
  0%, 18% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
  34% { opacity: 1; transform: translate(calc(-50% - clamp(10px, 1.4vh, 18px)), calc(-50% - clamp(98px, 13.2vh, 132px))) scale(1.03); }
  56% { opacity: 1; transform: translate(calc(-50% - clamp(7px, 1vh, 14px)), calc(-50% - clamp(104px, 13.8vh, 138px))) scale(1); }
  76% { opacity: 1; transform: translate(calc(-50% - clamp(11px, 1.5vh, 19px)), calc(-50% - clamp(97px, 13.1vh, 131px))) scale(1.01); }
  92%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
}

@keyframes satBloom4 {
  0%, 22% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
  38% { opacity: 0.94; transform: translate(calc(-50% - clamp(52px, 7vh, 70px)), calc(-50% - clamp(4px, 0.7vh, 10px))) scale(1.02); }
  60% { opacity: 0.94; transform: translate(calc(-50% - clamp(56px, 7.4vh, 74px)), calc(-50% - clamp(9px, 1.2vh, 15px))) scale(1); }
  78% { opacity: 0.94; transform: translate(calc(-50% - clamp(51px, 6.9vh, 69px)), calc(-50% - clamp(3px, 0.6vh, 9px))) scale(1.01); }
  94%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.14); }
}

/* ── Full-Page Entrance Transition ── */
.goal-stage-fade-enter-active {
  transition: opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1), transform 0.34s cubic-bezier(0.16, 1, 0.3, 1);
}
.goal-stage-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.goal-stage-fade-enter-from {
  opacity: 0;
  transform: scale(0.985);
}
.goal-stage-fade-leave-to {
  opacity: 0;
  transform: scale(1.015);
}

@media (prefers-reduced-motion: reduce) {
  .tk-orbit-frame, .tk-step, .tk-sheen, .tk-laser, .tk-status-pill,
  .qq-card, .qq-sheen, .qq-dot, .qq-fill,
  .rf-cursor-frame, .rf-tile, .rf-sheen, .rf-confirm-pill,
  .fm-sheen, .fm-bar, .fm-tick, .fm-submit,
  .an-sheen, .an-ring, .an-arrow,
  .glass-disc-anchor, .disc-ripple, .anchor-plus-path, .glass-disc-sat {
    animation: none !important;
  }
}
</style>
