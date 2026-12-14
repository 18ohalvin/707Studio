<template>
  <div
    class="relative h-full w-full font-sans font-normal tracking-normal flex flex-col overflow-y-auto overflow-x-hidden hub-root transition-colors duration-200"
    :class="isDark ? 'bg-[#181818] text-[#f5f5f5]' : 'bg-[#F2F2F2] text-[#111111]'"
    data-name="Campaign Hub"
  >
    <!-- ============================================================== -->
    <!-- STATE 1: CAMPAIGN SELECTION LAUNCHPAD (Studio 2.0 Gateway)     -->
    <!-- ============================================================== -->
    <div
      v-if="!selectedProject"
      class="min-h-screen w-full flex flex-col justify-between font-sans select-none"
      :class="isDark ? 'bg-[#181818] text-[#f5f5f5]' : 'bg-[#F2F2F2] text-[#111111]'"
    >
      <!-- 48px Studio v2.5 Header (Exact LandingPageView Parity) -->
      <header
        class="w-full h-[48px] px-[24px] py-[8px] flex items-center justify-between shrink-0 sticky top-0 z-30 bg-transparent"
      >
        <div class="flex items-center gap-[10px] h-[20px]">
          <router-link to="/" class="h-[18px] relative shrink-0 flex items-center cursor-pointer hover:opacity-85 transition-opacity" :title="pick('Back to 707 Home', 'Kembali ke Beranda 707')">
            <img
              :src="FIGMA_ASSETS.logoDesignStudio"
              alt="707 Design Studio"
              class="h-[18px] w-auto object-contain pointer-events-none"
              :class="isDark ? 'brightness-0 invert' : ''"
            />
          </router-link>
          <span
            v-if="authStore.isSuperAdmin"
            class="inline-flex items-center px-[6px] py-[2px] rounded-[5px] text-[10px] font-mono font-medium leading-none whitespace-nowrap select-none"
            :class="isDark ? 'bg-[#242424] text-[#b3b3b3]' : 'bg-[#ebebeb] text-[#666666]'"
          >
            {{ pick('Admin', 'Admin') }}
          </span>
          <button
            v-else
            type="button"
            @click="showWhatsNewModal = true"
            class="inline-flex items-center px-[6px] py-[2px] rounded-[5px] border-0 text-[10px] font-sans font-medium leading-none whitespace-nowrap cursor-pointer transition-colors apple-press"
            :class="isDark ? 'bg-[#242424] hover:bg-[#2E2E2E] text-[#b3b3b3]' : 'bg-[#ebebeb] hover:bg-[#e0e0e0] text-[#666666]'"
            :title="pick('What\'s New in Design Studio', 'Yang Baru di Design Studio')"
          >
            2.0
          </button>
        </div>

        <div class="flex items-center gap-[14px]">
          <router-link
            to="/"
            class="editor-glass-btn h-[30px] px-3 rounded-full text-[12px] font-medium inline-flex items-center apple-press"
            :class="isDark ? 'is-dark' : ''"
          >
            {{ pick('Back to Studio', 'Kembali ke Studio') }}
          </router-link>

          <NotificationsMenu v-if="authStore.isAuthenticated" :dark="isDark" />

          <!-- Profile Avatar Container (Exact 22px Monogram matching LandingPageView & EditorHeader) -->
          <div class="relative flex items-center">
            <button
              type="button"
              @click="authStore.isAuthenticated ? (showUserProfileModal = !showUserProfileModal) : router.push('/login')"
              class="relative size-[24px] flex items-center justify-center apple-press cursor-pointer hover:opacity-80 transition-opacity border-0 outline-none bg-transparent p-0 shrink-0 group"
              :class="isDark ? 'text-white' : 'text-[#111111]'"
              :title="authStore.isAuthenticated ? pick('Profile & Settings', 'Profil & Pengaturan') : pick('Sign In', 'Masuk')"
            >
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
                  :class="isDark ? 'border-[#181818]' : 'border-[#F2F2F2]'"
                />
              </div>
              <User v-else class="w-[18px] h-[18px] stroke-[1.35]" />
            </button>

            <UserProfileModal
              v-if="authStore.isAuthenticated"
              :is-open="showUserProfileModal"
              :dark="isDark"
              @close="showUserProfileModal = false"
              @open-analytics="handleAnalytics"
              @open-settings="handleOpenSettings"
              @open-projects="handleOpenProjects"
              @open-whats-new="handleOpenWhatsNew"
              @sign-out="handleSignOut"
            />
          </div>
        </div>
      </header>

      <!-- Center Stage: Minimalist Studio 2.0 Launchpad + Recent Campaigns Grid -->
      <main class="w-full flex-1 flex flex-col items-center justify-center px-[24px] py-[40px] max-w-[740px] mx-auto my-auto">
        <div class="flex flex-col items-center gap-6 w-full text-center animate-apple-pop">
          <div class="flex flex-col items-center text-center gap-2">
            <span
              class="editor-glass-btn inline-flex items-center gap-1.5 h-[26px] px-3 rounded-full text-[11px] font-medium cursor-default"
              :class="isDark ? 'is-dark' : ''"
            >
              <span class="size-1.5 rounded-full bg-[#0D72CB]" />
              Campaign Hub
            </span>
            <h1 class="font-sans text-[28px] md:text-[34px] tracking-[-0.028em] leading-[1.18]">
              <span class="font-normal" :class="isDark ? 'text-white/55' : 'text-black/50'">{{ pick('Which campaign are you ', 'Campaign mana yang mau kamu ') }}</span>
              <span class="font-medium" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">{{ pick('managing today?', 'kelola hari ini?') }}</span>
            </h1>
          </div>

          <!-- Compact Search Trigger Pill -->
          <div class="w-full max-w-[480px] relative">
            <button
              type="button"
              @click="openLaunchpadModal"
              class="editor-glass-btn w-full h-[46px] px-4 rounded-full flex items-center justify-between text-left apple-press cursor-pointer group"
              :class="isDark ? 'is-dark' : ''"
              :title="pick('Search and open a campaign (⌘K)', 'Cari dan buka campaign (⌘K)')"
            >
              <div class="flex items-center gap-3 min-w-0">
                <Search
                  class="w-4 h-4 transition-colors shrink-0"
                  :class="isDark ? 'text-white/45 group-hover:text-white' : 'text-neutral-400 group-hover:text-black'"
                />
                <span
                  class="text-[13.5px] font-normal truncate"
                  :class="isDark ? 'text-white/55 group-hover:text-white/85' : 'text-neutral-500 group-hover:text-black'"
                >
                  {{ pick('Find a campaign…', 'Cari campaign…') }}
                </span>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <kbd
                  class="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium border-[0.5px]"
                  :class="isDark ? 'bg-white/[0.08] border-white/[0.14] text-white/60' : 'bg-black/[0.045] border-black/[0.08] text-neutral-500'"
                >
                  ⌘K
                </kbd>
                <ChevronsUpDown
                  class="w-4 h-4 transition-colors"
                  :class="isDark ? 'text-white/45 group-hover:text-white' : 'text-neutral-400 group-hover:text-black'"
                />
              </div>
            </button>
          </div>

          <!-- Recent Campaigns Quick-Jump Grid -->
          <div v-if="projects.length > 0" class="w-full max-w-[640px] flex flex-col gap-2.5 pt-2">
            <div class="flex items-center justify-between px-1">
              <span class="text-[11px] font-medium uppercase tracking-[0.08em]" :class="isDark ? 'text-white/40' : 'text-neutral-500'">
                {{ pick('Recent Campaigns', 'Campaign Terbaru') }}
              </span>
              <span class="text-[11px] tabular-nums" :class="isDark ? 'text-white/35' : 'text-neutral-400'">
                {{ pick('{n} total', '{n} total', { n: projects.length }) }}
              </span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <button
                v-for="p in projects.slice(0, 4)"
                :key="p.id"
                type="button"
                @click="selectProjectAndEnter(p.id)"
                class="studio-glass-card p-4 flex items-center justify-between gap-3 text-left cursor-pointer apple-press group"
                :class="isDark ? 'is-dark hover:!border-white/25' : 'hover:!border-black/20'"
              >
                <div class="flex flex-col min-w-0 gap-1">
                  <span class="text-[13px] font-medium truncate" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">
                    {{ p.title }}
                  </span>
                  <div class="flex items-center gap-1.5 text-[11px]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                    <span
                      class="size-1.5 rounded-full shrink-0"
                      :class="statusDotClass(p.status)"
                    />
                    <span>{{ statusLabelOf(p.status) }}</span>
                    <span class="opacity-40">·</span>
                    <span class="truncate">{{ p.brand_slug }}</span>
                  </div>
                </div>
                <ArrowUpRight
                  class="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  :class="isDark ? 'text-white/35 group-hover:text-white' : 'text-neutral-400 group-hover:text-black'"
                />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- ============================================================== -->
    <!-- STATE 2: ACTIVE CAMPAIGN HUB 2.0 WORKSPACE                     -->
    <!-- ============================================================== -->
    <template v-else>
      <!-- Top 48px Studio v2.5 Header (1:1 Alignment with EditorHeader & LandingPageView) -->
      <header
        class="relative w-full h-[48px] px-[24px] flex items-center justify-between backdrop-blur-xl shrink-0 sticky top-0 z-40 select-none"
        :class="isDark ? 'bg-[#181818]/90 text-[#f5f5f5]' : 'bg-[#F2F2F2]/90 text-[#111111]'"
      >
        <!-- Left: Back · Campaign Title · Merged Status + Sync Trigger -->
        <div class="flex items-center gap-[8px] sm:gap-[10px] min-w-0 flex-1 mr-3">
          <button
            type="button"
            @click="router.push('/')"
            class="size-[28px] -ml-1 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 apple-press"
            :class="isDark ? 'text-[#a3a3a3] hover:text-white hover:bg-white/[0.09]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.06]'"
            :title="pick('Back to Home', 'Kembali ke Beranda')"
          >
            <ChevronLeft class="w-4 h-4 stroke-[1.75]" />
          </button>

          <span
            class="font-sans text-[13.5px] font-normal tracking-[-0.015em] truncate max-w-[160px] sm:max-w-[320px]"
            :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
            :title="selectedProject.title"
          >
            {{ selectedProject.title }}
          </span>

          <span
            class="text-[11px] shrink-0"
            :class="isDark ? 'text-white/25' : 'text-black/20'"
            aria-hidden="true"
          >·</span>

          <!-- Single Unified Campaign Status & Refresh Pill (Liquid Glass Token) -->
          <button
            id="hub-refresh-btn"
            type="button"
            @click="refresh(true)"
            class="editor-glass-btn inline-flex items-center gap-1.5 h-[26px] px-2.5 rounded-full text-[11.5px] font-medium cursor-pointer apple-press shrink-0 group"
            :class="[isDark ? 'is-dark' : '', mergedStatusTintClass]"
            :title="lastSyncedAt ? pick('Click to refresh · Updated {time}', 'Klik untuk segarkan · Diperbarui {time}', { time: lastSyncedLabel }) : pick('Click to refresh', 'Klik untuk segarkan')"
          >
            <span
              class="size-[5.5px] rounded-full shrink-0"
              :class="mergedStatusDotClass"
            />
            <span class="tabular-nums whitespace-nowrap">{{ mergedStatusLabel }}</span>
            <RefreshCw
              class="w-3 h-3 shrink-0 transition-opacity"
              :class="isLoading ? 'animate-spin opacity-100' : 'opacity-50 group-hover:opacity-100'"
            />
          </button>

          <span
            v-if="isHubViewer"
            class="editor-glass-btn inline-flex items-center h-[24px] px-2.5 rounded-full text-[10.5px] font-medium select-none shrink-0 cursor-default"
            :class="isDark ? 'is-dark' : ''"
          >
            {{ pick('View Only', 'Hanya Lihat') }}
          </span>
        </div>

        <!-- Right: Live Copy Link (when Live) · Share Capsule · Notifications Bell · Profile Avatar -->
        <div class="flex items-center gap-[10px] sm:gap-[14px] shrink-0">
          <!-- Copy Link Glass Pill (Shown ONLY when campaign is Live; stays ultra-minimal in Draft) -->
          <button
            v-if="isCampaignLive && publicCampaignUrl"
            type="button"
            @click="copyPublicCampaignUrl"
            class="editor-glass-btn inline-flex items-center justify-center gap-1.5 h-[30px] px-[12px] sm:px-[14px] rounded-full text-[12px] font-medium cursor-pointer apple-press"
            :class="isDark ? 'is-dark' : ''"
            :title="pick('Copy public link: {url}', 'Salin tautan publik: {url}', { url: publicCampaignUrl })"
          >
            <Check v-if="copiedPublicLink" class="w-3.5 h-3.5 text-[#0D72CB] stroke-[2]" />
            <Copy v-else class="w-3 h-3 opacity-65" />
            <span class="whitespace-nowrap">{{ copiedPublicLink ? pick('Link Copied', 'Tautan Disalin') : pick('Copy Link', 'Salin Tautan') }}</span>
          </button>

          <!-- Copy VIP Link Pill (Shown alongside Copy Link when VIP Access is enabled) -->
          <button
            v-if="isCampaignLive && vipCampaignUrl"
            type="button"
            @click="copyVipCampaignUrl"
            class="editor-glass-btn inline-flex items-center justify-center gap-1.5 h-[30px] px-[12px] sm:px-[14px] rounded-full text-[12px] font-medium cursor-pointer apple-press"
            :class="isDark ? 'is-dark !text-[#76B8F1]' : '!text-[#0D72CB]'"
            :title="pick('Copy private VIP invite link: {url}', 'Salin tautan khusus VIP: {url}', { url: vipCampaignUrl })"
          >
            <Check v-if="copiedVipLink" class="w-3.5 h-3.5 text-[#0D72CB] stroke-[2]" />
            <Sparkles v-else class="w-3 h-3 text-[#0D72CB]" />
            <span class="whitespace-nowrap">{{ copiedVipLink ? pick('VIP Copied', 'VIP Disalin') : pick('VIP Link', 'Link VIP') }}</span>
          </button>

          <!-- 707 AI APP Liquid Glass Share & Collaborators Capsule (Exact EditorHeader Parity) -->
          <HeaderShareCapsule
            v-if="selectedProject"
            :dark="isDark"
            @open-share="openShareModal"
          />

          <!-- Notifications Bell (Exact EditorHeader & LandingPageView Parity) -->
          <div v-if="authStore.isAuthenticated" class="hidden sm:flex items-center">
            <NotificationsMenu :dark="isDark" />
          </div>

          <!-- Profile Avatar (Exact 22px Monogram matching EditorHeader & LandingPageView) -->
          <div class="relative flex items-center">
            <button
              type="button"
              @click="authStore.isAuthenticated ? (showUserProfileModal = !showUserProfileModal) : router.push('/login')"
              class="relative size-[24px] flex items-center justify-center apple-press cursor-pointer hover:opacity-80 transition-opacity border-0 outline-none bg-transparent p-0 shrink-0 group"
              :class="isDark ? 'text-white' : 'text-[#111111]'"
              :title="authStore.isAuthenticated ? 'User Profile' : 'Sign In'"
            >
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
                  :class="isDark ? 'border-[#181818]' : 'border-[#F2F2F2]'"
                />
              </div>
              <User v-else class="w-[18px] h-[18px] stroke-[1.35]" />
            </button>

            <UserProfileModal
              v-if="authStore.isAuthenticated"
              :is-open="showUserProfileModal"
              :dark="isDark"
              @close="showUserProfileModal = false"
              @open-analytics="handleAnalytics"
              @open-settings="handleOpenSettings"
              @open-projects="handleOpenProjects"
              @open-whats-new="handleOpenWhatsNew"
              @sign-out="handleSignOut"
            />
          </div>
        </div>
      </header>

      <!-- Main Full-Width Workspace Container (Exact 24px Global Side Padding) -->
      <div class="relative z-10 w-full flex flex-col flex-1 px-[24px] pt-[14px] md:pt-[18px] pb-[96px] gap-[16px]">

        <!-- Mobile Segmented Nav Fallback (Below md where floating bottom dock is hidden) -->
        <div class="flex md:hidden items-center select-none">
          <nav class="studio-segmented-track overflow-x-auto no-scrollbar max-w-full" :class="isDark ? 'is-dark' : ''">
            <button
              v-for="t in hubTabs"
              :key="t.id"
              type="button"
              @click="setTab(t.id)"
              class="studio-segmented-tab h-[30px] px-3.5 text-[12px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              :class="[isDark ? 'is-dark' : '', activeTab === t.id ? 'is-active' : '']"
            >
              <span>{{ t.shortLabel }}</span>
              <span v-if="t.badge !== undefined" class="text-[10.5px] tabular-nums opacity-65">{{ t.badge }}</span>
            </button>
          </nav>
        </div>

        <!-- ACTIVE WORKSPACE SURFACE -->
        <main class="flex-1 min-w-0 w-full">
          <div v-if="isInitialLoad" class="flex flex-col gap-3">
            <div
              v-for="i in 5"
              :key="i"
              class="h-[52px] rounded-[16px]"
              :class="isDark ? 'bg-white/[0.05] animate-pulse' : 'bg-white/70 hub-shimmer'"
            />
          </div>

          <template v-else>
            <div
              v-if="loadError"
              class="mb-4 flex items-center gap-3 px-4 py-3 rounded-[16px] border-[0.5px] text-[12px]"
              :class="isDark
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                : 'border-rose-200 bg-rose-50 text-rose-700'"
            >
              <AlertTriangle class="w-4 h-4 shrink-0" />
              <span class="flex-1">{{ loadError }}</span>
                <button
                  type="button"
                  @click="refresh(true)"
                  class="editor-glass-btn h-[28px] px-3 rounded-full font-medium cursor-pointer"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Try Again', 'Coba Lagi') }}
                </button>
              </div>

              <!-- ============================================================ -->
              <!-- OVERVIEW: APPLE LIQUID GLASS BENTO COMMAND DECK              -->
              <!-- ============================================================ -->
              <div
                v-if="activeTab === 'overview'"
                class="grid grid-cols-1 md:grid-cols-12 gap-4 w-full animate-apple-pop"
              >
                  <!-- Bento 1: Hero Attendance & Check-In Ring (7 cols) -->
                  <div
                    class="studio-glass-card md:col-span-7 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    <div class="flex flex-col gap-3 min-w-0">
                      <span class="text-[11px] font-medium uppercase tracking-[0.08em]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                        {{ pick('Attendance', 'Kehadiran') }}
                      </span>
                      <div class="flex items-baseline gap-2.5">
                        <span class="text-[44px] font-medium tabular-nums leading-none tracking-[-0.03em]" :class="isDark ? 'text-white' : 'text-[#111111]'">
                          {{ checkedInCount }}
                        </span>
                        <span class="text-[15px] tabular-nums" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                          {{ pick('/ {n} guests checked in', '/ {n} tamu sudah check-in', { n: rows.length }) }}
                        </span>
                      </div>
                      <div class="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          @click="jumpToGuestFilter('all')"
                          class="editor-glass-btn h-[30px] px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                          :class="isDark ? 'is-dark' : ''"
                        >
                          <span>{{ pick('See Guest List', 'Lihat Daftar Tamu') }}</span>
                          <ArrowUpRight class="w-3.5 h-3.5 opacity-60" />
                        </button>
                        <span
                          class="inline-flex items-center h-[28px] px-3 rounded-full text-[11.5px] font-medium tabular-nums"
                          :class="isDark ? 'bg-white/[0.06] text-white/65' : 'bg-black/[0.04] text-[#525252]'"
                        >
                          {{ pick('{n} yet to arrive', '{n} belum datang', { n: pendingArrivalCount }) }}
                        </span>
                        <span
                          v-if="todayRegisteredCount > 0"
                          class="inline-flex items-center h-[28px] px-3 rounded-full text-[11.5px] font-medium tabular-nums"
                          :class="isDark ? 'bg-[#0D72CB]/20 text-[#76B8F1]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                        >
                          {{ pick('+{n} today', '+{n} hari ini', { n: todayRegisteredCount }) }}
                        </span>
                      </div>
                    </div>

                    <!-- Clean 707 Blue Check-In Progress Ring -->
                    <div class="relative size-[108px] shrink-0 flex items-center justify-center self-center sm:self-auto">
                      <svg class="size-full -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="42"
                          fill="none"
                          :stroke="isDark ? 'rgba(255,255,255,0.10)' : 'rgba(17,17,17,0.08)'"
                          stroke-width="6"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="42"
                          fill="none"
                          stroke="#0D72CB"
                          stroke-width="6"
                          stroke-linecap="round"
                          :stroke-dasharray="263.89"
                          :stroke-dashoffset="263.89 - (263.89 * checkedInPct) / 100"
                          class="transition-all duration-700"
                        />
                      </svg>
                      <div class="absolute inset-0 flex flex-col items-center justify-center">
                        <span class="text-[20px] font-medium tabular-nums leading-none" :class="isDark ? 'text-white' : 'text-[#111111]'">{{ checkedInPct }}%</span>
                        <span class="text-[10px] mt-0.5" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">{{ pick('arrived', 'hadir') }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- Bento 2: Door Check-In & Gate Security (5 cols) -->
                  <div
                    class="studio-glass-card md:col-span-5 p-6 flex flex-col justify-between gap-5"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <span class="text-[11px] font-medium uppercase tracking-[0.08em]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                          {{ pick('At the Door', 'Di Pintu Masuk') }}
                        </span>
                        <h3 class="text-[17px] font-medium tracking-[-0.015em] mt-1" :class="isDark ? 'text-white' : 'text-[#111111]'">
                          {{ pick('Door Scanner & Staff', 'Scanner & Tim Pintu') }}
                        </h3>
                        <p class="text-[12px] mt-1" :class="isDark ? 'text-white/50' : 'text-[#6e6e73]'">
                          {{ pick('Scan guest QR passes on any phone or tablet, or set up door staff logins.', 'Scan tiket QR tamu pakai HP/tablet apa saja, atau atur akses tim pintu.') }}
                        </p>
                      </div>
                      <span class="size-2 rounded-full bg-[#0D72CB] mt-1 shrink-0" />
                    </div>

                    <div class="flex flex-wrap items-center gap-2.5">
                      <a
                        :href="scannerHref"
                        target="_blank"
                        rel="noopener"
                        class="editor-glass-btn flex-1 h-[36px] px-4 rounded-full text-[12.5px] font-medium inline-flex items-center justify-center gap-2 apple-press cursor-pointer"
                        :class="isDark ? 'is-dark' : ''"
                      >
                        <ScanLine class="w-4 h-4 text-[#0D72CB]" />
                        <span>{{ pick('Open Scanner', 'Buka Scanner') }}</span>
                        <ArrowUpRight class="w-3.5 h-3.5 opacity-45" />
                      </a>
                      <button
                        v-if="!isHubViewer"
                        type="button"
                        @click="gateOpen = true"
                        class="editor-glass-btn h-[36px] px-4 rounded-full text-[12.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer apple-press"
                        :class="isDark ? 'is-dark' : ''"
                      >
                        <ShieldCheck class="w-4 h-4 opacity-75" />
                        <span>{{ pick('Door Staff', 'Tim Pintu') }}</span>
                      </button>
                      <button
                        v-if="!isHubViewer"
                        type="button"
                        @click="openCampaignRules('door')"
                        class="editor-glass-btn h-[36px] px-3.5 rounded-full text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer apple-press"
                        :class="isDark ? 'is-dark' : ''"
                      >
                        <SlidersHorizontal class="w-3.5 h-3.5 opacity-70" />
                        <span>{{ pick('Gate Rules', 'Aturan Pintu') }}</span>
                      </button>
                    </div>
                  </div>

                  <!-- Bento 3: Campaign Distribution & Quick Actions (5 cols) -->
                  <div
                    class="studio-glass-card md:col-span-5 p-6 flex flex-col justify-between gap-4"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    <div>
                      <span class="text-[11px] font-medium uppercase tracking-[0.08em]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                        {{ pick('Status', 'Status') }}
                      </span>
                      <div class="flex items-center gap-2 mt-1.5">
                        <span class="size-2 rounded-full" :class="mergedStatusDotClass" />
                        <h3 class="text-[16px] font-medium" :class="isDark ? 'text-white' : 'text-[#111111]'">
                          {{ statusLabelOf(selectedProject.status) }}
                        </h3>
                      </div>
                      <p class="text-[12px] mt-1 leading-relaxed" :class="isDark ? 'text-white/50' : 'text-[#6e6e73]'">
                        {{ isCampaignLive
                          ? pick('Sign-ups are open and every new guest appears here right away.', 'Pendaftaran sudah dibuka dan setiap tamu baru langsung masuk ke sini.')
                          : pick('Still a draft. Review and publish in Studio whenever you are ready to open sign-ups.', 'Masih draft. Cek dan terbitkan di Studio kalau sudah siap buka pendaftaran.') }}
                      </p>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                      <button
                        v-if="isCampaignLive && publicCampaignUrl"
                        type="button"
                        @click="copyPublicCampaignUrl"
                        class="editor-glass-btn h-[34px] px-4 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                        :class="isDark ? 'is-dark' : ''"
                      >
                        <Copy class="w-3.5 h-3.5 text-[#0D72CB]" />
                        <span>{{ copiedPublicLink ? pick('Link Copied', 'Tautan Disalin') : pick('Copy Sign-Up Link', 'Salin Link Daftar') }}</span>
                      </button>
                      <div
                        v-if="isCampaignLive && vipCampaignUrl"
                        class="inline-flex items-center gap-1"
                      >
                        <button
                          type="button"
                          @click="copyVipCampaignUrl"
                          class="editor-glass-btn h-[34px] px-4 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                          :class="isDark ? 'is-dark !text-[#76B8F1]' : '!text-[#0D72CB]'"
                        >
                          <Check v-if="copiedVipLink" class="w-3.5 h-3.5 text-[#0D72CB] stroke-[2.2]" />
                          <Sparkles v-else class="w-3.5 h-3.5 text-[#0D72CB]" />
                          <span>{{ copiedVipLink ? pick('VIP Link Copied', 'Link VIP Disalin') : pick('Copy VIP Link', 'Salin Link VIP') }}</span>
                        </button>
                        <button
                          v-if="!isHubViewer"
                          type="button"
                          @click="regenerateHubVipToken"
                          :disabled="regeneratingVipLink"
                          class="editor-glass-btn size-[34px] rounded-full inline-flex items-center justify-center cursor-pointer apple-press disabled:opacity-45"
                          :class="isDark ? 'is-dark' : ''"
                          :title="pick('Rotate VIP link (invalidates previous link immediately)', 'Buat ulang tautan VIP (tautan lama langsung nonaktif)')"
                        >
                          <RefreshCw class="w-3.5 h-3.5 opacity-70" :class="regeneratingVipLink ? 'animate-spin' : ''" />
                        </button>
                      </div>
                      <router-link
                        v-else-if="!isHubViewer"
                        :to="publishHref"
                        class="editor-glass-btn h-[34px] px-4 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 apple-press"
                        :class="isDark ? 'is-dark' : ''"
                      >
                        <span>{{ pick('Review & Publish', 'Cek & Terbitkan') }}</span>
                        <ArrowUpRight class="w-3.5 h-3.5 opacity-55" />
                      </router-link>
                      <button
                        v-if="!isHubViewer"
                        type="button"
                        @click="switchRulesToProjectInfo"
                        class="editor-glass-btn h-[34px] px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                        :class="isDark ? 'is-dark' : ''"
                      >
                        <SlidersHorizontal class="w-3.5 h-3.5 opacity-70" />
                        <span>{{ pick('Campaign Settings', 'Pengaturan') }}</span>
                      </button>
                      <button
                        type="button"
                        @click="setTab('raffle')"
                        class="editor-glass-btn h-[34px] px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                        :class="isDark ? 'is-dark' : ''"
                      >
                        <Sparkles class="w-3.5 h-3.5 opacity-70" />
                        <span>{{ pick('Raffle', 'Undian') }}</span>
                      </button>
                    </div>
                  </div>

                  <!-- Bento 4: Recent Registrations Feed (7 cols) -->
                  <div
                    class="studio-glass-card md:col-span-7 p-6 flex flex-col justify-between gap-4"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    <div class="flex items-center justify-between">
                      <span class="text-[11px] font-medium uppercase tracking-[0.08em]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                        {{ pick('Latest Sign-Ups', 'Pendaftar Terbaru') }}
                      </span>
                      <button
                        type="button"
                        @click="setTab('guests')"
                        class="text-[11.5px] font-medium cursor-pointer transition-colors"
                        :class="isDark ? 'text-[#4FA3EB] hover:text-white' : 'text-[#0D72CB] hover:text-black'"
                      >
                        {{ pick('View all →', 'Lihat semua →') }}
                      </button>
                    </div>

                    <div v-if="rows.length > 0" class="flex flex-col divide-y-[0.5px]" :class="isDark ? 'divide-white/[0.07]' : 'divide-black/[0.06]'">
                      <div
                        v-for="r in rows.slice(0, 4)"
                        :key="r.id"
                        class="py-2.5 flex items-center justify-between gap-3"
                      >
                        <div class="min-w-0">
                          <p class="text-[13px] font-medium truncate" :class="isDark ? 'text-white' : 'text-[#111111]'">
                            {{ guestName(r) }}
                          </p>
                          <p class="text-[11px] truncate" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                            {{ guestEmail(r) || accessId(r) || pick('Registered', 'Terdaftar') }}
                          </p>
                        </div>
                        <span
                          class="text-[10.5px] font-medium px-2.5 py-0.5 rounded-full shrink-0"
                          :class="r.checked_in_at
                            ? (isDark ? 'bg-[#0D72CB]/20 text-[#76B8F1]' : 'bg-[#0D72CB]/10 text-[#0D72CB]')
                            : (isDark ? 'bg-white/[0.07] text-white/60' : 'bg-black/[0.05] text-[#525252]')"
                        >
                          {{ r.checked_in_at ? pick('Checked In', 'Sudah Hadir') : pick('Not Yet Here', 'Belum Hadir') }}
                        </span>
                      </div>
                    </div>
                    <div v-else class="py-8 text-center flex flex-col items-center gap-2">
                      <p class="text-[13px] font-medium" :class="isDark ? 'text-white/80' : 'text-[#111111]'">{{ pick('No guests yet', 'Belum ada tamu') }}</p>
                      <p class="text-[12px] max-w-[300px]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                        {{ pick('As soon as guests sign up or you add a walk-in, they will show up here.', 'Begitu tamu mendaftar atau kamu tambah tamu langsung, namanya akan muncul di sini.') }}
                      </p>
                    </div>
                  </div>
                </div>

              <!-- Guest Database Workspace -->
              <GuestDatabaseTable
                v-else-if="activeTab === 'guests'"
                :rows="rows"
                :pages="activeProjectPages"
                :campaign-title="campaignTitle"
                :show-campaign-column="false"
                :export-name="exportBaseName"
                :has-live-queue="hasLiveQueue"
                :has-menu-catalog="hasMenuWishlist"
                :event-config="selectedProject.event_config || selectedProject.pages?.[0]?.page_settings?.eventConfig"
                :page-id="selectedProject.id"
                :dark="isDark"
                :read-only="isHubViewer"
                :external-view="guestViewFilter"
                :approval-dispatch-mode="approvalDispatchMode"
                @view-change="guestViewFilter = $event"
                @updated="mergeRows"
                @removed="removeRows"
                @toast="toast"
              />

              <!-- Raffle Draw Workspace -->
              <RaffleDraw
                v-else-if="activeTab === 'raffle'"
                :rows="rows"
                :export-name="exportBaseName"
                :campaign-title="selectedProject.title"
                :dark="isDark"
                :approval-dispatch-mode="approvalDispatchMode"
                @updated="mergeRows"
                @toast="toast"
              />

              <!-- Live Menu Availability Board (F&B Campaigns with MenuCatalog Widget) -->
              <LiveMenuBoardPanel
                v-else-if="activeTab === 'menu'"
                :project-id="selectedProject.id"
                :campaign-title="campaignTitle"
                :pages="activeProjectPages"
                :dark="isDark"
                :read-only="isHubViewer"
                @toast="toast"
              />
            </template>
          </main>
      </div>

      <!-- Left Bottom Workspace Mode Switcher (Exact 1:1 Parity with EditorLeftDock: Design | Hub) -->
      <div
        class="editor-liquid-dock flex fixed left-[12px] sm:left-[16px] bottom-[16px] md:bottom-[20px] z-[60] select-none items-center p-[5px] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] font-sans"
        :class="isDark ? 'is-dark' : ''"
      >
        <div
          class="grid grid-cols-2 items-center p-[2px] rounded-full h-[40px]"
          :class="isDark ? 'bg-white/[0.06]' : 'bg-black/[0.045]'"
          role="tablist"
          aria-label="Project workspace mode"
        >
          <div class="relative flex items-center justify-center apple-dock-item !w-[84px] !h-[36px]">
            <span class="dock-tooltip is-align-left" :class="isDark ? 'is-dark' : ''">
              {{ pick('Design Studio · pages, pass & emails', 'Design Studio · halaman, tiket & email') }}
            </span>
            <router-link
              :to="editorHref"
              role="tab"
              aria-selected="false"
              class="group h-[36px] w-full rounded-full inline-flex items-center justify-center gap-[5px] text-[12px] font-medium tracking-[-0.01em] cursor-pointer apple-press transition-all duration-150 border-[0.5px] border-transparent"
              :class="isDark
                ? 'text-white/75 hover:text-white hover:bg-[#2d2d2d] active:bg-[#383838] hover:border-white/[0.14] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_6px_16px_rgba(0,0,0,0.48)]'
                : 'text-[#525252] hover:text-[#111111] hover:bg-[#ebebee] active:bg-[#e1e1e5] hover:border-black/10 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(0,0,0,0.10)]'"
            >
              <PenTool class="w-[13px] h-[13px] stroke-[1.8] transition-transform duration-200 group-hover:scale-105" />
              <span>{{ pick('Design', 'Desain') }}</span>
            </router-link>
          </div>

          <button
            type="button"
            role="tab"
            aria-selected="true"
            class="h-[36px] w-[84px] rounded-full inline-flex items-center justify-center gap-[5px] text-[12px] font-medium tracking-[-0.01em] cursor-default transition-all"
            :class="isDark
              ? 'bg-white text-[#09090b] shadow-[0_2px_10px_rgba(0,0,0,0.45)]'
              : 'bg-[#111111] text-white shadow-[0_2px_10px_rgba(0,0,0,0.18)]'"
          >
            <BarChart2 class="w-[13.5px] h-[13.5px] stroke-[1.75]" />
            <span>Hub</span>
          </button>
        </div>
      </div>

      <!-- Center Bottom Apple Liquid Glass Workspace & Door Dock (Mirrors Editor Center Dock 1:1) -->
      <div
        id="hub-workspace-nav"
        class="editor-liquid-dock hidden md:flex fixed left-1/2 -translate-x-1/2 bottom-[16px] md:bottom-[20px] z-[60] select-none items-center gap-[6px] p-[5px] font-sans"
        :class="isDark ? 'is-dark' : ''"
      >
        <!-- Workspace Segmented Tabs: Overview | Guests | Raffle -->
        <div
          class="inline-flex items-center p-[2px] rounded-full h-[40px]"
          :class="isDark ? 'bg-white/[0.06]' : 'bg-black/[0.045]'"
          role="tablist"
          aria-label="Campaign hub sections"
        >
          <button
            v-for="t in hubTabs"
            :id="`hub-tab-${t.id}`"
            :key="t.id"
            type="button"
            role="tab"
            :aria-selected="activeTab === t.id"
            @click="setTab(t.id)"
            class="h-[36px] px-[14px] rounded-full inline-flex items-center justify-center gap-[6px] text-[12px] font-medium tracking-[-0.01em] cursor-pointer transition-all whitespace-nowrap"
            :class="activeTab === t.id
              ? (isDark
                  ? 'bg-white text-[#09090b] shadow-[0_2px_10px_rgba(0,0,0,0.45)]'
                  : 'bg-[#111111] text-white shadow-[0_2px_10px_rgba(0,0,0,0.18)]')
              : (isDark
                  ? 'text-white/75 hover:text-white hover:bg-white/[0.08]'
                  : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.05]')"
          >
            <LayoutGrid v-if="t.id === 'overview'" class="w-[13.5px] h-[13.5px] stroke-[1.75]" />
            <Users v-else-if="t.id === 'guests'" class="w-[13.5px] h-[13.5px] stroke-[1.75]" />
            <UtensilsCrossed v-else-if="t.id === 'menu'" class="w-[13.5px] h-[13.5px] stroke-[1.75]" />
            <Sparkles v-else class="w-[13.5px] h-[13.5px] stroke-[1.75]" />
            <span>{{ t.shortLabel }}</span>
            <span
              v-if="t.badge !== undefined"
              class="text-[10.5px] tabular-nums px-1.5 py-[0.5px] rounded-full"
              :class="activeTab === t.id
                ? (isDark ? 'bg-black/15 text-[#09090b]' : 'bg-white/20 text-white')
                : (isDark ? 'bg-white/10 text-white/70' : 'bg-black/[0.07] text-[#525252]')"
            >{{ t.badge }}</span>
          </button>
        </div>

        <span class="w-[0.5px] h-[22px] mx-[2px]" :class="isDark ? 'bg-white/[0.14]' : 'bg-black/[0.11]'" />

        <!-- Quick Door Scanner & Gate Accounts Triggers -->
        <div class="relative flex items-center justify-center apple-dock-item !w-auto !h-[38px]">
          <span class="dock-tooltip" :class="isDark ? 'is-dark' : ''">
            {{ pick('Open Door Scanner ↗', 'Buka Door Scanner ↗') }}
          </span>
          <a
            :href="scannerHref"
            target="_blank"
            rel="noopener"
            class="group h-[36px] px-[12px] rounded-full inline-flex items-center gap-[6px] text-[12px] font-medium cursor-pointer apple-press transition-all border-[0.5px] border-transparent"
            :class="isDark
              ? 'text-white/85 hover:text-white hover:bg-[#2d2d2d] hover:border-white/[0.14]'
              : 'text-[#111111] hover:bg-white/85 hover:border-black/10 hover:shadow-[inset_0_1px_0_#ffffff,0_4px_12px_rgba(0,0,0,0.08)]'"
          >
            <ScanLine class="w-[14px] h-[14px] text-[#0D72CB] stroke-[1.9]" />
            <span>Scanner</span>
          </a>
        </div>

        <div v-if="!isHubViewer" class="relative flex items-center justify-center apple-dock-item !w-auto !h-[38px]">
          <span class="dock-tooltip is-align-right" :class="isDark ? 'is-dark' : ''">
            {{ pick('Door Staff & Access', 'Tim Pintu & Akses') }}
          </span>
          <button
            type="button"
            @click="gateOpen = true"
            class="group size-[36px] rounded-full inline-flex items-center justify-center cursor-pointer apple-press transition-all border-[0.5px] border-transparent"
            :class="isDark
              ? 'text-white/75 hover:text-white hover:bg-[#2d2d2d] hover:border-white/[0.14]'
              : 'text-[#525252] hover:text-[#111111] hover:bg-white/85 hover:border-black/10 hover:shadow-[inset_0_1px_0_#ffffff,0_4px_12px_rgba(0,0,0,0.08)]'"
            :aria-label="pick('Door Staff', 'Tim Pintu')"
          >
            <ShieldCheck class="w-[15px] h-[15px] stroke-[1.8]" />
          </button>
        </div>
      </div>

      <!-- Right Bottom Apple Liquid Glass Settings Dock (Exact 1:1 Pixel Parity with Design Mode ViewportControls) -->
      <div
        v-if="!isHubViewer && selectedProject"
        class="editor-liquid-dock hidden sm:flex fixed right-[12px] sm:right-[16px] md:right-[24px] bottom-[16px] md:bottom-[20px] z-[60] select-none items-center p-[5px] font-sans"
        :class="isDark ? 'is-dark' : ''"
      >
        <div class="flex items-center justify-center relative rounded-full shrink-0 size-[40px] apple-dock-item">
          <span v-if="!showRulesModal && !showProjectInfoModal" class="dock-tooltip is-align-right" :class="isDark ? 'is-dark' : ''">
            {{ pick('Campaign Settings', 'Pengaturan Campaign') }}
          </span>
          <button
            type="button"
            @click="switchRulesToProjectInfo"
            class="group flex items-center justify-center overflow-clip p-[8px] relative rounded-full shrink-0 size-[40px] apple-press cursor-pointer transition-all duration-200 border-[0.5px]"
            :class="(showRulesModal || showProjectInfoModal)
              ? (isDark
                  ? 'bg-[#363636] text-white border-white/[0.22] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_12px_rgba(0,0,0,0.45)]'
                  : 'bg-[#e3e3e6] text-[#111111] border-black/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_3px_10px_rgba(0,0,0,0.12)]')
              : (isDark
                  ? 'bg-transparent text-white/80 border-transparent hover:text-white hover:bg-[#2d2d2d] active:bg-[#383838] hover:border-white/[0.14]'
                  : 'bg-transparent text-[#2c2c2e] border-transparent hover:text-[#111111] hover:bg-[#ebebee] active:bg-[#e1e1e5] hover:border-black/10')"
            :aria-label="pick('Campaign Settings', 'Pengaturan Campaign')"
            :aria-pressed="showRulesModal || showProjectInfoModal"
          >
            <Settings
              class="w-[16.5px] h-[16.5px] stroke-[1.65] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              :class="(showRulesModal || showProjectInfoModal) ? 'rotate-90' : 'group-hover:rotate-45'"
            />
          </button>
        </div>
      </div>

      <!-- Security / Gate Access Drawer -->
      <GateAccessPanel
        v-if="gateOpen && selectedProject"
        :project-id="selectedProject.id"
        :project-title="selectedProject.title"
        :dark="isDark"
        @close="gateOpen = false"
        @toast="toast"
      />
    </template>

    <!-- Studio Toast -->
    <Transition name="hub-pop">
      <div
        v-if="toastMessage"
        class="fixed bottom-[24px] left-1/2 -translate-x-1/2 z-[90] backdrop-blur-2xl border-[0.5px] rounded-full px-4 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.18)] flex items-center gap-2.5 select-none max-w-[92vw]"
        :class="isDark ? 'bg-[#212121]/95 border-white/[0.12] text-white' : 'bg-white/95 border-black/[0.09] text-[#111111]'"
        role="status"
      >
        <div class="size-2 rounded-full bg-[#0D72CB] shrink-0" />
        <p class="font-sans text-[12px] font-medium">{{ toastMessage }}</p>
      </div>
    </Transition>

    <!-- Launchpad Campaign Search & Selection Modal (⌘K Command Palette) -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div
          v-if="isLaunchpadModalOpen"
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="isLaunchpadModalOpen = false"
        >
          <div
            class="studio-glass-modal w-full max-w-[500px] overflow-hidden flex flex-col animate-apple-pop"
            :class="isDark ? 'is-dark text-white' : 'text-black'"
          >
            <!-- Modal Header / Live Search Bar -->
            <div
              class="relative flex items-center px-4 h-[52px] border-b shrink-0"
              :class="isDark ? 'border-white/10' : 'border-black/10'"
            >
              <Search class="w-4 h-4 shrink-0 mr-3 text-neutral-400" />
              <input
                ref="launchpadModalInputRef"
                v-model="launchpadSearch"
                type="text"
                :placeholder="pick('Search campaigns…', 'Cari campaign…')"
                class="flex-1 h-full text-[13.5px] bg-transparent outline-none font-normal"
                :class="isDark ? 'text-white placeholder:text-neutral-500' : 'text-black placeholder:text-neutral-400'"
                @keydown.esc="isLaunchpadModalOpen = false"
                @keydown.enter.prevent="handleModalEnter"
              />
              <button
                type="button"
                @click="isLaunchpadModalOpen = false"
                class="editor-drawer-close apple-press"
                :class="isDark ? 'is-dark' : ''"
                :title="pick('Close (Esc)', 'Tutup (Esc)')"
              >
                <X class="w-3.5 h-3.5 stroke-[2]" />
              </button>
            </div>

            <!-- Campaign Results List -->
            <div
              class="max-h-[360px] overflow-y-auto p-1.5 divide-y"
              :class="isDark ? 'divide-white/10' : 'divide-black/[0.04]'"
            >
              <button
                v-for="p in filteredLaunchpadProjects"
                :key="p.id"
                type="button"
                @click="selectProjectAndEnter(p.id)"
                class="w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left rounded-[10px] transition-colors cursor-pointer group"
                :class="isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.04]'"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="size-1.5 rounded-full shrink-0" :class="statusDotClass(p.status)" />
                  <div class="flex flex-col min-w-0">
                    <span class="text-[13px] font-medium truncate" :class="isDark ? 'text-white' : 'text-[#111111]'">{{ p.title }}</span>
                    <span class="text-[11px] truncate opacity-50">{{ statusLabelOf(p.status) }} · {{ p.brand_slug }}/{{ p.slug }}</span>
                  </div>
                </div>
                <ArrowUpRight class="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 shrink-0" />
              </button>

              <div v-if="!filteredLaunchpadProjects.length" class="py-10 text-center text-[12.5px] opacity-50">
                {{ pick('No campaigns match "{q}"', 'Tidak ada campaign yang cocok dengan "{q}"', { q: launchpadSearch }) }}
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- What's New Modal -->
    <WhatsNewModal
      :is-open="showWhatsNewModal"
      :dark="isDark"
      @close="showWhatsNewModal = false"
    />

    <!-- Share & Invite Collaborators Modal (Exact EditorHeader Parity) -->
    <ShareCampaignModal
      :is-open="showShareModal"
      @close="showShareModal = false"
    />

    <!-- All Projects Modal -->
    <AllProjectsModal
      :is-open="showAllProjectsModal"
      :dark="isDark"
      @close="showAllProjectsModal = false"
      @select-project="handleSelectProjectFromModal"
    />

    <!-- Shared Campaign Settings: Rules & Gate Modal -->
    <CampaignRulesModal
      :is-open="showRulesModal"
      :page-id="selectedProjectId"
      :campaign-title="selectedProject?.title || ''"
      :rows="rows"
      :has-live-queue="hasLiveQueue"
      :campaign-goal="effectiveCampaignGoal"
      :pages="activeProjectPages"
      :initial-section="rulesModalSection"
      :can-switch-to-info="Boolean(selectedProject)"
      :dark="isDark"
      @close="showRulesModal = false"
      @switch-to-info="switchRulesToProjectInfo"
      @rules-updated="onRulesUpdated"
      @open-invited-list="showRulesModal = false; jumpToGuestFilter('invited')"
      @toast="toast"
    />

    <!-- Shared Campaign Settings: Project Info Modal (Available in both Design & Hub!) -->
    <ProjectInfoSettingsModal
      :is-open="showProjectInfoModal"
      :can-switch-to-rules="Boolean(selectedProject)"
      @close="showProjectInfoModal = false"
      @switch-to-rules="(sec) => { showProjectInfoModal = false; openCampaignRules(sec || 'door'); }"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  RefreshCw, ChevronLeft, ChevronsUpDown, Check, Copy, Search, AlertTriangle, ScanLine, ArrowUpRight,
  ShieldCheck, PenTool, BarChart2, X, User, LayoutGrid, Users, SlidersHorizontal, Sparkles, Settings, UtensilsCrossed
} from 'lucide-vue-next';
import GateAccessPanel from '../components/hub/GateAccessPanel.vue';
import NotificationsMenu from '../components/common/NotificationsMenu.vue';
import HeaderShareCapsule from '../components/editor/HeaderShareCapsule.vue';
import ShareCampaignModal from '../components/editor/Modals/ShareCampaignModal.vue';
import WhatsNewModal from '../components/modals/WhatsNewModal.vue';
import UserProfileModal from '../components/modals/UserProfileModal.vue';
import AllProjectsModal from '../components/modals/AllProjectsModal.vue';
import { FIGMA_ASSETS } from '../constants/figmaAssets.ts';
import { formatBuildVersion } from '../utils/buildVersion.ts';
import type { ProjectItem } from '../types/editor.ts';
import { useCampaignGuests } from '../components/hub/useCampaignGuests.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import { useAuthStore } from '../stores/authStore.ts';
import { useBrandStore } from '../stores/brandStore.ts';
import { useThemeStore } from '../stores/themeStore.ts';
import GuestDatabaseTable from '../components/hub/GuestDatabaseTable.vue';
import RaffleDraw from '../components/hub/RaffleDraw.vue';
import LiveMenuBoardPanel from '../components/hub/LiveMenuBoardPanel.vue';
import CampaignRulesModal, { type RulesSectionId } from '../components/hub/CampaignRulesModal.vue';
import ProjectInfoSettingsModal from '../components/editor/Modals/ProjectInfoSettingsModal.vue';
import {
  normalizeStatus, guestName, guestEmail, accessId,
  fetchQueueSettings, type CampaignRulesConfig
} from '../components/hub/hubUtils.ts';
import { resolveEffectiveCampaignGoal } from '../utils/campaignGoals.ts';
import { liveLinkFor, isProjectLive } from '../services/campaignLink.ts';
import { extractCampaignVipConfig, buildVipCampaignUrl } from '../utils/vipAccess.ts';
import { apiFetch } from '../services/apiClient.ts';
import { useI18n } from '../i18n/index.ts';

const { pick } = useI18n();

type TabId = 'overview' | 'guests' | 'raffle' | 'menu';
const TAB_IDS: TabId[] = ['overview', 'guests', 'raffle', 'menu'];

const showRulesModal = ref(false);
const showProjectInfoModal = ref(false);
const rulesModalSection = ref<RulesSectionId>('door');

function openCampaignRules(section: RulesSectionId = 'door') {
  rulesModalSection.value = section;
  showProjectInfoModal.value = false;
  showRulesModal.value = true;
}

async function switchRulesToProjectInfo() {
  if (selectedProject.value && editorStore.currentProjectId !== selectedProject.value.id) {
    if (!editorStore.userProjects.some(p => p.id === selectedProject.value?.id)) {
      await editorStore.loadProjects();
    }
    editorStore.openProjectById(selectedProject.value.id);
  }
  showRulesModal.value = false;
  showProjectInfoModal.value = true;
}

const guestViewFilter = ref<'all' | 'checked_in' | 'checked_out' | 'pending' | 'waitlist' | 'invited'>('all');

function jumpToGuestFilter(view: 'all' | 'checked_in' | 'checked_out' | 'pending' | 'waitlist' | 'invited') {
  activeTab.value = 'guests';
  guestViewFilter.value = view;
}

const route = useRoute();
const router = useRouter();
const editorStore = useEditorStore();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const themeStore = useThemeStore();

const showWhatsNewModal = ref(false);
const showUserProfileModal = ref(false);
const showAllProjectsModal = ref(false);
const showShareModal = ref(false);

function openShareModal() {
  if (selectedProject.value && editorStore.currentProjectId !== selectedProject.value.id) {
    editorStore.openProjectById(selectedProject.value.id);
  }
  showShareModal.value = true;
}

// Studio 2.0: Hub respects the user's chosen Light / Dark Studio theme (never hardcoded to superadmin!)
const isDark = computed(() => themeStore.isDark);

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

function statusLabelOf(status?: string): string {
  if (status === 'published' || status === 'approved') return pick('Live', 'Aktif');
  if (status === 'pending_review') return pick('In Review', 'Ditinjau');
  if (status === 'archived') return pick('Archived', 'Diarsipkan');
  return pick('Draft', 'Draft');
}

function statusDotClass(status?: string): string {
  if (status === 'published' || status === 'approved') return 'bg-[#0D72CB]';
  if (status === 'pending_review') return 'bg-amber-500';
  return isDark.value ? 'bg-white/35' : 'bg-neutral-400';
}

function handleOpenProjects() {
  showUserProfileModal.value = false;
  showAllProjectsModal.value = true;
}

function handleOpenWhatsNew() {
  showUserProfileModal.value = false;
  showWhatsNewModal.value = true;
}

function handleOpenSettings() {
  showUserProfileModal.value = false;
  router.push('/dev');
}

function handleAnalytics() {
  showUserProfileModal.value = false;
}

function handleSignOut() {
  showUserProfileModal.value = false;
  authStore.signOut();
  brandStore.setActiveBrand(null);
  router.push({ path: '/login', query: { from: 'signout' } });
}

function handleSelectProjectFromModal(project: ProjectItem) {
  showAllProjectsModal.value = false;
  selectProject(project.id);
}

const {
  rows, isLoading, isInitialLoad, loadError, lastSyncedAt,
  selectedProjectId, projects, selectedProject,
  campaignTitle, refresh: reload, mergeRows, removeRows
} = useCampaignGuests();

const isHubViewer = computed(() => editorStore.getEffectiveProjectRole(selectedProject.value) === 'viewer');

const activeProjectPages = computed(() => {
  if (selectedProject.value?.id && selectedProject.value.id === editorStore.currentProjectId && editorStore.pages?.length) {
    return editorStore.pages;
  }
  return selectedProject.value?.pages || [];
});

const effectiveCampaignGoal = computed(() => {
  if (!selectedProject.value) return 'ticketing';
  const explicitGoal = selectedProject.value.page_settings?.campaignGoal
    ?? activeProjectPages.value?.[0]?.page_settings?.campaignGoal;
  return resolveEffectiveCampaignGoal(explicitGoal, activeProjectPages.value).effective;
});

const approvalDispatchMode = ref<'confirm' | 'auto'>('confirm');
function onRulesUpdated(rules: CampaignRulesConfig) {
  approvalDispatchMode.value = rules?.approval?.dispatchMode === 'auto' ? 'auto' : 'confirm';
}

watch(selectedProjectId, async (pid) => {
  if (!pid) {
    approvalDispatchMode.value = 'confirm';
    return;
  }
  try {
    const qs = await fetchQueueSettings(pid);
    approvalDispatchMode.value = qs?.rules?.approval?.dispatchMode === 'auto' ? 'auto' : 'confirm';
  } catch {
    approvalDispatchMode.value = 'confirm';
  }
}, { immediate: true });
const isCampaignLive = computed(() => isProjectLive(selectedProject.value));
const isCampaignPending = computed(() => selectedProject.value?.status === 'pending_review');
const isCampaignDraft = computed(() =>
  Boolean(selectedProject.value) && !isCampaignLive.value && !isCampaignPending.value
);

const selectedBuildVersion = computed(() => formatBuildVersion(selectedProject.value));

const mergedStatusLabel = computed(() => {
  if (loadError.value) return pick('Offline', 'Terputus');
  if (isLoading.value) return pick('Updating…', 'Memperbarui…');
  if (isCampaignDraft.value) return pick('Draft · {v}', 'Draft · {v}', { v: selectedBuildVersion.value });
  if (isCampaignPending.value) return pick('In Review · {v}', 'Ditinjau · {v}', { v: selectedBuildVersion.value });
  return pick('Live {v} · {time}', 'Aktif {v} · {time}', { v: selectedBuildVersion.value, time: lastSyncedLabel.value });
});

const mergedStatusDotClass = computed(() => {
  if (loadError.value) return 'bg-rose-500';
  if (isCampaignLive.value) return 'bg-[#0D72CB]';
  if (isCampaignPending.value) return 'bg-amber-500';
  return isDark.value ? 'bg-white/40' : 'bg-neutral-400';
});

const mergedStatusTintClass = computed(() => {
  if (loadError.value) {
    return isDark.value ? '!text-rose-200 !border-rose-500/35' : '!text-rose-700 !border-rose-300';
  }
  if (isCampaignLive.value) {
    return isDark.value ? '!text-[#76B8F1]' : '!text-[#0D72CB]';
  }
  if (isCampaignPending.value) {
    return isDark.value ? '!text-amber-300' : '!text-amber-700';
  }
  return '';
});

const publicCampaignUrl = computed(() => {
  if (!selectedProject.value) return '';
  return liveLinkFor(selectedProject.value);
});

const vipAccessConfig = computed(() =>
  extractCampaignVipConfig(activeProjectPages.value, selectedProject.value?.widget_tree)
);

const vipCampaignUrl = computed(() => {
  if (!vipAccessConfig.value.enabled || !vipAccessConfig.value.token || !publicCampaignUrl.value) return '';
  return buildVipCampaignUrl(publicCampaignUrl.value, vipAccessConfig.value.token);
});

const copiedPublicLink = ref(false);
let copiedLinkTimer: ReturnType<typeof setTimeout> | null = null;

function copyPublicCampaignUrl() {
  if (!publicCampaignUrl.value) return;
  try {
    navigator.clipboard?.writeText(publicCampaignUrl.value).catch(() => {});
  } catch { /* ignore */ }
  copiedPublicLink.value = true;
  toast(pick('Sign-up link copied.', 'Tautan pendaftaran disalin.'));
  if (copiedLinkTimer) clearTimeout(copiedLinkTimer);
  copiedLinkTimer = setTimeout(() => { copiedPublicLink.value = false; }, 1800);
}

const copiedVipLink = ref(false);
const regeneratingVipLink = ref(false);
let copiedVipTimer: ReturnType<typeof setTimeout> | null = null;

function copyVipCampaignUrl() {
  if (!vipCampaignUrl.value) return;
  try {
    navigator.clipboard?.writeText(vipCampaignUrl.value).catch(() => {});
  } catch { /* ignore */ }
  copiedVipLink.value = true;
  toast(pick('Private VIP invite link copied.', 'Tautan undangan VIP disalin.'));
  if (copiedVipTimer) clearTimeout(copiedVipTimer);
  copiedVipTimer = setTimeout(() => { copiedVipLink.value = false; }, 1800);
}

async function regenerateHubVipToken() {
  const pid = selectedProject.value?.id;
  if (!pid || regeneratingVipLink.value) return;
  const confirmed = typeof window !== 'undefined'
    ? window.confirm(pick(
        'Generate a new VIP link? Anyone using the previous VIP link will be treated as a Public guest.',
        'Buat tautan VIP baru? Tamu yang membuka tautan VIP lama akan masuk sebagai tamu Umum.'
      ))
    : true;
  if (!confirmed) return;

  regeneratingVipLink.value = true;
  try {
    const res = await apiFetch(`/api/pages/${encodeURIComponent(pid)}/vip-token/regenerate`, {
      method: 'POST'
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json?.success && json?.data) {
      editorStore.applyServerProject(json.data);
      const nextUrl = buildVipCampaignUrl(publicCampaignUrl.value, json.vip_token || '');
      if (nextUrl) {
        try { navigator.clipboard?.writeText(nextUrl).catch(() => {}); } catch { /* ignore */ }
      }
      toast(pick('New VIP link generated & copied.', 'Tautan VIP baru dibuat & disalin.'));
    } else {
      toast(json?.error || pick('Could not regenerate VIP link.', 'Gagal membuat ulang tautan VIP.'));
    }
  } catch {
    toast(pick('Could not regenerate VIP link.', 'Gagal membuat ulang tautan VIP.'));
  } finally {
    regeneratingVipLink.value = false;
  }
}

const nowTick = ref(Date.now());
const activeTab = ref<TabId>(TAB_IDS.includes(route.query.tab as TabId) ? (route.query.tab as TabId) : 'overview');

/* ---------- Launchpad (Pre-Hub State & ⌘K Quick Switcher) ---------- */
const isLaunchpadModalOpen = ref(false);
const launchpadSearch = ref('');
const launchpadModalInputRef = ref<HTMLInputElement | null>(null);

const filteredLaunchpadProjects = computed(() => {
  const q = launchpadSearch.value.trim().toLowerCase();
  if (!q) return projects.value;
  return projects.value.filter(p =>
    p.title.toLowerCase().includes(q) ||
    (p.slug || '').toLowerCase().includes(q) ||
    (p.brand_slug || '').toLowerCase().includes(q)
  );
});

function openLaunchpadModal() {
  isLaunchpadModalOpen.value = true;
  launchpadSearch.value = '';
  nextTick(() => {
    launchpadModalInputRef.value?.focus();
  });
}

function handleModalEnter() {
  if (filteredLaunchpadProjects.value.length) {
    selectProjectAndEnter(filteredLaunchpadProjects.value[0].id);
  }
}

function selectProjectAndEnter(id: string) {
  selectedProjectId.value = id;
  isLaunchpadModalOpen.value = false;
  launchpadSearch.value = '';
  router.replace({ query: { ...route.query, project: id } });
}

function selectProject(id: string) {
  selectProjectAndEnter(id);
}

/* ---------- Editor, Publish & Scanner URLs ---------- */
const editorHref = computed(() => {
  if (!selectedProject.value) return '/editor';
  return `/editor/${selectedProject.value.brand_slug}/${selectedProject.value.id}`;
});

const publishHref = computed(() => {
  if (!selectedProject.value) return '/editor';
  return `${editorHref.value}?review=1`;
});

const scannerHref = computed(() => {
  return router.resolve({
    path: '/hub/scanner',
    query: selectedProjectId.value ? { project: selectedProjectId.value } : {}
  }).href;
});

const exportBaseName = computed(() => {
  const base = selectedProject.value ? `${selectedProject.value.brand_slug}-${selectedProject.value.slug}` : 'campaign';
  return base.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase();
});

/* ---------- Live HUD Metrics ---------- */
const checkedInCount = computed(() => rows.value.filter(r => r.checked_in_at).length);
const checkedInPct = computed(() => rows.value.length ? Math.round((checkedInCount.value / rows.value.length) * 100) : 0);
const pendingArrivalCount = computed(() => Math.max(0, rows.value.length - checkedInCount.value));
const waitlistedCount = computed(() => rows.value.filter(r => normalizeStatus(r.status) === 'waitlisted').length);
const todayRegisteredCount = computed(() => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const cutoff = startOfToday.getTime();
  return rows.value.filter(r => new Date(r.created_at).getTime() >= cutoff).length;
});

/* ---------- Live Queue Detection ---------- */
function projectHasLiveQueue(p?: ProjectItem | null): boolean {
  if (!p) return false;
  if (p.id === editorStore.currentProjectId && editorStore.pages?.length) {
    if (editorStore.pages.some(pg => pg.widget_tree?.some(w => w.type === 'LiveQueuePass'))) {
      return true;
    }
  }
  const trees = [p.widget_tree || [], ...(p.pages || []).map(pg => pg.widget_tree || [])];
  for (const tree of trees) {
    if (tree.some(w => w.type === 'LiveQueuePass')) {
      return true;
    }
  }
  return false;
}

const hasLiveQueue = computed(() => {
  if (selectedProject.value) {
    return projectHasLiveQueue(selectedProject.value);
  }
  return false;
});

function projectHasMenuCatalog(p?: ProjectItem | null): boolean {
  if (!p) return false;
  if (p.id === editorStore.currentProjectId && editorStore.pages?.length) {
    if (editorStore.pages.some(pg => pg.widget_tree?.some(w => w.type === 'MenuCatalog' && !w.isHidden))) {
      return true;
    }
  }
  const trees = [p.widget_tree || [], ...(p.pages || []).map(pg => pg.widget_tree || [])];
  for (const tree of trees) {
    if (tree.some(w => w.type === 'MenuCatalog' && !w.isHidden)) {
      return true;
    }
  }
  return false;
}

const hasMenuCatalog = computed(() => {
  if (selectedProject.value) {
    return projectHasMenuCatalog(selectedProject.value);
  }
  return false;
});

const hasMenuWishlist = computed(() => {
  const pages = activeProjectPages.value || [];
  return pages.some(p => (p?.widget_tree || []).some(w => !w.isHidden && w.type === 'MenuCatalog' && w.props?.wishlistEnabled === true));
});

const hubTabs = computed(() => {
  const base = [
    { id: 'overview' as TabId, label: pick('Overview', 'Ringkasan'), shortLabel: pick('Overview', 'Ringkasan'), badge: undefined as number | undefined },
    { id: 'guests' as TabId, label: pick('Guest List', 'Daftar Tamu'), shortLabel: pick('Guests', 'Tamu'), badge: rows.value.length as number | undefined }
  ];
  if (hasMenuCatalog.value) {
    base.push({ id: 'menu' as TabId, label: pick('Live Menu', 'Menu Live'), shortLabel: pick('Menu', 'Menu'), badge: undefined });
  }
  base.push({ id: 'raffle' as TabId, label: pick('Raffle Draw', 'Undian'), shortLabel: pick('Raffle', 'Undian'), badge: undefined });
  return base;
});

const lastSyncedLabel = computed(() => {
  if (!lastSyncedAt.value) return pick('now', 'baru saja');
  const secs = Math.max(0, Math.round((nowTick.value - lastSyncedAt.value) / 1000));
  if (secs < 5) return pick('just now', 'baru saja');
  if (secs < 60) return pick('{n}s ago', '{n} dtk lalu', { n: secs });
  return pick('{n}m ago', '{n} mnt lalu', { n: Math.round(secs / 60) });
});

async function refresh(manual = false) {
  const count = await reload();
  if (manual && count !== null) toast(pick('Updated {n} guests.', '{n} data tamu diperbarui.', { n: count }));
}

const gateOpen = ref(false);

function setTab(id: TabId) {
  activeTab.value = id;
}

const toastMessage = ref('');
let toastTimer: ReturnType<typeof setTimeout> | null = null;
function toast(msg: string) {
  toastMessage.value = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastMessage.value = ''), 2800);
}

watch([activeTab, selectedProjectId], ([tab, project]) => {
  if (!project) return;
  const query: Record<string, string> = { project, tab };
  router.replace({ query });
});

function handleGlobalKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (isLaunchpadModalOpen.value) {
      isLaunchpadModalOpen.value = false;
    } else {
      openLaunchpadModal();
    }
  } else if (e.key === 'Escape') {
    if (isLaunchpadModalOpen.value) isLaunchpadModalOpen.value = false;
  }
}

let tickTimer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  if (route.query.tab === 'scanner') {
    router.replace({ path: '/hub/scanner', query: route.query.project ? { project: String(route.query.project) } : {} });
    return;
  }
  // Backwards compatibility: legacy ?tab=queue links open Campaign Settings modal directly
  if (route.query.tab === 'queue') {
    activeTab.value = 'overview';
    showRulesModal.value = true;
  }
  const initialFilter = String(route.query.filter || '');
  if (initialFilter === 'all' || initialFilter === 'checked_in' || initialFilter === 'checked_out' || initialFilter === 'pending' || initialFilter === 'waitlist' || initialFilter === 'invited') {
    guestViewFilter.value = initialFilter;
  }
  document.title = 'Campaign Hub | 707 Design Studio';
  window.addEventListener('keydown', handleGlobalKeydown);
  tickTimer = setInterval(() => (nowTick.value = Date.now()), 5000);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
  if (tickTimer) clearInterval(tickTimer);
  if (toastTimer) clearTimeout(toastTimer);
  if (copiedLinkTimer) clearTimeout(copiedLinkTimer);
});
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { scrollbar-width: none; }

.hub-fade-enter-active, .hub-fade-leave-active {
  transition: opacity 0.18s ease;
}
.hub-fade-enter-from, .hub-fade-leave-to {
  opacity: 0;
}

.hub-shimmer {
  background: linear-gradient(90deg, #ffffff 0%, #f0f0f2 40%, #ffffff 80%);
  background-size: 200% 100%;
  animation: hub-shimmer 1.4s ease-in-out infinite;
}
@keyframes hub-shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: -100% 0; }
}

.hub-pop-enter-active, .hub-pop-leave-active {
  transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.hub-pop-enter-from, .hub-pop-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.98);
}
</style>
