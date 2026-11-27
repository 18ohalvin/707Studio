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
        :title="editorStore.isTemplateMode ? 'Back to Templates' : 'Back to Dashboard'"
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
          >{{ editorStore.projectTitle || 'Untitled Activation' }}</span>
          <input 
            v-model="editorStore.projectTitle"
            placeholder="Untitled Activation"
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
        Guest Preview
      </p>
    </div>

    <!-- Left in Unified Flow & Pre-Flight Review Mode (Back Arrow · Title · Live Campaign Type Switcher · Count) -->
    <div v-else class="pointer-events-auto flex items-center gap-[8px] sm:gap-[10px] flex-1 min-w-0 mr-3">
      <button
        type="button"
        @click="editorStore.closePages()"
        class="size-[28px] -ml-1 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 apple-press"
        :class="isDark ? 'text-[#a3a3a3] hover:text-white hover:bg-white/[0.09]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.06]'"
        title="Back to Edit (Esc)"
        aria-label="Back to Edit"
      >
        <ChevronLeft class="w-4 h-4 stroke-[1.75]" />
      </button>

      <p
        class="font-sans font-medium text-[14px] leading-[20px] tracking-[-0.018em] whitespace-nowrap"
        :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
      >
        Flow &amp; Review
      </p>

      <!-- Inline Campaign Type Switcher (Auto-adapts steps canonically with ⌘Z undo) -->
      <div
        v-if="!editorStore.isReadOnlyViewer"
        class="relative inline-flex items-center shrink-0"
        title="Switch campaign type — automatically adapts steps while keeping your artwork intact (⌘Z to undo)"
      >
        <select
          :value="editorStore.campaignGoal"
          @change="onOverviewGoalChange"
          aria-label="Campaign type"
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
            {{ preset.id === 'auto' ? 'Blank Canvas' : preset.shortLabel }}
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
        · {{ editorStore.pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email').length }} {{ editorStore.pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email').length === 1 ? 'page' : 'pages' }}
      </span>
    </div>

    <!-- Right: Notifications, Primary CTA & Profile -->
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
        title="Exit preview mode and return to canvas editor"
      >
        <Edit3 class="w-3.5 h-3.5 stroke-[1.75]" />
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">Exit Preview</span>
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
                ? (isDark ? 'text-white/60 hover:text-white/90 cursor-pointer' : 'text-neutral-500 hover:text-[#111111] cursor-pointer')
                : (isDark ? 'text-white/55 cursor-default' : 'text-neutral-500 cursor-default'))
            : editorStore.campaignAuditReport.blockerCount > 0
              ? (isDark ? 'text-[#FB7185] hover:opacity-80 cursor-pointer' : 'text-[#E11D48] hover:opacity-75 cursor-pointer')
              : (isDark ? 'text-[#FBBF24] hover:opacity-80 cursor-pointer' : 'text-[#D97706] hover:opacity-75 cursor-pointer')"
          :title="editorStore.campaignAuditReport.isReady
            ? (editorStore.campaignAuditReport.ignoredCount > 0 ? 'All clear — click to view ignored checks' : 'All system checks passed')
            : 'Click to inspect the next note'"
        >
          <CheckCircle2 v-if="editorStore.campaignAuditReport.isReady" class="w-3.5 h-3.5 stroke-[2]" />
          <ShieldAlert v-else-if="editorStore.campaignAuditReport.blockerCount > 0" class="w-3.5 h-3.5 stroke-[2]" />
          <AlertTriangle v-else class="w-3.5 h-3.5 stroke-[2]" />
          <span class="whitespace-nowrap">
            {{ editorStore.campaignAuditReport.isReady
              ? 'All clear'
              : `${editorStore.campaignAuditReport.totalCount} ${editorStore.campaignAuditReport.totalCount === 1 ? 'note' : 'notes'}` }}
          </span>
        </button>

        <!-- Quiet Hairline Divider Separating Status Readout From Action Buttons -->
        <span
          class="w-[1px] h-[14px] mx-0.5 shrink-0"
          :class="isDark ? 'bg-white/14' : 'bg-black/12'"
          aria-hidden="true"
        />

        <!-- Test Flow (Live Guest Preview straight from Overview) -->
        <button
          type="button"
          @click="openTestFlowFromOverview"
          class="editor-glass-btn inline-flex items-center justify-center gap-1.5 px-[11px] sm:px-[12px] h-[30px] rounded-full apple-press cursor-pointer"
          :class="isDark ? 'is-dark' : ''"
          title="Test this campaign flow live as a guest"
        >
          <Play class="w-3 h-3 stroke-[2.2]" />
          <span class="hidden sm:inline font-sans font-medium text-[12px] whitespace-nowrap">Test Flow</span>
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
            ? 'Resolve all Required notes (and fix or acknowledge Checks) to enable submission'
            : primaryCta.title"
        >
          <span class="font-sans font-medium text-[12px] whitespace-nowrap">
            {{ isTransitioning ? 'Working…' : reviewGateConfirmLabel }}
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
        title="Send back to the brand with a note"
      >
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">Request Changes</span>
      </button>

      <!-- Read-Only Viewer Pill (Replaces Submit for Review for Viewer collaborators) -->
      <div
        v-if="!editorStore.isPreviewMode && !editorStore.isPagesOpen && editorStore.isReadOnlyViewer"
        class="editor-glass-btn flex items-center gap-1.5 px-[13px] h-[31px] rounded-full cursor-default select-none"
        :class="isDark ? 'is-dark' : ''"
        title="You have View-Only access to this campaign. Ask the owner to promote you to Editor."
      >
        <Eye class="w-3.5 h-3.5 opacity-70" />
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">View Only</span>
      </div>

      <!-- Return to Pre-Flight Review Pill (Shown when user jumped from Pre-Flight into Editor for a visual fix) -->
      <button
        v-else-if="!editorStore.isPreviewMode && !editorStore.isPagesOpen && editorStore.returnToReviewPending"
        type="button"
        @click="editorStore.openReviewGate()"
        class="editor-primary-btn content-stretch flex items-center justify-center gap-1.5 overflow-clip px-[13px] sm:px-[16px] h-[31px] rounded-full apple-press cursor-pointer"
        :class="isDark ? 'is-dark' : ''"
        title="Return to Pre-Flight Review"
      >
        <ArrowLeft class="w-3.5 h-3.5 stroke-[2]" />
        <span class="font-sans font-medium text-[12px] whitespace-nowrap">Return to Review</span>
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
          {{ isTransitioning ? 'Working…' : primaryCta.label }}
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
          title="User Profile"
          :aria-expanded="showUserProfileModal"
        >
          <div 
            v-if="authStore.isAuthenticated" 
            class="relative size-[22px] rounded-full flex items-center justify-center font-sans text-[10px] font-medium tracking-[-0.02em] shadow-[0_1px_2px_rgba(0,0,0,0.08)] select-none transition-transform duration-200 group-hover:scale-105"
            :class="isDark ? 'bg-white text-black' : 'bg-black text-white'"
          >
            {{ userInitials }}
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
            ? 'bg-[#1f1f22]/[0.97] border-white/[0.14] text-[#f5f5f5] shadow-[0_24px_64px_rgba(0,0,0,0.68)]'
            : 'bg-white/[0.98] border-black/[0.12] text-[#111111] shadow-[0_20px_56px_rgba(0,0,0,0.16),0_4px_14px_rgba(0,0,0,0.06)]'"
          role="dialog"
          aria-label="Campaign notes"
        >
          <div
            class="px-3.5 py-2.5 border-b-[0.5px] flex items-center justify-between gap-2"
            :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.08]'"
          >
            <span class="text-[12px] font-medium">Campaign Checks</span>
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
                :class="isDark ? 'bg-white/10 hover:bg-white/18 text-white/80' : 'bg-black/6 hover:bg-black/12 text-neutral-700'"
              >
                Ignore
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
              <span>Open Project Settings</span>
            </button>

            <div
              v-if="editorStore.campaignAuditReport.ignoredCount > 0 && !editorStore.isReadOnlyViewer"
              class="flex items-center justify-between pt-1 text-[10.5px]"
              :class="isDark ? 'text-white/45' : 'text-neutral-500'"
            >
              <span>{{ editorStore.campaignAuditReport.ignoredCount }} ignored {{ editorStore.campaignAuditReport.ignoredCount === 1 ? 'check' : 'checks' }}</span>
              <button
                type="button"
                @click="editorStore.restoreIgnoredAuditIssues()"
                class="underline hover:opacity-100 cursor-pointer"
              >
                Restore all
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </header>
</template>

<script setup lang="ts">
import { glassConfirm, glassPrompt } from '../../services/glassDialog.ts';
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { usePresenceStore } from '../../stores/presenceStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { Edit3, User, Check, Copy, ChevronLeft, ChevronDown, Eye, CheckCircle2, ShieldAlert, AlertTriangle, ArrowLeft, Play, X, SlidersHorizontal } from 'lucide-vue-next';
import { CAMPAIGN_GOAL_PRESETS, getCampaignGoalPreset } from '../../utils/campaignGoals.ts';
import type { CampaignGoal } from '../../types/editor.ts';
import NotificationsMenu from '../common/NotificationsMenu.vue';
import UserProfileModal from '../modals/UserProfileModal.vue';
import ShareCampaignModal from './Modals/ShareCampaignModal.vue';
import HeaderShareCapsule from './HeaderShareCapsule.vue';
import { logout } from '../../services/apiClient.ts';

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

const goalPillLabel = computed(() => {
  const report = editorStore.campaignAuditReport;
  const preset = getCampaignGoalPreset(report.effectiveGoal);
  if (report.explicitGoal === 'auto') {
    return report.isGoalInferred ? preset.shortLabel : 'Blank Canvas';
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
    editorStore.showToast(`Following ${peer.name} (${peer.role})`);
  } else {
    editorStore.showToast(`Stopped following`);
  }
}

/* ---------- Publish state ---------- */
const project = computed(() => editorStore.userProjects.find(p => p.id === editorStore.currentProjectId) || null);
const isLive = computed(() => Number(project.value?.live_version || 0) > 0 || ['approved', 'published'].includes(String(project.value?.status)));
const hasChanges = computed(() => Boolean(project.value?.has_unpublished_changes));
const isPending = computed(() => Boolean(project.value?.pending_update_at) || project.value?.status === 'pending_review');
const liveVersion = computed(() => Number(project.value?.live_version || 0));

const publishBadge = computed(() => {
  if (!isLive.value) {
    return isPending.value
      ? { label: 'In review', dot: 'bg-[#0D72CB]', class: 'border-[#0D72CB]/30 bg-[#0D72CB]/10 text-[#0D72CB]', title: 'Waiting for the superadmin to publish' }
      : { label: 'Draft', dot: 'bg-neutral-400', class: 'border-black/10 bg-white/60 text-neutral-700', title: 'Not published — only you and the superadmin can open the link' };
  }
  const version = liveVersion.value ? ` v${liveVersion.value}` : '';
  if (isPending.value) {
    return { label: `Live${version} · update in review`, dot: 'bg-[#0D72CB]', class: 'border-[#0D72CB]/30 bg-[#0D72CB]/10 text-[#0D72CB]', title: 'Visitors see the live version until the update is published' };
  }
  if (hasChanges.value) {
    return { label: `Live${version} · unpublished changes`, dot: 'bg-amber-500', class: 'border-moss-300 bg-moss-50 text-moss-900', title: 'Visitors still see the live version. Submit your update to publish these edits.' };
  }
  return { label: `Live${version}`, dot: 'bg-moss-500', class: 'border-moss-300 bg-moss-50 text-moss-900', title: 'Visitors see exactly what is in the editor' };
});

const primaryCta = computed(() => {
  if (editorStore.isTemplateMode) {
    return {
      state: 'save_template',
      label: 'Save Template',
      disabled: false,
      title: 'Save all edits to this master template preset'
    };
  }
  if (authStore.isSuperAdmin) {
    if (!isLive.value) return { state: 'publish', label: 'Approve & Publish', disabled: false, title: 'Publish this campaign — visitors will see it right away' };
    if (hasChanges.value) return { state: 'publish', label: `Publish Update${liveVersion.value ? ` (v${liveVersion.value + 1})` : ''}`, disabled: false, title: 'Replace the live version with what is in the editor' };
    return { state: 'live', label: 'Live', disabled: false, title: 'Click to copy live campaign link' };
  }
  if (!isLive.value) {
    return isPending.value
      ? { state: 'pending', label: 'In Review', disabled: true, title: 'The superadmin has been notified. Edits you keep making are included in the review.' }
      : { state: 'submit', label: 'Review & Submit', disabled: false, title: 'Review routes & pre-flight checks before sending to UI/UX team' };
  }
  if (isPending.value) return { state: 'pending', label: 'Update in Review', disabled: true, title: 'The superadmin has been notified. Edits you keep making are included in the review.' };
  if (hasChanges.value) return { state: 'submit', label: 'Review Update', disabled: false, title: 'Review changes & pre-flight checks before submitting update' };
  return { state: 'live', label: 'Live', disabled: false, title: 'Click to copy live campaign link' };
});

const reviewGateConfirmLabel = computed(() => {
  if (authStore.isSuperAdmin) {
    if (!isLive.value) return 'Approve & Publish';
    return `Publish Update${liveVersion.value ? ` (v${liveVersion.value + 1})` : ''}`;
  }
  return isLive.value ? 'Submit Update' : 'Submit for Review';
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
      ? 'Visitors will see these changes immediately.'
      : 'The campaign becomes public immediately.';
    if (!(await glassConfirm({ title: isLive.value ? 'Publish update?' : 'Approve & publish?', message: question, confirmLabel: 'Publish' }))) return;
    isTransitioning.value = true;
    const res = await editorStore.transitionProject(editorStore.currentProjectId, 'publish');
    isTransitioning.value = false;
    if (res.ok) {
      editorStore.closePages();
      editorStore.showToast(`Published — live v${liveVersion.value}.`);
    } else {
      editorStore.showToast(`Could not publish: ${res.error}`);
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
      editorStore.showToast('Live link copied to clipboard!');
    } catch {
      editorStore.showToast(`Live link: ${fullUrl}`);
    }
    return;
  }
  if (editorStore.isTemplateMode) {
    isTransitioning.value = true;
    try {
      await editorStore.flushPendingSave();
      editorStore.showToast('Master template saved successfully.');
    } catch (err: any) {
      editorStore.showToast(`Failed to save template: ${err?.message || 'network error'}`);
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
  const note = await glassPrompt({ title: 'Request changes', message: 'Tell the brand what to change. They get this note with the request.', placeholder: 'e.g. Use the high-res logo and fix the venue time', confirmLabel: 'Send back' });
  if (note === null) return;
  isTransitioning.value = true;
  const res = await editorStore.transitionProject(editorStore.currentProjectId, 'decline', note);
  isTransitioning.value = false;
  editorStore.showToast(res.ok ? 'Sent back to the brand.' : `Could not send back: ${res.error}`);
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
  router.push('/');
}

const saveStatusText = computed(() => {
  if (editorStore.isSaving) {
    return 'Saving...';
  }
  // Never claim the work is saved when it never reached the server — the link
  // to this host drops requests often enough that a silent failure would let
  // someone keep editing on top of changes that were already lost.
  if (editorStore.saveFailed) {
    return 'Not saved — reconnecting';
  }
  const lastSaved = editorStore.lastSavedAt ? editorStore.lastSavedAt.getTime() : nowTicker.value;
  const diffSec = Math.max(0, Math.floor((nowTicker.value - lastSaved) / 1000));
  if (diffSec < 15) {
    return 'Saved just now';
  }
  if (diffSec < 60) {
    return `Saved ${diffSec}s ago`;
  }
  const mins = Math.floor(diffSec / 60);
  return `Saved ${mins} min${mins === 1 ? '' : 's'} ago`;
});
</script>
