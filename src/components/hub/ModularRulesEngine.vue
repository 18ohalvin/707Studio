<template>
  <div
    class="w-full grid grid-cols-1 md:grid-cols-[216px_minmax(0,1fr)] xl:grid-cols-[216px_minmax(0,1fr)_296px] gap-6 items-start font-sans font-normal tracking-normal"
    @click="activeInfoKey = null"
  >
    <!-- Frameless macOS Settings Left Rail (Top edge aligned flush with section title row) -->
    <aside class="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-1 md:pb-0 md:sticky md:top-[68px] select-none">
      <button
        v-for="group in GROUPS"
        :key="group.id"
        type="button"
        @click="selectGroup(group.id)"
        class="group shrink-0 md:w-full px-3 py-2.5 rounded-[14px] text-left flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer apple-press"
        :class="activeGroup === group.id
          ? (isDark ? 'bg-white/[0.10] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]' : 'bg-black/[0.06] text-[#111111]')
          : (isDark ? 'text-white/60 hover:text-white hover:bg-white/[0.045]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.035]')"
      >
        <div class="flex items-center gap-3 min-w-0">
          <span
            class="size-8 rounded-[10px] flex items-center justify-center shrink-0 transition-all duration-200"
            :class="[
              activeGroup === group.id
                ? 'bg-[#0D72CB] text-white shadow-[0_3px_10px_rgba(13,114,203,0.28)]'
                : (isDark ? 'bg-white/[0.07] text-white/70 group-hover:bg-white/[0.11]' : 'bg-black/[0.05] text-[#525252] group-hover:bg-black/[0.08]'),
              bouncingGroup === group.id ? 'nav-squircle-pop' : ''
            ]"
          >
            <component
              :is="group.icon"
              class="w-[18px] h-[18px] stroke-[1.85]"
              :class="bouncingGroup === group.id ? group.animClass : ''"
            />
          </span>
          <div class="min-w-0">
            <span class="text-[13.5px] font-medium tracking-[-0.01em] truncate leading-tight block">{{ group.label }}</span>
            <span
              v-if="group.id === 'door' && isDoorOptionalForGoal"
              class="text-[10px] leading-tight block mt-0.5"
              :class="mutedTextClass"
            >
              {{ pick('Optional for', 'Opsional untuk') }} {{ campaignGoal === 'announcement' ? pick('Announcement', 'Pengumuman') : pick('Form', 'Formulir') }}
            </span>
          </div>
        </div>
        <span
          v-if="hasActiveInGroup(group.id)"
          class="size-[6px] rounded-full bg-[#0D72CB] shrink-0"
        />
      </button>
    </aside>

    <!-- Center Content: Functionally Grouped Settings Sheets (Section title aligned to Registration text baseline) -->
    <section class="flex flex-col gap-5 min-w-0 md:pt-[16px]">
      <!-- ============================================================ -->
      <!-- GROUP 1: REGISTRATION (Availability · Guest Access · Guard)  -->
      <!-- ============================================================ -->
      <template v-if="activeGroup === 'registration'">
        <!-- Section 1A: Availability -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secAvailability') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_availability')" :class="infoBtnClass" :title="t('secAvailability')">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_availability'" :class="infoPopoverClass">
                  {{ t('secAvailabilityInfo') }}
                </div>
              </div>
            </div>
          </div>

          <!-- Unified Expanded Availability Card (Single Centered Live Preview + Pill Tabs Below) -->
          <div :class="groupedCardClass">
            <!-- Top Stage: Centered 393×852 Canvas Preview + Centered Pill Function Tabs Under It -->
            <div
              class="px-4 pt-5 pb-4 flex flex-col items-center gap-3.5 rounded-t-[16px] transition-colors duration-200"
              :class="availabilityTab === 'pause' && rules.window.paused
                ? (isDark ? 'bg-amber-500/[0.05]' : 'bg-amber-50/45')
                : (isDark ? 'bg-white/[0.02]' : 'bg-[#F6F6F8]/80')"
            >
              <!-- Single Live 393×852 Canvas Preview -->
              <PauseBottomSheetPreview
                :active="availabilityPreview.active"
                :title="availabilityPreview.title"
                :message="availabilityPreview.message"
                :badge="availabilityPreview.badge"
                :footer-text="availabilityPreview.footer"
                :preview-key="availabilityPreview.key"
                :dark="isDark"
              />

              <!-- Sub-state switcher ONLY when previewing Open & Close (Before Open vs After Close) -->
              <div
                v-if="availabilityTab === 'window'"
                class="inline-flex items-center gap-1 text-[10.5px]"
              >
                <button
                  type="button"
                  @click="windowPreviewPhase = 'before'"
                  class="px-2 py-0.5 rounded-full font-medium transition-colors cursor-pointer"
                  :class="windowPreviewPhase === 'before'
                    ? (isDark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/[0.12] text-[#0D72CB]')
                    : (isDark ? 'text-white/45 hover:text-white/75' : 'text-[#6e6e73] hover:text-[#111111]')"
                >
                  {{ t('beforeOpen') }}
                </button>
                <span class="opacity-30">·</span>
                <button
                  type="button"
                  @click="windowPreviewPhase = 'after'"
                  class="px-2 py-0.5 rounded-full font-medium transition-colors cursor-pointer"
                  :class="windowPreviewPhase === 'after'
                    ? (isDark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/[0.12] text-[#0D72CB]')
                    : (isDark ? 'text-white/45 hover:text-white/75' : 'text-[#6e6e73] hover:text-[#111111]')"
                >
                  {{ t('afterClose') }}
                </button>
              </div>

              <!-- Centered Function Pill Tabs -->
              <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
                <button
                  type="button"
                  @click="availabilityTab = 'window'"
                  class="studio-segmented-tab h-[30px] px-3.5 text-[12px] inline-flex items-center gap-1.5 cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', availabilityTab === 'window' ? 'is-active' : '']"
                >
                  <span>{{ t('tabWindow') }}</span>
                  <span
                    v-if="rules.window.enabled"
                    class="size-[5px] rounded-full bg-[#0D72CB]"
                  />
                </button>
                <button
                  type="button"
                  @click="availabilityTab = 'pause'"
                  class="studio-segmented-tab h-[30px] px-3.5 text-[12px] inline-flex items-center gap-1.5 cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', availabilityTab === 'pause' ? 'is-active' : '']"
                >
                  <span>{{ t('tabPause') }}</span>
                  <span
                    v-if="rules.window.paused"
                    class="size-[5px] rounded-full bg-amber-500 animate-pulse"
                  />
                </button>
              </div>
            </div>

            <!-- Active Tab Panel 1: Open & Close Schedule -->
            <div v-if="availabilityTab === 'window'" class="flex flex-col">
              <div class="px-4 py-3.5 flex items-center justify-between gap-4">
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[13px] font-medium leading-snug">{{ t('scheduleWindowTitle') }}</span>
                    <div class="relative inline-flex items-center" @click.stop>
                      <button type="button" @click="toggleInfo('rule_window')" :class="infoBtnClass">
                        <Info class="w-3.5 h-3.5" />
                      </button>
                      <div v-if="activeInfoKey === 'rule_window'" :class="infoPopoverClass">
                        {{ t('scheduleWindowInfo') }}
                      </div>
                    </div>
                  </div>
                  <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                    {{ rules.window.enabled ? t('scheduleWindowOn') : t('scheduleWindowOff') }}
                  </div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                  <input type="checkbox" v-model="rules.window.enabled" class="sr-only peer" />
                  <div :class="toggleTrackClass" />
                </label>
              </div>

              <div
                :class="[
                  nestedWellClass,
                  rules.window.enabled
                    ? 'opacity-100 pointer-events-auto transition-opacity duration-200'
                    : 'opacity-45 pointer-events-none select-none transition-opacity duration-200'
                ]"
                :aria-disabled="!rules.window.enabled"
              >
                <!-- Single-Line Paired Liquid Glass Calendar Range -->
                <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-2.5">
                  <div class="flex flex-col gap-1">
                    <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('opensAt') }}</span>
                    <LiquidDateTimePicker
                      v-model="rules.window.openAt"
                      :placeholder="t('selectOpeningDate')"
                      :dark="isDark"
                      align="left"
                    />
                  </div>
                  <div class="hidden sm:flex h-[34px] items-center justify-center opacity-35">
                    <ArrowRight class="w-3.5 h-3.5" />
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('closesAt') }}</span>
                    <LiquidDateTimePicker
                      v-model="rules.window.closeAt"
                      :placeholder="t('selectClosingDate')"
                      :dark="isDark"
                      align="right"
                    />
                  </div>
                </div>

                <!-- Paired Before Open & After Close Modal Copy -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <!-- Before Open Mode -->
                  <div
                    class="p-3 rounded-[12px] border-[0.5px] flex flex-col gap-2 transition-colors"
                    :class="windowPreviewPhase === 'before' && rules.window.enabled
                      ? (isDark ? 'bg-white/[0.055] border-white/[0.14]' : 'bg-white border-[#0D72CB]/30 shadow-[0_2px_10px_-6px_rgba(13,114,203,0.22)]')
                      : subPillCardClass"
                    @click="rules.window.enabled && (windowPreviewPhase = 'before')"
                  >
                    <div class="flex items-center justify-between">
                      <span class="text-[11px] font-medium" :class="windowPreviewPhase === 'before' && rules.window.enabled ? (isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]') : mutedTextClass">
                        {{ t('beforeOpen') }}
                      </span>
                      <span v-if="windowPreviewPhase === 'before' && rules.window.enabled" class="text-[10px] font-medium" :class="isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]'">{{ t('previewing') }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-[10.5px]" :class="mutedTextClass">{{ t('headline') }}</span>
                      <input
                        v-model="rules.window.beforeOpenTitle"
                        type="text"
                        :disabled="!rules.window.enabled"
                        @focus="windowPreviewPhase = 'before'"
                        placeholder="Opening Soon"
                        :class="compactInputClass"
                      />
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-[10.5px]" :class="mutedTextClass">{{ t('subtext') }}</span>
                      <input
                        v-model="rules.window.beforeOpenMessage"
                        type="text"
                        :disabled="!rules.window.enabled"
                        @focus="windowPreviewPhase = 'before'"
                        placeholder="Registration has not opened yet. Check back soon."
                        :class="compactInputClass"
                      />
                    </div>
                  </div>

                  <!-- After Close Mode -->
                  <div
                    class="p-3 rounded-[12px] border-[0.5px] flex flex-col gap-2 transition-colors"
                    :class="windowPreviewPhase === 'after' && rules.window.enabled
                      ? (isDark ? 'bg-white/[0.055] border-white/[0.14]' : 'bg-white border-[#0D72CB]/30 shadow-[0_2px_10px_-6px_rgba(13,114,203,0.22)]')
                      : subPillCardClass"
                    @click="rules.window.enabled && (windowPreviewPhase = 'after')"
                  >
                    <div class="flex items-center justify-between">
                      <span class="text-[11px] font-medium" :class="windowPreviewPhase === 'after' && rules.window.enabled ? (isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]') : mutedTextClass">
                        {{ t('afterClose') }}
                      </span>
                      <span v-if="windowPreviewPhase === 'after' && rules.window.enabled" class="text-[10px] font-medium" :class="isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]'">{{ t('previewing') }}</span>
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-[10.5px]" :class="mutedTextClass">{{ t('headline') }}</span>
                      <input
                        v-model="rules.window.afterCloseTitle"
                        type="text"
                        :disabled="!rules.window.enabled"
                        @focus="windowPreviewPhase = 'after'"
                        placeholder="Registration Closed"
                        :class="compactInputClass"
                      />
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-[10.5px]" :class="mutedTextClass">{{ t('subtext') }}</span>
                      <input
                        v-model="rules.window.afterCloseMessage"
                        type="text"
                        :disabled="!rules.window.enabled"
                        @focus="windowPreviewPhase = 'after'"
                        placeholder="Registration for this campaign is now closed."
                        :class="compactInputClass"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Active Tab Panel 2: Pause Sign-Ups -->
            <div v-else class="flex flex-col">
              <div
                class="px-4 py-3.5 flex items-center justify-between gap-4 transition-colors duration-200"
                :class="rules.window.paused ? (isDark ? 'bg-amber-500/[0.06]' : 'bg-amber-50/55') : ''"
              >
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[13px] font-medium leading-snug">{{ t('pauseTitle') }}</span>
                    <div class="relative inline-flex items-center" @click.stop>
                      <button type="button" @click="toggleInfo('rule_pause')" :class="infoBtnClass">
                        <Info class="w-3.5 h-3.5" />
                      </button>
                      <div v-if="activeInfoKey === 'rule_pause'" :class="infoPopoverClass">
                        {{ t('pauseInfo') }}
                      </div>
                    </div>
                    <span
                      v-if="rules.window.paused"
                      class="inline-flex items-center gap-1 px-2 py-[1px] rounded-full text-[10px] font-medium"
                      :class="isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-800'"
                    >
                      <span class="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                      <span>{{ t('pauseBadge') }}</span>
                    </span>
                  </div>
                  <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                    {{ t('pauseSub') }}
                  </div>
                </div>

                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                  <input type="checkbox" v-model="rules.window.paused" class="sr-only peer" />
                  <div :class="toggleTrackClass" />
                </label>
              </div>

              <div
                :class="[
                  nestedWellClass,
                  rules.window.paused
                    ? 'opacity-100 pointer-events-auto transition-opacity duration-200'
                    : 'opacity-45 pointer-events-none select-none transition-opacity duration-200'
                ]"
                :aria-disabled="!rules.window.paused"
              >
                <div class="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-2.5 items-start">
                  <div class="flex flex-col gap-1">
                    <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('headline') }}</span>
                    <input
                      v-model="rules.window.pausedTitle"
                      type="text"
                      :disabled="!rules.window.paused"
                      placeholder="Registration Paused"
                      :class="compactInputClass"
                    />
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('pauseMessageLabel') }}</span>
                    <input
                      v-model="rules.window.pausedMessage"
                      type="text"
                      :disabled="!rules.window.paused"
                      placeholder="Registration is temporarily paused. Existing passes remain active."
                      :class="compactInputClass"
                    />
                  </div>
                </div>
                <p class="text-[11px] leading-snug" :class="mutedTextClass">
                  {{ t('pauseFootnote') }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Section 1B: Guest Access (Invite-Only) -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secAccess') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_access')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_access'" :class="infoPopoverClass">
                  {{ t('secAccessInfo') }}
                </div>
              </div>
            </div>
          </div>

          <div :class="rules.accessGate.enabled ? heroCardClass(true) : groupedCardClass">
            <div
              class="px-4 py-3.5 flex items-center justify-between gap-4 rounded-t-[16px] transition-colors duration-200"
              :class="rules.accessGate.enabled ? heroHeaderTintClass : ''"
            >
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-[13px] font-medium leading-snug">{{ t('inviteOnlyTitle') }}</span>
                  <span
                    v-if="rules.accessGate.enabled"
                    :class="heroActivePillClass"
                  >
                    {{ allowlistStats.total > 0 ? t('vipsLoaded', { n: allowlistStats.total }) : t('active') }}
                  </span>
                </div>
                <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ rules.accessGate.enabled ? t('inviteOnlyOn') : t('inviteOnlyOff') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  :checked="rules.accessGate.enabled"
                  @change="toggleInvitedOnly(($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <div :class="toggleTrackClass" />
              </label>
            </div>

            <div
              :class="[
                rules.accessGate.enabled
                  ? 'opacity-100 pointer-events-auto transition-opacity duration-200'
                  : 'opacity-45 pointer-events-none select-none transition-opacity duration-200'
              ]"
              :aria-disabled="!rules.accessGate.enabled"
            >
              <div
                class="px-4 py-4 flex flex-col items-center transition-colors duration-200"
                :class="rules.accessGate.enabled
                  ? 'bg-transparent'
                  : (isDark ? 'bg-white/[0.02]' : 'bg-[#F6F6F8]/80')"
              >
                <GuestAccessPreview
                  :active="rules.accessGate.enabled"
                  :allowlist-total="allowlistStats.total"
                  :decline-title="rules.accessGate.allowlistNotFoundTitle"
                  :decline-message="rules.accessGate.allowlistNotFoundMessage"
                  :dark="isDark"
                />
              </div>

              <div
                class="px-4 py-3.5 border-t-[0.5px] flex flex-col gap-3 rounded-b-[16px]"
                :class="rules.accessGate.enabled
                  ? (isDark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-white/45 border-[#0D72CB]/[0.10]')
                  : (isDark ? 'bg-white/[0.025] border-white/[0.07]' : 'bg-[#F8F8FA]/80 border-black/[0.05]')"
              >
                <div
                  class="px-3.5 py-2.5 rounded-[12px] border-[0.5px] flex flex-wrap items-center justify-between gap-2.5"
                  :class="subPillCardClass"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span
                      class="size-7 rounded-[8px] flex items-center justify-center shrink-0"
                      :class="isDark ? 'bg-[#0D72CB]/20 text-[#76B8F1]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                    >
                      <FileSpreadsheet class="w-3.5 h-3.5" />
                    </span>
                    <div class="min-w-0">
                      <span class="text-[12px] font-medium block truncate">
                        {{ allowlistStats.total > 0 ? t('vipsLoaded', { n: allowlistStats.total }) : t('noListTitle') }}
                      </span>
                      <span class="text-[11px] block truncate" :class="mutedTextClass">
                        {{ allowlistStats.total > 0 ? t('claimedCount', { n: allowlistStats.claimed }) : t('noListSub') }}
                      </span>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      :disabled="!rules.accessGate.enabled"
                      @click="emit('open-allowlist-import')"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      <Upload class="w-3 h-3 text-[#0D72CB]" />
                      <span>{{ allowlistStats.total > 0 ? t('replaceList') : t('uploadList') }}</span>
                    </button>
                    <button
                      type="button"
                      :disabled="!rules.accessGate.enabled"
                      @click="emit('open-invited-list')"
                      class="text-[11.5px] font-medium px-2 py-1 cursor-pointer transition-colors"
                      :class="isDark ? 'text-[#76B8F1] hover:text-white' : 'text-[#0D72CB] hover:text-[#111111]'"
                    >
                      {{ t('viewList') }} →
                    </button>
                  </div>
                </div>

                <!-- Decline Modal Copy -->
                <div class="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-2.5">
                  <div class="flex flex-col gap-1">
                    <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('declineHeadline') }}</span>
                    <input
                      v-model="rules.accessGate.allowlistNotFoundTitle"
                      type="text"
                      :disabled="!rules.accessGate.enabled"
                      placeholder="Not on Invited List"
                      :class="compactInputClass"
                    />
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('declineSubtext') }}</span>
                    <input
                      v-model="rules.accessGate.allowlistNotFoundMessage"
                      type="text"
                      :disabled="!rules.accessGate.enabled"
                      placeholder="Sorry, your details were not found on our invited guest list."
                      :class="compactInputClass"
                    />
                  </div>
                </div>

                <!-- Smart Sync Status Badges -->
                <div v-if="rules.accessGate.enabled" class="flex flex-wrap items-center gap-2 text-[11px]">
                  <span
                    v-if="allowlistStats.total === 0"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px]"
                    :class="isDark ? 'bg-amber-500/15 text-amber-300' : 'bg-amber-50 text-amber-800'"
                  >
                    <AlertTriangle class="w-3 h-3 shrink-0" />
                    <span>{{ t('warnEmptyList') }}</span>
                  </span>
                  <span
                    v-if="hasVerificationWidget"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px]"
                    :class="isDark ? 'bg-[#0D72CB]/[0.18] text-[#7CC0F7]' : 'bg-[#0D72CB]/[0.08] text-[#0D72CB]'"
                  >
                    <Check class="w-3 h-3 shrink-0" />
                    <span>{{ t('vipGateActive') }}</span>
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px]"
                    :class="isDark ? 'bg-white/[0.06] text-white/60' : 'bg-black/[0.04] text-[#525252]'"
                  >
                    <Info class="w-3 h-3 shrink-0 opacity-70" />
                    <span>{{ t('vipGateAuto') }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Section 1C: Duplicate Protection -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secProtection') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_protection')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_protection'" :class="infoPopoverClass">
                  {{ t('secProtectionInfo') }}
                </div>
              </div>
            </div>
          </div>

          <div :class="groupedCardClass">
            <div class="px-4 py-3.5 flex items-center justify-between gap-4">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5">
                  <span class="text-[13px] font-medium leading-snug">{{ t('oneEntryTitle') }}</span>
                  <div class="relative inline-flex items-center" @click.stop>
                    <button type="button" @click="toggleInfo('rule_dup')" :class="infoBtnClass">
                      <Info class="w-3.5 h-3.5" />
                    </button>
                    <div v-if="activeInfoKey === 'rule_dup'" :class="infoPopoverClass">
                      {{ t('oneEntryInfo') }}
                    </div>
                  </div>
                </div>
                <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ t('oneEntrySub') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  :checked="rules.duplicateGuard.enabled"
                  @change="toggleDuplicateGuard(($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <div :class="toggleTrackClass" />
              </label>
            </div>

            <div
              class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-opacity duration-200"
              :class="rules.duplicateGuard.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.duplicateGuard.enabled"
            >
              <div class="min-w-0">
                <div class="text-[12.5px] font-medium leading-snug">{{ t('ifAlreadyRegistered') }}</div>
                <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ rules.duplicateGuard.onDuplicate === 'block' ? t('ifDupBlock') : t('ifDupReturn') }}
                </div>
              </div>
              <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                <button
                  type="button"
                  :disabled="!rules.duplicateGuard.enabled"
                  @click="rules.duplicateGuard.onDuplicate = 'return_existing'"
                  class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', rules.duplicateGuard.onDuplicate === 'return_existing' ? 'is-active' : '']"
                >
                  {{ t('btnShowPass') }}
                </button>
                <button
                  type="button"
                  :disabled="!rules.duplicateGuard.enabled"
                  @click="rules.duplicateGuard.onDuplicate = 'block'"
                  class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', rules.duplicateGuard.onDuplicate === 'block' ? 'is-active' : '']"
                >
                  {{ t('btnBlockEntry') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ============================================================ -->
      <!-- GROUP 2: QUOTA & APPROVAL                                    -->
      <!-- ============================================================ -->
      <template v-else-if="activeGroup === 'approval'">
        <!-- Section 2A: Spot Limit & Waitlist -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secQuota') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_quota')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_quota'" :class="infoPopoverClass">
                  {{ t('secQuotaInfo') }}
                </div>
              </div>
            </div>
          </div>

          <div :class="rules.capacity.enabled ? heroCardClass(true) : groupedCardClass">
            <div class="px-4 py-3.5 flex items-center justify-between gap-4 rounded-t-[16px]">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-[13px] font-medium leading-snug">{{ t('capTitle') }}</span>
                  <span v-if="rules.capacity.enabled" :class="heroActivePillClass">
                    {{ capacityHeroBadge }}
                  </span>
                </div>
                <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ rules.capacity.enabled ? t('capOn') : t('capOff') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  :checked="rules.capacity.enabled"
                  @change="toggleCapacity(($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                />
                <div :class="toggleTrackClass" />
              </label>
            </div>

            <div
              class="px-4 py-3.5 flex flex-col gap-3.5 rounded-b-[16px] transition-opacity duration-200"
              :class="[
                rules.capacity.enabled
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-45 pointer-events-none select-none',
                rules.capacity.enabled
                  ? (isDark ? 'bg-white/[0.015]' : 'bg-white/45')
                  : (isDark ? 'bg-white/[0.015]' : 'bg-[#F8F8FA]/80')
              ]"
              :aria-disabled="!rules.capacity.enabled"
            >
              <div class="flex flex-wrap items-center justify-between gap-2.5">
                <div class="min-w-0">
                  <div class="text-[12.5px] font-medium leading-snug">{{ t('limitScope') }}</div>
                  <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                    {{ rules.capacity.limitMode === 'per_option'
                      ? t('scopePerOptionHint')
                      : rules.capacity.limitMode === 'per_day'
                        ? t('scopePerDayHint')
                        : t('scopeOverallHint') }}
                  </div>
                </div>
                <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                  <button
                    v-for="m in [
                      { id: 'overall', label: t('scopeOverall') },
                      { id: 'per_day', label: t('scopePerDay') },
                      { id: 'per_option', label: t('scopePerOption') }
                    ]"
                    :key="m.id"
                    type="button"
                    :disabled="!rules.capacity.enabled"
                    @click="rules.capacity.limitMode = m.id as any"
                    class="studio-segmented-tab h-[28px] px-3 text-[11.5px] cursor-pointer"
                    :class="[isDark ? 'is-dark' : '', rules.capacity.limitMode === m.id ? 'is-active' : '']"
                  >
                    {{ m.label }}
                  </button>
                </div>
              </div>

              <div
                v-if="rules.capacity.limitMode === 'per_option'"
                class="px-3.5 py-3 rounded-[12px] border-[0.5px] flex flex-col gap-2 transition-all duration-200"
                :class="subPillCardClass"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[12px] font-medium">{{ t('widgetQuotasTitle') }}</span>
                  <span
                    class="inline-flex items-center gap-1 text-[10.5px] font-medium"
                    :class="isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]'"
                  >
                    <span class="size-1.5 rounded-full bg-[#0D72CB]" />
                    <span>{{ t('syncedWithStudio') }}</span>
                  </span>
                </div>
                <div v-if="formOptionQuotas.length" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="q in formOptionQuotas"
                    :key="q.label"
                    class="px-2.5 py-1 rounded-[8px] text-[11px] font-medium border-[0.5px] inline-flex items-center gap-1.5"
                    :class="isDark ? 'bg-white/[0.05] border-white/[0.09] text-white/90' : 'bg-[#F7F7F8] border-black/[0.07] text-[#111111]'"
                  >
                    <span>{{ q.label }}</span>
                    <span class="tabular-nums font-medium" :class="isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]'">{{ q.capacity }}</span>
                  </span>
                </div>
                <p v-else class="text-[11px] leading-snug" :class="mutedTextClass">
                  {{ t('noOptionLimits') }}
                </p>
              </div>

              <div
                v-else
                class="px-3.5 py-3 rounded-[12px] border-[0.5px] flex flex-col gap-2.5 transition-all duration-200"
                :class="subPillCardClass"
              >
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div class="min-w-0">
                    <div class="text-[12.5px] font-medium leading-snug">
                      {{ rules.capacity.limitMode === 'per_day' ? t('maxPerDay') : t('maxTotalSpots') }}
                    </div>
                    <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                      {{ rules.capacity.countUnit === 'pax' ? t('countPaxHint') : t('countEntriesHint') }}
                    </div>
                  </div>

                  <div class="flex items-center gap-2 shrink-0">
                    <div
                      class="inline-flex items-center h-[32px] rounded-[10px] p-0.5 border-[0.5px]"
                      :class="isDark ? 'bg-white/[0.06] border-transparent' : 'bg-[#F4F4F6] border-black/[0.07]'"
                    >
                      <button
                        type="button"
                        :disabled="!rules.capacity.enabled"
                        @click="stepCapacity(-10)"
                        class="size-[26px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                        :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                      >
                        <Minus class="w-3 h-3" />
                      </button>
                      <input
                        v-model.number="rules.capacity.maxRegistrations"
                        type="number"
                        min="1"
                        max="100000"
                        :disabled="!rules.capacity.enabled"
                        class="no-spinner w-[56px] bg-transparent border-none text-center text-[12.5px] font-medium tabular-nums outline-none"
                        :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                      />
                      <button
                        type="button"
                        :disabled="!rules.capacity.enabled"
                        @click="stepCapacity(10)"
                        class="size-[26px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                        :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                      >
                        <Plus class="w-3 h-3" />
                      </button>
                    </div>

                    <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
                      <button
                        type="button"
                        :disabled="!rules.capacity.enabled"
                        @click="rules.capacity.countUnit = 'entries'"
                        class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', rules.capacity.countUnit === 'entries' ? 'is-active' : '']"
                      >
                        {{ t('entries') }}
                      </button>
                      <button
                        type="button"
                        :disabled="!rules.capacity.enabled"
                        @click="rules.capacity.countUnit = 'pax'"
                        class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', rules.capacity.countUnit === 'pax' ? 'is-active' : '']"
                      >
                        {{ t('pax') }}
                      </button>
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span class="text-[10.5px] mr-0.5" :class="mutedTextClass">{{ t('quickCap') }}</span>
                  <button
                    v-for="preset in CAPACITY_PRESETS"
                    :key="preset"
                    type="button"
                    :disabled="!rules.capacity.enabled"
                    @click="setCapacityPreset(preset)"
                    class="h-[22px] px-2.5 rounded-full text-[11px] font-medium tabular-nums transition-all cursor-pointer apple-press"
                    :class="Number(rules.capacity.maxRegistrations) === preset
                      ? 'bg-[#0D72CB] text-white'
                      : (isDark ? 'bg-white/[0.06] text-white/65 hover:bg-white/[0.11] hover:text-white' : 'bg-black/[0.045] text-[#525252] hover:bg-black/[0.08] hover:text-[#111111]')"
                  >
                    {{ preset }}
                  </button>
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('whenFullLabel') }}</span>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    :disabled="!rules.capacity.enabled"
                    @click="rules.capacity.whenFull = 'stop'"
                    class="p-3 rounded-[12px] border-[0.5px] text-left flex items-start gap-2.5 transition-all cursor-pointer apple-press"
                    :class="rules.capacity.whenFull === 'stop'
                      ? (isDark ? 'bg-white/[0.06] border-white/[0.16]' : 'bg-white border-[#0D72CB]/35 shadow-[0_2px_10px_-6px_rgba(13,114,203,0.22)]')
                      : (isDark ? 'bg-white/[0.025] border-white/[0.06] hover:bg-white/[0.045]' : 'bg-white/65 border-black/[0.07] hover:bg-white')"
                  >
                    <span
                      class="size-7 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                      :class="rules.capacity.whenFull === 'stop'
                        ? 'bg-[#0D72CB] text-white'
                        : (isDark ? 'bg-white/[0.07] text-white/55' : 'bg-black/[0.05] text-[#525252]')"
                    >
                      <Ban class="w-3.5 h-3.5" />
                    </span>
                    <div class="min-w-0">
                      <div class="text-[12px] font-medium leading-snug">{{ t('hardStopTitle') }}</div>
                      <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                        {{ t('hardStopSub') }}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    :disabled="!rules.capacity.enabled"
                    @click="rules.capacity.whenFull = 'waitlist'"
                    class="p-3 rounded-[12px] border-[0.5px] text-left flex items-start gap-2.5 transition-all cursor-pointer apple-press"
                    :class="rules.capacity.whenFull === 'waitlist'
                      ? (isDark ? 'bg-white/[0.06] border-white/[0.16]' : 'bg-white border-[#0D72CB]/35 shadow-[0_2px_10px_-6px_rgba(13,114,203,0.22)]')
                      : (isDark ? 'bg-white/[0.025] border-white/[0.06] hover:bg-white/[0.045]' : 'bg-white/65 border-black/[0.07] hover:bg-white')"
                  >
                    <span
                      class="size-7 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                      :class="rules.capacity.whenFull === 'waitlist'
                        ? 'bg-[#0D72CB] text-white'
                        : (isDark ? 'bg-white/[0.07] text-white/55' : 'bg-black/[0.05] text-[#525252]')"
                    >
                      <Clock class="w-3.5 h-3.5" />
                    </span>
                    <div class="min-w-0">
                      <div class="text-[12px] font-medium leading-snug">{{ t('waitlistTitle') }}</div>
                      <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                        {{ t('waitlistSub') }}
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <RuleExpand>
                <div
                  v-if="rules.capacity.whenFull === 'waitlist'"
                  class="px-3.5 py-2.5 rounded-[12px] border-[0.5px] flex flex-wrap items-center justify-between gap-3"
                  :class="subPillCardClass"
                >
                  <div class="min-w-0">
                    <div class="text-[12px] font-medium leading-snug">{{ t('whenSpotOpens') }}</div>
                    <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                      {{ rules.capacity.waitlistPromotion === 'auto' ? t('promoteAutoHint') : t('promoteManualHint') }}
                    </div>
                  </div>
                  <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                    <button
                      type="button"
                      :disabled="!rules.capacity.enabled"
                      @click="rules.capacity.waitlistPromotion = 'manual'"
                      class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                      :class="[isDark ? 'is-dark' : '', rules.capacity.waitlistPromotion === 'manual' ? 'is-active' : '']"
                    >
                      {{ t('manual') }}
                    </button>
                    <button
                      type="button"
                      :disabled="!rules.capacity.enabled"
                      @click="rules.capacity.waitlistPromotion = 'auto'"
                      class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                      :class="[isDark ? 'is-dark' : '', rules.capacity.waitlistPromotion === 'auto' ? 'is-active' : '']"
                    >
                      {{ t('autoPromote') }}
                    </button>
                  </div>
                </div>
              </RuleExpand>
            </div>
          </div>
        </div>

        <!-- Section 2B: Guest Approval -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secApproval') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_approval')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_approval'" :class="infoPopoverClass">
                  {{ t('secApprovalInfo') }}
                </div>
              </div>
            </div>
          </div>

          <div :class="rules.approval.enabled ? heroCardClass(true) : groupedCardClass">
            <div class="px-4 py-3.5 flex items-center justify-between gap-4">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-[13px] font-medium leading-snug">{{ t('requireApprovalTitle') }}</span>
                  <span v-if="rules.approval.enabled" :class="heroActivePillClass">
                    {{ t('approvalBadge') }}
                  </span>
                </div>
                <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ rules.approval.enabled ? t('approvalOn') : t('approvalOff') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input type="checkbox" v-model="rules.approval.enabled" class="sr-only peer" />
                <div :class="toggleTrackClass" />
              </label>
            </div>

            <div
              class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-opacity duration-200"
              :class="rules.approval.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.approval.enabled"
            >
              <div class="min-w-0">
                <div class="text-[12.5px] font-medium leading-snug">{{ t('onApproval') }}</div>
                <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ rules.approval.dispatchMode === 'auto' ? t('onApprovalAutoHint') : t('onApprovalConfirmHint') }}
                </div>
              </div>
              <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                <button
                  type="button"
                  :disabled="!rules.approval.enabled"
                  @click="rules.approval.dispatchMode = 'confirm'"
                  class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', rules.approval.dispatchMode === 'confirm' ? 'is-active' : '']"
                >
                  {{ t('askFirst') }}
                </button>
                <button
                  type="button"
                  :disabled="!rules.approval.enabled"
                  @click="rules.approval.dispatchMode = 'auto'"
                  class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', rules.approval.dispatchMode === 'auto' ? 'is-active' : '']"
                >
                  {{ t('autoSendQr') }}
                </button>
              </div>
            </div>

            <div
              class="px-4 py-3 flex items-center justify-between gap-4 transition-opacity duration-200"
              :class="rules.approval.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.approval.enabled"
            >
              <div class="min-w-0 flex-1">
                <div class="text-[12.5px] font-medium leading-snug">{{ t('sendDeclinedTitle') }}</div>
                <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ t('sendDeclinedSub') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  :disabled="!rules.approval.enabled"
                  v-model="rules.approval.sendDeclinedEmail"
                  class="sr-only peer"
                />
                <div :class="toggleTrackClass" />
              </label>
            </div>
          </div>
        </div>
      </template>

      <!-- ============================================================ -->
      <!-- GROUP 3: DOOR & QUEUE                                        -->
      <!-- ============================================================ -->
      <template v-else-if="activeGroup === 'door'">
        <div
          v-if="isDoorOptionalForGoal"
          class="px-3.5 py-2.5 rounded-[12px] border-[0.5px] flex items-center gap-2 text-[11.5px]"
          :class="isDark ? 'bg-white/[0.04] border-white/[0.08] text-white/65' : 'bg-white/80 border-black/[0.07] text-[#525252]'"
        >
          <Info class="w-3.5 h-3.5 shrink-0 text-[#0D72CB]" />
          <span>{{ t('doorOptionalNote', { goal: campaignGoal === 'announcement' ? pick('Announcement', 'Pengumuman') : pick('Form / Survey', 'Formulir / Survei') }) }}</span>
        </div>

        <!-- Section 3A: Door Check-In -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secDoor') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_validation')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_validation'" :class="infoPopoverClass">
                  {{ t('secDoorInfo') }}
                </div>
              </div>
            </div>
          </div>

          <div :class="groupedCardClass">
            <div class="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div class="min-w-0 flex-1">
                <div class="text-[13px] font-medium leading-snug">{{ t('passUsageTitle') }}</div>
                <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ scanModeHint }}
                </div>
              </div>
              <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                <button
                  v-for="m in [
                    { id: 'single', label: t('scanSingle') },
                    { id: 'reentry', label: t('scanReentry') },
                    { id: 'daily', label: t('scanDaily') }
                  ]"
                  :key="m.id"
                  type="button"
                  @click="rules.door.scanMode = m.id as any"
                  class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', rules.door.scanMode === m.id ? 'is-active' : '']"
                >
                  {{ m.label }}
                </button>
              </div>
            </div>

            <div
              class="px-4 py-2.5 flex items-center gap-2 text-[11px]"
              :class="mutedTextClass"
            >
              <Check class="w-3 h-3 shrink-0 text-[#0D72CB]" />
              <span>{{ t('autoDoorNote') }}</span>
            </div>
          </div>
        </div>

        <!-- Section 3B: Virtual Queue -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secQueue') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_queue')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_queue'" :class="infoPopoverClass">
                  {{ t('secQueueInfo') }}
                </div>
              </div>
            </div>
          </div>

          <div :class="rules.queue.enabled ? heroCardClass(true) : groupedCardClass">
            <div class="px-4 py-3.5 flex items-center justify-between gap-4">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-[13px] font-medium leading-snug">{{ t('enableQueueTitle') }}</span>
                  <span v-if="rules.queue.enabled" :class="heroActivePillClass">
                    {{ rules.queue.numberingMode === 'daily_reset' ? t('numberingDaily') : t('numberingContinuous') }} · {{ pick('Alert {n} ahead', 'Info {n} sebelum', { n: rules.queue.notifyThreshold }) }}
                  </span>
                </div>
                <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ rules.queue.enabled ? t('queueOn') : t('queueOff') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input type="checkbox" v-model="rules.queue.enabled" class="sr-only peer" />
                <div :class="toggleTrackClass" />
              </label>
            </div>

            <div
              class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-opacity duration-200"
              :class="rules.queue.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.queue.enabled"
            >
              <div class="min-w-0">
                <div class="text-[12.5px] font-medium leading-snug">{{ t('queueNumbering') }}</div>
                <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ rules.queue.numberingMode === 'daily_reset' ? t('numberingDailyHint') : t('numberingContinuousHint') }}
                </div>
              </div>
              <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                <button
                  type="button"
                  :disabled="!rules.queue.enabled"
                  @click="rules.queue.numberingMode = 'continuous'"
                  class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', rules.queue.numberingMode === 'continuous' ? 'is-active' : '']"
                >
                  {{ t('numberingContinuous') }}
                </button>
                <button
                  type="button"
                  :disabled="!rules.queue.enabled"
                  @click="rules.queue.numberingMode = 'daily_reset'"
                  class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', rules.queue.numberingMode === 'daily_reset' ? 'is-active' : '']"
                >
                  {{ t('numberingDaily') }}
                </button>
              </div>
            </div>

            <div
              class="flex flex-col transition-opacity duration-200"
              :class="rules.queue.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.queue.enabled"
            >
              <div class="px-4 py-3 flex items-center justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[12.5px] font-medium leading-snug">{{ t('roomCapTitle') }}</span>
                    <span v-if="rules.queue.enabled && rules.door.venueCapEnabled" :class="heroActivePillClass">
                      {{ rules.door.maxInside }} {{ rules.door.countBy === 'passes' ? t('passes') : t('pax') }}
                    </span>
                  </div>
                  <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                    {{ t('roomCapSub') }}
                  </div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    :disabled="!rules.queue.enabled"
                    v-model="rules.door.venueCapEnabled"
                    class="sr-only peer"
                  />
                  <div :class="toggleTrackClass" />
                </label>
              </div>

              <RuleExpand>
                <div
                  v-if="rules.door.venueCapEnabled"
                  class="px-4 pb-3 pt-1 flex flex-wrap items-center justify-between gap-3"
                >
                  <span class="text-[11px]" :class="mutedTextClass">
                    {{ t('roomCapResumeHint') }}
                  </span>
                  <div class="flex items-center gap-2 shrink-0">
                    <div
                      class="inline-flex items-center h-[32px] rounded-[10px] p-0.5 border-[0.5px]"
                      :class="isDark ? 'bg-white/[0.06] border-transparent' : 'bg-[#F4F4F6] border-black/[0.07]'"
                    >
                      <button
                        type="button"
                        :disabled="!rules.queue.enabled"
                        @click="stepRoomCap(-10)"
                        class="size-[26px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                        :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                      >
                        <Minus class="w-3 h-3" />
                      </button>
                      <input
                        v-model.number="rules.door.maxInside"
                        type="number"
                        min="1"
                        max="10000"
                        :disabled="!rules.queue.enabled"
                        class="no-spinner w-[54px] bg-transparent border-none text-center text-[12.5px] font-medium tabular-nums outline-none"
                        :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                      />
                      <button
                        type="button"
                        :disabled="!rules.queue.enabled"
                        @click="stepRoomCap(10)"
                        class="size-[26px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                        :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                      >
                        <Plus class="w-3 h-3" />
                      </button>
                    </div>

                    <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
                      <button
                        type="button"
                        :disabled="!rules.queue.enabled"
                        @click="rules.door.countBy = 'pax'"
                        class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', rules.door.countBy === 'pax' ? 'is-active' : '']"
                      >
                        {{ t('pax') }}
                      </button>
                      <button
                        type="button"
                        :disabled="!rules.queue.enabled"
                        @click="rules.door.countBy = 'passes'"
                        class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', rules.door.countBy === 'passes' ? 'is-active' : '']"
                      >
                        {{ t('passes') }}
                      </button>
                    </div>
                  </div>
                </div>
              </RuleExpand>
            </div>

            <div
              class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-opacity duration-200"
              :class="rules.queue.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.queue.enabled"
            >
              <div class="min-w-0">
                <div class="text-[12.5px] font-medium leading-snug inline-flex items-center gap-1.5">
                  <span>{{ t('standbyAlertTitle') }}</span>
                  <InfoHint
                    :text="pick('Example: if set to 5, guest #15 gets alerted when #10 is called.', 'Contoh: jika diisi 5, tamu #15 akan mendapat info saat #10 dipanggil.')"
                  />
                </div>
                <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ t('standbyAlertSub') }}
                </div>
              </div>
              <div
                class="inline-flex items-center h-[32px] rounded-[10px] p-0.5 border-[0.5px] shrink-0"
                :class="isDark ? 'bg-white/[0.06] border-transparent' : 'bg-[#F4F4F6] border-black/[0.07]'"
              >
                <button
                  type="button"
                  :disabled="!rules.queue.enabled"
                  @click="stepQueueField('notifyThreshold', -1, 1, 100)"
                  class="size-[26px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                  :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                >
                  <Minus class="w-3 h-3" />
                </button>
                <input
                  v-model.number="rules.queue.notifyThreshold"
                  type="number"
                  min="1"
                  max="100"
                  :disabled="!rules.queue.enabled"
                  class="no-spinner w-[46px] bg-transparent border-none text-center text-[12.5px] font-medium tabular-nums outline-none"
                  :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                />
                <button
                  type="button"
                  :disabled="!rules.queue.enabled"
                  @click="stepQueueField('notifyThreshold', 1, 1, 100)"
                  class="size-[26px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                  :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                >
                  <Plus class="w-3 h-3" />
                </button>
              </div>
            </div>

            <div
              class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-opacity duration-200"
              :class="rules.queue.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.queue.enabled"
            >
              <div class="min-w-0">
                <div class="text-[12.5px] font-medium leading-snug inline-flex items-center gap-1.5">
                  <span>{{ t('skipLimitTitle') }}</span>
                  <InfoHint
                    :text="pick('Example: if set to 3, guest #10 expires once #13 is called.', 'Contoh: jika diisi 3, giliran tamu #10 hangus begitu #13 dipanggil.')"
                  />
                </div>
                <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ t('skipLimitSub') }}
                </div>
              </div>
              <div
                class="inline-flex items-center h-[32px] rounded-[10px] p-0.5 border-[0.5px] shrink-0"
                :class="isDark ? 'bg-white/[0.06] border-transparent' : 'bg-[#F4F4F6] border-black/[0.07]'"
              >
                <button
                  type="button"
                  :disabled="!rules.queue.enabled"
                  @click="stepQueueField('skippedTolerance', -1, 1, 50)"
                  class="size-[26px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                  :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                >
                  <Minus class="w-3 h-3" />
                </button>
                <input
                  v-model.number="rules.queue.skippedTolerance"
                  type="number"
                  min="1"
                  max="50"
                  :disabled="!rules.queue.enabled"
                  class="no-spinner w-[46px] bg-transparent border-none text-center text-[12.5px] font-medium tabular-nums outline-none"
                  :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                />
                <button
                  type="button"
                  :disabled="!rules.queue.enabled"
                  @click="stepQueueField('skippedTolerance', 1, 1, 50)"
                  class="size-[26px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                  :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                >
                  <Plus class="w-3 h-3" />
                </button>
              </div>
            </div>

            <div
              class="px-4 py-3 flex items-center justify-between gap-4 transition-opacity duration-200"
              :class="rules.queue.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.queue.enabled"
            >
              <div class="min-w-0 flex-1">
                <div class="text-[12.5px] font-medium leading-snug">{{ t('autoAdvanceTitle') }}</div>
                <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ t('autoAdvanceSub') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  :disabled="!rules.queue.enabled"
                  v-model="rules.queue.autoAdvanceOnScan"
                  class="sr-only peer"
                />
                <div :class="toggleTrackClass" />
              </label>
            </div>

            <div
              class="px-4 py-3 flex items-center justify-between gap-4 transition-opacity duration-200"
              :class="rules.queue.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-45 pointer-events-none select-none'"
              :aria-disabled="!rules.queue.enabled"
            >
              <div class="min-w-0 flex-1">
                <div class="text-[12.5px] font-medium leading-snug">{{ t('selfRequeueTitle') }}</div>
                <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ t('selfRequeueSub') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  :disabled="!rules.queue.enabled"
                  v-model="rules.queue.allowSelfRequeue"
                  class="sr-only peer"
                />
                <div :class="toggleTrackClass" />
              </label>
            </div>
          </div>
        </div>
      </template>

      <!-- ============================================================ -->
      <!-- GROUP 4: NOTIFICATIONS                                       -->
      <!-- ============================================================ -->
      <template v-else-if="activeGroup === 'notifications'">
        <!-- Section 4A: Channels -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secChannels') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_channels')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_channels'" :class="infoPopoverClass">
                  {{ t('secChannelsInfo') }}
                </div>
              </div>
            </div>
          </div>

          <div :class="groupedCardClass">
            <div class="px-4 py-3.5 flex items-center justify-between gap-4">
              <div class="flex items-center gap-3 min-w-0">
                <Mail class="w-4 h-4 shrink-0" :class="form.emailNotificationEnabled !== false ? 'text-[#0D72CB]' : 'opacity-45'" />
                <div class="min-w-0">
                  <div class="text-[13px] font-medium leading-snug">{{ t('emailChannel') }}</div>
                  <div class="text-[11.5px] mt-0.5" :class="mutedTextClass">
                    {{ form.emailNotificationEnabled !== false ? t('emailReady') : t('emailPaused') }}
                  </div>
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input type="checkbox" v-model="form.emailNotificationEnabled" class="sr-only peer" />
                <div :class="toggleTrackClass" />
              </label>
            </div>

            <div class="flex flex-col">
              <div class="px-4 py-3.5 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3 min-w-0">
                  <Smartphone class="w-4 h-4 shrink-0" :class="form.waEnabled ? 'text-[#0D72CB]' : 'opacity-45'" />
                  <div class="min-w-0">
                    <div class="text-[13px] font-medium leading-snug">{{ t('whatsappChannel') }}</div>
                    <div class="text-[11.5px] mt-0.5 truncate" :class="mutedTextClass">
                      {{ form.waConnection?.connected ? t('waConnected', { phone: form.waConnection.phoneNumber || '' }) : t('waNotLinked') }}
                    </div>
                  </div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                  <input type="checkbox" v-model="form.waEnabled" class="sr-only peer" />
                  <div :class="toggleTrackClass" />
                </label>
              </div>
              <RuleExpand>
                <div v-if="form.waEnabled || form.waConnection?.connected" :class="nestedWellClass">
                  <div
                    v-if="form.waEnabled && !form.waConnection?.connected && !form.waConnection?.gatewayUrl"
                    class="px-2.5 py-1.5 rounded-[8px] flex items-center gap-1.5 text-[11px]"
                    :class="isDark ? 'bg-amber-500/15 text-amber-300' : 'bg-amber-50 text-amber-800'"
                  >
                    <AlertTriangle class="w-3 h-3 shrink-0" />
                    <span>{{ t('waWarnUnlinked') }}</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <button
                      v-if="!form.waConnection?.connected"
                      type="button"
                      @click="emit('open-qr-modal')"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      <QrCode class="w-3 h-3 text-[#0D72CB]" />
                      <span>{{ t('btnLinkQr') }}</span>
                    </button>
                    <button
                      v-else
                      type="button"
                      @click="emit('disconnect-wa')"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium cursor-pointer apple-press"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      {{ t('btnUnlink') }}
                    </button>
                    <button
                      type="button"
                      @click="emit('open-gateway-modal')"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      <Link2 class="w-3 h-3" />
                      <span>{{ t('btnGateway') }}</span>
                    </button>
                    <button
                      type="button"
                      @click="emit('open-test-modal')"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      <Send class="w-3 h-3" />
                      <span>{{ t('btnTest') }}</span>
                    </button>
                    <button
                      type="button"
                      @click="emit('open-logs-modal')"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      <History class="w-3 h-3" />
                      <span>{{ t('btnLogs') }}</span>
                    </button>
                  </div>
                </div>
              </RuleExpand>
            </div>
          </div>
        </div>

        <!-- Section 4B: Auto Messages -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secMessages') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_triggers')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_triggers'" :class="infoPopoverClass">
                  {{ t('secMessagesInfo') }}
                </div>
              </div>
            </div>
            <button
              type="button"
              @click="showAllTriggers = !showAllTriggers"
              class="text-[11.5px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'text-white/55 hover:text-white' : 'text-[#6e6e73] hover:text-[#111111]'"
            >
              {{ showAllTriggers ? t('relevantOnly') : t('showAll', { n: TRIGGER_DEFINITIONS.length }) }}
            </button>
          </div>

          <div :class="groupedCardClass">
            <div v-for="trig in visibleTriggers" :key="trig.key" class="flex flex-col">
              <div class="px-4 py-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  @click="expandedTrigger = expandedTrigger === trig.key ? null : trig.key"
                  class="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
                >
                  <ChevronRight
                    class="w-3.5 h-3.5 shrink-0 opacity-45 transition-transform duration-200"
                    :class="expandedTrigger === trig.key ? 'rotate-90' : ''"
                  />
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-[13px] font-medium leading-snug truncate">{{ t(trig.titleKey) }}</span>
                      <span v-if="rules.notifications.triggers[trig.key].enabled" :class="summaryPillClass">
                        {{ channelBadge(rules.notifications.triggers[trig.key]) }}
                      </span>
                    </div>
                  </div>
                </button>
                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                  <input type="checkbox" v-model="rules.notifications.triggers[trig.key].enabled" class="sr-only peer" />
                  <div :class="toggleTrackClass" />
                </label>
              </div>

              <RuleExpand>
                <div v-if="expandedTrigger === trig.key" :class="nestedWellClass">
                  <div class="flex flex-wrap items-center gap-4">
                    <label class="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                      <input type="checkbox" v-model="rules.notifications.triggers[trig.key].email" class="accent-[#0D72CB]" />
                      <span>{{ t('emailChannel') }}</span>
                    </label>
                    <label class="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                      <input type="checkbox" v-model="rules.notifications.triggers[trig.key].wa" class="accent-[#0D72CB]" />
                      <span>{{ t('whatsappChannel') }}</span>
                    </label>
                    <label v-if="trig.supportsPdf" class="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                      <input type="checkbox" v-model="rules.notifications.triggers[trig.key].attachPdf" class="accent-[#0D72CB]" />
                      <span>{{ t('attachQrPdf') }}</span>
                    </label>
                  </div>

                  <div
                    v-if="trig.emailTemplateKey && rules.notifications.triggers[trig.key].email"
                    class="px-3.5 py-2.5 rounded-[12px] border-[0.5px] flex flex-wrap items-center justify-between gap-2.5"
                    :class="subPillCardClass"
                  >
                    <div class="min-w-0 flex-1">
                      <div class="text-[11.5px] font-medium truncate">
                        {{ emailSubjectPreview(trig.emailTemplateKey) }}
                      </div>
                      <div class="text-[10.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                        {{ t('studioManagedHint') }}
                      </div>
                    </div>
                    <button
                      type="button"
                      @click="emit('open-email-studio', trig.emailTemplateKey)"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press shrink-0"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      <span>{{ t('designInStudio') }}</span>
                      <ArrowUpRight class="w-3 h-3 text-[#0D72CB]" />
                    </button>
                  </div>

                  <div v-if="trig.waTemplateKey && rules.notifications.triggers[trig.key].wa" class="flex flex-col gap-2">
                    <div class="flex items-center justify-between">
                      <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('waCopyLabel') }}</span>
                      <span class="text-[10.5px] tabular-nums" :class="mutedTextClass">{{ t('chars', { n: (form.waTemplates[trig.waTemplateKey] || '').length }) }}</span>
                    </div>
                    <textarea v-model="form.waTemplates[trig.waTemplateKey]" rows="2" :placeholder="t('waPlaceholder')" :class="textareaClass" />
                    <div class="flex flex-wrap gap-1 items-center">
                      <button
                        v-for="tag in ['name', 'campaign', 'access_id', 'queue_number', 'link']"
                        :key="tag"
                        type="button"
                        @click="appendWaVariable(trig.waTemplateKey, tag)"
                        class="px-2 py-0.5 rounded-[6px] text-[10.5px] font-medium cursor-pointer transition-colors"
                        :class="isDark ? 'bg-white/10 hover:bg-white/15 text-white/80' : 'bg-black/[0.05] hover:bg-black/[0.09] text-[#333333]'"
                      >
                        + {{ waTagLabel(tag) }}
                      </button>
                      <InfoHint
                        :text="pick('Click a chip to insert it. It fills in automatically with each guest’s real details when sent.', 'Klik chip untuk menyisipkan. Akan terisi otomatis dengan data asli masing-masing tamu saat dikirim.')"
                      />
                    </div>
                  </div>
                </div>
              </RuleExpand>
            </div>
          </div>
        </div>

        <!-- Section 4C: Event Reminder -->
        <div class="flex flex-col gap-2">
          <div :class="externalSectionHeaderClass">
            <div class="flex items-center gap-1.5">
              <span :class="externalSectionTitleClass">{{ t('secReminder') }}</span>
              <div class="relative inline-flex items-center" @click.stop>
                <button type="button" @click="toggleInfo('sec_reminder')" :class="infoBtnClass">
                  <Info class="w-3.5 h-3.5" />
                </button>
                <div v-if="activeInfoKey === 'sec_reminder'" :class="infoPopoverClass">
                  {{ t('secReminderInfo') }}
                </div>
              </div>
            </div>
          </div>

          <div :class="groupedCardClass">
            <div class="px-4 py-3.5 flex items-center justify-between gap-4">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-[13px] font-medium leading-snug">{{ t('enableReminderTitle') }}</span>
                  <span v-if="rules.notifications.reminder.enabled" :class="heroActivePillClass">
                    {{ t('reminderBadge', { h: rules.notifications.reminder.hoursBefore }) }}
                  </span>
                </div>
                <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                  {{ rules.notifications.reminder.enabled ? t('reminderOn') : t('reminderOff') }}
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer shrink-0">
                <input type="checkbox" v-model="rules.notifications.reminder.enabled" class="sr-only peer" />
                <div :class="toggleTrackClass" />
              </label>
            </div>

            <div
              class="px-4 py-3.5 flex flex-col gap-3 rounded-b-[16px] transition-opacity duration-200"
              :class="[
                rules.notifications.reminder.enabled
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-45 pointer-events-none select-none',
                isDark ? 'bg-white/[0.02]' : 'bg-[#F8F8FA]/80'
              ]"
              :aria-disabled="!rules.notifications.reminder.enabled"
            >
              <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
                <div class="flex flex-col gap-1">
                  <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('eventStarts') }}</span>
                  <LiquidDateTimePicker
                    v-model="rules.notifications.reminder.eventStartAt"
                    :placeholder="t('selectEventStart')"
                    :dark="isDark"
                    align="left"
                  />
                </div>
                <div class="flex flex-col gap-1">
                  <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('hoursBefore') }}</span>
                  <div
                    class="inline-flex items-center h-[34px] rounded-[10px] p-0.5 border-[0.5px]"
                    :class="isDark ? 'bg-white/[0.06] border-transparent' : 'bg-white border-black/[0.08]'"
                  >
                    <button
                      type="button"
                      :disabled="!rules.notifications.reminder.enabled"
                      @click="stepReminderHours(-1)"
                      class="size-[28px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                      :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.04]'"
                    >
                      <Minus class="w-3 h-3" />
                    </button>
                    <input
                      v-model.number="rules.notifications.reminder.hoursBefore"
                      type="number"
                      min="1"
                      max="168"
                      :disabled="!rules.notifications.reminder.enabled"
                      class="no-spinner w-[48px] bg-transparent border-none text-center text-[12.5px] font-medium tabular-nums outline-none"
                      :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                    />
                    <button
                      type="button"
                      :disabled="!rules.notifications.reminder.enabled"
                      @click="stepReminderHours(1)"
                      class="size-[28px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                      :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.04]'"
                    >
                      <Plus class="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-4">
                <label class="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                  <input type="checkbox" :disabled="!rules.notifications.reminder.enabled" v-model="rules.notifications.reminder.email" class="accent-[#0D72CB]" />
                  <span>{{ t('emailChannel') }}</span>
                </label>
                <label class="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                  <input type="checkbox" :disabled="!rules.notifications.reminder.enabled" v-model="rules.notifications.reminder.wa" class="accent-[#0D72CB]" />
                  <span>{{ t('whatsappChannel') }}</span>
                </label>
                <label class="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                  <input type="checkbox" :disabled="!rules.notifications.reminder.enabled" v-model="rules.notifications.reminder.attachPdf" class="accent-[#0D72CB]" />
                  <span>{{ t('attachQrPdf') }}</span>
                </label>
              </div>

              <div
                v-if="rules.notifications.reminder.email"
                class="px-3.5 py-2.5 rounded-[12px] border-[0.5px] flex flex-wrap items-center justify-between gap-2.5"
                :class="subPillCardClass"
              >
                <div class="min-w-0 flex-1">
                  <div class="text-[11.5px] font-medium truncate">
                    {{ emailSubjectPreview('reminder') }}
                  </div>
                  <div class="text-[10.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                    {{ t('studioManagedHint') }}
                  </div>
                </div>
                <button
                  type="button"
                  :disabled="!rules.notifications.reminder.enabled"
                  @click="emit('open-email-studio', 'reminder')"
                  class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press shrink-0"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <span>{{ t('designInStudio') }}</span>
                  <ArrowUpRight class="w-3 h-3 text-[#0D72CB]" />
                </button>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <span class="text-[11px]" :class="mutedTextClass">
                  <template v-if="rules.notifications.reminder.lastSentAt">
                    {{ t('sentAt', { time: formatDateTime(rules.notifications.reminder.lastSentAt) }) }}
                  </template>
                  <template v-else-if="scheduledReminderLabel">
                    <span class="font-medium" :class="isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]'">{{ t('autoSendsAt', { time: scheduledReminderLabel }) }}</span> · {{ t('orSendManually') }}
                  </template>
                  <template v-else>
                    {{ t('reminderScheduleHint') }}
                  </template>
                </span>
                <button
                  type="button"
                  @click="emit('send-reminders')"
                  :disabled="!rules.notifications.reminder.enabled || sendingReminders"
                  class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press disabled:opacity-45"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <Send class="w-3 h-3 text-[#0D72CB]" />
                  <span>{{ sendingReminders ? t('sending') : t('sendNow') }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </section>

    <!-- Right Interactive Live Guest Journey (Flush to Global 24px Right Edge on Desktop) -->
    <RuleJourneyPreview
      :rules="rules"
      :active-group="activeGroup"
      :email-enabled="form.emailNotificationEnabled !== false"
      :wa-enabled="Boolean(form.waEnabled)"
      :wa-connected="Boolean(form.waConnection?.connected)"
      :allowlist-total="allowlistStats.total"
      :dark="isDark"
      @select-group="selectGroup($event)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Ban,
  BellRing,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  History,
  Info,
  Link2,
  Mail,
  Minus,
  Plus,
  QrCode,
  ScanLine,
  Send,
  ShieldCheck,
  Smartphone,
  Upload
} from 'lucide-vue-next';
import type { ActivationPage, CampaignGoal } from '../../types/editor.ts';
import InfoHint from '../common/InfoHint.vue';
import { configuredLimit } from '../../services/places.ts';
import GuestAccessPreview from './GuestAccessPreview.vue';
import LiquidDateTimePicker from './LiquidDateTimePicker.vue';
import PauseBottomSheetPreview from './PauseBottomSheetPreview.vue';
import RuleExpand from './RuleExpand.vue';
import RuleJourneyPreview from './RuleJourneyPreview.vue';
import {
  createDefaultCampaignRules,
  type CampaignRulesConfig,
  type NotificationTriggerRule,
  type QueueSettingsData
} from './hubUtils.ts';
import { useI18n } from '../../i18n/index.ts';
import { RULES_DICT } from '../../i18n/rules.ts';

type GroupId = 'registration' | 'approval' | 'door' | 'notifications';
type TriggerKey = keyof CampaignRulesConfig['notifications']['triggers'];
type EmailTemplateKey = 'applicationReceived' | 'pass' | 'declined' | 'waitlist' | 'promoted' | 'ready' | 'reminder';
type RulesKey = keyof typeof RULES_DICT.en;

const props = withDefaults(defineProps<{
  form: QueueSettingsData;
  campaignGoal?: CampaignGoal;
  pages?: ActivationPage[];
  dark?: boolean;
  sendingReminders?: boolean;
  allowlistStats?: { total: number; claimed: number };
}>(), {
  campaignGoal: 'ticketing',
  dark: false,
  sendingReminders: false,
  allowlistStats: () => ({ total: 0, claimed: 0 })
});

const emit = defineEmits<{
  (e: 'open-qr-modal'): void;
  (e: 'disconnect-wa'): void;
  (e: 'open-gateway-modal'): void;
  (e: 'open-test-modal'): void;
  (e: 'open-logs-modal'): void;
  (e: 'open-email-studio', variant?: EmailTemplateKey): void;
  (e: 'send-reminders'): void;
  (e: 'open-allowlist-import'): void;
  (e: 'open-invited-list'): void;
}>();

const RULES_GROUP_STORAGE_KEY = '707_rules_active_group';
const VALID_GROUPS: ReadonlyArray<GroupId> = ['registration', 'approval', 'door', 'notifications'];

function loadSavedGroup(): GroupId {
  try {
    const saved = window.localStorage.getItem(RULES_GROUP_STORAGE_KEY) as GroupId | null;
    if (saved && VALID_GROUPS.includes(saved)) return saved;
  } catch { /* ignore storage errors */ }
  return 'registration';
}

const isDark = computed(() => Boolean(props.dark));
const { t, pick } = useI18n(RULES_DICT);
const activeGroup = ref<GroupId>(loadSavedGroup());
const bouncingGroup = ref<GroupId | null>(null);
let bounceTimer: ReturnType<typeof setTimeout> | null = null;

function selectGroup(id: GroupId) {
  activeGroup.value = id;
  try {
    window.localStorage.setItem(RULES_GROUP_STORAGE_KEY, id);
  } catch { /* ignore storage errors */ }
  bouncingGroup.value = null;
  if (bounceTimer) clearTimeout(bounceTimer);
  requestAnimationFrame(() => {
    bouncingGroup.value = id;
    bounceTimer = setTimeout(() => {
      bouncingGroup.value = null;
    }, 520);
  });
}

const showAllTriggers = ref(false);
const expandedTrigger = ref<TriggerKey | null>(null);
const activeInfoKey = ref<string | null>(null);
const availabilityTab = ref<'window' | 'pause'>('window');
const windowPreviewPhase = ref<'before' | 'after'>('before');
const CAPACITY_PRESETS = [50, 100, 200, 500, 1000];

function toggleInfo(key: string) {
  activeInfoKey.value = activeInfoKey.value === key ? null : key;
}

const rules = computed<CampaignRulesConfig>(() => {
  if (!props.form.rules) {
    props.form.rules = createDefaultCampaignRules();
  }
  return props.form.rules;
});

// Sync legacy fields & keep cross-tab dependent rules automatically aligned (no duplicate toggles)
watch(() => rules.value.approval.enabled, (v) => {
  props.form.requireApproval = v;
  rules.value.door.strictStatus = v;
});
watch(() => rules.value.approval.sendDeclinedEmail, (v) => {
  if (rules.value.notifications?.triggers?.declined) {
    rules.value.notifications.triggers.declined.enabled = v;
  }
});
watch(() => rules.value.queue.enabled, (v) => {
  if (!v) rules.value.door.venueCapEnabled = false;
});
watch(() => rules.value.door.maxInside, (v) => { if (Number(v) > 0) props.form.maxCapacity = Number(v); });
watch(() => rules.value.queue.notifyThreshold, (v) => { if (Number(v) > 0) props.form.notifyThreshold = Number(v); });
watch(() => rules.value.queue.skippedTolerance, (v) => { if (Number(v) > 0) props.form.skippedTolerance = Number(v); });

const GROUPS = computed<{ id: GroupId; label: string; icon: any; animClass: string }[]>(() => [
  { id: 'registration', label: t('tabRegistration'), icon: CalendarClock, animClass: 'nav-icon-tilt' },
  { id: 'approval', label: t('tabApproval'), icon: ShieldCheck, animClass: 'nav-icon-shield' },
  { id: 'door', label: t('tabDoor'), icon: ScanLine, animClass: 'nav-icon-scan' },
  { id: 'notifications', label: t('tabNotifications'), icon: BellRing, animClass: 'nav-icon-ring' }
]);

function hasActiveInGroup(id: GroupId): boolean {
  const r = rules.value;
  if (id === 'registration') return Boolean(r.window.paused) || r.window.enabled || r.duplicateGuard.enabled || r.accessGate.enabled;
  if (id === 'approval') return r.approval.enabled || r.capacity.enabled;
  if (id === 'door') return r.door.scanMode !== 'reentry' || r.queue.enabled;
  if (id === 'notifications') return props.form.emailNotificationEnabled !== false || Boolean(props.form.waEnabled);
  return false;
}

const isDoorOptionalForGoal = computed(() =>
  props.campaignGoal === 'form' || props.campaignGoal === 'announcement'
);

const hasVerificationWidget = computed(() =>
  (props.pages || []).some(p => (p.widget_tree || []).some(w => w?.type === 'AccessVerification' && !w.isHidden))
);

/* Live data for the unified Availability 393×852 Sticky Bottom Modal preview */
const availabilityPreview = computed(() => {
  const w = rules.value.window;
  const fmtBadge = (iso: string, prefix: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${prefix} ${d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
  };
  if (availabilityTab.value === 'pause') {
    return {
      key: 'pause',
      active: Boolean(w.paused),
      badge: w.paused ? 'PAUSED' : '',
      title: w.pausedTitle?.trim() || 'Registration Paused',
      message: w.pausedMessage?.trim() || 'Registration is temporarily paused. Existing passes remain active.',
      footer: 'Existing passes remain active.'
    };
  }
  if (windowPreviewPhase.value === 'after') {
    return {
      key: 'window_after',
      active: Boolean(w.enabled),
      badge: fmtBadge(w.closeAt, 'CLOSED') || 'CLOSED',
      title: w.afterCloseTitle?.trim() || 'Registration Closed',
      message: w.afterCloseMessage?.trim() || 'Registration for this campaign is now closed.',
      footer: 'Existing passes remain active.'
    };
  }
  return {
    key: 'window_before',
    active: Boolean(w.enabled),
    badge: fmtBadge(w.openAt, 'OPENS') || 'SCHEDULED',
    title: w.beforeOpenTitle?.trim() || 'Opening Soon',
    message: w.beforeOpenMessage?.trim() || 'Registration has not opened yet. Check back soon.',
    footer: 'Check back once registration opens.'
  };
});

function toggleInvitedOnly(enabled: boolean) {
  rules.value.accessGate.enabled = enabled;
  if (enabled) {
    rules.value.accessGate.mode = 'allowlist';
    rules.value.accessGate.allowlistMatchBy = 'phone';
    rules.value.accessGate.allowlistAutoFill = false;
  }
}

function toggleDuplicateGuard(enabled: boolean) {
  rules.value.duplicateGuard.enabled = enabled;
  if (enabled) {
    rules.value.duplicateGuard.matchBy = 'both';
  }
}

function toggleCapacity(enabled: boolean) {
  rules.value.capacity.enabled = enabled;
  if (enabled) {
    rules.value.capacity.waitlistCap = 0;
  }
}

function stepCapacity(delta: number) {
  const cur = Math.max(1, Number(rules.value.capacity.maxRegistrations) || 0);
  rules.value.capacity.maxRegistrations = Math.min(100000, Math.max(1, cur + delta));
}

function setCapacityPreset(preset: number) {
  rules.value.capacity.maxRegistrations = preset;
}

function stepRoomCap(delta: number) {
  const cur = Math.max(1, Number(rules.value.door.maxInside) || 0);
  rules.value.door.maxInside = Math.min(10000, Math.max(1, cur + delta));
}

function stepQueueField(field: 'notifyThreshold' | 'skippedTolerance', delta: number, min: number, max: number) {
  const cur = Number(rules.value.queue[field]) || min;
  rules.value.queue[field] = Math.min(max, Math.max(min, cur + delta));
}

function stepReminderHours(delta: number) {
  const cur = Number(rules.value.notifications.reminder.hoursBefore) || 24;
  rules.value.notifications.reminder.hoursBefore = Math.min(168, Math.max(1, cur + delta));
}

/* Compact summary pill labels & Hero spotlight badges */

const capacityHeroBadge = computed(() => {
  const c = rules.value.capacity;
  const scope = c.limitMode === 'per_option'
    ? t('scopePerOption')
    : c.limitMode === 'per_day'
      ? `${c.maxRegistrations}/${pick('day', 'hari')}`
      : `${c.maxRegistrations} ${pick('spots', 'kuota')}`;
  const full = c.whenFull === 'waitlist' ? t('waitlistTitle') : t('hardStopTitle');
  return `${scope} · ${full}`;
});

const scheduledReminderLabel = computed(() => {
  const rem = rules.value.notifications.reminder;
  if (!rem.eventStartAt) return '';
  const startMs = Date.parse(rem.eventStartAt);
  if (Number.isNaN(startMs)) return '';
  const hours = Math.max(1, Number(rem.hoursBefore) || 24);
  const fireDate = new Date(startMs - hours * 3600 * 1000);
  return fireDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
});

const scanModeHint = computed(() => {
  if (rules.value.door.scanMode === 'single') return t('scanSingleHint');
  if (rules.value.door.scanMode === 'daily') return t('scanDailyHint');
  return t('scanReentryHint');
});

const formOptionQuotas = computed(() => {
  const list: { label: string; capacity: number }[] = [];
  for (const page of props.pages || []) {
    for (const w of page.widget_tree || []) {
      if (w?.type !== 'MultipleChoice') continue;
      for (const opt of (w.props?.options || []) as any[]) {
        const cap = configuredLimit(w.props, opt);
        if (cap !== null) {
          list.push({ label: String(opt.label || opt.id), capacity: cap });
        }
      }
    }
  }
  return list;
});

interface TriggerMeta {
  key: TriggerKey;
  titleKey: RulesKey;
  emailTemplateKey?: EmailTemplateKey;
  waTemplateKey?: string;
  supportsPdf?: boolean;
  isRelevant: () => boolean;
}

const TRIGGER_DEFINITIONS: TriggerMeta[] = [
  {
    key: 'pass',
    titleKey: 'trigPass',
    emailTemplateKey: 'pass',
    waTemplateKey: 'welcome',
    supportsPdf: true,
    isRelevant: () => !rules.value.approval.enabled
  },
  {
    key: 'applicationReceived',
    titleKey: 'trigAppReceived',
    emailTemplateKey: 'applicationReceived',
    isRelevant: () => rules.value.approval.enabled
  },
  {
    key: 'approved',
    titleKey: 'trigApproved',
    emailTemplateKey: 'pass',
    waTemplateKey: 'approved',
    supportsPdf: true,
    isRelevant: () => rules.value.approval.enabled
  },
  {
    key: 'declined',
    titleKey: 'trigDeclined',
    emailTemplateKey: 'declined',
    isRelevant: () => rules.value.approval.enabled && rules.value.approval.sendDeclinedEmail
  },
  {
    key: 'waitlist',
    titleKey: 'trigWaitlist',
    emailTemplateKey: 'waitlist',
    isRelevant: () => rules.value.capacity.enabled && rules.value.capacity.whenFull === 'waitlist'
  },
  {
    key: 'promoted',
    titleKey: 'trigPromoted',
    emailTemplateKey: 'promoted',
    supportsPdf: true,
    isRelevant: () => rules.value.capacity.enabled && rules.value.capacity.whenFull === 'waitlist'
  },
  {
    key: 'approaching',
    titleKey: 'trigApproaching',
    waTemplateKey: 'approaching',
    isRelevant: () => rules.value.queue.enabled
  },
  {
    key: 'ready',
    titleKey: 'trigReady',
    emailTemplateKey: 'ready',
    waTemplateKey: 'ready',
    isRelevant: () => rules.value.queue.enabled
  },
  {
    key: 'expired',
    titleKey: 'trigExpired',
    waTemplateKey: 'expired',
    isRelevant: () => rules.value.queue.enabled
  }
];

const visibleTriggers = computed(() => {
  if (showAllTriggers.value) return TRIGGER_DEFINITIONS;
  const filtered = TRIGGER_DEFINITIONS.filter(t => t.isRelevant());
  return filtered.length ? filtered : TRIGGER_DEFINITIONS.slice(0, 3);
});

function channelBadge(rule: NotificationTriggerRule): string {
  const parts: string[] = [];
  if (rule.email) parts.push('Email');
  if (rule.wa) parts.push('WA');
  if (rule.attachPdf) parts.push('PDF');
  return parts.join(' · ');
}

const DEFAULT_SUBJECT_LABELS: Record<EmailTemplateKey, string> = {
  pass: 'Your 707 ticket for {{campaign}}',
  applicationReceived: 'Application received — {{campaign}}',
  declined: 'Update on your application — {{campaign}}',
  waitlist: "You're on the waitlist for {{campaign}}",
  promoted: 'A spot opened up: your 707 ticket for {{campaign}}',
  ready: "It's your turn to enter: {{campaign}}",
  reminder: 'Reminder: {{campaign}} is coming up'
};

function emailSubjectPreview(key: EmailTemplateKey): string {
  const emailPage = (props.pages || []).find(p => p?.kind === 'email');
  const fromStudio = emailPage?.page_settings?.emailDesign?.[key]?.subject?.trim();
  const fromQueue = props.form.emailTemplates?.[key]?.subject?.trim();
  return fromStudio || fromQueue || DEFAULT_SUBJECT_LABELS[key];
}

function waTagLabel(varName: string): string {
  switch (varName) {
    case 'name': return pick('Guest Name', 'Nama Tamu');
    case 'campaign': return pick('Event Name', 'Nama Acara');
    case 'access_id': return pick('Pass Code', 'Kode Tiket');
    case 'queue_number': return pick('Queue #', 'No. Antrean');
    case 'link': return pick('Pass Link', 'Link Tiket');
    default: return varName;
  }
}

function appendWaVariable(stageKey: string, varName: string) {
  const cur = props.form.waTemplates[stageKey] || '';
  props.form.waTemplates[stageKey] = `${cur} {{${varName}}}`.trim();
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

/* Native macOS Settings + High-Impact Spotlight styling tokens */
const mutedTextClass = computed(() => isDark.value ? 'text-white/45' : 'text-[#6e6e73]');

const groupedCardClass = computed(() =>
  `rounded-[16px] border-[0.5px] divide-y-[0.5px] overflow-visible transition-all duration-200 ${
    isDark.value
      ? 'bg-[#212121] border-white/[0.08] divide-white/[0.07] text-[#F5F5F5]'
      : 'bg-white/95 border-black/[0.07] divide-black/[0.06] text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
  }`
);

function heroCardClass(active: boolean) {
  if (active) {
    return `rounded-[16px] border-[0.5px] divide-y-[0.5px] overflow-visible transition-all duration-300 ${
      isDark.value
        ? 'bg-[#212121] border-white/[0.12] divide-white/[0.07] text-[#F5F5F5]'
        : 'bg-gradient-to-b from-[#0D72CB]/[0.06] via-[#0D72CB]/[0.025] to-white border-[#0D72CB]/30 divide-[#0D72CB]/[0.09] text-[#111111] shadow-[0_8px_24px_-12px_rgba(13,114,203,0.20),0_1px_2px_rgba(0,0,0,0.03)]'
    }`;
  }
  return `rounded-[16px] border-[0.5px] divide-y-[0.5px] overflow-visible transition-all duration-200 ${
    isDark.value
      ? 'bg-[#212121] border-white/[0.08] divide-white/[0.07] text-[#F5F5F5]'
      : 'bg-white border-black/[0.08] divide-black/[0.06] text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.035)]'
  }`;
}

const heroHeaderTintClass = computed(() => '');

const heroActivePillClass = computed(() =>
  `px-2 py-[1.5px] rounded-full text-[10.5px] font-medium tracking-[-0.005em] ${
    isDark.value ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'
  }`
);

const summaryPillClass = computed(() =>
  `px-2.5 py-[3px] rounded-full text-[11px] font-medium border-[0.5px] truncate max-w-[160px] ${
    isDark.value
      ? 'bg-white/[0.06] border-white/[0.10] text-white/75'
      : 'bg-black/[0.035] border-black/[0.06] text-[#3a3a3c]'
  }`
);

const externalSectionHeaderClass = 'px-1 flex items-center justify-between gap-2';
const externalSectionTitleClass = computed(() =>
  `text-[13px] font-medium tracking-[-0.01em] ${isDark.value ? 'text-white/85' : 'text-[#111111]'}`
);
const nestedWellClass = computed(() =>
  `px-4 py-3.5 border-t-[0.5px] flex flex-col gap-3 rounded-b-[16px] ${
    isDark.value
      ? 'bg-white/[0.025] border-white/[0.07]'
      : 'bg-[#F8F8FA]/80 border-black/[0.05]'
  }`
);
const subPillCardClass = computed(() =>
  isDark.value ? 'bg-white/[0.035] border-white/[0.08]' : 'bg-white border-black/[0.07]'
);
const infoBtnClass = 'size-4 rounded-full flex items-center justify-center transition-colors cursor-pointer opacity-45 hover:opacity-100';
const infoPopoverClass = computed(() =>
  `editor-glass-popover absolute top-full left-0 mt-2 w-64 p-3 rounded-[16px] text-[11.5px] font-normal leading-relaxed z-40 animate-apple-pop ${
    isDark.value ? 'is-dark text-white' : 'text-[#111111]'
  }`
);
const toggleTrackClass = "w-9 h-5 bg-neutral-300 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0D72CB]";

const compactInputClass = computed(() =>
  `w-full h-[34px] px-3 rounded-[10px] border-[0.5px] text-[12px] font-sans outline-none transition-colors ${
    isDark.value
      ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] placeholder:text-white/35 hover:bg-white/[0.085] focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
      : 'bg-white border-black/[0.08] text-[#111111] placeholder:text-black/35 focus:border-[#0D72CB] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.02)]'
  }`
);

const textareaClass = computed(() =>
  `w-full p-2.5 rounded-[10px] border-[0.5px] text-[12px] leading-relaxed font-sans outline-none transition-colors resize-y ${
    isDark.value
      ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] placeholder:text-white/35 hover:bg-white/[0.085] focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
      : 'bg-white border-black/[0.08] text-[#111111] placeholder:text-black/35 focus:border-[#0D72CB]'
  }`
);
</script>

<style scoped>
.nav-squircle-pop {
  animation: navSquirclePop 0.44s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes navSquirclePop {
  0% { transform: scale(0.84); }
  55% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

.hero-squircle-active {
  animation: heroSquirclePop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes heroSquirclePop {
  0% { transform: scale(0.86); }
  55% { transform: scale(1.08); }
  100% { transform: scale(1); }
}

.nav-icon-tilt {
  animation: navIconTilt 0.46s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes navIconTilt {
  0% { transform: rotate(0deg) scale(0.9); }
  35% { transform: rotate(-12deg) scale(1.12); }
  70% { transform: rotate(7deg) scale(1.04); }
  100% { transform: rotate(0deg) scale(1); }
}

.nav-icon-shield {
  animation: navIconShield 0.46s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes navIconShield {
  0% { transform: translateY(2px) scale(0.86); }
  50% { transform: translateY(-2px) scale(1.16); }
  100% { transform: translateY(0) scale(1); }
}

.nav-icon-scan {
  animation: navIconScan 0.44s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes navIconScan {
  0% { transform: scale(0.82); }
  45% { transform: scale(1.18); }
  75% { transform: scale(0.96); }
  100% { transform: scale(1); }
}

.nav-icon-ring {
  transform-origin: top center;
  animation: navIconRing 0.5s ease-in-out;
}
@keyframes navIconRing {
  0% { transform: rotate(0deg); }
  20% { transform: rotate(-16deg) scale(1.1); }
  45% { transform: rotate(14deg) scale(1.08); }
  70% { transform: rotate(-8deg); }
  85% { transform: rotate(4deg); }
  100% { transform: rotate(0deg); }
}

@media (prefers-reduced-motion: reduce) {
  .nav-squircle-pop, .hero-squircle-active, .nav-icon-tilt, .nav-icon-shield, .nav-icon-scan, .nav-icon-ring {
    animation: none;
  }
}

.no-spinner::-webkit-outer-spin-button,
.no-spinner::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.no-spinner {
  -moz-appearance: textfield;
}
</style>
