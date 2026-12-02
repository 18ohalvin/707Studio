<template>
  <div
    ref="landingRootRef"
    class="landing-root h-screen w-screen overflow-hidden flex flex-col justify-between font-sans relative select-none transition-colors duration-300"
    :class="isDark ? 'is-dark text-[#f3f4f6]' : 'is-light text-[#111111]'"
    @mousemove="handleAmbientPointerMove"
  >
    <!-- 0A. Studio 2.0 Launch Cinematic Intro ("Let's get you inside." -> Direct to Landing + 2.0 Modal) -->
    <StudioIntroSplash
      v-if="showLaunchIntro"
      :lang="lang"
      @done="handleLaunchIntroDone"
    />

    <!-- 0. 707 AI APP Living Ambient Mist + Obsidian Scrim + Anti-Banding Film Grain -->
    <div ref="ambientRef" class="landing-glass-ambient" aria-hidden="true">
      <div class="ambient-blob-veil" />
      <div class="ambient-track ambient-track-cross">
        <div class="ambient-blob ambient-blob-c" />
      </div>
      <div class="ambient-track ambient-track-secondary">
        <div class="ambient-blob ambient-blob-b" />
      </div>
      <div class="ambient-track ambient-track-primary">
        <div class="ambient-blob ambient-blob-a" />
      </div>
    </div>
    <div class="landing-ambient-scrim" aria-hidden="true" />
    <div class="landing-grain" aria-hidden="true" />

    <!-- 1. Main Header strictly adapted from 707 Studio v2.5 -->
    <header
      class="absolute top-0 left-0 right-0 w-full h-[48px] px-[24px] py-[8px] flex items-center justify-between z-40 bg-transparent shrink-0"
      data-node-id="198:6791"
      data-name="Header"
    >
      <!-- Left: 707 Logo & Sub-Brand Studio Identifier -->
      <div class="flex items-center gap-[10px] h-[20px]" data-node-id="198:6792" data-name="Logo">
        <router-link
          to="/"
          class="h-[18px] relative shrink-0 flex items-center cursor-pointer hover:opacity-85 transition-opacity"
          title="707 Design Studio"
          data-node-id="198:6793"
          data-name="Logo 707"
        >
          <img
            :src="FIGMA_ASSETS.logoDesignStudio"
            alt="707 Design Studio"
            class="h-[18px] w-auto object-contain pointer-events-none transition-[filter] duration-200"
            :class="isDark ? 'brightness-0 invert' : ''"
            @error="handleLogoError"
          />
          <span
            v-if="logoFailed"
            class="font-medium text-xs tracking-tight leading-none"
            :class="isDark ? 'text-white' : 'text-black'"
          >707 DESIGN STUDIO</span>
        </router-link>
        <span
          v-if="authStore.isSuperAdmin"
          class="inline-flex items-center px-[6px] py-[2px] rounded-[5px] text-[10px] font-mono font-medium leading-none whitespace-nowrap select-none"
          :class="isDark ? 'bg-[#242428] text-[#b3b3b3]' : 'bg-[#ebebeb] text-[#666666]'"
        >
          Dev
        </span>
        <button
          v-else
          type="button"
          @click="showWhatsNewModal = true"
          class="inline-flex items-center px-[6px] py-[2px] rounded-[5px] border-0 text-[10px] font-sans font-medium leading-none whitespace-nowrap cursor-pointer transition-colors apple-press"
          :class="isDark ? 'bg-[#242424] hover:bg-[#303030] text-[#b3b3b3]' : 'bg-[#ebebeb] hover:bg-[#e0e0e0] text-[#666666]'"
          :title="pick('What\'s new in Design Studio 2.0', 'Yang baru di Design Studio 2.0')"
        >
          2.0
        </button>
      </div>

      <!-- Right: Bell Notification & Profile Icon Container (707 Studio Minimal Header) -->
      <div class="flex items-center gap-[24px]" data-node-id="198:6798" data-name="Icons Container">
        <!-- 1. Bell Notification Icon -->
        <NotificationsMenu v-if="authStore.isAuthenticated" :dark="isDark" />

        <!-- 2. Minimal Profile / User Icon (18px, matching logo height — opens Guest or Member Popover) -->
        <div class="relative flex items-center">
          <button
            type="button"
            @click="showUserProfileModal = !showUserProfileModal"
            class="relative size-[24px] flex items-center justify-center apple-press cursor-pointer hover:opacity-80 transition-opacity border-0 border-none outline-none bg-transparent shadow-none p-0 shrink-0 group"
            :class="isDark ? 'text-white' : 'text-black'"
            :title="authStore.isAuthenticated ? pick('Your Profile', 'Profil Kamu') : pick('Account & Settings', 'Akun & Pengaturan')"
            :aria-expanded="showUserProfileModal"
          >
            <!-- Monogram badge when authenticated, 18px User icon when guest -->
            <div
              v-if="authStore.isAuthenticated"
              class="relative size-[22px] rounded-full flex items-center justify-center font-sans text-[10px] font-medium tracking-[-0.02em] shadow-[0_1px_2px_rgba(0,0,0,0.08)] select-none transition-transform duration-200 group-hover:scale-105"
              :class="isDark ? 'bg-white text-black' : 'bg-black text-white'"
            >
              <img
                v-if="authStore.currentUser?.avatarUrl"
                :src="authStore.currentUser.avatarUrl"
                alt=""
                class="w-full h-full rounded-full object-cover"
              />
              <template v-else>{{ userInitials }}</template>
              <span
                class="absolute -bottom-[2px] -right-[2px] size-[6px] rounded-full bg-moss-500 border"
                :class="isDark ? 'border-[#000000]' : 'border-white'"
              />
            </div>
            <User
              v-else
              class="w-[18px] h-[18px] stroke-[1.35] transition-transform duration-200 group-hover:scale-105"
              :class="isDark ? 'text-white' : 'text-black'"
            />
          </button>

          <!-- User Profile Pop Up Modal anchored directly to profile button (supports Guest & Auth modes) -->
          <UserProfileModal
            :is-open="showUserProfileModal"
            :dark="isDark"
            @close="showUserProfileModal = false"
            @open-analytics="handleAnalytics"
            @open-settings="handleOpenSettings"
            @open-projects="handleViewAllProjects"
            @open-whats-new="handleOpenWhatsNew"
            @open-contact="showContactModal = true"
            @sign-out="handleSignOut"
          />
        </div>
      </div>
    </header>

    <!-- 2. Centered Gallery Main Stage: Dynamic Greeting + 4-Card 3D Perspective Studio Carousel -->
    <main
      class="relative z-10 flex-1 w-full h-full overflow-hidden flex flex-col items-center justify-center select-none"
      data-node-id="212:7066"
      data-name="Main Content Container"
    >
      <div class="flex flex-col items-center justify-center w-full gap-[20px] md:gap-[26px] mt-[18px]">
        <!-- Dynamic Adaptive Editorial Greeting -->
        <section class="flex flex-col items-center gap-[6px] w-full shrink-0 px-6" data-node-id="212:7033" data-name="Intro Container">
          <h1
            class="font-sans text-[28px] md:text-[34px] font-normal text-center tracking-[-0.028em] leading-[1.18] max-w-[760px] [text-wrap:balance] transition-colors duration-300"
            :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
            data-node-id="198:6839"
          >
            {{ adaptiveGreeting }}
          </h1>
          <p
            class="font-sans text-[13.5px] md:text-[14.5px] font-normal text-center tracking-[-0.01em] leading-[20px] max-w-[540px] transition-colors duration-300"
            :class="isDark ? 'text-[#a3a3a3]' : 'text-[#525252]'"
          >
            {{ adaptiveSubline }}
          </p>
        </section>

        <!-- 4-Card 3D Perspective Apple Liquid Glass Studio Carousel -->
        <StudioCardCarousel
          :dark="isDark"
          :project-count="editorStore.userProjects.length"
          @select="handleCardSelect"
        />
      </div>
    </main>

    <!-- Contact Team Modal -->
    <ContactTeamModal
      :is-open="showContactModal"
      @close="showContactModal = false"
      @dispatched="handleContactDispatched"
    />

    <!-- Notification Toast (Apple Liquid Glass, Light & Dark parity) -->
    <Transition name="apple-dock-fade">
      <div
        v-if="showNotificationToast"
        class="fixed top-[64px] right-[24px] z-50 rounded-2xl px-4 py-3 flex items-center gap-3 animate-apple-slide-up select-none backdrop-blur-[22px] border-[0.5px]"
        :class="isDark
          ? 'bg-[#1a1a1e]/85 border-white/15 text-[#f5f5f5] shadow-[0_16px_40px_rgba(0,0,0,0.65)]'
          : 'bg-white/85 border-black/10 text-[#111111] shadow-[0_12px_36px_rgba(0,0,0,0.12)]'"
      >
        <div class="size-2 rounded-full bg-moss-500 animate-ping" />
        <p class="font-sans text-[12px] font-medium">{{ toastMessage }}</p>
        <button
          type="button"
          @click="showNotificationToast = false"
          class="ml-1 opacity-60 hover:opacity-100 cursor-pointer border-0 bg-transparent p-0 leading-none text-sm"
          :aria-label="pick('Dismiss notification', 'Tutup notifikasi')"
        >
          ×
        </button>
      </div>
    </Transition>

    <!-- Setup Project Modal (Figma Node 212:7275) -->
    <SetupProjectModal
      :is-open="showSetupModal"
      @close="showSetupModal = false"
    />

    <!-- All Projects Hub Modal -->
    <AllProjectsModal
      :is-open="showAllProjectsModal"
      @close="showAllProjectsModal = false"
      @open-setup-modal="showSetupModal = true"
    />

    <!-- What's New in Design Studio 1.5 Introduction Modal -->
    <WhatsNewModal
      :is-open="showWhatsNewModal"
      @close="showWhatsNewModal = false"
    />

    <!-- 3-Step First-Time Personalize Setup Wizard (707 AI APP v2.5 Parity) -->
    <FirstTimeSetupModal
      :is-open="showFirstTimeSetup"
      :initial-step="setupInitialStep"
      @complete="handleFirstTimeSetupComplete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useEditorStore } from '../stores/editorStore.ts';
import { useBrandStore } from '../stores/brandStore.ts';
import { useAuthStore } from '../stores/authStore.ts';
import { useThemeStore } from '../stores/themeStore.ts';
import { useI18n } from '../i18n/index.ts';
import { FIGMA_ASSETS } from '../constants/figmaAssets.ts';
import { User } from 'lucide-vue-next';
import NotificationsMenu from '../components/common/NotificationsMenu.vue';
import StudioCardCarousel, { type StudioCardId } from '../components/landing/StudioCardCarousel.vue';
import SetupProjectModal from '../components/modals/SetupProjectModal.vue';
import UserProfileModal from '../components/modals/UserProfileModal.vue';
import AllProjectsModal from '../components/modals/AllProjectsModal.vue';
import WhatsNewModal from '../components/modals/WhatsNewModal.vue';
import StudioIntroSplash from '../components/common/StudioIntroSplash.vue';
import ContactTeamModal from '../components/modals/ContactTeamModal.vue';
import FirstTimeSetupModal, { STUDIO_SETUP_SEEN_KEY } from '../components/modals/FirstTimeSetupModal.vue';

const STUDIO_2_0_LAUNCH_SEEN_KEY = '707_studio_2_0_launch_seen';
const STUDIO_INTRO_SESSION_KEY = '707_studio_intro_played';

const router = useRouter();
const route = useRoute();
const editorStore = useEditorStore();
const brandStore = useBrandStore();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const { lang, pick, isId } = useI18n();
const isDark = computed(() => themeStore.isDark);

const landingRootRef = ref<HTMLElement | null>(null);
const ambientRef = ref<HTMLElement | null>(null);
const logoFailed = ref(false);
const showLaunchIntro = ref(false);
const showSetupModal = ref(false);
const showUserProfileModal = ref(false);
const showWhatsNewModal = ref(false);
const showContactModal = ref(false);
const showAllProjectsModal = ref(false);
const showFirstTimeSetup = ref(false);
const setupInitialStep = ref(1);
const showNotificationToast = ref(false);
const toastMessage = ref('');
let toastTimer: ReturnType<typeof setTimeout> | null = null;

// -------------------------------------------------------------------------
// 707 AI APP Ambient Mist Cursor-Follow + Gentle Idle Glide Physics Engine
// -------------------------------------------------------------------------
let ambRafId = 0;
let ambLastTs = 0;
let lastPointerAt = 0;
const curPos = { ax: 0, ay: 0, bx: -10, by: 8, cx: 12, cy: -8 };
const ptrTarget = { x: 0, y: 0 };
const idleVel = { vx: 0.045, vy: 0.028 };
let idlePhase = 0;

function handleAmbientPointerMove(e: MouseEvent) {
  const root = landingRootRef.value;
  if (!root) return;
  const rect = root.getBoundingClientRect();
  const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 42;
  const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 34;
  ptrTarget.x = Math.max(-24, Math.min(24, nx));
  ptrTarget.y = Math.max(-18, Math.min(18, ny));
  lastPointerAt = performance.now();
}

function tickAmbient(ts: number) {
  const el = ambientRef.value;
  if (!el) return;
  const dt = ambLastTs ? Math.min(0.05, (ts - ambLastTs) / 1000) : 0.016;
  ambLastTs = ts;
  idlePhase += dt;

  const isIdle = ts - lastPointerAt > 480;
  if (isIdle) {
    // Gentle autonomous glide bounded inside viewport margin
    ptrTarget.x += idleVel.vx * 62 * dt;
    ptrTarget.y += idleVel.vy * 48 * dt;
    if (ptrTarget.x > 20) { ptrTarget.x = 20; idleVel.vx = -Math.abs(idleVel.vx); }
    if (ptrTarget.x < -20) { ptrTarget.x = -20; idleVel.vx = Math.abs(idleVel.vx); }
    if (ptrTarget.y > 14) { ptrTarget.y = 14; idleVel.vy = -Math.abs(idleVel.vy); }
    if (ptrTarget.y < -14) { ptrTarget.y = -14; idleVel.vy = Math.abs(idleVel.vy); }
  }

  const blendA = 1 - Math.exp(-(isIdle ? 2.4 : 7.5) * dt);
  curPos.ax += (ptrTarget.x - curPos.ax) * blendA;
  curPos.ay += (ptrTarget.y - curPos.ay) * blendA;

  const targetBx = -curPos.ax * 0.65 + Math.sin(idlePhase * 0.42) * 11;
  const targetBy = -curPos.ay * 0.55 + Math.cos(idlePhase * 0.36) * 8;
  const blendB = 1 - Math.exp(-3.2 * dt);
  curPos.bx += (targetBx - curPos.bx) * blendB;
  curPos.by += (targetBy - curPos.by) * blendB;

  const targetCx = curPos.ax * 0.42 + Math.cos(idlePhase * 0.31) * 13;
  const targetCy = -curPos.ay * 0.48 + Math.sin(idlePhase * 0.38) * 9;
  const blendC = 1 - Math.exp(-2.4 * dt);
  curPos.cx += (targetCx - curPos.cx) * blendC;
  curPos.cy += (targetCy - curPos.cy) * blendC;

  el.style.setProperty('--blob-ax', `${curPos.ax.toFixed(2)}%`);
  el.style.setProperty('--blob-ay', `${curPos.ay.toFixed(2)}%`);
  el.style.setProperty('--blob-bx', `${curPos.bx.toFixed(2)}%`);
  el.style.setProperty('--blob-by', `${curPos.by.toFixed(2)}%`);
  el.style.setProperty('--blob-cx', `${curPos.cx.toFixed(2)}%`);
  el.style.setProperty('--blob-cy', `${curPos.cy.toFixed(2)}%`);

  ambRafId = requestAnimationFrame(tickAmbient);
}

const userInitials = computed(() => {
  if (authStore.isSuperAdmin) return 'SA';
  const name = authStore.currentUser?.name || brandStore.activeBrand?.name || '';
  if (!name) return '707';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

// ----------------------------------------------------
// Adaptive Editorial Greeting Engine
// ----------------------------------------------------
const adaptiveGreeting = computed(() => {
  const now = new Date();
  const hour = now.getHours();
  const day = now.getDay(); // 0 = Sun, 1 = Mon, ... 5 = Fri, 6 = Sat
  const isWeekend = day === 0 || day === 6;
  const isFriday = day === 5;
  const isMonday = day === 1;

  // Contextual user & brand parameters
  const user = authStore.currentUser;
  const isSuperAdmin = authStore.isSuperAdmin;
  const activeBrand = brandStore.activeBrand?.name || (user?.assignedBrands?.[0] && user.assignedBrands[0] !== 'all' ? user.assignedBrands[0] : '') || '';
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : '';

  // Project health & state (Strictly scoped to the signed-in account/brand)
  const userProjects = editorStore.userProjects;
  const liveCount = userProjects.filter(p => p.status === 'published' || p.status === 'approved' || (Number(p.live_version || 0) > 0)).length;
  const draftProject = userProjects.find(p => p.status === 'draft' || !p.status);

  // Rotation seed based on hour and day
  const seed = (hour + now.getDate() + (userProjects.length % 3)) % 4;

  // 1. Superadmin Suite Oversight
  if (isSuperAdmin) {
    const adminPhrases = firstName ? [
      pick('Welcome back, {name}.', 'Selamat datang kembali, {name}.', { name: firstName }),
      pick('All brands are in good hands, {name}.', 'Semua brand aman terkendali, {name}.', { name: firstName }),
      pick('Ready to oversee today’s events, {name}.', 'Siap mantau event hari ini, {name}.', { name: firstName }),
      pick('Studio overview is ready, {name}.', 'Ringkasan Studio siap dicek, {name}.', { name: firstName })
    ] : [
      pick('All brands are in good hands.', 'Semua brand aman terkendali.'),
      pick('Ready to oversee today’s events.', 'Siap mantau event hari ini.'),
      pick('Studio overview is ready.', 'Ringkasan Studio siap dicek.'),
      pick('Everything’s set for today.', 'Semuanya sudah siap buat hari ini.')
    ];
    return adminPhrases[seed % adminPhrases.length];
  }

  // 2. Active Draft awaiting continuation
  if (draftProject && seed === 3) {
    return pick('Pick up where you left off on “{title}”.', 'Lanjutin draf “{title}” yuk.', { title: draftProject.title });
  }

  // 3. Live Campaigns in the wild
  if (liveCount > 0 && seed === 2) {
    if (activeBrand) {
      return pick('{brand} is live right now.', '{brand} lagi tayang sekarang.', { brand: activeBrand });
    }
    return liveCount === 1
      ? pick('1 event is live right now.', '1 event lagi tayang sekarang.')
      : pick('{count} events are live right now.', '{count} event lagi tayang sekarang.', { count: liveCount });
  }

  // 4. Day-of-Week Drop Window Rhythms
  if (isFriday && (hour >= 11 && hour <= 21)) {
    const fridayPhrases = [
      pick('Friday launch window is open.', 'Waktunya siap-siap rilis Jumat ini.'),
      pick('It’s launch day.', 'Hari rilis sudah tiba.'),
      pick('The weekend crowd is waiting.', 'Pengunjung akhir pekan sudah nungguin.')
    ];
    return fridayPhrases[seed % fridayPhrases.length];
  }

  if (isWeekend) {
    const weekendPhrases = [
      pick('Weekend events are underway.', 'Event akhir pekan lagi jalan.'),
      pick('Doors are open.', 'Pintu acara sudah dibuka.'),
      pick('Busy weekend ahead in the Studio.', 'Akhir pekan yang rame di Studio.')
    ];
    return weekendPhrases[seed % weekendPhrases.length];
  }

  if (isMonday && hour < 14) {
    const mondayPhrases = [
      pick('New week, fresh start.', 'Minggu baru, semangat baru.'),
      pick('Ready for the week ahead.', 'Siap jalanin rencana minggu ini.'),
      pick('Let’s set up this week’s events.', 'Yuk siapin event buat minggu ini.')
    ];
    return mondayPhrases[seed % mondayPhrases.length];
  }

  // 5. Time-of-Day Atmospheric Pools
  // Morning: 05:00 - 11:59
  if (hour >= 5 && hour < 12) {
    const morningPhrases = firstName ? [
      pick('Good morning, {name}.', 'Selamat pagi, {name}.', { name: firstName }),
      pick('Fresh morning in the Studio.', 'Pagi yang segar di Studio.'),
      pick('Quiet morning, great time to plan.', 'Pagi yang tenang, pas buat nyusun rencana.'),
      pick('Everything’s clear to start the day.', 'Semuanya siap buat mulai hari ini.')
    ] : [
      pick('Good morning.', 'Selamat pagi.'),
      pick('Fresh morning in the Studio.', 'Pagi yang segar di Studio.'),
      pick('Quiet morning, great time to plan.', 'Pagi yang tenang, pas buat nyusun rencana.'),
      pick('Coffee’s ready, Studio’s open.', 'Kopi siap, Studio sudah buka.')
    ];
    return morningPhrases[seed % morningPhrases.length];
  }

  // Afternoon: 12:00 - 17:59
  if (hour >= 12 && hour < 18) {
    const afternoonPhrases = firstName ? [
      pick('Good afternoon, {name}.', 'Selamat siang, {name}.', { name: firstName }),
      pick('Building something great today?', 'Lagi bikin acara seru apa hari ini?'),
      pick('Midday momentum in the Studio.', 'Lagi produktif banget di Studio nih.'),
      pick('From idea to live event.', 'Dari ide sampai acaranya tayang.')
    ] : [
      pick('Build your next brand event.', 'Yuk bikin event brand kamu berikutnya.'),
      pick('Midday momentum in the Studio.', 'Lagi produktif banget di Studio nih.'),
      pick('Building something great today?', 'Lagi bikin acara seru apa hari ini?'),
      pick('From idea to live event.', 'Dari ide sampai acaranya tayang.')
    ];
    return afternoonPhrases[seed % afternoonPhrases.length];
  }

  // Evening: 18:00 - 22:59
  if (hour >= 18 && hour < 23) {
    const eveningPhrases = firstName ? [
      pick('Good evening, {name}.', 'Selamat malam, {name}.', { name: firstName }),
      pick('Evening hours in the Studio.', 'Suasana malam di Studio.'),
      pick('Doors open soon.', 'Sebentar lagi acara mulai.'),
      pick('Wrapping up or prepping for tomorrow?', 'Lagi beresin kerjaan atau nyiapin buat besok?')
    ] : [
      pick('Evening hours in the Studio.', 'Suasana malam di Studio.'),
      pick('Doors open soon.', 'Sebentar lagi acara mulai.'),
      pick('Good evening.', 'Selamat malam.'),
      pick('Wrapping up the day in the Studio.', 'Ngerapihin kerjaan hari ini di Studio.')
    ];
    return eveningPhrases[seed % eveningPhrases.length];
  }

  // Late Night: 23:00 - 04:59
  const nightPhrases = firstName ? [
    pick('Late night in the Studio, {name}.', 'Masih lembur di Studio nih, {name}.', { name: firstName }),
    pick('The Studio’s still open.', 'Studio masih nemenin kamu.'),
    pick('Quiet late-night session.', 'Sesi tenang tengah malam.'),
    pick('Putting the final touches together.', 'Lagi sentuhan akhir buat rilis berikutnya.')
  ] : [
    pick('Late night in the Studio.', 'Tengah malam di Studio.'),
    pick('The Studio’s still open.', 'Studio masih nemenin kamu.'),
    pick('Quiet late-night session.', 'Sesi tenang tengah malam.'),
    pick('Putting the final touches together.', 'Lagi sentuhan akhir buat rilis berikutnya.')
  ];
  return nightPhrases[seed % nightPhrases.length];
});

// Calm contextual subline paired beneath the dynamic greeting (707 AI APP 2-line rhythm)
const adaptiveSubline = computed(() => {
  void isId.value;
  if (!authStore.isAuthenticated) {
    return pick(
      'Sign in to create brand events, registration forms, and QR passes.',
      'Masuk buat bikin event brand, form pendaftaran, dan tiket QR.'
    );
  }
  const activeBrand = brandStore.activeBrand?.name
    || (authStore.currentUser?.assignedBrands?.[0] && authStore.currentUser.assignedBrands[0] !== 'all'
      ? authStore.currentUser.assignedBrands[0]
      : '');
  const list = editorStore.userProjects;
  const liveCount = list.filter(p => p.status === 'published' || p.status === 'approved' || Number(p.live_version || 0) > 0).length;
  const draftCount = list.filter(p => !p.status || p.status === 'draft').length;

  if (list.length > 0) {
    const parts: string[] = [];
    if (liveCount > 0) parts.push(pick('{n} live', '{n} tayang', { n: liveCount }));
    if (draftCount > 0) {
      parts.push(draftCount === 1
        ? pick('1 draft', '1 draf')
        : pick('{n} drafts', '{n} draf', { n: draftCount }));
    }
    const summary = parts.length
      ? parts.join(' · ')
      : (list.length === 1
        ? pick('1 project', '1 proyek')
        : pick('{n} projects', '{n} proyek', { n: list.length }));
    return activeBrand
      ? `${activeBrand} · ${summary}`
      : pick('Your Studio workspace · {summary}', 'Workspace Studio kamu · {summary}', { summary });
  }
  return activeBrand
    ? pick('{brand} workspace · Pick where you’d like to start below.', 'Workspace {brand} · Pilih menu di bawah buat mulai.', { brand: activeBrand })
    : pick('Pick where you’d like to start below.', 'Pilih menu Studio di bawah buat mulai.');
});

function handleOpenWhatsNew() {
  showUserProfileModal.value = false;
  showWhatsNewModal.value = true;
}

function handleContactDispatched(_payload: { category: string; message: string }) {
  triggerToast(pick('Message sent to the 707 team.', 'Pesan kamu sudah terkirim ke tim 707.'));
}

function handleOpenSettings() {
  showUserProfileModal.value = false;
  router.push('/dev');
}

function triggerToast(msg: string) {
  if (toastTimer) clearTimeout(toastTimer);
  toastMessage.value = msg;
  showNotificationToast.value = true;
  toastTimer = setTimeout(() => {
    showNotificationToast.value = false;
  }, 3500);
}

function parsePersonalizeStep(val: unknown): number | null {
  if (val === undefined || val === null || val === '') return null;
  const s = String(val);
  if (s === '2') return 2;
  if (s === '3') return 3;
  return 1;
}

function evaluateFirstTimeSetup() {
  const forcedStep = parsePersonalizeStep(route.query.personalize);
  if (forcedStep !== null) {
    setupInitialStep.value = forcedStep;
    showWhatsNewModal.value = false;
    showFirstTimeSetup.value = true;
    return;
  }

  if (
    showLaunchIntro.value ||
    showWhatsNewModal.value ||
    route.query.whatsnew === '1' ||
    route.query.projects === '1' ||
    route.query.signin === '1' ||
    route.query.intro === '1'
  ) {
    return;
  }

  if (!authStore.isAuthenticated) return;

  try {
    const hasSeenSetup = localStorage.getItem(STUDIO_SETUP_SEEN_KEY) === '1';
    if (!hasSeenSetup) {
      setupInitialStep.value = 1;
      showWhatsNewModal.value = false;
      showFirstTimeSetup.value = true;
    }
  } catch {
    // ignore storage failures
  }
}

function handleFirstTimeSetupComplete() {
  showFirstTimeSetup.value = false;
  if (route.query.personalize !== undefined) {
    router.replace({ query: { ...route.query, personalize: undefined } });
  }
  triggerToast(pick('You’re all set — workspace is ready.', 'Sudah beres — workspace kamu siap dipakai.'));
}

function handleLaunchIntroDone() {
  showLaunchIntro.value = false;
  try {
    sessionStorage.setItem(STUDIO_INTRO_SESSION_KEY, '1');
    localStorage.setItem(STUDIO_2_0_LAUNCH_SEEN_KEY, '1');
    localStorage.setItem(STUDIO_SETUP_SEEN_KEY, '1');
  } catch {
    // ignore storage failures
  }
  if (route.query.intro === '1') {
    router.replace({ query: { ...route.query, intro: undefined } });
  }
  // Cut straight from "Let's get you inside." onto the Landing Page with the 2.0 modal open
  showWhatsNewModal.value = true;
}

onMounted(() => {
  editorStore.loadProjects();
  if (route.query.signin === '1') {
    router.replace({ path: '/login', query: route.query.redirect ? { redirect: route.query.redirect } : {} });
    return;
  }

  const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let hasSeenLaunch20 = false;
  let introPlayedSession = false;
  try {
    hasSeenLaunch20 = localStorage.getItem(STUDIO_2_0_LAUNCH_SEEN_KEY) === '1';
    introPlayedSession = sessionStorage.getItem(STUDIO_INTRO_SESSION_KEY) === '1';
  } catch {
    hasSeenLaunch20 = true;
  }

  const forceReplayIntro = route.query.intro === '1';
  const hasExplicitActionQuery =
    route.query.whatsnew === '1' ||
    route.query.projects === '1' ||
    route.query.personalize !== undefined;

  if (forceReplayIntro || (!prefersReduced && !hasSeenLaunch20 && !introPlayedSession && !hasExplicitActionQuery)) {
    try {
      sessionStorage.setItem(STUDIO_INTRO_SESSION_KEY, '1');
      localStorage.setItem(STUDIO_2_0_LAUNCH_SEEN_KEY, '1');
    } catch {
      // ignore storage failures
    }
    showLaunchIntro.value = true;
  } else {
    if (prefersReduced && !hasSeenLaunch20 && !hasExplicitActionQuery) {
      try {
        sessionStorage.setItem(STUDIO_INTRO_SESSION_KEY, '1');
        localStorage.setItem(STUDIO_2_0_LAUNCH_SEEN_KEY, '1');
        localStorage.setItem(STUDIO_SETUP_SEEN_KEY, '1');
      } catch {
        // ignore storage failures
      }
      showWhatsNewModal.value = true;
    } else if (route.query.whatsnew === '1') {
      showWhatsNewModal.value = true;
      router.replace({ query: { ...route.query, whatsnew: undefined } });
    }
    evaluateFirstTimeSetup();
  }

  // Start living ambient mist engine unless reduced motion is preferred
  if (!prefersReduced) {
    ambRafId = requestAnimationFrame(tickAmbient);
  }
});

onUnmounted(() => {
  cancelAnimationFrame(ambRafId);
  if (toastTimer) clearTimeout(toastTimer);
});

watch(() => route.query.personalize, () => {
  evaluateFirstTimeSetup();
});

watch(() => authStore.isAuthenticated, (authed) => {
  if (authed) evaluateFirstTimeSetup();
});

// A session can expire while this page is already open; the query then changes without a remount.
watch(() => route.query.signin, (v) => {
  if (v === '1') {
    router.replace({ path: '/login', query: route.query.redirect ? { redirect: route.query.redirect } : {} });
  }
});

watch(() => route.query.whatsnew, (v) => {
  if (v === '1') {
    showWhatsNewModal.value = true;
    router.replace({ query: { ...route.query, whatsnew: undefined } });
  }
});

watch(() => route.query.projects, (v) => {
  if (v === '1') {
    requireAuth(() => {
      showAllProjectsModal.value = true;
    });
    router.replace({ query: { ...route.query, projects: undefined } });
  }
});

function handleAnalytics() {
  showUserProfileModal.value = false;
  router.push('/hub');
}

function handleSignOut() {
  showUserProfileModal.value = false;
  authStore.signOut();
  brandStore.setActiveBrand(null);
  router.push({ path: '/login', query: { from: 'signout' } });
}

function requireAuth(action: () => void) {
  if (!authStore.isAuthenticated) {
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  action();
}

function handleLogoError() {
  logoFailed.value = true;
}

function handleViewAllProjects() {
  showUserProfileModal.value = false;
  requireAuth(() => {
    showAllProjectsModal.value = true;
  });
}

function handleCardSelect(cardId: StudioCardId) {
  requireAuth(() => {
    switch (cardId) {
      case 'new-project':
        showSetupModal.value = true;
        break;
      case 'all-projects':
        showAllProjectsModal.value = true;
        break;
      case 'campaign-hub':
        router.push('/hub');
        break;
      case 'door-scanner':
        router.push('/hub/scanner');
        break;
    }
  });
}
</script>

<style scoped>
/* =========================================================================
   707 AI APP LIVING AMBIENT MIST + OBSIDIAN SCRIM + ANTI-BANDING FILM GRAIN
   Strictly class-scoped (.is-light / .is-dark) — zero :global() selectors
   ========================================================================= */
.landing-root.is-light {
  background-color: #f2f2f2;
}

.landing-root.is-dark {
  background-color: #000000;
  background-image: linear-gradient(180deg, #171717 0%, #000000 100%);
  background-image: linear-gradient(180deg in oklab, #171717 0%, #000000 100%);
}

.landing-glass-ambient {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  filter: blur(96px);
  -webkit-filter: blur(96px);
  transition: opacity 0.35s ease;
}

@media (max-width: 768px) {
  .landing-glass-ambient {
    filter: blur(72px);
    -webkit-filter: blur(72px);
  }
}

.landing-root.is-dark .landing-glass-ambient {
  filter: blur(88px);
  -webkit-filter: blur(88px);
}

/* Semi-transparent dark veil above blurred blobs to compress into deep obsidian */
.landing-ambient-scrim {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.35s ease;
}

.landing-root.is-dark .landing-ambient-scrim {
  opacity: 1;
  background: radial-gradient(
    ellipse 78% 66% at 50% 52%,
    rgba(0, 0, 0, 0.06) 0%,
    rgba(2, 4, 10, 0.48) 52%,
    rgba(0, 0, 0, 0.92) 84%,
    #000000 100%
  );
}

/* Anti-banding film grain / LSB dither — sits OUTSIDE .landing-glass-ambient */
.landing-grain {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
  background-size: 200px 200px;
  mix-blend-mode: soft-light;
  opacity: 0.55;
  transition: opacity 0.35s ease;
}

.landing-root.is-dark .landing-grain {
  mix-blend-mode: normal;
  opacity: 0.055;
}

/* Full-bleed cursor-tracking & idle-gliding frames */
.ambient-track {
  position: absolute;
  inset: 0;
  pointer-events: none;
  will-change: transform;
}

.ambient-track-primary {
  transform: translate3d(var(--blob-ax, 0%), var(--blob-ay, 0%), 0);
}

.ambient-track-secondary {
  transform: translate3d(var(--blob-bx, 0%), var(--blob-by, 0%), 0);
}

.ambient-track-cross {
  transform: translate3d(var(--blob-cx, 0%), var(--blob-cy, 0%), 0);
}

.ambient-blob {
  position: absolute;
  left: 50%;
  top: 50%;
  pointer-events: none;
  will-change: transform, border-radius;
}

@keyframes ambientMorphA {
  0%, 100% {
    border-radius: 38% 62% 71% 29% / 52% 34% 66% 48%;
    transform: translate3d(-50%, -50%, 0) rotate(-14deg) scale(1, 0.92);
  }
  33% {
    border-radius: 64% 36% 44% 56% / 38% 68% 32% 62%;
    transform: translate3d(-50%, -50%, 0) rotate(9deg) scale(1.06, 0.88);
  }
  66% {
    border-radius: 47% 53% 33% 67% / 64% 41% 59% 36%;
    transform: translate3d(-50%, -50%, 0) rotate(24deg) scale(0.95, 1.04);
  }
}

@keyframes ambientMorphB {
  0%, 100% {
    border-radius: 66% 34% 41% 59% / 44% 58% 42% 56%;
    transform: translate3d(-50%, -50%, 0) rotate(18deg) scale(1.04, 0.9);
  }
  50% {
    border-radius: 33% 67% 58% 42% / 61% 39% 61% 39%;
    transform: translate3d(-50%, -50%, 0) rotate(-11deg) scale(0.92, 1.06);
  }
}

@keyframes ambientMorphC {
  0%, 100% {
    border-radius: 54% 46% 68% 32% / 37% 63% 37% 63%;
    transform: translate3d(-50%, -50%, 0) rotate(-26deg) scale(1.02, 0.94);
  }
  50% {
    border-radius: 41% 59% 35% 65% / 58% 42% 64% 36%;
    transform: translate3d(-50%, -50%, 0) rotate(12deg) scale(0.94, 1.05);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ambient-blob {
    animation: none !important;
  }
}

/* Monochrome Center-Stage Silver-Grey Mist (Light Mode) */
.ambient-blob-a {
  width: 72%;
  height: 54%;
  background: radial-gradient(
    ellipse at center,
    rgba(115, 115, 121, 0.37) 0%,
    rgba(158, 158, 164, 0.24) 44%,
    transparent 78%
  );
  background: radial-gradient(
    ellipse at center in oklab,
    oklch(54.0% 0.004 264 / 0.37) 0%,
    oklch(69.5% 0.004 264 / 0.24) 44%,
    transparent 78%
  );
  animation: ambientMorphA 8s ease-in-out infinite;
}

.ambient-blob-b {
  width: 78%;
  height: 56%;
  background: radial-gradient(
    ellipse at center,
    rgba(128, 128, 134, 0.32) 0%,
    rgba(171, 171, 177, 0.20) 48%,
    transparent 82%
  );
  background: radial-gradient(
    ellipse at center in oklab,
    oklch(59.0% 0.004 264 / 0.32) 0%,
    oklch(74.0% 0.004 264 / 0.20) 48%,
    transparent 82%
  );
  animation: ambientMorphB 9.33s ease-in-out infinite;
}

.ambient-blob-c {
  width: 68%;
  height: 52%;
  background: radial-gradient(
    ellipse at center,
    rgba(212, 212, 216, 0.37) 0%,
    rgba(220, 220, 224, 0.19) 52%,
    transparent 82%
  );
  background: radial-gradient(
    ellipse at center in oklab,
    oklch(86.8% 0.003 264 / 0.37) 0%,
    oklch(89.2% 0.003 264 / 0.19) 52%,
    transparent 82%
  );
  animation: ambientMorphC 10.67s ease-in-out infinite;
}

.ambient-blob-veil {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse 64% 48% at 50% 55%,
    rgba(122, 122, 128, 0.33) 0%,
    rgba(166, 166, 172, 0.23) 46%,
    transparent 78%
  );
  background: radial-gradient(
    ellipse 64% 48% at 50% 55% in oklab,
    oklch(56.8% 0.004 264 / 0.33) 0%,
    oklch(72.2% 0.004 264 / 0.23) 46%,
    transparent 78%
  );
}

/* Dark Mode Single Center-Anchored Architectural Blue Ambience */
.landing-root.is-dark .ambient-blob-a {
  width: 72%;
  height: 54%;
  background: radial-gradient(
    ellipse at center,
    rgba(37, 99, 235, 0.56) 0%,
    rgba(29, 78, 216, 0.32) 34%,
    rgba(10, 38, 92, 0.12) 60%,
    transparent 84%
  );
}

.landing-root.is-dark .ambient-blob-b {
  width: 58%;
  height: 44%;
  background: radial-gradient(
    ellipse at center,
    rgba(96, 165, 250, 0.42) 0%,
    rgba(59, 130, 246, 0.24) 38%,
    rgba(15, 42, 102, 0.08) 64%,
    transparent 84%
  );
}

.landing-root.is-dark .ambient-blob-c {
  width: 50%;
  height: 38%;
  background: radial-gradient(
    ellipse at center,
    rgba(59, 130, 246, 0.34) 0%,
    rgba(29, 78, 216, 0.18) 42%,
    transparent 78%
  );
}

.landing-root.is-dark .ambient-blob-veil {
  background: radial-gradient(
    ellipse 64% 48% at 50% 52%,
    rgba(16, 48, 118, 0.38) 0%,
    rgba(6, 24, 62, 0.16) 46%,
    transparent 80%
  );
}
</style>
