<template>
  <div 
    v-if="editorStore.isPreviewMode || editorStore.isTestFormModalOpen" 
    class="fixed inset-0 z-30 flex flex-col items-center justify-center p-4 md:p-6 overflow-hidden animate-apple-fade select-none transition-colors duration-200"
    :class="isDark ? 'bg-[#181818]' : 'bg-[#f2f2f2]'"
    @click.self="editorStore.closePreviewMode()"
  >
    <!-- Scaled Fit-to-Screen Hardware Mockup Wrapper -->
    <div 
      class="flex items-center justify-center shrink-0 origin-center transition-transform duration-150 ease-out animate-apple-pop"
      :style="{
        transform: `scale(${fitScale})`,
        transformOrigin: 'center center'
      }"
    >
      <!-- True-to-Scale iPhone 17 Lavender Hardware Mockup (Exact 393:852 Screen Aspect Ratio) -->
      <IPhone17LavenderFrame
        :scale="1"
        :dark="isDark"
        :screen-bg="isTicketPreview ? '#000000' : (isEmailPreview ? (isDark ? '#1C1C1E' : '#FFFFFF') : '#F2F2F2')"
      >
        <div class="relative w-full h-full flex flex-col items-center justify-between overflow-hidden">

        <!-- MODE A: EMAIL PREVIEW (Authentic Full-Bleed iOS 26 Mail App Screen) -->
        <div
          v-if="isEmailPreview && editorStore.currentPage"
          class="relative w-full h-full overflow-hidden flex flex-col"
        >
          <!-- Dynamic Island Overlay Positioned Over iOS Mail Status Bar -->
          <div class="pointer-events-none absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[28px] bg-black rounded-full flex items-center justify-between px-3 shadow-md z-50">
            <div class="size-2.5 rounded-full bg-[#0a0a14] border border-[#1e1e2d] relative flex items-center justify-center">
              <div class="size-1 rounded-full bg-[#1e293b]/60" />
            </div>
            <div class="size-2 rounded-full bg-[#080811]" />
          </div>

          <EmailArtboard
            :key="editorStore.currentPage.id"
            :page="editorStore.currentPage"
            :page-index="editorStore.activePageIndex"
            :is-selected="false"
            :is-mini-preview="true"
            class="w-full h-full"
          />
        </div>

        <!-- MODE B: TICKET (PDF) PREVIEW (Authentic iOS Black-Backdrop Quick Look PDF Viewer) -->
        <template v-else-if="isTicketPreview && editorStore.currentPage">
          <!-- iOS Dark Status Bar & Dynamic Island -->
          <div class="relative h-[46px] w-full bg-[#000000] z-40 flex items-center justify-between px-7 shrink-0 pointer-events-none select-none">
            <span class="font-sans font-semibold text-[13px] text-white tracking-tight">9:41</span>
            <div class="absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[28px] bg-[#0a0a0c] border border-white/[0.08] rounded-full flex items-center justify-between px-3">
              <div class="size-2.5 rounded-full bg-[#11111a] border border-[#242436]" />
              <div class="size-2 rounded-full bg-[#080811]" />
            </div>
            <div class="flex items-center gap-1.5 text-white">
              <div class="flex items-end gap-[1.5px] h-3">
                <div class="w-[2.5px] h-1 bg-white rounded-[0.5px]" />
                <div class="w-[2.5px] h-1.5 bg-white rounded-[0.5px]" />
                <div class="w-[2.5px] h-2 bg-white rounded-[0.5px]" />
                <div class="w-[2.5px] h-2.5 bg-white rounded-[0.5px]" />
              </div>
              <Wifi class="w-3.5 h-3.5 text-white" />
              <div class="w-[20px] h-[10px] rounded-[3px] border border-white/80 p-[1px] flex items-center relative ml-0.5">
                <div class="h-full w-full bg-white rounded-[1.5px]" />
                <div class="absolute -right-[3px] top-1/2 -translate-y-1/2 w-[2px] h-[4px] bg-white/80 rounded-r-[1px]" />
              </div>
            </div>
          </div>

          <!-- iOS Quick Look Top Navigation Bar -->
          <div class="w-full h-[42px] px-[18px] bg-[#000000]/90 border-b border-white/[0.09] flex items-center justify-between shrink-0 z-30">
            <button
              type="button"
              @click="switchPreviewToFunnel"
              class="font-sans text-[13px] font-medium text-[#4FA3EB] hover:text-white transition-colors cursor-pointer"
            >
              {{ pick('Done', 'Selesai') }}
            </button>
            <div class="flex flex-col items-center min-w-0 px-2">
              <span class="font-sans text-[12px] font-medium text-white truncate max-w-[200px]">
                {{ ticketPdfFileName }}
              </span>
              <span class="font-sans text-[9.5px] text-white/45">{{ pick('PDF Document · Page 1 of 1', 'Dokumen PDF · Halaman 1 dari 1') }}</span>
            </div>
            <button
              type="button"
              @click="downloadSampleTicketFromPreview"
              class="size-[28px] rounded-full flex items-center justify-center text-[#4FA3EB] hover:bg-white/10 transition-colors cursor-pointer"
              :title="pick('Download Sample PDF', 'Unduh Contoh PDF')"
            >
              <Share class="w-[15px] h-[15px] stroke-[2]" />
            </button>
          </div>

          <!-- Pure Black iOS Viewer Canvas Holding Crisp Boarding-Pass Ticket Sheet (Preserves Rounded Shape & Side Cutouts) -->
          <div class="flex-1 w-full min-h-0 overflow-y-auto no-scrollbar bg-[#000000] px-[26px] py-[26px] flex flex-col items-center justify-start">
            <TicketArtboard
              :key="editorStore.currentPage.id"
              :page="editorStore.currentPage"
              :page-index="editorStore.activePageIndex"
              :is-selected="false"
              :is-phone-preview="true"
            />
          </div>

          <!-- iOS Quick Look Bottom Action Bar + White Home Indicator -->
          <div class="w-full bg-[#0a0a0c] border-t border-white/[0.09] pt-[10px] pb-[8px] px-[26px] flex flex-col gap-[10px] shrink-0 z-30">
            <div class="flex items-center justify-between text-white/75">
              <button
                type="button"
                @click="downloadSampleTicketFromPreview"
                class="inline-flex items-center gap-1.5 text-[11.5px] font-sans font-medium text-[#4FA3EB] hover:text-white transition-colors cursor-pointer"
              >
                <Download class="w-[14px] h-[14px]" />
                <span>{{ pick('Save PDF', 'Simpan PDF') }}</span>
              </button>
              <span class="font-sans text-[10.5px] text-white/45 tabular-nums">90 × 160 mm</span>
            </div>
            <div class="w-[134px] h-[4.5px] bg-white/75 rounded-full mx-auto" />
          </div>
        </template>

        <!-- MODE C: STANDARD FUNNEL PAGE PREVIEW (Interactive Mobile Safari Experience) -->
        <template v-else>
          <!-- iOS Status Bar & Dynamic Island Header (Opaque #F2F2F2 matching global canvas) -->
          <div
            class="relative h-[46px] w-full z-40 flex items-center justify-between px-7 shrink-0 pointer-events-none select-none bg-[#f2f2f2]"
          >
            <span class="font-sans font-semibold text-[13px] text-black tracking-tight">9:41</span>

            <div class="absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[28px] bg-black rounded-full flex items-center justify-between px-3 shadow-md">
              <div class="size-2.5 rounded-full bg-[#0a0a14] border border-[#1e1e2d] relative flex items-center justify-center">
                <div class="size-1 rounded-full bg-[#1e293b]/60" />
              </div>
              <div class="size-2 rounded-full bg-[#080811]" />
            </div>

            <div class="flex items-center gap-1.5 text-black">
              <div class="flex items-end gap-[1.5px] h-3">
                <div class="w-[2.5px] h-1 bg-black rounded-[0.5px]" />
                <div class="w-[2.5px] h-1.5 bg-black rounded-[0.5px]" />
                <div class="w-[2.5px] h-2 bg-black rounded-[0.5px]" />
                <div class="w-[2.5px] h-2.5 bg-black rounded-[0.5px]" />
              </div>
              <Wifi class="w-3.5 h-3.5 text-black" />
              <div class="w-[20px] h-[10px] rounded-[3px] border border-black p-[1px] flex items-center relative ml-0.5">
                <div class="h-full w-full bg-black rounded-[1.5px]" />
                <div class="absolute -right-[3px] top-1/2 -translate-y-1/2 w-[2px] h-[4px] bg-black rounded-r-[1px]" />
              </div>
            </div>
          </div>

          <!-- Live Mobile Screen Viewport (Interactive & Realistic) -->
          <div
            class="flex-1 w-full h-full min-h-0 flex flex-col overflow-hidden relative bg-[#f2f2f2]"
          >
            <Transition name="flow-page-transition" mode="out-in">
              <MobileArtboard 
                :key="editorStore.currentPage?.id || editorStore.activePageIndex"
                :page="editorStore.currentPage" 
                :page-index="editorStore.activePageIndex"
                :is-selected="false"
                :is-preview-modal="true"
                :is-live-page="false"
                :intercept-preview-submit="true"
                class="w-full h-full min-h-0 flex-1"
                @preview-submit="handlePreviewSubmitTransition"
              />
            </Transition>

            <!-- Studio Preview Registration Submission Orb Transition -->
            <VerificationOrbOverlay
              v-if="previewOrbState !== 'idle'"
              class="!z-[55]"
              :status="previewOrbState"
              :checking-label="previewOrbCheckingLabel"
              :verified-title="previewOrbVerifiedTitle"
              :verified-subtitle="previewOrbVerifiedSubtitle"
            />
          </div>

          <!-- iOS Home Bar Indicator (Bottom — Opaque #F2F2F2 matching global canvas) -->
          <div
            class="relative h-[22px] w-full z-40 flex items-center justify-center pointer-events-none shrink-0 select-none bg-[#f2f2f2]"
          >
            <div class="w-[134px] h-[4.5px] bg-black/60 rounded-full" />
          </div>
        </template>
        </div>
      </IPhone17LavenderFrame>
    </div>

    <!-- Floating Preview Surface Switcher Pill (Jump seamlessly between Funnel Flow, Ticket PDF, and Email) -->
    <div
      v-if="hasTicketPage || hasEmailPage"
      @click.stop
      class="fixed bottom-[18px] left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-1 p-[4px] rounded-full border backdrop-blur-2xl"
      :class="isDark
        ? 'bg-[#1c1c1e]/90 border-white/[0.14] shadow-[0_12px_36px_rgba(0,0,0,0.55)]'
        : 'bg-white/[0.92] border-black/[0.09] shadow-[0_10px_30px_rgba(0,0,0,0.10)]'"
    >
      <button
        type="button"
        @click="switchPreviewToFunnel"
        class="h-[30px] px-3.5 rounded-full text-[11.5px] font-sans font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer"
        :class="!isTicketPreview && !isEmailPreview
          ? (isDark ? 'bg-white text-[#111111] shadow-sm' : 'bg-[#111111] text-white shadow-sm')
          : (isDark ? 'text-white/65 hover:text-white' : 'text-neutral-600 hover:text-black')"
      >
        <Smartphone class="w-3.5 h-3.5" />
        <span>{{ pick('Web Flow', 'Alur Web') }}</span>
      </button>

      <button
        v-if="hasTicketPage"
        type="button"
        @click="switchPreviewToTicket"
        class="h-[30px] px-3.5 rounded-full text-[11.5px] font-sans font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer"
        :class="isTicketPreview
          ? (isDark ? 'bg-white text-[#111111] shadow-sm' : 'bg-[#111111] text-white shadow-sm')
          : (isDark ? 'text-white/65 hover:text-white' : 'text-neutral-600 hover:text-black')"
      >
        <Ticket class="w-3.5 h-3.5" />
        <span>{{ pick('Ticket PDF', 'Tiket PDF') }}</span>
      </button>

      <button
        v-if="hasEmailPage"
        type="button"
        @click="switchPreviewToEmail"
        class="h-[30px] px-3.5 rounded-full text-[11.5px] font-sans font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer"
        :class="isEmailPreview
          ? (isDark ? 'bg-white text-[#111111] shadow-sm' : 'bg-[#111111] text-white shadow-sm')
          : (isDark ? 'text-white/65 hover:text-white' : 'text-neutral-600 hover:text-black')"
      >
        <Mail class="w-3.5 h-3.5" />
        <span>{{ pick('Email', 'Email') }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useEditorStore } from '../../../stores/editorStore.ts';
import { useThemeStore } from '../../../stores/themeStore.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Wifi, Smartphone, Ticket, Mail, Share, Download } from 'lucide-vue-next';
import MobileArtboard from '../MobileArtboard.vue';
import VerificationOrbOverlay from '../widgets/VerificationOrbOverlay.vue';
import EmailArtboard from '../EmailArtboard.vue';
import TicketArtboard from '../TicketArtboard.vue';
import IPhone17LavenderFrame from '../../common/IPhone17LavenderFrame.vue';
import { resolveTicketDesign } from '../ticket/ticketDesign.ts';
import { renderTicketPdf } from '../ticket/ticketPdf.ts';

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick } = useI18n();

const previewOrbState = ref<'idle' | 'checking' | 'verified' | 'exiting' | 'error'>('idle');
const previewOrbCheckingLabel = ref('');
const previewOrbVerifiedTitle = ref('');
const previewOrbVerifiedSubtitle = ref('');
let previewOrbRunId = 0;

function sleepPreview(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handlePreviewSubmitTransition(payload: { nextIdx: number; isQueue: boolean; isPass: boolean }) {
  if (previewOrbState.value !== 'idle') return;
  const runId = ++previewOrbRunId;

  previewOrbCheckingLabel.value = payload.isQueue
    ? pick('Securing your queue number…', 'Mengambil nomor antrean kamu…')
    : payload.isPass
      ? pick('Preparing your e-pass…', 'Menyiapkan e-pass kamu…')
      : pick('Confirming your registration…', 'Mengonfirmasi pendaftaran kamu…');
  previewOrbVerifiedTitle.value = payload.isQueue
    ? pick("You're in Queue", 'Masuk Antrean')
    : pick('Registration Confirmed', 'Pendaftaran Berhasil');
  previewOrbVerifiedSubtitle.value = payload.isQueue
    ? pick('Opening your live queue…', 'Membuka antrean live kamu…')
    : payload.isPass
      ? pick('Opening your pass…', 'Membuka tiket kamu…')
      : pick('Taking you to the next step…', 'Mengalihkan ke halaman berikutnya…');

  previewOrbState.value = 'checking';
  await sleepPreview(1550);
  if (runId !== previewOrbRunId) return;

  previewOrbState.value = 'verified';
  await sleepPreview(1250);
  if (runId !== previewOrbRunId) return;

  editorStore.selectPage(payload.nextIdx);
  previewOrbState.value = 'exiting';
  await sleepPreview(320);
  if (runId === previewOrbRunId) {
    previewOrbState.value = 'idle';
  }
}
const isDark = computed(() => themeStore.isDark);

const isEmailPreview = computed(() => editorStore.currentPage?.kind === 'email');
const isTicketPreview = computed(() => editorStore.currentPage?.kind === 'ticket');
const hasTicketPage = computed(() => editorStore.ticketPageIndex >= 0);
const hasEmailPage = computed(() => editorStore.emailPageIndex >= 0);

const ticketPdfFileName = computed(() => {
  const slug = (editorStore.projectTitle || '707-ticket')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || '707-ticket';
  return `${slug}-pass.pdf`;
});

function switchPreviewToFunnel() {
  const firstFunnelIdx = editorStore.pages.findIndex(p => p.kind !== 'ticket' && p.kind !== 'email');
  editorStore.activePageIndex = firstFunnelIdx >= 0 ? firstFunnelIdx : 0;
}

function switchPreviewToTicket() {
  if (editorStore.ticketPageIndex >= 0) {
    editorStore.activePageIndex = editorStore.ticketPageIndex;
  }
}

function switchPreviewToEmail() {
  if (editorStore.emailPageIndex >= 0) {
    editorStore.activePageIndex = editorStore.emailPageIndex;
  }
}

async function downloadSampleTicketFromPreview() {
  try {
    const { page, context } = resolveTicketDesign(
      editorStore.pages,
      editorStore.projectTitle || '707 Activation',
      editorStore.currentPage?.brand_slug || ''
    );
    await renderTicketPdf({
      page,
      context,
      fileName: ticketPdfFileName.value,
      isSample: true
    });
  } catch (err) {
    console.error('[TestFormModal] Sample PDF download failed:', err);
  }
}

const windowHeight = ref<number>(typeof window !== 'undefined' ? window.innerHeight : 900);
const windowWidth = ref<number>(typeof window !== 'undefined' ? window.innerWidth : 1440);

// Hardware mockup dimensions (393x852 screen + 18px black OLED bezel + 8px lavender aluminum frame)
const MOCKUP_WIDTH = 419;
const MOCKUP_HEIGHT = 878;

// Real fit-to-screen scale: centered vertically across full viewport with room for floating preview switcher
const fitScale = computed(() => {
  const bottomReserve = (hasTicketPage.value || hasEmailPage.value) ? 104 : 48;
  const availableH = Math.max(300, windowHeight.value - bottomReserve);
  const availableW = Math.max(300, windowWidth.value - 48);
  const scaleH = availableH / MOCKUP_HEIGHT;
  const scaleW = availableW / MOCKUP_WIDTH;
  return Math.min(1, Math.min(scaleH, scaleW));
});

function handleResize() {
  windowHeight.value = window.innerHeight;
  windowWidth.value = window.innerWidth;
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && (editorStore.isPreviewMode || editorStore.isTestFormModalOpen)) {
    editorStore.closePreviewMode();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  previewOrbRunId++;
  previewOrbState.value = 'idle';
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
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
