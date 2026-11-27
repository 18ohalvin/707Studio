<template>
  <Transition name="apple-modal-fade" :duration="{ enter: 350, leave: 200 }">
    <div
      v-if="editorStore.isReviewModalOpen"
      class="review-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 select-none"
      :class="isDark ? 'is-dark' : 'is-light'"
      @click.self="closeModal"
    >
      <!-- Centered Apple Liquid Glass Modal (Synced with SetupProjectModal v2.5) -->
      <section
        class="review-modal relative flex flex-col w-full max-w-[464px] max-h-[calc(100vh-32px)] overflow-y-auto p-[24px] rounded-[24px] font-sans"
        :class="isDark ? 'review-modal-dark text-[#f5f5f5]' : 'review-modal-light text-[#111111]'"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-submit-title"
        data-node-id="212:8954"
        data-name="Leave Edit / Submit for Review Modal"
      >
        <!-- Header -->
        <div
          class="flex items-start justify-between gap-4 w-full pb-[16px] mb-[18px] border-b-[0.5px]"
          :class="isDark ? 'border-white/[0.10]' : 'border-[#1b1b1b]/[0.08]'"
        >
          <div class="flex flex-col gap-[3px] min-w-0">
            <h2
              id="review-submit-title"
              class="text-[19px] font-medium leading-[24px] tracking-[-0.015em]"
              :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
              data-node-id="212:8958"
            >
              {{ isUpdate ? 'Submit Update for Review' : 'Submit for Review' }}
            </h2>
            <p
              class="text-[12.5px] font-normal leading-[17px]"
              :class="isDark ? 'text-[#9ca3af]' : 'text-[#6e6e73]'"
            >
              <template v-if="isUpdate">
                Send your latest edits to the UI/UX Division before replacing live v{{ liveVersion }}.
              </template>
              <template v-else>
                Send this campaign to the UI/UX Division for final quality check and publishing.
              </template>
            </p>
          </div>

          <button
            type="button"
            @click="closeModal"
            :disabled="isSubmitting"
            class="review-close-btn apple-press disabled:opacity-40"
            :class="isDark ? 'is-dark' : 'is-light'"
            title="Close (Esc)"
            aria-label="Close"
            data-node-id="212:8959"
          >
            <X class="w-[14px] h-[14px] stroke-[2]" />
          </button>
        </div>

        <!-- Submission Summary Tray (Read-Only Destination — No Premature Share/Copy Action) -->
        <div
          class="review-summary-card flex flex-col gap-[12px] p-[14px] rounded-[16px] mb-[18px] border-[0.5px]"
          :class="isDark
            ? 'bg-white/[0.04] border-white/[0.10]'
            : 'bg-[#111111]/[0.028] border-[#1b1b1b]/[0.08]'"
        >
          <!-- Project Meta Row -->
          <div class="flex items-center justify-between gap-3">
            <div class="flex flex-col min-w-0">
              <span
                class="text-[13px] font-medium truncate leading-[18px]"
                :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
              >
                {{ editorStore.projectTitle || 'Untitled Activation' }}
              </span>
              <span
                class="text-[11px] font-normal leading-[15px]"
                :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
              >
                {{ pageCountLabel }} · {{ eventFormatLabel }}
              </span>
            </div>

            <!-- Workflow Stage Pill (Informational 707 Blue — Pending Review Handoff) -->
            <span
              class="inline-flex items-center gap-[5px] px-[9px] h-[22px] rounded-full text-[10.5px] font-medium shrink-0 border-[0.5px]"
              :class="isDark
                ? 'bg-[#0D72CB]/18 border-[#60a5fa]/30 text-[#93c5fd]'
                : 'bg-[#0D72CB]/10 border-[#0D72CB]/25 text-[#0D72CB]'"
            >
              <span
                class="size-[5px] rounded-full shrink-0"
                :class="isDark ? 'bg-[#60a5fa]' : 'bg-[#0D72CB]'"
              />
              <span>{{ isUpdate ? `Live v${liveVersion} → Review` : 'Draft → Review' }}</span>
            </span>
          </div>

          <div
            class="h-[0.5px] w-full"
            :class="isDark ? 'bg-white/[0.08]' : 'bg-[#1b1b1b]/[0.07]'"
          />

          <!-- Reserved / Destination URL (Non-copyable while pending review) -->
          <div class="flex flex-col gap-[4px]">
            <div class="flex items-center justify-between gap-2">
              <span
                class="text-[10.5px] font-medium uppercase tracking-[0.05em]"
                :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
              >
                {{ isUpdate ? 'Target live URL' : 'Planned public URL' }}
              </span>
              <span
                class="inline-flex items-center gap-[4px] text-[10.5px] font-normal"
                :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
              >
                <Lock class="w-[10.5px] h-[10.5px] shrink-0 opacity-75" />
                <span>{{ isUpdate ? 'Updates on approval' : 'Activates after approval' }}</span>
              </span>
            </div>

            <div
              class="flex items-center gap-[8px] px-[11px] h-[36px] rounded-[10px] border-[0.5px]"
              :class="isDark
                ? 'bg-black/25 border-white/[0.08] text-[#d4d4d8]'
                : 'bg-white/65 border-[#1b1b1b]/[0.07] text-[#404040]'"
              data-node-id="224:8977"
            >
              <Globe class="w-[13px] h-[13px] shrink-0 opacity-50" />
              <span
                class="text-[12px] font-mono font-normal truncate"
                :title="campaignUrl"
                data-node-id="224:8975"
              >
                {{ campaignUrl }}
              </span>
            </div>

            <p
              class="text-[11px] leading-[15px] pt-[1px]"
              :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
              data-node-id="212:8961"
            >
              <template v-if="isUpdate">
                Visitors will keep seeing live v{{ liveVersion }} until the UI/UX Division approves this update.
              </template>
              <template v-else>
                The shareable link will unlock automatically once approved — you can keep editing while it's in review.
              </template>
            </p>
          </div>

          <div
            class="h-[0.5px] w-full"
            :class="isDark ? 'bg-white/[0.08]' : 'bg-[#1b1b1b]/[0.07]'"
          />

          <!-- Calm Pre-Flight Logic Check Summary -->
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2 min-w-0">
              <CheckCircle2
                v-if="auditReport.isReady"
                class="w-4 h-4 text-emerald-500 shrink-0 stroke-[1.9]"
              />
              <ShieldAlert
                v-else-if="auditReport.blockerCount > 0"
                class="w-4 h-4 text-rose-400 shrink-0 stroke-[1.9]"
              />
              <AlertTriangle
                v-else
                class="w-4 h-4 text-amber-400 shrink-0 stroke-[1.9]"
              />
              <div class="min-w-0">
                <p
                  class="text-[12px] font-medium leading-[16px]"
                  :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                >
                  <template v-if="auditReport.isReady">All pre-flight checks passed</template>
                  <template v-else>{{ auditReport.totalCount }} pre-flight {{ auditReport.totalCount === 1 ? 'check' : 'checks' }} found</template>
                </p>
                <p
                  v-if="!auditReport.isReady"
                  class="text-[11px] leading-[15px]"
                  :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                >
                  <template v-if="auditReport.blockerCount > 0 && auditReport.warningCount > 0">
                    {{ auditReport.blockerCount }} to fix · {{ auditReport.warningCount }} to double-check
                  </template>
                  <template v-else-if="auditReport.blockerCount > 0">
                    {{ auditReport.blockerCount }} {{ auditReport.blockerCount === 1 ? 'item' : 'items' }} may block guests
                  </template>
                  <template v-else>
                    {{ auditReport.warningCount }} {{ auditReport.warningCount === 1 ? 'tip' : 'tips' }} to double-check
                  </template>
                </p>
              </div>
            </div>

            <button
              v-if="!auditReport.isReady"
              type="button"
              @click="editorStore.openOverviewPreFlight()"
              class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors border-[0.5px] apple-press"
              :class="isDark
                ? 'bg-white/[0.08] border-white/[0.14] text-white hover:bg-white/[0.15]'
                : 'bg-black/[0.05] border-black/[0.10] text-[#111111] hover:bg-black/[0.10]'"
            >
              <span>Inspect</span>
              <ArrowRight class="w-3 h-3 opacity-75" />
            </button>
          </div>
        </div>

        <!-- Optional Note for Reviewer -->
        <div class="flex flex-col gap-[6px] w-full mb-[20px]">
          <div class="flex items-center justify-between">
            <label
              for="review-submit-note"
              class="text-[12px] font-medium leading-[16px]"
              :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
            >
              {{ isUpdate ? 'What changed?' : 'Note for the reviewer' }}
              <span
                class="font-normal ml-[2px]"
                :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
              >
                (optional)
              </span>
            </label>
            <span
              v-if="note.length > 0"
              class="text-[10.5px] font-mono"
              :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
            >
              {{ note.length }}/500
            </span>
          </div>

          <textarea
            id="review-submit-note"
            v-model="note"
            rows="3"
            maxlength="500"
            :disabled="isSubmitting"
            :placeholder="isUpdate
              ? 'e.g. Updated hero banner, revised RSVP cutoff time, and new venue note'
              : 'Anything the UI/UX Division should check before publishing…'"
            class="review-textarea w-full px-[13px] py-[10px] rounded-[12px] text-[13px] font-normal leading-[18px] outline-none resize-none transition-all"
            :class="isDark ? 'is-dark' : 'is-light'"
          />
        </div>

        <!-- Footer Actions -->
        <div
          class="flex items-center justify-end gap-[10px] pt-[16px] border-t-[0.5px] w-full"
          :class="isDark ? 'border-white/[0.10]' : 'border-[#1b1b1b]/[0.08]'"
          data-node-id="212:8974"
        >
          <button
            type="button"
            @click="closeModal"
            :disabled="isSubmitting"
            class="review-secondary-pill apple-press disabled:opacity-40"
            :class="isDark ? 'is-dark' : 'is-light'"
            data-node-id="212:8969"
          >
            Keep Editing
          </button>

          <button
            type="button"
            @click="handleSubmit"
            :disabled="isSubmitting"
            class="review-primary-pill apple-press flex-1 sm:flex-none"
            :class="isDark ? 'is-dark' : 'is-light'"
            data-node-id="212:8971"
          >
            <span>{{ isSubmitting ? 'Submitting…' : (isUpdate ? 'Submit Update' : 'Submit for Review') }}</span>
          </button>
        </div>
      </section>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useEditorStore } from '../../../stores/editorStore.ts';
import { useBrandStore } from '../../../stores/brandStore.ts';
import { useAuthStore } from '../../../stores/authStore.ts';
import { useThemeStore } from '../../../stores/themeStore.ts';
import { X, Lock, Globe, CheckCircle2, ShieldAlert, AlertTriangle, ArrowRight } from 'lucide-vue-next';

const editorStore = useEditorStore();
const brandStore = useBrandStore();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);
const auditReport = computed(() => editorStore.campaignAuditReport);

const note = ref('');
const isSubmitting = ref(false);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const currentProject = computed(() => editorStore.projects.find(p => p.id === editorStore.currentProjectId));
const liveVersion = computed(() => Number(currentProject.value?.live_version || 0));
const isUpdate = computed(() => liveVersion.value > 0);

const pageCountLabel = computed(() => {
  const count = editorStore.pages.length || 1;
  return `${count} ${count === 1 ? 'page' : 'pages'}`;
});

const eventFormatLabel = computed(() => {
  const evtType =
    currentProject.value?.event_config?.eventType ||
    editorStore.currentPage?.page_settings?.eventConfig?.eventType ||
    'daily_rolling';
  if (evtType === 'single') return 'Single Day';
  if (evtType === 'multiday') return 'Multi-Day';
  return 'Daily Rolling';
});

const campaignUrl = computed(() => {
  const currentProj = currentProject.value;
  const userBrand = authStore.currentUser?.assignedBrands?.[0];
  let rawBrand = '';

  if (currentProj?.brand_slug) {
    rawBrand = currentProj.brand_slug;
  } else if (!authStore.isSuperAdmin && userBrand && userBrand !== 'all') {
    rawBrand = userBrand;
  } else if (editorStore.currentPage?.brand_slug && editorStore.currentPage.brand_slug !== 'atmos') {
    rawBrand = editorStore.currentPage.brand_slug;
  } else if (brandStore.activeBrand?.slug) {
    rawBrand = brandStore.activeBrand.slug;
  } else if (editorStore.currentPage?.brand_slug) {
    rawBrand = editorStore.currentPage.brand_slug;
  } else {
    rawBrand = userBrand || 'events';
  }

  const brandSlug = slugify(rawBrand) || 'events';
  const projectSlug = currentProj?.slug || editorStore.pages[0]?.slug || slugify(editorStore.projectTitle) || 'campaign-activation';
  return `events.707.co.id/${brandSlug}/${projectSlug}`;
});

function closeModal() {
  if (isSubmitting.value) return;
  editorStore.isReviewModalOpen = false;
}

async function handleSubmit() {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  const res = await editorStore.transitionProject(editorStore.currentProjectId, 'submit', note.value.trim());
  isSubmitting.value = false;
  if (!res.ok) {
    editorStore.showToast(`Could not submit: ${res.error}`);
    return;
  }
  note.value = '';
  editorStore.isReviewModalOpen = false;
  if (editorStore.isPagesOpen) {
    editorStore.closePages();
  }
  editorStore.showToast(isUpdate.value
    ? 'Update sent — the UI/UX Division has been notified.'
    : 'Submitted — the UI/UX Division has been notified for final approval.');
}

function handleKeydown(e: KeyboardEvent) {
  if (editorStore.isReviewModalOpen && e.key === 'Escape') {
    closeModal();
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
/* =========================================================================
   SUBMIT FOR REVIEW MODAL — UNIFIED 707 STUDIO v2.5 APPLE LIQUID GLASS
   Strictly class-scoped (.is-dark / .is-light) — NO backdrop gaussian blur
   ========================================================================= */
.review-backdrop.is-light {
  background: rgba(0, 0, 0, 0.08);
}

.review-backdrop.is-dark {
  background: rgba(0, 0, 0, 0.34);
}

.review-modal {
  -webkit-backdrop-filter: blur(48px) saturate(195%);
  backdrop-filter: blur(48px) saturate(195%);
}

.review-modal-light {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.94) 0%,
    rgba(248, 248, 250, 0.90) 55%,
    rgba(244, 244, 247, 0.93) 100%
  );
  border: 0.5px solid rgba(255, 255, 255, 0.88);
  box-shadow:
    0 0 0 0.5px rgba(27, 27, 27, 0.10),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.98),
    inset 0 -1px 0 rgba(27, 27, 27, 0.04),
    0 32px 84px -18px rgba(0, 0, 0, 0.22),
    0 8px 24px -6px rgba(0, 0, 0, 0.08);
}

.review-modal-dark {
  background: linear-gradient(
    180deg,
    rgba(36, 36, 36, 0.94) 0%,
    rgba(25, 25, 25, 0.92) 55%,
    rgba(29, 29, 29, 0.94) 100%
  );
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    inset 0 -1px 0 rgba(255, 255, 255, 0.04),
    0 34px 90px -16px rgba(0, 0, 0, 0.74),
    0 8px 24px -6px rgba(0, 0, 0, 0.45);
}

.review-close-btn {
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.review-close-btn.is-light {
  border: 0.5px solid rgba(27, 27, 27, 0.10);
  background: rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 #ffffff, 0 1px 3px rgba(27, 27, 27, 0.05);
  color: #404040;
}
.review-close-btn.is-light:hover:not(:disabled) {
  background: #ffffff;
  color: #000000;
}

.review-close-btn.is-dark {
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #d4d4d8;
}
.review-close-btn.is-dark:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}

.review-textarea.is-light {
  background: rgba(17, 17, 17, 0.035);
  border: 0.5px solid rgba(15, 23, 42, 0.14);
  color: #111111;
}
.review-textarea.is-light::placeholder {
  color: #a3a3a3;
}
.review-textarea.is-light:focus {
  background: #ffffff;
  border: 0.75px solid #000000;
}

.review-textarea.is-dark {
  background: rgba(255, 255, 255, 0.06);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  color: #f5f5f5;
}
.review-textarea.is-dark::placeholder {
  color: #71717a;
}
.review-textarea.is-dark:focus {
  background: rgba(255, 255, 255, 0.09);
  border: 0.75px solid rgba(255, 255, 255, 0.58);
}

/* Pill Buttons */
.review-secondary-pill {
  height: 42px;
  padding: 0 18px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.review-secondary-pill.is-light {
  background: transparent;
  color: #525252;
  border: 0.5px solid rgba(15, 23, 42, 0.16);
}
.review-secondary-pill.is-light:hover:not(:disabled) {
  background: rgba(17, 17, 17, 0.05);
  color: #111111;
}

.review-secondary-pill.is-dark {
  background: transparent;
  color: #d4d4d8;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
}
.review-secondary-pill.is-dark:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.review-primary-pill {
  height: 42px;
  padding: 0 22px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    box-shadow 0.16s ease,
    opacity 0.15s ease,
    transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);
}

.review-primary-pill.is-light {
  background: #111111;
  color: #ffffff;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 18px rgba(17, 17, 17, 0.14);
}
.review-primary-pill.is-light:hover:not(:disabled) {
  background: #262626;
}

.review-primary-pill.is-dark {
  background: #ffffff;
  color: #000000;
  border: 0.5px solid rgba(255, 255, 255, 0.28);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 8px 22px rgba(0, 0, 0, 0.45);
}
.review-primary-pill.is-dark:hover:not(:disabled) {
  background: #e5e5e5;
}

.review-primary-pill:active:not(:disabled) {
  transform: scale(0.975);
}

.review-primary-pill:disabled {
  opacity: 0.36;
  cursor: not-allowed;
}

/* Spring Open/Close Motion */
.apple-modal-fade-enter-active {
  transition: opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.apple-modal-fade-leave-active {
  transition: opacity 0.18s cubic-bezier(0.4, 0, 1, 1);
}
.apple-modal-fade-enter-from,
.apple-modal-fade-leave-to {
  opacity: 0;
}

.apple-modal-fade-enter-active .review-modal {
  transition:
    transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.apple-modal-fade-leave-active .review-modal {
  transition:
    transform 0.18s cubic-bezier(0.4, 0, 1, 1),
    opacity 0.16s ease;
}
.apple-modal-fade-enter-from .review-modal {
  opacity: 0;
  transform: translateY(12px) scale(0.965);
}
.apple-modal-fade-leave-to .review-modal {
  opacity: 0;
  transform: translateY(6px) scale(0.975);
}
</style>
