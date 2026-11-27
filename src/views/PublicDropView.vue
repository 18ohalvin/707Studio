<template>
  <div class="public-drop-view min-h-[100dvh] w-full bg-[#f5f5f5] min-[600px]:bg-[#0a0a0c] text-black flex flex-col items-center justify-start relative select-text overflow-x-hidden">
    <!-- Background subtle ambient lighting for desktop viewers -->
    <div class="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800 via-[#0a0a0c] to-[#0a0a0c] hidden min-[600px]:block" />

    <!-- Loading State -->
    <div v-if="isLoading" class="flex-1 w-full min-[600px]:max-w-[393px] min-h-[100dvh] bg-[#f5f5f5] flex flex-col items-center justify-center p-6 text-center shadow-2xl relative z-10">
      <div class="size-16 rounded-2xl bg-neutral-900 text-white flex items-center justify-center shadow-xl animate-pulse mb-5">
        <span class="font-black text-xl tracking-tight">707</span>
      </div>
      <p class="font-mono text-xs text-neutral-400 tracking-wider uppercase animate-pulse">
        Loading activation drop...
      </p>
    </div>

    <!-- Error / Not Found State -->
    <div v-else-if="errorMessage || !currentPageData" class="flex-1 w-full min-[600px]:max-w-[393px] min-h-[100dvh] bg-[#f5f5f5] flex flex-col items-center justify-center p-8 text-center shadow-2xl relative z-10">
      <div class="size-16 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-5 text-neutral-400">
        <AlertCircle class="w-8 h-8" />
      </div>
      <h1 class="text-xl font-bold tracking-tight text-neutral-900 mb-2">
        Activation Drop Unavailable
      </h1>
      <p class="text-sm text-neutral-500 max-w-xs mb-8 leading-relaxed">
        {{ errorMessage || 'This activation campaign drop could not be found or has not been published to the public yet.' }}
      </p>
      <router-link 
        to="/" 
        class="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-black text-white text-xs font-mono uppercase tracking-wider hover:bg-neutral-800 transition-colors shadow-sm"
      >
        Return to Home
      </router-link>
    </div>

    <!-- Live Published Activation Page Canvas -->
    <div 
      v-else 
      class="w-full flex-1 flex flex-col items-center justify-start relative z-10"
    >
      <!-- Mobile-only experience: full-bleed on phones; on larger screens the same 393x852 phone frame as the editor's mobile preview -->
      <main 
        class="public-drop-frame w-full min-h-[100dvh] h-[100dvh] bg-[#f5f5f5] flex flex-col relative flex-1 overflow-hidden"
        style="-webkit-overflow-scrolling: touch;"
        @touchstart="handleTouchStart"
        @touchend="handleTouchEnd"
      >
        <div
          v-if="isUnpublishedPreview"
          class="sticky top-0 z-40 w-full px-4 py-2 bg-amber-50 border-b border-amber-200 text-amber-900 font-707 text-[11.5px] leading-[16px] text-center"
          role="status"
        >
          Preview — this campaign is not published yet. Only you and the superadmin can open this link.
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
            Retry
          </button>
          <button
            v-else
            type="button"
            class="shrink-0 px-2.5 py-1 rounded bg-red-900/10 text-red-900 text-[11px] font-medium hover:bg-red-900/20"
            @click="livePass.status = 'idle'; livePass.error = ''; lastSubmissionErrorCode = ''"
          >
            Dismiss
          </button>
        </div>
        <div
          v-if="livePass.status === 'pending' && !pageHasPass(currentPageData)"
          class="sticky top-0 z-40 w-full px-4 py-2.5 bg-neutral-900 text-white font-707 text-[11.5px] leading-[16px] text-center"
          role="status"
        >
          Sending your answers…
        </div>
        <MobileArtboard 
          :key="currentPageData.id || activePageIndex"
          :page="currentPageData"
          :page-index="activePageIndex"
          :is-selected="false"
          :is-preview-modal="true"
          :is-live-page="true"
          class="w-full h-full min-h-0 flex flex-col flex-1"
          @next-page="handleNextPage"
          @prev-page="handlePrevPage"
        />
      </main>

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
import { LIVE_PASS_KEY, SESSIONS_ANSWER_KEY, type LivePassState } from '../components/editor/livePass.ts';
import { resolveTicketDesign } from '../components/editor/ticket/ticketDesign.ts';
import { TICKET_SOURCE_KEY, type TicketSource } from '../components/editor/ticket/ticketFields.ts';
import { stripTextAnswers } from '../components/editor/guestAnswers.ts';
import { getToken } from '../services/apiClient.ts';
import {
  postEntry,
  createEntryKeyring,
  hasRealFormAnswers,
  pageHasPassWidget,
  shouldSubmitAfterNavigation,
} from '../services/submitEntry.ts';
import { PLACES_KEY, PLACES_POLL_MS, collectPicks, fetchPlaces, wantsWaitlist, type PlacesMap } from '../services/places.ts';
import type { ActivationPage, BackNavigationMode } from '../types/editor.ts';
import { useEditorStore } from '../stores/editorStore.ts';

const route = useRoute();
const editorStore = useEditorStore();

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
  entryKeyring.reset();

  const brandSlug = String(route.params.brandSlug || '');
  const pageSlug = String(route.params.pageSlug || '');
  campaignBrandSlug.value = brandSlug;

  if (!brandSlug || !pageSlug) {
    errorMessage.value = 'Invalid activation link format.';
    isLoading.value = false;
    return;
  }

  // 1. The server: live version for visitors, working copy only for the owner / superadmin of an unpublished campaign
  try {
    // The token lets an owner or superadmin open a campaign before it is
    // published; visitors without one only ever see live campaigns.
    const res = await fetch(`/api/pages/${encodeURIComponent(brandSlug)}/${encodeURIComponent(pageSlug)}`, { headers: staffAuthHeaders() });
    if (res.ok) {
      const json = await res.json();
      if (json && json.success && json.data) {
        const item = json.data;
        submissionPageId.value = item.id || '';
        campaignStatus.value = item.status || 'published';
        campaignBrandSlug.value = item.brand_slug || brandSlug;

        const finalizePageLoad = async (initialIdx: number) => {
          activePageIndex.value = initialIdx >= 0 ? initialIdx : 0;
          await restorePassFromQuery();
          applySeo(projectPages.value[activePageIndex.value] || projectPages.value[0]);
          isLoading.value = false;
        };

        if (Array.isArray(item.pages) && item.pages.length > 0) {
          setCampaignPages(item.pages, item.title);
          const matchIdx = projectPages.value.findIndex((p: any) => normalize(p.slug) === normalize(pageSlug));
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
    setCampaignPages(JSON.parse(JSON.stringify(editorStore.pages)), editorStore.projectTitle);
    await finalizeLocalLoad(editorStore.activePageIndex || 0);
    return;
  }

  errorMessage.value = 'Activation page not found or not published.';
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
  if (livePass.status === 'pending' && !pageHasPass(currentPageData.value)) return;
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

    if (mustRecord && !pageHasPass(targetPage)) {
      // No pass to show "Issuing…" on: the next page is a "Thank you" screen.
      // Record the entry BEFORE showing it, so a guest who closes the tab or
      // taps an outbound link right away is never told "received" for an
      // entry the server never got. On failure they stay on the form with Retry.
      advanceAfterRecordIdx = nextIdx;
      if (await sendSubmission()) goToPage(nextIdx);
      return;
    }

    goToPage(nextIdx);
    if (mustRecord) sendSubmission();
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
  const ok = await sendSubmission();
  if (ok && advanceAfterRecordIdx !== null) goToPage(advanceAfterRecordIdx);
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
  projectPages.value = pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email');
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

/** The pass type (VIP / Public) the campaign's Ticket Summary issues. */
function campaignGuestType(): string {
  for (const page of projectPages.value) {
    const pass = page.widget_tree?.find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass');
    if (pass) return String(pass.props?.guestType || 'Public');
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
  editorStore.showToast('Restarted from the beginning.', 2600);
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

// Live places per option, re-read while the guest is on the page.
const places = ref<PlacesMap>({});
provide(PLACES_KEY, places);
let placesTimer: ReturnType<typeof setInterval> | null = null;
/** The guest was told an option is full and tapped "Try again": that is their yes to the waitlist. */
let joinWaitlist = false;

async function refreshPlaces() {
  if (!submissionPageId.value || document.hidden) return;
  const next = await fetchPlaces(submissionPageId.value);
  if (next) places.value = next;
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

async function restorePassFromQuery() {
  const code = String(route.query.code || route.query.access_id || '').trim();
  if (!code) return;
  try {
    const res = await fetch(`/api/submissions/pass/${encodeURIComponent(code)}`);
    if (res.ok) {
      const json = await res.json();
      if (json && json.success && json.data) {
        const item = json.data;
        const recorded = item.form_data || {};
        livePass.code = item.ticket_code || code;
        livePass.guestName = recorded.fullName === 'Guest Participant' ? '' : String(recorded.fullName || recorded.name || '');
        livePass.email = recorded.email === 'guest@activation.internal' ? '' : String(recorded.email || '');
        livePass.guestType = String(recorded['Guest Type'] || campaignGuestType() || '');
        const sessions = recorded[SESSIONS_ANSWER_KEY];
        livePass.sessions = Array.isArray(sessions) ? sessions.filter((x: any) => x && typeof x === 'object' && x.label) : [];
        livePass.waitlisted = item.status === 'waitlisted';
        livePass.queueNumber = Number(item.queue_number) || Number(recorded.queue_number) || 0;
        livePass.partySize = Number(item.party_size) || Number(recorded.party_size) || 1;
        livePass.pageId = String(submissionPageId.value || item.page_id || '');
        livePass.status = 'ready';

        Object.assign(collectedFormData.value, recorded);

        const passPageIdx = projectPages.value.findIndex(pageHasPass);
        if (passPageIdx >= 0) {
          activePageIndex.value = passPageIdx;
        }
      }
    }
  } catch (err) {
    console.warn('[PublicDropView] Error restoring pass from query code:', err);
  }
}

const livePass = reactive<LivePassState>({
  status: 'idle',
  waitlisted: false,
  code: '',
  guestName: '',
  email: '',
  guestType: '',
  sessions: [],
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

async function sendSubmission(): Promise<boolean> {
  if (livePass.status === 'pending') return false;

  const answers: Record<string, any> = {
    ...collectedFormData.value,
    // The server needs a name and email; a funnel that never asked for
    // them still issues a pass, under placeholders the hub hides.
    fullName: collectedFormData.value.fullName || collectedFormData.value.name || 'Guest Participant',
    email: collectedFormData.value.email || 'guest@activation.internal',
    ...(campaignGuestType() ? { 'Guest Type': campaignGuestType() } : {})
  };

  // If campaign has a single-day or daily-rolling event date and no form picks were made, auto-populate the session
  const eventConfig = projectPages.value[0]?.page_settings?.eventConfig;
  const now = new Date();
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const todayFormatted = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

  let resolvedEventDate = '';
  if (eventConfig?.eventType === 'daily_rolling') {
    resolvedEventDate = todayFormatted;
  } else {
    resolvedEventDate = projectPages.value.flatMap(p => p.widget_tree).find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass')?.props?.eventDate
      || eventConfig?.eventDate || '';
  }

  if (resolvedEventDate) {
    answers.event_date = resolvedEventDate;
    answers.event_iso_date = now.toISOString().slice(0, 10);
    if (!answers[SESSIONS_ANSWER_KEY] || (Array.isArray(answers[SESSIONS_ANSWER_KEY]) && answers[SESSIONS_ANSWER_KEY].length === 0)) {
      answers[SESSIONS_ANSWER_KEY] = [
        { id: 'single_day', label: 'Single Day Admission', sublabel: resolvedEventDate, description: 'All-day access to venue and exhibition' }
      ];
    }
  }

  // A funnel can reach "submit" twice for the same answers (entering the pass page, then final CTA) — record once unless answers changed.
  const answersFingerprint = JSON.stringify(answers);
  if (livePass.status === 'ready' && answersFingerprint === lastSubmittedFingerprint) return true;

  livePass.status = 'pending';
  livePass.error = '';
  lastSubmissionErrorCode.value = '';

  // Transient failures (signal drop, server briefly without its database) are retried
  // here, with the pass still showing "Issuing…", before the guest sees an error.
  const picks = collectPicks(projectPages.value);
  const outcome = await postEntry(
    {
      page_id: submissionPageId.value,
      submission_type: 'raffle',
      form_data: { ...answers, submittedAt: new Date().toISOString() },
      slot_picks: picks,
      waitlist: joinWaitlist || wantsWaitlist(picks, places.value)
    },
    entryKeyring.keyFor(answers),
    { headers: staffAuthHeaders() }
  );

  if (outcome.ok) {
    const recorded = outcome.entry.form_data || {};
    livePass.code = outcome.entry.ticket_code;
    livePass.guestName = recorded.fullName === 'Guest Participant' ? '' : String(recorded.fullName || '');
    livePass.email = recorded.email === 'guest@activation.internal' ? '' : String(recorded.email || '');
    livePass.guestType = String(recorded['Guest Type'] || campaignGuestType() || '');
    const sessions = recorded[SESSIONS_ANSWER_KEY] || answers[SESSIONS_ANSWER_KEY];
    livePass.sessions = Array.isArray(sessions) ? sessions.filter((x: any) => x && typeof x === 'object' && x.label) : [];
    livePass.waitlisted = outcome.entry.status === 'waitlisted';
    livePass.queueNumber = Number(outcome.entry.queue_number) || Number(recorded.queue_number) || 0;
    livePass.partySize = Number(outcome.entry.party_size) || Number(recorded.party_size) || 1;
    livePass.pageId = String(submissionPageId.value || outcome.entry.page_id || '');
    lastSubmittedFingerprint = answersFingerprint;
    livePass.status = 'ready';
    joinWaitlist = false;
    void refreshPlaces();
    void sendTicketCopy(String(outcome.entry.id || ''), entryKeyring.keyFor(answers));
    return true;
  }
  if (outcome.code === 'slots_full' || outcome.code === 'option_closed') {
    if (outcome.availability) places.value = outcome.availability;
    const names = (outcome.full || []).map(f => f.label).filter(Boolean).join(', ') || 'One of your choices';
    const canWait = outcome.code === 'slots_full' && (outcome.full || []).length > 0 && (outcome.full || []).every(f => f.waitlist);
    joinWaitlist = canWait;
    livePass.error = canWait
      ? `${names} is now fully reserved. Tap “Try again” to join the waitlist, or go back and choose another.`
      : `${names} is no longer available. Go back and choose another.`;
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
      submission_type: 'raffle',
      form_data: { ...answers, submittedAt: new Date().toISOString() },
      slot_picks: collectPicks(projectPages.value),
      waitlist: false,
      requeue: true,
      ticket_code: livePass.code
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
    livePass.partySize = Number(outcome.entry.party_size) || Number(recorded.party_size) || 1;
    livePass.pageId = String(submissionPageId.value || outcome.entry.page_id || '');
    livePass.status = 'ready';

    if (typeof window !== 'undefined' && window.history && outcome.entry.ticket_code) {
      const url = new URL(window.location.href);
      url.searchParams.set('code', outcome.entry.ticket_code);
      window.history.replaceState({}, '', url.toString());
    }
    void refreshPlaces();
    return;
  }

  livePass.error = outcome.message || 'Unable to regenerate queue number. Please try again.';
  livePass.status = 'ready';
}

function applySeo(page: ActivationPage) {
  const title = page.page_settings?.seoTitle || page.title || '707 Activation Drop';
  document.title = `${title} | 707 Activation`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', page.page_settings?.seoDescription || page.description || 'Enter the official 707 activation drop.');
  }
}

onMounted(() => {
  loadPage().then(startPlacesPolling);
  if (typeof window !== 'undefined') {
    window.addEventListener('popstate', handlePopState);
  }
});

onUnmounted(() => {
  stopPlacesPolling();
  if (typeof window !== 'undefined') {
    window.removeEventListener('popstate', handlePopState);
  }
});

watch(
  () => [route.params.brandSlug, route.params.pageSlug],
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

/* Tablets / desktops: pin the page to the mobile preview size instead of stretching it */
@media (min-width: 600px) {
  .public-drop-frame {
    width: 393px;
    max-width: 393px;
    min-height: 0;
    height: min(852px, calc(100dvh - 48px));
    margin: 24px 0;
    border-radius: 40px;
    overflow: hidden;
    scrollbar-width: none;
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.4);
    /* makes position:fixed children (bars, toasts) stay inside the frame */
    transform: translateZ(0);
  }
}
@media (min-width: 600px) {
  .public-drop-frame::-webkit-scrollbar { display: none; }
}
</style>
