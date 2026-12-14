<template>
  <header
    class="absolute top-0 left-0 right-0 z-40 isolate content-stretch flex items-center justify-between px-[14px] sm:px-[24px] h-[48px] w-full bg-transparent select-none transition-colors duration-200 font-sans"
    :class="[
      isDark ? 'text-[#f5f5f5]' : 'text-[#111111]',
      (editorStore.isPreviewMode || editorStore.isPagesOpen) ? 'pointer-events-none' : ''
    ]"
  >
    <!-- Left: Normal Mode (Back Button, Title Input, Save Status) -->
    <div v-if="!editorStore.isPreviewMode && !editorStore.isPagesOpen" class="content-stretch flex gap-[8px] sm:gap-[12px] items-center flex-1 min-w-0 mr-2 sm:mr-4">
      <!-- Back Navigation Button -->
      <button 
        type="button"
        @click.prevent="navigateHome" 
        class="size-[28px] -ml-1 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 apple-press" 
        :class="isDark ? 'text-[#a3a3a3] hover:text-white hover:bg-white/[0.09]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.06]'"
        :title="editorStore.isTemplateMode ? pick('Back to Templates', 'Kembali ke Template') : pick('Back to Home', 'Kembali ke Beranda')"
      >
        <ChevronLeft class="w-4 h-4 stroke-[1.75]" />
      </button>

      <!-- Title Container & Save Status -->
      <div class="flex flex-row items-center gap-[8px] sm:gap-[10px] shrink-0 max-w-full">
        <!-- Dynamic-Width Title Input -->
        <div
          class="relative inline-flex items-center font-sans text-[13.5px] font-normal tracking-[-0.015em] p-0 m-0 max-w-[110px] xs:max-w-[140px] sm:max-w-[220px] md:max-w-[340px]"
          :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
        >
          <span 
            class="invisible whitespace-pre pointer-events-none select-none p-0 m-0 border-0 font-sans text-[13.5px] font-normal tracking-[-0.015em] leading-[20px] truncate max-w-full"
            aria-hidden="true"
          >{{ editorStore.projectTitle || pick('Untitled Campaign', 'Campaign Tanpa Judul') }}</span>
          <input 
            v-model="editorStore.projectTitle"
            :placeholder="pick('Untitled Campaign', 'Campaign Tanpa Judul')"
            class="absolute inset-0 w-full h-full bg-transparent p-0 m-0 font-sans text-[13.5px] font-normal tracking-[-0.015em] leading-[20px] border-none outline-none focus:outline-none truncate"
            :class="isDark ? 'text-[#f5f5f5] placeholder:text-white/35' : 'text-[#111111] placeholder:text-black/35'"
          />
        </div>

        <!-- Passive Inline Save & Publish Status (Borderless Telemetry — Not a Button) -->
        <div
          class="flex items-center gap-[6px] shrink-0 cursor-default select-none pointer-events-none pl-[2px]"
          :title="`${publishBadge.title} • ${saveStatusText}`"
        >
          <span
            class="text-[11px]"
            :class="isDark ? 'text-white/25' : 'text-black/20'"
            aria-hidden="true"
          >·</span>

          <!-- Dynamic Status Dot -->
          <span 
            v-if="!editorStore.isTemplateMode"
            class="size-[5.5px] rounded-full shrink-0" 
            :class="publishBadge.dot" 
          />
          <span 
            v-else 
            class="size-[5.5px] rounded-full bg-moss-500 animate-pulse shrink-0" 
          />

          <!-- Status Label -->
          <span
            class="hidden xs:inline font-sans text-[11.5px] font-medium whitespace-nowrap"
            :class="isDark ? 'text-white/65' : 'text-black/60'"
          >
            {{ editorStore.isTemplateMode ? 'Template Studio' : publishBadge.label }}
          </span>

          <span
            class="hidden xs:inline text-[10px]"
            :class="isDark ? 'text-white/25' : 'text-black/25'"
            aria-hidden="true"
          >·</span>

          <!-- Compact Save Status -->
          <span
            class="font-sans text-[11.5px] font-normal whitespace-nowrap"
            :class="isDark ? 'text-white/45' : 'text-black/45'"
          >
            {{ saveStatusText }}
          </span>
        </div>
      </div>
    </div>

    <!-- Left in Preview Mode: Clean Guest Preview Title -->
    <div v-else-if="editorStore.isPreviewMode" class="flex items-center gap-2 flex-1 min-w-0 mr-4">
      <p
        class="font-sans font-medium text-[14.5px] leading-[20px] tracking-[-0.018em]"
        :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
      >
        {{ pick('Guest Preview', 'Pratinjau Tamu') }}
      </p>
    </div>

    <!-- Left in Unified Flow & Pre-Flight Review Mode (Back Arrow · Title · Live Campaign Type Switcher · Count) -->
    <div v-else class="pointer-events-auto flex items-center gap-[8px] sm:gap-[10px] flex-1 min-w-0 mr-3">
      <button
        type="button"
        @click="editorStore.closePages()"
        class="size-[28px] -ml-1 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 apple-press"
        :class="isDark ? 'text-[#a3a3a3] hover:text-white hover:bg-white/[0.09]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.06]'"
        :title="pick('Back to Editor (Esc)', 'Kembali ke Editor (Esc)')"
        :aria-label="pick('Back to Editor', 'Kembali ke Editor')"
      >
        <ChevronLeft class="w-4 h-4 stroke-[1.75]" />
      </button>

      <p
        class="font-sans font-medium text-[14px] leading-[20px] tracking-[-0.018em] whitespace-nowrap"
        :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
      >
        {{ pick('Flow & Check', 'Alur & Cek') }}
      </p>

      <!-- Inline Campaign Type Switcher (Auto-adapts steps canonically with ⌘Z undo) -->
      <div
        v-if="!editorStore.isReadOnlyViewer"
        class="relative inline-flex items-center shrink-0"
        :title="pick('Switch campaign type — adjusts steps while keeping your design (⌘Z to undo)', 'Ganti jenis campaign — menyesuaikan halaman tanpa menghapus desainmu (⌘Z untuk batal)')"
      >
        <select
          :value="editorStore.campaignGoal"
          @change="onOverviewGoalChange"
          :aria-label="pick('Campaign type', 'Jenis campaign')"
          class="h-[26px] pl-[10px] pr-[24px] rounded-full text-[11.5px] font-medium border-[0.5px] appearance-none outline-none cursor-pointer transition-colors"
          :class="isDark
            ? 'bg-white/[0.07] border-white/[0.14] hover:bg-white/[0.12] focus:border-[#0D72CB] text-white/90'
            : 'bg-white/80 border-black/[0.10] hover:bg-white focus:border-[#0D72CB] text-[#111111]'"
        >
          <option
            v-for="preset in CAMPAIGN_GOAL_PRESETS"
            :key="preset.id"
            :value="preset.id"
            :class="isDark ? 'bg-[#1a1a1c] text-white' : 'bg-white text-black'"
          >
            {{ getCampaignGoalPreset(preset.id, isId).shortLabel }}
          </option>
        </select>
        <ChevronDown
          class="w-3 h-3 pointer-events-none absolute right-[8px] top-1/2 -translate-y-1/2"
          :class="isDark ? 'text-white/55' : 'text-black/45'"
        />
      </div>
      <span
        v-else
        class="text-[11.5px] font-medium hidden sm:inline whitespace-nowrap"
        :class="isDark ? 'text-white/60' : 'text-black/60'"
      >
        · {{ goalPillLabel }}
      </span>

      <span
        class="text-[11.5px] font-normal hidden sm:inline whitespace-nowrap"
        :class="isDark ? 'text-white/40' : 'text-black/40'"
      >
        · {{ pick('{n} pages', '{n} halaman', { n: editorStore.pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email').length }) }}
      </span>
    </div>

    <!-- Right: Share, Notifications, Primary CTA & Profile -->
    <div class="content-stretch flex gap-[10px] sm:gap-[14px] items-center shrink-0">
      <!-- Separated 707 AI APP Liquid Glass Share Capsule & Joined Dynamic Island -->
      <HeaderShareCapsule
        v-if="!editorStore.isTemplateMode && !editorStore.isPreviewMode && !editorStore.isPagesOpen && editorStore.currentProject"
        :dark="isDark"
        @open-share="editorStore.isShareModalOpen = true"
        @follow-peer="handlePeerAvatarClick"
      />

      <!-- Notifications Bell (Desktop & Tablet) -->
      <div v-if="!editorStore.isTemplateMode && !editorStore.isPreviewMode && !editorStore.isPagesOpen" class="hidden sm:flex items-center">
        <NotificationsMenu :dark="isDark" />
      </div>

      <!-- Exit Preview Pill (Only visible when actively previewing as a guest) -->
      <button 
        v-if="editorStore.isPreviewMode"
        type="button"
        @click="editorStore.togglePreviewMode()"
        :class="['editor-primary-btn', isDark ? 'is-dark' : '']"
        class="pointer-events-auto content-stretch flex items-center justify-center gap-1.5 overflow-clip px-[13px] sm:px-[16px] h-[30px] rounded-full apple-press cursor-pointer transition-all"
        :title="pick('Back to editing', 'Kembali mengedit')"
      >
        <Edit3 class="w-3.5 h-3.5 stroke-[1.75]" />
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">{{ pick('Exit Preview', 'Tutup Pratinjau') }}</span>
      </button>

      <!-- Unified Flow & Pre-Flight Review Controls (Minimal 3-pill strip) -->
      <div v-else-if="editorStore.isPagesOpen" class="pointer-events-auto flex items-center gap-[7px]">
        <!-- Live Audit Status Readout (Pure inline text + icon — never looks like a pill button) -->
        <button
          ref="auditPillRef"
          type="button"
          @click.stop="handleAuditPillClick"
          class="h-[28px] px-1.5 inline-flex items-center gap-1.5 text-[12px] font-medium transition-opacity select-none"
          :class="editorStore.campaignAuditReport.isReady
            ? (editorStore.campaignAuditReport.ignoredCount > 0
                ? (isDark ? 'text-[#3B9BF0] hover:opacity-80 cursor-pointer' : 'text-[#0D72CB] hover:opacity-75 cursor-pointer')
                : (isDark ? 'text-[#3B9BF0] cursor-default' : 'text-[#0D72CB] cursor-default'))
            : editorStore.campaignAuditReport.blockerCount > 0
              ? (isDark ? 'text-[#FB7185] hover:opacity-80 cursor-pointer' : 'text-[#E11D48] hover:opacity-75 cursor-pointer')
              : (isDark ? 'text-[#FBBF24] hover:opacity-80 cursor-pointer' : 'text-[#D97706] hover:opacity-75 cursor-pointer')"
          :title="editorStore.campaignAuditReport.isReady
            ? (editorStore.campaignAuditReport.ignoredCount > 0 ? pick('All good — click to view skipped checks', 'Semua aman — klik untuk lihat cek yang dilewati') : pick('Everything looks ready', 'Semua sudah siap'))
            : pick('Click to jump to the next item', 'Klik untuk lihat catatan berikutnya')"
        >
          <CheckCircle2 v-if="editorStore.campaignAuditReport.isReady" class="w-3.5 h-3.5 stroke-[2]" />
          <ShieldAlert v-else-if="editorStore.campaignAuditReport.blockerCount > 0" class="w-3.5 h-3.5 stroke-[2]" />
          <AlertTriangle v-else class="w-3.5 h-3.5 stroke-[2]" />
          <span class="whitespace-nowrap">
            {{ editorStore.campaignAuditReport.isReady
              ? pick('All good', 'Semua aman')
              : pick('{n} to check', '{n} perlu dicek', { n: editorStore.campaignAuditReport.totalCount }) }}
          </span>
        </button>

        <!-- Quiet Hairline Divider Separating Status Readout From Action Buttons -->
        <span
          class="w-[1px] h-[14px] mx-0.5 shrink-0"
          :class="isDark ? 'bg-white/[0.14]' : 'bg-black/[0.12]'"
          aria-hidden="true"
        />

        <!-- AI Copy Check (Blue while checking; Yellow/Amber alert ambience when copy refinements are found) -->
        <button
          v-if="!editorStore.isReadOnlyViewer"
          ref="copyCheckBtnRef"
          type="button"
          @click.stop="handleCopyCheckClick"
          class="relative editor-glass-btn inline-flex items-center justify-center gap-1.5 px-[11px] sm:px-[12px] h-[30px] rounded-full apple-press cursor-pointer"
          :class="[
            isDark ? 'is-dark' : '',
            !isCheckingCopy && activeCopySuggestions.length > 0
              ? (isDark ? '!border-[#FBBF24]/60 shadow-[0_0_20px_rgba(251,191,36,0.28)]' : '!border-[#D97706]/50 shadow-[0_0_16px_rgba(217,119,6,0.20)]')
              : isCheckingCopy
                ? (isDark ? '!border-[#3B9BF0]/60 shadow-[0_0_20px_rgba(59,155,240,0.34)]' : '!border-[#0D72CB]/50 shadow-[0_0_16px_rgba(13,114,203,0.24)]')
                : ''
          ]"
          :title="activeCopySuggestions.length > 0
            ? pick('{n} copy refinements ready to review', '{n} saran perbaikan teks siap dicek', { n: activeCopySuggestions.length })
            : pick('Check spelling, grammar, and tone across all pages', 'Cek ejaan, tata bahasa, dan gaya bahasa di semua halaman')"
        >
          <FocusBlueSheenBorder
            v-if="activeCopySuggestions.length > 0 || isCheckingCopy"
            :key="isCheckingCopy ? 'copy-btn-checking' : 'copy-btn-amber'"
            :active="true"
            :tone="isCheckingCopy ? 'blue' : 'amber'"
            :loop="true"
            :loop-duration-ms="isCheckingCopy ? 1500 : 2400"
            :radius="15"
            :stroke-width="isDark ? 2.1 : 2.1"
            :delay-ms="30"
          />
          <Loader2 v-if="isCheckingCopy" class="w-3 h-3 animate-spin" :class="isDark ? 'text-[#60A5FA]' : 'text-[#0D72CB]'" />
          <Sparkles v-else class="w-3 h-3 stroke-[2]" :class="activeCopySuggestions.length > 0 ? (isDark ? 'text-[#FBBF24]' : 'text-[#D97706]') : ''" />
          <span
            class="hidden sm:inline font-sans font-medium text-[12px] whitespace-nowrap"
            :class="!isCheckingCopy && activeCopySuggestions.length > 0 ? (isDark ? 'text-[#FDE68A]' : 'text-[#92400E]') : ''"
          >
            {{ isCheckingCopy ? pick('Checking…', 'Mengecek…') : pick('Check Copy', 'Cek Teks') }}
          </span>
          <span
            v-if="!isCheckingCopy && activeCopySuggestions.length > 0"
            class="px-1.5 h-[16px] rounded-full text-[10px] font-semibold inline-flex items-center justify-center leading-none"
            :class="isDark ? 'bg-[#FBBF24]/25 text-[#FBBF24]' : 'bg-[#F59E0B]/[0.18] text-[#B45309]'"
          >
            {{ activeCopySuggestions.length }}
          </span>
        </button>

        <!-- Test Flow (Live Guest Preview straight from Overview) -->
        <button
          type="button"
          @click="openTestFlowFromOverview"
          class="editor-glass-btn inline-flex items-center justify-center gap-1.5 px-[11px] sm:px-[12px] h-[30px] rounded-full apple-press cursor-pointer"
          :class="isDark ? 'is-dark' : ''"
          :title="pick('Try this campaign like a guest', 'Coba alur campaign seperti tamu')"
        >
          <Play class="w-3 h-3 stroke-[2.2]" />
          <span class="hidden sm:inline font-sans font-medium text-[12px] whitespace-nowrap">{{ pick('Try Flow', 'Coba Alur') }}</span>
        </button>

        <!-- Submit for Review / Publish Live (Unlocked only when all Required + active Checks are clear) -->
        <button
          v-if="!editorStore.isReadOnlyViewer"
          type="button"
          @click="proceedFromReviewGate"
          :disabled="isReviewGateSubmitDisabled"
          :class="[
            isReviewGateSubmitDisabled ? 'editor-glass-btn opacity-40 cursor-not-allowed' : 'editor-primary-btn cursor-pointer apple-press',
            isDark ? 'is-dark' : ''
          ]"
          class="content-stretch flex items-center justify-center gap-1.5 overflow-clip px-[13px] sm:px-[16px] h-[30px] rounded-full transition-all"
          :title="isReviewGateSubmitDisabled
            ? pick('Fix the remaining checks first', 'Selesaikan catatan yang tersisa dulu')
            : primaryCta.title"
        >
          <span class="font-sans font-medium text-[12px] whitespace-nowrap">
            {{ isTransitioning ? pick('Working…', 'Memproses…') : reviewGateConfirmLabel }}
          </span>
        </button>
      </div>

      <!-- Superadmin: Request Changes Pill -->
      <button
        v-if="authStore.isSuperAdmin && isPending && !editorStore.isPreviewMode && !editorStore.isPagesOpen"
        type="button"
        :disabled="isTransitioning"
        @click="handleDecline"
        class="editor-glass-btn flex items-center justify-center px-[11px] sm:px-[13px] h-[30px] rounded-full apple-press cursor-pointer disabled:opacity-45"
        :class="isDark ? 'is-dark' : ''"
        :title="pick('Send back to the team with a note', 'Kembalikan ke tim dengan catatan')"
      >
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">{{ pick('Request Changes', 'Minta Revisi') }}</span>
      </button>

      <!-- Read-Only Viewer Pill (Replaces Submit for Review for Viewer collaborators) -->
      <div
        v-if="!editorStore.isPreviewMode && !editorStore.isPagesOpen && editorStore.isReadOnlyViewer"
        class="editor-glass-btn flex items-center gap-1.5 px-[13px] h-[31px] rounded-full cursor-default select-none"
        :class="isDark ? 'is-dark' : ''"
        :title="pick('You have View-Only access. Ask the owner if you need edit access.', 'Aksesmu hanya lihat. Minta pemilik campaign jika butuh akses edit.')"
      >
        <Eye class="w-3.5 h-3.5 opacity-70" />
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">{{ pick('View Only', 'Hanya Lihat') }}</span>
      </div>

      <!-- Return to Pre-Flight Review Pill (Shown when user jumped from Pre-Flight into Editor for a visual fix) -->
      <button
        v-else-if="!editorStore.isPreviewMode && !editorStore.isPagesOpen && editorStore.returnToReviewPending"
        type="button"
        @click="editorStore.openReviewGate()"
        class="editor-primary-btn content-stretch flex items-center justify-center gap-1.5 overflow-clip px-[13px] sm:px-[16px] h-[31px] rounded-full apple-press cursor-pointer"
        :class="isDark ? 'is-dark' : ''"
        :title="pick('Back to review checklist', 'Kembali ke daftar cek')"
      >
        <ArrowLeft class="w-3.5 h-3.5 stroke-[2]" />
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">{{ pick('Back to Review', 'Kembali ke Cek') }}</span>
      </button>

      <!-- Primary Shipping CTA Pill (Monochrome Apple Liquid Glass) -->
      <button 
        v-else-if="!editorStore.isPreviewMode && !editorStore.isPagesOpen"
        type="button"
        @click="handlePrimaryCtaClick"
        :disabled="primaryCta.disabled || isTransitioning"
        class="content-stretch flex items-center justify-center gap-1.5 overflow-clip px-[13px] sm:px-[16px] h-[31px] rounded-full apple-press"
        :class="[
          primaryCta.disabled
            ? 'editor-glass-btn opacity-60 cursor-default'
            : (primaryCta.state === 'live' ? 'editor-glass-btn cursor-pointer' : 'editor-primary-btn cursor-pointer'),
          isDark ? 'is-dark' : ''
        ]"
        :title="primaryCta.title"
      >
        <Check v-if="primaryCta.state === 'live'" class="w-3.5 h-3.5 text-moss-500 stroke-[2]" />
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">
          {{ isTransitioning ? pick('Working…', 'Memproses…') : primaryCta.label }}
        </span>
        <Copy v-if="primaryCta.state === 'live'" class="w-3 h-3 opacity-55 ml-0.5" />
      </button>

      <!-- Profile Avatar Container (Exact 22px monogram matching LandingPageView Header) -->
      <div v-if="!editorStore.isPreviewMode && !editorStore.isPagesOpen" class="relative flex items-center">
        <button 
          type="button"
          @click="showUserProfileModal = !showUserProfileModal"
          class="relative size-[24px] flex items-center justify-center apple-press cursor-pointer hover:opacity-80 transition-opacity border-0 outline-none bg-transparent p-0 shrink-0 group"
          :class="isDark ? 'text-white' : 'text-[#111111]'"
          :title="pick('Profile & Settings', 'Profil & Pengaturan')"
          :aria-expanded="showUserProfileModal"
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
              :class="isDark ? 'border-[#181818]' : 'border-[#f2f2f2]'"
            />
          </div>
          <User v-else class="w-[18px] h-[18px] stroke-[1.35]" />
        </button>

        <!-- User Profile Popover (Synced Light & Dark Mode) -->
        <UserProfileModal
          :is-open="showUserProfileModal"
          :dark="isDark"
          @close="showUserProfileModal = false"
          @open-analytics="handleAnalytics"
          @open-settings="handleSettings"
          @open-projects="handleOpenProjects"
          @open-whats-new="handleOpenWhatsNew"
          @sign-out="handleSignOut"
        />
      </div>
    </div>

    <!-- 707 AI APP Style Share & Invite Collaborators Modal -->
    <ShareCampaignModal
      :is-open="editorStore.isShareModalOpen"
      @close="editorStore.isShareModalOpen = false"
    />

    <!-- Teleported Campaign Notes Popover (Opens only when clicking the Status Pill for campaign-level checks or ignored checks) -->
    <Teleport to="body">
      <div
        v-if="showCampaignNotesPopover && editorStore.isPagesOpen"
        class="fixed inset-0 z-[92]"
        @click="showCampaignNotesPopover = false"
      />
      <Transition name="apple-dock-fade">
        <div
          v-if="showCampaignNotesPopover && editorStore.isPagesOpen && campaignNotesPopoverStyle"
          :style="campaignNotesPopoverStyle"
          @click.stop
          class="fixed z-[96] w-[296px] max-w-[calc(100vw-24px)] rounded-[18px] overflow-hidden font-sans select-none animate-apple-pop backdrop-blur-2xl border"
          :class="isDark
            ? 'bg-[#1C1C1C]/[0.97] border-white/[0.14] text-[#f5f5f5] shadow-[0_24px_64px_rgba(0,0,0,0.68)]'
            : 'bg-white/[0.98] border-black/[0.12] text-[#111111] shadow-[0_20px_56px_rgba(0,0,0,0.16),0_4px_14px_rgba(0,0,0,0.06)]'"
          role="dialog"
          aria-label="Campaign notes"
        >
          <div
            class="px-3.5 py-2.5 border-b-[0.5px] flex items-center justify-between gap-2"
            :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.08]'"
          >
            <span class="text-[12px] font-medium">{{ pick('Campaign Checks', 'Cek Campaign') }}</span>
            <button
              type="button"
              @click="showCampaignNotesPopover = false"
              class="size-5 rounded-full flex items-center justify-center cursor-pointer transition-colors"
              :class="isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/6 text-neutral-500'"
            >
              <X class="w-3 h-3" />
            </button>
          </div>

          <div class="p-3 flex flex-col gap-2">
            <div
              v-for="ci in editorStore.campaignAuditReport.campaignIssues"
              :key="ci.id"
              class="rounded-[10px] p-2.5 border-[0.5px] flex items-start justify-between gap-2"
              :class="isDark ? 'bg-amber-500/10 border-amber-400/20' : 'bg-amber-50/90 border-amber-200/80'"
            >
              <div class="min-w-0">
                <p class="text-[11.5px] font-medium leading-snug">{{ ci.title }}</p>
                <p class="text-[10.5px] leading-snug mt-0.5 opacity-75">{{ ci.detail }}</p>
              </div>
              <button
                v-if="!editorStore.isReadOnlyViewer"
                type="button"
                @click="editorStore.ignoreAuditIssue(ci.id)"
                class="text-[10.5px] font-medium px-2 py-0.5 rounded-full shrink-0 cursor-pointer transition-colors"
                :class="isDark ? 'bg-white/10 hover:bg-white/[0.18] text-white/80' : 'bg-black/[0.06] hover:bg-black/[0.12] text-neutral-700'"
              >
                {{ pick('Skip', 'Lewati') }}
              </button>
            </div>

            <button
              v-if="!editorStore.isReadOnlyViewer"
              type="button"
              @click="openProjectSettingsFromOverview"
              class="w-full h-[32px] px-3 rounded-[10px] text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 border-[0.5px] cursor-pointer transition-colors"
              :class="isDark
                ? 'bg-white/[0.08] hover:bg-white/[0.14] border-white/[0.14] text-white'
                : 'bg-black/[0.05] hover:bg-black/[0.09] border-black/[0.08] text-[#111111]'"
            >
              <SlidersHorizontal class="w-3.5 h-3.5 stroke-[1.9]" />
              <span>{{ pick('Open Campaign Settings', 'Buka Pengaturan Campaign') }}</span>
            </button>

            <div
              v-if="editorStore.campaignAuditReport.ignoredCount > 0 && !editorStore.isReadOnlyViewer"
              class="flex items-center justify-between pt-1 text-[10.5px]"
              :class="isDark ? 'text-white/45' : 'text-neutral-500'"
            >
              <span>{{ pick('{n} skipped', '{n} dilewati', { n: editorStore.campaignAuditReport.ignoredCount }) }}</span>
              <button
                type="button"
                @click="editorStore.restoreIgnoredAuditIssues()"
                class="underline hover:opacity-100 cursor-pointer"
              >
                {{ pick('Show all again', 'Tampilkan lagi') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- AI Copy Review Popover (Compact Before -> After Refinement Card with StudioCardCarousel Running Outline) -->
      <Transition name="apple-dock-fade">
        <div
          v-if="showCopyCheckPopover && editorStore.isPagesOpen && copyCheckPopoverStyle"
          :style="copyCheckPopoverStyle"
          @click.stop
          class="fixed z-[96] w-[348px] max-w-[calc(100vw-24px)] rounded-[18px] font-sans select-none animate-apple-pop"
          role="dialog"
          aria-label="Copy check"
        >
          <FocusBlueSheenBorder
            v-if="activeCopySuggestions.length > 0 || isCheckingCopy"
            :key="isCheckingCopy ? 'copy-pop-checking' : 'copy-pop-amber'"
            :active="true"
            :tone="isCheckingCopy ? 'blue' : 'amber'"
            :loop="true"
            :loop-duration-ms="isCheckingCopy ? 1700 : 2600"
            :radius="18"
            :stroke-width="isDark ? 2.15 : 2.15"
            :delay-ms="30"
          />
          <div
            class="relative w-full max-h-[70vh] flex flex-col rounded-[18px] overflow-hidden backdrop-blur-2xl border"
            :class="isDark
              ? (activeCopySuggestions.length > 0 && !isCheckingCopy
                  ? 'bg-[#1C1C1C]/[0.97] border-[#FBBF24]/40 text-[#f5f5f5] shadow-[0_24px_64px_rgba(0,0,0,0.68),0_0_24px_rgba(251,191,36,0.14)]'
                  : 'bg-[#1C1C1C]/[0.97] border-white/[0.14] text-[#f5f5f5] shadow-[0_24px_64px_rgba(0,0,0,0.68)]')
              : (activeCopySuggestions.length > 0 && !isCheckingCopy
                  ? 'bg-white/[0.98] border-[#D97706]/35 text-[#111111] shadow-[0_20px_56px_rgba(0,0,0,0.16),0_0_20px_rgba(217,119,6,0.12)]'
                  : 'bg-white/[0.98] border-black/[0.12] text-[#111111] shadow-[0_20px_56px_rgba(0,0,0,0.16),0_4px_14px_rgba(0,0,0,0.06)]')"
          >
          <!-- Header -->
          <div
            class="px-3.5 py-2.5 border-b-[0.5px] flex items-center justify-between gap-2 shrink-0"
            :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.08]'"
          >
            <div class="flex items-center gap-1.5 min-w-0">
              <Sparkles
                class="w-3.5 h-3.5 shrink-0"
                :class="!isCheckingCopy && activeCopySuggestions.length > 0
                  ? (isDark ? 'text-[#FBBF24]' : 'text-[#D97706]')
                  : (isDark ? 'text-[#60A5FA]' : 'text-[#0D72CB]')"
              />
              <span class="text-[12px] font-medium truncate">{{ pick('Copy Check', 'Cek Teks') }}</span>
              <span
                v-if="!isCheckingCopy && activeCopySuggestions.length > 0"
                class="text-[10.5px] font-medium"
                :class="isDark ? 'text-[#FBBF24]' : 'text-[#D97706]'"
              >
                · {{ activeCopySuggestions.length }}
              </span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button
                v-if="!isCheckingCopy && activeCopySuggestions.length > 1"
                type="button"
                @click="applyAllCopySuggestions"
                class="h-[22px] px-2.5 rounded-full text-[10.5px] font-medium cursor-pointer transition-colors"
                :class="isDark ? 'bg-[#FBBF24] text-[#111111] hover:opacity-90' : 'bg-[#D97706] text-white hover:opacity-90'"
              >
                {{ pick('Apply All', 'Terapkan Semua') }}
              </button>
              <button
                v-if="!isCheckingCopy && hasCheckedCopy"
                type="button"
                @click="runCopyCheck(true)"
                class="size-5 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/[0.06] text-neutral-500'"
                :title="pick('Re-check copy', 'Cek ulang teks')"
              >
                <RotateCw class="w-3 h-3" />
              </button>
              <button
                type="button"
                @click="showCopyCheckPopover = false"
                class="size-5 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/[0.06] text-neutral-500'"
              >
                <X class="w-3 h-3" />
              </button>
            </div>
          </div>

          <!-- Body -->
          <div class="p-3 overflow-y-auto flex flex-col gap-2.5 no-scrollbar">
            <!-- Loading -->
            <div v-if="isCheckingCopy" class="py-6 flex flex-col items-center justify-center gap-2 text-center">
              <Loader2 class="w-5 h-5 animate-spin" :class="isDark ? 'text-[#3B9BF0]' : 'text-[#0D72CB]'" />
              <p class="text-[12px] font-medium">{{ pick('Reviewing your campaign copy…', 'Memeriksa teks campaign kamu…') }}</p>
              <p class="text-[11px] opacity-55">{{ pick('Checking typos, grammar, tone, and page goal fit.', 'Mengecek typo, tata bahasa, gaya bahasa, dan kesesuaian halaman.') }}</p>
            </div>

            <!-- Error / Not Configured -->
            <div v-else-if="copyCheckError" class="py-3 flex flex-col gap-2.5">
              <p class="text-[11.5px] leading-relaxed opacity-85">{{ copyCheckError }}</p>
              <button
                type="button"
                @click="runCopyCheck(true)"
                class="w-full h-[30px] rounded-[10px] text-[11.5px] font-medium cursor-pointer border-[0.5px] transition-colors"
                :class="isDark
                  ? 'bg-white/[0.08] hover:bg-white/[0.14] border-white/[0.14] text-white'
                  : 'bg-black/[0.05] hover:bg-black/[0.09] border-black/[0.08] text-[#111111]'"
              >
                {{ pick('Try Again', 'Coba Lagi') }}
              </button>
            </div>

            <!-- All Clean -->
            <div v-else-if="hasCheckedCopy && activeCopySuggestions.length === 0" class="py-5 flex flex-col items-center justify-center gap-1.5 text-center">
              <CheckCircle2 class="w-5 h-5" :class="isDark ? 'text-[#3B9BF0]' : 'text-[#0D72CB]'" />
              <p class="text-[12.5px] font-medium">{{ pick('All copy looks sharp', 'Semua teks sudah rapi') }}</p>
              <p class="text-[11px] opacity-60 max-w-[240px]">
                {{ pick('No typos, grammar issues, or non-English leaks found across your pages.', 'Tidak ada typo, kesalahan tata bahasa, atau teks non-Inggris di halaman kamu.') }}
              </p>
            </div>

            <!-- Suggestions List -->
            <template v-else-if="activeCopySuggestions.length > 0">
              <div
                v-for="s in activeCopySuggestions"
                :key="copySuggestionKey(s)"
                @mouseenter="hoverCopySuggestion(s)"
                @mouseleave="unhoverCopySuggestion(s)"
                @click="selectCopySuggestion(s)"
                class="rounded-[12px] p-2.5 border transition-all duration-200 flex flex-col gap-2 cursor-pointer"
                :class="isCopySuggestionFocused(s)
                  ? (isDark
                      ? 'bg-white/[0.08] border-[#60A5FA]/80 shadow-[0_0_22px_rgba(59,155,240,0.24)]'
                      : 'bg-[#0D72CB]/[0.05] border-[#0D72CB]/65 shadow-[0_4px_16px_rgba(13,114,203,0.14)]')
                  : (isDark
                      ? 'bg-white/[0.04] hover:bg-white/[0.07] border-white/[0.1]'
                      : 'bg-neutral-50/90 hover:bg-neutral-100/80 border-black/[0.08]')"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10.5px] font-medium opacity-65 truncate">
                    Page {{ s.item.pageIndex + 1 }} · {{ s.item.label }}
                  </span>
                  <span
                    class="text-[9.5px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded-full shrink-0"
                    :class="s.category === 'typo' || s.category === 'english'
                      ? (isDark ? 'bg-amber-400/15 text-amber-300' : 'bg-amber-100 text-amber-800')
                      : (isDark ? 'bg-[#3B9BF0]/15 text-[#3B9BF0]' : 'bg-[#0D72CB]/10 text-[#0D72CB]')"
                  >
                    {{ copyCategoryLabel(s.category) }}
                  </span>
                </div>

                <div class="flex flex-col gap-1 text-[11.5px] leading-snug">
                  <p class="line-through opacity-45 break-words whitespace-pre-line">{{ s.item.text }}</p>
                  <p class="font-medium break-words whitespace-pre-line">{{ s.suggested }}</p>
                </div>

                <p class="text-[10.5px] opacity-60 leading-snug">{{ s.reason }}</p>

                <div class="flex items-center justify-end gap-1.5 pt-0.5">
                  <button
                    type="button"
                    @click.stop="dismissCopySuggestion(s)"
                    class="h-[24px] px-2.5 rounded-full text-[10.5px] font-medium cursor-pointer transition-colors"
                    :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.14] text-white/75' : 'bg-black/[0.05] hover:bg-black/[0.10] text-neutral-700'"
                  >
                    {{ pick('Ignore', 'Abaikan') }}
                  </button>
                  <button
                    type="button"
                    @click.stop="applyCopySuggestion(s)"
                    class="h-[24px] px-3 rounded-full text-[10.5px] font-medium cursor-pointer transition-colors"
                    :class="isDark ? 'bg-white text-black hover:opacity-90' : 'bg-black text-white hover:opacity-90'"
                  >
                    {{ pick('Apply', 'Terapkan') }}
                  </button>
                </div>
              </div>
            </template>
          </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </header>
</template>

<script setup lang="ts">
import { glassConfirm, glassPrompt } from '../../services/glassDialog.ts';
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { usePresenceStore } from '../../stores/presenceStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { Edit3, User, Check, Copy, ChevronLeft, ChevronDown, Eye, CheckCircle2, ShieldAlert, AlertTriangle, ArrowLeft, Play, X, SlidersHorizontal, Sparkles, Loader2, RotateCw } from 'lucide-vue-next';
import { CAMPAIGN_GOAL_PRESETS, getCampaignGoalPreset } from '../../utils/campaignGoals.ts';
import { formatBuildVersion, formatLiveBuildVersion, formatNextPublishVersion } from '../../utils/buildVersion.ts';
import type { CampaignGoal } from '../../types/editor.ts';
import NotificationsMenu from '../common/NotificationsMenu.vue';
import FocusBlueSheenBorder from '../common/FocusBlueSheenBorder.vue';
import UserProfileModal from '../modals/UserProfileModal.vue';
import ShareCampaignModal from './Modals/ShareCampaignModal.vue';
import HeaderShareCapsule from './HeaderShareCapsule.vue';
import { apiJson, logout } from '../../services/apiClient.ts';
import { useI18n } from '../../i18n/index.ts';
import {
  extractCampaignCopyItems,
  hashCopyItems,
  buildCopyFixPatch,
  type CopySuggestion
} from '../../utils/copyReview.ts';

const { pick, isId } = useI18n();

const router = useRouter();
const editorStore = useEditorStore();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const presenceStore = usePresenceStore();
const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);
const showUserProfileModal = ref(false);
const nowTicker = ref(Date.now());
const showCampaignNotesPopover = ref(false);
const auditPillRef = ref<HTMLElement | null>(null);
const campaignNotesPopoverStyle = ref<Record<string, string> | null>(null);

// AI Copy Check state (manual trigger + content-hash cache for 0-token repeat clicks)
const showCopyCheckPopover = ref(false);
const copyCheckBtnRef = ref<HTMLElement | null>(null);
const copyCheckPopoverStyle = ref<Record<string, string> | null>(null);
const isCheckingCopy = ref(false);
const hasCheckedCopy = ref(false);
const copyCheckError = ref('');
const lastCheckedCopyHash = ref('');
const copySuggestions = ref<CopySuggestion[]>([]);
const dismissedSuggestionKeys = ref<Set<string>>(new Set());
const hoveredCopySuggestionKey = ref<string | null>(null);
const selectedCopySuggestionKey = ref<string | null>(null);

const activeCopySuggestions = computed(() =>
  copySuggestions.value.filter(s => !dismissedSuggestionKeys.value.has(`${s.item.widgetId}:${s.item.propPath}`))
);

function copySuggestionKey(s: CopySuggestion): string {
  return `${s.item.widgetId}:${s.item.propPath}`;
}

function setCopySpotlight(s: CopySuggestion | null) {
  if (!s) {
    editorStore.focusedCopyTarget = null;
    return;
  }
  editorStore.focusedCopyTarget = {
    pageId: s.item.pageId,
    widgetId: s.item.widgetId,
    propPath: s.item.propPath
  };
}

function isCopySuggestionFocused(s: CopySuggestion): boolean {
  const key = copySuggestionKey(s);
  return hoveredCopySuggestionKey.value === key || selectedCopySuggestionKey.value === key;
}

function hoverCopySuggestion(s: CopySuggestion) {
  hoveredCopySuggestionKey.value = copySuggestionKey(s);
  setCopySpotlight(s);
}

function unhoverCopySuggestion(s: CopySuggestion) {
  if (hoveredCopySuggestionKey.value === copySuggestionKey(s)) {
    hoveredCopySuggestionKey.value = null;
  }
  if (selectedCopySuggestionKey.value) {
    const locked = activeCopySuggestions.value.find(item => copySuggestionKey(item) === selectedCopySuggestionKey.value) || null;
    setCopySpotlight(locked);
  } else {
    setCopySpotlight(null);
  }
}

function selectCopySuggestion(s: CopySuggestion) {
  const key = copySuggestionKey(s);
  if (selectedCopySuggestionKey.value === key) {
    selectedCopySuggestionKey.value = null;
    if (!hoveredCopySuggestionKey.value) setCopySpotlight(null);
    return;
  }
  selectedCopySuggestionKey.value = key;
  const idx = editorStore.pages.findIndex(p => p.id === s.item.pageId);
  if (idx >= 0) {
    editorStore.selectPage(idx);
  }
  setCopySpotlight(s);
}

watch(showCopyCheckPopover, (open) => {
  if (!open) {
    hoveredCopySuggestionKey.value = null;
    selectedCopySuggestionKey.value = null;
    editorStore.focusedCopyTarget = null;
  }
});

let autoCopyCheckTimer: ReturnType<typeof setTimeout> | null = null;
let copyCheckRunId = 0;

watch(isCheckingCopy, (checking) => {
  if (checking) {
    editorStore.startActivity(pick('Checking campaign copy…', 'Memeriksa teks campaign…'), { id: 'ai-copy-check' });
  } else {
    editorStore.finishActivity('ai-copy-check');
  }
});

watch(() => editorStore.isPagesOpen, (open) => {
  if (autoCopyCheckTimer) {
    clearTimeout(autoCopyCheckTimer);
    autoCopyCheckTimer = null;
  }
  if (!open) {
    copyCheckRunId++;
    isCheckingCopy.value = false;
    showCopyCheckPopover.value = false;
    showCampaignNotesPopover.value = false;
    hoveredCopySuggestionKey.value = null;
    selectedCopySuggestionKey.value = null;
    editorStore.focusedCopyTarget = null;
    return;
  }
  // Always show a brief, tactile "Checking…" blue scan first when entering Review & Submit,
  // even when the result is served from our local content-hash cache (0 tokens).
  if (!editorStore.isReadOnlyViewer) {
    isCheckingCopy.value = true;
    autoCopyCheckTimer = setTimeout(() => {
      autoCopyCheckTimer = null;
      if (editorStore.isPagesOpen && !editorStore.isReadOnlyViewer) {
        void runCopyCheck(false, true);
      }
    }, 180);
  }
});

function positionCopyCheckPopover() {
  if (!copyCheckBtnRef.value) return;
  const r = copyCheckBtnRef.value.getBoundingClientRect();
  const popW = 348;
  const left = Math.min(Math.max(12, r.right - popW), window.innerWidth - popW - 12);
  copyCheckPopoverStyle.value = {
    left: `${Math.round(left)}px`,
    top: `${Math.round(r.bottom + 8)}px`
  };
}

function handleCopyCheckClick() {
  showCampaignNotesPopover.value = false;
  if (showCopyCheckPopover.value) {
    showCopyCheckPopover.value = false;
    return;
  }
  positionCopyCheckPopover();
  showCopyCheckPopover.value = true;
  if (!isCheckingCopy.value) {
    void runCopyCheck(false, false);
  }
}

async function runCopyCheck(forceRefresh = false, showCachedScan = false) {
  const runId = ++copyCheckRunId;
  const startedAt = Date.now();
  const MIN_CHECK_DWELL_MS = 1050;

  const items = extractCampaignCopyItems(editorStore.pages);
  if (items.length === 0) {
    if (showCachedScan) {
      await new Promise(resolve => setTimeout(resolve, 650));
      if (runId !== copyCheckRunId) return;
    }
    copySuggestions.value = [];
    copyCheckError.value = '';
    hasCheckedCopy.value = true;
    isCheckingCopy.value = false;
    return;
  }

  const nextHash = hashCopyItems(items);
  const isCacheHit = !forceRefresh && hasCheckedCopy.value && !copyCheckError.value && nextHash === lastCheckedCopyHash.value;
  if (isCacheHit) {
    if (showCachedScan) {
      isCheckingCopy.value = true;
      await new Promise(resolve => setTimeout(resolve, 900));
      if (runId !== copyCheckRunId) return;
    }
    isCheckingCopy.value = false;
    return;
  }

  isCheckingCopy.value = true;
  copyCheckError.value = '';
  if (forceRefresh) {
    dismissedSuggestionKeys.value = new Set();
  }

  try {
    const activeBrand = brandStore.brands.find(b => b.slug === editorStore.currentPage?.brand_slug);
    const res = await apiJson<{
      suggestions: Array<{ i: number; c: 'typo' | 'grammar' | 'english' | 'clarity' | 'tone'; s: string; r: string }>;
    }>('/api/ai/review-copy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brandName: activeBrand?.name || editorStore.currentPage?.brand_slug || '707',
        campaignTitle: editorStore.projectTitle || '',
        campaignGoal: editorStore.campaignAuditReport.effectiveGoal || 'auto',
        items: items.map(it => ({ i: it.index, k: it.kind, p: it.pageRole, m: Boolean(it.multiline), t: it.text }))
      })
    });

    const elapsed = Date.now() - startedAt;
    if (elapsed < MIN_CHECK_DWELL_MS) {
      await new Promise(resolve => setTimeout(resolve, MIN_CHECK_DWELL_MS - elapsed));
    }
    if (runId !== copyCheckRunId) return;

    const itemByIndex = new Map(items.map(it => [it.index, it]));
    const mapped: CopySuggestion[] = [];
    for (const raw of res?.suggestions || []) {
      const item = itemByIndex.get(raw.i);
      if (!item || !raw.s) continue;
      mapped.push({
        index: raw.i,
        category: raw.c,
        suggested: raw.s,
        reason: raw.r,
        item
      });
    }
    copySuggestions.value = mapped;
    lastCheckedCopyHash.value = nextHash;
    hasCheckedCopy.value = true;
  } catch (err: any) {
    if (runId !== copyCheckRunId) return;
    copyCheckError.value = err?.message || pick('Couldn’t check copy right now. You can still submit anytime.', 'Gagal memeriksa teks sekarang. Kamu tetap bisa kirim kapan saja.');
  } finally {
    if (runId === copyCheckRunId) {
      isCheckingCopy.value = false;
    }
  }
}

function copyCategoryLabel(cat: CopySuggestion['category']): string {
  switch (cat) {
    case 'typo': return pick('Typo', 'Typo');
    case 'grammar': return pick('Grammar', 'Tata Bahasa');
    case 'english': return pick('English', 'Inggris');
    case 'clarity': return pick('Clarity', 'Lebih Rapi');
    case 'tone': return pick('Tone', 'Gaya Bahasa');
  }
}

function dismissCopySuggestion(s: CopySuggestion) {
  const key = copySuggestionKey(s);
  const next = new Set(dismissedSuggestionKeys.value);
  next.add(key);
  dismissedSuggestionKeys.value = next;
  if (hoveredCopySuggestionKey.value === key) hoveredCopySuggestionKey.value = null;
  if (selectedCopySuggestionKey.value === key) selectedCopySuggestionKey.value = null;
  if (editorStore.focusedCopyTarget?.widgetId === s.item.widgetId && editorStore.focusedCopyTarget?.propPath === s.item.propPath) {
    editorStore.focusedCopyTarget = null;
  }
}

function applyCopySuggestion(s: CopySuggestion) {
  const pageIdx = editorStore.pages.findIndex(p => p.id === s.item.pageId);
  if (pageIdx < 0) return;
  const page = editorStore.pages[pageIdx];
  const widget = page.widget_tree.find(w => w.id === s.item.widgetId);
  if (!widget) return;
  const patch = buildCopyFixPatch(widget, s.item, s.suggested);
  if (!patch) return;
  editorStore.updateWidgetPropsOnPage(pageIdx, widget.id, patch);
  dismissCopySuggestion(s);
  lastCheckedCopyHash.value = hashCopyItems(extractCampaignCopyItems(editorStore.pages));
  editorStore.showToast(pick('Copy updated. Press ⌘Z to undo.', 'Teks diperbarui. Tekan ⌘Z untuk batal.'));
}

function applyAllCopySuggestions() {
  const pending = [...activeCopySuggestions.value];
  if (pending.length === 0) return;
  let applied = 0;
  for (const s of pending) {
    const pageIdx = editorStore.pages.findIndex(p => p.id === s.item.pageId);
    if (pageIdx < 0) continue;
    const page = editorStore.pages[pageIdx];
    const widget = page.widget_tree.find(w => w.id === s.item.widgetId);
    if (!widget) continue;
    const patch = buildCopyFixPatch(widget, s.item, s.suggested);
    if (!patch) continue;
    editorStore.updateWidgetPropsOnPage(pageIdx, widget.id, patch);
    applied++;
  }
  copySuggestions.value = [];
  dismissedSuggestionKeys.value = new Set();
  hoveredCopySuggestionKey.value = null;
  selectedCopySuggestionKey.value = null;
  editorStore.focusedCopyTarget = null;
  lastCheckedCopyHash.value = hashCopyItems(extractCampaignCopyItems(editorStore.pages));
  if (applied > 0) {
    editorStore.showToast(pick('Applied {n} text suggestions.', '{n} saran perbaikan teks diterapkan.', { n: applied }));
  }
}

const goalPillLabel = computed(() => {
  void isId.value;
  const report = editorStore.campaignAuditReport;
  const preset = getCampaignGoalPreset(report.effectiveGoal, isId.value);
  if (report.explicitGoal === 'auto') {
    return report.isGoalInferred ? preset.shortLabel : pick('Blank Canvas', 'Kanvas Kosong');
  }
  return preset.shortLabel;
});

function onOverviewGoalChange(e: Event) {
  const val = (e.target as HTMLSelectElement).value as CampaignGoal;
  editorStore.setCampaignGoal(val, { autoAdapt: true });
}

function toggleCampaignNotesPopover() {
  showCampaignNotesPopover.value = !showCampaignNotesPopover.value;
  if (showCampaignNotesPopover.value && auditPillRef.value) {
    const r = auditPillRef.value.getBoundingClientRect();
    const popW = 296;
    const left = Math.min(Math.max(12, r.right - popW), window.innerWidth - popW - 12);
    campaignNotesPopoverStyle.value = {
      left: `${Math.round(left)}px`,
      top: `${Math.round(r.bottom + 8)}px`
    };
  }
}

function openProjectSettingsFromOverview() {
  showCampaignNotesPopover.value = false;
  editorStore.isProjectSettingsOpen = true;
}

function handleAuditPillClick() {
  const report = editorStore.campaignAuditReport;
  if (report.pageIssues.length > 0) {
    showCampaignNotesPopover.value = false;
    editorStore.focusNextAuditPage();
  } else if (report.campaignIssues.length > 0 || report.ignoredCount > 0) {
    toggleCampaignNotesPopover();
  }
}

function openTestFlowFromOverview() {
  showCampaignNotesPopover.value = false;
  editorStore.openPreviewMode();
}

function handlePeerAvatarClick(peer: any) {
  presenceStore.startFollowing(peer.userId);
  if (presenceStore.followingUserId === peer.userId) {
    editorStore.showToast(pick('Following {name}', 'Mengikuti {name}', { name: peer.name }));
  } else {
    editorStore.showToast(pick('Stopped following', 'Berhenti mengikuti'));
  }
}

/* ---------- Publish state ---------- */
const project = computed(() => editorStore.userProjects.find(p => p.id === editorStore.currentProjectId) || null);
const isLive = computed(() => Number(project.value?.live_version || 0) > 0 || ['approved', 'published'].includes(String(project.value?.status)));
const hasChanges = computed(() => Boolean(project.value?.has_unpublished_changes));
const isPending = computed(() => Boolean(project.value?.pending_update_at) || project.value?.status === 'pending_review');
const liveVersion = computed(() => Number(project.value?.live_version || 0));
const buildVersionLabel = computed(() => formatBuildVersion(project.value));
const liveVersionLabel = computed(() => formatLiveBuildVersion(project.value));
const nextPublishVersionLabel = computed(() => formatNextPublishVersion(project.value));

const publishBadge = computed(() => {
  if (!isLive.value) {
    return isPending.value
      ? { label: pick('In review · {v}', 'Ditinjau · {v}', { v: buildVersionLabel.value }), dot: 'bg-[#0D72CB]', class: 'border-[#0D72CB]/30 bg-[#0D72CB]/10 text-[#0D72CB]', title: pick('Waiting for approval to go live', 'Menunggu persetujuan untuk tayang') }
      : { label: pick('Draft · {v}', 'Draft · {v}', { v: buildVersionLabel.value }), dot: 'bg-neutral-400', class: 'border-black/10 bg-white/60 text-neutral-700', title: pick('Not live yet — only your team can see this', 'Belum tayang — hanya timmu yang bisa melihat ini') };
  }
  const liveVer = liveVersionLabel.value ? ` ${liveVersionLabel.value}` : '';
  if (isPending.value) {
    return { label: pick('Live{v} · update in review ({next})', 'Aktif{v} · pembaruan ditinjau ({next})', { v: liveVer, next: buildVersionLabel.value }), dot: 'bg-[#0D72CB]', class: 'border-[#0D72CB]/30 bg-[#0D72CB]/10 text-[#0D72CB]', title: pick('Guests still see the live version until this update goes live', 'Tamu masih melihat versi aktif sampai pembaruan tayang') };
  }
  if (hasChanges.value) {
    return { label: pick('Live{v} · edits ({next})', 'Aktif{v} · perubahan ({next})', { v: liveVer, next: buildVersionLabel.value }), dot: 'bg-amber-500', class: 'border-moss-300 bg-moss-50 text-moss-900', title: pick('Submit or publish to push your latest edits live', 'Kirim atau terbitkan agar perubahan terbarumu langsung tayang') };
  }
  return { label: pick('Live{v}', 'Aktif{v}', { v: liveVer }), dot: 'bg-moss-500', class: 'border-moss-300 bg-moss-50 text-moss-900', title: pick('Guests see exactly what is in the editor', 'Tamu melihat versi yang sama persis dengan di editor') };
});

const primaryCta = computed(() => {
  if (editorStore.isTemplateMode) {
    return {
      state: 'save_template',
      label: pick('Save Template', 'Simpan Template'),
      disabled: false,
      title: pick('Save edits to this template', 'Simpan perubahan ke template ini')
    };
  }
  if (authStore.isSuperAdmin) {
    if (!isLive.value) return { state: 'publish', label: pick('Approve & Publish', 'Setujui & Tayangkan'), disabled: false, title: pick('Make this campaign live right away', 'Tayangkan campaign ini sekarang') };
    if (hasChanges.value) return { state: 'publish', label: pick('Publish Update ({v})', 'Tayangkan Update ({v})', { v: nextPublishVersionLabel.value }), disabled: false, title: pick('Update the live page with your latest edits', 'Perbarui halaman tayang dengan editan terbarumu') };
    return { state: 'live', label: pick('Live', 'Aktif'), disabled: false, title: pick('Click to copy sign-up link', 'Klik untuk salin tautan pendaftaran') };
  }
  if (!isLive.value) {
    return isPending.value
      ? { state: 'pending', label: pick('In Review', 'Ditinjau'), disabled: true, title: pick('Waiting for approval. Any edits you make are included.', 'Menunggu persetujuan. Editan baru tetap ikut tersimpan.') }
      : { state: 'submit', label: pick('Review & Submit', 'Cek & Kirim'), disabled: false, title: pick('Check pages and flow before submitting for review', 'Cek halaman dan alur sebelum dikirim untuk ditinjau') };
  }
  if (isPending.value) return { state: 'pending', label: pick('Update in Review', 'Update Ditinjau'), disabled: true, title: pick('Waiting for approval. Any edits you make are included.', 'Menunggu persetujuan. Editan baru tetap ikut tersimpan.') };
  if (hasChanges.value) return { state: 'submit', label: pick('Review Update', 'Cek Update'), disabled: false, title: pick('Check your updates before submitting', 'Cek perubahanmu sebelum dikirim') };
  return { state: 'live', label: pick('Live', 'Aktif'), disabled: false, title: pick('Click to copy sign-up link', 'Klik untuk salin tautan pendaftaran') };
});

const reviewGateConfirmLabel = computed(() => {
  if (authStore.isSuperAdmin) {
    if (!isLive.value) return pick('Approve & Publish', 'Setujui & Tayangkan');
    return pick('Publish Update ({v})', 'Tayangkan Update ({v})', { v: nextPublishVersionLabel.value });
  }
  return isLive.value ? pick('Submit Update', 'Kirim Update') : pick('Submit for Review', 'Kirim untuk Ditinjau');
});

const isTransitioning = ref(false);

const isReviewGateSubmitDisabled = computed(() => {
  if (isTransitioning.value || primaryCta.value.disabled) return true;
  // Submit for Review is enabled only when all system notes are resolved!
  if (!editorStore.campaignAuditReport.isReady) return true;
  return false;
});

async function proceedFromReviewGate() {
  if (isReviewGateSubmitDisabled.value || !editorStore.currentProjectId) return;

  if (primaryCta.value.state === 'submit') {
    editorStore.isReviewModalOpen = true;
    return;
  }

  if (primaryCta.value.state === 'publish') {
    const question = isLive.value
      ? pick('Guests will see these updates right away.', 'Tamu akan langsung melihat pembaruan ini.')
      : pick('This campaign will go live right away.', 'Campaign ini akan langsung tayang ke publik.');
    if (!(await glassConfirm({ title: isLive.value ? pick('Publish update?', 'Tayangkan pembaruan?') : pick('Approve & publish?', 'Setujui & tayangkan?'), message: question, confirmLabel: pick('Publish', 'Tayangkan') }))) return;
    isTransitioning.value = true;
    const res = await editorStore.transitionProject(editorStore.currentProjectId, 'publish');
    isTransitioning.value = false;
    if (res.ok) {
      editorStore.closePages();
      editorStore.showToast(pick('Published — live v{v}.', 'Berhasil tayang — v{v}.', { v: liveVersion.value }));
    } else {
      editorStore.showToast(pick('Could not publish: {err}', 'Gagal menayangkan: {err}', { err: res.error || '' }));
    }
  }
}

async function handlePrimaryCtaClick() {
  if (primaryCta.value.state === 'live') {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const brand = (project.value?.brand_slug || 'brand').toLowerCase();
    const slug = project.value?.slug || '';
    const fullUrl = `${origin}/${brand}/${slug}`;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      }
      editorStore.showToast(pick('Link copied.', 'Tautan disalin.'));
    } catch {
      editorStore.showToast(`${pick('Link:', 'Tautan:')} ${fullUrl}`);
    }
    return;
  }
  if (editorStore.isTemplateMode) {
    isTransitioning.value = true;
    try {
      await editorStore.withActivity(
        pick('Saving template…', 'Menyimpan template…'),
        () => editorStore.flushPendingSave(),
        { id: 'template-save', doneLabel: pick('Template saved', 'Template tersimpan') }
      );
      editorStore.showToast(pick('Template saved.', 'Template tersimpan.'));
    } catch (err: any) {
      editorStore.showToast(pick('Could not save template: {err}', 'Gagal menyimpan template: {err}', { err: err?.message || '' }));
    } finally {
      isTransitioning.value = false;
    }
    return;
  }
  if (primaryCta.value.disabled || !editorStore.currentProjectId) return;
  if (primaryCta.value.state === 'submit' || primaryCta.value.state === 'publish') {
    // First reviewer gate: smoothly open Overview Route Map + Pre-Flight Check Drawer
    editorStore.openReviewGate();
    return;
  }
}

async function handleDecline() {
  const note = await glassPrompt({ title: pick('Request changes', 'Minta revisi'), message: pick('Let the team know what needs to be updated.', 'Beri tahu tim apa yang perlu diperbaiki.'), placeholder: pick('e.g. Use the crisp logo and update the event date', 'mis. Ganti logo resolusi tinggi dan perbarui tanggal acara'), confirmLabel: pick('Send back', 'Kembalikan') });
  if (note === null) return;
  isTransitioning.value = true;
  const res = await editorStore.transitionProject(editorStore.currentProjectId, 'decline', note);
  isTransitioning.value = false;
  editorStore.showToast(res.ok ? pick('Sent back for updates.', 'Dikembalikan untuk revisi.') : pick('Could not send back: {err}', 'Gagal mengembalikan: {err}', { err: res.error || '' }));
}


async function handleReturnHome() {
  await editorStore.flushPendingSave();
}

async function navigateHome() {
  await editorStore.flushPendingSave();
  if (editorStore.isTemplateMode) {
    editorStore.exitTemplateMode();
    router.push('/dev');
  } else {
    router.push('/');
  }
}

let tickerTimer: any = null;
onMounted(() => {
  tickerTimer = setInterval(() => {
    nowTicker.value = Date.now();
  }, 10000);
});

onUnmounted(() => {
  if (tickerTimer) clearInterval(tickerTimer);
  if (autoCopyCheckTimer) clearTimeout(autoCopyCheckTimer);
  editorStore.focusedCopyTarget = null;
  editorStore.flushPendingSave();
});

const userInitials = computed(() => {
  const name = authStore.currentUser?.name || brandStore.activeBrand?.name || '';
  if (!name) return authStore.isSuperAdmin ? 'SA' : '707';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

async function handleOpenProjects() {
  showUserProfileModal.value = false;
  await editorStore.flushPendingSave();
  router.push('/?projects=1');
}

async function handleOpenWhatsNew() {
  showUserProfileModal.value = false;
  router.push('/?whatsnew=1');
}

async function handleAnalytics() {
  // Open the hub on the project being edited.
  await editorStore.flushPendingSave();
  router.push({ path: '/hub', query: editorStore.currentProjectId ? { project: editorStore.currentProjectId } : {} });
}

function handleSettings() {
  if (authStore.isSuperAdmin) {
    router.push('/dev');
  } else {
    editorStore.isProjectSettingsOpen = true;
  }
}

async function handleSignOut() {
  await logout();
  authStore.signOut();
  showUserProfileModal.value = false;
  router.push({ path: '/login', query: { from: 'signout' } });
}

const saveStatusText = computed(() => {
  if (editorStore.isSaving) {
    return pick('Saving…', 'Menyimpan…');
  }
  if (editorStore.saveFailed) {
    return pick('Reconnecting…', 'Menyambung ulang…');
  }
  const lastSaved = editorStore.lastSavedAt ? editorStore.lastSavedAt.getTime() : nowTicker.value;
  const diffSec = Math.max(0, Math.floor((nowTicker.value - lastSaved) / 1000));
  if (diffSec < 15) {
    return pick('Saved', 'Tersimpan');
  }
  if (diffSec < 60) {
    return pick('Saved {n}s ago', 'Tersimpan {n} dtk lalu', { n: diffSec });
  }
  const mins = Math.floor(diffSec / 60);
  return pick('Saved {n}m ago', 'Tersimpan {n} mnt lalu', { n: mins });
});
</script>
