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
              {{ isUpdate ? pick('Submit Update for Review', 'Kirim Pembaruan untuk Ditinjau') : pick('Submit for Review', 'Kirim untuk Ditinjau') }}
            </h2>
            <p
              class="text-[12.5px] font-normal leading-[17px]"
              :class="isDark ? 'text-[#9ca3af]' : 'text-[#6e6e73]'"
            >
              <template v-if="isUpdate">
                {{ pick('Send your latest edits ({next}) to the UI/UX team before updating live {ver}.', 'Kirim perubahan terbarumu ({next}) ke tim UI/UX sebelum memperbarui versi live {ver}.', { ver: liveVersionLabel, next: buildVersionLabel }) }}
              </template>
              <template v-else>
                {{ pick('Send this campaign to the UI/UX team for a final check before going live.', 'Kirim campaign ini ke tim UI/UX untuk pengecekan akhir sebelum tayang.') }}
              </template>
            </p>
          </div>

          <button
            type="button"
            @click="closeModal"
            :disabled="isSubmitting"
            class="review-close-btn apple-press disabled:opacity-40"
            :class="isDark ? 'is-dark' : 'is-light'"
            :title="pick('Close (Esc)', 'Tutup (Esc)')"
            :aria-label="pick('Close', 'Tutup')"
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
                {{ editorStore.projectTitle || pick('Untitled Campaign', 'Campaign Tanpa Judul') }}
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
                ? 'bg-[#0D72CB]/[0.18] border-[#60a5fa]/30 text-[#93c5fd]'
                : 'bg-[#0D72CB]/10 border-[#0D72CB]/25 text-[#0D72CB]'"
            >
              <span
                class="size-[5px] rounded-full shrink-0"
                :class="isDark ? 'bg-[#60a5fa]' : 'bg-[#0D72CB]'"
              />
              <span>{{ isUpdate ? pick('Live {ver} → {next}', 'Live {ver} → {next}', { ver: liveVersionLabel, next: buildVersionLabel }) : pick('{ver} → Review', '{ver} → Ditinjau', { ver: buildVersionLabel }) }}</span>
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
                {{ isUpdate ? pick('Live link', 'Link tayang') : pick('Campaign link', 'Link kampanye') }}
              </span>
              <span
                class="inline-flex items-center gap-[4px] text-[10.5px] font-normal"
                :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
              >
                <Lock class="w-[10.5px] h-[10.5px] shrink-0 opacity-75" />
                <span>{{ isUpdate ? pick('Updates once approved', 'Diperbarui setelah disetujui') : pick('Goes live after approval', 'Aktif setelah disetujui') }}</span>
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
                {{ pick('Guests will keep seeing live {ver} until the 707 team approves this update.', 'Tamu tetap melihat versi tayang {ver} sampai tim 707 menyetujui pembaruan ini.', { ver: liveVersionLabel }) }}
              </template>
              <template v-else>
                {{ pick('Your shareable link unlocks once approved. You can still edit while waiting.', 'Link publik terbuka otomatis setelah disetujui. Kamu tetap bisa mengedit sambil menunggu.') }}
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
                class="w-4 h-4 text-[#0D72CB] shrink-0 stroke-[1.9]"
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
                  <template v-if="auditReport.isReady">{{ pick('Everything looks ready to go', 'Semua sudah siap') }}</template>
                  <template v-else>
                    {{ auditReport.totalCount === 1
                      ? pick('1 thing to review before publishing', '1 hal perlu dicek sebelum tayang')
                      : pick('{count} things to review before publishing', '{count} hal perlu dicek sebelum tayang', { count: auditReport.totalCount }) }}
                  </template>
                </p>
                <p
                  v-if="!auditReport.isReady"
                  class="text-[11px] leading-[15px]"
                  :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                >
                  <template v-if="auditReport.blockerCount > 0 && auditReport.warningCount > 0">
                    {{ pick('{blockers} to fix · {warnings} to double-check', '{blockers} perlu diperbaiki · {warnings} perlu dicek lagi', { blockers: auditReport.blockerCount, warnings: auditReport.warningCount }) }}
                  </template>
                  <template v-else-if="auditReport.blockerCount > 0">
                    {{ auditReport.blockerCount === 1
                      ? pick('1 issue may block guests', '1 kendala bisa menghambat tamu')
                      : pick('{count} issues may block guests', '{count} kendala bisa menghambat tamu', { count: auditReport.blockerCount }) }}
                  </template>
                  <template v-else>
                    {{ auditReport.warningCount === 1
                      ? pick('1 tip to double-check', '1 saran untuk dicek lagi')
                      : pick('{count} tips to double-check', '{count} saran untuk dicek lagi', { count: auditReport.warningCount }) }}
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
              <span>{{ pick('Check Details', 'Lihat Detail') }}</span>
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
              {{ isUpdate ? pick('What changed?', 'Apa saja yang berubah?') : pick('Note for the reviewer', 'Catatan untuk peninjau') }}
              <span
                class="font-normal ml-[2px]"
                :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
              >
                {{ pick('(optional)', '(opsional)') }}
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
              ? pick('e.g. Updated cover image, adjusted RSVP cutoff time, and added venue note', 'mis. Ganti gambar utama, ubah batas waktu RSVP, dan tambah catatan lokasi')
              : pick('Anything the 707 team should check before publishing…', 'Ada hal khusus yang perlu dicek tim 707 sebelum tayang?')"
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
            {{ pick('Keep Editing', 'Lanjut Edit') }}
          </button>

          <button
            type="button"
            @click="handleSubmit"
            :disabled="isSubmitting"
            class="review-primary-pill apple-press flex-1 sm:flex-none"
            :class="isDark ? 'is-dark' : 'is-light'"
            data-node-id="212:8971"
          >
            <span>{{ isSubmitting ? pick('Submitting…', 'Mengirim…') : (isUpdate ? pick('Submit Update', 'Kirim Pembaruan') : pick('Submit for Review', 'Kirim untuk Ditinjau')) }}</span>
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
import { useI18n } from '../../../i18n/index.ts';
import { formatBuildVersion, formatLiveBuildVersion } from '../../../utils/buildVersion.ts';
import { X, Lock, Globe, CheckCircle2, ShieldAlert, AlertTriangle, ArrowRight } from 'lucide-vue-next';

const editorStore = useEditorStore();
const brandStore = useBrandStore();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const { pick } = useI18n();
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
const buildVersionLabel = computed(() => formatBuildVersion(currentProject.value));
const liveVersionLabel = computed(() => formatLiveBuildVersion(currentProject.value) || 'v1.0');

const pageCountLabel = computed(() => {
  const count = editorStore.pages.length || 1;
  return count === 1
    ? pick('1 page', '1 halaman')
    : pick('{count} pages', '{count} halaman', { count });
});

const eventFormatLabel = computed(() => {
  const evtType =
    currentProject.value?.event_config?.eventType ||
    editorStore.currentPage?.page_settings?.eventConfig?.eventType ||
    'daily_rolling';
  if (evtType === 'single') return pick('Single Day', 'Satu Hari');
  if (evtType === 'multiday') return pick('Multi-Day', 'Beberapa Hari');
  return pick('Daily Rolling', 'Harian Berulang');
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
    editorStore.showToast(
      pick('Could not submit right now: {error}', 'Belum bisa dikirim saat ini: {error}', {
        error: res.error || ''
      })
    );
    return;
  }
  note.value = '';
  editorStore.isReviewModalOpen = false;
  if (editorStore.isPagesOpen) {
    editorStore.closePages();
  }
  editorStore.showToast(isUpdate.value
    ? pick('Update sent — the UI/UX team has been notified.', 'Pembaruan terkirim — tim UI/UX sudah diberi tahu.')
    : pick('Submitted — the UI/UX team has been notified for final approval.', 'Terkirim — tim UI/UX sudah diberi tahu untuk persetujuan akhir.'));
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
