<template>
  <div
    class="dev-shell h-screen w-screen overflow-hidden flex flex-col justify-between font-sans relative select-none hub-root transition-colors duration-300"
    :class="isDark ? 'is-dark bg-[#08080a] text-white' : 'is-light bg-[#eceef2] text-[#0b1220]'"
    data-name="707 Dev Portal"
  >
    
    <!-- 1. Main Header: Landing Minimal Header on /dev Home, Exact CampaignHub 2.0 Header on Subroutes -->
    <header 
      class="w-full h-[48px] px-[24px] flex items-center justify-between shrink-0 z-40 transition-colors duration-200 select-none"
      :class="currentTab
        ? (isDark
          ? 'sticky top-0 bg-[#181818]/90 text-[#f5f5f5] backdrop-blur-xl'
          : 'sticky top-0 bg-[#F2F2F2]/90 text-[#111111] backdrop-blur-xl')
        : 'absolute top-0 left-0 right-0 bg-transparent'"
      data-name="Header"
    >
      <!-- Left: CampaignHub-style Back + Section Title + Status/Sync Pill on Subroutes; Logo + Dev Badge on /dev Home -->
      <div v-if="currentTab" class="flex items-center gap-[8px] sm:gap-[10px] min-w-0 flex-1 mr-3">
        <button
          type="button"
          @click="router.push('/dev')"
          class="size-[28px] -ml-1 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 apple-press border-0 bg-transparent"
          :class="isDark ? 'text-[#a3a3a3] hover:text-white hover:bg-white/[0.09]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.06]'"
          :title="pick('Back to Admin Home (ESC)', 'Kembali ke Beranda Admin (ESC)')"
        >
          <ChevronLeft class="w-4 h-4 stroke-[1.75]" />
        </button>

        <span
          class="font-sans text-[13.5px] font-normal tracking-[-0.015em] truncate max-w-[160px] sm:max-w-[300px]"
          :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
        >
          {{ isGovernanceTab ? pick('Brands & Access', 'Brand & Akses') : subrouteMeta.title }}
        </span>

        <span
          class="text-[11px] shrink-0"
          :class="isDark ? 'text-white/25' : 'text-black/20'"
          aria-hidden="true"
        >·</span>

        <!-- Unified Status & Sync Pill (Exact CampaignHubView Liquid Glass Token) -->
        <button
          type="button"
          @click="handleRefreshDevData"
          class="editor-glass-btn inline-flex items-center gap-1.5 h-[26px] px-2.5 rounded-full text-[11.5px] font-medium cursor-pointer apple-press shrink-0 group"
          :class="isDark ? 'is-dark' : ''"
          :title="pick('Click to refresh live data', 'Klik untuk muat ulang data')"
        >
          <span
            class="size-[5.5px] rounded-full shrink-0"
            :class="subrouteStatusPill.dotClass"
          />
          <span class="tabular-nums whitespace-nowrap">{{ subrouteStatusPill.label }}</span>
          <RefreshCw
            class="w-3 h-3 shrink-0 transition-opacity"
            :class="isRefreshingDev ? 'animate-spin opacity-100' : 'opacity-50 group-hover:opacity-100'"
          />
        </button>
      </div>

      <div v-else class="flex items-center gap-[10px] h-[20px]" data-name="Logo">
        <router-link to="/dev" class="h-[18px] relative shrink-0 flex items-center cursor-pointer hover:opacity-85 transition-opacity" title="707 Design Studio">
          <img 
            :src="FIGMA_ASSETS.logoDesignStudio" 
            alt="707 Design Studio" 
            class="h-[18px] w-auto object-contain pointer-events-none transition-[filter] duration-200"
            :class="isDark ? 'brightness-0 invert' : ''"
          />
        </router-link>
        <span
          class="inline-flex items-center px-[6px] py-[2px] rounded-[5px] text-[10px] font-mono font-medium leading-none whitespace-nowrap select-none transition-colors"
          :class="isDark
            ? 'bg-white/[0.09] border border-white/[0.14] text-white/90'
            : 'bg-black/[0.06] border border-black/[0.09] text-[#333333]'"
        >
          {{ pick('Admin', 'Admin') }}
        </span>
      </div>

      <!-- Right: Contextual Glass Action (on Subroutes) + Notifications & Profile Icon (Exact CampaignHub Spacing) -->
      <div
        class="flex items-center shrink-0"
        :class="currentTab ? 'gap-[10px] sm:gap-[14px]' : 'gap-[24px]'"
        data-name="Icons Container"
      >
        <button
          v-if="currentTab"
          type="button"
          @click="showSetupModal = true"
          class="editor-glass-btn hidden sm:inline-flex items-center justify-center gap-1.5 h-[30px] px-[12px] sm:px-[14px] rounded-full text-[12px] font-medium cursor-pointer apple-press"
          :class="isDark ? 'is-dark' : ''"
        >
          <Plus class="w-3.5 h-3.5 opacity-75" />
          <span class="whitespace-nowrap">{{ pick('New Project', 'Proyek Baru') }}</span>
        </button>

        <!-- Bell Notification Icon -->
        <NotificationsMenu v-if="authStore.isAuthenticated" :dark="isDark" />

        <!-- Minimal Profile / User Icon (Exact 22px Monogram matching CampaignHubView) -->
        <div class="relative flex items-center">
          <button 
            @click="showUserProfileModal = !showUserProfileModal"
            class="relative size-[24px] flex items-center justify-center apple-press cursor-pointer hover:opacity-80 transition-opacity border-0 border-none outline-none bg-transparent shadow-none p-0 shrink-0 group"
            :class="isDark ? 'text-white' : 'text-[#111111]'"
            :title="pick('Admin Profile', 'Profil Admin')"
          >
            <div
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
                :class="currentTab
                  ? (isDark ? 'border-[#181818]' : 'border-[#F2F2F2]')
                  : (isDark ? 'border-[#08080a]' : 'border-[#eceef2]')"
              />
            </div>
          </button>

          <!-- Anchored UserProfileModal -->
          <UserProfileModal
            v-if="authStore.isAuthenticated"
            :is-open="showUserProfileModal"
            :dark="isDark"
            @close="showUserProfileModal = false"
            @open-analytics="handleAnalytics"
            @open-settings="showUserProfileModal = false"
            @open-projects="handleOpenProjects"
            @open-whats-new="handleOpenWhatsNew"
            @sign-out="handleSignOut"
          />
        </div>
      </div>
    </header>

    <!-- 2. Superadmin Command Home: Full-Screen Open Swiss Editorial + Pure 707 Blue Aura (Global px-[24px] Padding) -->
    <main 
      v-if="!currentTab"
      class="relative flex-1 w-full h-full overflow-hidden flex flex-col justify-between px-[24px] pt-[112px] pb-[128px] select-none"
      data-name="Main Content Container"
    >
      <!-- Full-Bleed Soft Living 707 Blue Aura (Continuous Smooth Ambient Motion) -->
      <div class="dev-aura-stage" aria-hidden="true">
        <div class="dev-aura-blob dev-aura-cobalt" />
        <div class="dev-aura-blob dev-aura-cyan" />
        <div class="dev-aura-blob dev-aura-sapphire" />
      </div>
      <div class="dev-aura-veil" aria-hidden="true" />
      <div class="dev-aura-grain" aria-hidden="true" />

      <!-- Row 1: Upper-Left Dynamic Editorial Display Headline (64px below 48px Header, always 2 Medium lines) -->
      <div class="relative z-10 flex flex-col items-start max-w-[920px]">
        <h1 class="dev-hero-title font-707 text-[40px] sm:text-[54px] md:text-[64px] lg:text-[72px] font-medium tracking-[-0.042em] leading-[1.02]">
          <span class="block">{{ adaptiveDevGreeting.line1 }}</span>
          <span class="block">{{ adaptiveDevGreeting.line2 }}</span>
        </h1>

        <div class="mt-4 sm:mt-5 flex items-center gap-2.5">
          <p class="text-[14.5px] sm:text-[16px] font-normal leading-[1.45] tracking-[-0.01em] dev-ink-secondary">
            {{ pick('Studio Control', 'Kontrol Studio') }}
          </p>
          <button
            type="button"
            @click="showWhatsNewModal = true"
            class="inline-flex items-center px-[7px] py-[2.5px] rounded-[5px] text-[10.5px] font-sans font-medium leading-none whitespace-nowrap cursor-pointer transition-colors apple-press"
            :class="isDark
              ? 'bg-white/[0.10] hover:bg-white/[0.16] border border-white/[0.14] text-white/85'
              : 'bg-black/[0.06] hover:bg-black/[0.11] border border-black/[0.09] text-[#222222]'"
            :title="pick('What\'s new in Design Studio 2.0', 'Yang baru di Design Studio 2.0')"
          >
            2.0
          </button>
        </div>

        <!-- Primary Hero Action (Largest 48px Apple Liquid Glass Pill + Animated 707 Blue Outline Sheen) + Triage Links -->
        <div class="mt-7 flex flex-wrap items-center gap-5">
          <button
            type="button"
            @click="showSetupModal = true"
            class="dev-hero-glass-btn relative inline-flex items-center justify-center gap-2 h-[48px] px-6 rounded-full text-[14px] font-medium tracking-[-0.015em] cursor-pointer outline-none select-none"
          >
            <span class="dev-glass-rim" aria-hidden="true" />
            <span class="dev-hero-sheen-track" aria-hidden="true">
              <FocusBlueSheenBorder
                :active="true"
                :radius="999"
                :loop="true"
                :loop-duration-ms="3200"
                :stroke-width="1.85"
              />
            </span>
            <Plus class="relative z-10 w-4 h-4 stroke-[2]" />
            <span class="relative z-10">{{ pick('New Project', 'Proyek Baru') }}</span>
          </button>

          <button
            v-if="pendingProjects.length > 0"
            type="button"
            @click="router.push('/dev/review')"
            class="dev-triage-link group inline-flex items-center gap-2 text-[12.5px] font-medium cursor-pointer bg-transparent border-0 p-0 transition-opacity"
          >
            <span class="size-[6px] rounded-full bg-[#0D72CB] shadow-[0_0_8px_rgba(13,114,203,0.6)]" />
            <span>
              {{
                pendingProjects.length === 1
                  ? pick('1 campaign awaiting review', '1 kampanye menunggu review')
                  : pick('{n} campaigns awaiting review', '{n} kampanye menunggu review', { n: pendingProjects.length })
              }}
            </span>
            <ArrowRight class="w-3.5 h-3.5 stroke-[1.9] transition-transform duration-200 group-hover:translate-x-[3px]" />
          </button>

          <button
            v-if="pendingUsers.length > 0"
            type="button"
            @click="router.push('/dev/requests')"
            class="dev-triage-link group inline-flex items-center gap-2 text-[12.5px] font-medium cursor-pointer bg-transparent border-0 p-0 transition-opacity"
          >
            <span class="size-[6px] rounded-full bg-sky-400" />
            <span>
              {{
                pendingUsers.length === 1
                  ? pick('1 access request', '1 permintaan akses')
                  : pick('{n} access requests', '{n} permintaan akses', { n: pendingUsers.length })
              }}
            </span>
            <ArrowRight class="w-3.5 h-3.5 stroke-[1.9] transition-transform duration-200 group-hover:translate-x-[3px]" />
          </button>
        </div>
      </div>

      <!-- Row 2: Bottom Full-Width Open Swiss Grid with Apple Liquid Glass Menu Cards -->
      <nav
        aria-label="Dev Portal Navigation"
        class="relative z-10 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(84px,0.55fr)_repeat(4,minmax(0,1fr))] gap-4 xl:gap-5 items-stretch pt-4"
      >
        <!-- Iconic Swiss Asterisk Anchor Column -->
        <div class="hidden lg:flex flex-col justify-between py-2 pr-3" aria-hidden="true">
          <svg
            viewBox="0 0 36 36"
            fill="none"
            class="size-[36px] dev-asterisk transition-transform duration-500 ease-out"
            :style="asteriskStyle"
          >
            <g stroke="currentColor" stroke-width="5.2" stroke-linecap="butt">
              <line x1="18" y1="3" x2="18" y2="33" />
              <line x1="5" y1="10.5" x2="31" y2="25.5" />
              <line x1="31" y1="10.5" x2="5" y2="25.5" />
            </g>
          </svg>
          <div class="flex flex-col gap-2.5">
            <div class="h-[1px] w-full dev-hairline" />
            <span class="text-[11px] font-mono tracking-[0.04em] dev-ink-meta">2026</span>
          </div>
        </div>

        <!-- 4 Apple Liquid Glass Menu Cards -->
        <button
          v-for="(item, idx) in devMenuItems"
          :key="item.id"
          type="button"
          class="dev-nav-col dev-liquid-card group relative text-left flex flex-col justify-between gap-7 sm:gap-9 rounded-[24px] p-5 sm:p-6 overflow-hidden cursor-pointer outline-none"
          @click="handleDevMenuAction(item.id)"
          @mouseenter="hoveredNavIdx = idx"
          @mouseleave="hoveredNavIdx = null"
          @focus="hoveredNavIdx = idx"
          @blur="hoveredNavIdx = null"
        >
          <!-- Optical Diagonal Specular Rim (Apple Liquid Glass) -->
          <span class="dev-glass-rim" aria-hidden="true" />

          <!-- Card Top: Title + Live Count Pill -->
          <div class="relative z-10 flex flex-col gap-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[15px] sm:text-[16px] font-medium tracking-[-0.018em] leading-[1.25] dev-ink-primary">
                {{ item.title }}
              </span>
              <span
                class="inline-flex items-center justify-center min-w-[22px] h-[20px] px-1.5 rounded-full text-[10.5px] font-medium tabular-nums leading-none shrink-0 transition-colors"
                :class="item.alert
                  ? 'bg-[#0D72CB] text-white shadow-[0_2px_10px_rgba(13,114,203,0.45)]'
                  : 'dev-count-pill'"
              >
                {{ item.badge }}
              </span>
            </div>
            <p class="text-[12.5px] sm:text-[13px] leading-[1.45] dev-ink-secondary">
              {{ item.subtitle }}
            </p>
          </div>

          <!-- Card Bottom Baseline: Micro Label + Glide Arrow (Divider-Free) -->
          <div class="relative z-10 flex items-center justify-between gap-2 text-[11px] sm:text-[11.5px] dev-ink-meta transition-colors">
            <span class="truncate">{{ item.footerMeta }}</span>
            <ArrowRight class="w-3.5 h-3.5 stroke-[1.75] shrink-0 transition-transform duration-300 group-hover:translate-x-[4px]" />
          </div>
        </button>
      </nav>
    </main>

    <!-- 3. Full-Page Sub-Route Workspaces (Exact CampaignHub 2.0 Global 24px Padding & Fit-to-Screen Lock) -->
    <main 
      v-else
      class="dev-subroute-main flex-1 w-full select-none px-[24px] pt-[12px] md:pt-[14px] relative font-sans font-normal tracking-normal"
      :class="[
        isDark ? 'dev-subroute-dark' : 'dev-subroute-light-native',
        'overflow-y-auto md:overflow-hidden flex flex-col pb-[20px]'
      ]"
      data-name="Subroute Workspace Container"
    >
      <div class="w-full flex flex-col flex-1 min-h-0 gap-4">
        
        <!-- Frameless Page Header Row for Governance Tabs (ReviewQueueWorkbench renders its own exact CampaignHub header row) -->
        <div
          v-if="currentTab !== 'review'"
          class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1"
        >
          <div class="min-w-0">
            <h2
              class="text-[20px] font-medium tracking-[-0.02em] leading-tight"
              :class="isDark ? 'text-white' : 'text-[#111111]'"
            >
              {{ subrouteMeta.title }}
            </h2>
            <p
              class="text-[12px] mt-1 truncate"
              :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'"
            >
              {{ subrouteMeta.description }}
            </p>
          </div>

          <!-- Instant Governance Tab Switcher (Exact CampaignHub Segmented Track) -->
          <nav
            v-if="isGovernanceTab"
            class="studio-segmented-track self-start sm:self-auto shrink-0"
            :class="isDark ? 'is-dark' : ''"
            role="tablist"
            aria-label="Governance sections"
          >
            <button
              v-for="tab in governanceTabs"
              :key="tab.id"
              type="button"
              role="tab"
              :aria-selected="currentTab === tab.id"
              @click="router.push(tab.route)"
              class="studio-segmented-tab h-[30px] px-3.5 text-[12px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              :class="[isDark ? 'is-dark' : '', currentTab === tab.id ? 'is-active' : '']"
            >
              <span>{{ tab.label }}</span>
              <span
                v-if="tab.alert"
                class="size-[5.5px] rounded-full bg-[#0D72CB]"
              />
              <span v-else class="text-[10.5px] opacity-65 tabular-nums">{{ tab.count }}</span>
            </button>
          </nav>
        </div>

        <!-- SUBROUTE 1: REVIEW WORKBENCH (100% Campaign Hub 2.0 Style + Split-Pane Live Preview & Audit) -->
        <ReviewQueueWorkbench
          v-if="currentTab === 'review'"
          :dark="isDark"
          :projects="editorStore.projects"
          :brands="brandStore.brands"
          @inspect="handleInspectProject"
        />

        <!-- SUBROUTE 2: BRAND WORKSPACES (100% Campaign Hub 2.0 + Rules Master–Detail Layout) -->
        <BrandsWorkbench
          v-if="currentTab === 'brands'"
          :dark="isDark"
          :brands="brandStore.brands"
          :projects="editorStore.projects"
          :users="authStore.users"
          :pending-requests-count="pendingUsers.length"
          @add-brand="showAddBrandModal = true"
          @open-team="handleAddPicForBrand"
          @open-campaigns="openBrandProjectsModal"
          @open-requests="router.push('/dev/requests')"
        />

        <!-- SUBROUTE 3: USER REQUESTS (100% Campaign Hub 2.0 + Rules Master–Detail Layout) -->
        <UserRequestsWorkbench
          v-else-if="currentTab === 'requests'"
          :dark="isDark"
          :users="authStore.users"
          :brands="brandStore.brands"
          @reset-password="openPasswordModal"
        />

        <!-- SUBROUTE 3: FOUNDRY -->
        <div v-else-if="currentTab === 'foundry'" class="flex flex-col gap-6">
          <!-- Filter & Action Toolbar -->
          <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-2 overflow-x-auto pb-1">
              <button 
                v-for="cat in ['all', 'raffle', 'rsvp', 'hype_drop', 'lookbook', 'pass']" 
                :key="cat"
                @click="selectedFoundryCategory = cat"
                :class="selectedFoundryCategory === cat ? 'bg-white text-black font-semibold' : 'bg-[#141414] text-neutral-400 hover:text-white border border-white/10'"
                class="px-3 py-1.5 rounded-[8px] text-[11.5px] uppercase tracking-wider transition-all cursor-pointer border-none whitespace-nowrap"
              >
                {{ formatCategoryLabel(cat) }}
              </button>
            </div>

            <button 
              type="button" 
              @click="openBuildTemplateModal" 
              class="h-[36px] px-3.5 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none flex items-center gap-1.5 apple-press shadow-xs font-semibold shrink-0"
            >
              <Plus class="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{{ pick('New Template', 'Template Baru') }}</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <div 
              v-for="tpl in filteredFoundryTemplates" 
              :key="tpl.id"
              class="bg-[#141414] rounded-[16px] border border-white/10 p-5 flex flex-col justify-between gap-5 shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:border-white/20 transition-all"
            >
              <div class="flex flex-col gap-2.5">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] uppercase px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/10 font-medium">
                    {{ formatCategoryLabel(tpl.category || 'raffle') }}
                  </span>
                  <span 
                    class="text-[9.5px] px-1.5 py-0.5 rounded border uppercase font-medium"
                    :class="tpl.status === 'published' ? 'bg-moss-950/60 text-moss-300 border-moss-700/50' : 'bg-white/[0.06] text-neutral-400 border-white/10'"
                  >
                    {{ tpl.status === 'draft' ? pick('Draft', 'Draf') : pick('Published', 'Tayang') }}
                  </span>
                </div>

                <h3 class="text-[17px] font-medium text-white">{{ tpl.name }}</h3>
                <p class="text-[12.5px] text-neutral-400 font-light line-clamp-2">
                  {{ tpl.description || pick('Ready-to-use layout template.', 'Template layout siap pakai.') }}
                </p>
              </div>

              <div class="flex items-center justify-between pt-3 border-t border-white/[0.08]">
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="openEditTemplateModal(tpl)"
                    class="text-[11.5px] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
                  >
                    {{ pick('Edit', 'Edit') }}
                  </button>
                  <span class="text-neutral-600">·</span>
                  <button
                    type="button"
                    @click="handleRemoveTemplate(tpl)"
                    class="text-[11.5px] uppercase text-neutral-500 hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0"
                  >
                    {{ pick('Remove', 'Hapus') }}
                  </button>
                </div>

                <button
                  type="button"
                  @click="handleEditInStudio(tpl)"
                  class="h-[30px] px-3 rounded-[6px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none flex items-center gap-1 font-semibold"
                >
                  <span>{{ pick('Open in Studio', 'Buka di Studio') }}</span>
                  <ExternalLink class="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- SUBROUTE 4: TEAM ROSTER -->
        <div v-else-if="currentTab === 'roster'" class="flex flex-col gap-6">

          <!-- 0. Pending access requests (self sign-ups from the login page) -->
          <div v-if="pendingUsers.length > 0" class="flex flex-col gap-3 p-4 rounded-[12px] border border-white/20 bg-white/[0.04]" data-name="Pending Access Requests">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <UserPlus class="w-4 h-4 text-white" />
                <span class="text-[12px] uppercase tracking-wider text-white font-semibold">{{ pick('Pending access requests ({n})', 'Permintaan akses menunggu ({n})', { n: pendingUsers.length }) }}</span>
              </div>
              <span class="text-[11px] text-neutral-400 hidden sm:block">{{ pick('Approve to give them access to Studio and their brand.', 'Setujui supaya mereka bisa masuk ke Studio dan brand-nya.') }}</span>
            </div>
            <div
              v-for="u in pendingUsers"
              :key="u.id"
              class="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-[8px] bg-[#141414] border border-white/10"
            >
              <div class="flex-1 min-w-0">
                <div class="text-[13px] text-white font-medium truncate">{{ u.name }}</div>
                <div class="text-[11.5px] text-neutral-400 truncate">{{ u.email }}</div>
                <div class="text-[11px] text-neutral-500 mt-0.5">
                  {{ pick('Requested:', 'Diminta:') }} {{ (u.assignedBrands || []).join(', ') || '—' }}<span v-if="u.createdAt"> · {{ formatDate(u.createdAt) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <select
                  :value="pendingBrandChoice[u.id] ?? suggestBrandForRequest(u)"
                  @change="pendingBrandChoice[u.id] = ($event.target as HTMLSelectElement).value"
                  class="h-[32px] px-2.5 rounded-[8px] border border-white/10 bg-black text-[11.5px] text-neutral-200 outline-none focus:border-white/30 cursor-pointer max-w-[180px]"
                  :aria-label="pick('Brand for {name}', 'Brand untuk {name}', { name: u.name })"
                >
                  <option value="all">{{ pick('All Brands', 'Semua Brand') }}</option>
                  <option v-for="b in brandStore.brands" :key="b.id" :value="b.slug">{{ b.name }}</option>
                </select>
                <button
                  type="button"
                  :disabled="pendingActionId === u.id"
                  @click="handleApprovePending(u)"
                  class="h-[32px] px-3 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider font-semibold cursor-pointer border-none disabled:opacity-40"
                >
                  {{ pick('Approve', 'Setujui') }}
                </button>
                <button
                  type="button"
                  :disabled="pendingActionId === u.id"
                  @click="handleDeclinePending(u)"
                  class="h-[32px] px-3 rounded-[8px] bg-transparent text-neutral-300 hover:text-white border border-white/15 hover:border-white/30 text-[11px] uppercase tracking-wider cursor-pointer disabled:opacity-40"
                >
                  {{ pick('Decline', 'Tolak') }}
                </button>
              </div>
            </div>
          </div>
          
          <!-- 1. Executive Summary Metric Bar -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button 
              type="button"
              @click="selectedRoleFilter = 'all'"
              class="p-3.5 rounded-[12px] text-left transition-all cursor-pointer border"
              :class="selectedRoleFilter === 'all' ? 'bg-white/[0.08] border-white/30 shadow-xs' : 'bg-[#141414] border-white/10 hover:border-white/20'"
            >
              <div class="text-[11px] uppercase tracking-wider text-neutral-400">{{ pick('Total Team', 'Total Tim') }}</div>
              <div class="text-[22px] font-medium text-white font-707 mt-1">{{ teamUsers.length }}</div>
              <div class="text-[11px] text-neutral-500 mt-0.5">{{ pick('Active Studio accounts', 'Akun Studio aktif') }}</div>
            </button>

            <button 
              type="button"
              @click="selectedRoleFilter = 'superadmin'"
              class="p-3.5 rounded-[12px] text-left transition-all cursor-pointer border"
              :class="selectedRoleFilter === 'superadmin' ? 'bg-white/[0.08] border-white/30 shadow-xs' : 'bg-[#141414] border-white/10 hover:border-white/20'"
            >
              <div class="text-[11px] uppercase tracking-wider text-neutral-400">{{ pick('Superadmins', 'Superadmin') }}</div>
              <div class="text-[22px] font-medium text-white font-707 mt-1">{{ superadminCount }}</div>
              <div class="text-[11px] text-neutral-500 mt-0.5">{{ pick('Full Studio access', 'Akses penuh Studio') }}</div>
            </button>

            <button 
              type="button"
              @click="selectedRoleFilter = 'editor'"
              class="p-3.5 rounded-[12px] text-left transition-all cursor-pointer border"
              :class="selectedRoleFilter === 'editor' ? 'bg-white/[0.08] border-white/30 shadow-xs' : 'bg-[#141414] border-white/10 hover:border-white/20'"
            >
              <div class="text-[11px] uppercase tracking-wider text-neutral-400">{{ pick('Brand PICs', 'PIC Brand') }}</div>
              <div class="text-[22px] font-medium text-white font-707 mt-1">{{ brandPicCount }}</div>
              <div class="text-[11px] text-neutral-500 mt-0.5">{{ pick('Campaign managers', 'Pengelola kampanye') }}</div>
            </button>

            <button 
              type="button"
              @click="selectedRoleFilter = 'gate'"
              class="p-3.5 rounded-[12px] text-left transition-all cursor-pointer border"
              :class="selectedRoleFilter === 'gate' ? 'bg-white/[0.08] border-white/30 shadow-xs' : 'bg-[#141414] border-white/10 hover:border-white/20'"
            >
              <div class="text-[11px] uppercase tracking-wider text-neutral-400">{{ pick('Door PICs', 'PIC Pintu') }}</div>
              <div class="text-[22px] font-medium text-white font-707 mt-1">{{ gatePicCount }}</div>
              <div class="text-[11px] text-neutral-500 mt-0.5">{{ pick('Check-in scanner staff', 'Petugas scanner pintu') }}</div>
            </button>
          </div>

          <!-- 2. Search, Role Filter Tabs & Action Toolbar -->
          <div class="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <!-- Search & Filters -->
            <div class="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <!-- Search Input -->
              <div class="relative w-full sm:w-[260px]">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500" />
                <input 
                  v-model="userSearchQuery" 
                  type="text" 
                  :placeholder="pick('Search team...', 'Cari anggota tim...')" 
                  class="w-full h-[36px] pl-9 pr-3 rounded-[8px] border border-white/10 bg-[#141414] text-[13px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition-colors"
                />
              </div>

              <!-- Segmented Role Tabs -->
              <div class="flex items-center gap-1 p-0.5 bg-[#141414] border border-white/10 rounded-[8px]">
                <button
                  type="button"
                  @click="selectedRoleFilter = 'all'"
                  class="px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none"
                  :class="selectedRoleFilter === 'all' ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white bg-transparent'"
                >
                  {{ pick('All ({n})', 'Semua ({n})', { n: teamUsers.length }) }}
                </button>
                <button
                  type="button"
                  @click="selectedRoleFilter = 'superadmin'"
                  class="px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none"
                  :class="selectedRoleFilter === 'superadmin' ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white bg-transparent'"
                >
                  {{ pick('Admins ({n})', 'Admin ({n})', { n: superadminCount }) }}
                </button>
                <button
                  type="button"
                  @click="selectedRoleFilter = 'editor'"
                  class="px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none"
                  :class="selectedRoleFilter === 'editor' ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white bg-transparent'"
                >
                  {{ pick('Brand PICs ({n})', 'PIC Brand ({n})', { n: brandPicCount }) }}
                </button>
                <button
                  type="button"
                  @click="selectedRoleFilter = 'gate'"
                  class="px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none"
                  :class="selectedRoleFilter === 'gate' ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white bg-transparent'"
                >
                  {{ pick('Door PICs ({n})', 'PIC Pintu ({n})', { n: gatePicCount }) }}
                </button>
              </div>

              <!-- Brand House Scope Dropdown -->
              <select 
                v-model="selectedBrandFilter"
                class="h-[36px] px-3 rounded-[8px] border border-white/10 bg-[#141414] text-[11.5px] text-neutral-300 outline-none focus:border-white/30 cursor-pointer"
              >
                <option value="all">{{ pick('All Brands', 'Semua Brand') }}</option>
                <option v-for="b in brandStore.brands" :key="b.id" :value="b.slug">{{ b.name }}</option>
              </select>
            </div>

            <!-- View Toggle & Invite Member -->
            <div class="flex items-center gap-2.5 shrink-0 self-end lg:self-center">
              <!-- View Mode Toggle -->
              <div class="flex items-center gap-1 p-0.5 bg-[#141414] border border-white/10 rounded-[8px]">
                <button
                  type="button"
                  @click="rosterViewMode = 'grouped'"
                  class="p-1.5 rounded-[6px] transition-colors cursor-pointer border-none"
                  :class="rosterViewMode === 'grouped' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white bg-transparent'"
                  :title="pick('Card View', 'Tampilan Kartu')"
                >
                  <LayoutGrid class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="rosterViewMode = 'table'"
                  class="p-1.5 rounded-[6px] transition-colors cursor-pointer border-none"
                  :class="rosterViewMode === 'table' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white bg-transparent'"
                  :title="pick('Table View', 'Tampilan Tabel')"
                >
                  <ListFilter class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- Invite Member Button -->
              <button 
                type="button" 
                @click="showAddUserModal = true" 
                class="h-[36px] px-3.5 rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[11px] uppercase tracking-wider transition-colors cursor-pointer border-none flex items-center gap-1.5 apple-press shadow-xs font-semibold shrink-0"
              >
                <Plus class="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{{ pick('Invite Member', 'Undang Anggota') }}</span>
              </button>
            </div>
          </div>

          <!-- Empty State when filtered results are empty -->
          <div v-if="filteredTeamUsers.length === 0" class="py-16 text-center flex flex-col items-center justify-center gap-2 rounded-[16px] border border-white/10 bg-[#141414]">
            <p class="text-[14px] text-white font-medium">{{ pick('No team members found', 'Anggota tim tidak ditemukan') }}</p>
            <p class="text-[12px] text-neutral-400">{{ pick('Try a different search or filter.', 'Coba ubah kata kunci atau filter kamu.') }}</p>
          </div>

          <!-- 3A. Grouped Role Sections View (Cleaner, Better Organized) -->
          <div v-else-if="rosterViewMode === 'grouped'" class="flex flex-col gap-8">
            
            <!-- SECTION 1: SUPERADMINS -->
            <div v-if="superadminUsers.length > 0" class="flex flex-col gap-3">
              <div class="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <div class="flex items-center gap-2">
                  <ShieldCheck class="w-4 h-4 text-white" />
                  <h3 class="text-[14px] font-medium text-white uppercase tracking-wider">{{ pick('Superadmins', 'Superadmin') }}</h3>
                  <span class="px-2 py-0.2 rounded-full bg-white text-black text-[10px] font-bold">{{ superadminUsers.length }}</span>
                </div>
                <span class="text-[11px] text-neutral-400">{{ pick('Full access & launch approval', 'Akses penuh & persetujuan tayang') }}</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                <div 
                  v-for="user in superadminUsers" 
                  :key="user.id"
                  class="p-4 rounded-[14px] bg-[#141414] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <div class="relative size-10 rounded-full bg-white text-black flex items-center justify-center font-707 text-[12px] font-semibold tracking-tight shrink-0">
                        {{ user.name.slice(0, 2).toUpperCase() }}
                        <span class="absolute -bottom-0.5 -right-0.5 size-[7px] rounded-full bg-moss-500 border border-[#141414]" />
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-medium text-white truncate text-[14px]">{{ user.name }}</span>
                        <span class="text-[11.5px] text-neutral-400 truncate">{{ user.email }}</span>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-white text-black font-semibold text-[9.5px] uppercase tracking-wider shrink-0">
                      {{ pick('Superadmin', 'Superadmin') }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-[11px]">
                    <span class="px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/5">
                      {{ pick('All Brands', 'Semua Brand') }}
                    </span>

                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="openPasswordModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                        :title="pick('Reset Passkey', 'Reset Passkey')"
                      >
                        Passkey ↺
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="openEditUserModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION 2: BRAND MANAGERS & PICS -->
            <div v-if="brandPicUsers.length > 0" class="flex flex-col gap-3">
              <div class="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <div class="flex items-center gap-2">
                  <Building2 class="w-4 h-4 text-moss-300" />
                  <h3 class="text-[14px] font-medium text-white uppercase tracking-wider">{{ pick('Brand Managers & PICs', 'Manajer & PIC Brand') }}</h3>
                  <span class="px-2 py-0.2 rounded-full bg-moss-950/60 text-moss-300 border border-moss-700/50 text-[10px] font-bold">{{ brandPicUsers.length }}</span>
                </div>
                <span class="text-[11px] text-neutral-400">{{ pick('Campaign creation & Hub access', 'Buat kampanye & kelola Hub') }}</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                <div 
                  v-for="user in brandPicUsers" 
                  :key="user.id"
                  class="p-4 rounded-[14px] bg-[#141414] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <div class="relative size-10 rounded-full bg-neutral-800 text-white flex items-center justify-center font-707 text-[12px] font-semibold tracking-tight shrink-0 border border-white/10">
                        {{ user.name.slice(0, 2).toUpperCase() }}
                        <span class="absolute -bottom-0.5 -right-0.5 size-[7px] rounded-full bg-moss-500 border border-[#141414]" />
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-medium text-white truncate text-[14px]">{{ user.name }}</span>
                        <span class="text-[11.5px] text-neutral-400 truncate">{{ user.email }}</span>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-moss-950/60 text-moss-300 border border-moss-700/50 text-[9.5px] uppercase tracking-wider shrink-0 font-medium">
                      {{ pick('Brand PIC', 'PIC Brand') }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-[11px]">
                    <div class="flex items-center flex-wrap gap-1">
                      <span 
                        v-for="b in user.assignedBrands" 
                        :key="b" 
                        class="px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/5 uppercase"
                      >
                        {{ formatBrandName(b) }}
                      </span>
                    </div>

                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="openPasswordModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                        :title="pick('Reset Passkey', 'Reset Passkey')"
                      >
                        Passkey ↺
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="openEditUserModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="handleRemoveUser(user)"
                        class="text-neutral-500 hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Remove', 'Hapus') }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION 3: FIELD & DOOR ENTRANCE PICS -->
            <div v-if="gateUsers.length > 0" class="flex flex-col gap-3">
              <div class="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <div class="flex items-center gap-2">
                  <ScanLine class="w-4 h-4 text-neutral-300" />
                  <h3 class="text-[14px] font-medium text-white uppercase tracking-wider">{{ pick('Field Staff & Door PICs', 'Tim Lapangan & PIC Pintu') }}</h3>
                  <span class="px-2 py-0.2 rounded-full bg-white/[0.08] text-neutral-300 border border-white/10 text-[10px] font-bold">{{ gateUsers.length }}</span>
                </div>
                <span class="text-[11px] text-neutral-400">{{ pick('Check-in devices & event shifts', 'Perangkat scanner & shift acara') }}</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                <div 
                  v-for="user in gateUsers" 
                  :key="user.id"
                  class="p-4 rounded-[14px] bg-[#141414] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <div class="relative size-10 rounded-full bg-neutral-900 text-white flex items-center justify-center font-707 text-[12px] font-semibold tracking-tight shrink-0 border border-white/10">
                        {{ user.name.slice(0, 2).toUpperCase() }}
                        <span class="absolute -bottom-0.5 -right-0.5 size-[7px] rounded-full bg-moss-500 border border-[#141414]" />
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-medium text-white truncate text-[14px]">{{ user.name }}</span>
                        <div class="flex items-center gap-2 text-[11px] text-neutral-400">
                          <span v-if="user.deviceLabel">{{ user.deviceLabel }}</span>
                          <span v-if="user.deviceLabel && user.stationMode">·</span>
                          <span v-if="user.stationMode" class="capitalize">
                            {{ user.stationMode === 'both'
                              ? pick('In/Out Station', 'Pos Masuk/Keluar')
                              : user.stationMode === 'in'
                                ? pick('Entry Station', 'Pos Masuk')
                                : user.stationMode === 'out'
                                  ? pick('Exit Station', 'Pos Keluar')
                                  : pick('{mode} Station', 'Pos {mode}', { mode: user.stationMode }) }}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-white/[0.08] text-neutral-300 border border-white/10 text-[9.5px] uppercase tracking-wider shrink-0 font-medium">
                      {{ pick('Door PIC', 'PIC Pintu') }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-[11px]">
                    <span class="text-neutral-400 text-[10.5px]">
                      {{ user.expiresAt ? pick('Valid until {date}', 'Aktif s/d {date}', { date: formatDate(user.expiresAt) }) : pick('Active Shift', 'Shift Aktif') }}
                    </span>

                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="openPasswordModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                        :title="pick('Reset Passkey', 'Reset Passkey')"
                      >
                        Passkey ↺
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="openEditUserModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="handleRemoveUser(user)"
                        class="text-neutral-500 hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Remove', 'Hapus') }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- 3B. Compact Table View (Clean and Structured) -->
          <div v-else class="bg-[#141414] rounded-[16px] border border-white/10 overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-white/[0.08] bg-white/[0.02] text-[11px] uppercase text-neutral-400 tracking-wider">
                  <th class="py-3 px-5 font-normal">{{ pick('Member', 'Anggota') }}</th>
                  <th class="py-3 px-4 font-normal">{{ pick('Role', 'Peran') }}</th>
                  <th class="py-3 px-4 font-normal">{{ pick('Brand Access', 'Akses Brand') }}</th>
                  <th class="py-3 px-5 font-normal text-right">{{ pick('Actions', 'Aksi') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/[0.05] text-[13px]">
                <tr 
                  v-for="user in filteredTeamUsers" 
                  :key="user.id"
                  class="hover:bg-white/[0.02] transition-colors"
                >
                  <td class="py-3.5 px-5">
                    <div class="flex items-center gap-3">
                      <div class="relative size-8 rounded-full bg-white text-black flex items-center justify-center font-707 text-[11px] font-semibold tracking-tight shrink-0">
                        {{ user.name.slice(0, 2).toUpperCase() }}
                        <span class="absolute -bottom-0.5 -right-0.5 size-[6px] rounded-full bg-moss-500 border border-[#0a0a0a]" />
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="font-medium text-white truncate">{{ user.name }}</span>
                        <span class="text-[11.5px] text-neutral-400 truncate">{{ user.email }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="py-3.5 px-4">
                    <span 
                      class="px-2 py-0.5 rounded text-[10.5px] uppercase font-medium"
                      :class="user.role === 'superadmin' ? 'bg-white text-black font-semibold' : user.role === 'gate' ? 'bg-white/[0.08] text-neutral-300 border border-white/10' : 'bg-moss-950/60 text-moss-300 border border-moss-700/50'"
                    >
                      {{ user.role === 'editor' ? pick('Brand PIC', 'PIC Brand') : user.role === 'gate' ? pick('Door PIC', 'PIC Pintu') : pick('Superadmin', 'Superadmin') }}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-[11px]">
                    <div class="flex items-center flex-wrap gap-1">
                      <span 
                        v-for="b in user.assignedBrands" 
                        :key="b" 
                        class="px-1.5 py-0.5 rounded bg-white/[0.06] text-neutral-300 border border-white/5 uppercase"
                      >
                        {{ formatBrandName(b) }}
                      </span>
                    </div>
                  </td>
                  <td class="py-3.5 px-5 text-right text-[11px]">
                    <div class="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        @click="openPasswordModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        Passkey ↺
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        type="button"
                        @click="openEditUserModal(user)"
                        class="text-neutral-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                      <span class="text-neutral-600">·</span>
                      <button
                        v-if="user.role !== 'superadmin'"
                        type="button"
                        @click="handleRemoveUser(user)"
                        class="text-neutral-500 hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
                      >
                        {{ pick('Remove', 'Hapus') }}
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Bottom Maintenance Bar -->
          <div class="pt-2 flex items-center justify-between text-[11px] text-neutral-500">
            <span>{{ pick('707 ADMIN SETTINGS', 'PENGATURAN ADMIN 707') }}</span>
            <button 
              @click="handleClearMediaConfirm" 
              class="hover:text-red-400 transition-colors cursor-pointer bg-transparent border-none p-0 text-[11px] text-neutral-500"
            >
              {{ pick('Delete All Uploaded Images', 'Hapus Semua Gambar') }}
            </button>
          </div>
        </div>

      </div>
    </main>

    <!-- ======================================================== -->
    <!-- ALL MODALS (Standardized 707 Tokens)                     -->
    <!-- ======================================================== -->

    <!-- Modal 1: Add Brand (Native Light & Dark Liquid Glass Token Parity) -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showAddBrandModal" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showAddBrandModal = false"
        >
          <div
            class="studio-glass-modal w-full max-w-[440px] overflow-hidden flex flex-col animate-apple-pop"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
          >
            <div
              class="px-5 py-4 border-b-[0.5px] flex items-center justify-between"
              :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
            >
              <div>
                <h3 class="text-[15.5px] font-medium tracking-[-0.015em]">{{ pick('New Brand', 'Brand Baru') }}</h3>
                <p class="text-[11.5px] mt-0.5" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                  {{ pick('Add a brand with its own public event link.', 'Tambahkan brand dengan link acaranya sendiri.') }}
                </p>
              </div>
              <button 
                type="button" 
                @click="showAddBrandModal = false" 
                class="size-7 rounded-full flex items-center justify-center cursor-pointer border-0 transition-colors"
                :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.15] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#111111]'"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <form @submit.prevent="handleAddBrandSubmit" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1.5">
                <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">
                  {{ pick('Brand Name', 'Nama Brand') }}
                </label>
                <input 
                  v-model="newBrandName" 
                  type="text" 
                  required 
                  :placeholder="pick('e.g. atmos Indonesia', 'mis. atmos Indonesia')" 
                  class="w-full h-[38px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-sans outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] placeholder:text-white/35 focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
                    : 'bg-white border-black/[0.10] text-[#111111] placeholder:text-black/35 focus:border-[#0D72CB]'"
                />
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-[11.5px] font-medium inline-flex items-center gap-1" :class="isDark ? 'text-white/65' : 'text-[#525252]'">
                  <span>{{ pick('Brand Link', 'Link Brand') }}</span>
                  <InfoHint
                    :text="pick('Shown at the start of every live event link for this brand, e.g. events.707.co.id/atmos.', 'Muncul di awal setiap link acara publik brand ini, mis. events.707.co.id/atmos.')"
                  />
                </label>
                <div
                  class="flex items-center h-[38px] rounded-[10px] border-[0.5px] overflow-hidden transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.06] border-transparent focus-within:bg-white/[0.09] focus-within:border-[#0D72CB]/60'
                    : 'bg-white border-black/[0.10] focus-within:border-[#0D72CB]'"
                >
                  <span
                    class="px-3 text-[11.5px] font-mono select-none shrink-0 border-r-[0.5px] h-full inline-flex items-center"
                    :class="isDark ? 'text-white/40 border-white/[0.08]' : 'text-black/40 border-black/[0.06] bg-black/[0.02]'"
                  >
                    events.707.co.id/
                  </span>
                  <input 
                    v-model="newBrandSlug" 
                    type="text" 
                    placeholder="atmos" 
                    class="flex-1 min-w-0 h-full px-3 bg-transparent border-0 outline-none text-[12.5px] font-mono"
                    :class="isDark ? 'text-[#F5F5F5] placeholder:text-white/35' : 'text-[#111111] placeholder:text-black/35'"
                  />
                </div>
              </div>

              <div class="pt-1 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showAddBrandModal = false" 
                  class="editor-glass-btn h-[36px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer apple-press"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="submit" 
                  class="h-[36px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer border-0 transition-all apple-press"
                  :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
                >
                  {{ pick('Create Brand', 'Buat Brand') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 2: Edit Brand Details -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showBrandDetailsModal && targetBrandForDetails" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showBrandDetailsModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[440px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('Edit Brand', 'Edit Brand') }}</h3>
              <button 
                type="button" 
                @click="showBrandDetailsModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <form @submit.prevent="handleSaveBrandDetails" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Brand Name', 'Nama Brand') }}</label>
                <input 
                  v-model="editBrandName" 
                  type="text" 
                  required 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                />
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Link Path', 'Path Link') }}</label>
                <input 
                  v-model="editBrandSlug" 
                  type="text" 
                  required 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                />
              </div>

              <div class="pt-2 flex items-center justify-between">
                <button 
                  type="button" 
                  @click="handleRemoveBrand(targetBrandForDetails)" 
                  class="text-[12px] text-red-400 hover:text-red-300 transition-colors cursor-pointer bg-transparent border-none p-0"
                >
                  {{ pick('Remove Brand', 'Hapus Brand') }}
                </button>
                <div class="flex items-center gap-2">
                  <button 
                    type="button" 
                    @click="showBrandDetailsModal = false" 
                    class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {{ pick('Cancel', 'Batal') }}
                  </button>
                  <button 
                    type="submit" 
                    class="px-4 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-semibold transition-colors cursor-pointer border-none apple-press"
                  >
                    {{ pick('Save Changes', 'Simpan Perubahan') }}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Brand Team & Access Modal (View Brand Members · Invite ONLY Existing Registered Users) -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showAssignPicModal && assignPicBrand" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showAssignPicModal = false"
        >
          <div
            class="studio-glass-modal w-full max-w-[540px] max-h-[85vh] overflow-hidden flex flex-col animate-apple-pop"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
            data-name="Brand Team & Access"
          >
            <!-- Modal Header -->
            <div
              class="px-5 py-4 border-b-[0.5px] flex items-center justify-between gap-3 shrink-0"
              :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <button
                  v-if="brandTeamModalMode === 'invite'"
                  type="button"
                  @click="brandTeamModalMode = 'members'; existingMemberSearch = ''"
                  class="size-7 rounded-full flex items-center justify-center cursor-pointer border-0 transition-colors shrink-0"
                  :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.15] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#111111]'"
                  :title="pick('Back to team', 'Kembali ke tim')"
                >
                  <ChevronLeft class="w-4 h-4" />
                </button>
                <div class="flex flex-col min-w-0">
                  <h3 class="text-[15.5px] font-medium tracking-[-0.015em] truncate">
                    {{ brandTeamModalMode === 'invite'
                      ? pick('Invite to {brand}', 'Undang ke {brand}', { brand: assignPicBrand.name })
                      : pick('{brand} · Assigned Team', '{brand} · Tim Terdaftar', { brand: assignPicBrand.name }) }}
                  </h3>
                  <span class="text-[11.5px] mt-0.5 truncate" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                    {{ brandTeamModalMode === 'invite'
                      ? pick('Select an existing registered Studio user from any brand.', 'Pilih pengguna Studio yang sudah terdaftar dari brand mana saja.')
                      : pick('Manage members assigned to this brand workspace.', 'Kelola anggota yang ditugaskan di workspace brand ini.') }}
                  </span>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <button
                  v-if="brandTeamModalMode === 'members'"
                  type="button"
                  @click="brandTeamModalMode = 'invite'; existingMemberSearch = ''"
                  class="editor-glass-btn h-[30px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <Plus class="w-3.5 h-3.5" />
                  <span>{{ pick('Invite', 'Undang') }}</span>
                </button>
                <button 
                  type="button" 
                  @click="showAssignPicModal = false" 
                  class="size-7 rounded-full flex items-center justify-center cursor-pointer border-0 transition-colors"
                  :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.15] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#111111]'"
                >
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <!-- VIEW A: ASSIGNED MEMBERS FOR THIS BRAND -->
            <template v-if="brandTeamModalMode === 'members'">
              <div v-if="brandAssignedMembers.length > 0 || assignPicSearch.trim()" class="px-5 pt-4 pb-2.5 shrink-0">
                <div
                  class="editor-glass-btn relative flex items-center h-[34px] rounded-full px-3 w-full gap-1.5"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <Search class="size-3.5 shrink-0 opacity-50" />
                  <input 
                    v-model="assignPicSearch" 
                    type="text" 
                    :placeholder="pick('Search members in {brand}…', 'Cari anggota di {brand}…', { brand: assignPicBrand.name })" 
                    class="w-full bg-transparent border-0 outline-none text-[12px]"
                    :class="isDark ? 'text-[#f5f5f5] placeholder:text-white/40' : 'text-[#111111] placeholder:text-neutral-400'"
                  />
                </div>
              </div>

              <div class="flex-1 min-h-0 overflow-y-auto px-5 py-3 flex flex-col gap-2">
                <div
                  v-if="brandAssignedMembers.length === 0"
                  class="py-10 px-4 text-center flex flex-col items-center justify-center gap-3"
                >
                  <div
                    class="size-10 rounded-full flex items-center justify-center border-[0.5px]"
                    :class="isDark ? 'bg-white/[0.06] border-white/[0.10] text-white/60' : 'bg-black/[0.04] border-black/[0.07] text-[#6e6e73]'"
                  >
                    <Users class="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div class="flex flex-col gap-1 items-center">
                    <p class="text-[13.5px] font-medium">
                      {{ assignPicSearch.trim()
                        ? pick('No matching member in {brand}', 'Tidak ada anggota cocok di {brand}', { brand: assignPicBrand.name })
                        : pick('No team assigned to {brand} yet', 'Belum ada tim di {brand}', { brand: assignPicBrand.name }) }}
                    </p>
                    <p class="text-[12px] max-w-[320px] leading-[1.45]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                      {{ assignPicSearch.trim()
                        ? pick('Try a different name or email.', 'Coba nama atau email lain.')
                        : pick('Invite an existing registered Studio user to give them access to {brand}.', 'Undang pengguna Studio yang sudah terdaftar untuk memberi mereka akses ke {brand}.', { brand: assignPicBrand.name }) }}
                    </p>
                  </div>
                  <button
                    v-if="!assignPicSearch.trim()"
                    type="button"
                    @click="brandTeamModalMode = 'invite'; existingMemberSearch = ''"
                    class="h-[34px] px-4 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer border-0 apple-press mt-0.5"
                    :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
                  >
                    <Plus class="w-3.5 h-3.5" />
                    <span>{{ pick('Invite Existing User', 'Undang Pengguna Terdaftar') }}</span>
                  </button>
                </div>

                <div
                  v-for="u in brandAssignedMembers"
                  :key="u.id"
                  class="flex items-center gap-3 px-3.5 py-2.5 rounded-[12px] border-[0.5px] transition-colors"
                  :class="isDark ? 'border-white/[0.08] bg-white/[0.035]' : 'border-black/[0.07] bg-white'"
                >
                  <div
                    class="size-8 rounded-full overflow-hidden flex items-center justify-center text-[11px] font-semibold shrink-0 uppercase"
                    :class="isDark ? 'bg-white/[0.10] text-white' : 'bg-black/[0.06] text-[#111111]'"
                  >
                    <img v-if="u.avatarUrl" :src="u.avatarUrl" :alt="u.name" class="w-full h-full object-cover" />
                    <template v-else>{{ (u.name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') }}</template>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="text-[12.5px] font-medium truncate">{{ u.name }}</span>
                      <span
                        class="px-1.5 py-[0.5px] rounded-full text-[9.5px] font-medium shrink-0"
                        :class="hasGlobalAccess(u)
                          ? (isDark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]')
                          : (isDark ? 'bg-white/[0.07] text-white/65' : 'bg-black/[0.045] text-[#525252]')"
                      >
                        {{ u.role === 'superadmin' ? pick('Superadmin', 'Superadmin') : hasGlobalAccess(u) ? pick('All Brands', 'Semua Brand') : pick('Brand Team', 'Tim Brand') }}
                      </span>
                    </div>
                    <div class="text-[11px] truncate" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                      {{ u.email }}
                      <template v-if="otherBrandsOf(u, assignPicBrand).length">
                        · {{ pick('Also in: {brands}', 'Juga di: {brands}', { brands: otherBrandsOf(u, assignPicBrand).map(formatBrandName).join(', ') }) }}
                      </template>
                    </div>
                    <div class="flex items-center gap-2 mt-1 text-[10.5px]" :class="isDark ? 'text-white/40' : 'text-[#6e6e73]'">
                      <button
                        type="button"
                        @click="showAssignPicModal = false; openEditUserModal(u)"
                        class="bg-transparent border-0 p-0 cursor-pointer transition-colors hover:underline"
                        :class="isDark ? 'hover:text-white' : 'hover:text-[#111111]'"
                      >
                        {{ pick('Edit', 'Edit') }}
                      </button>
                      <span class="opacity-35">·</span>
                      <button
                        type="button"
                        @click="showAssignPicModal = false; openPasswordModal(u)"
                        class="bg-transparent border-0 p-0 cursor-pointer transition-colors hover:underline"
                        :class="isDark ? 'hover:text-white' : 'hover:text-[#111111]'"
                      >
                        {{ pick('Reset Password', 'Reset Kata Sandi') }}
                      </button>
                    </div>
                  </div>
                  <button
                    v-if="!hasGlobalAccess(u)"
                    type="button"
                    :disabled="assignPicBusyId === u.id"
                    @click="togglePicAssignment(u, assignPicBrand)"
                    class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium cursor-pointer shrink-0 disabled:opacity-40 transition-all apple-press"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    {{ pick('Remove', 'Hapus') }}
                  </button>
                </div>
              </div>
            </template>

            <!-- VIEW B: INVITE EXISTING REGISTERED USER (ALL BRANDS — ZERO REGISTRATION FORM) -->
            <template v-else>
              <div class="px-5 pt-4 pb-2.5 shrink-0">
                <div
                  class="editor-glass-btn relative flex items-center h-[34px] rounded-full px-3 w-full gap-1.5"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <Search class="size-3.5 shrink-0 opacity-50" />
                  <input 
                    v-model="existingMemberSearch" 
                    type="text" 
                    :placeholder="pick('Search existing Studio users by name or email…', 'Cari pengguna Studio dari nama atau email…')" 
                    class="w-full bg-transparent border-0 outline-none text-[12px]"
                    :class="isDark ? 'text-[#f5f5f5] placeholder:text-white/40' : 'text-[#111111] placeholder:text-neutral-400'"
                  />
                </div>
              </div>

              <div class="flex-1 min-h-0 overflow-y-auto px-5 pb-3 flex flex-col gap-2">
                <div
                  v-if="unassignedExistingCandidates.length === 0"
                  class="py-10 px-4 text-center flex flex-col items-center justify-center gap-2"
                >
                  <p class="text-[13px] font-medium">
                    {{ existingMemberSearch.trim()
                      ? pick('No matching user found', 'Tidak ada pengguna yang cocok')
                      : pick('Every active Studio user is already in {brand}', 'Semua pengguna aktif Studio sudah ada di {brand}', { brand: assignPicBrand.name }) }}
                  </p>
                  <p class="text-[11.5px] max-w-[330px] leading-[1.45]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                    {{ pick('New teammates sign up on the login screen and can be approved in Brands & Access → User Requests.', 'Anggota baru mendaftar lewat halaman login dan dapat disetujui di Brand & Akses → Permintaan Akun.') }}
                  </p>
                </div>

                <div
                  v-for="u in unassignedExistingCandidates"
                  :key="u.id"
                  class="flex items-center gap-3 px-3.5 py-2.5 rounded-[12px] border-[0.5px] transition-colors"
                  :class="isDark ? 'border-white/[0.08] bg-white/[0.035]' : 'border-black/[0.07] bg-white'"
                >
                  <div
                    class="size-8 rounded-full overflow-hidden flex items-center justify-center text-[11px] font-semibold shrink-0 uppercase"
                    :class="isDark ? 'bg-white/[0.10] text-white' : 'bg-black/[0.06] text-[#111111]'"
                  >
                    <img v-if="u.avatarUrl" :src="u.avatarUrl" :alt="u.name" class="w-full h-full object-cover" />
                    <template v-else>{{ (u.name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') }}</template>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-[12.5px] font-medium truncate">{{ u.name }}</div>
                    <div class="text-[11px] truncate" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                      {{ u.email }}
                      <template v-if="otherBrandsOf(u, assignPicBrand).length">
                        · {{ otherBrandsOf(u, assignPicBrand).map(formatBrandName).join(', ') }}
                      </template>
                    </div>
                  </div>
                  <button
                    type="button"
                    :disabled="assignPicBusyId === u.id"
                    @click="togglePicAssignment(u, assignPicBrand)"
                    class="h-[28px] px-3.5 rounded-full text-[11.5px] font-medium cursor-pointer border-0 shrink-0 disabled:opacity-40 transition-all apple-press"
                    :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
                  >
                    {{ pick('Invite', 'Undang') }}
                  </button>
                </div>
              </div>
            </template>

            <div
              class="px-5 py-3.5 border-t-[0.5px] flex items-center justify-between gap-2 shrink-0"
              :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
            >
              <button
                v-if="brandTeamModalMode === 'invite'"
                type="button"
                @click="showAssignPicModal = false; router.push('/dev/requests')"
                class="text-[11.5px] font-medium bg-transparent border-0 cursor-pointer p-0 transition-colors"
                :class="isDark ? 'text-[#7CC0F7] hover:text-white' : 'text-[#0D72CB] hover:underline'"
              >
                {{ pick('Pending registrations → User Requests', 'Pendaftar baru → Permintaan Akun') }}
              </button>
              <span v-else />
              <button 
                type="button" 
                @click="showAssignPicModal = false" 
                class="h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer border-0 apple-press"
                :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
              >
                {{ pick('Done', 'Selesai') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 3: Invite Team Member (Native Light & Dark Liquid Glass + Optional Add Existing Tab) -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showAddUserModal" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showAddUserModal = false"
        >
          <div
            class="studio-glass-modal w-full max-w-[460px] max-h-[85vh] overflow-hidden flex flex-col animate-apple-pop"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
          >
            <div
              class="px-5 py-4 border-b-[0.5px] flex items-center justify-between gap-3 shrink-0"
              :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
            >
              <div class="flex flex-col min-w-0">
                <h3 class="text-[15.5px] font-medium tracking-[-0.015em]">{{ pick('Invite Team Member', 'Undang Anggota Tim') }}</h3>
                <span
                  v-if="!newUserBrands.includes('all') && newUserBrands.length > 0"
                  class="text-[11.5px] mt-0.5 truncate"
                  :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'"
                >
                  {{ pick('For {brands}', 'Untuk {brands}', { brands: newUserBrands.map(b => formatBrandName(b)).join(', ') }) }}
                </span>
              </div>
              <button 
                type="button" 
                @click="showAddUserModal = false" 
                class="size-7 rounded-full flex items-center justify-center cursor-pointer border-0 transition-colors shrink-0"
                :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.15] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#111111]'"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Optional Mode Switcher when cross-assigning an existing member to a brand is possible -->
            <div v-if="assignPicBrand && unassignedExistingCandidates.length > 0" class="px-5 pt-4 pb-0 shrink-0">
              <nav class="studio-segmented-track w-full grid grid-cols-2" :class="isDark ? 'is-dark' : ''">
                <button
                  type="button"
                  @click="inviteModalMode = 'new'"
                  class="studio-segmented-tab h-[28px] text-[12px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', inviteModalMode === 'new' ? 'is-active' : '']"
                >
                  {{ pick('Invite New', 'Undang Baru') }}
                </button>
                <button
                  type="button"
                  @click="inviteModalMode = 'existing'"
                  class="studio-segmented-tab h-[28px] text-[12px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', inviteModalMode === 'existing' ? 'is-active' : '']"
                >
                  {{ pick('Add Existing', 'Tambah dari Tim') }}
                </button>
              </nav>
            </div>

            <!-- Mode A: Invite New Member -->
            <form v-if="inviteModalMode === 'new' || !assignPicBrand" @submit.prevent="handleAddUserSubmit" class="p-5 flex flex-col gap-4 overflow-y-auto">
              <div class="flex flex-col gap-1.5">
                <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">{{ pick('Full Name', 'Nama Lengkap') }}</label>
                <input 
                  v-model="newUserName" 
                  type="text" 
                  required 
                  :placeholder="pick('e.g. Sarah Jenkins', 'mis. Sarah Wijaya')" 
                  class="w-full h-[38px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-sans outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] placeholder:text-white/35 focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
                    : 'bg-white border-black/[0.10] text-[#111111] placeholder:text-black/35 focus:border-[#0D72CB]'"
                />
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">{{ pick('Work Email', 'Email Kerja') }}</label>
                <input 
                  v-model="newUserEmail" 
                  type="email" 
                  required 
                  placeholder="sarah@707.co.id" 
                  class="w-full h-[38px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-sans outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] placeholder:text-white/35 focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
                    : 'bg-white border-black/[0.10] text-[#111111] placeholder:text-black/35 focus:border-[#0D72CB]'"
                />
              </div>

              <div class="flex flex-col gap-3">
                <div class="flex flex-col gap-1.5">
                  <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">{{ pick('Role', 'Peran') }}</label>
                  <select 
                    v-model="newUserRole" 
                    class="w-full h-[38px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-sans outline-none transition-colors"
                    :class="isDark
                      ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] focus:border-[#0D72CB]/60'
                      : 'bg-white border-black/[0.10] text-[#111111] focus:border-[#0D72CB]'"
                  >
                    <option value="editor">{{ pick('Brand PIC (Editor)', 'PIC Brand (Editor)') }}</option>
                    <option value="superadmin">{{ pick('Superadmin', 'Superadmin') }}</option>
                  </select>
                </div>

                <div class="flex flex-col gap-1.5">
                  <div class="flex items-center justify-between">
                    <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">{{ pick('Brand Access', 'Akses Brand') }}</label>
                    <span class="text-[10.5px] tabular-nums" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                      {{ newUserBrands.includes('all') ? pick('All brands', 'Semua brand') : pick('{n} selected', '{n} dipilih', { n: newUserBrands.length }) }}
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-1.5 pt-0.5">
                    <button
                      type="button"
                      @click="toggleBrandSelection(newUserBrands, 'all')"
                      class="h-[28px] px-3 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px]"
                      :class="newUserBrands.includes('all')
                        ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                        : (isDark ? 'bg-white/[0.06] text-white/75 border-white/[0.12] hover:bg-white/[0.12]' : 'bg-black/[0.04] text-[#525252] border-black/[0.08] hover:bg-black/[0.08]')"
                    >
                      {{ pick('All Brands', 'Semua Brand') }}
                    </button>
                    <button
                      v-for="b in brandStore.brands"
                      :key="b.id"
                      type="button"
                      @click="toggleBrandSelection(newUserBrands, b.slug)"
                      class="h-[28px] px-3 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px]"
                      :class="!newUserBrands.includes('all') && newUserBrands.includes(b.slug)
                        ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                        : (isDark ? 'bg-white/[0.06] text-white/75 border-white/[0.12] hover:bg-white/[0.12]' : 'bg-black/[0.04] text-[#525252] border-black/[0.08] hover:bg-black/[0.08]')"
                    >
                      {{ b.name }}
                    </button>
                  </div>
                  <p class="text-[11px] leading-relaxed" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                    {{ pick('Members can only work on campaigns in their assigned brands.', 'Anggota hanya bisa buka kampanye di brand yang dipilih.') }}
                  </p>
                </div>
              </div>

              <div class="pt-1 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showAddUserModal = false" 
                  class="editor-glass-btn h-[36px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer apple-press"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="submit" 
                  class="h-[36px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer border-0 transition-all apple-press"
                  :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
                >
                  {{ pick('Invite Member', 'Undang Anggota') }}
                </button>
              </div>
            </form>

            <!-- Mode B: Add Existing Studio Member to This Brand -->
            <div v-else class="p-5 flex flex-col gap-3 flex-1 min-h-0 overflow-hidden">
              <div
                class="editor-glass-btn relative flex items-center h-[34px] rounded-full px-3 w-full gap-1.5 shrink-0"
                :class="isDark ? 'is-dark' : ''"
              >
                <Search class="size-3.5 shrink-0 opacity-50" />
                <input
                  v-model="existingMemberSearch"
                  type="text"
                  :placeholder="pick('Search existing Studio members…', 'Cari anggota Studio yang sudah ada…')"
                  class="w-full bg-transparent border-0 outline-none text-[12px]"
                  :class="isDark ? 'text-[#f5f5f5] placeholder:text-white/40' : 'text-[#111111] placeholder:text-neutral-400'"
                />
              </div>

              <div class="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
                <div
                  v-for="u in unassignedExistingCandidates"
                  :key="u.id"
                  class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[12px] border-[0.5px]"
                  :class="isDark ? 'border-white/[0.08] bg-white/[0.035]' : 'border-black/[0.07] bg-white'"
                >
                  <div class="min-w-0">
                    <div class="text-[12.5px] font-medium truncate">{{ u.name }}</div>
                    <div class="text-[11px] truncate" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                      {{ u.email }}
                      <template v-if="otherBrandsOf(u, assignPicBrand).length">
                        · {{ otherBrandsOf(u, assignPicBrand).map(formatBrandName).join(', ') }}
                      </template>
                    </div>
                  </div>
                  <button
                    type="button"
                    :disabled="assignPicBusyId === u.id"
                    @click="togglePicAssignment(u, assignPicBrand)"
                    class="h-[28px] px-3 rounded-full text-[11.5px] font-medium cursor-pointer border-0 shrink-0 disabled:opacity-40 apple-press"
                    :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
                  >
                    {{ pick('Add', 'Tambahkan') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 4: Edit User (Native Light & Dark Liquid Glass) -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showEditUserModal && targetUserForEdit" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showEditUserModal = false"
        >
          <div
            class="studio-glass-modal w-full max-w-[460px] overflow-hidden flex flex-col animate-apple-pop"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
          >
            <div
              class="px-5 py-4 border-b-[0.5px] flex items-center justify-between"
              :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
            >
              <h3 class="text-[15.5px] font-medium tracking-[-0.015em]">{{ pick('Edit Member', 'Edit Anggota') }}</h3>
              <button 
                type="button" 
                @click="showEditUserModal = false" 
                class="size-7 rounded-full flex items-center justify-center cursor-pointer border-0 transition-colors"
                :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.15] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#111111]'"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <form @submit.prevent="handleEditUserSubmit" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1.5">
                <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">{{ pick('Full Name', 'Nama Lengkap') }}</label>
                <input 
                  v-model="editUserName" 
                  type="text" 
                  required 
                  class="w-full h-[38px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-sans outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
                    : 'bg-white border-black/[0.10] text-[#111111] focus:border-[#0D72CB]'"
                />
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">{{ pick('Work Email', 'Email Kerja') }}</label>
                <input 
                  v-model="editUserEmail" 
                  type="email" 
                  required 
                  class="w-full h-[38px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-sans outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
                    : 'bg-white border-black/[0.10] text-[#111111] focus:border-[#0D72CB]'"
                />
              </div>

              <div class="flex flex-col gap-3">
                <div class="flex flex-col gap-1.5">
                  <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">{{ pick('Role', 'Peran') }}</label>
                  <select 
                    v-model="editUserRole" 
                    class="w-full h-[38px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-sans outline-none transition-colors"
                    :class="isDark
                      ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] focus:border-[#0D72CB]/60'
                      : 'bg-white border-black/[0.10] text-[#111111] focus:border-[#0D72CB]'"
                  >
                    <option value="editor">{{ pick('Brand Team (Editor)', 'Tim Brand (Editor)') }}</option>
                    <option value="superadmin">{{ pick('Superadmin', 'Superadmin') }}</option>
                    <option value="gate">{{ pick('Door Staff (Check-in)', 'Staf Pintu (Check-in)') }}</option>
                  </select>
                </div>

                <div v-if="editUserRole !== 'gate'" class="flex flex-col gap-1.5">
                  <div class="flex items-center justify-between">
                    <label class="text-[11.5px] font-medium" :class="isDark ? 'text-white/65' : 'text-[#525252]'">{{ pick('Brand Access', 'Akses Brand') }}</label>
                    <span class="text-[10.5px] tabular-nums" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                      {{ editUserBrands.includes('all') ? pick('All brands', 'Semua brand') : pick('{n} selected', '{n} dipilih', { n: editUserBrands.length }) }}
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-1.5 pt-0.5">
                    <button
                      type="button"
                      @click="toggleBrandSelection(editUserBrands, 'all')"
                      class="h-[28px] px-3 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px]"
                      :class="editUserBrands.includes('all')
                        ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                        : (isDark ? 'bg-white/[0.06] text-white/75 border-white/[0.12] hover:bg-white/[0.12]' : 'bg-black/[0.04] text-[#525252] border-black/[0.08] hover:bg-black/[0.08]')"
                    >
                      {{ pick('All Brands', 'Semua Brand') }}
                    </button>
                    <button
                      v-for="b in brandStore.brands"
                      :key="b.id"
                      type="button"
                      @click="toggleBrandSelection(editUserBrands, b.slug)"
                      class="h-[28px] px-3 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px]"
                      :class="!editUserBrands.includes('all') && editUserBrands.includes(b.slug)
                        ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                        : (isDark ? 'bg-white/[0.06] text-white/75 border-white/[0.12] hover:bg-white/[0.12]' : 'bg-black/[0.04] text-[#525252] border-black/[0.08] hover:bg-black/[0.08]')"
                    >
                      {{ b.name }}
                    </button>
                  </div>
                </div>
              </div>

              <div class="pt-1 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showEditUserModal = false" 
                  class="editor-glass-btn h-[36px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer apple-press"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="submit" 
                  class="h-[36px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer border-0 transition-all apple-press"
                  :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
                >
                  {{ pick('Save Changes', 'Simpan Perubahan') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 5: Password Reset -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showPasswordModal && targetUserForPassword" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showPasswordModal = false"
        >
          <div
            class="studio-glass-modal w-full max-w-[400px] overflow-hidden flex flex-col animate-apple-pop"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
          >
            <div
              class="px-5 py-3.5 border-b-[0.5px] flex items-center justify-between"
              :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
            >
              <h3 class="text-[15px] font-medium">{{ pick('Reset Password', 'Reset Kata Sandi') }}</h3>
              <button 
                type="button" 
                @click="showPasswordModal = false" 
                class="size-7 rounded-full flex items-center justify-center cursor-pointer border-0 transition-colors"
                :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.15] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#111111]'"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <div class="p-5 flex flex-col gap-4">
              <p class="text-[12px]" :class="isDark ? 'text-white/55' : 'text-[#6e6e73]'">
                {{ pick('New temporary password for', 'Kata sandi sementara baru untuk') }} <b class="font-medium" :class="isDark ? 'text-white' : 'text-[#111111]'">{{ targetUserForPassword.name }}</b>:
              </p>

              <div class="flex items-center gap-2">
                <input 
                  v-model="updatedPasswordValue" 
                  type="text" 
                  class="flex-1 h-[36px] px-3 rounded-[10px] border-[0.5px] text-[13px] font-mono outline-none transition-colors"
                  :class="isDark
                    ? 'bg-white/[0.06] border-transparent text-white focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
                    : 'bg-white border-black/[0.10] text-[#111111] focus:border-[#0D72CB]'"
                />
                <button 
                  type="button" 
                  @click="copyResetPassword" 
                  class="editor-glass-btn h-[36px] px-3.5 rounded-full text-[12px] font-medium cursor-pointer apple-press shrink-0"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Copy', 'Salin') }}
                </button>
              </div>

              <div class="pt-1 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showPasswordModal = false" 
                  class="editor-glass-btn h-[36px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer apple-press"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="button" 
                  @click="handlePasswordUpdateSubmit" 
                  class="h-[36px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer border-0 transition-all apple-press"
                  :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
                >
                  {{ pick('Save Password', 'Simpan Kata Sandi') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 6: Build Master Template -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showBuildTemplateModal" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showBuildTemplateModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[480px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('New Template', 'Template Baru') }}</h3>
              <button 
                type="button" 
                @click="showBuildTemplateModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <form @submit.prevent="handleBuildTemplateSubmit(false)" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Template Name', 'Nama Template') }}</label>
                <input 
                  v-model="newTemplateName" 
                  type="text" 
                  required 
                  :placeholder="pick('e.g. VIP Drop & QR Pass', 'mis. Event VIP & Tiket QR')" 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all placeholder:text-neutral-500"
                />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Category', 'Kategori') }}</label>
                  <select 
                    v-model="newTemplateCategory" 
                    class="w-full h-[36px] px-3 rounded-[8px] bg-[#1a1a1a] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                  >
                    <option value="raffle">{{ pick('Raffle Drop', 'Raffle Drop') }}</option>
                    <option value="rsvp">{{ pick('VIP RSVP Pass', 'RSVP VIP') }}</option>
                    <option value="hype_drop">{{ pick('Hype Drop Event', 'Event Hype Drop') }}</option>
                    <option value="lookbook">{{ pick('Lookbook Showcase', 'Katalog Lookbook') }}</option>
                    <option value="pass">{{ pick('Guest QR Pass', 'Tiket QR Tamu') }}</option>
                    <option value="custom">{{ pick('Custom Layout', 'Layout Kustom') }}</option>
                  </select>
                </div>

                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Initial Status', 'Status Awal') }}</label>
                  <select 
                    v-model="newTemplateStatus" 
                    class="w-full h-[36px] px-3 rounded-[8px] bg-[#1a1a1a] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                  >
                    <option value="published">{{ pick('Published (Available)', 'Tayang (Tersedia)') }}</option>
                    <option value="draft">{{ pick('Draft (Private)', 'Draf (Privat)') }}</option>
                  </select>
                </div>
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Description', 'Deskripsi') }}</label>
                <textarea 
                  v-model="newTemplateDesc" 
                  rows="2"
                  :placeholder="pick('Short description of what this template is for...', 'Deskripsi singkat fungsi template ini...')" 
                  class="w-full p-2.5 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all resize-none placeholder:text-neutral-500"
                />
              </div>

              <div class="pt-2 flex items-center justify-between">
                <button 
                  type="button" 
                  @click="showBuildTemplateModal = false" 
                  class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <div class="flex items-center gap-2">
                  <button 
                    type="submit" 
                    class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-200 transition-colors cursor-pointer"
                  >
                    {{ pick('Save Template', 'Simpan Template') }}
                  </button>
                  <button 
                    type="button"
                    @click="handleBuildTemplateSubmit(true)"
                    class="px-4 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-semibold transition-colors apple-press cursor-pointer border-none flex items-center gap-1.5"
                  >
                    <span>{{ pick('Save & Open in Studio', 'Simpan & Buka di Studio') }}</span>
                    <ExternalLink class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 7: Edit Template Details -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div 
          v-if="showEditTemplateModal && targetTemplateForEdit" 
          class="fixed inset-0 z-50 studio-glass-scrim flex items-center justify-center p-4 font-sans tracking-normal select-none"
          @click.self="showEditTemplateModal = false"
        >
          <div class="studio-glass-modal is-dark w-full max-w-[440px] overflow-hidden flex flex-col animate-apple-pop text-white">
            <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 class="text-[15px] font-medium text-white">{{ pick('Edit Template', 'Edit Template') }}</h3>
              <button 
                type="button" 
                @click="showEditTemplateModal = false" 
                class="size-7 rounded-[6px] hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer border-none bg-transparent"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <form @submit.prevent="handleEditTemplateSubmit" class="p-5 flex flex-col gap-4">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Template Name', 'Nama Template') }}</label>
                <input 
                  v-model="editTemplateName" 
                  type="text" 
                  required 
                  class="w-full h-[36px] px-3 rounded-[8px] bg-white/[0.05] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Category', 'Kategori') }}</label>
                  <select 
                    v-model="editTemplateCategory" 
                    class="w-full h-[36px] px-3 rounded-[8px] bg-[#1a1a1a] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                  >
                    <option value="raffle">{{ pick('Raffle Drop', 'Raffle Drop') }}</option>
                    <option value="rsvp">{{ pick('VIP RSVP Pass', 'RSVP VIP') }}</option>
                    <option value="hype_drop">{{ pick('Hype Drop Event', 'Event Hype Drop') }}</option>
                    <option value="lookbook">{{ pick('Lookbook Showcase', 'Katalog Lookbook') }}</option>
                    <option value="pass">{{ pick('Guest QR Pass', 'Tiket QR Tamu') }}</option>
                    <option value="custom">{{ pick('Custom Layout', 'Layout Kustom') }}</option>
                  </select>
                </div>

                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-normal text-neutral-400 font-medium">{{ pick('Status', 'Status') }}</label>
                  <select 
                    v-model="editTemplateStatus" 
                    class="w-full h-[36px] px-3 rounded-[8px] bg-[#1a1a1a] border border-white/15 text-[12.5px] font-sans font-light text-white outline-none focus:border-white/40 focus:bg-white/[0.08] transition-all"
                  >
                    <option value="published">{{ pick('Published', 'Tayang') }}</option>
                    <option value="draft">{{ pick('Draft', 'Draf') }}</option>
                  </select>
                </div>
              </div>

              <div class="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  @click="showEditTemplateModal = false" 
                  class="px-3.5 h-[32px] rounded-[8px] border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button 
                  type="submit" 
                  class="px-4 h-[32px] rounded-[8px] bg-white text-black hover:bg-neutral-200 text-[12px] font-semibold transition-colors cursor-pointer border-none apple-press"
                >
                  {{ pick('Save Changes', 'Simpan Perubahan') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal 9: What's New Modal -->
    <WhatsNewModal 
      :is-open="showWhatsNewModal" 
      :dark="isDark"
      @close="showWhatsNewModal = false" 
    />

    <!-- Modal 10: Setup New Project Wizard (Superadmin can pick any brand) -->
    <SetupProjectModal
      :is-open="showSetupModal"
      :dark="isDark"
      @close="showSetupModal = false"
    />

    <!-- Modal 11: All Projects Hub across all brands (or filtered to a specific brand) -->
    <AllProjectsModal
      :is-open="showAllProjectsModal"
      :dark="isDark"
      :brand-filter="projectsModalBrandFilter"
      @close="showAllProjectsModal = false; projectsModalBrandFilter = null"
      @open-setup-modal="openSetupFromProjects"
    />

    <!-- Studio Liquid Glass Toast (Exact Campaign Hub Parity) -->
    <Transition name="fade">
      <div
        v-if="editorStore.activeToastMessage"
        class="fixed bottom-[24px] left-1/2 -translate-x-1/2 z-[90] backdrop-blur-2xl border-[0.5px] rounded-full px-4 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.18)] flex items-center gap-2.5 select-none max-w-[92vw]"
        :class="isDark ? 'bg-[#212121]/95 border-white/[0.12] text-white' : 'bg-white/95 border-black/[0.09] text-[#111111]'"
        role="status"
      >
        <div class="size-2 rounded-full bg-[#0D72CB] shrink-0" />
        <p class="font-sans text-[12px] font-medium">{{ editorStore.activeToastMessage }}</p>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { 
  Plus, X, ExternalLink, ChevronRight, ChevronLeft, Layers, Building2, Boxes, Users, CheckCircle2, Search,
  Settings, ShieldCheck, ScanLine, LayoutGrid, ListFilter, UserPlus, ArrowRight, RefreshCw
} from 'lucide-vue-next';

import { useAuthStore, type UserAccount, type UserRole } from '../stores/authStore.ts';
import { useBrandStore } from '../stores/brandStore.ts';
import { useEditorStore } from '../stores/editorStore.ts';
import { useThemeStore } from '../stores/themeStore.ts';
import { useI18n } from '../i18n/index.ts';
import { FIGMA_ASSETS } from '../constants/figmaAssets.ts';
import InfoHint from '../components/common/InfoHint.vue';
import { glassConfirm, glassPrompt } from '../services/glassDialog.ts';
import NotificationsMenu from '../components/common/NotificationsMenu.vue';
import FocusBlueSheenBorder from '../components/common/FocusBlueSheenBorder.vue';
import UserProfileModal from '../components/modals/UserProfileModal.vue';
import WhatsNewModal from '../components/modals/WhatsNewModal.vue';
import SetupProjectModal from '../components/modals/SetupProjectModal.vue';
import AllProjectsModal from '../components/modals/AllProjectsModal.vue';
import ReviewQueueWorkbench from '../components/dev/ReviewQueueWorkbench.vue';
import BrandsWorkbench from '../components/dev/BrandsWorkbench.vue';
import UserRequestsWorkbench from '../components/dev/UserRequestsWorkbench.vue';
import type { Brand, GlobalTemplate, ProjectItem } from '../types/editor.ts';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick, isId } = useI18n();
const isDark = computed(() => themeStore.isDark);

const showUserProfileModal = ref(false);
const showWhatsNewModal = ref(false);
const showSetupModal = ref(false);
const showAllProjectsModal = ref(false);
const isRefreshingDev = ref(false);

async function handleRefreshDevData() {
  if (isRefreshingDev.value) return;
  isRefreshingDev.value = true;
  try {
    await Promise.all([
      editorStore.loadProjects(),
      brandStore.loadBrands(),
      brandStore.loadTemplates(),
      authStore.loadUsers()
    ]);
    editorStore.showToast(pick('Studio data refreshed.', 'Data Studio diperbarui.'));
  } finally {
    isRefreshingDev.value = false;
  }
}

const subrouteStatusPill = computed(() => {
  void isId.value;
  if (currentTab.value === 'review') {
    const n = pendingProjects.value.length;
    return n > 0
      ? {
          label: n === 1 ? pick('1 waiting', '1 menunggu') : pick('{n} waiting', '{n} menunggu', { n }),
          dotClass: 'bg-[#0D72CB]'
        }
      : {
          label: pick('All clear', 'Semua beres'),
          dotClass: 'bg-moss-500'
        };
  }
  if (currentTab.value === 'requests') {
    const reqs = pendingUsers.value.length;
    return reqs > 0
      ? {
          label: pick('{n} pending', '{n} menunggu', { n: reqs }),
          dotClass: 'bg-[#0D72CB]'
        }
      : {
          label: pick('All clear', 'Semua beres'),
          dotClass: 'bg-moss-500'
        };
  }
  return {
    label: pick('{n} brands', '{n} brand', { n: brandStore.brands.length }),
    dotClass: 'bg-moss-500'
  };
});

function openSetupFromProjects() {
  showAllProjectsModal.value = false;
  showSetupModal.value = true;
}

// ----------------------------------------------------
// Swiss Asterisk Hover State & Option 1 Superadmin Cards
// ----------------------------------------------------
const hoveredNavIdx = ref<number | null>(null);

const asteriskStyle = computed(() => ({
  transform: hoveredNavIdx.value !== null ? `rotate(${(hoveredNavIdx.value + 1) * 30}deg)` : 'rotate(0deg)'
}));

type DevMenuId = 'review' | 'projects' | 'hub' | 'governance';

const liveProjectsCount = computed(() => editorStore.projects.filter(isLiveProject).length);

const devMenuItems = computed(() => {
  void isId.value;
  const pReviews = pendingProjects.value.length;
  const totalProjects = editorStore.projects.length;
  const liveCount = liveProjectsCount.value;
  const bCount = brandStore.brands.length;
  const uCount = teamUsers.value.length;
  const pUsers = pendingUsers.value.length;

  return [
    {
      id: 'review' as DevMenuId,
      title: pick('Review Queue', 'Daftar Review'),
      badge: pReviews > 0 ? pick('{n} New', '{n} Baru', { n: pReviews }) : '0',
      alert: pReviews > 0,
      subtitle: pick('Pending launches & live page updates', 'Pengajuan tayang & update halaman'),
      footerMeta: pReviews > 0
        ? pick('{n} waiting', '{n} menunggu', { n: pReviews })
        : pick('01 · All clear', '01 · Semua beres')
    },
    {
      id: 'projects' as DevMenuId,
      title: pick('All Campaigns', 'Semua Kampanye'),
      badge: String(totalProjects),
      alert: false,
      subtitle: pick('Every draft & live page across all brands', 'Semua draf & halaman tayang lintas brand'),
      footerMeta: pick('02 · {n} live', '02 · {n} tayang', { n: liveCount })
    },
    {
      id: 'hub' as DevMenuId,
      title: pick('Campaign Hub', 'Campaign Hub'),
      badge: String(liveCount),
      alert: false,
      subtitle: pick('Guest lists, raffles, tickets & door scanner', 'Daftar tamu, undian, tiket & scanner pintu'),
      footerMeta: pick('03 · Guests & check-in', '03 · Tamu & check-in')
    },
    {
      id: 'governance' as DevMenuId,
      title: pick('Brands & Access', 'Brand & Akses'),
      badge: pUsers > 0 ? pick('{n} Pending', '{n} Menunggu', { n: pUsers }) : String(bCount),
      alert: pUsers > 0,
      subtitle: pick('Manage brands & user access requests', 'Kelola brand & permintaan akses baru'),
      footerMeta: pUsers > 0
        ? pick('{n} pending', '{n} menunggu', { n: pUsers })
        : pick('04 · {b} brands · {u} active', '04 · {b} brand · {u} aktif', { b: bCount, u: uCount })
    }
  ];
});

const projectsModalBrandFilter = ref<{ id?: string; slug: string; name: string } | null>(null);

function openBrandProjectsModal(brand: Brand) {
  projectsModalBrandFilter.value = { id: brand.id, slug: brand.slug, name: brand.name };
  showAllProjectsModal.value = true;
}

function handleDevMenuAction(id: DevMenuId) {
  switch (id) {
    case 'review':
      router.push('/dev/review');
      break;
    case 'projects':
      projectsModalBrandFilter.value = null;
      showAllProjectsModal.value = true;
      break;
    case 'hub':
      router.push('/hub');
      break;
    case 'governance':
      router.push(pendingUsers.value.length > 0 ? '/dev/requests' : '/dev/brands');
      break;
  }
}

const isGovernanceTab = computed(() => {
  return currentTab.value === 'brands' || currentTab.value === 'requests';
});

const governanceTabs = computed(() => {
  void isId.value;
  return [
    {
      id: 'brands' as DevSubroute,
      route: '/dev/brands',
      label: pick('Brands', 'Brand'),
      count: brandStore.brands.length,
      alert: false
    },
    {
      id: 'requests' as DevSubroute,
      route: '/dev/requests',
      label: pick('User Requests', 'Permintaan Akun'),
      count: pendingUsers.value.length,
      alert: pendingUsers.value.length > 0
    }
  ];
});

function formatCategoryLabel(cat: string): string {
  switch (cat) {
    case 'all': return pick('All Templates', 'Semua Template');
    case 'raffle': return pick('Raffle', 'Raffle');
    case 'rsvp': return pick('RSVP', 'RSVP');
    case 'hype_drop': return pick('Hype Drop', 'Hype Drop');
    case 'lookbook': return pick('Lookbook', 'Lookbook');
    case 'pass': return pick('QR Pass', 'Tiket QR');
    case 'custom': return pick('Custom', 'Kustom');
    default: return cat.replace('_', ' ');
  }
}

// ----------------------------------------------------
// Sub-Route State & Metadata (Option 2: Dedicated Full Viewports)
// ----------------------------------------------------
type DevSubroute = 'review' | 'brands' | 'requests' | 'foundry' | 'roster';

const currentTab = computed<DevSubroute | null>(() => {
  const tab = (route.params.tab as string) || '';
  if (tab === 'roster') return 'requests';
  if (tab === 'foundry') return 'brands';
  return ['review', 'brands', 'requests'].includes(tab) ? (tab as DevSubroute) : null;
});

const subrouteMeta = computed(() => {
  void isId.value;
  switch (currentTab.value) {
    case 'review':
      return {
        title: pick('Review Queue', 'Daftar Review'),
        count: pendingProjects.value.length,
        description: pick(
          'New brand campaigns and live updates waiting for your approval.',
          'Kampanye brand baru dan update halaman tayang yang menunggu persetujuan kamu.'
        )
      };
    case 'requests':
      return {
        title: pick('Brands & Access', 'Brand & Akses'),
        count: pendingUsers.value.length,
        description: pick(
          'Approve new account requests and manage Studio access.',
          'Setujui permintaan akun baru dan kelola akses Studio.'
        )
      };
    case 'brands':
      return {
        title: pick('Brands & Access', 'Brand & Akses'),
        count: brandStore.brands.length,
        description: pick(
          'Manage brands, public links, and team access.',
          'Kelola brand, link publik, dan akses tim.'
        )
      };
    default:
      return { title: '', description: '' };
  }
});

// ----------------------------------------------------
// Smart Dynamic Dev Welcome Message (Always 2-Line Editorial Stack)
// ----------------------------------------------------
const adaptiveDevGreeting = computed<{ line1: string; line2: string }>(() => {
  void isId.value;
  const now = new Date();
  const hour = now.getHours();
  const firstName = authStore.currentUser?.name?.trim().split(/\s+/)[0] || '';
  const pendingCount = pendingProjects.value.length;
  const brandCount = brandStore.brands.length;
  const liveDropsCount = editorStore.projects.filter(isLiveProject).length;
  const seed = (hour + now.getDate()) % 3;

  // 1. High Priority: Pending Runway Reviews (Operational Intelligence)
  if (pendingCount > 0) {
    if (firstName && seed === 0) {
      return pendingCount === 1
        ? {
            line1: pick('1 campaign waiting', '1 kampanye menunggu'),
            line2: pick('for your review, {name}.', 'review kamu, {name}.', { name: firstName })
          }
        : {
            line1: pick('{n} campaigns waiting', '{n} kampanye menunggu', { n: pendingCount }),
            line2: pick('for your review, {name}.', 'review kamu, {name}.', { name: firstName })
          };
    }
    if (seed === 1) {
      return pendingCount === 1
        ? {
            line1: pick('1 campaign ready', '1 kampanye siap'),
            line2: pick('in the review queue.', 'di antrean review.')
          }
        : {
            line1: pick('{n} campaigns ready', '{n} kampanye siap', { n: pendingCount }),
            line2: pick('in the review queue.', 'di antrean review.')
          };
    }
    return pendingCount === 1
      ? {
          line1: pick('1 campaign ready', '1 kampanye siap'),
          line2: pick('for your approval.', 'untuk disetujui.')
        }
      : {
          line1: pick('{n} campaigns ready', '{n} kampanye siap', { n: pendingCount }),
          line2: pick('for your approval.', 'untuk disetujui.')
        };
  }

  // 2. High Footfall / Live Drops Running in the Wild
  if (liveDropsCount > 0 && seed === 2) {
    if (firstName) {
      return liveDropsCount === 1
        ? {
            line1: pick('1 campaign is live', '1 kampanye tayang'),
            line2: pick('across {brands} brands, {name}.', 'di {brands} brand, {name}.', { brands: brandCount, name: firstName })
          }
        : {
            line1: pick('{n} campaigns are live', '{n} kampanye tayang', { n: liveDropsCount }),
            line2: pick('across {brands} brands, {name}.', 'di {brands} brand, {name}.', { brands: brandCount, name: firstName })
          };
    }
    return liveDropsCount === 1
      ? {
          line1: pick('1 live campaign', '1 kampanye tayang'),
          line2: pick('running right now.', 'sedang berjalan.')
        }
      : {
          line1: pick('{n} live campaigns', '{n} kampanye tayang', { n: liveDropsCount }),
          line2: pick('running right now.', 'sedang berjalan.')
        };
  }

  // 3. Time-of-Day + Monogram Persona Atmospheric (Always 2 balanced lines)
  // Morning: 05:00 - 11:59
  if (hour >= 5 && hour < 12) {
    const morning = firstName ? [
      {
        line1: pick('Good morning,', 'Selamat pagi,'),
        line2: `${firstName}.`
      },
      {
        line1: pick('Fresh morning', 'Pagi yang segar'),
        line2: pick('in the Studio, {name}.', 'di Studio, {name}.', { name: firstName })
      },
      {
        line1: pick('All brands are', 'Semua brand'),
        line2: pick('in good shape, {name}.', 'aman terkendali, {name}.', { name: firstName })
      }
    ] : [
      {
        line1: pick('Good morning.', 'Selamat pagi.'),
        line2: pick('Studio is ready.', 'Studio sudah siap.')
      },
      {
        line1: pick('All brands are', 'Semua brand'),
        line2: pick('in good shape.', 'aman terkendali.')
      },
      {
        line1: pick('Everything’s ready', 'Semuanya siap'),
        line2: pick('for today.', 'untuk hari ini.')
      }
    ];
    return morning[seed % morning.length];
  }

  // Afternoon: 12:00 - 17:59
  if (hour >= 12 && hour < 18) {
    const afternoon = firstName ? [
      {
        line1: pick('Good afternoon,', 'Selamat siang,'),
        line2: `${firstName}.`
      },
      {
        line1: pick('Studio overview', 'Ringkasan Studio'),
        line2: pick('is ready, {name}.', 'siap dicek, {name}.', { name: firstName })
      },
      {
        line1: pick('Everything’s running', 'Semua brand jalan'),
        line2: pick('smoothly, {name}.', 'lancar, {name}.', { name: firstName })
      }
    ] : [
      {
        line1: pick('Everything’s running', 'Semua brand jalan'),
        line2: pick('smoothly today.', 'lancar hari ini.')
      },
      {
        line1: pick('Good afternoon.', 'Selamat siang.'),
        line2: pick('All brands steady.', 'Semua brand aman.')
      },
      {
        line1: pick('Studio overview', 'Ringkasan Studio'),
        line2: pick('is ready to check.', 'siap dicek.')
      }
    ];
    return afternoon[seed % afternoon.length];
  }

  // Evening: 18:00 - 22:59
  if (hour >= 18 && hour < 23) {
    const evening = firstName ? [
      {
        line1: pick('Good evening,', 'Selamat malam,'),
        line2: `${firstName}.`
      },
      {
        line1: pick('Evening check-in', 'Cek sore-malam'),
        line2: pick('across all brands, {name}.', 'semua brand, {name}.', { name: firstName })
      },
      {
        line1: pick('Wrapping up', 'Beresin event'),
        line2: pick('today’s events, {name}.', 'hari ini, {name}.', { name: firstName })
      }
    ] : [
      {
        line1: pick('Good evening.', 'Selamat malam.'),
        line2: pick('All brands steady.', 'Semua brand aman.')
      },
      {
        line1: pick('Evening check-in', 'Cek malam'),
        line2: pick('across all brands.', 'buat semua brand.')
      },
      {
        line1: pick('All brands', 'Semua brand'),
        line2: pick('accounted for.', 'aman terkendali.')
      }
    ];
    return evening[seed % evening.length];
  }

  // Late Night: 23:00 - 04:59
  const night = firstName ? [
    {
      line1: pick('Working late', 'Masih lembur'),
      line2: pick('tonight, {name}?', 'malam ini, {name}?', { name: firstName })
    },
    {
      line1: pick('Quiet hours', 'Suasana tenang'),
      line2: pick('in the Studio, {name}.', 'di Studio, {name}.', { name: firstName })
    },
    {
      line1: pick('All brands are', 'Semua brand aman'),
      line2: pick('steady tonight, {name}.', 'malam ini, {name}.', { name: firstName })
    }
  ] : [
    {
      line1: pick('Late-night', 'Cek tengah'),
      line2: pick('check-in.', 'malam.')
    },
    {
      line1: pick('Quiet hours', 'Suasana tenang'),
      line2: pick('in the Studio.', 'di Studio.')
    },
    {
      line1: pick('All brands are', 'Semua brand'),
      line2: pick('steady tonight.', 'aman malam ini.')
    }
  ];
  return night[seed % night.length];
});

// ----------------------------------------------------
// Search & Filter Collections
// ----------------------------------------------------
const brandSearchQuery = ref('');
const filteredBrands = computed(() => {
  const q = brandSearchQuery.value.trim().toLowerCase();
  if (!q) return brandStore.brands;
  return brandStore.brands.filter(b => b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q));
});

const selectedFoundryCategory = ref<string>('all');
const filteredFoundryTemplates = computed(() => {
  if (selectedFoundryCategory.value === 'all') return brandStore.templates;
  return brandStore.templates.filter(t => t.category === selectedFoundryCategory.value);
});

const userSearchQuery = ref('');
const selectedRoleFilter = ref<'all' | 'superadmin' | 'editor' | 'gate'>('all');
const selectedBrandFilter = ref<string>('all');
const rosterViewMode = ref<'grouped' | 'table'>('grouped');

const superadminCount = computed(() => teamUsers.value.filter(u => u.role === 'superadmin').length);
const brandPicCount = computed(() => teamUsers.value.filter(u => u.role === 'editor' || (!u.role && u.role !== 'superadmin' && u.role !== 'gate')).length);
const gatePicCount = computed(() => teamUsers.value.filter(u => u.role === 'gate').length);

const filteredTeamUsers = computed(() => {
  const q = userSearchQuery.value.trim().toLowerCase();
  const role = selectedRoleFilter.value;
  const brand = selectedBrandFilter.value;

  return teamUsers.value.filter(u => {
    // Role filter
    if (role === 'superadmin' && u.role !== 'superadmin') return false;
    if (role === 'editor' && u.role !== 'editor' && u.role) return false;
    if (role === 'gate' && u.role !== 'gate') return false;

    // Brand filter
    if (brand !== 'all') {
      const brands = u.assignedBrands || [];
      if (!brands.includes('all') && !brands.includes(brand)) return false;
    }

    // Search query
    if (q) {
      const matchName = u.name.toLowerCase().includes(q);
      const matchEmail = u.email.toLowerCase().includes(q);
      const matchRole = (u.role || 'editor').toLowerCase().includes(q);
      const matchBrand = (u.assignedBrands || []).some(b => b.toLowerCase().includes(q));
      if (!matchName && !matchEmail && !matchRole && !matchBrand) return false;
    }

    return true;
  });
});

const superadminUsers = computed(() => filteredTeamUsers.value.filter(u => u.role === 'superadmin'));
const brandPicUsers = computed(() => filteredTeamUsers.value.filter(u => u.role === 'editor' || (!u.role && u.role !== 'superadmin' && u.role !== 'gate')));
const gateUsers = computed(() => filteredTeamUsers.value.filter(u => u.role === 'gate'));

function formatBrandName(slugOrId: string): string {
  if (slugOrId === 'all') return pick('All Brands', 'Semua Brand');
  const found = brandStore.brands.find(b => b.slug === slugOrId || b.id === slugOrId);
  return found ? found.name : slugOrId;
}

const userInitials = computed(() => {
  const name = authStore.currentUser?.name || 'Superadmin Lead';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

function handleOpenProjects() {
  showUserProfileModal.value = false;
  showAllProjectsModal.value = true;
}

function handleOpenWhatsNew() {
  showUserProfileModal.value = false;
  showWhatsNewModal.value = true;
}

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

// Pending Review projects
const pendingProjects = computed(() => {
  return editorStore.projects.filter(isAwaitingReview);
});

function isAwaitingReview(p: ProjectItem): boolean {
  return p.status === 'pending_review' || Boolean(p.pending_update_at);
}

function isLiveProject(p: ProjectItem): boolean {
  return Number(p.live_version || 0) > 0 || p.status === 'approved' || p.status === 'published';
}

function formatProjectStatus(p: ProjectItem): string {
  if (isLiveProject(p)) return pick('Live', 'Tayang');
  if (isAwaitingReview(p)) return pick('Needs Review', 'Perlu Review');
  return pick('Draft', 'Draf');
}

function getBrandDropCount(brand: Brand): number {
  return editorStore.projects.filter(p => p.brand_id === brand.id || p.brand_slug === brand.slug).length;
}

function getBrandProjects(brand: Brand): ProjectItem[] {
  return editorStore.projects.filter(p => p.brand_id === brand.id || p.brand_slug === brand.slug);
}

function getBrandPics(brand: Brand): UserAccount[] {
  const bId = brand.id;
  const bSlug = brand.slug;
  return teamUsers.value.filter(u => u.assignedBrands?.includes(bId) || u.assignedBrands?.includes(bSlug) || u.assignedBrands?.includes('all'));
}

const teamUsers = computed(() => {
  return authStore.users.filter(u => !u.status || u.status === 'active');
});

/**
 * People who applied from the login page. They are stored as 'pending', which the
 * roster and brand lists leave out, so without this list nobody could ever see or
 * approve them.
 */
const pendingUsers = computed(() => authStore.users.filter(u => u.status === 'pending'));
const pendingBrandChoice = ref<Record<string, string>>({});
const pendingActionId = ref('');

/** Applicants pick a brand by display name ("On Running"); brand access is matched by slug. */
function suggestBrandForRequest(user: UserAccount): string {
  const norm = (v: string) => String(v || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const requested of user.assignedBrands || []) {
    if (requested === 'all') return 'all';
    const found = brandStore.brands.find(b => norm(b.slug) === norm(requested) || norm(b.name) === norm(requested) || b.id === requested);
    if (found) return found.slug;
  }
  return 'all';
}

async function handleApprovePending(user: UserAccount) {
  const brand = pendingBrandChoice.value[user.id] ?? suggestBrandForRequest(user);
  pendingActionId.value = user.id;
  try {
    const ok = await authStore.updateUser(user.id, { status: 'active', role: 'editor', assignedBrands: [brand] });
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t approve {name}. Please try again.', 'Gagal menyetujui {name}. Coba lagi ya.', { name: user.name }));
      return;
    }
    editorStore.showToast(pick('{name} approved for {brand}.', '{name} disetujui untuk {brand}.', { name: user.name, brand: formatBrandName(brand) }));
  } finally {
    pendingActionId.value = '';
  }
}

async function handleDeclinePending(user: UserAccount) {
  if (!(await glassConfirm({
    title: pick('Decline request?', 'Tolak permintaan?'),
    message: pick('{name} ({email}) won’t get Studio access.', '{name} ({email}) tidak akan dapat akses Studio.', { name: user.name, email: user.email }),
    confirmLabel: pick('Decline', 'Tolak'),
    danger: true
  }))) return;
  pendingActionId.value = user.id;
  try {
    const ok = await authStore.removeUser(user.id);
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t decline {name}. Please try again.', 'Gagal menolak {name}. Coba lagi ya.', { name: user.name }));
      return;
    }
    editorStore.showToast(pick('Request declined.', 'Permintaan ditolak.'));
  } finally {
    pendingActionId.value = '';
  }
}

// ESC & 1-4 quick navigation listener
function handleGlobalKeydown(e: KeyboardEvent) {
  const anyModalOpen = Boolean(
    showAssignPicModal.value ||
    showAddBrandModal.value ||
    showBrandDetailsModal.value ||
    showAddUserModal.value ||
    showEditUserModal.value ||
    showPasswordModal.value ||
    showBuildTemplateModal.value ||
    showEditTemplateModal.value ||
    showUserProfileModal.value ||
    showWhatsNewModal.value ||
    showSetupModal.value ||
    showAllProjectsModal.value
  );

  if (e.key === 'Escape') {
    if (showAssignPicModal.value) {
      showAssignPicModal.value = false;
      return;
    }
    if (anyModalOpen) return;
    if (currentTab.value) {
      router.push('/dev');
    }
    return;
  }

  // On /dev home: press 1-4 to jump directly into Review Queue, All Projects, Campaign Hub, or Governance
  if (!currentTab.value && !anyModalOpen && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
      return;
    }
    const shortcuts: Record<string, DevMenuId> = {
      '1': 'review',
      '2': 'projects',
      '3': 'hub',
      '4': 'governance'
    };
    if (shortcuts[e.key]) {
      e.preventDefault();
      handleDevMenuAction(shortcuts[e.key]);
    }
  }
}

// Initialization & Teardown
onMounted(async () => {
  window.addEventListener('keydown', handleGlobalKeydown);
  await brandStore.loadBrands();
  await brandStore.loadTemplates();
  await authStore.loadUsers();
  await editorStore.loadProjects();
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
});

// Brand House → "+ Add PIC": pick existing people from the Team Roster.
const showAssignPicModal = ref(false);
const brandTeamModalMode = ref<'members' | 'invite'>('members');
const assignPicBrand = ref<Brand | null>(null);
const assignPicSearch = ref('');
const assignPicBusyId = ref('');

function handleAddPicForBrand(brand: Brand) {
  assignPicBrand.value = brand;
  brandTeamModalMode.value = 'members';
  assignPicSearch.value = '';
  existingMemberSearch.value = '';
  showAssignPicModal.value = true;
}

const inviteModalMode = ref<'new' | 'existing'>('new');
const existingMemberSearch = ref('');

/** Fallback for someone who is not on the roster yet: the invite form, with this brand preselected. */
function openInviteForBrand(brand: Brand) {
  showAssignPicModal.value = false;
  inviteModalMode.value = 'new';
  existingMemberSearch.value = '';
  newUserName.value = '';
  newUserEmail.value = '';
  newUserRole.value = 'editor';
  newUserBrands.value = [brand.slug];
  showAddUserModal.value = true;
}

function hasGlobalAccess(u: UserAccount): boolean {
  return u.role === 'superadmin' || (u.assignedBrands || []).includes('all');
}

/** Assigned to this brand specifically (stored by slug, or by id in older accounts). */
function isPicOfBrand(u: UserAccount, brand: Brand): boolean {
  return (u.assignedBrands || []).some(b => b === brand.slug || b === brand.id);
}

function otherBrandsOf(u: UserAccount, brand: Brand): string[] {
  return (u.assignedBrands || []).filter(b => b !== 'all' && b !== brand.slug && b !== brand.id);
}

/** ONLY members who actually belong to this brand (brand-specific PICs + global admins). */
const brandAssignedMembers = computed(() => {
  const brand = assignPicBrand.value;
  if (!brand) return [];
  const q = assignPicSearch.value.trim().toLowerCase();
  return teamUsers.value
    .filter(u => u.role !== 'gate' && (isPicOfBrand(u, brand) || hasGlobalAccess(u)))
    .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    .sort((a, b) => {
      const rank = (u: UserAccount) => (isPicOfBrand(u, brand) ? 0 : 1);
      return rank(a) - rank(b) || a.name.localeCompare(b.name);
    });
});

/** Existing active Studio members NOT yet assigned to this brand (only surfaced inside Invite → Add Existing). */
const unassignedExistingCandidates = computed(() => {
  const brand = assignPicBrand.value;
  if (!brand) return [];
  const q = existingMemberSearch.value.trim().toLowerCase();
  return teamUsers.value
    .filter(u => u.role !== 'gate' && !isPicOfBrand(u, brand) && !hasGlobalAccess(u))
    .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
});

async function togglePicAssignment(user: UserAccount, brand: Brand) {
  if (hasGlobalAccess(user)) return;
  const assigned = isPicOfBrand(user, brand);
  const current = user.assignedBrands || [];
  const next = assigned
    ? current.filter(b => b !== brand.slug && b !== brand.id)
    : [...current.filter(b => b !== 'all'), brand.slug];
  assignPicBusyId.value = user.id;
  try {
    const ok = await authStore.updateUser(user.id, { assignedBrands: next });
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t update {name}. Please try again.', 'Gagal memperbarui {name}. Coba lagi ya.', { name: user.name }));
      return;
    }
    editorStore.showToast(
      assigned
        ? pick('{name} removed from {brand}.', '{name} dihapus dari {brand}.', { name: user.name, brand: brand.name })
        : pick('{name} assigned to {brand}.', '{name} ditugaskan ke {brand}.', { name: user.name, brand: brand.name })
    );
  } finally {
    assignPicBusyId.value = '';
  }
}

function handleCreateCampaignForBrand(brand: Brand) {
  brandStore.setActiveBrand(brand);
  editorStore.createNewProject(pick('{brand} Campaign', 'Kampanye {brand}', { brand: brand.name }), undefined, []);
  router.push('/editor');
}

function handleInspectProject(project: ProjectItem) {
  const brand = brandStore.brands.find(b => b.id === project.brand_id || b.slug === project.brand_slug);
  if (brand) brandStore.setActiveBrand(brand);
  editorStore.openProjectById(project.id);
  router.push('/editor');
}

async function handleApproveProject(projectId: string) {
  const p = editorStore.projects.find(proj => proj.id === projectId);
  if (!p || !(await glassConfirm({ 
    title: isLiveProject(p) ? pick('Publish update?', 'Tayangkan update?') : pick('Approve & publish?', 'Setujui & tayangkan?'), 
    message: isLiveProject(p)
      ? pick('Visitors on “{title}” will see the update right away.', 'Pengunjung di “{title}” akan langsung melihat perubahannya.', { title: p.title })
      : pick('“{title}” will go live right away.', '“{title}” akan langsung tayang untuk publik.', { title: p.title }), 
    confirmLabel: pick('Publish Now', 'Tayangkan Sekarang') 
  }))) return;
  try {
    const res = await editorStore.transitionProject(projectId, 'publish');
    if (res.ok) {
      editorStore.showToast(pick('“{title}” is now live.', '“{title}” sudah tayang.', { title: p.title }));
    } else {
      editorStore.showToast(res.error || pick('Couldn’t approve this campaign.', 'Gagal menyetujui kampanye ini.'));
    }
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t approve this campaign.', 'Gagal menyetujui kampanye ini.'));
  }
}

async function handleDeclineProject(projectId: string) {
  const p = editorStore.projects.find(proj => proj.id === projectId);
  const note = await glassPrompt({
    title: pick('Request changes', 'Minta revisi'),
    message: pick('Let the brand team know what to update in “{title}”.', 'Kasih tahu tim brand apa yang perlu direvisi di “{title}”.', { title: p?.title || pick('this campaign', 'kampanye ini') }),
    placeholder: pick('e.g. Update launch date and upload a sharper poster', 'mis. Ubah tanggal acara dan unggah poster yang lebih tajam'),
    confirmLabel: pick('Send back', 'Kirim balik')
  });
  if (note === null) return;
  try {
    const res = await editorStore.transitionProject(projectId, 'decline', note);
    if (res.ok) {
      editorStore.showToast(pick('Sent “{title}” back to the brand team.', '“{title}” dikirim balik ke tim brand.', { title: p?.title || pick('Campaign', 'Kampanye') }));
    } else {
      editorStore.showToast(res.error || pick('Couldn’t send back this campaign.', 'Gagal mengembalikan kampanye ini.'));
    }
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t send back this campaign.', 'Gagal mengembalikan kampanye ini.'));
  }
}

// ----------------------------------------------------
// Modal Handlers & Operations
// ----------------------------------------------------
const showAddBrandModal = ref(false);
const newBrandName = ref('');
const newBrandSlug = ref('');

async function handleAddBrandSubmit() {
  if (!newBrandName.value.trim()) return;
  const slug = newBrandSlug.value.trim() || newBrandName.value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  try {
    const created = await brandStore.addBrand({ name: newBrandName.value.trim(), slug });
    editorStore.showToast(pick('Brand “{name}” created.', 'Brand “{name}” berhasil dibuat.', { name: created.name }));
    showAddBrandModal.value = false;
    newBrandName.value = '';
    newBrandSlug.value = '';
    router.push('/dev/brands');
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t create brand.', 'Gagal membuat brand.'));
  }
}

const showBrandDetailsModal = ref(false);
const targetBrandForDetails = ref<Brand | null>(null);
const editBrandName = ref('');
const editBrandSlug = ref('');

function openBrandDetailsModal(brand: Brand) {
  targetBrandForDetails.value = brand;
  editBrandName.value = brand.name;
  editBrandSlug.value = brand.slug;
  showBrandDetailsModal.value = true;
}

async function handleSaveBrandDetails() {
  if (!targetBrandForDetails.value || !editBrandName.value.trim()) return;
  try {
    await brandStore.updateBrand(targetBrandForDetails.value.id, {
      name: editBrandName.value.trim(),
      slug: editBrandSlug.value.trim()
    });
    editorStore.showToast(pick('Updated “{name}”.', '“{name}” diperbarui.', { name: editBrandName.value }));
    showBrandDetailsModal.value = false;
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t update brand.', 'Gagal memperbarui brand.'));
  }
}

async function handleRemoveBrand(brand: Brand) {
  if (await glassConfirm({
    title: pick('Remove brand?', 'Hapus brand?'),
    message: pick('All projects under “{name}” will be unlinked from this brand.', 'Semua proyek di bawah “{name}” akan dilepas dari brand ini.', { name: brand.name }),
    confirmLabel: pick('Remove', 'Hapus'),
    danger: true
  })) {
    try {
      await brandStore.removeBrand(brand.id);
      editorStore.showToast(pick('Brand removed.', 'Brand dihapus.'));
      showBrandDetailsModal.value = false;
    } catch (err: any) {
      editorStore.showToast(err?.message || pick('Couldn’t remove brand.', 'Gagal menghapus brand.'));
    }
  }
}

// User Accounts (Multi-Brand Eligible Access)
const showAddUserModal = ref(false);
const newUserName = ref('');
const newUserEmail = ref('');
const newUserRole = ref<'editor' | 'superadmin'>('editor');
const newUserBrands = ref<string[]>(['atmos']);

function toggleBrandSelection(list: string[], slug: string) {
  if (slug === 'all') {
    list.splice(0, list.length, 'all');
    return;
  }
  const allIdx = list.indexOf('all');
  if (allIdx >= 0) list.splice(allIdx, 1);

  const idx = list.indexOf(slug);
  if (idx >= 0) {
    if (list.length > 1) {
      list.splice(idx, 1);
    }
  } else {
    list.push(slug);
  }
}

async function handleAddUserSubmit() {
  if (!newUserName.value.trim() || !newUserEmail.value.trim()) return;
  const brandsToAssign = newUserBrands.value.length > 0 ? [...newUserBrands.value] : ['atmos'];
  try {
    await authStore.addUser({
      name: newUserName.value.trim(),
      email: newUserEmail.value.trim(),
      role: newUserRole.value,
      assignedBrands: brandsToAssign,
      status: 'active'
    });
    editorStore.showToast(pick('Invited {name}.', '{name} berhasil diundang.', { name: newUserName.value }));
    showAddUserModal.value = false;
    newUserName.value = '';
    newUserEmail.value = '';
    newUserBrands.value = [brandStore.brands[0]?.slug || 'atmos'];
    if (!currentTab.value) {
      router.push('/dev/brands');
    }
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t create account.', 'Gagal membuat akun.'));
  }
}

const showEditUserModal = ref(false);
const targetUserForEdit = ref<UserAccount | null>(null);
const editUserName = ref('');
const editUserEmail = ref('');
const editUserRole = ref<UserRole>('editor');
const editUserBrands = ref<string[]>(['all']);

function openEditUserModal(user: UserAccount) {
  targetUserForEdit.value = user;
  editUserName.value = user.name;
  editUserEmail.value = user.email;
  editUserRole.value = user.role || 'editor';
  const existing = Array.isArray(user.assignedBrands) && user.assignedBrands.length > 0
    ? [...user.assignedBrands]
    : ['all'];
  editUserBrands.value = existing;
  showEditUserModal.value = true;
}

async function handleEditUserSubmit() {
  if (!targetUserForEdit.value || !editUserName.value.trim()) return;
  const brandsToSave = editUserRole.value === 'gate'
    ? []
    : (editUserBrands.value.length > 0 ? [...editUserBrands.value] : ['atmos']);
  try {
    await authStore.updateUser(targetUserForEdit.value.id, {
      name: editUserName.value.trim(),
      email: editUserEmail.value.trim(),
      role: editUserRole.value,
      assignedBrands: brandsToSave
    });
    editorStore.showToast(pick('Account updated.', 'Akun diperbarui.'));
    showEditUserModal.value = false;
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t update account.', 'Gagal memperbarui akun.'));
  }
}

async function handleRemoveUser(user: UserAccount) {
  if (await glassConfirm({
    title: pick('Remove account?', 'Hapus akun?'),
    message: pick('Remove {name} from Studio access.', 'Hapus {name} dari akses Studio.', { name: user.name }),
    confirmLabel: pick('Remove', 'Hapus'),
    danger: true
  })) {
    try {
      await authStore.removeUser(user.id);
      editorStore.showToast(pick('Account removed.', 'Akun dihapus.'));
    } catch (err: any) {
      editorStore.showToast(err?.message || pick('Couldn’t remove account.', 'Gagal menghapus akun.'));
    }
  }
}

// Password Reset
const showPasswordModal = ref(false);
const targetUserForPassword = ref<UserAccount | null>(null);
const updatedPasswordValue = ref('');

function openPasswordModal(user: UserAccount) {
  targetUserForPassword.value = user;
  updatedPasswordValue.value = Math.random().toString(36).slice(-8);
  showPasswordModal.value = true;
}

async function handlePasswordUpdateSubmit() {
  if (!targetUserForPassword.value || !updatedPasswordValue.value) return;
  try {
    await authStore.updateUserPassword(targetUserForPassword.value.id, updatedPasswordValue.value);
    editorStore.showToast(pick('Password updated.', 'Kata sandi diperbarui.'));
    showPasswordModal.value = false;
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t reset password.', 'Gagal mereset kata sandi.'));
  }
}

function copyResetPassword() {
  navigator.clipboard.writeText(updatedPasswordValue.value);
  editorStore.showToast(pick('Password copied.', 'Kata sandi disalin.'));
}

// Templates
const showBuildTemplateModal = ref(false);
const newTemplateName = ref('');
const newTemplateCategory = ref<'raffle' | 'rsvp' | 'hype_drop' | 'lookbook' | 'pass' | 'custom'>('raffle');
const newTemplateStatus = ref<'published' | 'draft'>('published');
const newTemplateDesc = ref('');

function openBuildTemplateModal() {
  newTemplateName.value = '';
  newTemplateCategory.value = 'raffle';
  newTemplateStatus.value = 'published';
  newTemplateDesc.value = '';
  showBuildTemplateModal.value = true;
}

function handleBuildTemplateSubmit(openInStudio = false) {
  if (!newTemplateName.value.trim()) return;
  const newTpl: GlobalTemplate = {
    id: `tpl-${Date.now()}`,
    name: newTemplateName.value.trim(),
    slug: newTemplateName.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category: newTemplateCategory.value,
    status: newTemplateStatus.value,
    description: newTemplateDesc.value || pick('Ready-to-use layout template.', 'Template layout siap pakai.'),
    widget_tree: [],
    is_global_preset: true,
    created_by: 'Superadmin',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  brandStore.addTemplate(newTpl);
  showBuildTemplateModal.value = false;
  editorStore.showToast(pick('Template “{name}” created.', 'Template “{name}” berhasil dibuat.', { name: newTpl.name }));
  router.push('/dev/foundry');

  if (openInStudio) {
    handleEditInStudio(newTpl);
  }
}

const showEditTemplateModal = ref(false);
const targetTemplateForEdit = ref<GlobalTemplate | null>(null);
const editTemplateName = ref('');
const editTemplateCategory = ref<'raffle' | 'rsvp' | 'hype_drop' | 'lookbook' | 'pass' | 'custom'>('raffle');
const editTemplateStatus = ref<'published' | 'draft'>('published');

function openEditTemplateModal(tpl: GlobalTemplate) {
  targetTemplateForEdit.value = tpl;
  editTemplateName.value = tpl.name;
  editTemplateCategory.value = tpl.category;
  editTemplateStatus.value = tpl.status || 'published';
  showEditTemplateModal.value = true;
}

function handleEditTemplateSubmit() {
  if (!targetTemplateForEdit.value || !editTemplateName.value.trim()) return;
  brandStore.updateTemplate(targetTemplateForEdit.value.id, {
    name: editTemplateName.value.trim(),
    category: editTemplateCategory.value,
    status: editTemplateStatus.value
  });
  editorStore.showToast(pick('Template updated.', 'Template diperbarui.'));
  showEditTemplateModal.value = false;
}

async function handleRemoveTemplate(tpl: GlobalTemplate) {
  if (await glassConfirm({
    title: pick('Remove template?', 'Hapus template?'),
    message: pick('Remove “{name}” from shared templates.', 'Hapus “{name}” dari daftar template bersama.', { name: tpl.name }),
    confirmLabel: pick('Remove', 'Hapus'),
    danger: true
  })) {
    brandStore.removeTemplate(tpl.id);
    editorStore.showToast(pick('Template removed.', 'Template dihapus.'));
  }
}

function handleEditInStudio(tpl: GlobalTemplate) {
  editorStore.openTemplateInStudio(tpl);
  router.push(`/editor/template/${encodeURIComponent(tpl.id)}`);
}

async function handleClearMediaConfirm() {
  if (await glassConfirm({
    title: pick('Delete all uploaded images?', 'Hapus semua gambar?'),
    message: pick('Every uploaded image across all brands will be permanently deleted.', 'Semua gambar yang diunggah di seluruh brand akan dihapus permanen.'),
    confirmLabel: pick('Delete All', 'Hapus Semua'),
    danger: true
  })) {
    try {
      const res = await fetch('/api/media', { method: 'DELETE' });
      if (res.ok) {
        editorStore.showToast(pick('All uploaded images deleted.', 'Semua gambar berhasil dihapus.'));
      } else {
        editorStore.showToast(pick('Couldn’t delete images.', 'Gagal menghapus gambar.'));
      }
    } catch {
      editorStore.showToast(pick('Couldn’t delete images.', 'Gagal menghapus gambar.'));
    }
  }
}

function formatDate(iso?: string): string {
  if (!iso) return pick('Recently', 'Baru saja');
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return pick('Recently', 'Baru saja');
  return d.toLocaleDateString(isId.value ? 'id-ID' : 'en-US', { month: 'short', day: 'numeric' });
}
</script>

<style scoped>
/* =========================================================================
   707 DEV COMMAND MONOLITH — LIVING SYSTEMS + 707 SIGNATURE AURA
   Adaptive Light Mode (airy frosted glass) & Dark Mode (smoked obsidian)
   ========================================================================= */

.dev-aura-stage {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.dev-aura-blob {
  position: absolute;
  border-radius: 9999px;
  will-change: transform, opacity;
}

/* 1. Top-right soft 707 Cobalt wave (continuous calm orbital motion) */
.dev-aura-cobalt {
  width: min(66vw, 800px);
  height: min(66vw, 800px);
  top: -18%;
  right: 0%;
  filter: blur(108px);
  -webkit-filter: blur(108px);
  animation: devAuraFlowA 16s ease-in-out infinite;
}

.dev-shell.is-light .dev-aura-cobalt {
  background: radial-gradient(circle at 46% 48%, rgba(13, 114, 203, 0.28) 0%, rgba(14, 165, 233, 0.14) 48%, rgba(56, 189, 248, 0) 74%);
}

.dev-shell.is-dark .dev-aura-cobalt {
  background: radial-gradient(circle at 46% 48%, rgba(13, 114, 203, 0.28) 0%, rgba(30, 136, 229, 0.13) 48%, rgba(13, 114, 203, 0) 74%);
}

/* 2. Mid-right / lower-center Sky-Azure wave (continuous smooth horizontal + vertical tide) */
.dev-aura-cyan {
  width: min(56vw, 680px);
  height: min(58vw, 700px);
  bottom: -22%;
  left: 38%;
  filter: blur(108px);
  -webkit-filter: blur(108px);
  animation: devAuraFlowB 19s ease-in-out infinite;
}

.dev-shell.is-light .dev-aura-cyan {
  background: radial-gradient(ellipse at 50% 44%, rgba(56, 189, 248, 0.24) 0%, rgba(14, 165, 233, 0.12) 46%, rgba(13, 114, 203, 0) 76%);
}

.dev-shell.is-dark .dev-aura-cyan {
  background: radial-gradient(ellipse at 50% 44%, rgba(56, 189, 248, 0.20) 0%, rgba(14, 165, 233, 0.11) 46%, rgba(13, 114, 203, 0) 76%);
}

/* 3. Lower-left gentle 707 Ocean-Blue drift (continuous counter-phase wave) */
.dev-aura-sapphire {
  width: min(48vw, 600px);
  height: min(50vw, 620px);
  bottom: -22%;
  left: -4%;
  filter: blur(112px);
  -webkit-filter: blur(112px);
  animation: devAuraFlowC 22s ease-in-out infinite;
}

.dev-shell.is-light .dev-aura-sapphire {
  background: radial-gradient(circle at 52% 48%, rgba(13, 114, 203, 0.18) 0%, rgba(2, 132, 199, 0.09) 46%, rgba(14, 165, 233, 0) 75%);
}

.dev-shell.is-dark .dev-aura-sapphire {
  background: radial-gradient(circle at 52% 48%, rgba(13, 114, 203, 0.20) 0%, rgba(2, 132, 199, 0.10) 46%, rgba(3, 105, 161, 0) 76%);
}

@keyframes devAuraFlowA {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  33% { transform: translate3d(-6vw, 4vh, 0) scale(1.06); }
  66% { transform: translate3d(-2vw, 9vh, 0) scale(0.96); }
}

@keyframes devAuraFlowB {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  35% { transform: translate3d(7vw, -6vh, 0) scale(1.07); }
  70% { transform: translate3d(-5vw, -3vh, 0) scale(0.95); }
}

@keyframes devAuraFlowC {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  40% { transform: translate3d(8vw, -5vh, 0) scale(1.08); }
  75% { transform: translate3d(3vw, 2vh, 0) scale(0.96); }
}

/* Subtle full-screen atmospheric frosting veil (preserves crisp Swiss ink legibility without any container box) */
.dev-aura-veil {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  transition: background 0.35s ease;
}

.dev-shell.is-light .dev-aura-veil {
  background: radial-gradient(
    ellipse 86% 78% at 24% 38%,
    rgba(244, 246, 250, 0.56) 0%,
    rgba(240, 244, 250, 0.28) 54%,
    rgba(236, 238, 242, 0.14) 100%
  );
  backdrop-filter: blur(26px) saturate(145%);
  -webkit-backdrop-filter: blur(26px) saturate(145%);
}

.dev-shell.is-dark .dev-aura-veil {
  background: radial-gradient(
    ellipse 86% 78% at 28% 42%,
    rgba(8, 8, 12, 0.34) 0%,
    rgba(6, 8, 14, 0.52) 60%,
    rgba(4, 4, 8, 0.78) 100%
  );
  backdrop-filter: blur(28px) saturate(140%);
  -webkit-backdrop-filter: blur(28px) saturate(140%);
}

/* Anti-banding print-grade film grain */
.dev-aura-grain {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
  background-size: 200px 200px;
}

.dev-shell.is-light .dev-aura-grain {
  mix-blend-mode: soft-light;
  opacity: 0.34;
}

.dev-shell.is-dark .dev-aura-grain {
  mix-blend-mode: normal;
  opacity: 0.045;
}

@media (prefers-reduced-motion: reduce) {
  .dev-aura-blob {
    animation: none !important;
    transition: opacity 0.2s ease !important;
  }
}

/* Ink & Hairline Tokens (Container-Free Full-Screen Swiss Canvas) */
.dev-hero-title {
  font-weight: 500;
}

.dev-shell.is-light .dev-hero-title,
.dev-shell.is-light .dev-ink-primary,
.dev-shell.is-light .dev-asterisk {
  color: rgba(11, 18, 32, 0.94);
}

.dev-shell.is-light .dev-ink-secondary {
  color: rgba(11, 18, 32, 0.68);
}

.dev-shell.is-light .dev-ink-meta {
  color: rgba(11, 18, 32, 0.54);
}

.dev-shell.is-light .dev-hairline {
  background-color: rgba(11, 18, 32, 0.18);
}

.dev-shell.is-light .dev-hairline-active {
  background-color: rgba(11, 18, 32, 0.85);
}

.dev-shell.is-dark .dev-hero-title,
.dev-shell.is-dark .dev-ink-primary,
.dev-shell.is-dark .dev-asterisk {
  color: rgba(255, 255, 255, 0.96);
}

.dev-shell.is-dark .dev-ink-secondary {
  color: rgba(255, 255, 255, 0.68);
}

.dev-shell.is-dark .dev-ink-meta {
  color: rgba(255, 255, 255, 0.50);
}

.dev-shell.is-dark .dev-hairline {
  background-color: rgba(255, 255, 255, 0.20);
}

.dev-shell.is-dark .dev-hairline-active {
  background-color: rgba(255, 255, 255, 0.92);
}

/* Contextual Triage Link (Container-Free) */
.dev-shell.is-light .dev-triage-link {
  color: rgba(11, 18, 32, 0.86);
}

.dev-shell.is-light .dev-triage-link:hover {
  color: #0D72CB;
}

.dev-shell.is-dark .dev-triage-link {
  color: rgba(255, 255, 255, 0.90);
}

.dev-shell.is-dark .dev-triage-link:hover {
  color: #38BDF8;
}

/* Hero 48px Apple Liquid Glass CTA Button (+ New Project) */
.dev-hero-glass-btn {
  border: 0;
  backdrop-filter: blur(28px) saturate(185%);
  -webkit-backdrop-filter: blur(28px) saturate(185%);
  transition:
    transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.28s ease,
    box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Centers the 1.85px FocusBlueSheenBorder stroke dead-on the pill perimeter (stroke-align: center) */
.dev-hero-sheen-track {
  position: absolute;
  inset: -0.925px;
  border-radius: 9999px;
  pointer-events: none;
  z-index: 20;
}

.dev-shell.is-light .dev-hero-glass-btn {
  color: rgba(11, 18, 32, 0.94);
  background: linear-gradient(
    160deg,
    rgba(255, 255, 255, 0.62) 0%,
    rgba(255, 255, 255, 0.34) 55%,
    rgba(255, 255, 255, 0.22) 100%
  );
  box-shadow:
    inset 0 0 0 0.75px rgba(255, 255, 255, 0.72),
    inset 0 1px 0 rgba(255, 255, 255, 0.92),
    0 12px 28px -12px rgba(13, 114, 203, 0.22),
    0 4px 12px -4px rgba(15, 23, 42, 0.08);
}

.dev-shell.is-light .dev-hero-glass-btn:hover,
.dev-shell.is-light .dev-hero-glass-btn:focus-visible {
  transform: translateY(-1.5px);
  background: linear-gradient(
    160deg,
    rgba(255, 255, 255, 0.80) 0%,
    rgba(255, 255, 255, 0.50) 55%,
    rgba(255, 255, 255, 0.36) 100%
  );
  box-shadow:
    inset 0 0 0 0.75px rgba(255, 255, 255, 0.92),
    inset 0 1px 0 rgba(255, 255, 255, 1),
    0 16px 36px -12px rgba(13, 114, 203, 0.30),
    0 6px 16px -6px rgba(15, 23, 42, 0.10);
}

.dev-shell.is-dark .dev-hero-glass-btn {
  color: rgba(255, 255, 255, 0.96);
  background: linear-gradient(
    160deg,
    rgba(255, 255, 255, 0.12) 0%,
    rgba(255, 255, 255, 0.055) 55%,
    rgba(255, 255, 255, 0.025) 100%
  );
  box-shadow:
    inset 0 0 0 0.75px rgba(255, 255, 255, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.30),
    0 14px 32px -12px rgba(0, 0, 0, 0.65),
    0 4px 16px -4px rgba(13, 114, 203, 0.22);
}

.dev-shell.is-dark .dev-hero-glass-btn:hover,
.dev-shell.is-dark .dev-hero-glass-btn:focus-visible {
  transform: translateY(-1.5px);
  background: linear-gradient(
    160deg,
    rgba(255, 255, 255, 0.18) 0%,
    rgba(255, 255, 255, 0.09) 55%,
    rgba(255, 255, 255, 0.045) 100%
  );
  box-shadow:
    inset 0 0 0 0.75px rgba(255, 255, 255, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.42),
    0 18px 40px -12px rgba(0, 0, 0, 0.76),
    0 6px 22px -4px rgba(13, 114, 203, 0.32);
}

.dev-hero-glass-btn:active {
  transform: translateY(0) scale(0.98) !important;
}

/* Apple Liquid Glass Menu Cards (Softly blended into the 707 Blue Aura, gentle lift on hover) */
.dev-liquid-card {
  backdrop-filter: blur(32px) saturate(160%);
  -webkit-backdrop-filter: blur(32px) saturate(160%);
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.3s ease,
    box-shadow 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.28s ease;
}

.dev-shell.is-light .dev-liquid-card {
  background: linear-gradient(
    158deg,
    rgba(255, 255, 255, 0.34) 0%,
    rgba(255, 255, 255, 0.16) 52%,
    rgba(255, 255, 255, 0.08) 100%
  );
  border: 0.75px solid rgba(255, 255, 255, 0.46);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.68),
    0 12px 32px -20px rgba(13, 114, 203, 0.14);
}

.dev-shell.is-light .dev-liquid-card:hover,
.dev-shell.is-light .dev-liquid-card:focus-visible {
  transform: translateY(-2px);
  background: linear-gradient(
    158deg,
    rgba(255, 255, 255, 0.54) 0%,
    rgba(255, 255, 255, 0.28) 52%,
    rgba(255, 255, 255, 0.16) 100%
  );
  border-color: rgba(255, 255, 255, 0.72);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.88),
    0 18px 44px -20px rgba(13, 114, 203, 0.22);
}

.dev-shell.is-dark .dev-liquid-card {
  background: linear-gradient(
    158deg,
    rgba(255, 255, 255, 0.055) 0%,
    rgba(255, 255, 255, 0.025) 52%,
    rgba(255, 255, 255, 0.010) 100%
  );
  border: 0.75px solid rgba(255, 255, 255, 0.10);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 16px 38px -20px rgba(0, 0, 0, 0.48);
}

.dev-shell.is-dark .dev-liquid-card:hover,
.dev-shell.is-dark .dev-liquid-card:focus-visible {
  transform: translateY(-2px);
  background: linear-gradient(
    158deg,
    rgba(255, 255, 255, 0.10) 0%,
    rgba(255, 255, 255, 0.048) 52%,
    rgba(255, 255, 255, 0.022) 100%
  );
  border-color: rgba(255, 255, 255, 0.19);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 22px 48px -18px rgba(0, 0, 0, 0.62),
    0 6px 20px -8px rgba(13, 114, 203, 0.18);
}

.dev-liquid-card:active {
  transform: translateY(0) scale(0.988) !important;
}

/* Hairline Optical Specular Rim (Subtle & blended at rest) */
.dev-glass-rim {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  z-index: 2;
  background: linear-gradient(
    138deg,
    rgba(255, 255, 255, 0.72) 0%,
    rgba(255, 255, 255, 0.10) 32%,
    rgba(255, 255, 255, 0.01) 56%,
    rgba(255, 255, 255, 0.24) 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.42;
  transition: opacity 0.28s ease;
}

.dev-shell.is-dark .dev-glass-rim {
  background: linear-gradient(
    138deg,
    rgba(255, 255, 255, 0.36) 0%,
    rgba(255, 255, 255, 0.09) 28%,
    rgba(255, 255, 255, 0.01) 56%,
    rgba(255, 255, 255, 0.14) 100%
  );
  opacity: 0.45;
}

.dev-liquid-card:hover .dev-glass-rim {
  opacity: 0.78;
}

.dev-shell.is-light .dev-nav-col:hover .dev-ink-meta,
.dev-shell.is-light .dev-nav-col:focus-visible .dev-ink-meta {
  color: rgba(11, 18, 32, 0.92);
}

.dev-shell.is-dark .dev-nav-col:hover .dev-ink-meta,
.dev-shell.is-dark .dev-nav-col:focus-visible .dev-ink-meta {
  color: rgba(255, 255, 255, 0.94);
}

.dev-shell.is-light .dev-count-pill {
  background: rgba(11, 18, 32, 0.075);
  color: rgba(11, 18, 32, 0.74);
}

.dev-shell.is-dark .dev-count-pill {
  background: rgba(255, 255, 255, 0.11);
  color: rgba(255, 255, 255, 0.82);
}

/* Exact CampaignHub 2.0 Neutral Canvas inside subroutes (#181818 dark / #F2F2F2 light) */
.dev-subroute-dark {
  background: #181818;
  color: #f5f5f5;
}

.dev-subroute-light,
.dev-subroute-light-native {
  background: #F2F2F2;
  color: #111111;
}

/* Clean Light Mode Token Adapter for /dev subroutes */
.dev-subroute-light :deep(.text-white),
.dev-subroute-light :deep(.text-white\/90),
.dev-subroute-light :deep(.text-white\/80),
.dev-subroute-light :deep(.text-white\/75) {
  color: #111111 !important;
}

.dev-subroute-light :deep(.text-neutral-200),
.dev-subroute-light :deep(.text-neutral-300) {
  color: #333333 !important;
}

.dev-subroute-light :deep(.text-neutral-400),
.dev-subroute-light :deep(.text-neutral-500),
.dev-subroute-light :deep(.text-white\/45),
.dev-subroute-light :deep(.text-white\/42) {
  color: #5c5c62 !important;
}

.dev-subroute-light :deep(.bg-\[\#141414\]),
.dev-subroute-light :deep(.bg-\[\#1a1a1a\]),
.dev-subroute-light :deep(.bg-\[\#121212\]),
.dev-subroute-light :deep(.bg-\[\#0a0a0a\]) {
  background-color: #ffffff !important;
}

.dev-subroute-light :deep([class*="bg-white/["]) {
  background-color: rgba(17, 17, 17, 0.045) !important;
}

.dev-subroute-light :deep([class*="hover:bg-white/["]:hover) {
  background-color: rgba(17, 17, 17, 0.085) !important;
}

.dev-subroute-light :deep([class*="border-white/["]),
.dev-subroute-light :deep(.border-white\/10),
.dev-subroute-light :deep(.border-white\/15),
.dev-subroute-light :deep(.border-white\/20) {
  border-color: rgba(17, 17, 17, 0.10) !important;
}

.dev-subroute-light :deep(.bg-white.text-black) {
  background-color: #111111 !important;
  color: #ffffff !important;
}

.dev-subroute-light :deep(.bg-white.text-black:hover) {
  background-color: #262626 !important;
}

.dev-subroute-light :deep(.bg-amber-950\/60) {
  background-color: rgba(245, 158, 11, 0.14) !important;
  border-color: rgba(217, 119, 6, 0.30) !important;
  color: #92400e !important;
}

.dev-subroute-light :deep(.bg-moss-950\/60) {
  background-color: rgba(34, 197, 94, 0.12) !important;
  border-color: rgba(22, 163, 74, 0.28) !important;
  color: #166534 !important;
}

@keyframes slideLeft {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}
.animate-slide-left {
  animation: slideLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
