<template>
  <div class="public-drop-view min-h-[100dvh] w-full bg-[#f2f2f2] min-[600px]:bg-[#0a0a0c] text-black flex flex-col items-center justify-start relative select-text overflow-x-hidden">
    <!-- Background subtle ambient lighting for desktop viewers -->
    <div class="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800 via-[#0a0a0c] to-[#0a0a0c] hidden min-[600px]:block" />

    <!-- Loading State -->
    <div v-if="isLoading" class="flex-1 w-full min-[600px]:max-w-[393px] min-h-[100dvh] bg-[#f2f2f2] flex flex-col items-center justify-center p-6 text-center shadow-2xl relative z-10">
      <div class="size-16 rounded-2xl bg-neutral-900 text-white flex items-center justify-center shadow-xl animate-pulse mb-5">
        <span class="font-black text-xl tracking-tight">707</span>
      </div>
      <p class="font-mono text-xs text-neutral-400 tracking-wider uppercase animate-pulse">
        {{ pick('Loading event…', 'Memuat halaman acara…') }}
      </p>
    </div>

    <!-- Error / Not Found State -->
    <div v-else-if="errorMessage || !currentPageData" class="flex-1 w-full min-[600px]:max-w-[393px] min-h-[100dvh] bg-[#f2f2f2] flex flex-col items-center justify-center p-8 text-center shadow-2xl relative z-10">
      <div class="size-16 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-5 text-neutral-400">
        <AlertCircle class="w-8 h-8" />
      </div>
      <h1 class="text-xl font-bold tracking-tight text-neutral-900 mb-2">
        {{ pick('Page Unavailable', 'Halaman Tidak Tersedia') }}
      </h1>
      <p class="text-sm text-neutral-500 max-w-xs mb-8 leading-relaxed">
        {{ errorMessage || pick('This event page couldn’t be found or isn’t live yet.', 'Halaman acara ini tidak ditemukan atau belum tayang.') }}
      </p>
      <router-link 
        to="/" 
        class="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-black text-white text-xs font-mono uppercase tracking-wider hover:bg-neutral-800 transition-colors shadow-sm"
      >
        {{ pick('Back to Home', 'Kembali ke Beranda') }}
      </router-link>
    </div>

    <!-- Live Published Activation Page Canvas -->
    <div 
      v-else 
      class="w-full flex-1 flex flex-col items-center justify-start min-[600px]:justify-center min-[600px]:h-full min-[600px]:min-h-0 relative z-10"
    >
      <!-- Mobile-only experience: pinned to live visual viewport on phones; on desktop/tablets wrapped in the exact 393x852 iPhone 17 Lavender hardware frame scaled proportionally to fit -->
      <component
        :is="isDesktopViewport ? IPhone17LavenderFrame : 'div'"
        v-bind="isDesktopViewport ? { scale: desktopFrameScale, dark: true, screenBg: '#f2f2f2' } : { class: 'contents' }"
      >
        <main 
          class="public-drop-frame max-[599px]:fixed max-[599px]:inset-0 w-full bg-[#f2f2f2] flex flex-col relative flex-1 overflow-hidden"
          style="-webkit-overflow-scrolling: touch;"
          @touchstart="handleTouchStart"
          @touchend="handleTouchEnd"
        >
        <div
          v-if="isUnpublishedPreview"
          class="sticky top-0 z-40 w-full px-4 py-2 bg-amber-50 border-b border-amber-200 text-amber-900 font-707 text-[11.5px] leading-[16px] text-center"
          role="status"
        >
          {{ pick('Preview — this campaign isn’t published yet. Only you and admins can open this link.', 'Pratinjau — kampanye ini belum tayang. Hanya kamu dan admin yang bisa buka link ini.') }}
        </div>
        <div
          v-if="campaignStatusBanner && !pageHasPass(currentPageData) && livePass.status !== 'ready'"
          class="sticky top-0 z-40 w-full px-4 py-2.5 border-b font-707 text-[11.5px] leading-[16px] text-center"
          :class="campaignStatusBanner.tone === 'closed'
            ? 'bg-neutral-900 border-neutral-800 text-white'
            : campaignStatusBanner.tone === 'waitlist'
              ? 'bg-[#eef6ff] border-[#0D72CB]/20 text-[#0b4f8c]'
              : 'bg-amber-50 border-amber-200 text-amber-900'"
          role="status"
        >
          {{ campaignStatusBanner.text }}
        </div>
        <div
          v-if="livePass.status === 'error' && livePass.error && !pageHasPass(currentPageData)"
          class="sticky top-0 z-40 w-full px-4 py-2.5 bg-red-50 border-b border-red-200 text-red-900 font-707 text-[11.5px] leading-[16px] flex items-center justify-between gap-3"
          role="alert"
        >
          <span class="flex-1">{{ livePass.error }}</span>
          <button
            v-if="lastSubmissionErrorCode !== 'duplicate_phone'"
            type="button"
            class="shrink-0 px-2.5 py-1 rounded bg-red-900 text-white text-[11px] font-medium hover:bg-red-800"
            @click="retrySubmission()"
          >
            {{ pick('Try Again', 'Coba Lagi') }}
          </button>
          <button
            v-else
            type="button"
            class="shrink-0 px-2.5 py-1 rounded bg-red-900/10 text-red-900 text-[11px] font-medium hover:bg-red-900/20"
            @click="livePass.status = 'idle'; livePass.error = ''; lastSubmissionErrorCode = ''"
          >
            {{ pick('Dismiss', 'Tutup') }}
          </button>
        </div>
        <div
          v-if="livePass.status === 'pending' && !pageHasPass(currentPageData) && submissionOrbState === 'idle'"
          class="sticky top-0 z-40 w-full px-4 py-2.5 bg-neutral-900 text-white font-707 text-[11.5px] leading-[16px] text-center"
          role="status"
        >
          {{ pick('Submitting…', 'Mengirim jawaban kamu…') }}
        </div>
        <Transition name="flow-page-transition" mode="out-in">
          <MobileArtboard 
            :key="currentPageData.id || activePageIndex"
            :page="currentPageData"
            :page-index="activePageIndex"
            :campaign-pages="projectPages"
            :submission-page-id="submissionPageId"
            :is-selected="false"
            :is-preview-modal="true"
            :is-live-page="true"
            class="w-full h-full min-h-0 flex flex-col flex-1"
            @next-page="handleNextPage"
            @prev-page="handlePrevPage"
            @access-verified="handleAccessVerified"
          />
        </Transition>

        <!-- Fullscreen Monochrome Stippled Particle Orb Submission Transition -->
        <VerificationOrbOverlay
          v-if="submissionOrbState !== 'idle'"
          class="!z-[55]"
          :status="submissionOrbState"
          :checking-label="submissionOrbCheckingLabel"
          :verified-title="submissionOrbVerifiedTitle"
          :verified-subtitle="submissionOrbVerifiedSubtitle"
        />

        <!-- Pause / Registration Window: Official 707 Sticky Bottom Modal -->
        <Transition name="apple-bottom-sheet">
          <div
            v-if="pausedAlertState?.active"
            class="absolute inset-0 z-50 flex flex-col justify-end"
            role="status"
          >
            <div class="absolute inset-0 bg-black/45" />
            <div class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] px-[24px] pt-[24px] pb-[32px] text-left flex flex-col gap-3">
              <div class="flex flex-col gap-1.5">
                <h2 class="font-707 font-medium text-[18px] leading-[24px] text-black tracking-tight">
                  {{ pausedAlertState.title }}
                </h2>
                <p class="font-707 text-[13px] leading-[19px] text-neutral-700">
                  {{ pausedAlertState.message }}
                </p>
              </div>
              <div class="flex items-center justify-between gap-3 pt-2.5 border-t-[0.5px] border-black/10">
                <p class="font-707 text-[11px] leading-[16px] text-neutral-500">
                  {{ pick('Existing passes remain active at the door.', 'Tiket yang sudah terbit tetap berlaku di pintu masuk.') }}
                </p>
                <button
                  v-if="campaignHasPassPage"
                  type="button"
                  @click="openPassLookupSheet"
                  class="shrink-0 font-707 font-medium text-[11px] uppercase tracking-[0.05em] text-[#0D72CB] hover:opacity-75 cursor-pointer bg-transparent border-0 p-0"
                >
                  {{ pick('Open My Pass →', 'Buka Tiket →') }}
                </button>
              </div>
            </div>
          </div>
        </Transition>

        <!-- Returning Guest Lookup Sheet (Solid #F2F2F2, Pure Dark Scrim — Reopen Pass Anytime Without WhatsApp) -->
        <Transition name="apple-bottom-sheet">
          <div
            v-if="isPassLookupOpen"
            class="absolute inset-0 z-[60] flex flex-col justify-end"
            role="dialog"
            aria-modal="true"
            @click.self="closePassLookupSheet"
          >
            <div class="absolute inset-0 bg-black/45" @click="closePassLookupSheet" />
            <form
              @submit.prevent="submitPassLookup"
              class="apple-bottom-sheet-card relative z-10 w-full bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left"
              @click.stop
            >
              <div class="px-[24px] pt-[24px] pb-[10px] flex items-start justify-between gap-[16px]">
                <h2 class="font-707 font-medium text-[18px] leading-[23px] uppercase text-black">
                  {{ campaignHasLiveQueue ? pick('FIND YOUR LIVE QUEUE', 'CEK ANTREAN KAMU') : pick('FIND YOUR PASS', 'CARI TIKET KAMU') }}
                </h2>
                <button
                  type="button"
                  @click="closePassLookupSheet"
                  class="font-707 text-[12px] leading-[23px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 cursor-pointer border-0 bg-transparent p-0 shrink-0"
                >
                  {{ pick('CLOSE', 'TUTUP') }}
                </button>
              </div>

              <div class="px-[24px] pt-[4px] pb-[24px] flex flex-col gap-[16px]">
                <p class="font-707 text-[12.5px] leading-[19px] text-[#595959]">
                  {{ pick('Enter your registered WhatsApp number, email, or Access ID to reopen your live pass anytime.', 'Masukkan nomor WhatsApp, email, atau Access ID terdaftar untuk membuka kembali tiket live kamu kapan saja.') }}
                </p>

                <div class="border-b border-black py-[8px]">
                  <input
                    v-model="passLookupQuery"
                    type="text"
                    autocomplete="off"
                    :placeholder="pick('WhatsApp, email, or Access ID*', 'WhatsApp, email, atau Access ID*')"
                    class="w-full bg-transparent outline-none border-none font-707 text-[14px] leading-[20px] text-black placeholder:text-[#737373]"
                    :disabled="isLookingUpPass"
                  />
                </div>

                <p v-if="passLookupError" class="font-707 text-[11.5px] leading-[16px] text-[#9b0707]">
                  {{ passLookupError }}
                </p>
              </div>

              <button
                type="submit"
                :disabled="isLookingUpPass || !passLookupQuery.trim()"
                class="w-full h-[56px] rounded-none bg-black hover:bg-[#1f1f1f] text-white font-707 font-medium text-[13px] uppercase tracking-[0.06em] flex items-center justify-center gap-2 cursor-pointer border-0 transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <span>{{ isLookingUpPass ? pick('SEARCHING…', 'MENCARI…') : (campaignHasLiveQueue ? pick('OPEN MY LIVE QUEUE', 'BUKA ANTREAN SAYA') : pick('OPEN MY PASS', 'BUKA TIKET SAYA')) }}</span>
              </button>
            </form>
          </div>
        </Transition>

        <!-- Private Access Passcode: Official 707 Sticky Bottom Unlock Modal -->
        <Transition name="apple-bottom-sheet">
          <div
            v-if="needsPasscodeUnlock"
            class="absolute inset-0 z-50 flex flex-col justify-end"
            role="dialog"
            aria-modal="true"
          >
            <div class="absolute inset-0 bg-black/45" />
            <form
              @submit.prevent="submitPasscodeUnlock"
              class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] px-[24px] pt-[24px] pb-[28px] text-left flex flex-col gap-4"
            >
              <div class="flex flex-col gap-1">
                <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0D72CB] font-medium">{{ pick('Private Access', 'Akses Privat') }}</span>
                <h2 class="font-707 font-medium text-[18px] leading-[24px] text-black tracking-tight">
                  {{ pick('Enter Passcode', 'Masukkan Kode Akses') }}
                </h2>
                <p class="font-707 text-[12.5px] leading-[18px] text-neutral-600">
                  {{ pick('Enter your invitation passcode to open this page.', 'Masukkan kode undangan kamu untuk membuka halaman ini.') }}
                </p>
              </div>
              <div class="flex flex-col gap-1.5">
                <div class="border-b-[0.5px] border-black py-[8px] flex items-center">
                  <input
                    v-model="passcodeInput"
                    type="text"
                    autocomplete="off"
                    :placeholder="pick('Invitation passcode*', 'Kode undangan*')"
                    class="w-full font-707 text-[14px] leading-[20px] text-black placeholder:text-neutral-400 bg-transparent border-none outline-none p-0 m-0"
                  />
                </div>
                <p v-if="passcodeError" class="font-707 text-[11.5px] text-[#b91c1c] font-medium">
                  {{ passcodeError }}
                </p>
              </div>
              <button
                type="submit"
                :disabled="verifyingPasscode || !passcodeInput.trim()"
                class="apple-cta-btn-dark bg-black text-white w-full h-[48px] px-[16px] rounded-none flex items-center justify-center font-707 font-medium text-[13px] tracking-wider uppercase cursor-pointer disabled:opacity-40"
              >
                <span>{{ verifyingPasscode ? pick('Checking…', 'Memeriksa…') : pick('Unlock', 'Buka Akses') }}</span>
              </button>
            </form>
          </div>
        </Transition>
        </main>
      </component>

      <!-- Floating Toast Notification for Live Drop -->
      <Transition name="apple-toast-pop">
        <div 
          v-if="editorStore.activeToastMessage" 
          class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-neutral-900/95 backdrop-blur-md text-white text-xs font-707 flex items-center shadow-2xl border border-white/10 select-none pointer-events-none tracking-wide"
        >
          <span>{{ editorStore.activeToastMessage }}</span>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, provide, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { AlertCircle } from 'lucide-vue-next';
import MobileArtboard from '../components/editor/MobileArtboard.vue';
import VerificationOrbOverlay from '../components/editor/widgets/VerificationOrbOverlay.vue';
import { LIVE_PASS_KEY, SESSIONS_ANSWER_KEY, WISHLIST_ANSWER_KEY, ENGRAVING_ANSWER_KEY, type LivePassState, type PassWishlistItem } from '../components/editor/livePass.ts';
import { resolveTicketDesign } from '../components/editor/ticket/ticketDesign.ts';
import { TICKET_SOURCE_KEY, type TicketSource } from '../components/editor/ticket/ticketFields.ts';
import { stripTextAnswers } from '../components/editor/guestAnswers.ts';
import { getToken } from '../services/apiClient.ts';
import {
  postEntry,
  createEntryKeyring,
  hasRealFormAnswers,
  pageHasPassWidget,
  resolveGuestPassPageIndex,
  shouldSubmitAfterNavigation,
} from '../services/submitEntry.ts';
import {
  PLACES_KEY,
  PAUSED_ALERT_KEY,
  PLACES_POLL_MS,
  collectPicks,
  fetchAvailability,
  isRunningLow,
  wantsWaitlist,
  type PlacesMap,
  type CampaignAvailability,
  type PausedAlertState
} from '../services/places.ts';
import type { ActivationPage, BackNavigationMode } from '../types/editor.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import { useI18n } from '../i18n/index.ts';
import {
  resolveCampaignEventConfig,
  resolveEventSession,
  reconcileLivePassSessions,
  isDisclaimerChoiceWidget
} from '../utils/eventDate.ts';
import { parseTimeSlotOptionId, formatIsoDateShort, areAllBookedTimeSlotsExpired } from '../../server/src/timeSlotHelpers.ts';
import {
  assembleFunnelPagesForAudience,
  applyVipBannerToPassPages,
  extractCampaignVipConfig
} from '../utils/vipAccess.ts';
import IPhone17LavenderFrame from '../components/common/IPhone17LavenderFrame.vue';

const DESKTOP_MOCKUP_W = 419;
const DESKTOP_MOCKUP_H = 878;
const viewportWidth = ref<number>(typeof window !== 'undefined' ? window.innerWidth : 393);
const viewportHeight = ref<number>(typeof window !== 'undefined' ? window.innerHeight : 852);
const isDesktopViewport = computed(() => viewportWidth.value >= 600);
const desktopFrameScale = computed(() => {
  const availH = Math.max(320, viewportHeight.value - 48);
  const availW = Math.max(320, viewportWidth.value - 48);
  return Math.min(1, availH / DESKTOP_MOCKUP_H, availW / DESKTOP_MOCKUP_W);
});

function handleViewportResize() {
  if (typeof window === 'undefined') return;
  viewportWidth.value = window.innerWidth;
  viewportHeight.value = window.innerHeight;
}

const route = useRoute();
const editorStore = useEditorStore();
const { pick, isId } = useI18n();

const isLoading = ref(true);
const errorMessage = ref('');
const projectPages = ref<ActivationPage[]>([]);
const activePageIndex = ref<number>(0);
const pageHistory = ref<number[]>([]);
const singlePageData = ref<ActivationPage | null>(null);
const collectedFormData = ref<Record<string, any>>({});
const submissionPageId = ref<string>('');
const campaignBrandSlug = ref<string>('');
const campaignStatus = ref<string>('');
const lastSubmissionErrorCode = ref<string>('');
const isVipSession = ref<boolean>(false);
const activeVipToken = ref<string>('');
const activeVipLabel = ref<string>('VIP');
const submissionOrbState = ref<'idle' | 'checking' | 'verified' | 'exiting' | 'error'>('idle');
const submissionOrbCheckingLabel = ref('');
const submissionOrbVerifiedTitle = ref('');
const submissionOrbVerifiedSubtitle = ref('');
let submissionOrbRunId = 0;

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pageHasLiveQueue(page?: ActivationPage | null): boolean {
  return Boolean(
    page?.widget_tree?.some(
      (w) => !w.isHidden && (w.type === 'LiveQueuePass' || (w.type === 'GuestEPass' && w.props?.passMode === 'queue'))
    )
  );
}

async function submitWithOrbTransition(targetIdx: number | null, targetPage?: ActivationPage | null): Promise<boolean> {
  const runId = ++submissionOrbRunId;
  const isQueue = pageHasLiveQueue(targetPage);
  const isPass = pageHasPass(targetPage);

  submissionOrbCheckingLabel.value = isQueue
    ? pick('Securing your queue number…', 'Mengambil nomor antrean kamu…')
    : isPass
      ? pick('Preparing your e-pass…', 'Menyiapkan e-pass kamu…')
      : pick('Confirming your registration…', 'Mengonfirmasi pendaftaran kamu…');
  submissionOrbVerifiedTitle.value = isQueue
    ? pick("You're in Queue", 'Masuk Antrean')
    : pick('Registration Confirmed', 'Pendaftaran Berhasil');
  submissionOrbVerifiedSubtitle.value = isQueue
    ? pick('Opening your live queue…', 'Membuka antrean live kamu…')
    : isPass
      ? pick('Opening your pass…', 'Membuka tiket kamu…')
      : pick('Taking you to the next step…', 'Mengalihkan ke halaman berikutnya…');

  submissionOrbState.value = 'checking';

  const [ok] = await Promise.all([
    sendSubmission(targetPage),
    sleepMs(1550)
  ]);

  if (runId !== submissionOrbRunId) return ok;

  if (!ok) {
    submissionOrbState.value = 'idle';
    return false;
  }

  if (livePass.waitlisted) {
    submissionOrbVerifiedTitle.value = pick('Added to Waitlist', 'Masuk Daftar Tunggu');
  }

  submissionOrbState.value = 'verified';
  await sleepMs(1250);
  if (runId !== submissionOrbRunId) return true;

  if (targetIdx !== null && targetIdx >= 0 && targetIdx < projectPages.value.length && targetIdx !== activePageIndex.value) {
    goToPage(targetIdx);
  }

  submissionOrbState.value = 'exiting';
  await sleepMs(320);
  if (runId === submissionOrbRunId) {
    submissionOrbState.value = 'idle';
  }
  return true;
}

/**
 * Campaign back-navigation policy configured in Project Settings:
 *  - 'allow':   guests can step back before submitting (default)
 *  - 'block':   forward-only; back swipe & browser Back are blocked
 *  - 'restart': pressing Back clears all answers and restarts from Page 1
 * Back navigation is always locked automatically once registration is submitted.
 */
const backNavigationMode = computed<BackNavigationMode>(() => {
  const mode =
    projectPages.value[0]?.page_settings?.backNavigationMode ||
    currentPageData.value?.page_settings?.backNavigationMode ||
    'allow';
  return mode === 'block' || mode === 'restart' ? mode : 'allow';
});

const isBackLocked = computed(() => {
  return livePass.status === 'ready' || backNavigationMode.value === 'block';
});
/** Owner / superadmin looking at a campaign the public cannot see yet. */
const isUnpublishedPreview = computed(() => Boolean(campaignStatus.value) && !['approved', 'published'].includes(campaignStatus.value));

function staffAuthHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const currentPageData = computed<ActivationPage | null>(() => {
  if (projectPages.value.length > 0) {
    return projectPages.value[activePageIndex.value] || projectPages.value[0];
  }
  return singlePageData.value;
});

function normalize(s: string) {
  return (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function loadPage() {
  isLoading.value = true;
  errorMessage.value = '';
  activePageIndex.value = 0;
  pageHistory.value = [];
  collectedFormData.value = {};
  lastSubmittedFingerprint = '';
  livePass.status = 'idle';
  livePass.waitlisted = false;
  livePass.code = '';
  livePass.guestName = '';
  livePass.email = '';
  livePass.guestType = '';
  livePass.sessions = [];
  livePass.error = '';
  lastSubmissionErrorCode.value = '';
  campaignStatus.value = '';
  isVipSession.value = false;
  activeVipToken.value = '';
  activeVipLabel.value = 'VIP';
  entryKeyring.reset();

  const brandSlug = String(route.params.brandSlug || '');
  const pageSlug = String(route.params.pageSlug || '');
  const rawVipParam = String(route.query.vip || '').trim();
  campaignBrandSlug.value = brandSlug;

  if (!brandSlug || !pageSlug) {
    errorMessage.value = pick('This event link doesn’t look right.', 'Format link acara ini kurang tepat.');
    isLoading.value = false;
    return;
  }

  // 1. The server: live version for visitors, working copy only for the owner / superadmin of an unpublished campaign
  try {
    // The token lets an owner or superadmin open a campaign before it is
    // published; visitors without one only ever see live campaigns.
    const vipQuery = rawVipParam ? `?vip=${encodeURIComponent(rawVipParam)}` : '';
    const res = await fetch(`/api/pages/${encodeURIComponent(brandSlug)}/${encodeURIComponent(pageSlug)}${vipQuery}`, { headers: staffAuthHeaders() });
    if (res.ok) {
      const json = await res.json();
      if (json && json.success && json.data) {
        const item = json.data;
        submissionPageId.value = item.id || '';
        campaignStatus.value = item.status || 'published';
        campaignBrandSlug.value = item.brand_slug || brandSlug;
        isVipSession.value = Boolean(item.vip_verified);
        activeVipToken.value = isVipSession.value ? rawVipParam : '';

        const finalizePageLoad = async (initialIdx: number) => {
          activePageIndex.value = initialIdx >= 0 ? initialIdx : 0;
          await restorePassFromQuery();
          applySeo(projectPages.value[activePageIndex.value] || projectPages.value[0]);
          isLoading.value = false;
        };

        if (Array.isArray(item.pages) && item.pages.length > 0) {
          setCampaignPages(item.pages, item.title);
          const matchIdx = isVipSession.value
            ? 0
            : projectPages.value.findIndex((p: any) => normalize(p.slug) === normalize(pageSlug));
          await finalizePageLoad(matchIdx);
          return;
        }

        // Single page fallback
        const singlePage: ActivationPage = {
          id: item.id || `page_${Date.now()}`,
          brand_id: item.brand_id || '1',
          brand_slug: item.brand_slug || brandSlug,
          title: item.title || 'Activation Drop',
          page_name: item.title || 'Activation Drop',
          slug: item.slug || pageSlug,
          description: item.description || '',
          status: item.status || 'published',
          current_version: item.current_version || 1,
          widget_tree: Array.isArray(item.widget_tree) ? item.widget_tree : [],
          page_settings: item.page_settings || {
            seoTitle: item.title,
            seoDescription: item.description || 'Official 707 Activation Drop',
            theme: 'the-707-standard'
          },
          created_at: item.created_at || new Date().toISOString(),
          updated_at: item.updated_at || new Date().toISOString()
        };
        projectPages.value = [singlePage];
        singlePageData.value = singlePage;
        // Same ticket design and logo lookup as a multi-page campaign
        const design = resolveTicketDesign([singlePage], item.title || '', item.brand_slug || brandSlug);
        ticketSource.page = design.page;
        ticketSource.context = design.context;
        await finalizePageLoad(0);
        return;
      }
    }
  } catch (err) {
    console.warn('[PublicDropView] Error loading page from server:', err);
  }

  const finalizeLocalLoad = async (initialIdx: number) => {
    activePageIndex.value = initialIdx >= 0 ? initialIdx : 0;
    await restorePassFromQuery();
    applySeo(projectPages.value[activePageIndex.value] || projectPages.value[0]);
    isLoading.value = false;
  };

  // 2b. Server unreachable: the signed-in account's own cached copy, so an
  // owner can still preview offline. Never first — the server decides which
  // version visitors get (the live one, not the working copy being edited),
  // and never another account's copy.
  const localMatch = editorStore.userProjects.find(p => {
    return normalize(p.brand_slug) === normalize(brandSlug) && normalize(p.slug) === normalize(pageSlug);
  });

  if (localMatch) {
    submissionPageId.value = localMatch.id;
    campaignStatus.value = localMatch.status || 'draft';
    if (localMatch.pages && localMatch.pages.length > 0) {
      const localVip = extractCampaignVipConfig(localMatch.pages, localMatch.widget_tree);
      isVipSession.value = Boolean(localVip.enabled && localVip.token && rawVipParam && rawVipParam === localVip.token);
      activeVipToken.value = isVipSession.value ? rawVipParam : '';
      setCampaignPages(JSON.parse(JSON.stringify(localMatch.pages)), localMatch.title);
      await finalizeLocalLoad(0);
      return;
    }
  }

  // 3. Fallback: Check if current opened project in editorStore matches
  if (editorStore.currentPage && editorStore.currentProjectId &&
      normalize(editorStore.currentPage.brand_slug) === normalize(brandSlug) && 
      normalize(editorStore.currentPage.slug) === normalize(pageSlug)) {
    submissionPageId.value = editorStore.currentProjectId;
    campaignStatus.value = editorStore.currentPage.status || 'draft';
    const editorVip = extractCampaignVipConfig(editorStore.pages);
    isVipSession.value = Boolean(editorVip.enabled && editorVip.token && rawVipParam && rawVipParam === editorVip.token);
    activeVipToken.value = isVipSession.value ? rawVipParam : '';
    setCampaignPages(JSON.parse(JSON.stringify(editorStore.pages)), editorStore.projectTitle);
    await finalizeLocalLoad(isVipSession.value ? 0 : (editorStore.activePageIndex || 0));
    return;
  }

  errorMessage.value = pick('This event page couldn’t be found or isn’t live yet.', 'Halaman acara ini tidak ditemukan atau belum tayang.');
  isLoading.value = false;
}

// Touch swipe gesture detection for native iOS / Android back gesture
let touchStartX = 0;
let touchStartY = 0;

function handleTouchStart(e: TouchEvent) {
  if (e.touches && e.touches[0]) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }
}

function handleTouchEnd(e: TouchEvent) {
  if (e.changedTouches && e.changedTouches[0]) {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    const deltaY = e.changedTouches[0].clientY - touchStartY;
    // Edge swipe right (from left edge: touchStartX < 120px, swipe distance > 65px with low vertical jitter)
    if (deltaX > 65 && Math.abs(deltaY) < 50 && touchStartX < 120) {
      if (activePageIndex.value > 0) {
        if (isBackLocked.value) return;
        handlePrevPage();
      }
    }
  }
}

async function handleNextPage(pageFormData?: Record<string, any>, targetPageId?: string) {
  // A tap while the answers are being recorded must not start a second advance.
  if ((livePass.status === 'pending' || submissionOrbState.value !== 'idle') && !pageHasPass(currentPageData.value)) return;
  if (pageFormData && typeof pageFormData === 'object') {
    const prevMap = (collectedFormData.value._field_map || {}) as Record<string, string>;
    const nextMap = (pageFormData._field_map || {}) as Record<string, string>;
    for (const [k, v] of Object.entries(pageFormData)) {
      if (k === '_field_map') continue;
      collectedFormData.value[k] = v;
    }
    if (Object.keys(prevMap).length || Object.keys(nextMap).length) {
      collectedFormData.value._field_map = { ...prevMap, ...nextMap };
    }
  }

  let nextIdx = -1;
  const targetId = String(targetPageId || '').trim();
  if (targetId && targetId !== 'next') {
    nextIdx = projectPages.value.findIndex(p => p.id === targetId);
  }
  if (nextIdx < 0 && activePageIndex.value < projectPages.value.length - 1) {
    nextIdx = activePageIndex.value + 1;
  }

  // Navigate to next step (sequential or targeted page jump)
  if (nextIdx >= 0 && nextIdx < projectPages.value.length && nextIdx !== activePageIndex.value) {
    // Advancing onto the pass needs the entry recorded first (the pass shows its
    // server-issued Access ID); so does completing forms onto a terminal/branch confirmation page.
    const targetPage = projectPages.value[nextIdx];
    const mustRecord = shouldSubmitAfterNavigation({
      targetPage,
      targetIdx: nextIdx,
      totalPages: projectPages.value.length,
      answers: collectedFormData.value,
    });

    if (mustRecord) {
      // Play the signature 707 particle orb verification transition while recording the
      // registration on the server so the summary / pass screen opens fully populated.
      advanceAfterRecordIdx = nextIdx;
      await submitWithOrbTransition(nextIdx, targetPage);
      return;
    }

    goToPage(nextIdx);
  } else if (hasAnswers() || projectPages.value.some(pageHasPass)) {
    // Already on the final page: execute final submission
    sendSubmission();
  }
}

/** Index to move to once a gated submission succeeds (Retry continues the funnel). */
let advanceAfterRecordIdx: number | null = null;

function goToPage(nextIdx: number) {
  advanceAfterRecordIdx = null;
  pageHistory.value.push(activePageIndex.value);
  // Push history state so Android hardware back button & iOS Safari swipe back gracefully return to prior step
  if (typeof window !== 'undefined' && window.history) {
    window.history.pushState({ stepIndex: nextIdx }, '', window.location.href);
  }
  activePageIndex.value = nextIdx;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function retrySubmission() {
  const targetIdx = advanceAfterRecordIdx;
  const targetPage = targetIdx !== null ? projectPages.value[targetIdx] : null;
  await submitWithOrbTransition(targetIdx, targetPage);
}

/**
 * The guest walks through the funnel pages only. The Ticket page is the
 * design of the downloadable PDF; it is kept aside for the pass to render.
 */
const ticketSource = reactive<TicketSource>({
  page: null,
  context: { passWidget: null, logoUrl: '', campaignTitle: '' }
});
provide(TICKET_SOURCE_KEY, ticketSource);

function setCampaignPages(pages: ActivationPage[], title?: string) {
  // A guest's form always starts empty, whatever a project saved earlier holds.
  stripTextAnswers(pages);
  const vipCfg = extractCampaignVipConfig(pages);
  activeVipLabel.value = vipCfg.vipLabel || 'VIP';
  projectPages.value = assembleFunnelPagesForAudience(pages, isVipSession.value);
  const design = resolveTicketDesign(pages, title || '', campaignBrandSlug.value);
  ticketSource.page = design.page;
  ticketSource.context = design.context;
}

function pageHasPass(page?: ActivationPage | null): boolean {
  return pageHasPassWidget(page);
}

function hasAnswers(): boolean {
  return hasRealFormAnswers(collectedFormData.value);
}

/** The pass type (VIP / Custom VIP Label / Public) the campaign's Ticket Summary issues. */
function campaignGuestType(): string {
  if (isVipSession.value) return activeVipLabel.value || 'VIP';
  for (const page of projectPages.value) {
    const pass = page.widget_tree?.find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass');
    if (pass) {
      if (pass.props?.vipAccessEnabled) return 'Public';
      return String(pass.props?.guestType || 'Public');
    }
  }
  return '';
}

function clearAllFunnelAnswers() {
  collectedFormData.value = {};
  stripTextAnswers(projectPages.value);
  for (const page of projectPages.value) {
    for (const w of page.widget_tree || []) {
      if (!w?.props) continue;
      if (w.type === 'MultipleChoice') {
        w.props.selectedValues = [];
        if (Array.isArray(w.props.options)) {
          w.props.options.forEach((opt: any) => {
            if (opt && typeof opt === 'object') opt.selected = false;
          });
        }
      } else if (w.type === 'TimeSlotPicker') {
        w.props.selectedValues = [];
      } else if (w.type === 'DocumentUpload') {
        w.props.uploadedFiles = [];
        w.props.errorMessage = '';
      } else if (w.type === 'RegistrationForm' && Array.isArray(w.props.fields)) {
        w.props.fields.forEach((f: any) => {
          if (f && typeof f === 'object') {
            f.value = '';
            f.uploadedFiles = [];
            f.fileData = undefined;
            f.errorMessage = '';
          }
        });
      }
    }
  }
}

function restartFromBeginning() {
  advanceAfterRecordIdx = null;
  pageHistory.value = [];
  clearAllFunnelAnswers();
  entryKeyring.reset();
  livePass.status = 'idle';
  livePass.error = '';
  lastSubmissionErrorCode.value = '';
  activePageIndex.value = 0;
  if (typeof window !== 'undefined' && window.history) {
    window.history.replaceState({ stepIndex: 0 }, '', window.location.href);
  }
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  editorStore.showToast(pick('Restarted from the beginning.', 'Dimulai ulang dari awal.'), 2600);
}

function handlePrevPage() {
  if (isBackLocked.value) return;
  if (backNavigationMode.value === 'restart') {
    if (activePageIndex.value > 0) restartFromBeginning();
    return;
  }
  advanceAfterRecordIdx = null;
  const prev = pageHistory.value.pop();
  if (typeof prev === 'number' && prev >= 0 && prev < projectPages.value.length) {
    activePageIndex.value = prev;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (activePageIndex.value > 0) {
    activePageIndex.value--;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function handlePopState() {
  if (isBackLocked.value) {
    if (typeof window !== 'undefined' && window.history) {
      window.history.pushState({ stepIndex: activePageIndex.value }, '', window.location.href);
    }
    return;
  }
  if (backNavigationMode.value === 'restart') {
    if (activePageIndex.value > 0) {
      restartFromBeginning();
    }
    return;
  }
  const prev = pageHistory.value.pop();
  if (typeof prev === 'number' && prev >= 0 && prev < projectPages.value.length) {
    activePageIndex.value = prev;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (activePageIndex.value > 0) {
    activePageIndex.value--;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Live places per option + campaign-level cap/window state, re-read while the guest is on the page.
const places = ref<PlacesMap>({});
const campaignAvailability = ref<CampaignAvailability | null>(null);
provide(PLACES_KEY, places);

const pausedAlertState = computed<PausedAlertState | null>(() => {
  void isId.value;
  const c = campaignAvailability.value;
  if (!c) return null;
  if (c.windowState !== 'paused' && c.windowState !== 'not_open_yet' && c.windowState !== 'closed') return null;
  // Never block guests opening their already-issued pass page
  if (pageHasPass(currentPageData.value) || livePass.status === 'ready') return null;
  if (c.windowState === 'not_open_yet') {
    return {
      active: true,
      display: 'bottom_sheet',
      title: c.windowTitle?.trim() || pick('Opening Soon', 'Segera Dibuka'),
      message: c.windowMessage || pick('Registration hasn’t opened yet. Check back soon.', 'Pendaftaran belum dibuka. Cek lagi sebentar lagi ya.')
    };
  }
  if (c.windowState === 'closed') {
    return {
      active: true,
      display: 'bottom_sheet',
      title: c.windowTitle?.trim() || pick('Registration Closed', 'Pendaftaran Ditutup'),
      message: c.windowMessage || pick('Registration for this event is now closed.', 'Pendaftaran untuk acara ini sudah ditutup.')
    };
  }
  return {
    active: true,
    display: 'bottom_sheet',
    title: c.pausedTitle?.trim() || pick('Registration Paused', 'Pendaftaran Dijeda'),
    message: c.windowMessage || c.pausedMessage || pick('Registration is paused for now. Existing passes still work at the door.', 'Pendaftaran lagi dijeda sementara. Tiket yang sudah ada tetap berlaku di pintu.')
  };
});
provide(PAUSED_ALERT_KEY, pausedAlertState);

const campaignStatusBanner = computed<{ tone: 'closed' | 'waitlist' | 'low'; text: string } | null>(() => {
  void isId.value;
  const c = campaignAvailability.value;
  if (!c) return null;
  // Paused / Not Open / Closed states are rendered by the official 707 Sticky Bottom Modal
  if (c.windowState === 'paused' || c.windowState === 'not_open_yet' || c.windowState === 'closed') return null;
  if (c.enabled && c.full) {
    if (c.waitlist) {
      return {
        tone: 'waitlist',
        text: pick(
          'All confirmed spots are taken · Submitting will add you to the waitlist.',
          'Semua kuota utama sudah penuh · Pendaftaran kamu akan masuk ke daftar tunggu.'
        )
      };
    }
    return {
      tone: 'closed',
      text: pick(
        'All spots are taken. Registration is currently closed.',
        'Semua kuota sudah penuh. Pendaftaran saat ini ditutup.'
      )
    };
  }
  if (c.enabled && c.capacity !== null && c.remaining !== null && c.remaining > 0 && isRunningLow(c.remaining, c.capacity)) {
    return {
      tone: 'low',
      text: c.remaining === 1
        ? pick('Only 1 spot left for this event.', 'Tinggal 1 kuota lagi untuk acara ini.')
        : pick('Only {n} spots left for this event.', 'Tinggal {n} kuota lagi untuk acara ini.', { n: c.remaining })
    };
  }
  return null;
});
let placesTimer: ReturnType<typeof setInterval> | null = null;
/** The guest was told an option is full and tapped "Try again": that is their yes to the waitlist. */
let joinWaitlist = false;
const verifiedAccessToken = ref('');
const verifiedPasscode = ref('');
const passcodeInput = ref('');
const passcodeError = ref('');
const verifyingPasscode = ref(false);

const needsPasscodeUnlock = computed(() => {
  const c = campaignAvailability.value;
  if (!c?.accessGate?.enabled || c.accessGate.mode !== 'passcode') return false;
  if (verifiedPasscode.value) return false;
  if (pausedAlertState.value?.active) return false;
  if (pageHasPass(currentPageData.value) || livePass.status === 'ready') return false;
  return true;
});

async function submitPasscodeUnlock() {
  const code = passcodeInput.value.trim();
  if (!code || !submissionPageId.value || verifyingPasscode.value) return;
  verifyingPasscode.value = true;
  passcodeError.value = '';
  try {
    const res = await fetch('/api/submissions/verify-passcode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page_id: submissionPageId.value, passcode: code })
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json?.verified) {
      verifiedPasscode.value = code;
      passcodeInput.value = '';
    } else {
      passcodeError.value = json?.error || pick('Incorrect passcode. Please try again.', 'Kode akses salah. Coba lagi ya.');
    }
  } catch {
    passcodeError.value = pick('Couldn’t verify the passcode right now. Please try again.', 'Gagal cek kode akses sekarang. Coba lagi ya.');
  } finally {
    verifyingPasscode.value = false;
  }
}

const PASS_SYSTEM_KEYS = new Set([
  'fullname', 'name', 'email', 'whatsapp', 'phone', 'mobile', 'hp',
  'access valid for', 'selected_sessions', 'sessions', 'book your spot',
  'spot / session', 'event_date', 'eventdate', 'event_iso_date',
  'guest type', 'queue_number', 'party_size', 'verification_token',
  'passcode', 'access_passcode', 'submittedat'
]);

function extractVerifiedPassPhone(recorded: Record<string, any>): string {
  return String(recorded.whatsapp || recorded.phone || recorded.Telp || recorded.telp || '').trim();
}

function extractVerifiedPassDetails(recorded: Record<string, any>): Array<{ label: string; value: string }> {
  if (!recorded || typeof recorded !== 'object') return [];
  const hasRealEmail = Boolean(recorded.email && recorded.email !== 'guest@activation.internal');
  const phoneVal = extractVerifiedPassPhone(recorded);
  const contactShownAsPhone = !hasRealEmail && Boolean(phoneVal);

  const verifyWidget = projectPages.value
    .flatMap(p => p.widget_tree || [])
    .find(w => w.type === 'AccessVerification' && !w.isHidden);

  const configured = Array.isArray(verifyWidget?.props?.confirmationFields)
    ? verifyWidget!.props.confirmationFields.filter((f: any) => f && f.key && f.enabled !== false)
    : [];

  const details: Array<{ label: string; value: string }> = [];
  if (configured.length > 0) {
    for (const f of configured) {
      const key = String(f.key).trim();
      const lower = key.toLowerCase();
      if (lower === 'full_name' || lower === 'email') continue;
      if (lower === 'phone' && contactShownAsPhone) continue;
      let val = '';
      if (lower === 'phone') val = phoneVal;
      else if (lower === 'note') val = String(recorded['Guest Tier'] || recorded.note || '').trim();
      else {
        const direct = recorded[key];
        if (direct !== undefined && direct !== null && typeof direct !== 'object') {
          val = String(direct).trim();
        } else {
          const hit = Object.keys(recorded).find(k => k.toLowerCase() === lower);
          if (hit && recorded[hit] !== undefined && typeof recorded[hit] !== 'object') {
            val = String(recorded[hit]).trim();
          }
        }
      }
      if (val) {
        details.push({ label: String(f.label || key).trim(), value: val });
      }
    }
    return details;
  }

  for (const [k, raw] of Object.entries(recorded)) {
    if (details.length >= 6) break;
    const cleanKey = String(k || '').trim();
    if (!cleanKey || cleanKey.startsWith('_') || PASS_SYSTEM_KEYS.has(cleanKey.toLowerCase())) continue;
    if (raw === null || raw === undefined || typeof raw === 'object') continue;
    const val = String(raw).trim();
    if (!val || val.length > 140) continue;
    details.push({ label: cleanKey, value: val });
  }
  return details;
}

function handleAccessVerified(payload: {
  verificationToken: string;
  matched?: { fullName: string; email: string; phone: string; note: string; extraFields?: Record<string, string> };
  targetPageId?: string;
  rawValue: string;
}) {
  verifiedAccessToken.value = payload.verificationToken;
  const matched = payload.matched;
  if (matched) {
    if (matched.fullName) collectedFormData.value.fullName = matched.fullName;
    if (matched.email) collectedFormData.value.email = matched.email;
    if (matched.phone) collectedFormData.value.whatsapp = matched.phone;
    if (matched.note) collectedFormData.value['Guest Tier'] = matched.note;
    if (matched.extraFields && typeof matched.extraFields === 'object') {
      for (const [k, v] of Object.entries(matched.extraFields)) {
        if (k && v) collectedFormData.value[k] = v;
      }
    }

    // Immediately hydrate livePass preview details so Ticket Summary reflects verified data right away
    if (matched.fullName) livePass.guestName = matched.fullName;
    if (matched.email) livePass.email = matched.email;
    if (matched.phone) livePass.phone = matched.phone;
    livePass.extraDetails = extractVerifiedPassDetails(collectedFormData.value);

    // Pre-fill matching RegistrationForm fields on upcoming funnel pages
    for (const page of projectPages.value) {
      for (const w of page.widget_tree || []) {
        if (w.type !== 'RegistrationForm' || !Array.isArray(w.props?.fields)) continue;
        for (const f of w.props.fields) {
          if (!f || typeof f !== 'object') continue;
          const label = String(f.name || f.placeholder || '').toLowerCase();
          if (!f.value && matched.fullName && (label.includes('full name') || label === 'name' || label.includes('nama'))) {
            f.value = matched.fullName;
          } else if (!f.value && matched.email && (f.type === 'email' || label.includes('email'))) {
            f.value = matched.email;
          } else if (!f.value && matched.phone && (f.type === 'tel' || label.includes('whatsapp') || label.includes('phone') || label.includes('hp'))) {
            f.value = matched.phone;
          } else if (!f.value && matched.extraFields) {
            const extraMatch = Object.entries(matched.extraFields).find(
              ([ek]) => ek.toLowerCase() === label || label.includes(ek.toLowerCase())
            );
            if (extraMatch?.[1]) f.value = extraMatch[1];
          }
        }
      }
    }
  }
  handleNextPage(undefined, payload.targetPageId);
}

async function refreshPlaces() {
  if (!submissionPageId.value || document.hidden) return;
  const next = await fetchAvailability(submissionPageId.value, fetch, activeVipToken.value || undefined);
  if (next) {
    places.value = next.places;
    if (next.campaign) campaignAvailability.value = next.campaign;
  }
}

function startPlacesPolling() {
  stopPlacesPolling();
  void refreshPlaces();
  placesTimer = setInterval(() => void refreshPlaces(), PLACES_POLL_MS);
}

function stopPlacesPolling() {
  if (placesTimer) clearInterval(placesTimer);
  placesTimer = null;
}

function passStorageKey(pageId?: string): string {
  return pageId ? `707_live_pass:${pageId}` : '';
}

function buildShareablePassUrl(code: string): string {
  if (!code || typeof window === 'undefined') return '';
  try {
    const u = new URL(window.location.href);
    u.searchParams.set('code', code);
    u.searchParams.delete('pass');
    u.searchParams.delete('access_id');
    return u.toString();
  } catch {
    return '';
  }
}

function persistPassCodeLocally(code: string) {
  if (!code || typeof window === 'undefined') return;
  const key = passStorageKey(submissionPageId.value);
  if (key && !isUnpublishedPreview.value) {
    try {
      window.localStorage.setItem(key, code);
    } catch { /* ignore storage quota / private mode */ }
  }
  const shareUrl = buildShareablePassUrl(code);
  livePass.passUrl = shareUrl;
  if (shareUrl && window.history?.replaceState) {
    try {
      window.history.replaceState(window.history.state, '', shareUrl);
    } catch { /* ignore */ }
  }
}

function clearSavedPassCodeLocally() {
  if (typeof window === 'undefined') return;
  const key = passStorageKey(submissionPageId.value);
  if (key) {
    try {
      window.localStorage.removeItem(key);
    } catch { /* ignore */ }
  }
}

function reconstructTimeSlotSessions(
  recorded: Record<string, any> | null | undefined,
  fallbackPicks?: Array<{ widget?: string; option?: string }> | null
): Array<{ id: string; label: string; sublabel?: string }> {
  const existing = Array.isArray(recorded?.[SESSIONS_ANSWER_KEY]) ? recorded![SESSIONS_ANSWER_KEY] : [];
  const hasExistingTimeSlots = existing.some((s: any) => Boolean(parseTimeSlotOptionId(String(s?.id || ''))));
  if (hasExistingTimeSlots) {
    return existing;
  }
  const rawIds: string[] = [];
  if (Array.isArray(recorded?.__time_slots__)) {
    for (const id of recorded!.__time_slots__) {
      if (typeof id === 'string' && parseTimeSlotOptionId(id)) rawIds.push(id);
    }
  }
  if (rawIds.length === 0 && Array.isArray(fallbackPicks)) {
    for (const pick of fallbackPicks) {
      const opt = String(pick?.option || '');
      if (parseTimeSlotOptionId(opt)) rawIds.push(opt);
    }
  }
  if (rawIds.length === 0) return existing;
  const uniqueIds = Array.from(new Set(rawIds));
  return uniqueIds
    .map((id) => {
      const parsed = parseTimeSlotOptionId(id)!;
      return {
        id: parsed.optionId,
        label: parsed.label,
        sublabel: formatIsoDateShort(parsed.dateIso)
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

function hydrateLivePassFromRecord(item: any, fallbackCode: string) {
  const recorded = item.form_data || {};
  const finalCode = String(item.ticket_code || fallbackCode || '').trim();
  livePass.code = finalCode;
  livePass.guestName = recorded.fullName === 'Guest Participant' ? '' : String(recorded.fullName || recorded.name || '');
  livePass.email = recorded.email === 'guest@activation.internal' ? '' : String(recorded.email || '');
  livePass.phone = extractVerifiedPassPhone(recorded);
  livePass.guestType = String(recorded['Guest Type'] || campaignGuestType() || '');
  livePass.extraDetails = extractVerifiedPassDetails(recorded);
  const sessions = reconstructTimeSlotSessions(recorded, item.slot_picks);
  const passWidget = projectPages.value.flatMap(p => p.widget_tree || []).find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass');
  const hasChoicePicker = projectPages.value.some(p =>
    (p.widget_tree || []).some(w =>
      (w.type === 'MultipleChoice' && !isDisclaimerChoiceWidget(w) && Array.isArray(w.props?.options) && w.props.options.length > 0) ||
      w.type === 'TimeSlotPicker'
    )
  );
  const resolvedCampaignSession = resolveEventSession({
    eventConfig: resolveCampaignEventConfig(projectPages.value, currentPageData.value, ticketSource.context.eventConfig),
    passWidget,
    isLiveSubmission: true
  });
  livePass.sessions = reconcileLivePassSessions(
    Array.isArray(sessions) ? sessions : [],
    resolvedCampaignSession,
    hasChoicePicker
  );
  livePass.waitlisted = item.status === 'waitlisted';
  livePass.queueNumber = Number(item.queue_number) || Number(recorded.queue_number) || 0;
  livePass.queueStatus = String(item.queue_status || 'waiting');
  livePass.checkedInAt = item.checked_in_at || null;
  livePass.checkedOutAt = item.checked_out_at || null;
  livePass.partySize = Number(item.party_size) || Number(recorded.party_size) || 1;
  livePass.pageId = String(submissionPageId.value || item.page_id || '');
  livePass.wishlist = Array.isArray(recorded[WISHLIST_ANSWER_KEY]) ? recorded[WISHLIST_ANSWER_KEY] : [];
  livePass.engravingOrder = Array.isArray(recorded[ENGRAVING_ANSWER_KEY]) ? recorded[ENGRAVING_ANSWER_KEY] : [];
  livePass.status = 'ready';

  Object.assign(collectedFormData.value, recorded);
  persistPassCodeLocally(finalCode);

  // If a returning ?code= guest is VIP / Special Line, swap the pass page banner to their VIP E-Pass banner
  const hydratedTier = String(livePass.guestType || '').trim().toLowerCase();
  if (hydratedTier && hydratedTier !== 'public') {
    const vipCfg = extractCampaignVipConfig(projectPages.value);
    if (vipCfg.vipBannerUrl) {
      projectPages.value = applyVipBannerToPassPages(projectPages.value, vipCfg.vipBannerUrl);
    }
  }

  const passPageIdx = resolveGuestPassPageIndex(projectPages.value, recorded, item);
  if (passPageIdx >= 0) {
    activePageIndex.value = passPageIdx;
  }
}

async function restorePassFromQuery() {
  const queryCode = String(route.query.code || route.query.pass || route.query.access_id || '').trim();
  let savedCode = '';
  if (!queryCode && typeof window !== 'undefined' && !isUnpublishedPreview.value) {
    const key = passStorageKey(submissionPageId.value);
    if (key) {
      try {
        savedCode = String(window.localStorage.getItem(key) || '').trim();
      } catch { /* ignore */ }
    }
  }
  const code = queryCode || savedCode;
  if (!code) return;
  try {
    const res = await fetch(`/api/submissions/pass/${encodeURIComponent(code)}`);
    if (!res.ok) {
      if (!queryCode && savedCode) clearSavedPassCodeLocally();
      return;
    }
    const json = await res.json();
    if (json && json.success && json.data) {
      const item = json.data;
      // Guard: never restore a pass belonging to a different campaign or a declined registration
      if (submissionPageId.value && item.page_id && String(item.page_id) !== String(submissionPageId.value)) {
        if (!queryCode && savedCode) clearSavedPassCodeLocally();
        return;
      }
      if (String(item.status || '').toLowerCase() === 'declined') {
        if (!queryCode && savedCode) clearSavedPassCodeLocally();
        return;
      }
      // On engraving/service flows, once Pickup QR is completed, don't force-restore the finished pass
      // when the guest opens the clean booth link without ?code= — let them place a fresh order.
      const itemForm = (item.form_data && typeof item.form_data === 'object') ? item.form_data : {};
      const isCompletedServiceOrder =
        (Array.isArray((itemForm as any)[ENGRAVING_ANSWER_KEY]) && (itemForm as any)[ENGRAVING_ANSWER_KEY].length > 0) &&
        (Boolean(item.checked_out_at) || String(item.queue_status || '').toLowerCase() === 'completed');
      if (!queryCode && savedCode && isCompletedServiceOrder) {
        clearSavedPassCodeLocally();
        return;
      }
      // On TimeSlotPicker flows, if every booked slot on the locally saved pass has already ended
      // and the guest opened the clean campaign link (without ?code=), clear the stale local pass
      // so they can cleanly register for another slot using the same email & details.
      if (!queryCode && savedCode && areAllBookedTimeSlotsExpired(item)) {
        clearSavedPassCodeLocally();
        return;
      }
      hydrateLivePassFromRecord(item, code);
    }
  } catch (err) {
    console.warn('[PublicDropView] Error restoring pass:', err);
  }
}

const campaignHasPassPage = computed(() => projectPages.value.some(pageHasPass));
const campaignHasLiveQueue = computed(() =>
  projectPages.value.some(p =>
    (p.widget_tree || []).some(w => !w.isHidden && (w.type === 'LiveQueuePass' || (w.type === 'GuestEPass' && w.props?.passMode === 'queue')))
  )
);

const isPassLookupOpen = ref(false);
const passLookupQuery = ref('');
const passLookupError = ref('');
const isLookingUpPass = ref(false);

function openPassLookupSheet() {
  passLookupError.value = '';
  isPassLookupOpen.value = true;
}

function closePassLookupSheet() {
  if (isLookingUpPass.value) return;
  isPassLookupOpen.value = false;
  passLookupError.value = '';
}

async function submitPassLookup() {
  const q = passLookupQuery.value.trim();
  if (!q || !submissionPageId.value || isLookingUpPass.value) return;
  isLookingUpPass.value = true;
  passLookupError.value = '';
  try {
    const res = await fetch('/api/submissions/pass-lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page_id: submissionPageId.value, query: q })
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json?.success && json?.data) {
      hydrateLivePassFromRecord(json.data, json.data.ticket_code || q);
      isPassLookupOpen.value = false;
      passLookupQuery.value = '';
    } else {
      passLookupError.value = json?.error || pick('No active pass found for those details.', 'Tiket aktif dengan data tersebut tidak ditemukan.');
    }
  } catch {
    passLookupError.value = pick('Unable to check right now. Please try again.', 'Gagal memeriksa sekarang. Coba lagi ya.');
  } finally {
    isLookingUpPass.value = false;
  }
}

async function fetchWalletCapabilities() {
  try {
    const res = await fetch('/api/wallet/capabilities');
    if (!res.ok) return;
    const json = await res.json();
    if (json && json.success) {
      livePass.walletCapabilities = {
        apple: Boolean(json.apple),
        google: Boolean(json.google)
      };
    }
  } catch { /* ignore when wallet routes unavailable */ }
}

const livePass = reactive<LivePassState>({
  status: 'idle',
  waitlisted: false,
  code: '',
  guestName: '',
  email: '',
  guestType: '',
  queueStatus: 'waiting',
  checkedInAt: null,
  checkedOutAt: null,
  sessions: [],
  wishlist: [],
  engravingOrder: [],
  passUrl: '',
  walletCapabilities: { apple: false, google: false },
  openAppleWallet: () => {
    if (!livePass.code || typeof window === 'undefined') return;
    window.location.href = `/api/wallet/apple/${encodeURIComponent(livePass.code)}.pkpass`;
  },
  openGoogleWallet: async () => {
    if (!livePass.code || typeof window === 'undefined') return;
    try {
      const res = await fetch(`/api/wallet/google/${encodeURIComponent(livePass.code)}`);
      const json = await res.json();
      if (res.ok && json?.success && json?.saveUrl) {
        window.open(json.saveUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      console.warn('[PublicDropView] Failed to open Google Wallet:', err);
    }
  },
  updateWishlist: async (items: PassWishlistItem[]) => {
    const clean = Array.isArray(items) ? items.filter(i => i && i.itemId && i.qty > 0) : [];
    livePass.wishlist = clean;
    collectedFormData.value[WISHLIST_ANSWER_KEY] = clean;
    if (livePass.code) {
      try {
        await fetch(`/api/submissions/pass/${encodeURIComponent(livePass.code)}/wishlist`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: clean })
        });
      } catch (err) {
        console.warn('[PublicDropView] Failed to persist live wishlist:', err);
      }
    }
  },
  error: '',
  retry: () => {
    if (livePass.code) {
      void handleRequeue();
    } else {
      void retrySubmission();
    }
  }
});
provide(LIVE_PASS_KEY, livePass);

// One key per set of answers: a retry or a second tap is the same registration, never a second one.
const entryKeyring = createEntryKeyring();
let lastSubmittedFingerprint = '';

/**
 * Right after registering, makes the guest's e-ticket (the same file as their download)
 * and hands it to the server, which attaches it to their ticket email. It runs in the
 * background: a failure here only means the email goes out without the PDF attached.
 * A waitlisted guest's ticket is made as if confirmed and kept for the day a place opens.
 */
async function sendTicketCopy(entryId: string, entryKey: string) {
  if (!entryId || !ticketSource.page) return;
  try {
    const { renderTicketPdfBlob } = await import('../components/editor/ticket/ticketPdf.ts');
    const blob = await renderTicketPdfBlob({
      page: ticketSource.page,
      context: ticketSource.context,
      livePass: { ...livePass, waitlisted: false },
      fileName: 'ticket.pdf'
    });
    await fetch(`/api/submissions/${encodeURIComponent(entryId)}/ticket-pdf`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/pdf', 'x-entry-key': entryKey },
      body: blob
    });
  } catch (err) {
    console.warn('[PublicDrop] Could not send the ticket copy for email:', err);
  }
}

async function sendSubmission(targetPage?: ActivationPage | null): Promise<boolean> {
  if (livePass.status === 'pending') return false;

  const destinationPassPage = pageHasPass(targetPage)
    ? targetPage
    : (pageHasPass(currentPageData.value) ? currentPageData.value : null);
  const destinationIsQueue = Boolean(destinationPassPage && pageHasLiveQueue(destinationPassPage));
  const destinationIsPass = Boolean(destinationPassPage && pageHasPass(destinationPassPage));

  const answers: Record<string, any> = {
    ...collectedFormData.value,
    // The server needs a name and email; a funnel that never asked for
    // them still issues a pass, under placeholders the hub hides.
    fullName: collectedFormData.value.fullName || collectedFormData.value.name || 'Guest Participant',
    email: collectedFormData.value.email || 'guest@activation.internal',
    ...(campaignGuestType() ? { 'Guest Type': campaignGuestType() } : {}),
    ...(destinationPassPage?.id ? { _pass_page_id: destinationPassPage.id } : {}),
    ...(destinationIsPass ? { _pass_mode: destinationIsQueue ? 'queue' : 'ticket' } : {})
  };

  // Resolve the real campaign event date (Single Day, Multi-Day, or Daily Rolling) when no form picks were made.
  const eventConfig = resolveCampaignEventConfig(projectPages.value, destinationPassPage || currentPageData.value, ticketSource.context.eventConfig);
  const passWidget = destinationPassPage?.widget_tree?.find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass')
    || projectPages.value.flatMap(p => p.widget_tree || []).find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass');
  const hasChoicePicker = projectPages.value.some(p =>
    (p.widget_tree || []).some(w =>
      (w.type === 'MultipleChoice' && !isDisclaimerChoiceWidget(w) && Array.isArray(w.props?.options) && w.props.options.length > 0) ||
      w.type === 'TimeSlotPicker'
    )
  );
  const now = new Date();
  const resolvedCampaignSession = resolveEventSession({
    eventConfig,
    passWidget,
    isLiveSubmission: true,
    now
  });

  const picks = collectPicks(projectPages.value);
  const reconstructedPreSubmit = reconstructTimeSlotSessions(answers, picks);
  if (reconstructedPreSubmit.length > 0 && reconstructedPreSubmit.some((s: any) => Boolean(parseTimeSlotOptionId(String(s?.id || ''))))) {
    answers[SESSIONS_ANSWER_KEY] = reconstructedPreSubmit;
  }

  if (resolvedCampaignSession.sublabel) {
    answers.event_date = resolvedCampaignSession.sublabel;
    answers.event_iso_date = now.toISOString().slice(0, 10);
    const reconciledAnswerSessions = reconcileLivePassSessions(
      Array.isArray(answers[SESSIONS_ANSWER_KEY]) ? answers[SESSIONS_ANSWER_KEY] : [],
      resolvedCampaignSession,
      hasChoicePicker
    );
    answers[SESSIONS_ANSWER_KEY] = reconciledAnswerSessions.length
      ? reconciledAnswerSessions
      : [resolvedCampaignSession];
  }

  // A funnel can reach "submit" twice for the same answers (entering the pass page, then final CTA) — record once unless answers changed.
  const answersFingerprint = JSON.stringify(answers);
  if (livePass.status === 'ready' && answersFingerprint === lastSubmittedFingerprint) return true;

  livePass.status = 'pending';
  livePass.error = '';
  lastSubmissionErrorCode.value = '';

  // Transient failures (signal drop, server briefly without its database) are retried
  // here, with the pass still showing "Issuing…", before the guest sees an error.
  const outcome = await postEntry(
    {
      page_id: submissionPageId.value,
      submission_type: destinationIsQueue ? 'queue' : (destinationIsPass ? 'pass' : 'raffle'),
      form_data: { ...answers, submittedAt: new Date().toISOString() },
      slot_picks: picks,
      waitlist: joinWaitlist || wantsWaitlist(picks, places.value),
      ...(verifiedAccessToken.value ? { verification_token: verifiedAccessToken.value } : {}),
      ...(verifiedPasscode.value ? { passcode: verifiedPasscode.value } : {}),
      ...(activeVipToken.value ? { vip_token: activeVipToken.value } : {})
    },
    entryKeyring.keyFor(answers),
    { headers: staffAuthHeaders() }
  );

  if (outcome.ok) {
    const recorded = outcome.entry.form_data || {};
    livePass.code = outcome.entry.ticket_code;
    livePass.guestName = recorded.fullName === 'Guest Participant' ? '' : String(recorded.fullName || '');
    livePass.email = recorded.email === 'guest@activation.internal' ? '' : String(recorded.email || '');
    livePass.phone = extractVerifiedPassPhone(recorded);
    livePass.guestType = String(recorded['Guest Type'] || campaignGuestType() || '');
    livePass.extraDetails = extractVerifiedPassDetails(recorded);
    const sessions = reconstructTimeSlotSessions(recorded, outcome.entry.slot_picks || picks);
    const effectiveSessions = sessions.length ? sessions : (answers[SESSIONS_ANSWER_KEY] || []);
    livePass.sessions = reconcileLivePassSessions(
      Array.isArray(effectiveSessions) ? effectiveSessions : [],
      resolvedCampaignSession,
      hasChoicePicker
    );
    livePass.waitlisted = outcome.entry.status === 'waitlisted';
    livePass.queueNumber = Number(outcome.entry.queue_number) || Number(recorded.queue_number) || 0;
    livePass.queueStatus = String(outcome.entry.queue_status || 'waiting');
    livePass.checkedInAt = outcome.entry.checked_in_at || null;
    livePass.checkedOutAt = outcome.entry.checked_out_at || null;
    livePass.partySize = Number(outcome.entry.party_size) || Number(recorded.party_size) || 1;
    livePass.wishlist = Array.isArray(recorded[WISHLIST_ANSWER_KEY])
      ? recorded[WISHLIST_ANSWER_KEY]
      : (Array.isArray(answers[WISHLIST_ANSWER_KEY]) ? answers[WISHLIST_ANSWER_KEY] : (livePass.wishlist || []));
    livePass.engravingOrder = Array.isArray(recorded[ENGRAVING_ANSWER_KEY])
      ? recorded[ENGRAVING_ANSWER_KEY]
      : (Array.isArray(answers[ENGRAVING_ANSWER_KEY]) ? answers[ENGRAVING_ANSWER_KEY] : (livePass.engravingOrder || []));
    livePass.pageId = String(submissionPageId.value || outcome.entry.page_id || '');
    lastSubmittedFingerprint = answersFingerprint;
    livePass.status = 'ready';
    joinWaitlist = false;
    // Persist pass locally & in ?code= URL so closing Safari/Chrome or re-scanning booth QR auto-resumes this exact live pass.
    if (livePass.code) {
      persistPassCodeLocally(livePass.code);
    }
    void refreshPlaces();
    void sendTicketCopy(String(outcome.entry.id || ''), entryKeyring.keyFor(answers));
    return true;
  }
  if (outcome.code === 'slots_full' || outcome.code === 'option_closed' || outcome.code === 'waitlist_full') {
    if (outcome.availability) places.value = outcome.availability;
    void refreshPlaces();
    const names = (outcome.full || []).map(f => f.label).filter(Boolean).join(', ');
    const canWait = outcome.code === 'slots_full' && (outcome.full || []).length > 0 && (outcome.full || []).every(f => f.waitlist);
    joinWaitlist = canWait;
    lastSubmissionErrorCode.value = outcome.code;
    if (outcome.code === 'waitlist_full') {
      livePass.error = outcome.message || pick('Both registration and the waitlist are full for this event.', 'Kuota pendaftaran dan daftar tunggu untuk acara ini sudah penuh.');
    } else if (names) {
      livePass.error = canWait
        ? pick('{names} is now full. Tap “Try Again” to join the waitlist, or go back and pick another option.', '{names} sudah penuh. Ketuk “Coba Lagi” buat masuk daftar tunggu, atau kembali untuk pilih opsi lain.', { names })
        : pick('{names} is no longer available. Go back and pick another option.', '{names} sudah tidak tersedia. Kembali untuk pilih opsi lain.', { names });
    } else {
      livePass.error = outcome.message || pick('This event has reached full capacity.', 'Acara ini sudah mencapai kapasitas maksimal.');
    }
    livePass.status = 'error';
    return false;
  }
  lastSubmissionErrorCode.value = outcome.code || '';
  livePass.error = outcome.message;
  livePass.status = 'error';
  return false;
}

async function handleRequeue() {
  if (livePass.status === 'pending') return;
  livePass.status = 'pending';
  livePass.error = '';
  lastSubmissionErrorCode.value = '';

  const answers: Record<string, any> = {
    ...collectedFormData.value,
    fullName: collectedFormData.value.fullName || collectedFormData.value.name || livePass.guestName || 'Guest Participant',
    email: collectedFormData.value.email || livePass.email || 'guest@activation.internal',
    ...(campaignGuestType() ? { 'Guest Type': campaignGuestType() } : {})
  };

  const outcome = await postEntry(
    {
      page_id: submissionPageId.value,
      submission_type: 'queue',
      form_data: { ...answers, submittedAt: new Date().toISOString() },
      slot_picks: collectPicks(projectPages.value),
      waitlist: false,
      requeue: true,
      ticket_code: livePass.code,
      ...(activeVipToken.value ? { vip_token: activeVipToken.value } : {})
    },
    entryKeyring.keyFor(answers),
    { headers: staffAuthHeaders() }
  );

  if (outcome.ok) {
    const recorded = outcome.entry.form_data || {};
    livePass.code = outcome.entry.ticket_code;
    livePass.guestName = recorded.fullName === 'Guest Participant' ? '' : String(recorded.fullName || livePass.guestName || '');
    livePass.email = recorded.email === 'guest@activation.internal' ? '' : String(recorded.email || livePass.email || '');
    livePass.guestType = String(recorded['Guest Type'] || campaignGuestType() || '');
    const sessions = recorded[SESSIONS_ANSWER_KEY] || answers[SESSIONS_ANSWER_KEY];
    livePass.sessions = Array.isArray(sessions) ? sessions.filter((x: any) => x && typeof x === 'object' && x.label) : [];
    livePass.waitlisted = outcome.entry.status === 'waitlisted';
    livePass.queueNumber = Number(outcome.entry.queue_number) || Number(recorded.queue_number) || 0;
    livePass.queueStatus = String(outcome.entry.queue_status || 'waiting');
    livePass.checkedInAt = outcome.entry.checked_in_at || null;
    livePass.checkedOutAt = outcome.entry.checked_out_at || null;
    livePass.partySize = Number(outcome.entry.party_size) || Number(recorded.party_size) || 1;
    livePass.wishlist = Array.isArray(recorded[WISHLIST_ANSWER_KEY])
      ? recorded[WISHLIST_ANSWER_KEY]
      : (Array.isArray(answers[WISHLIST_ANSWER_KEY]) ? answers[WISHLIST_ANSWER_KEY] : (livePass.wishlist || []));
    livePass.engravingOrder = Array.isArray(recorded[ENGRAVING_ANSWER_KEY])
      ? recorded[ENGRAVING_ANSWER_KEY]
      : (Array.isArray(answers[ENGRAVING_ANSWER_KEY]) ? answers[ENGRAVING_ANSWER_KEY] : (livePass.engravingOrder || []));
    livePass.pageId = String(submissionPageId.value || outcome.entry.page_id || '');
    livePass.status = 'ready';

    if (outcome.entry.ticket_code) {
      persistPassCodeLocally(outcome.entry.ticket_code);
    }
    void refreshPlaces();
    return;
  }

  livePass.error = outcome.message || pick('Couldn’t get a new queue number right now. Please try again.', 'Gagal ambil nomor antrean baru sekarang. Coba lagi ya.');
  livePass.status = 'ready';
}

function applySeo(page: ActivationPage) {
  const rawSeo = String(page.page_settings?.seoTitle || '').trim();
  const title = (rawSeo && rawSeo.toLowerCase() !== '707 activation page')
    ? rawSeo
    : (page.title || '707 Event');
  document.title = title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && page.page_settings?.seoDescription) {
    metaDesc.setAttribute('content', page.page_settings.seoDescription);
  }
}

onMounted(() => {
  void fetchWalletCapabilities();
  loadPage().then(startPlacesPolling);
  if (typeof window !== 'undefined') {
    handleViewportResize();
    window.addEventListener('resize', handleViewportResize);
    window.addEventListener('popstate', handlePopState);
  }
});

onUnmounted(() => {
  stopPlacesPolling();
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleViewportResize);
    window.removeEventListener('popstate', handlePopState);
  }
});

watch(
  () => [route.params.brandSlug, route.params.pageSlug, route.query.vip],
  () => {
    loadPage().then(startPlacesPolling);
  }
);

watch(
  () => route.query.code || route.query.access_id,
  (newCode) => {
    if (newCode && !isLoading.value && projectPages.value.length > 0) {
      void restorePassFromQuery();
    }
  }
);
</script>

<style scoped>
.public-drop-view {
  min-height: 100dvh;
  -webkit-text-size-adjust: 100%;
}

/* Tablets / desktops: fit the true-to-scale 393x852 iPhone 17 Lavender hardware frame cleanly inside 100dvh */
@media (min-width: 600px) {
  .public-drop-view {
    height: 100dvh;
    max-height: 100dvh;
    overflow: hidden;
    justify-content: center;
  }
  .public-drop-frame {
    width: 393px;
    max-width: 393px;
    height: 852px;
    min-height: 0;
    overflow: hidden;
    scrollbar-width: none;
    /* makes position:fixed children (bars, toasts) stay inside the 393x852 screen */
    transform: translateZ(0);
  }
}
@media (min-width: 600px) {
  .public-drop-frame::-webkit-scrollbar { display: none; }
}

.flow-page-transition-enter-active {
  transition: opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform;
}
.flow-page-transition-leave-active {
  transition: opacity 0.2s cubic-bezier(0.32, 0, 0.67, 0), transform 0.2s cubic-bezier(0.32, 0, 0.67, 0);
  will-change: opacity, transform;
}
.flow-page-transition-enter-from {
  opacity: 0;
  transform: translateY(14px);
}
.flow-page-transition-leave-to {
  opacity: 0;
  transform: scale(0.992);
}
</style>
