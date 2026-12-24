<template>
  <!-- Rules Briefing Setup Sidebar (Unified 707 Studio Inspector Rail Tokens) -->
  <aside
    v-if="isOpen && widget"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Rules Briefing Setup Sidebar"
  >
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Header -->
    <div class="flex items-center justify-between gap-2 px-[24px] pt-[18px] pb-[14px] shrink-0 w-full">
      <div class="flex items-center gap-2 min-w-0">
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('Rules Briefing', 'Panduan Acara') }}
        </p>
        <div v-if="isBilingualCampaign" class="inline-flex rounded-[7px] bg-black/[0.05] p-[2px]">
          <button
            type="button"
            @click="editorStore.previewGuestLocale = 'en'"
            class="px-[8px] py-[2px] text-[10.5px] font-medium rounded-[5px] cursor-pointer transition-colors"
            :class="editorStore.previewGuestLocale !== 'id' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
          >EN</button>
          <button
            type="button"
            @click="editorStore.previewGuestLocale = 'id'"
            class="px-[8px] py-[2px] text-[10.5px] font-medium rounded-[5px] cursor-pointer transition-colors"
            :class="editorStore.previewGuestLocale === 'id' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
          >ID</button>
        </div>
      </div>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press shrink-0"
        :title="pick('Close', 'Tutup')"
        :aria-label="pick('Close', 'Tutup')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <div class="flex-1 overflow-y-auto w-full pb-[28px] no-scrollbar flex flex-col">
      <!-- 0. Briefing Mode (Timed Slots vs Daily Pass — adapts SVG animations & copy) -->
      <div class="flex flex-col gap-[10px] px-[18px] py-[14px] w-full border-b border-[#f0f0f0]">
        <div class="flex items-center justify-between gap-2">
          <span class="font-707 font-medium text-[11.5px] text-black">{{ pick('Event Format', 'Format Acara') }}</span>
          <div class="inline-flex rounded-[7px] bg-black/[0.05] p-[2px]">
            <button
              type="button"
              @click="switchBriefingMode('timed_slots')"
              class="px-[9px] py-[3px] text-[11px] font-medium rounded-[5px] cursor-pointer transition-colors"
              :class="briefingMode !== 'daily_pass' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
            >{{ pick('Timed Slots', 'Slot Jam') }}</button>
            <button
              type="button"
              @click="switchBriefingMode('daily_pass')"
              class="px-[9px] py-[3px] text-[11px] font-medium rounded-[5px] cursor-pointer transition-colors"
              :class="briefingMode === 'daily_pass' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
            >{{ pick('Daily Pass', 'Harian') }}</button>
          </div>
        </div>
        <div v-if="briefingMode === 'daily_pass'" class="grid grid-cols-2 gap-[8px]">
          <div class="flex flex-col gap-[4px]">
            <span class="font-707 text-[10.5px] font-medium text-neutral-600">{{ pick('Max Days / Pass', 'Maks Hari / Pass') }}</span>
            <input
              type="number"
              min="1"
              max="14"
              :value="widget.props.graphicMaxDays ?? 2"
              @input="updateDailyMaxDays(Number(($event.target as HTMLInputElement).value))"
              class="h-[30px] px-[9px] rounded-[7px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none tabular-nums"
            />
          </div>
          <div class="flex flex-col gap-[4px]">
            <span class="font-707 text-[10.5px] font-medium text-neutral-600">{{ pick('Open Hours Label', 'Label Jam Buka') }}</span>
            <input
              type="text"
              maxlength="18"
              :value="widget.props.graphicOperatingHours ?? '10:00 – 22:00'"
              @input="editorStore.updateWidgetProps(widget.id, { graphicOperatingHours: ($event.target as HTMLInputElement).value })"
              placeholder="10:00 – 22:00"
              class="h-[30px] px-[9px] rounded-[7px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none"
            />
          </div>
        </div>
      </div>

      <!-- 1. Slide Switcher & Editor -->
      <InspectorSection :title="pick('Interactive Slides', 'Slide Interaktif')" :default-open="true" :summary="`${activeSlideIdx + 1} / ${slides.length}`">
        <div class="flex flex-col gap-[14px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Fixed 4-Step Rule Tabs (Permanent 4 Animation Steps — Copy Only Editable) -->
          <div class="grid grid-cols-4 gap-[5px] w-full">
            <button
              v-for="(s, idx) in slides"
              :key="s.id || idx"
              type="button"
              @click="selectSlide(idx)"
              class="h-[28px] px-[6px] rounded-[7px] text-[11px] font-707 font-medium cursor-pointer transition-colors border"
              :class="activeSlideIdx === idx
                ? 'bg-black text-white border-black'
                : 'bg-white text-black/70 border-black/15 hover:border-black'"
            >
              {{ pick('Rule {n}', 'Aturan {n}', { n: idx + 1 }) }}
            </button>
          </div>

          <template v-if="currentSlide">
            <!-- Headline -->
            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Headline', 'Judul') }}</p>
              <textarea
                rows="2"
                :value="getSlideLocalized('title')"
                @input="updateSlideLocalized('title', ($event.target as HTMLTextAreaElement).value)"
                class="px-[10px] py-[7px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none resize-none"
              />
            </div>

            <!-- Subtitle -->
            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Subtitle', 'Subjudul') }}</p>
              <input
                type="text"
                :value="getSlideLocalized('subtitle')"
                @input="updateSlideLocalized('subtitle', ($event.target as HTMLInputElement).value)"
                class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none"
              />
            </div>

            <!-- Key Points (1 per line) -->
            <div class="flex flex-col gap-[5px]">
              <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Key Rules (one per line)', 'Poin Aturan (1 per baris)') }}</p>
              <textarea
                rows="4"
                :value="getSlidePointsText()"
                @input="updateSlidePointsText(($event.target as HTMLTextAreaElement).value)"
                class="px-[10px] py-[7px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] leading-[18px] font-707 text-black outline-none resize-y"
              />
            </div>
          </template>
        </div>
      </InspectorSection>

      <!-- 2. CTA Labels & Destination -->
      <InspectorSection :title="pick('Confirm Action & Labels', 'Tombol & Aksi Lanjut')" :default-open="true">
        <div class="flex flex-col gap-[12px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <div class="flex flex-col gap-[5px]">
            <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Next Slide Button', 'Tombol Slide Berikutnya') }}</p>
            <input
              type="text"
              :value="getRootLocalized('nextButtonLabel')"
              @input="updateRootLocalized('nextButtonLabel', ($event.target as HTMLInputElement).value)"
              placeholder="GOT IT, NEXT"
              class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none"
            />
          </div>

          <div class="flex flex-col gap-[5px]">
            <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Final Slide-to-Agree Text', 'Teks Geser Setuju (Akhir)') }}</p>
            <input
              type="text"
              :value="getRootLocalized('agreeSlideLabel')"
              @input="updateRootLocalized('agreeSlideLabel', ($event.target as HTMLInputElement).value)"
              placeholder="SLIDE TO AGREE & CONTINUE"
              class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none"
            />
          </div>

          <div class="flex flex-col gap-[5px]">
            <p class="font-707 font-medium text-[11.5px] text-black">{{ pick('Go To Page After Agree', 'Halaman Tujuan Setelah Setuju') }}</p>
            <div class="relative">
              <select
                :value="widget.props.targetPageId || ''"
                @change="editorStore.updateWidgetProps(widget.id, { targetPageId: ($event.target as HTMLSelectElement).value })"
                class="appearance-none w-full h-[34px] pl-[10px] pr-[28px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none cursor-pointer"
              >
                <option value="">{{ pick('Next Page in Funnel (Auto)', 'Halaman Berikutnya (Otomatis)') }}</option>
                <option v-for="(p, pIdx) in editorStore.pages" :key="p.id" :value="p.id">
                  Page {{ pIdx + 1 }}: {{ p.page_name || p.title || 'Untitled' }}
                </option>
              </select>
              <ChevronDown class="pointer-events-none absolute right-[9px] top-1/2 -translate-y-1/2 size-[13.5px] text-black/55 stroke-[2]" />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 3. Full Legal Terms & Conditions Sheet -->
      <InspectorSection :title="pick('Full Legal Terms Sheet', 'Teks Syarat & Ketentuan Lengkap')" :default-open="false">
        <div class="flex flex-col gap-[10px] px-[18px] py-[14px] w-full">
          <input
            type="text"
            :value="getRootLocalized('fullTermsLinkLabel')"
            @input="updateRootLocalized('fullTermsLinkLabel', ($event.target as HTMLInputElement).value)"
            placeholder="Read full Terms & Conditions"
            class="h-[34px] px-[10px] rounded-[8px] border-[0.5px] border-[#aaa] bg-white text-[12px] font-707 text-black outline-none"
          />
          <textarea
            rows="7"
            :value="getRootLocalized('fullTermsBody')"
            @input="updateRootLocalized('fullTermsBody', ($event.target as HTMLTextAreaElement).value)"
            class="px-[10px] py-[8px] rounded-[8px] border-[0.5px] border-[#aaa] bg-white text-[11.5px] leading-[17px] font-707 text-black outline-none resize-y"
          />
        </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { X, ChevronDown } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import InspectorSection from './InspectorSection.vue';
import type { RulesBriefingSlide } from '../../types/editor.ts';
import {
  createDefaultRulesBriefingProps,
  createDailyPassRulesSlides,
  FF_FULL_TERMS_EN,
  FF_FULL_TERMS_ID,
  FF_DAILY_PASS_TERMS_EN,
  FF_DAILY_PASS_TERMS_ID
} from '../../utils/rulesBriefingDefaults.ts';

defineProps<{ isOpen: boolean }>();
defineEmits<{ (e: 'close'): void }>();

const editorStore = useEditorStore();
const { pick } = useI18n();

const widget = computed(() => {
  const sel = editorStore.selectedWidget;
  return sel?.type === 'RulesBriefing' ? sel : null;
});

const isBilingualCampaign = computed(() =>
  Boolean((editorStore.currentPage?.page_settings as any)?.bilingualEnabled || (editorStore.pages[0]?.page_settings as any)?.bilingualEnabled)
);
const isEditingId = computed(() => isBilingualCampaign.value && editorStore.previewGuestLocale === 'id');

const PERMANENT_PRESETS = ['entry_qr', 'session_timer', 'venue_rules', 'sales_final'] as const;
const defaultSlides = createDefaultRulesBriefingProps().slides;

const briefingMode = computed<'timed_slots' | 'daily_pass'>(() =>
  widget.value?.props?.briefingMode === 'daily_pass' ? 'daily_pass' : 'timed_slots'
);

function switchBriefingMode(mode: 'timed_slots' | 'daily_pass') {
  if (!widget.value || briefingMode.value === mode) return;
  const maxDays = Math.max(1, Math.min(14, Math.floor(Number(widget.value.props?.graphicMaxDays) || 2)));
  const current = cloneSlides();
  const presetSlides = mode === 'daily_pass' ? createDailyPassRulesSlides(maxDays) : defaultSlides;
  // Adapt Slide 1 (entry_qr) & Slide 2 (session_timer) copy while preserving custom Slide 3 & Slide 4
  const nextSlides = current.map((s, idx) => (idx <= 1 ? presetSlides[idx] : s));
  const nextTermsEn = mode === 'daily_pass' ? FF_DAILY_PASS_TERMS_EN : FF_FULL_TERMS_EN;
  const nextTermsId = mode === 'daily_pass' ? FF_DAILY_PASS_TERMS_ID : FF_FULL_TERMS_ID;
  editorStore.updateWidgetProps(widget.value.id, {
    briefingMode: mode,
    ...(mode === 'daily_pass'
      ? { graphicMaxDays: maxDays, graphicOperatingHours: widget.value.props?.graphicOperatingHours || '10:00 – 22:00' }
      : {}),
    slides: nextSlides,
    fullTermsBody: nextTermsEn,
    i18n: {
      ...(widget.value.props?.i18n || {}),
      id: {
        ...(widget.value.props?.i18n?.id || {}),
        fullTermsBody: nextTermsId
      }
    }
  });
}

function updateDailyMaxDays(raw: number) {
  if (!widget.value) return;
  const days = Math.max(1, Math.min(14, Math.floor(raw) || 1));
  const current = cloneSlides();
  const updatedSlide1 = createDailyPassRulesSlides(days)[0];
  current[0] = updatedSlide1;
  editorStore.updateWidgetProps(widget.value.id, {
    graphicMaxDays: days,
    slides: current
  });
}

const slides = computed<RulesBriefingSlide[]>(() => {
  const raw = Array.isArray(widget.value?.props?.slides) ? widget.value!.props.slides : [];
  return PERMANENT_PRESETS.map((preset, idx) => {
    const base = defaultSlides[idx];
    const custom = raw[idx];
    return {
      ...base,
      ...(custom || {}),
      id: custom?.id || base.id,
      visualPreset: preset
    };
  });
});
const activeSlideIdx = ref(0);

watch(() => widget.value?.props?.editorPreviewSlide, (val) => {
  if (typeof val === 'number' && val >= 0 && val < slides.value.length) {
    activeSlideIdx.value = val;
  }
}, { immediate: true });

const currentSlide = computed(() => slides.value[activeSlideIdx.value] || slides.value[0] || null);

function selectSlide(idx: number) {
  activeSlideIdx.value = idx;
  if (widget.value) {
    editorStore.updateWidgetProps(widget.value.id, { editorPreviewSlide: idx });
  }
}

function cloneSlides(): RulesBriefingSlide[] {
  return slides.value.map(s => ({
    ...s,
    points: [...(s.points || [])],
    i18n: s.i18n ? { id: { ...(s.i18n.id || {}), points: s.i18n.id?.points ? [...s.i18n.id.points] : undefined } } : undefined
  }));
}

function getSlideLocalized(field: 'eyebrow' | 'title' | 'subtitle'): string {
  if (!currentSlide.value) return '';
  if (isEditingId.value) return String(currentSlide.value.i18n?.id?.[field] || '');
  return String(currentSlide.value[field] || '');
}

function updateSlideLocalized(field: 'eyebrow' | 'title' | 'subtitle', value: string) {
  if (!widget.value || !currentSlide.value) return;
  const next = cloneSlides();
  const s = next[activeSlideIdx.value];
  if (isEditingId.value) {
    s.i18n = { ...(s.i18n || {}), id: { ...(s.i18n?.id || {}), [field]: value } };
  } else {
    s[field] = value;
  }
  editorStore.updateWidgetProps(widget.value.id, { slides: next });
}

function getSlidePointsText(): string {
  if (!currentSlide.value) return '';
  const arr = isEditingId.value
    ? (currentSlide.value.i18n?.id?.points || [])
    : (currentSlide.value.points || []);
  return arr.join('\n');
}

function updateSlidePointsText(raw: string) {
  if (!widget.value || !currentSlide.value) return;
  const arr = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const next = cloneSlides();
  const s = next[activeSlideIdx.value];
  if (isEditingId.value) {
    s.i18n = { ...(s.i18n || {}), id: { ...(s.i18n?.id || {}), points: arr } };
  } else {
    s.points = arr;
  }
  editorStore.updateWidgetProps(widget.value.id, { slides: next });
}

function getRootLocalized(field: 'nextButtonLabel' | 'agreeSlideLabel' | 'fullTermsLinkLabel' | 'fullTermsBody'): string {
  if (!widget.value) return '';
  if (isEditingId.value) return String(widget.value.props?.i18n?.id?.[field] || '');
  return String(widget.value.props?.[field] || '');
}

function updateRootLocalized(field: 'nextButtonLabel' | 'agreeSlideLabel' | 'fullTermsLinkLabel' | 'fullTermsBody', value: string) {
  if (!widget.value) return;
  if (isEditingId.value) {
    const prev = widget.value.props?.i18n || {};
    editorStore.updateWidgetProps(widget.value.id, {
      i18n: { ...prev, id: { ...(prev.id || {}), [field]: value } }
    });
  } else {
    editorStore.updateWidgetProps(widget.value.id, { [field]: value });
  }
}
</script>
