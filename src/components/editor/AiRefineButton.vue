<template>
  <span
    class="ai-refine-anchor inline-flex items-center shrink-0 z-10"
    :class="anchorClass"
  >
    <button
      ref="triggerRef"
      type="button"
      @click.stop="handleRefine"
      :disabled="isRefining || !trimmedText"
      class="ai-refine-pill group/refine relative inline-flex items-center justify-center h-[24px] rounded-full font-sans font-medium text-[11px] leading-none transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed select-none overflow-hidden backdrop-blur-md"
      :class="[
        isExpanded
          ? (isDark
              ? 'px-2 gap-1 bg-[#262626]/95 text-[#3B9BF0] border border-[#3B9BF0]/45 shadow-[0_4px_14px_rgba(59,155,240,0.22)] scale-[1.04]'
              : 'px-2 gap-1 bg-white text-[#0D72CB] border border-[#0D72CB]/35 shadow-[0_4px_14px_rgba(13,114,203,0.16)] scale-[1.04]')
          : showAttentionCue
            ? (isDark
                ? 'ai-refine-cue px-[5px] hover:px-2 hover:gap-1 hover:scale-[1.05] bg-[#1e2a38]/95 text-[#58AFFF] border border-[#3B9BF0]/55 hover:bg-[#262626]/95'
                : 'ai-refine-cue px-[5px] hover:px-2 hover:gap-1 hover:scale-[1.05] bg-[#0D72CB]/[0.09] text-[#0D72CB] border border-[#0D72CB]/40 hover:bg-white')
            : (isDark
                ? 'px-[5px] hover:px-2 hover:gap-1 hover:scale-[1.05] bg-[#242424]/90 hover:bg-[#262626]/95 text-white/55 hover:text-[#3B9BF0] border border-white/10 hover:border-[#3B9BF0]/45 hover:shadow-[0_4px_14px_rgba(59,155,240,0.22)]'
                : 'px-[5px] hover:px-2 hover:gap-1 hover:scale-[1.05] bg-white/90 hover:bg-white text-neutral-400 hover:text-[#0D72CB] border border-black/[0.08] hover:border-[#0D72CB]/35 hover:shadow-[0_4px_14px_rgba(13,114,203,0.16)]')
      ]"
      :title="trimmedText
        ? (showAttentionCue
            ? pick('AI refinement available — click to polish copy', 'Perbaikan AI tersedia — klik untuk merapikan teks')
            : pick('Refine tone, length & mobile line breaks', 'Rapikan gaya bahasa, panjang & pemenggalan baris'))
        : pick('Type a draft first to refine', 'Tulis teks dulu untuk dirapikan')"
    >
      <Loader2 v-if="isRefining" class="w-[12.5px] h-[12.5px] shrink-0 animate-spin" />
      <Sparkles
        v-else
        class="w-[12.5px] h-[12.5px] shrink-0 stroke-[2] transition-transform duration-200 group-hover/refine:scale-110"
        :class="showAttentionCue && !isExpanded ? 'ai-sparkle-twinkle' : ''"
      />
      <span
        class="whitespace-nowrap overflow-hidden transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        :class="isExpanded
          ? 'max-w-[68px] opacity-100'
          : 'max-w-0 opacity-0 group-hover/refine:max-w-[68px] group-hover/refine:opacity-100 group-focus-visible/refine:max-w-[68px] group-focus-visible/refine:opacity-100'"
      >
        {{ isRefining ? pick('Refining…', 'Merapikan…') : pick('Refine', 'Rapikan') }}
      </span>
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen && popoverStyle"
        ref="popoverRef"
        :style="popoverStyle"
        @click.stop
        class="fixed z-[120] w-[316px] max-w-[calc(100vw-24px)] flex flex-col rounded-[16px] overflow-hidden font-sans select-none animate-apple-pop backdrop-blur-2xl border"
        :class="isDark
          ? 'bg-[#1C1C1C]/[0.97] border-white/[0.14] text-[#f5f5f5] shadow-[0_22px_56px_rgba(0,0,0,0.65)]'
          : 'bg-white/[0.98] border-black/[0.12] text-[#111111] shadow-[0_18px_48px_rgba(0,0,0,0.16),0_2px_10px_rgba(0,0,0,0.05)]'"
        role="dialog"
        aria-label="Refine copy options"
      >
        <!-- Header -->
        <div
          class="px-3.5 py-2.5 border-b-[0.5px] flex items-center justify-between gap-2 shrink-0"
          :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.08]'"
        >
          <div class="flex items-center gap-1.5 min-w-0">
            <Sparkles class="w-3.5 h-3.5 shrink-0" :class="isDark ? 'text-[#3B9BF0]' : 'text-[#0D72CB]'" />
            <span class="text-[11.5px] font-medium truncate">
              {{ pick('Refine Copy', 'Rapikan Teks') }}
            </span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button
              v-if="options.length > 0 && !isRefining"
              type="button"
              @click="runRefine(true)"
              class="h-5 px-2 rounded-full inline-flex items-center gap-1 text-[10px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'text-white/75 hover:text-white hover:bg-white/10' : 'text-neutral-600 hover:text-black hover:bg-black/[0.06]'"
              :title="pick('Generate fresh options', 'Buat pilihan baru')"
            >
              <RefreshCw class="w-2.5 h-2.5" />
              <span>{{ pick('Retry', 'Ulangi') }}</span>
            </button>
            <button
              type="button"
              @click="closePopover"
              class="size-5 rounded-full flex items-center justify-center cursor-pointer transition-colors"
              :class="isDark ? 'text-white/55 hover:text-white hover:bg-white/10' : 'text-neutral-400 hover:text-black hover:bg-black/[0.06]'"
              :title="pick('Close', 'Tutup')"
            >
              <X class="w-3 h-3" />
            </button>
          </div>
        </div>

        <!-- Scrollable Body (Strictly Bounded Inside Viewport) -->
        <div class="flex-1 min-h-0 p-2.5 flex flex-col gap-2 overflow-y-auto no-scrollbar">
          <!-- Loading -->
          <div v-if="isRefining" class="py-5 px-2 flex flex-col items-center justify-center gap-2 text-center">
            <Loader2 class="w-4 h-4 animate-spin" :class="isDark ? 'text-[#3B9BF0]' : 'text-[#0D72CB]'" />
            <p class="text-[11.5px] font-medium">
              {{ pick('Crafting 3 tailored options…', 'Menyiapkan 3 pilihan teks…') }}
            </p>
            <p class="text-[10.5px] opacity-55">
              {{ pick('Preserving your exact meaning in 707 editorial tone.', 'Menjaga makna asli teks kamu dengan gaya editorial 707.') }}
            </p>
          </div>

          <!-- Error -->
          <div v-else-if="errorMsg" class="p-1.5 flex flex-col gap-2">
            <p class="text-[11px] leading-snug opacity-80">{{ errorMsg }}</p>
            <button
              type="button"
              @click="runRefine(true)"
              class="self-end h-[26px] px-3 rounded-full text-[10.5px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'bg-white/10 hover:bg-white/15 text-white' : 'bg-black/[0.06] hover:bg-black/[0.12] text-neutral-800'"
            >
              {{ pick('Try Again', 'Coba Lagi') }}
            </button>
          </div>

          <!-- 2-3 Context-Aware Options -->
          <template v-else-if="options.length > 0">
            <button
              v-for="(opt, idx) in options"
              :key="`${opt.label}-${idx}`"
              type="button"
              @click="applyOption(opt.text)"
              class="w-full text-left rounded-[11px] p-2.5 border-[0.5px] flex flex-col gap-1.5 cursor-pointer transition-all group/opt shrink-0"
              :class="isDark
                ? 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.09] hover:border-[#3B9BF0]/45'
                : 'bg-neutral-50/90 hover:bg-white border-black/[0.08] hover:border-[#0D72CB]/40 hover:shadow-xs'"
            >
              <div class="flex items-center justify-between gap-2 w-full">
                <span
                  class="text-[9.5px] uppercase tracking-[0.06em] font-semibold px-1.5 py-0.5 rounded-full"
                  :class="isDark ? 'bg-[#3B9BF0]/15 text-[#3B9BF0]' : 'bg-[#0D72CB]/[0.10] text-[#0D72CB]'"
                >
                  {{ opt.label }}
                </span>
                <span
                  class="text-[10px] font-medium opacity-0 group-hover/opt:opacity-100 transition-opacity"
                  :class="isDark ? 'text-[#3B9BF0]' : 'text-[#0D72CB]'"
                >
                  {{ pick('Apply →', 'Pakai →') }}
                </span>
              </div>

              <p class="text-[12px] font-medium leading-[17px] break-words whitespace-pre-line">
                {{ opt.text }}
              </p>

              <p v-if="opt.reason" class="text-[10.5px] leading-snug opacity-55">
                {{ opt.reason }}
              </p>
            </button>
          </template>
        </div>

        <!-- Sticky Footer: Re-Refine Action -->
        <div
          v-if="options.length > 0 && !isRefining"
          class="px-2.5 py-2 border-t-[0.5px] flex items-center justify-between gap-2 shrink-0"
          :class="isDark ? 'border-white/[0.09] bg-white/[0.02]' : 'border-black/[0.06] bg-black/[0.015]'"
        >
          <span class="text-[10px] opacity-45 truncate">
            {{ pick('Click an option to apply', 'Klik salah satu untuk menerapkan') }}
          </span>
          <button
            type="button"
            @click="runRefine(true)"
            class="h-[24px] px-2.5 rounded-full inline-flex items-center gap-1 text-[10.5px] font-medium cursor-pointer transition-colors shrink-0"
            :class="isDark
              ? 'bg-white/[0.09] hover:bg-white/[0.15] text-white/90'
              : 'bg-black/[0.06] hover:bg-black/[0.12] text-neutral-800'"
          >
            <RefreshCw class="w-2.5 h-2.5" />
            <span>{{ pick('Re-refine', 'Rapikan Ulang') }}</span>
          </button>
        </div>
      </div>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { Sparkles, Loader2, X, RefreshCw } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { apiJson } from '../../services/apiClient.ts';
import { inferPageRole } from '../../utils/copyReview.ts';

interface RefineOption {
  label: string;
  text: string;
  reason: string;
}

const props = withDefaults(defineProps<{
  text: string | undefined | null;
  fieldRole: string;
  widgetType?: string;
  siblingContext?: string;
  /** True for textareas / multiline headlines so AI segments clean \n breaks & icon sits top-right. */
  multiline?: boolean;
  /** 'inside' (default) anchors cleanly on the right edge inside the input box; 'inline' sits inline in a flex row. */
  placement?: 'inside' | 'inline';
}>(), {
  multiline: false,
  placement: 'inside'
});

const emit = defineEmits<{
  (e: 'apply', refined: string): void;
}>();

const editorStore = useEditorStore();
const brandStore = useBrandStore();
const themeStore = useThemeStore();
const { pick } = useI18n();

const isDark = computed(() => themeStore.isDark);
const triggerRef = ref<HTMLElement | null>(null);
const popoverRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const isRefining = ref(false);
const options = ref<RefineOption[]>([]);
const errorMsg = ref('');
const popoverStyle = ref<Record<string, string> | null>(null);

const trimmedText = computed(() => String(props.text || '').trim());
const isExpanded = computed(() => isOpen.value || isRefining.value);

// Auto-detect draft text that can benefit from AI refinement and show a subtle animated cue
const dismissedCueForText = ref('');
const hasTypedRecently = ref(false);
let cueTimer: number | null = null;

function looksLikeRoughDraft(val: string): boolean {
  if (!val || val.length < 4) return false;
  // Double spaces, repeated trailing punctuation, or repeated words (e.g. "please ... please")
  if (/\s{2,}|[!?.,]{2,}/.test(val)) return true;
  if (/\b(\w{3,})\b[\s\S]{0,40}\b\1\b/i.test(val)) return true;
  // Common Indonesian / mixed-language words in guest-facing copy
  if (/\b(silakan|tolong|mohon|pastikan|daftar|anda|kamu|tidak|untuk|dengan|atau|yang|tiket|undangan|lanjut|karena|jika)\b/i.test(val)) {
    return true;
  }
  // Multi-word sentence starting lowercase or missing ending punctuation on longer copy
  const words = val.split(/\s+/).filter(Boolean);
  if (words.length >= 4 && /^[a-z]/.test(val)) return true;
  if (words.length >= 7 && !/[.!?]$/.test(val)) return true;
  return false;
}

const showAttentionCue = computed(() => {
  const val = trimmedText.value;
  if (!val || isExpanded.value || dismissedCueForText.value === val) return false;
  return hasTypedRecently.value || looksLikeRoughDraft(val);
});

watch(trimmedText, (next, prev) => {
  if (cueTimer !== null) {
    window.clearTimeout(cueTimer);
    cueTimer = null;
  }
  if (!next) {
    hasTypedRecently.value = false;
    return;
  }
  // Ignore initial mount hydration; trigger gentle cue after the user edits & pauses typing
  if (prev !== undefined && next !== prev && next !== dismissedCueForText.value) {
    hasTypedRecently.value = false;
    cueTimer = window.setTimeout(() => {
      hasTypedRecently.value = true;
    }, 650);
  }
});

const anchorClass = computed(() => {
  if (props.placement === 'inline') return 'relative';
  return props.multiline
    ? 'absolute right-[6px] top-[6px]'
    : 'absolute right-[6px] top-1/2 -translate-y-1/2';
});

function positionPopover() {
  if (!triggerRef.value) return;
  const r = triggerRef.value.getBoundingClientRect();
  const popW = Math.min(316, window.innerWidth - 24);
  const gap = 8;
  const edgePad = 14;
  const left = Math.min(Math.max(12, r.right - popW), window.innerWidth - popW - 12);

  const spaceBelow = window.innerHeight - r.bottom - gap - edgePad;
  const spaceAbove = r.top - gap - edgePad;
  const preferBottom = spaceBelow >= 340 || spaceBelow >= spaceAbove;

  if (preferBottom) {
    const maxH = Math.min(460, Math.max(180, Math.floor(spaceBelow)));
    const top = Math.min(r.bottom + gap, window.innerHeight - maxH - edgePad);
    popoverStyle.value = {
      left: `${Math.round(left)}px`,
      top: `${Math.max(edgePad, Math.round(top))}px`,
      maxHeight: `${maxH}px`
    };
  } else {
    const maxH = Math.min(460, Math.max(180, Math.floor(spaceAbove)));
    const bottom = Math.max(edgePad, window.innerHeight - r.top + gap);
    popoverStyle.value = {
      left: `${Math.round(left)}px`,
      bottom: `${Math.round(bottom)}px`,
      maxHeight: `${maxH}px`
    };
  }
}

function closePopover() {
  isOpen.value = false;
}

function handleRefine() {
  if (!trimmedText.value || isRefining.value) return;
  dismissedCueForText.value = trimmedText.value;
  hasTypedRecently.value = false;
  positionPopover();
  isOpen.value = true;
  void runRefine(false);
}

async function runRefine(bypassCache = false) {
  const input = trimmedText.value;
  if (!input || isRefining.value) return;
  isRefining.value = true;
  errorMsg.value = '';
  options.value = [];
  positionPopover();

  try {
    const activeBrand = brandStore.brands.find(b => b.slug === editorStore.currentPage?.brand_slug);
    const pageRole = inferPageRole(editorStore.currentPage, editorStore.activePageIndex);
    const res = await apiJson<{ options?: RefineOption[]; refined?: string; reason?: string }>('/api/ai/refine-field', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brandName: activeBrand?.name || editorStore.currentPage?.brand_slug || '707',
        campaignTitle: editorStore.projectTitle || '',
        campaignGoal: editorStore.campaignAuditReport.effectiveGoal || 'auto',
        pageRole,
        widgetType: props.widgetType || '',
        fieldRole: props.fieldRole,
        multiline: props.multiline,
        text: input,
        siblingContext: (props.siblingContext || '').slice(0, 280),
        bypassCache
      })
    });

    if (Array.isArray(res?.options) && res.options.length > 0) {
      options.value = res.options;
    } else if (res?.refined) {
      options.value = [{ label: 'Refined', text: res.refined, reason: res.reason || '' }];
    } else {
      errorMsg.value = pick('No refinements returned. Try again.', 'Belum ada saran teks. Coba lagi.');
    }
  } catch (err: any) {
    errorMsg.value = err?.message || pick('Could not refine right now. Try again shortly.', 'Gagal merapikan sekarang. Coba lagi sebentar.');
  } finally {
    isRefining.value = false;
    if (isOpen.value) positionPopover();
  }
}

function applyOption(nextText: string) {
  if (!nextText) return;
  dismissedCueForText.value = nextText.trim();
  hasTypedRecently.value = false;
  emit('apply', nextText);
  closePopover();
}

function onGlobalClick(e: MouseEvent) {
  if (!isOpen.value) return;
  const target = e.target as Node | null;
  if (!target) return;
  if (triggerRef.value?.contains(target) || popoverRef.value?.contains(target)) return;
  closePopover();
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isOpen.value) closePopover();
}

function onViewportChange() {
  if (isOpen.value) positionPopover();
}

onMounted(() => {
  window.addEventListener('mousedown', onGlobalClick, true);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('scroll', onViewportChange, true);
});

onUnmounted(() => {
  if (cueTimer !== null) window.clearTimeout(cueTimer);
  window.removeEventListener('mousedown', onGlobalClick, true);
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('resize', onViewportChange);
  window.removeEventListener('scroll', onViewportChange, true);
});
</script>

<style scoped>
@keyframes ai-refine-pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(13, 114, 203, 0.34);
  }
  50% {
    box-shadow: 0 0 0 4px rgba(13, 114, 203, 0);
  }
}

@keyframes ai-sparkle-twinkle {
  0%, 100% {
    transform: scale(1) rotate(0deg);
    opacity: 0.92;
  }
  45% {
    transform: scale(1.16) rotate(8deg);
    opacity: 1;
  }
  70% {
    transform: scale(0.96) rotate(-5deg);
    opacity: 0.88;
  }
}

.ai-refine-cue {
  animation: ai-refine-pulse 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.ai-sparkle-twinkle {
  animation: ai-sparkle-twinkle 2.4s ease-in-out infinite;
}
</style>
