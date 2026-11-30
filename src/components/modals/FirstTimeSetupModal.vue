<template>
  <Teleport to="body">
    <Transition name="wizard-modal">
      <div
        v-if="isOpen"
        class="gate-modal-overlay"
        :class="isDark ? 'is-dark' : 'is-light'"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="stepHeadingId"
      >
        <div
          class="gate-modal-card is-wizard"
          :class="isDark ? 'is-dark' : 'is-light'"
          @click.stop
        >
          <!-- Top Bar: Official 707 Design Studio Mark + 3-Step Progress Stepper -->
          <div class="gate-wizard-top">
            <img
              :src="FIGMA_ASSETS.logoDesignStudio"
              alt="707 Design Studio"
              class="gate-modal-mark"
              :class="isDark ? 'is-dark' : 'is-light'"
            />

            <div class="gate-stepper" :aria-label="pick('Setup progress', 'Progres pengaturan')">
              <button
                v-for="n in 3"
                :key="n"
                type="button"
                class="gate-step-pill"
                :class="{
                  'is-active': currentStep === n,
                  'is-done': n < currentStep,
                  'is-dark': isDark,
                  'is-clickable': n <= maxStepReached
                }"
                :disabled="n > maxStepReached"
                :aria-label="pick('Step {n} of 3', 'Langkah {n} dari 3', { n })"
                @click="goToStep(n)"
              />
              <span class="gate-step-counter" :class="isDark ? 'is-dark' : 'is-light'">
                {{ currentStep }} / 3
              </span>
            </div>
          </div>

          <!-- ===============================================================
               STEP 1: WORKSPACE ACCESS & DIAGNOSTICS
               =============================================================== -->
          <div v-if="currentStep === 1" key="step-1" class="gate-step-pane">
            <h2
              id="setup-wizard-title-1"
              class="gate-modal-title"
              :class="isDark ? 'is-dark' : 'is-light'"
            >
              {{ pick('Set up your workspace', 'Atur workspace kamu') }}
            </h2>
            <p class="gate-modal-sub" :class="isDark ? 'is-dark' : 'is-light'">
              {{ pick('Turn on device permissions so QR check-in and live campaign alerts work smoothly.', 'Aktifkan izin perangkat biar scan QR di pintu dan notifikasi campaign jalan lancar.') }}
            </p>

            <div class="gate-perm-list">
              <!-- Camera Permission (Door Scanner QR Check-In) -->
              <div class="gate-perm-row" :class="isDark ? 'is-dark' : 'is-light'">
                <div class="gate-perm-info">
                  <Camera class="gate-perm-icon" :class="isDark ? 'is-dark' : 'is-light'" />
                  <div class="min-w-0">
                    <div class="gate-perm-title">{{ pick('Camera access', 'Akses kamera') }}</div>
                    <div class="gate-perm-desc" :class="isDark ? 'is-dark' : 'is-light'">
                      {{ pick('Scan guest QR passes right from the Door Scanner.', 'Scan tiket QR tamu langsung dari Door Scanner.') }}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  class="gate-switch"
                  :class="{ 'is-on': cameraEnabled, 'is-dark': isDark }"
                  role="switch"
                  :aria-checked="cameraEnabled"
                  :aria-label="pick('Toggle camera access', 'Atur akses kamera')"
                  @click="toggleCamera"
                />
              </div>

              <!-- Notifications Permission (Live Drop & Approval Alerts) -->
              <div class="gate-perm-row" :class="isDark ? 'is-dark' : 'is-light'">
                <div class="gate-perm-info">
                  <Bell class="gate-perm-icon" :class="isDark ? 'is-dark' : 'is-light'" />
                  <div class="min-w-0">
                    <div class="gate-perm-title">{{ pick('Live notifications', 'Notifikasi langsung') }}</div>
                    <div class="gate-perm-desc" :class="isDark ? 'is-dark' : 'is-light'">
                      {{ pick('Get updates on approvals, live campaigns, and guest check-ins.', 'Dapat info soal persetujuan, status campaign, dan tamu yang check-in.') }}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  class="gate-switch"
                  :class="{ 'is-on': notificationsEnabled, 'is-dark': isDark }"
                  role="switch"
                  :aria-checked="notificationsEnabled"
                  :aria-label="pick('Toggle live notifications', 'Atur notifikasi langsung')"
                  @click="toggleNotifications"
                />
              </div>
            </div>

            <label class="gate-diag-check" :class="isDark ? 'is-dark' : 'is-light'">
              <input v-model="diagnosticsEnabled" type="checkbox" />
              <span>{{ pick('Share anonymous usage info to help keep Studio running smoothly', 'Kirim laporan error ringan untuk bantu jaga performa Studio') }}</span>
            </label>

            <p class="gate-perm-req-hint" :class="isDark ? 'is-dark' : 'is-light'">
              {{ pick('You can change these preferences anytime.', 'Preferensi ini bisa diubah kapan aja kok.') }}
            </p>

            <div class="gate-nav-row is-single">
              <button
                type="button"
                class="gate-btn-primary"
                :class="isDark ? 'is-dark' : 'is-light'"
                style="width: 100%;"
                @click="advanceToStep(2)"
              >
                {{ pick('Continue', 'Lanjut') }}
              </button>
            </div>
          </div>

          <!-- ===============================================================
               STEP 2: APPEARANCE + LIVE STUDIO & FLOATING MENU PREVIEW
               =============================================================== -->
          <div v-else-if="currentStep === 2" key="step-2" class="gate-step-pane">
            <h2
              id="setup-wizard-title-2"
              class="gate-modal-title"
              :class="isDark ? 'is-dark' : 'is-light'"
            >
              {{ pick('Choose your look', 'Pilih tampilan') }}
            </h2>
            <p class="gate-modal-sub" :class="isDark ? 'is-dark' : 'is-light'">
              {{ pick('See how Studio feels in Light or Dark mode before you jump in.', 'Lihat dulu tampilan Studio di mode Terang atau Gelap.') }}
            </p>

            <!-- Live Interactive Mini-Studio Preview Stage -->
            <div
              class="gate-appearance-stage"
              :class="[
                previewIsDark ? 'is-prev-dark' : 'is-prev-light',
                { 'is-switching': isThemeSwitching }
              ]"
              :aria-label="pick('Studio appearance preview', 'Pratinjau tampilan Studio')"
            >
              <div class="gate-prev-header">
                <span class="gate-prev-brand">
                  707 Design Studio
                  <span class="gate-prev-badge">2.0</span>
                </span>
                <span class="gate-prev-dots">
                  <span class="gate-prev-icon-dot" aria-hidden="true">
                    <Bell class="w-[9.5px] h-[9.5px] stroke-[1.9]" />
                  </span>
                  <span class="gate-prev-icon-dot is-avatar" aria-hidden="true">
                    {{ userInitials }}
                  </span>
                </span>
              </div>

              <div class="gate-prev-body">
                <!-- Left: Mini Studio Greeting + 3-Card CoverFlow Stage -->
                <div class="gate-prev-studio">
                  <div class="gate-prev-greeting">{{ pick('Good afternoon.', 'Selamat sore.') }}</div>
                  <div class="gate-prev-carousel" aria-hidden="true">
                    <div class="gate-prev-card is-flank-l">
                      <span class="gate-prev-mini-qr" />
                      <span class="gate-prev-card-bar is-sm" />
                    </div>
                    <div class="gate-prev-card is-center">
                      <span class="gate-prev-plus-disc">+</span>
                      <span class="gate-prev-card-bar" />
                    </div>
                    <div class="gate-prev-card is-flank-r">
                      <span class="gate-prev-mini-grid">
                        <i /><i /><i /><i />
                      </span>
                      <span class="gate-prev-card-bar is-sm" />
                    </div>
                  </div>
                </div>

                <!-- Right: Floating Apple Liquid Glass Menu Preview -->
                <div class="gate-prev-menu" :aria-label="pick('Floating menu preview', 'Pratinjau menu cepat')">
                  <div class="gate-prev-menu-row">
                    <span>{{ pick('New Campaign', 'Buat Campaign') }}</span>
                    <span>›</span>
                  </div>
                  <div class="gate-prev-menu-row">
                    <span>{{ pick('Auto-save', 'Simpan otomatis') }}</span>
                    <span class="gate-prev-mini-pill" aria-hidden="true" />
                  </div>
                  <div class="gate-prev-menu-row">
                    <span>{{ pick('All Campaigns', 'Semua Campaign') }}</span>
                    <span>›</span>
                  </div>
                  <div class="gate-prev-menu-row">
                    <span>Door Scanner</span>
                    <span>◦</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Light / Dark / System Visual Swatch Cards -->
            <div class="gate-theme-cards" role="radiogroup" :aria-label="pick('Appearance theme', 'Tema tampilan')">
              <button
                v-for="opt in themeOptions"
                :key="opt.value"
                type="button"
                class="gate-theme-card"
                :class="{
                  'is-active': selectedThemePref === opt.value,
                  'is-dark': isDark
                }"
                role="radio"
                :aria-checked="selectedThemePref === opt.value"
                @click="selectThemePref(opt.value)"
              >
                <div class="gate-theme-swatch" :class="`is-${opt.value}`" aria-hidden="true" />
                <span>{{ opt.label }}</span>
              </button>
            </div>

            <div class="gate-nav-row">
              <button
                type="button"
                class="gate-back-btn"
                :class="isDark ? 'is-dark' : 'is-light'"
                @click="goToStep(1)"
              >
                {{ pick('Back', 'Kembali') }}
              </button>
              <button
                type="button"
                class="gate-btn-primary"
                :class="isDark ? 'is-dark' : 'is-light'"
                style="flex: 1;"
                @click="advanceToStep(3)"
              >
                {{ pick('Continue', 'Lanjut') }}
              </button>
            </div>
          </div>

          <!-- ===============================================================
               STEP 3: DEFAULT PROJECTS HUB VIEW (LIVE ANIMATED PREVIEW CARDS)
               =============================================================== -->
          <div v-else key="step-3" class="gate-step-pane">
            <h2
              id="setup-wizard-title-3"
              class="gate-modal-title"
              :class="isDark ? 'is-dark' : 'is-light'"
            >
              {{ pick('How do you like to browse campaigns?', 'Enaknya lihat daftar campaign gimana?') }}
            </h2>
            <p class="gate-modal-sub" :class="isDark ? 'is-dark' : 'is-light'">
              {{ pick('Pick your default layout for viewing campaigns and drafts.', 'Pilih tampilan awal pas kamu buka daftar campaign dan draft.') }}
            </p>

            <div class="gate-behavior-grid" role="radiogroup" :aria-label="pick('Default campaign view', 'Tampilan awal campaign')">
              <!-- Option A: Card Grid -->
              <button
                type="button"
                class="gate-behavior-card"
                :class="{
                  'is-active': selectedProjectsView === 'grid',
                  'is-dark': isDark
                }"
                role="radio"
                :aria-checked="selectedProjectsView === 'grid'"
                @click="selectProjectsView('grid')"
              >
                <div class="gate-anim-stage is-grid-demo" :class="isDark ? 'is-dark' : 'is-light'" aria-hidden="true">
                  <div class="anim-hub-topbar">
                    <span class="anim-hub-search" />
                    <span class="anim-hub-pills">
                      <i class="is-on" /><i />
                    </span>
                  </div>
                  <div class="anim-card-grid">
                    <div class="anim-mini-card ac-1">
                      <span class="anim-cover is-c1"><i class="anim-dot" /></span>
                      <span class="anim-line is-w75" />
                      <span class="anim-line is-w45 is-dim" />
                    </div>
                    <div class="anim-mini-card ac-2">
                      <span class="anim-cover is-c2"><i class="anim-dot is-live" /></span>
                      <span class="anim-line is-w68" />
                      <span class="anim-line is-w40 is-dim" />
                    </div>
                    <div class="anim-mini-card ac-3">
                      <span class="anim-cover is-c3"><i class="anim-dot" /></span>
                      <span class="anim-line is-w80" />
                      <span class="anim-line is-w50 is-dim" />
                    </div>
                  </div>
                </div>
                <span class="gate-behavior-title" :class="isDark ? 'is-dark' : 'is-light'">{{ pick('Card Grid', 'Tampilan Kartu') }}</span>
                <span class="gate-behavior-desc" :class="isDark ? 'is-dark' : 'is-light'">
                  {{ pick('Big visual covers with live status badges', 'Sampul besar dengan badge status langsung') }}
                </span>
              </button>

              <!-- Option B: Compact List -->
              <button
                type="button"
                class="gate-behavior-card"
                :class="{
                  'is-active': selectedProjectsView === 'list',
                  'is-dark': isDark
                }"
                role="radio"
                :aria-checked="selectedProjectsView === 'list'"
                @click="selectProjectsView('list')"
              >
                <div class="gate-anim-stage is-list-demo" :class="isDark ? 'is-dark' : 'is-light'" aria-hidden="true">
                  <div class="anim-hub-topbar">
                    <span class="anim-hub-search" />
                    <span class="anim-hub-pills">
                      <i /><i class="is-on" />
                    </span>
                  </div>
                  <div class="anim-list-stage">
                    <div class="anim-list-rows">
                      <div class="anim-list-row ar-1">
                        <i class="anim-row-dot is-live" />
                        <span class="anim-line is-w72" />
                        <span class="anim-row-time" />
                      </div>
                      <div class="anim-list-row ar-2">
                        <i class="anim-row-dot" />
                        <span class="anim-line is-w60" />
                        <span class="anim-row-time" />
                      </div>
                      <div class="anim-list-row ar-3">
                        <i class="anim-row-dot is-live" />
                        <span class="anim-line is-w80" />
                        <span class="anim-row-time" />
                      </div>
                    </div>
                    <div class="anim-float-preview">
                      <span class="anim-fp-thumb" />
                      <span class="anim-line is-w75" />
                    </div>
                  </div>
                </div>
                <span class="gate-behavior-title" :class="isDark ? 'is-dark' : 'is-light'">{{ pick('Compact List', 'Daftar Ringkas') }}</span>
                <span class="gate-behavior-desc" :class="isDark ? 'is-dark' : 'is-light'">
                  {{ pick('Quick list view with hover cover preview', 'Daftar rapi dengan pratinjau sampul saat diarahkan') }}
                </span>
              </button>
            </div>

            <div class="gate-nav-row">
              <button
                type="button"
                class="gate-back-btn"
                :class="isDark ? 'is-dark' : 'is-light'"
                @click="goToStep(2)"
              >
                {{ pick('Back', 'Kembali') }}
              </button>
              <button
                type="button"
                class="gate-btn-primary"
                :class="isDark ? 'is-dark' : 'is-light'"
                style="flex: 1;"
                @click="finishSetup"
              >
                {{ pick('Finish & Open Studio', 'Selesai & Masuk Studio') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts">
export const STUDIO_SETUP_SEEN_KEY = '707_studio_setup_seen_v1';
export const STUDIO_SETUP_PREFS_KEY = '707_studio_setup_prefs_v1';
export const STUDIO_PROJECTS_VIEW_KEY = 'the707_projects_view_v1';
</script>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import { Camera, Bell } from 'lucide-vue-next';
import { FIGMA_ASSETS } from '../../constants/figmaAssets.ts';
import { useThemeStore, resolveThemePref, type StudioThemePref } from '../../stores/themeStore.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useI18n } from '../../i18n/index.ts';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  initialStep?: number;
}>(), {
  initialStep: 1
});

const emit = defineEmits<{
  (e: 'complete'): void;
}>();

const themeStore = useThemeStore();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const { pick } = useI18n();

const themeOptions = computed<Array<{ value: StudioThemePref; label: string }>>(() => [
  { value: 'light', label: pick('Light', 'Terang') },
  { value: 'dark', label: pick('Dark', 'Gelap') },
  { value: 'system', label: pick('System', 'Ikuti Sistem') }
]);

const isDark = computed(() => themeStore.isDark);

const currentStep = ref(1);
const maxStepReached = ref(1);
const cameraEnabled = ref(true);
const notificationsEnabled = ref(false);
const diagnosticsEnabled = ref(true);
const selectedThemePref = ref<StudioThemePref>(themeStore.themePref);
const selectedProjectsView = ref<'grid' | 'list'>('grid');
const isThemeSwitching = ref(false);
let switchTimer: ReturnType<typeof setTimeout> | null = null;

const stepHeadingId = computed(() => `setup-wizard-title-${currentStep.value}`);
const previewIsDark = computed(() => resolveThemePref(selectedThemePref.value) === 'dark');

const userInitials = computed(() => {
  if (authStore.isSuperAdmin) return 'SA';
  const name = authStore.currentUser?.name || brandStore.activeBrand?.name || '';
  if (!name) return '707';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
});

function hydratePreferences() {
  selectedThemePref.value = themeStore.themePref;
  try {
    const raw = localStorage.getItem(STUDIO_SETUP_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.camera === 'boolean') cameraEnabled.value = parsed.camera;
      if (typeof parsed.notifications === 'boolean') notificationsEnabled.value = parsed.notifications;
      if (typeof parsed.diagnostics === 'boolean') diagnosticsEnabled.value = parsed.diagnostics;
    }
    const savedView = localStorage.getItem(STUDIO_PROJECTS_VIEW_KEY);
    if (savedView === 'grid' || savedView === 'list') {
      selectedProjectsView.value = savedView;
    }
  } catch {
    // ignore storage errors
  }
}

watch(
  () => [props.isOpen, props.initialStep] as const,
  ([open, step]) => {
    if (!open) return;
    hydratePreferences();
    const clamped = Math.max(1, Math.min(3, Number(step) || 1));
    currentStep.value = clamped;
    maxStepReached.value = Math.max(maxStepReached.value, clamped);
  },
  { immediate: true }
);

function goToStep(step: number) {
  const clamped = Math.max(1, Math.min(3, step));
  if (clamped > maxStepReached.value) return;
  currentStep.value = clamped;
}

function advanceToStep(step: number) {
  const clamped = Math.max(1, Math.min(3, step));
  currentStep.value = clamped;
  maxStepReached.value = Math.max(maxStepReached.value, clamped);
}

function toggleCamera() {
  cameraEnabled.value = !cameraEnabled.value;
}

function toggleNotifications() {
  const next = !notificationsEnabled.value;
  notificationsEnabled.value = next;
  if (next && typeof window !== 'undefined' && 'Notification' in window) {
    try {
      if (Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
    } catch {
      // ignore permission API errors on unsupported browsers
    }
  }
}

function selectThemePref(pref: StudioThemePref) {
  selectedThemePref.value = pref;
  themeStore.setThemePref(pref, true);
  isThemeSwitching.value = true;
  if (switchTimer) clearTimeout(switchTimer);
  switchTimer = setTimeout(() => {
    isThemeSwitching.value = false;
  }, 240);
}

function selectProjectsView(view: 'grid' | 'list') {
  selectedProjectsView.value = view;
  try {
    localStorage.setItem(STUDIO_PROJECTS_VIEW_KEY, view);
  } catch {
    // ignore
  }
}

function finishSetup() {
  try {
    localStorage.setItem(STUDIO_SETUP_SEEN_KEY, '1');
    localStorage.setItem('707_seen_whats_new_2_0', 'true');
    localStorage.setItem(STUDIO_PROJECTS_VIEW_KEY, selectedProjectsView.value);
    localStorage.setItem(
      STUDIO_SETUP_PREFS_KEY,
      JSON.stringify({
        camera: cameraEnabled.value,
        notifications: notificationsEnabled.value,
        diagnostics: diagnosticsEnabled.value,
        themePref: selectedThemePref.value,
        projectsView: selectedProjectsView.value,
        completedAt: new Date().toISOString()
      })
    );
  } catch {
    // ignore storage failures
  }
  emit('complete');
}

onUnmounted(() => {
  if (switchTimer) clearTimeout(switchTimer);
});
</script>

<style scoped>
/* =========================================================================
   3-STEP FIRST-TIME PERSONALIZE WIZARD — 707 STUDIO v2.5 APPLE LIQUID GLASS
   Strictly class-scoped (.is-light / .is-dark) — zero :global() selectors
   NO backdrop gaussian blur on overlay scrim so background refracts crisply
   ========================================================================= */
.gate-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.gate-modal-overlay.is-light {
  background: rgba(17, 17, 17, 0.14);
}

.gate-modal-overlay.is-dark {
  background: rgba(0, 0, 0, 0.44);
}

.gate-modal-card.is-wizard {
  width: 100%;
  max-width: 560px;
  border-radius: 24px;
  padding: 30px 32px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 20px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  -webkit-backdrop-filter: blur(48px) saturate(195%);
  backdrop-filter: blur(48px) saturate(195%);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif;
}

.gate-modal-card.is-light {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.94) 0%,
    rgba(248, 248, 250, 0.90) 55%,
    rgba(244, 244, 247, 0.93) 100%
  );
  color: #111111;
  border: 0.5px solid rgba(255, 255, 255, 0.88);
  box-shadow:
    0 0 0 0.5px rgba(27, 27, 27, 0.10),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.98),
    inset 0 -1px 0 rgba(27, 27, 27, 0.04),
    0 32px 84px -18px rgba(0, 0, 0, 0.22),
    0 8px 24px -6px rgba(0, 0, 0, 0.08);
}

.gate-modal-card.is-dark {
  background: linear-gradient(
    180deg,
    rgba(36, 36, 36, 0.94) 0%,
    rgba(25, 25, 25, 0.92) 55%,
    rgba(29, 29, 29, 0.94) 100%
  );
  color: #f5f5f5;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    inset 0 -1px 0 rgba(255, 255, 255, 0.04),
    0 34px 90px -16px rgba(0, 0, 0, 0.74),
    0 8px 24px -6px rgba(0, 0, 0, 0.45);
}

/* Top Bar: Logo + Stepper */
.gate-wizard-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.gate-modal-mark {
  height: 18px;
  width: auto;
  display: block;
  object-fit: contain;
  transition: filter 0.2s ease;
}

.gate-modal-mark.is-dark {
  filter: brightness(0) invert(1);
}

.gate-stepper {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.gate-step-pill {
  width: 24px;
  height: 4px;
  padding: 0;
  border: none;
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.14);
  transition: background-color 0.22s ease, width 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  cursor: default;
}

.gate-step-pill.is-clickable {
  cursor: pointer;
}

.gate-step-pill.is-dark {
  background: rgba(255, 255, 255, 0.16);
}

.gate-step-pill.is-active {
  width: 34px;
  background: #09090b;
}

.gate-step-pill.is-dark.is-active {
  background: #ffffff;
}

.gate-step-pill.is-done {
  background: #0D72CB;
}

.gate-step-pill.is-dark.is-done {
  background: #60A5FA;
}

.gate-step-counter {
  font-size: 11.5px;
  font-weight: 500;
  color: #71717a;
  font-variant-numeric: tabular-nums;
  margin-left: 4px;
}

.gate-step-counter.is-dark {
  color: #a1a1aa;
}

/* Step Panes */
.gate-step-pane {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  animation: gateStepFade 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes gateStepFade {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.gate-modal-title {
  margin: 0;
  font-size: 22px;
  line-height: 28px;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: inherit;
}

.gate-modal-sub {
  margin: -12px 0 2px;
  font-size: 13px;
  line-height: 1.5;
  color: #555555;
  max-width: 400px;
}

.gate-modal-sub.is-dark {
  color: #b3b3b8;
}

/* Step 1: Device Access Rows */
.gate-perm-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.gate-perm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 13px 15px;
  border-radius: 14px;
  background: rgba(242, 242, 245, 0.72);
  border: 0.5px solid rgba(17, 17, 17, 0.08);
}

.gate-perm-row.is-dark {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.12);
}

.gate-perm-info {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  min-width: 0;
}

.gate-perm-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  margin-top: 2px;
  color: #0D72CB;
  stroke-width: 1.75;
}

.gate-perm-icon.is-dark {
  color: #60A5FA;
}

.gate-perm-title {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  color: inherit;
}

.gate-perm-desc {
  font-size: 12px;
  line-height: 1.4;
  margin-top: 2px;
  color: #555555;
}

.gate-perm-desc.is-dark {
  color: #a1a1aa;
}

/* Apple Pill Toggle Switch */
.gate-switch {
  position: relative;
  width: 42px;
  height: 24px;
  border-radius: 9999px;
  background: rgba(17, 17, 17, 0.22);
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.18s ease;
}

.gate-switch.is-dark {
  background: rgba(255, 255, 255, 0.22);
}

.gate-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.24);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.gate-switch.is-on {
  background: #0D72CB;
}

.gate-switch.is-dark.is-on {
  background: #0D72CB;
}

.gate-switch.is-on::after {
  transform: translateX(18px);
}

.gate-diag-check {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  font-size: 12.5px;
  color: #444444;
  cursor: pointer;
  padding: 2px 2px 0;
}

.gate-diag-check.is-dark {
  color: #c4c4c9;
}

.gate-diag-check input {
  width: 16px;
  height: 16px;
  accent-color: #0D72CB;
  flex-shrink: 0;
  cursor: pointer;
}

.gate-perm-req-hint {
  margin: -8px 0 0;
  font-size: 11.5px;
  color: #71717a;
  text-align: center;
}

.gate-perm-req-hint.is-dark {
  color: #a1a1aa;
}

/* =========================================================================
   STEP 2: LIVE INTERACTIVE STUDIO + FLOATING MENU APPEARANCE PREVIEW
   ========================================================================= */
.gate-appearance-stage {
  width: 100%;
  border-radius: 20px;
  padding: 14px;
  border: 0.5px solid rgba(15, 23, 42, 0.12);
  background: #f2f2f2;
  color: #09090b;
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
  position: relative;
  overflow: hidden;
  transition:
    background-color 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

.gate-appearance-stage.is-prev-dark {
  background: #06080d;
  color: #f4f4f5;
  border-color: rgba(255, 255, 255, 0.16);
}

.gate-appearance-stage::before {
  content: "";
  position: absolute;
  inset: -30%;
  background: radial-gradient(circle at 36% 42%, rgba(115, 115, 121, 0.18) 0%, transparent 56%);
  pointer-events: none;
  animation: gatePrevMist 7.5s ease-in-out infinite alternate;
}

.gate-appearance-stage.is-prev-dark::before {
  background: radial-gradient(circle at 36% 48%, rgba(37, 99, 235, 0.32) 0%, rgba(96, 165, 250, 0.10) 38%, transparent 62%);
}

.gate-prev-header,
.gate-prev-body {
  position: relative;
  z-index: 1;
}

.gate-prev-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.gate-prev-brand {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: -0.01em;
}

.gate-prev-badge {
  font-size: 9px;
  padding: 1.5px 5.5px;
  border-radius: 5px;
  background: rgba(15, 23, 42, 0.08);
  color: #52525b;
  transition: background-color 0.32s ease, color 0.32s ease;
}

.gate-appearance-stage.is-prev-dark .gate-prev-badge {
  background: rgba(255, 255, 255, 0.12);
  color: #a1a1aa;
}

.gate-prev-dots {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.gate-prev-icon-dot {
  width: 18px;
  height: 18px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.85);
  border: 0.5px solid rgba(15, 23, 42, 0.10);
  display: inline-grid;
  place-items: center;
  font-size: 8px;
  font-weight: 500;
  color: #111111;
  transition: background-color 0.32s ease, color 0.32s ease, border-color 0.32s ease;
}

.gate-prev-icon-dot.is-avatar {
  background: #111111;
  color: #ffffff;
  border-color: transparent;
}

.gate-appearance-stage.is-prev-dark .gate-prev-icon-dot {
  background: #18181b;
  border-color: rgba(255, 255, 255, 0.14);
  color: #f4f4f5;
}

.gate-appearance-stage.is-prev-dark .gate-prev-icon-dot.is-avatar {
  background: #ffffff;
  color: #09090b;
}

.gate-prev-body {
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.82fr);
  gap: 10px;
  align-items: stretch;
}

/* Mini Studio Greeting + 3-Card CoverFlow Preview */
.gate-prev-studio {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 2px 2px;
}

.gate-prev-greeting {
  font-size: 11px;
  font-weight: 400;
  letter-spacing: -0.015em;
  opacity: 0.9;
}

.gate-prev-carousel {
  width: 100%;
  flex: 1;
  min-height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.gate-prev-card {
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 8px 6px 6px;
  transition:
    background-color 0.32s ease,
    border-color 0.32s ease,
    box-shadow 0.32s ease;
}

.gate-prev-card.is-flank-l,
.gate-prev-card.is-flank-r {
  width: 44px;
  height: 58px;
  opacity: 0.55;
  background: rgba(255, 255, 255, 0.42);
  border: 0.5px solid rgba(255, 255, 255, 0.72);
  box-shadow: 0 4px 12px -4px rgba(15, 23, 42, 0.12);
}

.gate-prev-card.is-flank-l {
  transform: translateX(8px) scale(0.92);
}

.gate-prev-card.is-flank-r {
  transform: translateX(-8px) scale(0.92);
}

.gate-prev-card.is-center {
  position: relative;
  z-index: 2;
  width: 58px;
  height: 74px;
  background: #dedee1;
  border: 0.5px solid rgba(255, 255, 255, 0.65);
  box-shadow:
    0 0 0 0.5px rgba(17, 17, 17, 0.08),
    0 10px 22px -6px rgba(15, 23, 42, 0.20);
  animation: gatePrevCenterLift 5.8s ease-in-out infinite;
}

.gate-appearance-stage.is-prev-dark .gate-prev-card.is-flank-l,
.gate-appearance-stage.is-prev-dark .gate-prev-card.is-flank-r {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
}

.gate-appearance-stage.is-prev-dark .gate-prev-card.is-center {
  background: linear-gradient(160deg, #222e44 0%, #1a2438 55%, #151e30 100%);
  border-color: rgba(255, 255, 255, 0.20);
  box-shadow: 0 12px 26px -6px rgba(0, 0, 0, 0.78);
}

.gate-prev-plus-disc {
  width: 24px;
  height: 24px;
  margin-top: 10px;
  border-radius: 9999px;
  display: inline-grid;
  place-items: center;
  font-size: 14px;
  font-weight: 300;
  line-height: 1;
  background: rgba(255, 255, 255, 0.78);
  border: 0.5px solid rgba(255, 255, 255, 0.95);
  color: #111111;
}

.gate-appearance-stage.is-prev-dark .gate-prev-plus-disc {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.24);
  color: #ffffff;
}

.gate-prev-mini-qr {
  width: 16px;
  height: 16px;
  margin-top: 8px;
  border-radius: 3px;
  border: 1px dashed currentColor;
  opacity: 0.45;
}

.gate-prev-mini-grid {
  width: 18px;
  height: 18px;
  margin-top: 8px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2.5px;
}

.gate-prev-mini-grid i {
  display: block;
  border-radius: 2px;
  background: currentColor;
  opacity: 0.35;
}

.gate-prev-card-bar {
  width: 30px;
  height: 3.5px;
  border-radius: 9999px;
  background: currentColor;
  opacity: 0.52;
}

.gate-prev-card-bar.is-sm {
  width: 20px;
  opacity: 0.3;
}

/* Floating Menu Preview */
.gate-prev-menu {
  padding: 8px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.92);
  border: 0.5px solid rgba(15, 23, 42, 0.10);
  box-shadow: 0 10px 24px -10px rgba(15, 23, 42, 0.18);
  display: flex;
  flex-direction: column;
  gap: 4px;
  animation: gatePrevMenuFloat 5.2s ease-in-out infinite;
  transition: background-color 0.32s ease, border-color 0.32s ease, transform 0.24s ease;
}

.gate-appearance-stage.is-prev-dark .gate-prev-menu {
  background: rgba(20, 20, 24, 0.94);
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow: 0 12px 28px -8px rgba(0, 0, 0, 0.72);
}

.gate-appearance-stage.is-switching .gate-prev-menu {
  transform: translateY(-2px) scale(0.985);
}

.gate-prev-menu-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 7px;
  border-radius: 8px;
  font-size: 10px;
  color: #18181b;
}

.gate-appearance-stage.is-prev-dark .gate-prev-menu-row {
  color: #e4e4e7;
}

.gate-prev-menu-row:nth-child(1) { animation: gatePrevRowLight1 6s ease-in-out infinite; }
.gate-prev-menu-row:nth-child(2) { animation: gatePrevRowLight2 6s ease-in-out infinite; }
.gate-prev-menu-row:nth-child(3) { animation: gatePrevRowLight3 6s ease-in-out infinite; }

.gate-appearance-stage.is-prev-dark .gate-prev-menu-row:nth-child(1) { animation: gatePrevRowDark1 6s ease-in-out infinite; }
.gate-appearance-stage.is-prev-dark .gate-prev-menu-row:nth-child(2) { animation: gatePrevRowDark2 6s ease-in-out infinite; }
.gate-appearance-stage.is-prev-dark .gate-prev-menu-row:nth-child(3) { animation: gatePrevRowDark3 6s ease-in-out infinite; }

.gate-prev-mini-pill {
  width: 20px;
  height: 11px;
  border-radius: 9999px;
  background: #0D72CB;
  position: relative;
  flex-shrink: 0;
}

.gate-prev-mini-pill::after {
  content: "";
  position: absolute;
  top: 1.5px;
  right: 1.5px;
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: #ffffff;
  animation: gatePrevToggleSlide 6s ease-in-out infinite;
}

@keyframes gatePrevMist {
  0% { transform: translate(-4%, -3%) scale(1); }
  100% { transform: translate(6%, 4%) scale(1.06); }
}

@keyframes gatePrevCenterLift {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

@keyframes gatePrevMenuFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2.5px); }
}

@keyframes gatePrevRowLight1 {
  0%, 28% { background: rgba(13, 114, 203, 0.10); color: #09090b; }
  36%, 100% { background: transparent; color: #18181b; }
}
@keyframes gatePrevRowLight2 {
  0%, 30% { background: transparent; color: #18181b; }
  36%, 64% { background: rgba(13, 114, 203, 0.10); color: #09090b; }
  72%, 100% { background: transparent; color: #18181b; }
}
@keyframes gatePrevRowLight3 {
  0%, 66% { background: transparent; color: #18181b; }
  72%, 94% { background: rgba(13, 114, 203, 0.10); color: #09090b; }
  100% { background: transparent; color: #18181b; }
}

@keyframes gatePrevRowDark1 {
  0%, 28% { background: rgba(96, 165, 250, 0.18); color: #ffffff; }
  36%, 100% { background: transparent; color: #e4e4e7; }
}
@keyframes gatePrevRowDark2 {
  0%, 30% { background: transparent; color: #e4e4e7; }
  36%, 64% { background: rgba(96, 165, 250, 0.18); color: #ffffff; }
  72%, 100% { background: transparent; color: #e4e4e7; }
}
@keyframes gatePrevRowDark3 {
  0%, 66% { background: transparent; color: #e4e4e7; }
  72%, 94% { background: rgba(96, 165, 250, 0.18); color: #ffffff; }
  100% { background: transparent; color: #e4e4e7; }
}

@keyframes gatePrevToggleSlide {
  0%, 36% { transform: translateX(-8px); opacity: 0.72; }
  46%, 82% { transform: translateX(0); opacity: 1; }
  92%, 100% { transform: translateX(-8px); opacity: 0.72; }
}

/* Theme Swatch Selector Cards */
.gate-theme-cards {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.gate-theme-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border-radius: 16px;
  border: 0.75px solid rgba(15, 23, 42, 0.10);
  background: rgba(242, 242, 245, 0.62);
  cursor: pointer;
  color: #09090b;
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.gate-theme-card.is-dark {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.12);
  color: #f4f4f5;
}

.gate-theme-card:hover {
  border-color: rgba(15, 23, 42, 0.28);
}

.gate-theme-card.is-dark:hover {
  border-color: rgba(255, 255, 255, 0.28);
}

.gate-theme-card.is-active {
  border-color: #0D72CB;
  background: #ffffff;
  box-shadow: 0 4px 16px -8px rgba(13, 114, 203, 0.28);
}

.gate-theme-card.is-dark.is-active {
  background: rgba(255, 255, 255, 0.10);
  border-color: #60A5FA;
  box-shadow: 0 6px 20px -8px rgba(96, 165, 250, 0.28);
}

.gate-theme-swatch {
  width: 100%;
  height: 44px;
  border-radius: 10px;
  border: 0.5px solid rgba(15, 23, 42, 0.12);
  position: relative;
  overflow: hidden;
}

.gate-theme-swatch.is-light {
  background: linear-gradient(135deg, #e7e7ea 0%, #ffffff 100%);
}

.gate-theme-swatch.is-dark {
  background: linear-gradient(135deg, #000000 0%, #1c2438 100%);
  border-color: rgba(255, 255, 255, 0.16);
}

.gate-theme-swatch.is-system {
  background: linear-gradient(135deg, #f2f2f2 0%, #f2f2f2 50%, #09090b 50%, #1c2438 100%);
}

.gate-theme-card span {
  font-size: 12.5px;
  font-weight: 500;
}

/* =========================================================================
   STEP 3: DEFAULT PROJECTS VIEW — LIVE ANIMATED VISUAL CARDS
   ========================================================================= */
.gate-behavior-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  text-align: left;
}

.gate-behavior-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 18px;
  border: 0.75px solid rgba(15, 23, 42, 0.10);
  background: rgba(242, 242, 245, 0.62);
  cursor: pointer;
  color: #09090b;
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.gate-behavior-card.is-dark {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.12);
  color: #f4f4f5;
}

.gate-behavior-card:hover {
  border-color: rgba(15, 23, 42, 0.28);
}

.gate-behavior-card.is-dark:hover {
  border-color: rgba(255, 255, 255, 0.28);
}

.gate-behavior-card.is-active {
  border-color: #0D72CB;
  background: #ffffff;
  box-shadow: 0 4px 16px -8px rgba(13, 114, 203, 0.28);
}

.gate-behavior-card.is-dark.is-active {
  background: rgba(255, 255, 255, 0.10);
  border-color: #60A5FA;
  box-shadow: 0 6px 20px -8px rgba(96, 165, 250, 0.28);
}

.gate-behavior-title {
  font-size: 14px;
  font-weight: 500;
  color: #09090b;
}

.gate-behavior-title.is-dark {
  color: #f4f4f5;
}

.gate-behavior-desc {
  margin-top: -6px;
  font-size: 12px;
  line-height: 1.45;
  color: #52525b;
}

.gate-behavior-desc.is-dark {
  color: #a1a1aa;
}

/* Mini Hub Stage inside Step 3 Cards */
.gate-anim-stage {
  width: 100%;
  height: 118px;
  border-radius: 14px;
  padding: 10px;
  background: #f2f2f2;
  border: 0.5px solid rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 9px;
  overflow: hidden;
  position: relative;
}

.gate-anim-stage.is-dark {
  background: #0d0d10;
  border-color: rgba(255, 255, 255, 0.10);
}

.anim-hub-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.anim-hub-search {
  width: 56%;
  height: 12px;
  border-radius: 9999px;
  background: rgba(17, 17, 17, 0.08);
}

.gate-anim-stage.is-dark .anim-hub-search {
  background: rgba(255, 255, 255, 0.10);
}

.anim-hub-pills {
  display: inline-flex;
  gap: 3px;
  padding: 2px;
  border-radius: 9999px;
  background: rgba(17, 17, 17, 0.06);
}

.gate-anim-stage.is-dark .anim-hub-pills {
  background: rgba(255, 255, 255, 0.08);
}

.anim-hub-pills i {
  display: block;
  width: 12px;
  height: 8px;
  border-radius: 9999px;
  background: transparent;
}

.anim-hub-pills i.is-on {
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
}

.gate-anim-stage.is-dark .anim-hub-pills i.is-on {
  background: rgba(255, 255, 255, 0.24);
}

/* Option A: Card Grid Mini Stage */
.anim-card-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.anim-mini-card {
  border-radius: 9px;
  padding: 5px;
  background: #ffffff;
  border: 0.5px solid rgba(15, 23, 42, 0.09);
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: transform 0.24s ease, border-color 0.24s ease, box-shadow 0.24s ease;
}

.gate-anim-stage.is-dark .anim-mini-card {
  background: #18181c;
  border-color: rgba(255, 255, 255, 0.10);
}

.anim-cover {
  position: relative;
  width: 100%;
  flex: 1;
  min-height: 36px;
  border-radius: 5px;
  background: linear-gradient(145deg, rgba(17, 17, 17, 0.10) 0%, rgba(17, 17, 17, 0.04) 100%);
}

.anim-cover.is-c2 {
  background: linear-gradient(145deg, rgba(13, 114, 203, 0.16) 0%, rgba(13, 114, 203, 0.05) 100%);
}

.gate-anim-stage.is-dark .anim-cover {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 100%);
}

.gate-anim-stage.is-dark .anim-cover.is-c2 {
  background: linear-gradient(145deg, rgba(96, 165, 250, 0.24) 0%, rgba(37, 99, 235, 0.08) 100%);
}

.anim-dot {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 4.5px;
  height: 4.5px;
  border-radius: 9999px;
  background: rgba(17, 17, 17, 0.25);
}

.gate-anim-stage.is-dark .anim-dot {
  background: rgba(255, 255, 255, 0.30);
}

.anim-dot.is-live,
.anim-row-dot.is-live {
  background: #0D72CB;
}

.gate-anim-stage.is-dark .anim-dot.is-live,
.gate-anim-stage.is-dark .anim-row-dot.is-live {
  background: #60A5FA;
}

.anim-line {
  display: block;
  height: 3.5px;
  border-radius: 9999px;
  background: rgba(17, 17, 17, 0.32);
}

.gate-anim-stage.is-dark .anim-line {
  background: rgba(255, 255, 255, 0.34);
}

.anim-line.is-dim { opacity: 0.45; }
.anim-line.is-w80 { width: 80%; }
.anim-line.is-w75 { width: 75%; }
.anim-line.is-w72 { width: 72%; }
.anim-line.is-w68 { width: 68%; }
.anim-line.is-w60 { width: 60%; }
.anim-line.is-w50 { width: 50%; }
.anim-line.is-w45 { width: 45%; }
.anim-line.is-w40 { width: 40%; }

/* Active-Only Card Grid Choreography */
.gate-behavior-card.is-active .anim-mini-card.ac-1 { animation: gridSpot1 4.2s ease-in-out infinite; }
.gate-behavior-card.is-active .anim-mini-card.ac-2 { animation: gridSpot2 4.2s ease-in-out infinite; }
.gate-behavior-card.is-active .anim-mini-card.ac-3 { animation: gridSpot3 4.2s ease-in-out infinite; }

@keyframes gridSpot1 {
  0%, 28% { transform: translateY(-2.5px); border-color: #0D72CB; box-shadow: 0 6px 14px -6px rgba(13, 114, 203, 0.34); }
  36%, 100% { transform: translateY(0); }
}
@keyframes gridSpot2 {
  0%, 30% { transform: translateY(0); }
  36%, 64% { transform: translateY(-2.5px); border-color: #0D72CB; box-shadow: 0 6px 14px -6px rgba(13, 114, 203, 0.34); }
  72%, 100% { transform: translateY(0); }
}
@keyframes gridSpot3 {
  0%, 66% { transform: translateY(0); }
  72%, 94% { transform: translateY(-2.5px); border-color: #0D72CB; box-shadow: 0 6px 14px -6px rgba(13, 114, 203, 0.34); }
  100% { transform: translateY(0); }
}

/* Option B: Compact List + Floating Cover Preview Stage */
.anim-list-stage {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
  gap: 7px;
  align-items: center;
}

.anim-list-rows {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.anim-list-row {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 6px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.72);
  border: 0.5px solid rgba(15, 23, 42, 0.06);
}

.gate-anim-stage.is-dark .anim-list-row {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.08);
}

.anim-row-dot {
  width: 5px;
  height: 5px;
  border-radius: 9999px;
  flex-shrink: 0;
  background: rgba(17, 17, 17, 0.24);
}

.gate-anim-stage.is-dark .anim-row-dot {
  background: rgba(255, 255, 255, 0.28);
}

.anim-row-time {
  margin-left: auto;
  width: 14px;
  height: 3px;
  border-radius: 9999px;
  background: currentColor;
  opacity: 0.18;
}

.anim-float-preview {
  height: 64px;
  border-radius: 9px;
  padding: 5px;
  background: #ffffff;
  border: 0.5px solid rgba(15, 23, 42, 0.12);
  box-shadow: 0 8px 18px -6px rgba(15, 23, 42, 0.18);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.gate-anim-stage.is-dark .anim-float-preview {
  background: #1c1c22;
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow: 0 8px 18px -6px rgba(0, 0, 0, 0.72);
}

.anim-fp-thumb {
  width: 100%;
  flex: 1;
  border-radius: 5px;
  background: linear-gradient(135deg, rgba(13, 114, 203, 0.20) 0%, rgba(13, 114, 203, 0.06) 100%);
}

.gate-anim-stage.is-dark .anim-fp-thumb {
  background: linear-gradient(135deg, rgba(96, 165, 250, 0.28) 0%, rgba(37, 99, 235, 0.10) 100%);
}

/* Active-Only List Row + Floating Preview Choreography */
.gate-behavior-card.is-active .anim-list-row.ar-1 { animation: listRowHi1 4.2s ease-in-out infinite; }
.gate-behavior-card.is-active .anim-list-row.ar-2 { animation: listRowHi2 4.2s ease-in-out infinite; }
.gate-behavior-card.is-active .anim-list-row.ar-3 { animation: listRowHi3 4.2s ease-in-out infinite; }
.gate-behavior-card.is-active .anim-float-preview { animation: listFloatShift 4.2s ease-in-out infinite; }

@keyframes listRowHi1 {
  0%, 28% { border-color: #0D72CB; background: rgba(13, 114, 203, 0.10); }
  36%, 100% { }
}
@keyframes listRowHi2 {
  0%, 30% { }
  36%, 64% { border-color: #0D72CB; background: rgba(13, 114, 203, 0.10); }
  72%, 100% { }
}
@keyframes listRowHi3 {
  0%, 66% { }
  72%, 94% { border-color: #0D72CB; background: rgba(13, 114, 203, 0.10); }
  100% { }
}
@keyframes listFloatShift {
  0%, 28% { transform: translateY(-6px) scale(1); }
  36%, 64% { transform: translateY(0px) scale(1.02); }
  72%, 94% { transform: translateY(6px) scale(1); }
  100% { transform: translateY(-6px) scale(1); }
}

/* Navigation Row */
.gate-nav-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
}

.gate-nav-row.is-single {
  justify-content: center;
}

.gate-back-btn {
  min-height: 44px;
  padding: 0 18px;
  border-radius: 9999px;
  border: 0.5px solid rgba(15, 23, 42, 0.14);
  background: transparent;
  color: #3f3f46;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.12s ease;
}

.gate-back-btn:hover {
  background: rgba(15, 23, 42, 0.05);
  color: #09090b;
}

.gate-back-btn.is-dark {
  border-color: rgba(255, 255, 255, 0.16);
  color: #d4d4d8;
}

.gate-back-btn.is-dark:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.gate-btn-primary {
  min-height: 44px;
  padding: 0 22px;
  border-radius: 9999px;
  border: none;
  background: #111111;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.16s ease, transform 0.12s ease;
}

.gate-btn-primary:hover {
  opacity: 0.88;
}

.gate-btn-primary:active,
.gate-back-btn:active {
  transform: scale(0.985);
}

.gate-btn-primary.is-dark {
  background: #ffffff;
  color: #09090b;
}

/* Modal Enter/Exit Spring Transition */
.wizard-modal-enter-active,
.wizard-modal-leave-active {
  transition: opacity 0.24s ease;
}

.wizard-modal-enter-active .gate-modal-card,
.wizard-modal-leave-active .gate-modal-card {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
}

.wizard-modal-enter-from,
.wizard-modal-leave-to {
  opacity: 0;
}

.wizard-modal-enter-from .gate-modal-card,
.wizard-modal-leave-to .gate-modal-card {
  opacity: 0;
  transform: translateY(10px) scale(0.97);
}

@media (max-width: 600px) {
  .gate-modal-card.is-wizard {
    padding: 22px 18px 20px;
    border-radius: 20px;
  }

  .gate-prev-body,
  .gate-behavior-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gate-appearance-stage::before,
  .gate-prev-card.is-center,
  .gate-prev-menu,
  .gate-prev-menu-row,
  .gate-prev-mini-pill::after,
  .anim-mini-card,
  .anim-list-row,
  .anim-float-preview {
    animation: none !important;
  }
}
</style>
