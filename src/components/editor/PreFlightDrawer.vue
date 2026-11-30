<template>
  <Transition name="apple-dock-fade">
    <aside
      v-if="editorStore.isPagesOpen && editorStore.isPreFlightOpen && !editorStore.isPreviewMode"
      class="studio-glass-modal fixed right-[14px] top-[62px] bottom-[84px] w-[324px] max-w-[calc(100vw-28px)] z-[75] flex flex-col overflow-hidden font-sans select-none animate-apple-slide-left"
      :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
      role="dialog"
      :aria-label="pick('Check before going live', 'Cek sebelum tayang')"
      @click.stop
    >
      <!-- Header -->
      <div
        class="px-4 py-3.5 border-b-[0.5px] flex items-center justify-between gap-2 shrink-0"
        :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.08]'"
      >
        <div class="flex items-center gap-2 min-w-0">
          <CheckCircle2
            v-if="report.isReady"
            class="w-4 h-4 text-emerald-500 shrink-0 stroke-[1.85]"
          />
          <ShieldAlert
            v-else-if="report.blockerCount > 0"
            class="w-4 h-4 text-rose-400 shrink-0 stroke-[1.85]"
          />
          <AlertTriangle
            v-else
            class="w-4 h-4 text-amber-400 shrink-0 stroke-[1.85]"
          />
          <h3 class="text-[14px] font-medium tracking-[-0.012em] truncate">
            {{ pick('Check before going live', 'Cek Sebelum Tayang') }}
          </h3>
          <span
            class="h-[19px] px-2 rounded-full text-[10.5px] font-medium inline-flex items-center shrink-0"
            :class="report.isReady
              ? (isDark ? 'bg-emerald-500/18 text-emerald-300' : 'bg-emerald-100 text-emerald-800')
              : report.blockerCount > 0
                ? (isDark ? 'bg-rose-500/20 text-rose-300' : 'bg-rose-100 text-rose-700')
                : (isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-800')"
          >
            {{
              report.isReady
                ? pick('Ready', 'Siap')
                : (report.totalCount === 1
                    ? pick('1 check', '1 catatan')
                    : pick('{n} checks', '{n} catatan', { n: report.totalCount }))
            }}
          </span>
        </div>

        <button
          type="button"
          @click="closeDrawer"
          class="editor-drawer-close apple-press"
          :class="isDark ? 'is-dark' : ''"
          :title="pick('Close (Esc)', 'Tutup (Esc)')"
          :aria-label="pick('Close checklist', 'Tutup daftar cek')"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- Summary Strip -->
      <div
        v-if="!report.isReady"
        class="px-4 py-2.5 border-b-[0.5px] flex items-center justify-between text-[11px] shrink-0"
        :class="isDark ? 'border-white/[0.08] text-white/55' : 'border-black/[0.07] text-neutral-500'"
      >
        <span>{{ pick('Click any item to highlight it on the map', 'Klik item mana saja untuk lihat posisinya di alur') }}</span>
        <button
          v-if="editorStore.focusedAuditIssueId"
          type="button"
          @click="editorStore.focusedAuditIssueId = null"
          class="text-[11px] font-medium cursor-pointer transition-colors"
          :class="isDark ? 'text-white/80 hover:text-white' : 'text-[#111111] hover:opacity-75'"
        >
          {{ pick('Clear', 'Hapus') }}
        </button>
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-4 no-scrollbar">
        <!-- All Clear State -->
        <div
          v-if="report.isReady"
          class="flex flex-col items-center text-center px-4 py-10 gap-3"
        >
          <div
            class="size-12 rounded-full flex items-center justify-center border-[0.5px]"
            :class="isDark
              ? 'bg-emerald-500/14 border-emerald-400/25 text-emerald-300'
              : 'bg-emerald-50 border-emerald-200 text-emerald-600'"
          >
            <CheckCircle2 class="w-6 h-6 stroke-[1.75]" />
          </div>
          <div class="flex flex-col gap-1">
            <p class="text-[14px] font-medium">{{ pick('Everything looks good', 'Semua sudah siap') }}</p>
            <p
              class="text-[12px] leading-[17px]"
              :class="isDark ? 'text-white/55' : 'text-neutral-500'"
            >
              {{ pick('Every page is connected, all buttons go somewhere valid, and no blank links or empty forms were found.', 'Semua halaman sudah terhubung, semua tombol mengarah ke tujuan yang benar, dan tidak ada tautan atau form kosong.') }}
            </p>
          </div>
        </div>

        <!-- Tier 1: Fix Before Going Live (Blockers) -->
        <section v-if="report.blockers.length > 0" class="flex flex-col gap-2">
          <div class="flex items-center justify-between px-1">
            <span
              class="text-[11px] font-medium tracking-[0.01em] flex items-center gap-1.5"
              :class="isDark ? 'text-rose-300' : 'text-rose-700'"
            >
              <span class="size-[6px] rounded-full bg-rose-400" />
              {{ pick('Fix before going live', 'Perlu dibereskan dulu') }}
            </span>
            <span
              class="text-[10.5px] font-mono"
              :class="isDark ? 'text-white/40' : 'text-neutral-400'"
            >
              {{ report.blockers.length }}
            </span>
          </div>

          <div
            v-for="issue in report.blockers"
            :key="issue.id"
            @click="toggleSpotlight(issue)"
            class="rounded-[14px] p-3 border-[0.5px] cursor-pointer transition-all duration-150 flex flex-col gap-2"
            :class="issueCardClass(issue)"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0 flex-1">
                <p
                  class="text-[10.5px] font-medium truncate"
                  :class="isDark ? 'text-white/50' : 'text-neutral-500'"
                >
                  {{ issue.pageLabel }}
                </p>
                <p class="text-[12.5px] font-medium leading-[17px] mt-0.5">
                  {{ issue.title }}
                </p>
              </div>
              <span
                class="size-[7px] rounded-full mt-1.5 shrink-0 bg-rose-400"
                aria-hidden="true"
              />
            </div>

            <p
              class="text-[11.5px] leading-[16px]"
              :class="isDark ? 'text-white/62' : 'text-neutral-600'"
            >
              {{ issue.detail }}
            </p>

            <div class="flex items-center gap-1.5 pt-0.5">
              <button
                v-if="issue.canQuickAddButton && !editorStore.isReadOnlyViewer"
                type="button"
                @click.stop="handleQuickAddButton(issue)"
                class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all apple-press"
                :class="isDark
                  ? 'bg-white text-[#09090b] hover:bg-white/90'
                  : 'bg-[#111111] text-white hover:bg-black/85'"
              >
                <Plus class="w-3 h-3 stroke-[2.2]" />
                <span>{{ pick('Add Button', 'Tambah Tombol') }}</span>
              </button>

              <button
                type="button"
                @click.stop="editorStore.openIssueForFix(issue)"
                class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors border-[0.5px] apple-press"
                :class="isDark
                  ? 'bg-white/[0.07] border-white/[0.12] text-white/88 hover:bg-white/[0.14]'
                  : 'bg-black/[0.045] border-black/[0.08] text-[#171717] hover:bg-black/[0.09]'"
              >
                <span>{{ issue.canQuickAddButton ? pick('Open page', 'Buka halaman') : issue.fixLabel }}</span>
                <ArrowRight class="w-3 h-3 opacity-70" />
              </button>
            </div>
          </div>
        </section>

        <!-- Tier 2: Double-Check (Warnings) -->
        <section v-if="report.warnings.length > 0" class="flex flex-col gap-2">
          <div class="flex items-center justify-between px-1">
            <span
              class="text-[11px] font-medium tracking-[0.01em] flex items-center gap-1.5"
              :class="isDark ? 'text-amber-300' : 'text-amber-700'"
            >
              <span class="size-[6px] rounded-full bg-amber-400" />
              {{ pick('Double-check', 'Cek ulang') }}
            </span>
            <span
              class="text-[10.5px] font-mono"
              :class="isDark ? 'text-white/40' : 'text-neutral-400'"
            >
              {{ report.warnings.length }}
            </span>
          </div>

          <div
            v-for="issue in report.warnings"
            :key="issue.id"
            @click="toggleSpotlight(issue)"
            class="rounded-[14px] p-3 border-[0.5px] cursor-pointer transition-all duration-150 flex flex-col gap-2"
            :class="issueCardClass(issue)"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0 flex-1">
                <p
                  class="text-[10.5px] font-medium truncate"
                  :class="isDark ? 'text-white/50' : 'text-neutral-500'"
                >
                  {{ issue.pageLabel }}
                </p>
                <p class="text-[12.5px] font-medium leading-[17px] mt-0.5">
                  {{ issue.title }}
                </p>
              </div>
              <span
                class="size-[7px] rounded-full mt-1.5 shrink-0 bg-amber-400"
                aria-hidden="true"
              />
            </div>

            <p
              class="text-[11.5px] leading-[16px]"
              :class="isDark ? 'text-white/62' : 'text-neutral-600'"
            >
              {{ issue.detail }}
            </p>

            <div class="flex items-center gap-1.5 pt-0.5">
              <button
                type="button"
                @click.stop="editorStore.openIssueForFix(issue)"
                class="h-[26px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors border-[0.5px] apple-press"
                :class="isDark
                  ? 'bg-white/[0.07] border-white/[0.12] text-white/88 hover:bg-white/[0.14]'
                  : 'bg-black/[0.045] border-black/[0.08] text-[#171717] hover:bg-black/[0.09]'"
              >
                <span>{{ issue.fixLabel }}</span>
                <ArrowRight class="w-3 h-3 opacity-70" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </aside>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Plus,
  ShieldAlert,
  X
} from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import type { AuditIssue } from '../../utils/campaignAudit.ts';

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick, isId } = useI18n();
const isDark = computed(() => themeStore.isDark);
const report = computed(() => editorStore.campaignAuditReport);

function closeDrawer() {
  editorStore.isPreFlightOpen = false;
  editorStore.focusedAuditIssueId = null;
}

function toggleSpotlight(issue: AuditIssue) {
  if (editorStore.focusedAuditIssueId === issue.id) {
    editorStore.focusedAuditIssueId = null;
    return;
  }
  editorStore.focusedAuditIssueId = issue.id;
  editorStore.selectPage(issue.pageIndex);
}

function handleQuickAddButton(issue: AuditIssue) {
  editorStore.quickAddContinueButtonToPage(issue.pageIndex);
  editorStore.focusedAuditIssueId = null;
}

function issueCardClass(issue: AuditIssue): string {
  const isFocused = editorStore.focusedAuditIssueId === issue.id;
  if (isFocused) {
    if (issue.severity === 'blocker') {
      return isDark.value
        ? 'bg-rose-500/14 border-rose-400/50 shadow-[0_6px_22px_rgba(244,63,94,0.18)]'
        : 'bg-rose-50/90 border-rose-400/70 shadow-[0_4px_16px_rgba(244,63,94,0.12)]';
    }
    return isDark.value
      ? 'bg-amber-500/14 border-amber-400/50 shadow-[0_6px_22px_rgba(245,158,11,0.16)]'
      : 'bg-amber-50/90 border-amber-400/70 shadow-[0_4px_16px_rgba(245,158,11,0.12)]';
  }
  return isDark.value
    ? 'bg-white/[0.045] border-white/[0.09] hover:bg-white/[0.075] hover:border-white/[0.16]'
    : 'bg-black/[0.028] border-black/[0.08] hover:bg-black/[0.05] hover:border-black/[0.14]';
}
</script>
