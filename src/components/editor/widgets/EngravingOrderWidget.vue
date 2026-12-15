<template>
  <div
    class="engraving-order-widget relative w-full flex-1 flex flex-col items-center justify-between px-[24px] pt-0 pb-[28px] select-none bg-transparent text-black font-707 overflow-visible"
    @click.stop
  >
    <!-- ═══════════════════════════════════════════════════════════════════════
         PURE ENGRAVING CONFIGURATOR (Zero Top Chips · Undisturbed Live Preview)
         ═══════════════════════════════════════════════════════════════════════ -->
    <div class="w-full flex flex-col items-center">
      <!-- Standard 707 Headline & Subtitle Header Block -->
      <div
        v-if="displayHeadline || displaySubtitle"
        class="w-full flex flex-col"
        :class="headerAlign === 'left' ? 'items-start text-left' : 'items-center text-center'"
      >
        <h2
          v-if="displayHeadline"
          :class="[
            headlineTypographyClass,
            headerAlign === 'left' ? 'text-left' : 'text-center max-w-[310px]'
          ]"
          class="font-707 font-medium text-black uppercase break-words whitespace-pre-line"
        >
          {{ displayHeadline }}
        </h2>
        <p
          v-if="displaySubtitle"
          :class="headerAlign === 'left' ? 'text-left' : 'text-center max-w-[300px]'"
          class="font-707 font-normal text-[12px] leading-[18px] text-[#737373] mt-[6px] whitespace-pre-line"
        >
          {{ displaySubtitle }}
        </p>
      </div>

      <!-- Giant Live Engraving Text Preview (Pure Museum-Stage Focal Point + Option B Gallery Eyebrow) -->
      <div
        class="w-full min-h-[124px] mt-[24px] mb-[18px] flex flex-col items-center justify-center gap-[8px] px-[8px] overflow-visible"
      >
        <div
          v-if="isLive && (editingIndex !== null || (addingAnotherMode && !isOrderSheetOpen && items.length > 0))"
          class="inline-flex items-center gap-[8px] select-none"
        >
          <span class="font-707 font-medium text-[10px] leading-[14px] uppercase text-black/40 tabular-nums">
            {{
              editingIndex !== null
                ? `EDITING ITEM ${String(editingIndex + 1).padStart(2, '0')}`
                : `ITEM ${String(items.length + 1).padStart(2, '0')}`
            }}
          </span>
          <button
            v-if="editingIndex !== null"
            type="button"
            @click.stop="cancelEditingItem"
            class="font-707 text-[10px] leading-[14px] uppercase text-black/45 hover:text-black underline underline-offset-2 bg-transparent border-0 p-0 cursor-pointer transition-colors"
          >
            Cancel
          </button>
        </div>

        <p
          class="text-center leading-[1.45] py-[6px] px-[12px] break-words max-w-full transition-all duration-150"
          :class="isLive && !draftText.trim() && items.length === 0 ? 'text-black/22' : 'text-black'"
          :style="previewTextStyle"
        >
          {{ previewDisplayText }}
        </p>
      </div>

      <!-- 707 Luxury Underline Input (Matches FieldInput / RegistrationForm Tokens) -->
      <div class="w-full flex flex-col items-start">
        <div
          class="w-full flex items-center gap-[8px] pt-[8px] pb-[10px] relative"
          :class="isInputShaking ? 'animate-luxury-jitter' : ''"
        >
          <input
            ref="inputRef"
            :value="draftText"
            type="text"
            :maxlength="maxChars"
            :readonly="!isLive"
            :placeholder="resolvedInputPlaceholder"
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            @input="onTextInput"
            @focus="isInputFocused = true"
            @blur="isInputFocused = false"
            @keydown.enter.prevent="handleEnterKey"
            class="font-707 font-normal text-[14px] leading-[20px] w-full bg-transparent outline-none border-none p-0 m-0 text-center transition-colors duration-200 relative z-10 placeholder:text-[#737373] placeholder:font-normal rounded-none"
            :class="errorMessage ? 'text-[#9b0707]' : 'text-black'"
          />

          <!-- 707 Error Alert Icon -->
          <div
            v-if="errorMessage"
            class="size-[16px] shrink-0 flex items-center justify-center text-[#9b0707] absolute right-0 z-10 pointer-events-none"
          >
            <AlertCircle class="size-[15px] stroke-[1.75]" />
          </div>

          <!-- 1. Luxury Underline - Resting 0.5px Base Line (#d4d4d4) -->
          <div class="luxury-input-line-base" />

          <!-- 2. Luxury Underline - Animated Active Line (Expands on focus / error) -->
          <div
            class="luxury-input-line-active"
            :class="errorMessage
              ? 'scale-x-100 bg-[#9b0707]'
              : (isInputFocused || draftText.length > 0 ? 'scale-x-100 bg-black' : 'scale-x-0 bg-black')"
          />
        </div>

        <!-- Helper / Live Character Counter Row (Clean — Slot Indicator Lives Above Preview) -->
        <div class="w-full flex items-center justify-between pt-[7px] min-h-[20px] gap-2">
          <span
            v-if="errorMessage"
            class="font-707 font-normal text-[11px] leading-[14px] text-[#9b0707] truncate"
          >
            {{ errorMessage }}
          </span>
          <span
            v-else-if="statusNotice"
            class="font-707 font-normal text-[11px] leading-[14px] text-black/75 truncate"
          >
            {{ statusNotice }}
          </span>
          <span v-else class="font-707 font-normal text-[11px] leading-[14px] text-[#737373]" />

          <span
            class="font-707 font-normal text-[11px] leading-[14px] tabular-nums shrink-0"
            :class="draftText.length >= maxChars ? 'text-black font-medium' : 'text-[#737373]'"
          >
            {{ draftText.length }}/{{ maxChars }}
          </span>
        </div>

        <!-- Optional Customer Note / Product Description for Engraver -->
        <div
          v-if="showNoteInput"
          class="w-full flex items-center gap-[8px] pt-[18px] pb-[10px] relative"
        >
          <input
            :value="draftNote"
            type="text"
            maxlength="80"
            :readonly="!isLive"
            :placeholder="resolvedNotePlaceholder"
            autocomplete="off"
            @input="onNoteInput"
            @focus="isNoteFocused = true"
            @blur="isNoteFocused = false"
            @keydown.enter.prevent="handleEnterKey"
            class="font-707 font-normal text-[12.5px] leading-[18px] w-full bg-transparent outline-none border-none p-0 m-0 text-center text-black transition-colors duration-200 relative z-10 placeholder:text-[#737373] placeholder:font-normal rounded-none"
          />
          <div class="luxury-input-line-base" />
          <div
            class="luxury-input-line-active"
            :class="isNoteFocused || draftNote.length > 0 ? 'scale-x-100 bg-black' : 'scale-x-0 bg-black'"
          />
        </div>
      </div>

      <!-- Font Selector Section (Sharp 707 Choice Tile Tokens · Airy Gap Below Inputs) -->
      <div
        class="w-full flex flex-col items-center"
        :class="showNoteInput ? 'mt-[30px]' : 'mt-[50px]'"
      >
        <div class="w-full flex items-baseline justify-between mb-[12px]">
          <span class="font-707 font-medium text-[11px] leading-[14px] uppercase text-[#737373]">
            {{ displayFontPickerLabel }}
          </span>
          <span class="font-707 font-medium text-[11px] leading-[14px] uppercase text-black">
            {{ selectedFont.name }}
          </span>
        </div>

        <div class="w-full grid grid-cols-5 gap-[8px]">
          <button
            v-for="font in presetFonts"
            :key="font.id"
            type="button"
            @click.stop="selectFont(font.id)"
            class="aspect-square rounded-none border-[0.5px] border-solid flex items-center justify-center transition-all duration-150 cursor-pointer outline-none"
            :class="selectedFontId === font.id
              ? 'bg-black text-white border-black'
              : 'bg-transparent text-black border-[#d4d4d4] hover:border-black/60 hover:bg-black/[0.03]'"
            :title="font.name"
            :aria-label="`Select ${font.name}`"
            :aria-pressed="selectedFontId === font.id"
          >
            <span
              class="leading-[1.4] px-[4px] pointer-events-none"
              :style="{
                fontFamily: font.fontFamily,
                fontWeight: font.fontWeight ?? 400,
                fontStyle: font.fontStyle ?? 'normal',
                fontSize: `${Math.round(18 * (font.previewScale ?? 1))}px`
              }"
            >
              Aa
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- Single Primary Bottom Action Button (Shown inline only when Position = Inline; Sticky Bottom is rendered globally) -->
    <div v-if="!hideInFlowButton" class="w-full mt-[36px] flex flex-col">
      <button
        type="button"
        @click.stop="triggerPrimaryAction"
        :class="primaryButtonClass"
        :style="primaryButtonStyle"
        class="w-full px-[16px] py-[12px] rounded-[0px] font-707 font-medium text-[14px] leading-[18px] uppercase flex items-center justify-center gap-[6px] cursor-pointer outline-none shadow-none"
      >
        <span>{{ editingIndex !== null ? 'SAVE & REVIEW' : displaySubmitLabel }}</span>
        <span
          v-if="isLive && editingIndex === null && pendingSummaryCount > 0"
          class="opacity-70 font-normal tabular-nums"
        >
          ({{ pendingSummaryCount }})
        </span>
      </button>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         UNIFIED ORDER LIST & CONFIRM BOTTOM SHEET (Pure Dark Scrim, Zero Blur)
         Replaces both top chips and separate summary page
         ═══════════════════════════════════════════════════════════════════════ -->
    <Transition name="apple-bottom-sheet">
      <div
        v-if="isOrderSheetOpen"
        class="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden"
        @click.stop="closeOrderSheet"
        @touchstart.stop
        @touchmove.stop
        @touchend.stop
      >
        <!-- Solid Dark Scrim (No Gaussian Blur) -->
        <div class="absolute inset-0 bg-black/45 transition-opacity" />

        <!-- 707 Monochrome Swiss Bottom Sheet -->
        <div
          @click.stop="handleOrderSheetCardClick"
          class="apple-bottom-sheet-card relative z-10 w-full max-h-[84%] bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
        >
          <!-- Sheet Header -->
          <div class="shrink-0 bg-[#f2f2f2] px-[24px] pt-[24px] pb-[14px] flex items-center justify-between select-none">
            <div class="flex items-baseline gap-[6px] min-w-0">
              <span class="font-707 font-medium text-[13.5px] leading-tight text-black uppercase truncate">
                {{ displaySummaryTitle }}
              </span>
              <span class="font-707 text-[12px] text-black/45 tabular-nums shrink-0">
                ({{ summaryDisplayItems.length }})
              </span>
            </div>
            <button
              type="button"
              @click.stop="closeOrderSheet"
              class="font-707 text-[11.5px] font-medium uppercase text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0 shrink-0"
            >
              CLOSE
            </button>
          </div>

          <!-- Clean Borderless Engraving Order Rows (Direct on #f2f2f2 · Hairline Dividers Only) -->
          <div class="flex-1 min-h-0 overflow-y-auto px-[24px] pb-[12px] flex flex-col divide-y-[0.5px] divide-black/10 no-scrollbar">
            <div
              v-for="(item, idx) in summaryDisplayItems"
              :key="item.id"
              class="group w-full py-[14px] bg-transparent flex items-center justify-between gap-[12px]"
            >
              <!-- Left: Index + Exact Rendered Font Preview + Font Name -->
              <div
                class="flex items-center gap-[12px] min-w-0 flex-1"
                :class="isLive ? 'cursor-pointer' : ''"
                @click.stop="isLive ? editFromOrderSheet(idx) : undefined"
              >
                <span class="font-707 text-[11px] font-medium text-black/40 tabular-nums shrink-0 self-start pt-[4px]">
                  {{ idx + 1 }}.
                </span>
                <div class="flex flex-col items-start gap-[3px] min-w-0 flex-1 overflow-visible">
                  <span
                    class="text-black leading-[1.45] py-[3px] px-[8px] -mx-[8px] -my-[3px] inline-block break-words max-w-full"
                    :style="summaryItemTextStyle(item)"
                  >
                    {{ item.text }}
                  </span>
                  <span class="font-707 font-normal text-[9.5px] leading-[12px] uppercase text-black/45">
                    {{ item.fontName }}
                  </span>
                  <span v-if="item.note" class="font-707 font-normal text-[11px] leading-[15px] text-black/70 mt-[1px] break-words">
                    Note: {{ item.note }}
                  </span>
                </div>
              </div>

              <!-- Right: Clean Borderless Edit + Remove Controls (Live Mode) -->
              <div v-if="isLive" class="flex items-center gap-[10px] shrink-0">
                <button
                  type="button"
                  @click.stop="editFromOrderSheet(idx)"
                  class="bg-transparent border-0 p-0 text-[11px] font-medium uppercase text-black/70 hover:text-black underline underline-offset-[3px] transition-colors cursor-pointer"
                >
                  EDIT
                </button>
                <button
                  type="button"
                  @click.stop="removeFromOrderSheet(idx)"
                  class="size-[24px] rounded-none border-0 flex items-center justify-center text-black/40 hover:text-black transition-colors cursor-pointer bg-transparent"
                  aria-label="Remove item"
                  title="Remove item"
                >
                  <X class="size-[13.5px] stroke-[1.8]" />
                </button>
              </div>
            </div>
          </div>

          <!-- Sticky Bottom Confirmation Actions -->
          <div class="shrink-0 bg-[#f2f2f2] px-[24px] pt-[12px] pb-[24px] border-t-[0.5px] border-black/10 flex flex-col gap-[8px] w-full">
            <button
              type="button"
              :disabled="isLive && (submitting || items.length === 0)"
              @click.stop="handleConfirmOrder"
              :class="primaryButtonClass"
              :style="primaryButtonStyle"
              class="w-full px-[16px] py-[12px] rounded-[0px] font-707 font-medium text-[14px] leading-[18px] uppercase flex items-center justify-center gap-[8px] cursor-pointer outline-none shadow-none disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Loader2 v-if="submitting" class="size-[15px] animate-spin" />
              <span>{{ displayConfirmLabel }}</span>
            </button>

            <button
              v-if="!isLive || items.length < maxItems"
              type="button"
              :disabled="submitting"
              @click.stop="handleAddAnotherFromSheet"
              :class="secondaryButtonClass"
              :style="secondaryButtonStyle"
              class="w-full px-[16px] py-[12px] rounded-[0px] font-707 font-medium text-[14px] leading-[18px] uppercase flex items-center justify-center cursor-pointer outline-none shadow-none disabled:opacity-45"
            >
              {{ displayAddAnotherLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import { X, Loader2, AlertCircle } from 'lucide-vue-next';
import type { EngravingOrderItem, EngravingOrderProps } from '../../../types/editor.ts';
import {
  ENGRAVING_SAMPLE_ITEMS,
  createDefaultEngravingOrderProps,
  resolveEngravingFonts,
  resolveEngravingFont,
  sanitizeEngravingText,
  sanitizeEngravingNote
} from '../../../utils/engravingDefaults.ts';
import { isLightHex, normalizeHex } from '../../../utils/colorUtils.ts';

const props = withDefaults(defineProps<{
  widgetProps?: Partial<EngravingOrderProps>;
  isLive?: boolean;
  isSelected?: boolean;
  isSetupOpen?: boolean;
  hideInFlowButton?: boolean;
  initialItems?: EngravingOrderItem[];
  submitting?: boolean;
}>(), {
  isLive: false,
  isSelected: false,
  isSetupOpen: true,
  hideInFlowButton: false,
  submitting: false
});

const emit = defineEmits<{
  (e: 'change', items: EngravingOrderItem[]): void;
  (e: 'confirm', items: EngravingOrderItem[]): void;
  (e: 'ui-state', state: { pendingCount: number; isEditing: boolean; sheetOpen: boolean }): void;
  (e: 'exit-preview'): void;
  (e: 'select-widget'): void;
}>();

const defaults = createDefaultEngravingOrderProps();

const maxChars = computed(() => Math.max(1, Math.min(40, Number(props.widgetProps?.maxChars) || defaults.maxChars)));
const maxItems = computed(() => Math.max(1, Math.min(20, Number(props.widgetProps?.maxItems) || defaults.maxItems)));
const allowSpaces = computed(() => props.widgetProps?.allowSpaces !== false);
const allowNumbers = computed(() => props.widgetProps?.allowNumbers !== false);

const displayHeadline = computed(() => {
  if (props.widgetProps?.title !== undefined) return props.widgetProps.title;
  if (props.widgetProps?.headline !== undefined) return props.widgetProps.headline;
  return defaults.headline;
});
const displaySubtitle = computed(() => (props.widgetProps?.subtitle || '').trim());
const headerAlign = computed<'center' | 'left'>(() =>
  props.widgetProps?.headerAlign === 'left' ? 'left' : 'center'
);
const headlineTypographyClass = computed(() => {
  switch (props.widgetProps?.titleTypographyStyle || 'heading-3') {
    case 'headline-1': return 'text-[32px] leading-[36px]';
    case 'heading-1': return 'text-[24px] leading-[30px]';
    case 'heading-2': return 'text-[22px] leading-[28px]';
    case 'heading-4': return 'text-[14px] leading-[20px]';
    case 'heading-3':
    default: return 'text-[18px] leading-[24px]';
  }
});

function resolveButtonClass(variant: string): string {
  if (variant === 'custom') return 'apple-cta-btn border-0 border-none';
  if (variant === 'ghost') return 'bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5 apple-cta-btn';
  if (variant === 'white') return 'bg-white text-black apple-cta-btn-white apple-cta-btn border-[0.5px] border-solid border-black/15 hover:bg-neutral-50';
  return 'bg-black text-white apple-cta-btn-dark apple-cta-btn border-0 border-none';
}

function resolveButtonStyle(variant: string, customColor?: string): Record<string, string> {
  const base: Record<string, string> = { height: '48px' };
  if (variant === 'custom') {
    const bg = normalizeHex(customColor, '#0D72CB');
    base.backgroundColor = bg;
    base.color = isLightHex(bg) ? '#111111' : '#FFFFFF';
  }
  return base;
}

const primaryVariant = computed(() => props.widgetProps?.primaryButtonVariant || 'black');
const secondaryVariant = computed(() => props.widgetProps?.secondaryButtonVariant || 'ghost');

const primaryButtonClass = computed(() => resolveButtonClass(primaryVariant.value));
const secondaryButtonClass = computed(() => resolveButtonClass(secondaryVariant.value));
const primaryButtonStyle = computed(() => resolveButtonStyle(primaryVariant.value, props.widgetProps?.primaryButtonColor));
const secondaryButtonStyle = computed(() => resolveButtonStyle(secondaryVariant.value, props.widgetProps?.secondaryButtonColor));

const displayPreviewPlaceholder = computed(() => props.widgetProps?.previewPlaceholder || defaults.previewPlaceholder);
const resolvedInputPlaceholder = computed(() => {
  const custom = (props.widgetProps?.inputPlaceholder || '').trim();
  if (!custom || /^your text \(max \d+ characters\)$/i.test(custom)) {
    return `Your Text (Max ${maxChars.value} Characters)`;
  }
  return custom.replace(/\{max\}/gi, String(maxChars.value));
});
const displayFontPickerLabel = computed(() => props.widgetProps?.fontPickerLabel || defaults.fontPickerLabel);
const showNoteInput = computed(() => props.widgetProps?.showNoteInput !== false);
const resolvedNotePlaceholder = computed(() => {
  const custom = (props.widgetProps?.notePlaceholder || '').trim();
  return custom || defaults.notePlaceholder || 'Product / Note for Engraver (e.g. Black Tumbler)';
});
const displaySummaryTitle = computed(() => props.widgetProps?.summaryTitle || defaults.summaryTitle);
const displayAddAnotherLabel = computed(() => props.widgetProps?.addAnotherLabel || defaults.addAnotherLabel);
const displaySubmitLabel = computed(() => props.widgetProps?.submitLabel || defaults.submitLabel);
const displayConfirmLabel = computed(() => props.widgetProps?.confirmLabel || defaults.confirmLabel);

const presetFonts = computed(() => resolveEngravingFonts(props.widgetProps?.fontLabelOverrides));

const orderSheetOpen = ref<boolean>(false);
const isOrderSheetOpen = computed<boolean>(() => {
  if (!props.isLive) {
    return Boolean(props.isSetupOpen && props.widgetProps?.editorPreviewStep === 'summary');
  }
  return orderSheetOpen.value;
});

const items = ref<EngravingOrderItem[]>(
  Array.isArray(props.initialItems) && props.initialItems.length > 0
    ? props.initialItems.map(item => ({ ...item }))
    : []
);
const draftText = ref<string>('');
const draftNote = ref<string>('');
const selectedFontId = ref<string>(presetFonts.value[0]?.id || 'font-1');
const editingIndex = ref<number | null>(null);
const addingAnotherMode = ref<boolean>(false);
const errorMessage = ref<string>('');
const statusNotice = ref<string>('');
const isInputFocused = ref<boolean>(false);
const isNoteFocused = ref<boolean>(false);
const isInputShaking = ref<boolean>(false);
const inputRef = ref<HTMLInputElement | null>(null);

let noticeTimer: ReturnType<typeof setTimeout> | null = null;

function flashNotice(msg: string) {
  statusNotice.value = msg;
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    statusNotice.value = '';
  }, 2200);
}

function triggerShake(msg: string) {
  errorMessage.value = msg;
  isInputShaking.value = false;
  requestAnimationFrame(() => {
    isInputShaking.value = true;
    setTimeout(() => {
      isInputShaking.value = false;
    }, 360);
  });
}

// Keep in sync when parent resets or hydrates initialItems
watch(
  () => props.initialItems,
  (next) => {
    if (!props.isLive) return;
    if (Array.isArray(next) && next.length > 0 && items.value.length === 0) {
      items.value = next.map(item => ({ ...item }));
    }
  }
);

const selectedFont = computed(() =>
  resolveEngravingFont(selectedFontId.value, props.widgetProps?.fontLabelOverrides)
);

const activeStageFallbackItem = computed(() => {
  if (!props.isLive || draftText.value.trim() || items.value.length === 0) return null;
  if (isOrderSheetOpen.value || !addingAnotherMode.value) {
    return items.value[items.value.length - 1];
  }
  return null;
});

const previewDisplayText = computed(() => {
  if (!props.isLive) return displayPreviewPlaceholder.value;
  if (draftText.value.trim()) return draftText.value;
  if (activeStageFallbackItem.value) return activeStageFallbackItem.value.text;
  return displayPreviewPlaceholder.value;
});

const previewTextStyle = computed(() => {
  const font = activeStageFallbackItem.value
    ? resolveEngravingFont(activeStageFallbackItem.value.fontId, props.widgetProps?.fontLabelOverrides)
    : selectedFont.value;
  const len = previewDisplayText.value.length;
  const basePx = len <= 7 ? 42 : len <= 12 ? 32 : 24;
  const scaledPx = Math.round(basePx * (font.previewScale ?? 1));
  return {
    fontFamily: font.fontFamily,
    fontWeight: font.fontWeight ?? 400,
    fontStyle: font.fontStyle ?? 'normal',
    letterSpacing: font.letterSpacing ?? '0.02em',
    fontSize: `${scaledPx}px`
  };
});

function summaryItemTextStyle(item: EngravingOrderItem) {
  const font = resolveEngravingFont(item.fontId, props.widgetProps?.fontLabelOverrides);
  const len = item.text.length;
  const basePx = len <= 7 ? 26 : len <= 12 ? 21 : 17;
  const scaledPx = Math.round(basePx * (font.summaryScale ?? 1));
  return {
    fontFamily: font.fontFamily,
    fontWeight: font.fontWeight ?? 400,
    fontStyle: font.fontStyle ?? 'normal',
    letterSpacing: font.letterSpacing ?? '0.02em',
    fontSize: `${scaledPx}px`
  };
}

const summaryDisplayItems = computed<EngravingOrderItem[]>(() => {
  if (!props.isLive) {
    return ENGRAVING_SAMPLE_ITEMS.map(sample => {
      const font = resolveEngravingFont(sample.fontId, props.widgetProps?.fontLabelOverrides);
      return { ...sample, fontName: font.name, fontFamily: font.fontFamily };
    });
  }
  return items.value;
});

const pendingSummaryCount = computed(() => {
  const hasDraft = Boolean(draftText.value.trim());
  if (editingIndex.value !== null) return items.value.length;
  return items.value.length + (hasDraft ? 1 : 0);
});

function emitChange() {
  emit('change', items.value.map(i => ({ ...i })));
}

function onTextInput(e: Event) {
  if (!props.isLive) return;
  const target = e.target as HTMLInputElement;
  const cleaned = sanitizeEngravingText(target.value, {
    maxChars: maxChars.value,
    allowSpaces: allowSpaces.value,
    allowNumbers: allowNumbers.value
  });
  draftText.value = cleaned;
  if (target.value !== cleaned) {
    target.value = cleaned;
  }
  if (errorMessage.value) errorMessage.value = '';
}

function onNoteInput(e: Event) {
  if (!props.isLive) return;
  const target = e.target as HTMLInputElement;
  const cleaned = sanitizeEngravingNote(target.value);
  draftNote.value = cleaned;
  if (target.value !== cleaned) {
    target.value = cleaned;
  }
}

function selectFont(fontId: string) {
  selectedFontId.value = fontId;
  if (props.isLive && editingIndex.value !== null && items.value[editingIndex.value]) {
    const font = resolveEngravingFont(fontId, props.widgetProps?.fontLabelOverrides);
    items.value[editingIndex.value] = {
      ...items.value[editingIndex.value],
      fontId: font.id,
      fontName: font.name,
      fontFamily: font.fontFamily
    };
    emitChange();
  }
}

function commitDraftItem(): boolean {
  const text = sanitizeEngravingText(draftText.value, {
    maxChars: maxChars.value,
    allowSpaces: allowSpaces.value,
    allowNumbers: allowNumbers.value
  }).trim();

  if (!text) return false;

  const font = selectedFont.value;
  const note = sanitizeEngravingNote(draftNote.value).trim();
  if (editingIndex.value !== null && items.value[editingIndex.value]) {
    const nextItem: EngravingOrderItem = {
      ...items.value[editingIndex.value],
      text,
      fontId: font.id,
      fontName: font.name,
      fontFamily: font.fontFamily
    };
    if (note) nextItem.note = note;
    else delete nextItem.note;
    items.value[editingIndex.value] = nextItem;
    editingIndex.value = null;
  } else {
    if (items.value.length >= maxItems.value) {
      triggerShake(`Maximum ${maxItems.value} items per order.`);
      return false;
    }
    items.value.push({
      id: `eng_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      fontId: font.id,
      fontName: font.name,
      fontFamily: font.fontFamily,
      ...(note ? { note } : {})
    });
  }
  draftText.value = '';
  draftNote.value = '';
  errorMessage.value = '';
  emitChange();
  return true;
}

function handleSaveEditedItem() {
  if (!props.isLive) return;
  if (!draftText.value.trim()) {
    triggerShake('Enter text for this item first.');
    inputRef.value?.focus();
    return;
  }
  const saved = commitDraftItem();
  if (saved) {
    flashNotice('Item updated');
    orderSheetOpen.value = true;
  }
}

function cancelEditingItem() {
  editingIndex.value = null;
  addingAnotherMode.value = false;
  draftText.value = '';
  draftNote.value = '';
  errorMessage.value = '';
  if (items.value.length > 0) {
    orderSheetOpen.value = true;
  }
}

function handleEnterKey() {
  if (!props.isLive) return;
  if (editingIndex.value !== null) {
    handleSaveEditedItem();
    return;
  }
  if (draftText.value.trim()) {
    handleOpenReviewSheet();
  }
}

function closeOrderSheet() {
  if (!props.isLive) {
    emit('exit-preview');
    return;
  }
  orderSheetOpen.value = false;
  // When reviewing a single item without tapping "Engrave Another Item",
  // dismissing the modal restores that item directly into the input so it doesn't show "next item".
  if (!addingAnotherMode.value && items.value.length === 1 && !draftText.value.trim() && editingIndex.value === null) {
    startEditingItem(0);
  }
}

function handleOrderSheetCardClick() {
  if (!props.isLive) {
    emit('select-widget');
  }
}

watch(
  [() => props.isSelected, () => props.isSetupOpen],
  ([selected, setupOpen], [prevSelected, prevSetupOpen]) => {
    if (props.isLive) return;
    if (props.widgetProps?.editorPreviewStep !== 'summary') return;
    if ((prevSelected && !selected) || (prevSetupOpen && !setupOpen)) {
      emit('exit-preview');
    }
  }
);

function handleOpenReviewSheet() {
  if (!props.isLive) return;
  if (draftText.value.trim()) {
    const ok = commitDraftItem();
    if (!ok) return;
  }
  if (items.value.length === 0) {
    triggerShake('Please enter your engraving text.');
    inputRef.value?.focus();
    return;
  }
  editingIndex.value = null;
  addingAnotherMode.value = false;
  orderSheetOpen.value = true;
}

function startEditingItem(idx: number) {
  const item = items.value[idx];
  if (!item) return;
  editingIndex.value = idx;
  draftText.value = item.text;
  draftNote.value = item.note || '';
  selectedFontId.value = item.fontId;
  errorMessage.value = '';
  nextTick(() => inputRef.value?.focus());
}

function editFromOrderSheet(idx: number) {
  orderSheetOpen.value = false;
  startEditingItem(idx);
}

function removeItem(idx: number) {
  items.value.splice(idx, 1);
  if (editingIndex.value === idx) {
    editingIndex.value = null;
    draftText.value = '';
    draftNote.value = '';
  } else if (editingIndex.value !== null && editingIndex.value > idx) {
    editingIndex.value -= 1;
  }
  emitChange();
}

function removeFromOrderSheet(idx: number) {
  removeItem(idx);
  if (items.value.length === 0) {
    orderSheetOpen.value = false;
  }
}

function handleAddAnotherFromSheet() {
  if (!props.isLive) return;
  editingIndex.value = null;
  addingAnotherMode.value = true;
  draftText.value = '';
  draftNote.value = '';
  errorMessage.value = '';
  orderSheetOpen.value = false;
  nextTick(() => inputRef.value?.focus());
}

function handleConfirmOrder() {
  if (!props.isLive || props.submitting) return;
  if (items.value.length === 0) {
    orderSheetOpen.value = false;
    return;
  }
  const confirmed = items.value.map(i => ({ ...i }));
  orderSheetOpen.value = false;
  emitChange();
  emit('confirm', confirmed);
}
function triggerPrimaryAction() {
  if (editingIndex.value !== null) {
    handleSaveEditedItem();
  } else {
    handleOpenReviewSheet();
  }
}

watch(
  [pendingSummaryCount, editingIndex, isOrderSheetOpen],
  ([count, editIdx, sheetOpen]) => {
    emit('ui-state', {
      pendingCount: count,
      isEditing: editIdx !== null,
      sheetOpen: Boolean(sheetOpen)
    });
  },
  { immediate: true }
);

defineExpose({
  triggerPrimaryAction
});
</script>
