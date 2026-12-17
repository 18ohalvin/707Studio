<template>
  <div
    class="w-full font-sans font-normal tracking-normal"
    :class="hideNav
      ? 'flex flex-col'
      : 'grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[276px_minmax(0,1fr)] gap-7 items-start'"
    @click="activeInfoKey = null"
  >
    <!-- Frameless macOS Settings Left Rail (Hidden when embedded in streamlined 3-tab Project Settings modal) -->
    <aside v-if="!hideNav" class="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-1 md:pb-0 md:sticky md:top-[68px] select-none">
      <button
        v-for="group in GROUPS"
        :key="group.id"
        type="button"
        @click="selectGroup(group.id)"
        class="group shrink-0 md:w-full px-3.5 py-2.5 rounded-[14px] text-left flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer apple-press"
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
              class="text-[10.5px] truncate leading-tight block mt-0.5"
              :class="mutedTextClass"
            >
              {{ groupLiveSubtitle(group.id) }}
            </span>
          </div>
        </div>
        <span
          v-if="hasActiveInGroup(group.id)"
          class="size-[6px] rounded-full bg-[#0D72CB] shrink-0"
        />
      </button>
    </aside>

    <!-- Center Content: Functionally Grouped Settings Sheets -->
    <section class="flex flex-col gap-5 min-w-0" :class="hideNav ? 'pt-0' : 'md:pt-[16px]'">
      <!-- ============================================================ -->
      <!-- GROUP 1: REGISTRATION (Left Setup Sheets · Right Live Preview) -->
      <!-- ============================================================ -->
      <template v-if="activeGroup === 'registration'">
        <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_256px] gap-6 items-start">
          <!-- LEFT COLUMN: All Registration Setup Controls (Zero dimmed ghost walls!) -->
          <div class="flex flex-col gap-5 min-w-0">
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

                <!-- Inline Mode Switcher: Open & Close | Pause Form -->
                <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
                  <button
                    type="button"
                    @click="availabilityTab = 'window'; regPreviewMode = windowPreviewPhase === 'after' ? 'window_after' : 'window_before'"
                    class="studio-segmented-tab h-[26px] px-3 text-[11.5px] inline-flex items-center gap-1.5 cursor-pointer"
                    :class="[isDark ? 'is-dark' : '', availabilityTab === 'window' ? 'is-active' : '']"
                  >
                    <span>{{ t('tabWindow') }}</span>
                    <span v-if="rules.window.enabled" class="size-[5px] rounded-full bg-[#0D72CB]" />
                  </button>
                  <button
                    type="button"
                    @click="availabilityTab = 'pause'; regPreviewMode = 'pause'"
                    class="studio-segmented-tab h-[26px] px-3 text-[11.5px] inline-flex items-center gap-1.5 cursor-pointer"
                    :class="[isDark ? 'is-dark' : '', availabilityTab === 'pause' ? 'is-active' : '']"
                  >
                    <span>{{ t('tabPause') }}</span>
                    <span v-if="rules.window.paused" class="size-[5px] rounded-full bg-amber-500 animate-pulse" />
                  </button>
                </div>
              </div>

              <div :class="groupedCardClass">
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
                      <input
                        type="checkbox"
                        v-model="rules.window.enabled"
                        @change="rules.window.enabled && (regPreviewMode = windowPreviewPhase === 'after' ? 'window_after' : 'window_before')"
                        class="sr-only peer"
                      />
                      <div :class="toggleTrackClass" />
                    </label>
                  </div>

                  <RuleExpand>
                    <div v-if="rules.window.enabled" :class="nestedWellClass">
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
                        <div
                          class="p-3 rounded-[12px] border-[0.5px] flex flex-col gap-2 transition-colors cursor-pointer"
                          :class="regPreviewMode === 'window_before'
                            ? (isDark ? 'bg-white/[0.055] border-white/[0.14]' : 'bg-white border-[#0D72CB]/30 shadow-[0_2px_10px_-6px_rgba(13,114,203,0.22)]')
                            : subPillCardClass"
                          @click="windowPreviewPhase = 'before'; regPreviewMode = 'window_before'"
                        >
                          <div class="flex items-center justify-between">
                            <span class="text-[11px] font-medium" :class="regPreviewMode === 'window_before' ? (isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]') : mutedTextClass">
                              {{ t('beforeOpen') }}
                            </span>
                            <span v-if="regPreviewMode === 'window_before'" class="text-[10px] font-medium" :class="isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]'">{{ t('previewing') }}</span>
                          </div>
                          <div class="flex flex-col gap-1">
                            <span class="text-[10.5px]" :class="mutedTextClass">{{ t('headline') }}</span>
                            <input
                              v-model="rules.window.beforeOpenTitle"
                              type="text"
                              @focus="windowPreviewPhase = 'before'; regPreviewMode = 'window_before'"
                              placeholder="Opening Soon"
                              :class="compactInputClass"
                            />
                          </div>
                          <div class="flex flex-col gap-1">
                            <span class="text-[10.5px]" :class="mutedTextClass">{{ t('subtext') }}</span>
                            <input
                              v-model="rules.window.beforeOpenMessage"
                              type="text"
                              @focus="windowPreviewPhase = 'before'; regPreviewMode = 'window_before'"
                              placeholder="Registration has not opened yet. Check back soon."
                              :class="compactInputClass"
                            />
                          </div>
                        </div>

                        <div
                          class="p-3 rounded-[12px] border-[0.5px] flex flex-col gap-2 transition-colors cursor-pointer"
                          :class="regPreviewMode === 'window_after'
                            ? (isDark ? 'bg-white/[0.055] border-white/[0.14]' : 'bg-white border-[#0D72CB]/30 shadow-[0_2px_10px_-6px_rgba(13,114,203,0.22)]')
                            : subPillCardClass"
                          @click="windowPreviewPhase = 'after'; regPreviewMode = 'window_after'"
                        >
                          <div class="flex items-center justify-between">
                            <span class="text-[11px] font-medium" :class="regPreviewMode === 'window_after' ? (isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]') : mutedTextClass">
                              {{ t('afterClose') }}
                            </span>
                            <span v-if="regPreviewMode === 'window_after'" class="text-[10px] font-medium" :class="isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]'">{{ t('previewing') }}</span>
                          </div>
                          <div class="flex flex-col gap-1">
                            <span class="text-[10.5px]" :class="mutedTextClass">{{ t('headline') }}</span>
                            <input
                              v-model="rules.window.afterCloseTitle"
                              type="text"
                              @focus="windowPreviewPhase = 'after'; regPreviewMode = 'window_after'"
                              placeholder="Registration Closed"
                              :class="compactInputClass"
                            />
                          </div>
                          <div class="flex flex-col gap-1">
                            <span class="text-[10.5px]" :class="mutedTextClass">{{ t('subtext') }}</span>
                            <input
                              v-model="rules.window.afterCloseMessage"
                              type="text"
                              @focus="windowPreviewPhase = 'after'; regPreviewMode = 'window_after'"
                              placeholder="Registration for this campaign is now closed."
                              :class="compactInputClass"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </RuleExpand>
                </div>

                <!-- Active Tab Panel 2: Pause Sign-Ups -->
                <div v-else class="flex flex-col">
                  <div
                    class="px-4 py-3.5 flex items-center justify-between gap-4 transition-colors duration-200 rounded-[16px]"
                    :class="rules.window.paused ? (isDark ? 'bg-amber-500/[0.06] rounded-b-none' : 'bg-amber-50/55 rounded-b-none') : ''"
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
                      <input
                        type="checkbox"
                        v-model="rules.window.paused"
                        @change="rules.window.paused && (regPreviewMode = 'pause')"
                        class="sr-only peer"
                      />
                      <div :class="toggleTrackClass" />
                    </label>
                  </div>

                  <RuleExpand>
                    <div v-if="rules.window.paused" :class="nestedWellClass">
                      <div class="grid grid-cols-1 sm:grid-cols-[190px_minmax(0,1fr)] gap-2.5 items-start">
                        <div class="flex flex-col gap-1">
                          <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('headline') }}</span>
                          <input
                            v-model="rules.window.pausedTitle"
                            type="text"
                            @focus="regPreviewMode = 'pause'"
                            placeholder="Registration Paused"
                            :class="compactInputClass"
                          />
                        </div>
                        <div class="flex flex-col gap-1">
                          <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('pauseMessageLabel') }}</span>
                          <input
                            v-model="rules.window.pausedMessage"
                            type="text"
                            @focus="regPreviewMode = 'pause'"
                            placeholder="Registration is temporarily paused. Existing passes remain active."
                            :class="compactInputClass"
                          />
                        </div>
                      </div>
                      <p class="text-[11px] leading-snug" :class="mutedTextClass">
                        {{ t('pauseFootnote') }}
                      </p>
                    </div>
                  </RuleExpand>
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
                  class="px-4 py-3.5 flex items-center justify-between gap-4 rounded-[16px] transition-colors duration-200"
                  :class="rules.accessGate.enabled ? `${heroHeaderTintClass} rounded-b-none` : ''"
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

                <RuleExpand>
                  <div
                    v-if="rules.accessGate.enabled"
                    class="px-4 py-3.5 border-t-[0.5px] flex flex-col gap-3 rounded-b-[16px]"
                    :class="isDark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-white/45 border-[#0D72CB]/[0.10]'"
                    @click="regPreviewMode = 'access'"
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
                          @click="emit('open-allowlist-import')"
                          class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                          :class="isDark ? 'is-dark' : ''"
                        >
                          <Upload class="w-3 h-3 text-[#0D72CB]" />
                          <span>{{ allowlistStats.total > 0 ? t('replaceList') : t('uploadList') }}</span>
                        </button>
                        <button
                          type="button"
                          @click="emit('open-invited-list')"
                          class="text-[11.5px] font-medium px-2 py-1 cursor-pointer transition-colors"
                          :class="isDark ? 'text-[#76B8F1] hover:text-white' : 'text-[#0D72CB] hover:text-[#111111]'"
                        >
                          {{ t('viewList') }} →
                        </button>
                      </div>
                    </div>

                    <!-- Decline Modal Copy -->
                    <div class="grid grid-cols-1 sm:grid-cols-[190px_minmax(0,1fr)] gap-2.5">
                      <div class="flex flex-col gap-1">
                        <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('declineHeadline') }}</span>
                        <input
                          v-model="rules.accessGate.allowlistNotFoundTitle"
                          type="text"
                          @focus="regPreviewMode = 'access'"
                          placeholder="Not on Invited List"
                          :class="compactInputClass"
                        />
                      </div>
                      <div class="flex flex-col gap-1">
                        <span class="text-[11px] font-medium" :class="mutedTextClass">{{ t('declineSubtext') }}</span>
                        <input
                          v-model="rules.accessGate.allowlistNotFoundMessage"
                          type="text"
                          @focus="regPreviewMode = 'access'"
                          placeholder="Sorry, your details were not found on our invited guest list."
                          :class="compactInputClass"
                        />
                      </div>
                    </div>

                    <!-- Smart Sync Status Badges -->
                    <div class="flex flex-wrap items-center gap-2 text-[11px]">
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
                </RuleExpand>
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

                <RuleExpand>
                  <div
                    v-if="rules.duplicateGuard.enabled"
                    class="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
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
                        @click="rules.duplicateGuard.onDuplicate = 'return_existing'"
                        class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', rules.duplicateGuard.onDuplicate === 'return_existing' ? 'is-active' : '']"
                      >
                        {{ t('btnShowPass') }}
                      </button>
                      <button
                        type="button"
                        @click="rules.duplicateGuard.onDuplicate = 'block'"
                        class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', rules.duplicateGuard.onDuplicate === 'block' ? 'is-active' : '']"
                      >
                        {{ t('btnBlockEntry') }}
                      </button>
                    </div>
                  </div>
                </RuleExpand>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: Sticky Live Registration iPhone 17 Lavender Preview (Pure, context-driven, zero preset clutter) -->
          <aside class="flex flex-col items-center gap-2 xl:sticky xl:top-[68px] select-none">
            <div class="w-full max-w-[230px] px-0.5 flex items-center justify-between gap-2">
              <span :class="externalSectionTitleClass">{{ pick('Live Preview', 'Pratinjau Langsung') }}</span>
              <span class="text-[11px] font-medium" :class="regPreviewActive ? 'text-[#0D72CB]' : mutedTextClass">
                {{ regPreviewLabel }}
              </span>
            </div>

            <!-- Authentic iPhone 17 Lavender Hardware Frame with LIVE Campaign MobileArtboard -->
            <IPhone17LavenderFrame
              :scale="0.56"
              :dark="isDark"
              screen-bg="#F5F5F5"
            >
              <div class="relative w-[393px] h-[852px] flex flex-col overflow-hidden bg-[#F5F5F5]">
                <!-- Authentic iOS Status Bar + Dynamic Island (Exact TestFormModal Parity) -->
                <div class="sticky top-0 left-0 right-0 h-[46px] w-full bg-[#f5f5f5]/95 backdrop-blur-md z-40 flex items-center justify-between px-7 shrink-0 pointer-events-none select-none">
                  <span class="font-sans font-semibold text-[13px] text-black tracking-tight tabular-nums">9:41</span>
                  <div class="absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[28px] bg-black rounded-full flex items-center justify-between px-3 shadow-md">
                    <div class="size-2.5 rounded-full bg-[#0a0a14] border border-[#1e1e2d] relative flex items-center justify-center">
                      <div class="size-1 rounded-full bg-[#2e3a59]/70" />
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
                    <div class="w-[20px] h-[10px] rounded-[3px] border border-black/80 p-[1px] flex items-center relative ml-0.5">
                      <div class="h-full w-full bg-black rounded-[1.5px]" />
                      <div class="absolute -right-[3px] top-1/2 -translate-y-1/2 w-[2px] h-[4px] bg-black/80 rounded-r-[1px]" />
                    </div>
                  </div>
                </div>

                <!-- Real Live Campaign Page Widgets (MobileArtboard) -->
                <div class="relative flex-1 min-h-0 w-[393px] overflow-hidden pointer-events-none">
                  <MobileArtboard
                    v-if="previewCampaignPage"
                    :key="`reg-preview-${previewCampaignPage.id}-${regPreviewMode}`"
                    :page="previewCampaignPage"
                    :page-index="previewCampaignPageIndex"
                    :is-selected="false"
                    :is-mini-preview="true"
                    :is-preview-modal="true"
                    class="w-[393px] h-[806px]"
                  />
                  <div
                    v-else
                    class="w-full h-full flex items-center justify-center text-[13px] text-neutral-400"
                  >
                    {{ pick('Design your page in Studio to preview', 'Desain halaman di Studio untuk pratinjau') }}
                  </div>
                </div>

                <!-- Official 707 Sticky Bottom Modal Overlay — ONLY shown when the active rule is ON, 100% solid opaque (zero bleed-through!) -->
                <Transition name="apple-bottom-sheet">
                  <div
                    v-if="regPreviewActive"
                    class="absolute inset-0 z-30 flex flex-col justify-end pointer-events-none"
                  >
                    <!-- Full-bleed Scrim covering entire screen including bottom CTA -->
                    <div class="absolute inset-0 bg-black/45" />

                    <!-- Invite-Only Decline Modal -->
                    <div
                      v-if="regPreviewMode === 'access'"
                      class="relative z-10 w-full bg-white text-black rounded-t-[24px] shadow-[0px_-12px_40px_rgba(0,0,0,0.22)] px-[24px] pt-[24px] pb-[36px] text-left flex flex-col gap-4"
                    >
                      <div class="flex flex-col gap-1.5">
                        <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0D72CB] font-semibold">
                          {{ pick('INVITE ONLY', 'KHUSUS UNDANGAN') }}
                        </span>
                        <h2 class="font-707 font-medium text-[19px] leading-[24px] text-black tracking-tight">
                          {{ rules.accessGate.allowlistNotFoundTitle?.trim() || 'Not on Invited List' }}
                        </h2>
                        <p class="font-707 text-[13px] leading-[19px] text-neutral-600">
                          {{ rules.accessGate.allowlistNotFoundMessage?.trim() || 'Sorry, your details were not found on our invited guest list.' }}
                        </p>
                      </div>
                      <div class="bg-[#111111] text-white w-full h-[46px] flex items-center justify-center font-707 font-medium text-[12.5px] tracking-wider uppercase">
                        {{ pick('TRY AGAIN', 'COBA LAGI') }}
                      </div>
                    </div>

                    <!-- Availability (Before Open / After Close / Paused) Modal -->
                    <div
                      v-else
                      class="relative z-10 w-full bg-white text-black rounded-t-[24px] shadow-[0px_-12px_40px_rgba(0,0,0,0.22)] px-[24px] pt-[24px] pb-[36px] text-left flex flex-col gap-3.5"
                    >
                      <div class="flex flex-col gap-1.5">
                        <span
                          v-if="availabilityPreview.badge"
                          class="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0D72CB] font-semibold truncate"
                        >
                          {{ availabilityPreview.badge }}
                        </span>
                        <h2 class="font-707 font-medium text-[19px] leading-[24px] text-black tracking-tight">
                          {{ availabilityPreview.title }}
                        </h2>
                        <p class="font-707 text-[13px] leading-[19px] text-neutral-600">
                          {{ availabilityPreview.message }}
                        </p>
                      </div>
                      <p class="font-707 text-[11.5px] leading-[16px] text-neutral-400 pt-3 border-t-[0.5px] border-black/10">
                        {{ availabilityPreview.footer }}
                      </p>
                    </div>
                  </div>
                </Transition>

                <!-- Authentic iOS Home Bar Indicator -->
                <div class="pointer-events-none absolute bottom-[8px] left-1/2 -translate-x-1/2 w-[134px] h-[4.5px] bg-black/55 rounded-full z-40" />
              </div>
            </IPhone17LavenderFrame>
          </aside>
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

            <RuleExpand>
              <div
                v-if="rules.capacity.enabled"
                class="px-4 py-3.5 flex flex-col gap-3.5 rounded-b-[16px]"
                :class="isDark ? 'bg-white/[0.015]' : 'bg-[#FAFAFB]/75'"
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
                          class="no-spinner w-[56px] bg-transparent border-none text-center text-[12.5px] font-medium tabular-nums outline-none"
                          :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                        />
                        <button
                          type="button"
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
                          @click="rules.capacity.countUnit = 'entries'"
                          class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                          :class="[isDark ? 'is-dark' : '', rules.capacity.countUnit === 'entries' ? 'is-active' : '']"
                        >
                          {{ t('entries') }}
                        </button>
                        <button
                          type="button"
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
                        @click="rules.capacity.waitlistPromotion = 'manual'"
                        class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', rules.capacity.waitlistPromotion === 'manual' ? 'is-active' : '']"
                      >
                        {{ t('manual') }}
                      </button>
                      <button
                        type="button"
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
            </RuleExpand>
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

            <RuleExpand>
              <div
                v-if="rules.approval.enabled"
                class="flex flex-col divide-y-[0.5px]"
                :class="isDark ? 'divide-white/[0.07]' : 'divide-black/[0.06]'"
              >
                <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div class="min-w-0">
                    <div class="text-[12.5px] font-medium leading-snug">{{ t('onApproval') }}</div>
                    <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                      {{ rules.approval.dispatchMode === 'auto' ? t('onApprovalAutoHint') : t('onApprovalConfirmHint') }}
                    </div>
                  </div>
                  <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                    <button
                      type="button"
                      @click="rules.approval.dispatchMode = 'confirm'"
                      class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                      :class="[isDark ? 'is-dark' : '', rules.approval.dispatchMode === 'confirm' ? 'is-active' : '']"
                    >
                      {{ t('askFirst') }}
                    </button>
                    <button
                      type="button"
                      @click="rules.approval.dispatchMode = 'auto'"
                      class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                      :class="[isDark ? 'is-dark' : '', rules.approval.dispatchMode === 'auto' ? 'is-active' : '']"
                    >
                      {{ t('autoSendQr') }}
                    </button>
                  </div>
                </div>

                <div class="px-4 py-3 flex items-center justify-between gap-4">
                  <div class="min-w-0 flex-1">
                    <div class="text-[12.5px] font-medium leading-snug">{{ t('sendDeclinedTitle') }}</div>
                    <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                      {{ t('sendDeclinedSub') }}
                    </div>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      v-model="rules.approval.sendDeclinedEmail"
                      class="sr-only peer"
                    />
                    <div :class="toggleTrackClass" />
                  </label>
                </div>
              </div>
            </RuleExpand>
          </div>
        </div>
      </template>

      <!-- ============================================================ -->
      <!-- GROUP 3: DOOR & QUEUE (Unified 2-Column Apple Grouped Cards) -->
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

        <!-- Unified 2-Column Layout when embedded in 3-Tab Project Settings (Matches Campaign Info & Delivery 1:1) -->
        <div
          v-if="hideNav"
          class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-5 items-start"
        >
          <!-- LEFT COLUMN: Pass Entry Card + Capacity & Queue Card -->
          <div class="flex flex-col gap-5 min-w-0">
            <!-- Card 1: Pass Entry Mode -->
            <div class="flex flex-col gap-2">
              <div class="h-[30px] px-1 flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <span :class="externalSectionTitleClass">{{ pick('Pass Entry', 'Pemakaian Tiket QR') }}</span>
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
                <div class="p-3.5 flex flex-col gap-2.5">
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      v-for="mode in [
                        { id: 'single', label: t('scanSingle'), desc: pick('Scan once at the entrance.', 'Scan satu kali di pintu masuk.') },
                        { id: 'reentry', label: t('scanReentry'), desc: pick('Scan out and come back in.', 'Bisa keluar dan masuk lagi.') },
                        { id: 'daily', label: t('scanDaily'), desc: pick('One check-in per event day.', 'Sekali masuk per hari acara.') }
                      ]"
                      :key="mode.id"
                      type="button"
                      @click="rules.door.scanMode = mode.id as any; doorPreviewTab = 'entry'"
                      class="p-3 rounded-[12px] border text-left transition-all duration-150 cursor-pointer apple-press flex flex-col gap-1.5"
                      :class="rules.door.scanMode === mode.id
                        ? (isDark
                          ? 'bg-[#0D72CB]/[0.14] border-[#0D72CB]/75 text-white'
                          : 'bg-[#0D72CB]/[0.05] border-[#0D72CB] text-[#111111]')
                        : (isDark
                          ? 'bg-white/[0.025] border-white/[0.08] text-white/80 hover:border-white/[0.16]'
                          : 'bg-[#FAFAFB] border-black/[0.07] text-[#18181b] hover:border-black/[0.16]')"
                    >
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-[12.5px] font-semibold leading-snug">{{ mode.label }}</span>
                        <span
                          class="size-4 rounded-full flex items-center justify-center shrink-0 transition-all"
                          :class="rules.door.scanMode === mode.id
                            ? 'bg-[#0D72CB] text-white'
                            : (isDark ? 'border border-white/20' : 'border border-black/15')"
                        >
                          <Check v-if="rules.door.scanMode === mode.id" class="w-2.5 h-2.5 stroke-[2.75]" />
                        </span>
                      </div>
                      <span class="text-[11px] leading-snug" :class="mutedTextClass">{{ mode.desc }}</span>
                    </button>
                  </div>
                </div>
                <div class="px-4 py-2.5 flex items-center gap-2 text-[11px]" :class="mutedTextClass">
                  <Check class="w-3 h-3 shrink-0 text-[#0D72CB]" />
                  <span>{{ t('autoDoorNote') }}</span>
                </div>
              </div>
            </div>

            <!-- Card 1b: Scanner & Exit Flow (Global for all campaigns — Counter Redeem / Smart Door / Separate Gates) -->
            <div class="flex flex-col gap-2">
              <div :class="externalSectionHeaderClass">
                <span :class="externalSectionTitleClass">{{ pick('Scanner & Exit Flow', 'Alur Scanner & Keluar') }}</span>
              </div>

              <div :class="groupedCardClass">
                <div class="p-3.5 flex flex-col gap-2.5">
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      v-for="flow in [
                        { id: 'counter_redeem', label: pick('Counter Redeem', 'Counter / 1-Scan'), desc: pick('1 scan logs check-in & exit together. Ideal for F&B counters.', '1 scan catat masuk & keluar sekaligus. Ideal untuk booth F&B.') },
                        { id: 'smart_single', label: pick('Smart Single Door', '1 Pintu Pintar'), desc: pick('1 tablet auto-detects Check-In first, then Check-Out on rescan.', '1 tablet otomatis deteksi Masuk dulu, lalu Keluar saat scan ulang.') },
                        { id: 'service_dropoff', label: pick('Drop-Off & Pickup (Engraving)', 'Drop-Off & Ambil (Ukir)'), desc: pick('Scan #1 logs Drop-Off / In Progress, mark Ready for Pickup, then Scan #2 ends queue.', 'Scan #1 catat Serah Barang / Diproses, tandai Siap Diambil, Scan #2 akhiri antrean.') },
                        { id: 'service_line', label: pick('Engraving Line (1-Host + Self-Done)', 'Antrean Ukir (1-Host + Tamu Selesai)'), desc: pick('1 host scans line entry QR; customer shows Order Modal to engraver & slides Done when finished.', '1 host scan QR masuk barisan; tamu buka Detail Pesanan ke engraver & geser Selesai.') },
                        { id: 'separate', label: pick('Entry & Exit Gates', 'Pintu Masuk & Keluar'), desc: pick('Separate Entrance & Exit scanners to track guests inside.', 'Scanner Masuk & Keluar terpisah untuk pantau jumlah di dalam.') }
                      ]"
                      :key="flow.id"
                      type="button"
                      @click="rules.door.doorFlowMode = flow.id as any; doorPreviewTab = 'entry'"
                      class="p-3 rounded-[12px] border text-left transition-all duration-150 cursor-pointer apple-press flex flex-col gap-1.5"
                      :class="(rules.door.doorFlowMode || 'separate') === flow.id
                        ? (isDark
                          ? 'bg-[#0D72CB]/[0.14] border-[#0D72CB]/75 text-white'
                          : 'bg-[#0D72CB]/[0.05] border-[#0D72CB] text-[#111111]')
                        : (isDark
                          ? 'bg-white/[0.025] border-white/[0.08] text-white/80 hover:border-white/[0.16]'
                          : 'bg-[#FAFAFB] border-black/[0.07] text-[#18181b] hover:border-black/[0.16]')"
                    >
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-[12.5px] font-semibold leading-snug">{{ flow.label }}</span>
                        <span
                          class="size-4 rounded-full flex items-center justify-center shrink-0 transition-all"
                          :class="(rules.door.doorFlowMode || 'separate') === flow.id
                            ? 'bg-[#0D72CB] text-white'
                            : (isDark ? 'border border-white/20' : 'border border-black/15')"
                        >
                          <Check v-if="(rules.door.doorFlowMode || 'separate') === flow.id" class="w-2.5 h-2.5 stroke-[2.75]" />
                        </span>
                      </div>
                      <span class="text-[11px] leading-snug" :class="mutedTextClass">{{ flow.desc }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Card 1c: Time-Slot Entry Enforcement (Auto-active when campaign uses TimeSlotPicker) -->
            <div class="flex flex-col gap-2">
              <div :class="externalSectionHeaderClass">
                <span :class="externalSectionTitleClass">{{ pick('Time-Slot Entry Window', 'Jendela Waktu Slot Masuk') }}</span>
              </div>

              <div :class="groupedCardClass">
                <div class="px-4 py-3.5 flex flex-col gap-3">
                  <div class="flex items-center justify-between gap-4">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-[13px] font-medium leading-snug">{{ pick('Strict Time-Slot Validation', 'Validasi Jam Slot Ketat') }}</span>
                        <span
                          v-if="rules.door.strictTimeSlot !== false"
                          class="px-2 py-0.5 rounded-full text-[10.5px] font-semibold tabular-nums"
                          :class="isDark ? 'bg-[#0D72CB]/20 text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                        >
                          -{{ rules.door.slotEarlyGraceMinutes ?? 30 }}m
                        </span>
                      </div>
                      <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                        {{ pick('Validate guest QR against their booked 1-hour entry slot & track each slot individually (supports up to 4 slots/day on 1 QR).', 'Validasi QR tamu sesuai jam slot yang dipesan & lacak per slot secara terpisah (mendukung hingga 4 slot/hari pada 1 QR).') }}
                      </div>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        :checked="rules.door.strictTimeSlot !== false"
                        @change="rules.door.strictTimeSlot = ($event.target as HTMLInputElement).checked"
                        class="sr-only peer"
                      />
                      <div :class="toggleTrackClass" />
                    </label>
                  </div>

                  <RuleExpand>
                    <div v-if="rules.door.strictTimeSlot !== false" class="flex flex-col gap-3 pt-1 border-t" :class="isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'">
                      <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <span class="text-[12px] font-medium" :class="mutedTextClass">{{ pick('Early check-in opens before slot', 'Check-in dibuka lebih awal') }}</span>
                        <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                          <button
                            v-for="mins in [0, 15, 30, 45, 60]"
                            :key="mins"
                            type="button"
                            @click="rules.door.slotEarlyGraceMinutes = mins"
                            class="studio-segmented-tab h-[26px] px-2.5 text-[11px] cursor-pointer tabular-nums"
                            :class="[isDark ? 'is-dark' : '', (rules.door.slotEarlyGraceMinutes ?? 30) === mins ? 'is-active' : '']"
                          >
                            {{ mins === 0 ? pick('Exact', 'Tepat') : `${mins}m` }}
                          </button>
                        </div>
                      </div>

                      <div class="flex items-center justify-between gap-4">
                        <div class="min-w-0 flex-1">
                          <span class="text-[12px] font-medium">{{ pick('Allow late entry until slot ends', 'Izinkan masuk terlambat sampai sesi berakhir') }}</span>
                          <div class="text-[11px] leading-snug" :class="mutedTextClass">
                            {{ pick('Late guests can still enter during their booked hour with remaining time (no extension).', 'Tamu terlambat tetap bisa masuk selama slot masih berjalan tanpa perpanjangan waktu.') }}
                          </div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            :checked="rules.door.slotAllowLateUntilEnd !== false"
                            @change="rules.door.slotAllowLateUntilEnd = ($event.target as HTMLInputElement).checked"
                            class="sr-only peer"
                          />
                          <div :class="toggleTrackClass" />
                        </label>
                      </div>
                    </div>
                  </RuleExpand>
                </div>
              </div>
            </div>

            <!-- Card 2: Capacity & Queue Numbers -->
            <div class="flex flex-col gap-2">
              <div :class="externalSectionHeaderClass">
                <span :class="externalSectionTitleClass">{{ pick('Capacity & Queue', 'Kapasitas & Antrean') }}</span>
              </div>

              <div :class="groupedCardClass">
                <!-- Room Capacity Limit -->
                <div class="px-4 py-3.5 flex flex-col gap-3">
                  <div class="flex items-center justify-between gap-4">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-[13px] font-medium leading-snug">{{ pick('Room Capacity Limit', 'Batas Kapasitas Ruangan') }}</span>
                        <span
                          v-if="rules.door.venueCapEnabled"
                          class="px-2 py-0.5 rounded-full text-[10.5px] font-semibold tabular-nums"
                          :class="isDark ? 'bg-[#0D72CB]/20 text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                        >
                          {{ rules.door.maxInside }} {{ pick('guests', 'tamu') }}
                        </span>
                      </div>
                      <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                        {{ rules.door.venueCapEnabled
                          ? pick('Pause entry when the room is full — guests scan out to free up spots.', 'Tahan pintu masuk saat ruangan penuh — tamu scan keluar untuk buka slot.')
                          : pick('No room limit — let everyone with a valid pass walk in.', 'Tanpa batas ruangan — semua tamu dengan tiket sah boleh masuk.') }}
                      </div>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        v-model="rules.door.venueCapEnabled"
                        @change="doorPreviewTab = 'crowd'"
                        class="sr-only peer"
                      />
                      <div :class="toggleTrackClass" />
                    </label>
                  </div>

                  <RuleExpand>
                    <div v-if="rules.door.venueCapEnabled" class="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span class="text-[12px] font-medium" :class="mutedTextClass">{{ pick('Max inside', 'Maks. di dalam') }}</span>
                      <div class="flex items-center gap-2">
                        <div class="inline-flex items-center rounded-full border-[0.5px] p-0.5" :class="isDark ? 'border-white/[0.12] bg-white/[0.04]' : 'border-black/[0.10] bg-white'">
                          <button type="button" @click="stepRoomCap(-10)" class="size-7 rounded-full flex items-center justify-center cursor-pointer transition-colors" :class="isDark ? 'hover:bg-white/10' : 'hover:bg-black/[0.06]'">
                            <Minus class="w-3.5 h-3.5" />
                          </button>
                          <input
                            v-model.number="rules.door.maxInside"
                            type="number"
                            min="1"
                            max="50000"
                            class="w-16 text-center text-[13px] font-semibold tabular-nums bg-transparent outline-none"
                          />
                          <button type="button" @click="stepRoomCap(10)" class="size-7 rounded-full flex items-center justify-center cursor-pointer transition-colors" :class="isDark ? 'hover:bg-white/10' : 'hover:bg-black/[0.06]'">
                            <Plus class="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                          <button type="button" @click="rules.door.countBy = 'pax'" class="studio-segmented-tab h-[26px] px-2.5 text-[11px] cursor-pointer" :class="[isDark ? 'is-dark' : '', rules.door.countBy === 'pax' ? 'is-active' : '']">{{ t('pax') }}</button>
                          <button type="button" @click="rules.door.countBy = 'passes'" class="studio-segmented-tab h-[26px] px-2.5 text-[11px] cursor-pointer" :class="[isDark ? 'is-dark' : '', rules.door.countBy === 'passes' ? 'is-active' : '']">{{ t('passes') }}</button>
                        </div>
                      </div>
                    </div>
                  </RuleExpand>
                </div>

                <!-- Queue Numbers -->
                <div class="px-4 py-3.5 flex flex-col gap-3">
                  <div class="flex items-center justify-between gap-4">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-[13px] font-medium leading-snug">{{ pick('Queue Numbers', 'Nomor Antrean') }}</span>
                        <span
                          v-if="rules.queue.enabled"
                          class="px-2 py-0.5 rounded-full text-[10.5px] font-semibold"
                          :class="isDark ? 'bg-[#0D72CB]/20 text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                        >
                          {{ rules.queue.autoAdvanceOnScan ? pick('Auto-Call', 'Panggil Otomatis') : pick('Manual Call', 'Panggil Manual') }}
                        </span>
                      </div>
                      <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                        {{ rules.queue.enabled
                          ? pick('Give each guest a numbered turn (#1, #2, #3) and call them via Door Scanner.', 'Beri nomor urut (#1, #2, #3) dan panggil giliran lewat Door Scanner.')
                          : pick('Off — guests walk straight in without waiting for a queue number.', 'Nonaktif — tamu langsung masuk tanpa menunggu nomor antrean.') }}
                      </div>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        v-model="rules.queue.enabled"
                        @change="doorPreviewTab = 'crowd'"
                        class="sr-only peer"
                      />
                      <div :class="toggleTrackClass" />
                    </label>
                  </div>

                  <RuleExpand>
                    <div v-if="rules.queue.enabled" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <!-- Calling Mode -->
                      <div class="p-3 rounded-[12px] border-[0.5px] flex flex-col gap-2" :class="isDark ? 'bg-white/[0.025] border-white/[0.08]' : 'bg-[#FAFAFB] border-black/[0.07]'">
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-[11.5px] font-semibold">{{ pick('Calling Mode', 'Cara Panggil') }}</span>
                          <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                            <button type="button" @click="rules.queue.autoAdvanceOnScan = true" class="studio-segmented-tab h-[24px] px-2 text-[10.5px] cursor-pointer" :class="[isDark ? 'is-dark' : '', rules.queue.autoAdvanceOnScan ? 'is-active' : '']">{{ pick('Auto', 'Otomatis') }}</button>
                            <button type="button" @click="rules.queue.autoAdvanceOnScan = false" class="studio-segmented-tab h-[24px] px-2 text-[10.5px] cursor-pointer" :class="[isDark ? 'is-dark' : '', !rules.queue.autoAdvanceOnScan ? 'is-active' : '']">{{ pick('Manual', 'Manual') }}</button>
                          </div>
                        </div>
                        <p class="text-[10.5px] leading-snug" :class="mutedTextClass">
                          {{ rules.queue.autoAdvanceOnScan ? pick('Calls next number on every door scan.', 'Otomatis panggil nomor berikutnya saat scan.') : pick('Staff tap Call Next on the scanner.', 'Staf tekan Panggil di scanner.') }}
                        </p>
                      </div>

                      <!-- Numbering -->
                      <div class="p-3 rounded-[12px] border-[0.5px] flex flex-col gap-2" :class="isDark ? 'bg-white/[0.025] border-white/[0.08]' : 'bg-[#FAFAFB] border-black/[0.07]'">
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-[11.5px] font-semibold">{{ pick('Numbering', 'Penomoran') }}</span>
                          <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                            <button type="button" @click="rules.queue.numberingMode = 'continuous'" class="studio-segmented-tab h-[24px] px-2 text-[10.5px] cursor-pointer" :class="[isDark ? 'is-dark' : '', rules.queue.numberingMode === 'continuous' ? 'is-active' : '']">{{ pick('Continuous', 'Lanjut') }}</button>
                            <button type="button" @click="rules.queue.numberingMode = 'daily_reset'" class="studio-segmented-tab h-[24px] px-2 text-[10.5px] cursor-pointer" :class="[isDark ? 'is-dark' : '', rules.queue.numberingMode === 'daily_reset' ? 'is-active' : '']">{{ pick('Daily', 'Harian') }}</button>
                          </div>
                        </div>
                        <p class="text-[10.5px] leading-snug" :class="mutedTextClass">
                          {{ rules.queue.numberingMode === 'daily_reset' ? pick('Restarts from #1 every day.', 'Mulai ulang dari #1 setiap hari.') : pick('Keeps counting across event days.', 'Terus berlanjut sepanjang acara.') }}
                        </p>
                      </div>

                      <!-- Heads-Up Alert -->
                      <div class="p-3 rounded-[12px] border-[0.5px] flex items-center justify-between gap-2" :class="isDark ? 'bg-white/[0.025] border-white/[0.08]' : 'bg-[#FAFAFB] border-black/[0.07]'">
                        <div class="min-w-0">
                          <span class="text-[11.5px] font-semibold block">{{ pick('Heads-Up Alert', 'Info Giliran') }}</span>
                          <span class="text-[10.5px] block" :class="mutedTextClass">{{ pick('{n} ahead', '{n} sebelum', { n: rules.queue.notifyThreshold }) }}</span>
                        </div>
                        <div class="inline-flex items-center rounded-full border-[0.5px] p-0.5 shrink-0" :class="isDark ? 'border-white/[0.12] bg-white/[0.04]' : 'border-black/[0.10] bg-white'">
                          <button type="button" @click="rules.queue.notifyThreshold = Math.max(1, (rules.queue.notifyThreshold || 1) - 1)" class="size-6 rounded-full flex items-center justify-center cursor-pointer" :class="isDark ? 'hover:bg-white/10' : 'hover:bg-black/[0.06]'"><Minus class="w-3 h-3" /></button>
                          <input v-model.number="rules.queue.notifyThreshold" type="number" min="1" max="100" class="w-8 text-center text-[12px] font-semibold tabular-nums bg-transparent outline-none" />
                          <button type="button" @click="rules.queue.notifyThreshold = Math.min(100, (rules.queue.notifyThreshold || 1) + 1)" class="size-6 rounded-full flex items-center justify-center cursor-pointer" :class="isDark ? 'hover:bg-white/10' : 'hover:bg-black/[0.06]'"><Plus class="w-3 h-3" /></button>
                        </div>
                      </div>

                      <!-- Missed Turn Grace + Rejoin -->
                      <div class="p-3 rounded-[12px] border-[0.5px] flex flex-col gap-2" :class="isDark ? 'bg-white/[0.025] border-white/[0.08]' : 'bg-[#FAFAFB] border-black/[0.07]'">
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-[11.5px] font-semibold">{{ pick('Missed Grace', 'Batas Lewat') }}</span>
                          <div class="inline-flex items-center rounded-full border-[0.5px] p-0.5 shrink-0" :class="isDark ? 'border-white/[0.12] bg-white/[0.04]' : 'border-black/[0.10] bg-white'">
                            <button type="button" @click="rules.queue.skippedTolerance = Math.max(1, (rules.queue.skippedTolerance || 1) - 1)" class="size-6 rounded-full flex items-center justify-center cursor-pointer" :class="isDark ? 'hover:bg-white/10' : 'hover:bg-black/[0.06]'"><Minus class="w-3 h-3" /></button>
                            <input v-model.number="rules.queue.skippedTolerance" type="number" min="1" max="50" class="w-8 text-center text-[12px] font-semibold tabular-nums bg-transparent outline-none" />
                            <button type="button" @click="rules.queue.skippedTolerance = Math.min(50, (rules.queue.skippedTolerance || 1) + 1)" class="size-6 rounded-full flex items-center justify-center cursor-pointer" :class="isDark ? 'hover:bg-white/10' : 'hover:bg-black/[0.06]'"><Plus class="w-3 h-3" /></button>
                          </div>
                        </div>
                        <label class="flex items-center justify-between gap-2 cursor-pointer pt-0.5">
                          <span class="text-[10.5px]" :class="mutedTextClass">{{ pick('Allow rejoin queue', 'Boleh antre ulang') }}</span>
                          <input type="checkbox" v-model="rules.queue.allowSelfRequeue" class="accent-[#0D72CB] cursor-pointer" />
                        </label>
                      </div>
                    </div>
                  </RuleExpand>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: Sticky Live iPad Scanner Preview Card -->
          <div class="flex flex-col gap-2 min-w-0 lg:sticky lg:top-0">
            <div class="h-[30px] px-1 flex items-center justify-between gap-2">
              <span :class="externalSectionTitleClass">{{ pick('Live Scanner Preview', 'Pratinjau Scanner') }}</span>
              <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
                <button
                  type="button"
                  @click="doorPreviewTab = 'entry'"
                  class="studio-segmented-tab h-[24px] px-2.5 text-[11px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', doorPreviewTab === 'entry' ? 'is-active' : '']"
                >
                  {{ pick('Entry', 'Masuk') }}
                </button>
                <button
                  type="button"
                  @click="doorPreviewTab = 'crowd'"
                  class="studio-segmented-tab h-[24px] px-2.5 text-[11px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', doorPreviewTab === 'crowd' ? 'is-active' : '']"
                >
                  {{ pick('Crowd', 'Antrean') }}
                </button>
              </div>
            </div>
            <div
              class="rounded-[16px] border-[0.5px] p-4 flex flex-col items-center justify-center gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              :class="isDark ? 'bg-[#232323] border-white/[0.09]' : 'bg-white border-black/[0.08]'"
            >
              <DoorScannerMiniPreview
                :rules="rules"
                :focus-tab="doorPreviewTab"
                :dark="isDark"
              />
            </div>
          </div>
        </div>

        <div v-else class="flex flex-col gap-2">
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

          <!-- Unified Enlarged Apple Preview + Focused Interactive Tabs Card -->
          <div :class="groupedCardClass">
            <!-- Top Stage: Generous Interactive Landscape iPad Preview + Centered Preview Tabs -->
            <div
              class="px-4 sm:px-6 pt-6 pb-4 flex flex-col items-center gap-4 rounded-t-[16px]"
              :class="isDark ? 'bg-white/[0.02]' : 'bg-[#F6F6F8]/80'"
            >
              <DoorScannerMiniPreview
                :rules="rules"
                :focus-tab="doorPreviewTab"
                :dark="isDark"
              />

              <!-- Centered 2-Tab Apple Segmented Preview Picker -->
              <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
                <button
                  type="button"
                  @click="doorPreviewTab = 'entry'"
                  class="studio-segmented-tab h-[30px] px-4 text-[12px] inline-flex items-center gap-1.5 cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', doorPreviewTab === 'entry' ? 'is-active' : '']"
                >
                  <span>{{ pick('Pass Entry', 'Tiket QR') }}</span>
                </button>
                <button
                  type="button"
                  @click="doorPreviewTab = 'crowd'"
                  class="studio-segmented-tab h-[30px] px-4 text-[12px] inline-flex items-center gap-1.5 cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', doorPreviewTab === 'crowd' ? 'is-active' : '']"
                >
                  <span>{{ pick('Capacity & Queue', 'Kapasitas & Antrean') }}</span>
                  <span
                    v-if="rules.door.venueCapEnabled || rules.queue.enabled"
                    class="size-[5px] rounded-full bg-[#0D72CB]"
                  />
                </button>
              </div>
            </div>

            <!-- Active Tab 1: Pass Entry (3 Spacious Tactile Cards) -->
            <div v-if="doorPreviewTab === 'entry'" class="p-4 flex flex-col gap-3">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  v-for="mode in [
                    {
                      id: 'single',
                      label: t('scanSingle'),
                      desc: pick('Scan once at the entrance.', 'Scan satu kali di pintu masuk.')
                    },
                    {
                      id: 'reentry',
                      label: t('scanReentry'),
                      desc: pick('Scan out and come back in.', 'Bisa keluar dan masuk lagi.')
                    },
                    {
                      id: 'daily',
                      label: t('scanDaily'),
                      desc: pick('One check-in per event day.', 'Sekali masuk per hari acara.')
                    }
                  ]"
                  :key="mode.id"
                  type="button"
                  @click="rules.door.scanMode = mode.id as any"
                  class="p-3 rounded-[12px] border text-left transition-all duration-150 cursor-pointer apple-press flex flex-col gap-1.5"
                  :class="rules.door.scanMode === mode.id
                    ? (isDark
                      ? 'bg-[#0D72CB]/[0.14] border-[#0D72CB]/75 text-white'
                      : 'bg-[#0D72CB]/[0.05] border-[#0D72CB] text-[#111111]')
                    : (isDark
                      ? 'bg-white/[0.025] border-white/[0.08] text-white/80 hover:border-white/[0.16]'
                      : 'bg-[#FAFAFB] border-black/[0.07] text-[#18181b] hover:border-black/[0.16]')"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[12.5px] font-semibold leading-snug">{{ mode.label }}</span>
                    <span
                      class="size-4 rounded-full flex items-center justify-center shrink-0 transition-all"
                      :class="rules.door.scanMode === mode.id
                        ? 'bg-[#0D72CB] text-white'
                        : (isDark ? 'border border-white/20' : 'border border-black/15')"
                    >
                      <Check v-if="rules.door.scanMode === mode.id" class="w-2.5 h-2.5 stroke-[2.75]" />
                    </span>
                  </div>
                  <span class="text-[11px] leading-snug" :class="mutedTextClass">
                    {{ mode.desc }}
                  </span>
                </button>
              </div>

              <!-- Global Scanner & Exit Flow Selector (Works for any campaign) -->
              <div class="pt-3 border-t-[0.5px] flex flex-col gap-2" :class="isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'">
                <span class="text-[11px] font-medium uppercase tracking-[0.04em]" :class="mutedTextClass">
                  {{ pick('Scanner & Exit Flow', 'Alur Scanner & Keluar') }}
                </span>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <button
                    v-for="flow in [
                      {
                        id: 'counter_redeem',
                        label: pick('Counter Redeem', 'Counter / 1-Scan'),
                        desc: pick('1 scan logs check-in & exit together. No exit gate needed.', '1 scan catat masuk & keluar sekaligus. Tanpa pintu keluar.')
                      },
                      {
                        id: 'smart_single',
                        label: pick('Smart Single Door', '1 Pintu Pintar'),
                        desc: pick('Auto-switches Check-In → Check-Out on the same device.', 'Otomatis ubah Masuk → Keluar di perangkat yang sama.')
                      },
                      {
                        id: 'service_dropoff',
                        label: pick('Drop-Off & Pickup (Engraving)', 'Drop-Off & Ambil (Ukir)'),
                        desc: pick('Scan #1 Drop-Off → Mark Ready → Scan #2 Pickup & end queue.', 'Scan #1 Drop-Off → Siap Ambil → Scan #2 Ambil & akhiri antrean.')
                      },
                      {
                        id: 'service_line',
                        label: pick('Engraving Line (1-Host + Self-Done)', 'Antrean Ukir (1-Host + Tamu Selesai)'),
                        desc: pick('1 host scans line QR → customer shows Order Modal & slides Done.', '1 host scan QR barisan → tamu tunjukkan Pesanan & geser Selesai.')
                      },
                      {
                        id: 'separate',
                        label: pick('Entry & Exit Gates', 'Pintu Masuk & Keluar'),
                        desc: pick('Separate Entrance & Exit gate scanners.', 'Scanner pintu Masuk & Keluar terpisah.')
                      }
                    ]"
                    :key="flow.id"
                    type="button"
                    @click="rules.door.doorFlowMode = flow.id as any"
                    class="p-3 rounded-[12px] border text-left transition-all duration-150 cursor-pointer apple-press flex flex-col gap-1.5"
                    :class="(rules.door.doorFlowMode || 'separate') === flow.id
                      ? (isDark
                        ? 'bg-[#0D72CB]/[0.14] border-[#0D72CB]/75 text-white'
                        : 'bg-[#0D72CB]/[0.05] border-[#0D72CB] text-[#111111]')
                      : (isDark
                        ? 'bg-white/[0.025] border-white/[0.08] text-white/80 hover:border-white/[0.16]'
                        : 'bg-[#FAFAFB] border-black/[0.07] text-[#18181b] hover:border-black/[0.16]')"
                  >
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[12.5px] font-semibold leading-snug">{{ flow.label }}</span>
                      <span
                        class="size-4 rounded-full flex items-center justify-center shrink-0 transition-all"
                        :class="(rules.door.doorFlowMode || 'separate') === flow.id
                          ? 'bg-[#0D72CB] text-white'
                          : (isDark ? 'border border-white/20' : 'border border-black/15')"
                      >
                        <Check v-if="(rules.door.doorFlowMode || 'separate') === flow.id" class="w-2.5 h-2.5 stroke-[2.75]" />
                      </span>
                    </div>
                    <span class="text-[11px] leading-snug" :class="mutedTextClass">
                      {{ flow.desc }}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Active Tab 2: Capacity & Queue (Merged, Clean & Independent Switches) -->
            <div
              v-else
              class="flex flex-col divide-y-[0.5px]"
              :class="isDark ? 'divide-white/[0.07]' : 'divide-black/[0.06]'"
            >
              <!-- Section 1: Room Capacity Limit (Single compact row with inline stepper when ON) -->
              <div class="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[13px] font-medium leading-snug">{{ t('roomCapTitle') }}</span>
                    <span v-if="rules.door.venueCapEnabled" :class="heroActivePillClass">
                      {{ rules.door.maxInside }} {{ pick('guests', 'tamu') }}
                    </span>
                  </div>
                  <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                    {{ t('roomCapSub') }}
                  </div>
                </div>

                <div class="flex items-center gap-2.5 shrink-0">
                  <div
                    v-if="rules.door.venueCapEnabled"
                    class="inline-flex items-center h-[30px] rounded-[9px] p-0.5 border-[0.5px] animate-apple-pop"
                    :class="isDark ? 'bg-white/[0.06] border-transparent' : 'bg-[#F4F4F6] border-black/[0.07]'"
                  >
                    <button
                      type="button"
                      @click="stepRoomCap(-10)"
                      class="size-[24px] rounded-[7px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                      :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                    >
                      <Minus class="w-3 h-3" />
                    </button>
                    <input
                      v-model.number="rules.door.maxInside"
                      type="number"
                      min="1"
                      max="10000"
                      class="no-spinner w-[48px] bg-transparent border-none text-center text-[12px] font-semibold tabular-nums outline-none"
                      :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                    />
                    <button
                      type="button"
                      @click="stepRoomCap(10)"
                      class="size-[24px] rounded-[7px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                      :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-white'"
                    >
                      <Plus class="w-3 h-3" />
                    </button>
                  </div>

                  <label class="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      v-model="rules.door.venueCapEnabled"
                      class="sr-only peer"
                    />
                    <div :class="toggleTrackClass" />
                  </label>
                </div>
              </div>

              <!-- Section 2: Queue Numbers (Master Toggle + Spacious 2x2 Setup Grid) -->
              <div class="flex flex-col">
                <div class="px-4 py-3.5 flex items-center justify-between gap-4">
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="text-[13px] font-medium leading-snug">{{ pick('Queue Numbers', 'Nomor Antrean') }}</span>
                      <span v-if="rules.queue.enabled" :class="heroActivePillClass">
                        {{ rules.queue.autoAdvanceOnScan ? pick('Auto-Call', 'Panggil Otomatis') : pick('Manual Call', 'Panggil Manual') }}
                      </span>
                    </div>
                    <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                      {{
                        pick(
                          'Assign each guest a turn number (#1, #2…) and notify them when it’s their turn.',
                          'Beri setiap tamu nomor antrean (#1, #2…) dan kirim info otomatis saat gilirannya tiba.'
                        )
                      }}
                    </div>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      v-model="rules.queue.enabled"
                      class="sr-only peer"
                    />
                    <div :class="toggleTrackClass" />
                  </label>
                </div>

                <!-- 2x2 Interactive Queue Setup Cards (Only expands when Queue Numbers is ON) -->
                <RuleExpand>
                  <div v-if="rules.queue.enabled" class="px-4 pb-4 pt-0.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <!-- Card 1: Calling Mode (Auto vs Manual) -->
                    <div
                      class="p-3.5 rounded-[13px] border-[0.5px] flex flex-col justify-between gap-2.5"
                      :class="isDark ? 'bg-white/[0.025] border-white/[0.08]' : 'bg-[#FAFAFB] border-black/[0.07]'"
                    >
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-[12px] font-semibold leading-snug">
                          {{ pick('Calling Mode', 'Cara Panggil') }}
                        </span>
                        <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                          <button
                            type="button"
                            @click="rules.queue.autoAdvanceOnScan = true"
                            class="studio-segmented-tab h-[24px] px-2.5 text-[11px] cursor-pointer"
                            :class="[isDark ? 'is-dark' : '', rules.queue.autoAdvanceOnScan ? 'is-active' : '']"
                          >
                            {{ pick('Auto', 'Otomatis') }}
                          </button>
                          <button
                            type="button"
                            @click="rules.queue.autoAdvanceOnScan = false"
                            class="studio-segmented-tab h-[24px] px-2.5 text-[11px] cursor-pointer"
                            :class="[isDark ? 'is-dark' : '', !rules.queue.autoAdvanceOnScan ? 'is-active' : '']"
                          >
                            {{ pick('Manual', 'Manual') }}
                          </button>
                        </div>
                      </div>
                      <p class="text-[11px] leading-snug" :class="mutedTextClass">
                        {{
                          rules.queue.autoAdvanceOnScan
                            ? pick('Advances to the next number automatically whenever a guest scans at the door.', 'Otomatis panggil nomor berikutnya setiap ada tamu scan di pintu.')
                            : pick('Door staff tap “Call Next” on the iPad Scanner to advance the queue.', 'Staf pintu tekan tombol “Panggil” di Scanner iPad untuk memanggil giliran.')
                        }}
                      </p>
                    </div>

                    <!-- Card 2: Queue Numbering (Continuous vs Reset Daily) -->
                    <div
                      class="p-3.5 rounded-[13px] border-[0.5px] flex flex-col justify-between gap-2.5"
                      :class="isDark ? 'bg-white/[0.025] border-white/[0.08]' : 'bg-[#FAFAFB] border-black/[0.07]'"
                    >
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-[12px] font-semibold leading-snug">
                          {{ pick('Numbering', 'Penomoran') }}
                        </span>
                        <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                          <button
                            type="button"
                            @click="rules.queue.numberingMode = 'continuous'"
                            class="studio-segmented-tab h-[24px] px-2 text-[11px] cursor-pointer"
                            :class="[isDark ? 'is-dark' : '', rules.queue.numberingMode === 'continuous' ? 'is-active' : '']"
                          >
                            {{ t('numberingContinuous') }}
                          </button>
                          <button
                            type="button"
                            @click="rules.queue.numberingMode = 'daily_reset'"
                            class="studio-segmented-tab h-[24px] px-2 text-[11px] cursor-pointer"
                            :class="[isDark ? 'is-dark' : '', rules.queue.numberingMode === 'daily_reset' ? 'is-active' : '']"
                          >
                            {{ t('numberingDaily') }}
                          </button>
                        </div>
                      </div>
                      <p class="text-[11px] leading-snug" :class="mutedTextClass">
                        {{ rules.queue.numberingMode === 'daily_reset' ? t('numberingDailyHint') : t('numberingContinuousHint') }}
                      </p>
                    </div>

                    <!-- Card 3: Heads-Up Alert (with live concrete example) -->
                    <div
                      class="p-3.5 rounded-[13px] border-[0.5px] flex flex-col justify-between gap-2.5"
                      :class="isDark ? 'bg-white/[0.025] border-white/[0.08]' : 'bg-[#FAFAFB] border-black/[0.07]'"
                    >
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-[12px] font-semibold leading-snug">
                          {{ pick('Heads-Up Alert', 'Notifikasi Giliran') }}
                        </span>
                        <div
                          class="inline-flex items-center h-[28px] rounded-[9px] p-0.5 border-[0.5px] shrink-0"
                          :class="isDark ? 'bg-white/[0.06] border-transparent' : 'bg-white border-black/[0.08]'"
                        >
                          <button
                            type="button"
                            @click="stepQueueField('notifyThreshold', -1, 1, 100)"
                            class="size-[22px] rounded-[6px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                            :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/5'"
                          >
                            <Minus class="w-3 h-3" />
                          </button>
                          <input
                            v-model.number="rules.queue.notifyThreshold"
                            type="number"
                            min="1"
                            max="100"
                            class="no-spinner w-[38px] bg-transparent border-none text-center text-[12px] font-semibold tabular-nums outline-none"
                            :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                          />
                          <button
                            type="button"
                            @click="stepQueueField('notifyThreshold', 1, 1, 100)"
                            class="size-[22px] rounded-[6px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                            :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/5'"
                          >
                            <Plus class="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p class="text-[11px] leading-snug" :class="mutedTextClass">
                        {{
                          pick(
                            'Example: Guest #{target} gets alerted when #12 is called.',
                            'Contoh: Tamu #{target} mendapat info saat #12 dipanggil.',
                            { target: 12 + (Number(rules.queue.notifyThreshold) || 10) }
                          )
                        }}
                      </p>
                    </div>

                    <!-- Card 4: Missed Turn Grace + Allow Rejoin -->
                    <div
                      class="p-3.5 rounded-[13px] border-[0.5px] flex flex-col justify-between gap-2.5"
                      :class="isDark ? 'bg-white/[0.025] border-white/[0.08]' : 'bg-[#FAFAFB] border-black/[0.07]'"
                    >
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-[12px] font-semibold leading-snug">
                          {{ pick('Missed Turn Grace', 'Toleransi Terlewat') }}
                        </span>
                        <div
                          class="inline-flex items-center h-[28px] rounded-[9px] p-0.5 border-[0.5px] shrink-0"
                          :class="isDark ? 'bg-white/[0.06] border-transparent' : 'bg-white border-black/[0.08]'"
                        >
                          <button
                            type="button"
                            @click="stepQueueField('skippedTolerance', -1, 1, 50)"
                            class="size-[22px] rounded-[6px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                            :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/5'"
                          >
                            <Minus class="w-3 h-3" />
                          </button>
                          <input
                            v-model.number="rules.queue.skippedTolerance"
                            type="number"
                            min="1"
                            max="50"
                            class="no-spinner w-[38px] bg-transparent border-none text-center text-[12px] font-semibold tabular-nums outline-none"
                            :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                          />
                          <button
                            type="button"
                            @click="stepQueueField('skippedTolerance', 1, 1, 50)"
                            class="size-[22px] rounded-[6px] flex items-center justify-center cursor-pointer transition-colors apple-press"
                            :class="isDark ? 'text-white/70 hover:text-white hover:bg-white/[0.08]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/5'"
                          >
                            <Plus class="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div class="flex items-center justify-between gap-2 pt-0.5">
                        <span class="text-[11px] leading-snug" :class="mutedTextClass">
                          {{ pick('Allow missed guests to rejoin', 'Izinkan ambil antrean ulang') }}
                        </span>
                        <label class="relative inline-flex items-center cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            v-model="rules.queue.allowSelfRequeue"
                            class="sr-only peer"
                          />
                          <div :class="toggleTrackClass" />
                        </label>
                      </div>
                    </div>
                  </div>
                </RuleExpand>
              </div>
            </div>

            <!-- Subtle Auto-Check Footnote -->
            <div
              class="px-4 py-2.5 flex items-center gap-2 text-[11px]"
              :class="mutedTextClass"
            >
              <Check class="w-3 h-3 shrink-0 text-[#0D72CB]" />
              <span>{{ t('autoDoorNote') }}</span>
            </div>
          </div>
        </div>
      </template>

      <!-- ============================================================ -->
      <!-- GROUP 4: NOTIFICATIONS (Unified 2-Column Apple Grouped Cards) -->
      <!-- ============================================================ -->
      <template v-else-if="activeGroup === 'notifications'">
        <div :class="hideNav ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-5 items-start' : 'flex flex-col gap-5'">
        <!-- Section 4A: Delivery Channels -->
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
            <!-- Email Channel Row -->
            <div class="px-4 py-3.5 flex items-center justify-between gap-4">
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <Mail class="w-4 h-4 shrink-0" :class="form.emailNotificationEnabled !== false ? 'text-[#0D72CB]' : 'opacity-45'" />
                <div class="min-w-0">
                  <div class="text-[13px] font-medium leading-snug">{{ t('emailChannel') }}</div>
                  <div class="text-[11.5px] mt-0.5" :class="mutedTextClass">
                    {{ form.emailNotificationEnabled !== false ? t('emailReady') : t('emailPaused') }}
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-2.5 shrink-0">
                <button
                  v-if="form.emailNotificationEnabled !== false"
                  type="button"
                  @click="emit('open-email-studio', 'pass')"
                  class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <span>{{ t('designInStudio') }}</span>
                  <ArrowUpRight class="w-3 h-3 text-[#0D72CB]" />
                </button>
                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                  <input type="checkbox" v-model="form.emailNotificationEnabled" class="sr-only peer" />
                  <div :class="toggleTrackClass" />
                </label>
              </div>
            </div>

            <!-- WhatsApp Channel Row -->
            <div class="flex flex-col">
              <div class="px-4 py-3.5 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  <Smartphone class="w-4 h-4 shrink-0" :class="form.waEnabled ? 'text-[#0D72CB]' : 'opacity-45'" />
                  <div class="min-w-0">
                    <div class="text-[13px] font-medium leading-snug">{{ t('whatsappChannel') }}</div>
                    <div class="text-[11.5px] mt-0.5 truncate" :class="mutedTextClass">
                      {{ form.waConnection?.connected ? t('waConnected', { phone: form.waConnection.phoneNumber || '' }) : t('waNotLinked') }}
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-2.5 shrink-0">
                  <button
                    v-if="form.waEnabled || form.waConnection?.connected"
                    type="button"
                    @click="emit('open-wa-templates', 'welcome')"
                    class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    <MessageCircle class="w-3 h-3 text-[#25D366]" />
                    <span>{{ pick('Edit Messages', 'Atur Pesan') }}</span>
                  </button>
                  <label class="relative inline-flex items-center cursor-pointer shrink-0">
                    <input type="checkbox" v-model="form.waEnabled" class="sr-only peer" />
                    <div :class="toggleTrackClass" />
                  </label>
                </div>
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

            <!-- Calm Automatic Delivery Footnote (Replaces the 9 redundant trigger switches!) -->
            <div
              class="px-4 py-2.5 flex items-center gap-2 text-[11px]"
              :class="mutedTextClass"
            >
              <Check class="w-3 h-3 shrink-0 text-[#0D72CB]" />
              <span>
                {{
                  pick(
                    'QR passes, approval updates, waitlists, and queue turns send automatically via your active channels.',
                    'Tiket QR, persetujuan, daftar tunggu, dan giliran antrean terkirim otomatis lewat saluran yang aktif.'
                  )
                }}
              </span>
            </div>
          </div>
        </div>

        <!-- Section 4B: Event Reminder (Collapses to 1 clean row when OFF!) -->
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

            <RuleExpand>
              <div
                v-if="rules.notifications.reminder.enabled"
                class="px-4 py-3.5 flex flex-col gap-3 rounded-b-[16px]"
                :class="isDark ? 'bg-white/[0.02]' : 'bg-[#F8F8FA]/80'"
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
                        class="no-spinner w-[48px] bg-transparent border-none text-center text-[12.5px] font-medium tabular-nums outline-none"
                        :class="isDark ? 'text-[#F5F5F5]' : 'text-[#111111]'"
                      />
                      <button
                        type="button"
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
                    <input type="checkbox" v-model="rules.notifications.reminder.email" class="accent-[#0D72CB]" />
                    <span>{{ t('emailChannel') }}</span>
                  </label>
                  <label class="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                    <input type="checkbox" v-model="rules.notifications.reminder.wa" class="accent-[#0D72CB]" />
                    <span>{{ t('whatsappChannel') }}</span>
                  </label>
                  <label class="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                    <input type="checkbox" v-model="rules.notifications.reminder.attachPdf" class="accent-[#0D72CB]" />
                    <span>{{ t('attachQrPdf') }}</span>
                  </label>
                </div>

                <div
                  v-if="rules.notifications.reminder.email || rules.notifications.reminder.wa"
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
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button
                      v-if="rules.notifications.reminder.wa"
                      type="button"
                      @click="emit('open-wa-templates', 'reminder')"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      <MessageCircle class="w-3 h-3 text-[#25D366]" />
                      <span>{{ pick('WhatsApp Copy', 'Teks WA') }}</span>
                    </button>
                    <button
                      v-if="rules.notifications.reminder.email"
                      type="button"
                      @click="emit('open-email-studio', 'reminder')"
                      class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press"
                      :class="isDark ? 'is-dark' : ''"
                    >
                      <span>{{ t('designInStudio') }}</span>
                      <ArrowUpRight class="w-3 h-3 text-[#0D72CB]" />
                    </button>
                  </div>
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
                    :disabled="sendingReminders"
                    class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press disabled:opacity-45"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    <Send class="w-3 h-3 text-[#0D72CB]" />
                    <span>{{ sendingReminders ? t('sending') : t('sendNow') }}</span>
                  </button>
                </div>
              </div>
            </RuleExpand>
          </div>
        </div>
        </div>
      </template>
    </section>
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
  Clock,
  FileSpreadsheet,
  History,
  Info,
  Link2,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ScanLine,
  Send,
  ShieldCheck,
  Smartphone,
  Upload,
  Wifi
} from 'lucide-vue-next';
import type { ActivationPage, CampaignGoal } from '../../types/editor.ts';
import { configuredLimit } from '../../services/places.ts';
import DoorScannerMiniPreview from './DoorScannerMiniPreview.vue';
import IPhone17LavenderFrame from '../common/IPhone17LavenderFrame.vue';
import LiquidDateTimePicker from './LiquidDateTimePicker.vue';
import MobileArtboard from '../editor/MobileArtboard.vue';
import RuleExpand from './RuleExpand.vue';
import {
  createDefaultCampaignRules,
  type CampaignRulesConfig,
  type QueueSettingsData
} from './hubUtils.ts';
import { useI18n } from '../../i18n/index.ts';
import { RULES_DICT } from '../../i18n/rules.ts';

type GroupId = 'registration' | 'approval' | 'door' | 'notifications';
type EmailTemplateKey = 'applicationReceived' | 'pass' | 'declined' | 'waitlist' | 'promoted' | 'ready' | 'reminder';
type RulesKey = keyof typeof RULES_DICT.en;

const props = withDefaults(defineProps<{
  form: QueueSettingsData;
  campaignGoal?: CampaignGoal;
  pages?: ActivationPage[];
  dark?: boolean;
  sendingReminders?: boolean;
  allowlistStats?: { total: number; claimed: number };
  initialGroup?: GroupId;
  hideNav?: boolean;
}>(), {
  campaignGoal: 'ticketing',
  dark: false,
  sendingReminders: false,
  allowlistStats: () => ({ total: 0, claimed: 0 }),
  hideNav: false
});

const emit = defineEmits<{
  (e: 'open-qr-modal'): void;
  (e: 'disconnect-wa'): void;
  (e: 'open-gateway-modal'): void;
  (e: 'open-test-modal'): void;
  (e: 'open-logs-modal'): void;
  (e: 'open-wa-templates', initialKey?: 'welcome' | 'approved' | 'approaching' | 'ready' | 'expired' | 'reminder'): void;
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
const activeGroup = ref<GroupId>(props.initialGroup && VALID_GROUPS.includes(props.initialGroup) ? props.initialGroup : loadSavedGroup());
watch(() => props.initialGroup, (next) => {
  if (next && VALID_GROUPS.includes(next)) {
    activeGroup.value = next;
  }
});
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

const activeInfoKey = ref<string | null>(null);
const availabilityTab = ref<'window' | 'pause'>('window');
const windowPreviewPhase = ref<'before' | 'after'>('before');
const regPreviewMode = ref<'window_before' | 'window_after' | 'pause' | 'access'>('window_before');
const doorPreviewTab = ref<'entry' | 'crowd'>('entry');

const regPreviewActive = computed(() => {
  if (regPreviewMode.value === 'access') return rules.value.accessGate.enabled;
  if (regPreviewMode.value === 'pause') return Boolean(rules.value.window.paused);
  return rules.value.window.enabled;
});

const regPreviewLabel = computed(() => {
  if (!regPreviewActive.value) return pick('Open Page', 'Halaman Terbuka');
  if (regPreviewMode.value === 'access') return pick('Invite Gate', 'Gerbang Undangan');
  if (regPreviewMode.value === 'pause') return pick('Paused', 'Dijeda');
  return regPreviewMode.value === 'window_after' ? pick('After Close', 'Setelah Tutup') : pick('Before Open', 'Sebelum Buka');
});

const previewCampaignPageIndex = computed(() => {
  const list = props.pages || [];
  if (!list.length) return 0;
  if (regPreviewMode.value === 'access') {
    const verifyIdx = list.findIndex(p =>
      p?.kind !== 'email' && p?.kind !== 'ticket' &&
      (p.widget_tree || []).some(w => w?.type === 'AccessVerification' && !w.isHidden)
    );
    if (verifyIdx >= 0) return verifyIdx;
  }
  const firstFunnelIdx = list.findIndex(p => p?.kind !== 'email' && p?.kind !== 'ticket');
  return firstFunnelIdx >= 0 ? firstFunnelIdx : 0;
});

const previewCampaignPage = computed<ActivationPage | null>(() => {
  const list = props.pages || [];
  return list[previewCampaignPageIndex.value] || null;
});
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

// Auto-focus whichever registration modal rule is active when opening the tab
watch(
  () => [rules.value.window.paused, rules.value.window.enabled, rules.value.accessGate.enabled] as const,
  ([paused, winOn, accessOn]) => {
    if (regPreviewActive.value) return;
    if (paused) regPreviewMode.value = 'pause';
    else if (accessOn) regPreviewMode.value = 'access';
    else if (winOn) regPreviewMode.value = windowPreviewPhase.value === 'after' ? 'window_after' : 'window_before';
  },
  { immediate: true }
);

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
  if (id === 'door') return r.door.scanMode !== 'reentry' || r.door.venueCapEnabled || r.queue.enabled;
  if (id === 'notifications') return props.form.emailNotificationEnabled !== false || Boolean(props.form.waEnabled);
  return false;
}

function groupLiveSubtitle(id: GroupId): string {
  const r = rules.value;
  if (id === 'registration') {
    if (r.window.paused) return pick('Paused · Passes active', 'Dijeda · Tiket aktif');
    const parts: string[] = [];
    if (r.accessGate.enabled) {
      parts.push(props.allowlistStats.total > 0
        ? pick('Invite only ({n})', 'Undangan ({n})', { n: props.allowlistStats.total })
        : pick('Invite only', 'Khusus undangan'));
    } else if (r.window.enabled) {
      parts.push(pick('Scheduled', 'Terjadwal'));
    } else {
      parts.push(pick('Open', 'Terbuka'));
    }
    if (r.duplicateGuard.enabled) {
      parts.push(r.duplicateGuard.onDuplicate === 'block' ? pick('1 per guest', '1 per tamu') : pick('Show pass', 'Tampil tiket'));
    }
    return parts.join(' · ');
  }
  if (id === 'approval') {
    const cap = r.capacity.enabled
      ? (r.capacity.limitMode === 'per_option' ? pick('Per option', 'Per pilihan') : pick('Max {n}', 'Maks {n}', { n: r.capacity.maxRegistrations }))
      : pick('Unlimited', 'Tanpa batas');
    const mode = r.approval.enabled ? pick('Approval', 'Persetujuan') : pick('Instant pass', 'Tiket langsung');
    return `${cap} · ${mode}`;
  }
  if (id === 'door') {
    if (isDoorOptionalForGoal.value && !r.door.venueCapEnabled && !r.queue.enabled) {
      return `${pick('Optional for', 'Opsional untuk')} ${props.campaignGoal === 'announcement' ? pick('Announcement', 'Pengumuman') : pick('Form', 'Formulir')}`;
    }
    const parts: string[] = [
      r.door.scanMode === 'single' ? t('scanSingle') : r.door.scanMode === 'daily' ? t('scanDaily') : t('scanReentry')
    ];
    if (r.door.venueCapEnabled) parts.push(pick('Max {n}', 'Maks {n}', { n: r.door.maxInside }));
    if (r.queue.enabled) parts.push(pick('Queue', 'Antrean'));
    return parts.join(' · ');
  }
  const channels: string[] = [];
  if (props.form.emailNotificationEnabled !== false) channels.push('Email');
  if (props.form.waEnabled) channels.push('WhatsApp');
  if (!channels.length) return pick('Channels paused', 'Saluran nonaktif');
  if (r.notifications.reminder.enabled) channels.push(pick('Reminder', 'Pengingat'));
  return channels.join(' · ');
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
    regPreviewMode.value = 'access';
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
