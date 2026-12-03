<template>
  <Transition name="apple-popover-fade">
    <div v-if="isOpen" class="contents">
      <!-- Click-outside dismiss transparent overlay -->
      <div
        class="fixed inset-0 z-40 bg-transparent"
        @click="emit('close')"
      />

      <!-- Apple Liquid Glass Profile Popover (100% synced with 707 AI APP v2.5.0) -->
      <div
        class="profile-popover absolute top-[calc(100%+8px)] right-0 z-50 flex flex-col p-[8px] rounded-[18px] select-none font-sans overflow-hidden"
        :class="[
          isDark ? 'profile-popover-dark text-[#e5e5e5]' : 'profile-popover-light text-[#171717]',
          activePanel !== 'root' ? 'is-expanded-view' : ''
        ]"
        role="menu"
        aria-label="Account and workspace menu"
        data-node-id="212:8894"
        data-name="User Profile Pop Up Modal"
      >
        <!-- ================================================================
             PANEL 1: ROOT MENU (Compact Layer 1 — Supports Auth & Guest Mode)
             ================================================================ -->
        <div v-if="activePanel === 'root'" class="flex flex-col w-full">
          <!-- Authenticated Borderless Account Identity Header (Clicks open Profile Modal) -->
          <template v-if="authStore.isAuthenticated">
            <button
              type="button"
              @click="openAccountModal()"
              class="flex items-center gap-[9px] px-[8px] py-[8px] rounded-[11px] w-full text-left border-0 bg-transparent cursor-pointer transition-colors"
              :class="isDark ? 'hover:bg-white/[0.08]' : 'hover:bg-black/[0.045]'"
              :title="pick('Edit profile & photo', 'Edit profil & foto')"
              data-node-id="212:8896"
            >
              <div
                class="relative size-[32px] rounded-full shrink-0 flex items-center justify-center text-[11.5px] font-medium tracking-[-0.015em]"
                :class="isDark ? 'bg-[#f5f5f5] text-[#111111]' : 'bg-[#111111] text-white'"
              >
                <img
                  v-if="authStore.currentUser?.avatarUrl"
                  :src="authStore.currentUser.avatarUrl"
                  :alt="displayName"
                  class="w-full h-full rounded-full object-cover"
                />
                <ShieldCheck v-else-if="authStore.isSuperAdmin" class="w-4 h-4" />
                <span v-else>{{ userInitials }}</span>
                <span
                  class="absolute -bottom-[1px] -right-[1px] size-[7px] rounded-full bg-moss-500 border"
                  :class="isDark ? 'border-[#191919]' : 'border-white'"
                />
              </div>

              <div class="flex flex-col min-w-0 flex-1 gap-[2px]">
                <div class="flex items-center gap-[6px] min-w-0">
                  <span
                    class="text-[12.5px] font-medium leading-[16px] tracking-[-0.012em] truncate"
                    :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                  >
                    {{ displayName }}
                  </span>
                  <span
                    class="inline-flex items-center px-[6px] py-[1px] rounded-full text-[10px] font-medium leading-[13px] whitespace-nowrap shrink-0"
                    :class="isDark ? 'bg-white/[0.12] text-[#e5e5e5]' : 'bg-[#1b1b1b]/[0.075] text-[#404040]'"
                  >
                    {{ roleLabel }}
                  </span>
                </div>
                <span
                  class="text-[11px] font-normal leading-[14px] truncate"
                  :class="isDark ? 'text-[#a3a3a3]' : 'text-[#525252]'"
                >
                  {{ userSubtitle }}
                </span>
              </div>
              <ChevronRight class="w-[13px] h-[13px] shrink-0" :class="chevThemeClass" />
            </button>

            <div class="profile-divider" :class="dividerClass" />

            <!-- Workspace Core Navigation (Authenticated Only) -->
            <div class="flex flex-col gap-[1px] w-full">
              <button
                type="button"
                @click="handleOpenProjects"
                class="profile-row"
                :class="rowThemeClass"
                role="menuitem"
              >
                <span class="profile-row-left">
                  <FolderKanban class="profile-row-ico" :class="icoThemeClass" />
                  <span>{{ t('myActivations') }}</span>
                </span>
              </button>

              <button
                v-if="!isEditorRoute"
                type="button"
                @click="handleAnalytics"
                class="profile-row"
                :class="rowThemeClass"
                role="menuitem"
              >
                <span class="profile-row-left">
                  <BarChart2 class="profile-row-ico" :class="icoThemeClass" />
                  <span>{{ t('campaignHub') }}</span>
                </span>
              </button>
            </div>

            <div class="profile-divider" :class="dividerClass" />
          </template>

          <!-- Guest Mode Top Sign-In Section (Airy Apple Liquid Glass Layout) -->
          <template v-else>
            <div class="guest-signin-block">
              <div class="guest-identity-row">
                <div
                  class="guest-avatar-badge"
                  :class="isDark ? 'is-dark' : 'is-light'"
                  aria-hidden="true"
                >
                  <User class="w-[15px] h-[15px] stroke-[1.55]" />
                </div>
                <div class="flex flex-col min-w-0 flex-1 gap-[3px]">
                  <span
                    class="text-[13px] font-medium leading-[17px] tracking-[-0.015em] truncate"
                    :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                  >
                    707 Design Studio
                  </span>
                  <span
                    class="text-[11.5px] font-normal leading-[15px]"
                    :class="isDark ? 'text-[#a3a3a3]' : 'text-[#525252]'"
                  >
                    {{ pick('Sign in to build and manage events', 'Masuk untuk bikin dan kelola event') }}
                  </span>
                </div>
              </div>

              <button
                type="button"
                @click="handleSignIn"
                class="guest-signin-btn apple-press"
                :class="isDark ? 'is-dark' : 'is-light'"
                role="menuitem"
              >
                <LogIn class="w-[13.5px] h-[13.5px] stroke-[1.75]" />
                <span>{{ t('signIn') }}</span>
              </button>
            </div>

            <div class="profile-divider is-guest-divider" :class="dividerClass" />
          </template>

          <!-- Studio Settings, What's New, Help, About Us (Available for Both Auth & Guest) -->
          <div class="flex flex-col gap-[2px] w-full">
            <button
              type="button"
              @click="activePanel = 'settings'"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <Settings class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ t('settings') }}</span>
              </span>
              <span class="inline-flex items-center gap-[4px] shrink-0">
                <span
                  class="text-[10.5px] font-normal tracking-[0.01em]"
                  :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
                >
                  ⌘,
                </span>
                <ChevronRight class="w-[13px] h-[13px]" :class="chevThemeClass" />
              </span>
            </button>

            <button
              type="button"
              @click="handleWhatsNew"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <Sparkles class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ t('whatsNew') }}</span>
              </span>
              <span
                class="text-[10px] font-medium px-[5px] py-[1px] rounded-[4px] leading-[13px]"
                :class="isDark ? 'bg-white/[0.12] text-[#e5e5e5]' : 'bg-black/[0.06] text-[#525252]'"
              >
                {{ STUDIO_VERSION }}
              </span>
            </button>

            <button
              v-if="showInstallOption"
              type="button"
              @click="handleInstallApp"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <Download class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ pick('Install 707 Studio', 'Pasang 707 Studio') }}</span>
              </span>
              <span
                class="text-[10px] font-medium px-[5px] py-[1px] rounded-[4px] leading-[13px]"
                :class="isDark ? 'bg-white/[0.12] text-[#e5e5e5]' : 'bg-black/[0.06] text-[#525252]'"
              >
                {{ isSafari ? 'Safari' : 'App' }}
              </span>
            </button>

            <button
              type="button"
              @click="activePanel = 'help'"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <HelpCircle class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ t('help') }}</span>
              </span>
              <ChevronRight class="w-[13px] h-[13px] shrink-0" :class="chevThemeClass" />
            </button>
          </div>

          <!-- Sign Out (Authenticated Only — Neutral at rest, deep rose on hover like 707 AI APP) -->
          <template v-if="authStore.isAuthenticated">
            <div class="profile-divider" :class="dividerClass" />

            <button
              type="button"
              @click="handleSignOut"
              class="profile-row profile-signout-row"
              :class="isDark ? 'is-dark' : 'is-light'"
              role="menuitem"
            >
              <span class="profile-row-left">
                <LogOut class="profile-row-ico" />
                <span>{{ t('signOut') }}</span>
              </span>
            </button>
          </template>
        </div>

        <!-- ================================================================
             PANEL 2: SETTINGS (Sectioned Preferences + Account)
             ================================================================ -->
        <div v-else-if="activePanel === 'settings'" class="flex flex-col w-full">
          <!-- Back Sub-Header with 707 AI APP hairline divider -->
          <div class="profile-sub-header" :class="subHeaderBorderClass">
            <button
              type="button"
              @click="activePanel = 'root'"
              class="inline-flex items-center gap-[5px] px-[5px] py-[4px] rounded-[8px] border-0 bg-transparent text-[12.5px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'text-[#f5f5f5] hover:bg-white/[0.09]' : 'text-[#111111] hover:bg-[#1b1b1b]/[0.05]'"
            >
              <ChevronLeft class="w-[14px] h-[14px] stroke-[1.8]" />
              <span>{{ t('settings') }}</span>
            </button>
          </div>

          <!-- Account Section (Authenticated Only) -->
          <template v-if="authStore.isAuthenticated">
            <div
              class="px-[9px] pt-[4px] pb-[3px] text-[10.5px] font-medium tracking-[0.01em]"
              :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
            >
              {{ t('account') }}
            </div>

            <button
              type="button"
              @click="openAccountModal()"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <User class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ t('manageAccount') }}</span>
              </span>
              <ChevronRight class="w-[13px] h-[13px] shrink-0" :class="chevThemeClass" />
            </button>

            <button
              v-if="switchableBrands.length > 1"
              type="button"
              @click="activePanel = 'brands'"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <Shield class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ t('workspace') }}</span>
              </span>
              <span class="inline-flex items-center gap-[4px] shrink-0 max-w-[120px]">
                <span
                  class="text-[11px] font-normal truncate"
                  :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
                >
                  {{ activeBrandLabel }}
                </span>
                <ChevronRight class="w-[13px] h-[13px] shrink-0" :class="chevThemeClass" />
              </span>
            </button>

            <div v-else class="profile-static-row">
              <span class="profile-row-left">
                <Shield class="profile-row-ico" :class="icoThemeClass" />
                <span :class="isDark ? 'text-[#e5e5e5]' : 'text-[#171717]'">{{ t('workspace') }}</span>
              </span>
              <span
                class="text-[11px] font-normal truncate max-w-[110px]"
                :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
              >
                {{ brandScopeLabel }}
              </span>
            </div>

            <button
              v-if="authStore.isSuperAdmin"
              type="button"
              @click="handleOpenDevPortal"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <SlidersHorizontal class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ t('devPortal') }}</span>
              </span>
              <ChevronRight class="w-[13px] h-[13px] shrink-0" :class="chevThemeClass" />
            </button>
          </template>

          <!-- Preferences Section -->
          <div
            class="px-[9px] pb-[3px] text-[10.5px] font-medium tracking-[0.01em]"
            :class="[
              authStore.isAuthenticated ? 'pt-[8px]' : 'pt-[4px]',
              isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'
            ]"
          >
            {{ t('preferences') }}
          </div>

          <!-- Theme Inline Segmented Control (Light | Dark | Auto) -->
          <div class="profile-static-row">
            <span class="profile-row-left">
              <Sun v-if="!isDark" class="profile-row-ico" :class="icoThemeClass" />
              <Moon v-else class="profile-row-ico" :class="icoThemeClass" />
              <span :class="isDark ? 'text-[#e5e5e5]' : 'text-[#171717]'">{{ t('theme') }}</span>
            </span>
            <span
              class="inline-flex items-center p-[2px] rounded-full shrink-0"
              :class="isDark ? 'bg-white/[0.10]' : 'bg-[#111111]/[0.06]'"
              role="group"
              :aria-label="t('theme')"
            >
              <button
                type="button"
                @click="themeStore.setThemePref('light', true)"
                class="min-h-[22px] px-[7px] rounded-full border-0 text-[10.5px] font-medium cursor-pointer transition-all"
                :class="themeStore.themePref === 'light'
                  ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                  : (isDark ? 'bg-transparent text-[#a3a3a3] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
              >
                {{ t('light') }}
              </button>
              <button
                type="button"
                @click="themeStore.setThemePref('dark', true)"
                class="min-h-[22px] px-[7px] rounded-full border-0 text-[10.5px] font-medium cursor-pointer transition-all"
                :class="themeStore.themePref === 'dark'
                  ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                  : (isDark ? 'bg-transparent text-[#a3a3a3] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
              >
                {{ t('dark') }}
              </button>
              <button
                type="button"
                @click="themeStore.setThemePref('system', true)"
                class="min-h-[22px] px-[7px] rounded-full border-0 text-[10.5px] font-medium cursor-pointer transition-all"
                :class="themeStore.themePref === 'system'
                  ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                  : (isDark ? 'bg-transparent text-[#a3a3a3] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
              >
                {{ pick('Auto', 'Auto') }}
              </button>
            </span>
          </div>

          <!-- Language Inline Segmented Control (EN | ID — matches 707 AI App) -->
          <div class="profile-static-row">
            <span class="profile-row-left">
              <Globe class="profile-row-ico" :class="icoThemeClass" />
              <span :class="isDark ? 'text-[#e5e5e5]' : 'text-[#171717]'">{{ t('language') }}</span>
            </span>
            <span
              class="inline-flex items-center p-[2px] rounded-full shrink-0"
              :class="isDark ? 'bg-white/[0.10]' : 'bg-[#111111]/[0.06]'"
              role="group"
              :aria-label="t('language')"
            >
              <button
                type="button"
                @click="setLang('en')"
                class="min-h-[22px] px-[9px] rounded-full border-0 text-[11px] font-medium cursor-pointer transition-all"
                :class="lang === 'en'
                  ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                  : (isDark ? 'bg-transparent text-[#a3a3a3] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
              >
                EN
              </button>
              <button
                type="button"
                @click="setLang('id')"
                class="min-h-[22px] px-[9px] rounded-full border-0 text-[11px] font-medium cursor-pointer transition-all"
                :class="lang === 'id'
                  ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                  : (isDark ? 'bg-transparent text-[#a3a3a3] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
              >
                ID
              </button>
            </span>
          </div>

          <!-- Default Campaigns List View (Grid | List — synced with First-Time Setup) -->
          <div class="profile-static-row">
            <span class="profile-row-left">
              <LayoutGrid class="profile-row-ico" :class="icoThemeClass" />
              <span :class="isDark ? 'text-[#e5e5e5]' : 'text-[#171717]'">{{ pick('Projects View', 'Tampilan Proyek') }}</span>
            </span>
            <span
              class="inline-flex items-center p-[2px] rounded-full shrink-0"
              :class="isDark ? 'bg-white/[0.10]' : 'bg-[#111111]/[0.06]'"
              role="group"
              :aria-label="pick('Projects View', 'Tampilan Proyek')"
            >
              <button
                type="button"
                @click="setProjectsViewPref('grid')"
                class="min-h-[22px] px-[8px] rounded-full border-0 text-[10.5px] font-medium cursor-pointer transition-all"
                :class="projectsViewPref === 'grid'
                  ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                  : (isDark ? 'bg-transparent text-[#a3a3a3] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
              >
                {{ pick('Grid', 'Kartu') }}
              </button>
              <button
                type="button"
                @click="setProjectsViewPref('list')"
                class="min-h-[22px] px-[8px] rounded-full border-0 text-[10.5px] font-medium cursor-pointer transition-all"
                :class="projectsViewPref === 'list'
                  ? (isDark ? 'bg-white text-[#111111]' : 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.10)]')
                  : (isDark ? 'bg-transparent text-[#a3a3a3] hover:text-white' : 'bg-transparent text-[#666666] hover:text-[#111111]')"
              >
                {{ pick('List', 'Daftar') }}
              </button>
            </span>
          </div>

          <div class="profile-divider" :class="dividerClass" />

          <!-- First-Time Setup Recall (Re-runs Permissions, Theme Preview & Layout Wizard) -->
          <button
            type="button"
            @click="openFirstTimeSetupRecall"
            class="profile-row"
            :class="rowThemeClass"
            role="menuitem"
          >
            <span class="profile-row-left">
              <RotateCcw class="profile-row-ico" :class="icoThemeClass" />
              <span>{{ pick('First-Time Setup', 'Pengaturan Awal') }}</span>
            </span>
            <ChevronRight class="w-[13px] h-[13px] shrink-0" :class="chevThemeClass" />
          </button>
        </div>

        <!-- ================================================================
             PANEL 2B: SWITCH BRAND (Multi-Brand Editors & Superadmin)
             ================================================================ -->
        <div v-else-if="activePanel === 'brands'" class="flex flex-col w-full">
          <div class="profile-sub-header" :class="subHeaderBorderClass">
            <button
              type="button"
              @click="activePanel = 'settings'"
              class="inline-flex items-center gap-[5px] px-[5px] py-[4px] rounded-[8px] border-0 bg-transparent text-[12.5px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'text-[#f5f5f5] hover:bg-white/[0.09]' : 'text-[#111111] hover:bg-[#1b1b1b]/[0.05]'"
            >
              <ChevronLeft class="w-[14px] h-[14px] stroke-[1.8]" />
              <span>{{ t('switchWorkspace') }}</span>
            </button>
          </div>

          <div class="flex flex-col gap-[1px] w-full max-h-[240px] overflow-y-auto">
            <button
              v-for="b in switchableBrands"
              :key="b.id"
              type="button"
              @click="handleSelectBrand(b)"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left min-w-0">
                <span
                  class="size-[18px] rounded-[5px] flex items-center justify-center text-[9px] font-semibold uppercase shrink-0"
                  :class="brandStore.activeBrand?.slug === b.slug
                    ? 'bg-[#0D72CB] text-white'
                    : (isDark ? 'bg-white/[0.10] text-white/75' : 'bg-black/[0.06] text-[#525252]')"
                >
                  {{ b.name.slice(0, 2) }}
                </span>
                <span class="truncate">{{ b.name }}</span>
              </span>
              <Check
                v-if="brandStore.activeBrand?.slug === b.slug"
                class="w-[13px] h-[13px] text-[#0D72CB] shrink-0"
              />
            </button>
          </div>
        </div>

        <!-- ================================================================
             PANEL 3: HELP (Release Notes + Support)
             ================================================================ -->
        <div v-else-if="activePanel === 'help'" class="flex flex-col w-full">
          <div class="profile-sub-header" :class="subHeaderBorderClass">
            <button
              type="button"
              @click="activePanel = 'root'"
              class="inline-flex items-center gap-[5px] px-[5px] py-[4px] rounded-[8px] border-0 bg-transparent text-[12.5px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'text-[#f5f5f5] hover:bg-white/[0.09]' : 'text-[#111111] hover:bg-[#1b1b1b]/[0.05]'"
            >
              <ChevronLeft class="w-[14px] h-[14px] stroke-[1.8]" />
              <span>{{ t('helpTitle') }}</span>
            </button>
          </div>

          <div class="flex flex-col gap-[1px] w-full">
            <button
              type="button"
              @click="activePanel = 'release-notes'"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <FileText class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ pick('Release Notes', 'Catatan Rilis') }}</span>
              </span>
              <span class="inline-flex items-center gap-[4px] shrink-0">
                <span
                  class="text-[10.5px] font-normal"
                  :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
                >
                  v{{ STUDIO_VERSION }}
                </span>
                <ChevronRight class="w-[13px] h-[13px]" :class="chevThemeClass" />
              </span>
            </button>

            <button
              type="button"
              @click="handleAboutUs"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <Info class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ t('aboutUs') }}</span>
              </span>
            </button>
          </div>
        </div>

        <!-- ================================================================
             PANEL 4: RELEASE NOTES (Compact Changelog inside Help)
             ================================================================ -->
        <div v-else-if="activePanel === 'release-notes'" class="flex flex-col w-full">
          <div class="profile-sub-header" :class="subHeaderBorderClass">
            <button
              v-if="showInstallOption"
              type="button"
              @click="handleInstallApp"
              class="profile-row"
              :class="rowThemeClass"
              role="menuitem"
            >
              <span class="profile-row-left">
                <Download class="profile-row-ico" :class="icoThemeClass" />
                <span>{{ pick('Install 707 Studio', 'Pasang 707 Studio') }}</span>
              </span>
              <span
                class="text-[10px] font-medium px-[5px] py-[1px] rounded-[4px] leading-[13px]"
                :class="isDark ? 'bg-white/[0.12] text-[#e5e5e5]' : 'bg-black/[0.06] text-[#525252]'"
              >
                {{ isSafari ? 'Safari' : 'App' }}
              </span>
            </button>

            <button
              type="button"
              @click="activePanel = 'help'"
              class="inline-flex items-center gap-[5px] px-[5px] py-[4px] rounded-[8px] border-0 bg-transparent text-[12.5px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'text-[#f5f5f5] hover:bg-white/[0.09]' : 'text-[#111111] hover:bg-[#1b1b1b]/[0.05]'"
            >
              <ChevronLeft class="w-[14px] h-[14px] stroke-[1.8]" />
              <span>{{ pick('Release Notes', 'Catatan Rilis') }}</span>
            </button>
          </div>

          <div class="flex flex-col gap-[6px] max-h-[240px] overflow-y-auto px-[2px] py-[2px]">
            <div
              v-for="entry in releaseNoteEntries"
              :key="entry.version"
              class="px-[9px] py-[7px] rounded-[10px] border-[0.5px]"
              :class="isDark ? 'bg-white/[0.05] border-white/[0.09]' : 'bg-[#1b1b1b]/[0.03] border-[#1b1b1b]/[0.07]'"
            >
              <div class="flex items-center justify-between gap-2 mb-[2px]">
                <span
                  class="text-[11.5px] font-medium"
                  :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                >
                  {{ entry.title }}
                </span>
                <span
                  class="text-[10px] font-medium px-[5px] py-[1px] rounded-full shrink-0"
                  :class="isDark ? 'bg-[#60a5fa]/15 text-[#60a5fa]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                >
                  {{ entry.version }}
                </span>
              </div>
              <p
                class="text-[11px] leading-[15px]"
                :class="isDark ? 'text-[#a3a3a3]' : 'text-[#525252]'"
              >
                {{ entry.summary }}
              </p>
            </div>
          </div>

          <div class="profile-divider" :class="dividerClass" />

          <button
            type="button"
            @click="handleOpenReleaseNotesPage"
            class="profile-row"
            :class="isDark ? 'text-[#60a5fa] hover:bg-[#60a5fa]/10' : 'text-[#0D72CB] hover:bg-[#0D72CB]/[0.08]'"
          >
            <span class="profile-row-left">
              <FileText class="w-[14px] h-[14px] stroke-[1.65] shrink-0" />
              <span class="font-medium">{{ pick('Read Full Release Notes', 'Baca Catatan Rilis Lengkap') }}</span>
            </span>
            <ChevronRight class="w-[13px] h-[13px] shrink-0 opacity-70" />
          </button>

          <button
            type="button"
            @click="handleWhatsNew"
            class="profile-row"
            :class="rowThemeClass"
          >
            <span class="profile-row-left">
              <Sparkles class="profile-row-ico" :class="icoThemeClass" />
              <span>{{ pick("Open What's New Tour", 'Lihat Fitur Terbaru') }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </Transition>

  <!-- Focused Manage Account Modal (Profile Photo, Name, Phone, Password) -->
  <UserAccountModal
    :is-open="showAccountModal"
    :dark="isDark"
    @close="showAccountModal = false"
  />

  <!-- Recalled First-Time Setup Wizard (Permissions, Look & Layout) -->
  <FirstTimeSetupModal
    :is-open="showFirstTimeSetup"
    :initial-step="1"
    @complete="handleFirstTimeSetupComplete"
  />
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ShieldCheck,
  Shield,
  BarChart2,
  LogOut,
  LogIn,
  User,
  FolderKanban,
  Sparkles,
  Settings,
  HelpCircle,
  Info,
  ChevronRight,
  ChevronLeft,
  Sun,
  Moon,
  Globe,
  FileText,
  MessageSquare,
  SlidersHorizontal,
  LayoutGrid,
  RotateCcw,
  Check,
  Download
} from 'lucide-vue-next';
import { usePwaInstall } from '../../utils/pwaInstall.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { PROFILE_DICT } from '../../i18n/profile.ts';
import { RELEASE_GROUPS, STUDIO_VERSION } from '../../data/releaseNotes.ts';
import { glassConfirm } from '../../services/glassDialog.ts';
import { logout } from '../../services/apiClient.ts';
import UserAccountModal from './UserAccountModal.vue';
import FirstTimeSetupModal, { STUDIO_PROJECTS_VIEW_KEY } from './FirstTimeSetupModal.vue';
import type { Brand } from '../../types/editor.ts';

type ProfilePanel = 'root' | 'settings' | 'brands' | 'help' | 'release-notes';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  dark?: boolean;
}>(), {
  dark: undefined,
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'open-analytics'): void;
  (e: 'open-settings'): void;
  (e: 'open-projects'): void;
  (e: 'open-whats-new'): void;
  (e: 'open-contact'): void;
  (e: 'sign-out'): void;
}>();

const route = useRoute();
const router = useRouter();
const brandStore = useBrandStore();
const authStore = useAuthStore();
const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { showInstallOption, isSafari, isIos, triggerInstall } = usePwaInstall();

async function handleInstallApp() {
  const outcome = await triggerInstall();
  emit('close');
  if (outcome === 'accepted') {
    editorStore.showToast(pick('Installing 707 Design Studio…', 'Memasang 707 Design Studio…'));
  } else if (outcome === 'safari_hint') {
    editorStore.showToast(
      isIos
        ? pick('In Safari, tap Share (↑) → Add to Home Screen.', 'Di Safari, ketuk Bagikan (↑) → Tambah ke Layar Utama.')
        : pick('In Safari, click File → Add to Dock (or Share → Add to Dock).', 'Di Safari, klik File → Tambahkan ke Dock (atau Bagikan → Tambahkan ke Dock).')
    );
  }
}

const switchableBrands = computed<Brand[]>(() => {
  if (!authStore.isAuthenticated) return [];
  if (authStore.isSuperAdmin) return brandStore.brands;
  const assigned = authStore.currentUser?.assignedBrands || [];
  if (assigned.includes('all')) return brandStore.brands;
  return brandStore.brands.filter(b => assigned.includes(b.slug) || assigned.includes(b.id));
});

const activeBrandLabel = computed(() =>
  brandStore.activeBrand?.name || switchableBrands.value[0]?.name || t('allBrands')
);

function handleSelectBrand(brand: Brand) {
  brandStore.setActiveBrand(brand);
  editorStore.showToast(pick('Switched to {brand}.', 'Beralih ke {brand}.', { brand: brand.name }));
  activePanel.value = 'settings';
}
const { lang, setLang, t, pick } = useI18n(PROFILE_DICT);

const releaseNoteEntries = computed(() =>
  RELEASE_GROUPS.map(g => ({
    version: g.version,
    title: lang.value === 'id' ? g.headline.id : g.headline.en,
    summary: lang.value === 'id' ? g.summary.id : g.summary.en
  }))
);

const activePanel = ref<ProfilePanel>('root');
const showAccountModal = ref(false);
const showFirstTimeSetup = ref(false);
const projectsViewPref = ref<'grid' | 'list'>('grid');

function hydrateProjectsViewPref() {
  try {
    projectsViewPref.value = localStorage.getItem(STUDIO_PROJECTS_VIEW_KEY) === 'list' ? 'list' : 'grid';
  } catch {
    projectsViewPref.value = 'grid';
  }
}

function setProjectsViewPref(view: 'grid' | 'list') {
  projectsViewPref.value = view;
  try {
    localStorage.setItem(STUDIO_PROJECTS_VIEW_KEY, view);
  } catch {}
}

function openAccountModal() {
  showAccountModal.value = true;
  emit('close');
}

function openFirstTimeSetupRecall() {
  showFirstTimeSetup.value = true;
  emit('close');
}

function handleFirstTimeSetupComplete() {
  showFirstTimeSetup.value = false;
  hydrateProjectsViewPref();
}

watch(() => props.isOpen, (open) => {
  if (open) {
    activePanel.value = 'root';
    hydrateProjectsViewPref();
  }
});

const isEditorRoute = computed(() => route.path.startsWith('/editor'));

const isDark = computed(() => {
  if (typeof props.dark === 'boolean') return props.dark;
  return themeStore.isDark;
});

const rowThemeClass = computed(() =>
  isDark.value
    ? 'text-[#e5e5e5] hover:bg-white/[0.09] hover:text-white active:bg-white/[0.14]'
    : 'text-[#171717] hover:bg-[#1b1b1b]/[0.055] hover:text-black active:bg-[#1b1b1b]/[0.09]'
);

const icoThemeClass = computed(() =>
  isDark.value ? 'text-[#a3a3a3]' : 'text-[#525252]'
);

const chevThemeClass = computed(() =>
  isDark.value ? 'text-[#a3a3a3]' : 'text-[#737373]'
);

const dividerClass = computed(() =>
  isDark.value ? 'bg-white/[0.09]' : 'bg-[#1b1b1b]/[0.065]'
);

const subHeaderBorderClass = computed(() =>
  isDark.value ? 'border-white/[0.09]' : 'border-[#1b1b1b]/[0.065]'
);

const displayName = computed(() => {
  return authStore.currentUser?.name || (authStore.isSuperAdmin ? 'Superadmin' : (brandStore.activeBrand?.name || pick('Brand Team', 'Tim Brand')));
});

const roleLabel = computed(() => {
  if (authStore.isSuperAdmin) return 'Superadmin';
  const role = String(authStore.currentUser?.role || 'editor').toLowerCase();
  if (role === 'gate') return pick('Door Staff', 'Staf Pintu');
  if (role === 'viewer') return t('viewerRole');
  return t('editorRole');
});

const brandScopeLabel = computed(() => {
  if (authStore.isSuperAdmin) return t('allBrands');
  const brands = authStore.currentUser?.assignedBrands || [];
  if (brands.includes('all')) return t('allBrands');
  if (brands.length > 0) {
    return brands
      .map(slug => {
        const match = brandStore.brands.find(b => b.slug === slug || b.id === slug);
        return match?.name || slug;
      })
      .join(', ');
  }
  return brandStore.activeBrand?.name || 'Studio';
});

const userSubtitle = computed(() => {
  if (authStore.currentUser?.email) return authStore.currentUser.email;
  return `${brandScopeLabel.value} · 707 Studio`;
});

const userInitials = computed(() => {
  const name = displayName.value || '707';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

function handleSignIn() {
  emit('close');
  router.push('/login');
}

function handleOpenProjects() {
  emit('open-projects');
  emit('close');
}

function handleAnalytics() {
  emit('open-analytics');
  emit('close');
}

function handleWhatsNew() {
  emit('open-whats-new');
  emit('close');
}

function handleOpenReleaseNotesPage() {
  emit('close');
  router.push('/release-notes');
}

function handleAboutUs() {
  emit('close');
  router.push('/about');
}

function handleOpenDevPortal() {
  emit('open-settings');
  emit('close');
  if (!route.path.startsWith('/dev')) {
    router.push('/dev');
  }
}

function handleContactSupport() {
  emit('open-contact');
  emit('close');
  if (route.path !== '/') {
    router.push('/about');
  }
}

async function handleSignOut() {
  emit('close');
  const who = authStore.currentUser?.email
    ? `${displayName.value} (${authStore.currentUser.email})`
    : displayName.value;
  const hasUnsaved = isEditorRoute.value && (editorStore.isSaving || editorStore.saveFailed);
  const confirmed = await glassConfirm({
    title: pick('Sign out of 707 Design Studio?', 'Keluar dari 707 Design Studio?'),
    message: hasUnsaved
      ? pick(
          'Your latest edits are still syncing. Wait a moment for them to save, or sign out now anyway.',
          'Perubahan terakhirmu masih disinkronkan. Tunggu sebentar sampai tersimpan, atau keluar sekarang.'
        )
      : pick(
          'You’re signed in as {who}. You’ll need to sign in again to access campaigns and Studio.',
          'Kamu masuk sebagai {who}. Kamu perlu masuk lagi untuk membuka kampanye dan Studio.',
          { who }
        ),
    confirmLabel: pick('Sign Out', 'Keluar'),
    cancelLabel: pick('Cancel', 'Batal'),
    danger: true
  });
  if (!confirmed) return;
  await logout();
  emit('sign-out');
}

function handleKeydown(e: KeyboardEvent) {
  if (!props.isOpen) return;
  if (e.key === 'Escape') {
    if (activePanel.value === 'release-notes') {
      activePanel.value = 'help';
    } else if (activePanel.value !== 'root') {
      activePanel.value = 'root';
    } else {
      emit('close');
    }
  } else if ((e.metaKey || e.ctrlKey) && e.key === ',') {
    e.preventDefault();
    activePanel.value = 'settings';
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
/* 100% synced with 707 AI APP .user-profile-popover (v2.5.0) */
.profile-popover {
  width: min(264px, calc(100vw - 24px));
  -webkit-backdrop-filter: blur(28px) saturate(1.85);
  backdrop-filter: blur(28px) saturate(1.85);
  transform-origin: top right;
  transition: width 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.profile-popover.is-expanded-view {
  width: min(280px, calc(100vw - 24px));
  max-height: min(560px, calc(100vh - 76px));
  overflow-y: auto;
}

.guest-signin-block {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 8px 8px 10px;
}

.guest-identity-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.guest-avatar-badge {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.guest-avatar-badge.is-light {
  background: rgba(17, 17, 17, 0.055);
  border: 0.5px solid rgba(17, 17, 17, 0.09);
  color: #171717;
}

.guest-avatar-badge.is-dark {
  background: rgba(255, 255, 255, 0.08);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  color: #e5e5e5;
}

.guest-signin-btn {
  width: 100%;
  height: 35px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.16s ease, opacity 0.16s ease, transform 0.12s ease;
}

.guest-signin-btn.is-light {
  background: #111111;
  color: #ffffff;
  border: 0.5px solid rgba(255, 255, 255, 0.15);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 4px 14px rgba(17, 17, 17, 0.16);
}

.guest-signin-btn.is-light:hover {
  background: #262626;
}

.guest-signin-btn.is-dark {
  background: #f5f5f5;
  color: #111111;
  border: 0.5px solid rgba(255, 255, 255, 0.30);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 6px 16px rgba(0, 0, 0, 0.40);
}

.guest-signin-btn.is-dark:hover {
  background: #ffffff;
}

.profile-popover-light {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.98) 0%,
    rgba(252, 252, 252, 0.94) 55%,
    rgba(249, 249, 249, 0.97) 100%
  );
  border: 0.5px solid rgba(27, 27, 27, 0.10);
  box-shadow:
    0 0 0 0.5px rgba(27, 27, 27, 0.075),
    inset 0 2px 5px -1px rgba(27, 27, 27, 0.025),
    inset 0 -3px 8px 0 rgba(255, 255, 255, 0.85),
    0 24px 52px -10px rgba(27, 27, 27, 0.16),
    0 8px 20px -4px rgba(27, 27, 27, 0.07),
    0 2px 5px 0 rgba(27, 27, 27, 0.04);
}

.profile-popover-dark {
  background: rgba(25, 25, 25, 0.94);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  box-shadow:
    0 24px 54px rgba(0, 0, 0, 0.54),
    inset 0 1px 0 rgba(255, 255, 255, 0.09);
}

.profile-divider {
  height: 1px;
  margin: 6px 6px;
}

.profile-divider.is-guest-divider {
  margin: 4px 6px 8px;
}

.profile-sub-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 4px 7px;
  margin-bottom: 3px;
  border-bottom-width: 1px;
  border-bottom-style: solid;
}

.profile-row {
  width: 100%;
  min-height: 35px;
  padding: 7px 10px;
  border-radius: 10px;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 9px;
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 400;
  text-align: left;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.profile-static-row {
  width: 100%;
  min-height: 34px;
  padding: 6px 9px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 9px;
  font-size: 12.5px;
  font-weight: 400;
}

.profile-row-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.profile-row-ico {
  width: 14px;
  height: 14px;
  stroke-width: 1.65;
  flex-shrink: 0;
  transition: color 0.14s ease;
}

.profile-signout-row.is-light {
  color: #404040;
}
.profile-signout-row.is-light:hover {
  background: rgba(159, 18, 57, 0.08);
  color: #9f1239;
}
.profile-signout-row.is-light:hover .profile-row-ico {
  color: #9f1239;
}

.profile-signout-row.is-dark {
  color: #d4d4d4;
}
.profile-signout-row.is-dark:hover {
  background: rgba(251, 113, 133, 0.14);
  color: #fda4af;
}
.profile-signout-row.is-dark:hover .profile-row-ico {
  color: #fda4af;
}

.apple-popover-fade-enter-active,
.apple-popover-fade-leave-active {
  transition: opacity 0.16s ease, transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.apple-popover-fade-enter-from,
.apple-popover-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.96);
}
</style>
