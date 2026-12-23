<template>
  <div
    class="time-slot-picker-widget relative w-full font-707 select-none text-left flex flex-col"
    :class="isFocusedPage ? 'h-full flex-1 justify-between overflow-hidden' : 'py-[4px]'"
    data-name="Time Slot Picker"
  >
    <!-- Scrollable Picker Area (Swipeable Date Cards + 0.5px Outline Time Slot Grid) -->
    <div
      class="w-full px-[24px] flex flex-col gap-[18px]"
      :class="isFocusedPage ? 'flex-1 min-h-0 overflow-y-auto no-scrollbar pb-[24px]' : ''"
    >
      <!-- Heading & Subtitle -->
      <div v-if="displayTitle || displaySubtitle" class="flex flex-col gap-[4px] w-full">
        <h3
          v-if="displayTitle"
          data-707-inline="headline"
          :class="titleClass"
          class="font-707 font-medium text-black uppercase tracking-tight whitespace-pre-line break-words"
        >
          {{ displayTitle }}<span v-if="widgetProps.required !== false" class="text-[#9b0707] ml-[2px]">*</span>
        </h3>
        <p
          v-if="displaySubtitle"
          data-707-inline="subtitle"
          class="font-707 font-normal text-[12px] leading-[17px] text-[#595959] whitespace-pre-line"
        >
          {{ displaySubtitle }}
        </p>
      </div>

      <template v-if="availableDates.length > 0">
        <!-- 1. Horizontally Swipeable Sharp 0.5px Outline Date Cards -->
        <div class="w-full flex flex-col gap-[8px]">
          <span class="font-707 font-medium text-[10px] leading-[13px] uppercase tracking-[0.06em] text-[#737373]">
            {{ isId ? 'PILIH TANGGAL' : 'SELECT DATE' }}
          </span>

          <div
            ref="dateStripRef"
            class="-mx-[16px] px-[16px] scroll-px-[16px] flex items-stretch gap-[8px] overflow-x-auto no-scrollbar snap-x snap-mandatory pb-[2px]"
            @touchstart.stop
            @mousedown.stop
          >
            <button
              v-for="dIso in availableDates"
              :key="dIso"
              :data-date-iso="dIso"
              type="button"
              :disabled="isDateClosed(dIso)"
              @click.stop="selectDate(dIso)"
              class="snap-start relative min-w-[66px] px-[10px] py-[10px] rounded-none border-[0.5px] border-solid flex flex-col items-center justify-center gap-[2px] shrink-0 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              :class="dateCardClass(dIso)"
            >
              <span
                class="font-707 text-[9.5px] leading-[11px] uppercase tracking-[0.06em]"
                :class="activeDate === dIso ? 'text-white/70' : 'text-[#888888]'"
              >
                {{ chipOf(dIso).weekday }}
              </span>
              <span class="font-707 font-medium text-[18px] leading-[22px] tabular-nums">
                {{ chipOf(dIso).day }}
              </span>
              <span
                class="font-707 text-[9.5px] leading-[11px] uppercase tracking-[0.05em]"
                :class="activeDate === dIso ? 'text-white/75' : 'text-[#888888]'"
              >
                {{ chipOf(dIso).month }}
              </span>
              <span
                v-if="selectedCountForDate(dIso) > 0"
                class="flex items-center justify-center gap-[2.5px] mt-[4px]"
              >
                <span
                  v-for="dot in Math.min(4, selectedCountForDate(dIso))"
                  :key="dot"
                  class="size-[4px] rounded-full"
                  :class="activeDate === dIso ? 'bg-[#60b0ff]' : 'bg-[#0D72CB]'"
                />
              </span>
            </button>
          </div>
        </div>

        <!-- 2. Clean 2-Column Sharp 0.5px Outline Time Slots -->
        <div class="w-full mt-[12px] flex flex-col gap-[8px]">
          <div class="flex items-center justify-between gap-[8px]">
            <span class="font-707 font-medium text-[10px] leading-[13px] uppercase tracking-[0.06em] text-[#737373]">
              {{ isId ? 'JADWAL MASUK (WIB)' : 'ARRIVAL TIME (WIB)' }}
            </span>
            <span class="font-707 text-[10.5px] leading-[13px] text-[#595959]">
              {{ formatIsoDateShort(activeDate, guestLocale) }}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-[8px] w-full">
            <button
              v-for="slot in slotsForActiveDate"
              :key="slot.optionId"
              type="button"
              :disabled="isSlotDisabled(slot)"
              @click.stop="toggleSlot(slot)"
              class="relative min-h-[44px] px-[12px] py-[8px] rounded-none border-[0.5px] border-solid flex items-center justify-between gap-[6px] text-left transition-colors cursor-pointer disabled:cursor-not-allowed"
              :class="slotButtonClass(slot)"
            >
              <div class="flex flex-col items-start min-w-0">
                <span
                  class="font-707 font-medium text-[12.5px] leading-[16px] tabular-nums"
                  :class="isSlotUnavailable(slot) ? 'line-through' : ''"
                >
                  {{ slot.label }}
                </span>
                <span
                  v-if="slotStatusNote(slot)"
                  class="font-707 text-[9.5px] leading-[12px] tabular-nums mt-[1px]"
                  :class="slotSubtextClass(slot)"
                >
                  {{ slotStatusNote(slot) }}
                </span>
              </div>

              <span
                v-if="selectionNumberForSlot(slot) > 0"
                class="font-707 font-medium text-[11px] leading-none tabular-nums text-white/85 shrink-0"
              >
                {{ selectionNumberForSlot(slot) }}
              </span>
            </button>
          </div>

          <!-- Quota Warning -->
          <p
            v-if="quotaHint"
            class="font-707 text-[11px] leading-[15px] text-[#9b0707] m-0 pt-[2px]"
          >
            {{ quotaHint }}
          </p>

          <!-- Full Slot Access Hint Trigger (707 Blue Accent Sharp 0.5px Outline Container + Lamp Icon) -->
          <button
            v-if="showFullSlotHintTrigger"
            type="button"
            @click.stop="openFullSlotModal(null)"
            class="mt-[24px] w-full min-h-[44px] px-[14px] py-[10px] rounded-none border-[0.5px] border-solid border-[#0D72CB] bg-[#0D72CB]/[0.035] hover:bg-[#0D72CB]/[0.08] active:bg-[#0D72CB]/[0.12] flex items-center justify-between gap-[10px] text-left cursor-pointer transition-colors group"
            data-name="Full Slot Access Hint Button"
          >
            <span class="flex items-center gap-[9px] min-w-0">
              <Lightbulb class="size-[15px] text-[#0D72CB] stroke-[1.85] shrink-0" />
              <span class="font-707 font-medium text-[12px] leading-[16px] text-[#0D72CB] truncate">
                {{ fullSlotHintLabelText }}
              </span>
            </span>
            <ChevronRight class="size-[14px] text-[#0D72CB]/80 group-hover:translate-x-[2px] transition-transform shrink-0" />
          </button>
        </div>

        <!-- Inline Trigger (Only when sharing a page with RegistrationForm / another sticky CTA) -->
        <button
          v-if="!isFocusedPage && localSelected.length > 0"
          type="button"
          @click.stop="openBookingListModal"
          class="w-full h-[44px] rounded-none border-[0.5px] border-black bg-transparent hover:bg-black hover:text-white text-black font-707 font-medium text-[12px] uppercase tracking-[0.06em] flex items-center justify-center gap-[6px] cursor-pointer transition-colors"
        >
          <span>{{ stickyButtonLabel }}</span>
          <ChevronRight class="size-[14px] stroke-[2]" />
        </button>
      </template>

      <!-- Empty Config State -->
      <div
        v-else
        class="w-full py-[16px] px-[14px] rounded-none border-[0.5px] border-dashed border-black/25 bg-transparent text-center font-707 text-[11.5px] text-[#737373]"
      >
        {{ isId ? 'Belum ada jadwal tersedia. Atur tanggal & jam di sidebar.' : 'No time slots configured yet. Set event dates and hours in setup.' }}
      </div>
    </div>

    <!-- Flush-Bottom Sticky Action Button (Focused Dedicated Page Mode — Same Concept as Engraving Order List!) -->
    <div v-if="isFocusedPage && availableDates.length > 0" class="shrink-0 w-full bg-[#f2f2f2]">
      <button
        type="button"
        :disabled="localSelected.length === 0"
        @click.stop="openBookingListModal"
        class="w-full h-[56px] rounded-none font-707 font-medium text-[13px] uppercase tracking-[0.06em] flex items-center justify-center gap-[8px] transition-colors border-0"
        :class="localSelected.length > 0
          ? 'bg-black hover:bg-[#1a1a1a] text-white cursor-pointer'
          : 'bg-black/20 text-black/45 cursor-not-allowed'"
      >
        <span>{{ stickyButtonLabel }}</span>
        <ChevronRight v-if="localSelected.length > 0" class="size-[15px] stroke-[2]" />
      </button>
    </div>

    <!-- 707 Booked Arrivals Review Modal (Symmetrical 32px Top / 32px Bottom Padding, Same Pattern as Engraving Order List Modal) -->
    <Transition
      enter-active-class="transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isBookingModalOpen"
        @click.stop="isBookingModalOpen = false"
        class="absolute inset-0 z-[80] bg-black/45 backdrop-blur-[3px] flex flex-col justify-end"
        data-name="Booked Arrivals Modal"
      >
        <div
          @click.stop
          class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] max-h-[85%] flex flex-col overflow-hidden"
        >
          <!-- Pure 707 Header Row: Title + Subtitle (32px top padding) -->
          <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px] w-full text-left border-b border-black/[0.08]">
            <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight text-left">
              {{ isId ? `JADWAL KUNJUNGAN (${localSelected.length})` : `BOOKED ARRIVALS (${localSelected.length})` }}
            </h3>
            <p class="font-707 font-normal text-bodytext text-neutral-700 text-left">
              {{ isId
                ? `${bookedDateGroups.length} tanggal dipilih${hasDailyGuestLimit ? ` · maks ${maxPerDay} slot/hari` : ''}`
                : `${bookedDateGroups.length} ${bookedDateGroups.length === 1 ? 'date' : 'dates'} selected${hasDailyGuestLimit ? ` · max ${maxPerDay} slots/day` : ''}` }}
            </p>
          </div>

          <!-- Scrollable Booked Arrivals List -->
          <div class="flex-1 min-h-0 overflow-y-auto px-[24px] py-[16px] no-scrollbar flex flex-col gap-[12px]">
            <div v-if="bookedDateGroups.length > 0" class="w-full flex flex-col divide-y divide-black/[0.08]">
              <div
                v-for="(grp, gIdx) in bookedDateGroups"
                :key="grp.dateIso"
                class="py-[12px] first:pt-0 flex flex-col gap-[8px]"
              >
                <div class="flex items-center justify-between gap-[10px]">
                  <button
                    type="button"
                    @click.stop="editDateFromModal(grp.dateIso)"
                    class="flex items-center gap-[8px] min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer group"
                  >
                    <span class="font-707 text-[11.5px] font-medium tabular-nums text-[#888888] shrink-0">
                      {{ gIdx + 1 }}.
                    </span>
                    <span class="font-707 font-medium text-[13.5px] text-black group-hover:underline truncate">
                      {{ grp.fullDate }}
                    </span>
                  </button>
                  <div class="flex items-center gap-[8px] shrink-0">
                    <span class="font-707 text-[10px] font-medium tabular-nums px-[6px] py-[2px] rounded-none border-[0.5px] border-[#0D72CB]/60 text-[#0D72CB]">
                      {{ grp.count }}/{{ maxPerDay }}
                    </span>
                    <button
                      v-if="isInteractive"
                      type="button"
                      @click.stop="removeDateGroup(grp.dateIso)"
                      class="size-[22px] flex items-center justify-center text-black/45 hover:text-black bg-transparent border-0 cursor-pointer"
                      :aria-label="isId ? 'Hapus tanggal' : 'Remove date'"
                    >
                      <X class="size-[13px] stroke-[1.75]" />
                    </button>
                  </div>
                </div>

                <!-- Individual Booked Slots for This Date -->
                <div class="pl-[18px] flex flex-wrap gap-[6px]">
                  <button
                    v-for="s in grp.slots"
                    :key="s.optionId"
                    type="button"
                    @click.stop="removeSingleSlot(s.optionId)"
                    class="inline-flex items-center gap-[6px] px-[8px] py-[4px] rounded-none border-[0.5px] border-black/25 hover:border-black bg-transparent font-707 text-[11px] font-medium tabular-nums text-black cursor-pointer transition-colors"
                  >
                    <span>{{ s.label }}</span>
                    <X v-if="isInteractive" class="size-[10.5px] text-black/45" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Dual Action Button Footer (707 Modal Style — 32px bottom padding) -->
          <div class="shrink-0 px-[24px] pt-[14px] pb-[32px] border-t border-black/[0.08] flex flex-col gap-[10px]">
            <button
              type="button"
              :disabled="localSelected.length === 0"
              @click.stop="handleConfirmBookings"
              class="w-full h-[48px] rounded-none bg-black hover:bg-[#1a1a1a] disabled:opacity-35 text-white font-707 font-medium text-[12.5px] uppercase tracking-[0.06em] flex items-center justify-center gap-[8px] cursor-pointer disabled:cursor-not-allowed border-0 transition-colors"
            >
              <span>{{ isFocusedPage
                ? (isId ? 'KONFIRMASI & LANJUT' : 'CONFIRM & CONTINUE')
                : (isId ? 'SIMPAN JADWAL' : 'DONE') }}</span>
              <ChevronRight class="size-[15px] stroke-[2]" />
            </button>
            <button
              v-if="nextUnbookedDate"
              type="button"
              @click.stop="bookAnotherDateFromModal"
              class="w-full h-[48px] rounded-none border-[0.5px] border-solid border-black bg-white hover:bg-black/[0.04] text-black font-707 font-medium text-[12.5px] uppercase tracking-[0.06em] flex items-center justify-center gap-[6px] cursor-pointer transition-colors"
            >
              <Plus class="size-[14px] stroke-[2]" />
              <span>{{ isId ? 'TAMBAH TANGGAL LAIN' : 'BOOK ANOTHER DATE' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Full Slot Access Instructions Modal (707 Bottom-Sheet Design Token) -->
    <Transition name="apple-bottom-sheet">
      <div
        v-if="isFullSlotModalOpen"
        @click.stop="isFullSlotModalOpen = false"
        class="absolute inset-0 z-[82] flex flex-col justify-end overflow-hidden"
        data-name="Full Slot Access Modal"
      >
        <div class="absolute inset-0 bg-black/45 transition-opacity" />
        <div
          @click.stop
          class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] max-h-[85%] flex flex-col overflow-hidden text-left"
        >
          <!-- Pure 707 Header Row (32px top padding) -->
          <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px] w-full text-left border-b border-black/[0.08]">
            <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight text-left">
              {{ fullSlotModalTitleText }}
            </h3>
            <p v-if="tappedFullSlotContext" class="font-707 text-[11.5px] leading-[16px] text-[#9b0707] tabular-nums">
              {{ tappedFullSlotContext }}
            </p>
          </div>

          <!-- Scrollable Instructions Body -->
          <div class="flex-1 min-h-0 overflow-y-auto px-[24px] py-[20px] no-scrollbar">
            <div class="flex flex-col gap-[10px]">
              <template v-for="(line, lIdx) in fullSlotModalLines" :key="lIdx">
                <div v-if="line.isBullet" class="flex items-start gap-[10px]">
                  <span class="mt-[8px] size-[3.5px] rounded-full bg-black/40 shrink-0" />
                  <p class="font-707 text-[12.5px] leading-[19.5px] text-[#333333] flex-1 m-0">
                    {{ line.text }}
                  </p>
                </div>
                <p v-else class="font-707 text-[12.5px] leading-[19.5px] text-[#333333] m-0">
                  {{ line.text }}
                </p>
              </template>
            </div>
          </div>

          <!-- 707 Padded Bottom Action Stack (32px bottom padding) -->
          <div class="px-[24px] pt-[12px] pb-[32px] shrink-0 w-full flex flex-col gap-[8px] bg-transparent z-20">
            <button
              v-if="fullSlotModalActionLabelText && fullSlotModalActionHref"
              type="button"
              @click.stop="openFullSlotActionLink"
              class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[8px] font-707 font-medium text-[13.5px] leading-[18px] tracking-normal cursor-pointer border-0 outline-none shadow-none uppercase transition-all"
            >
              <span>{{ fullSlotModalActionLabelText }}</span>
              <ChevronRight class="size-[15px] stroke-[2]" />
            </button>
            <button
              type="button"
              @click.stop="isFullSlotModalOpen = false"
              :class="fullSlotModalActionLabelText && fullSlotModalActionHref
                ? 'w-full h-[48px] px-[16px] py-[12px] rounded-none bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5'
                : 'apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none border-0'"
              class="flex items-center justify-center font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer outline-none shadow-none transition-all"
            >
              <span>{{ isId ? 'TUTUP' : 'CLOSE' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, inject, nextTick } from 'vue';
import { ChevronRight, Plus, X, Lightbulb } from 'lucide-vue-next';
import { PLACES_KEY, placeKey, type PlacesInfo } from '../../../services/places.ts';
import { resolve707TypographyClass } from '../../../utils/typography707.ts';
import {
  generateTimeSlotsForWidget,
  formatIsoDateChip,
  formatIsoDateShort,
  getTodayIsoInTz,
  getMinutesSinceMidnightInTz,
  parseTimeSlotOptionId,
  type TimeSlotDefItem
} from '../../../../server/src/timeSlotHelpers.ts';

const props = withDefaults(defineProps<{
  widgetId: string;
  widgetProps: Record<string, any>;
  eventConfig?: { eventType?: string; eventDate?: string; startDate?: string; endDate?: string } | null;
  selectedOptionIds?: string[];
  isInteractive?: boolean;
  isFocusedPage?: boolean;
  guestLocale?: 'en' | 'id';
}>(), {
  eventConfig: null,
  selectedOptionIds: () => [],
  isInteractive: false,
  isFocusedPage: false,
  guestLocale: 'en'
});

const emit = defineEmits<{
  (e: 'change', payload: {
    optionIds: string[];
    sessions: Array<{ id: string; label: string; sublabel: string; description: string }>;
    picks: Array<{ widget: string; option: string }>;
  }): void;
  (e: 'confirm'): void;
}>();

const places = inject(PLACES_KEY, null);
const isId = computed(() => props.guestLocale === 'id');
const dateStripRef = ref<HTMLElement | null>(null);
const isBookingModalOpen = ref(false);
const isFullSlotModalOpen = ref(false);
const tappedFullSlotContext = ref('');

const fullSlotHintEnabled = computed(() => props.widgetProps?.fullSlotHintEnabled === true);
const hasFullSlotOnActiveDate = computed(() => slotsForActiveDate.value.some(s => !isSlotPassed(s) && isSlotFull(s)));
const showFullSlotHintTrigger = computed(() => {
  if (!fullSlotHintEnabled.value) return false;
  if (!props.isInteractive) return true;
  return hasFullSlotOnActiveDate.value;
});

const fullSlotHintLabelText = computed(() => {
  if (isId.value && props.widgetProps?.i18n?.id?.fullSlotHintLabel) return String(props.widgetProps.i18n.id.fullSlotHintLabel);
  if (props.widgetProps?.fullSlotHintLabel) return String(props.widgetProps.fullSlotHintLabel);
  return isId.value ? 'Slot penuh? Lihat cara masuk' : 'Slot full? See how to access';
});

const fullSlotModalTitleText = computed(() => {
  if (isId.value && props.widgetProps?.i18n?.id?.fullSlotModalTitle) return String(props.widgetProps.i18n.id.fullSlotModalTitle);
  if (props.widgetProps?.fullSlotModalTitle) return String(props.widgetProps.fullSlotModalTitle);
  return isId.value ? 'CARA AKSES SLOT PENUH' : 'HOW TO ACCESS FULL SLOTS';
});

const fullSlotModalBodyText = computed(() => {
  if (isId.value && props.widgetProps?.i18n?.id?.fullSlotModalBody) return String(props.widgetProps.i18n.id.fullSlotModalBody);
  if (props.widgetProps?.fullSlotModalBody) return String(props.widgetProps.fullSlotModalBody);
  return isId.value
    ? '• Kuota online untuk sesi jam ini sudah penuh.\n• Akses prioritas atau walk-in mungkin masih tersedia di pintu masuk acara.\n• Silakan hubungi petugas kami di lokasi atau pilih sesi jam lain yang masih tersedia.'
    : '• Online slots for this hour have reached full capacity.\n• Priority access or walk-in entry may still be available at the venue entrance.\n• Please check with our booth staff on-site or choose another open time slot.';
});

const fullSlotModalLines = computed(() =>
  fullSlotModalBodyText.value
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)
    .map(line => {
      const m = /^[•\-–—*]\s*(.+)$/.exec(line);
      return m ? { isBullet: true, text: m[1] } : { isBullet: false, text: line };
    })
);

const fullSlotModalActionLabelText = computed(() => {
  if (isId.value && props.widgetProps?.i18n?.id?.fullSlotModalActionLabel) return String(props.widgetProps.i18n.id.fullSlotModalActionLabel).trim();
  return String(props.widgetProps?.fullSlotModalActionLabel || '').trim();
});

const fullSlotModalActionHref = computed(() => {
  const raw = String(props.widgetProps?.fullSlotModalActionUrl || '').trim();
  if (!raw) return '';
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
});

function openFullSlotModal(slot: TimeSlotDefItem | null) {
  tappedFullSlotContext.value = slot
    ? `${formatIsoDateShort(slot.dateIso, props.guestLocale)} · ${slot.label} WIB (${isId.value ? 'Penuh' : 'Full'})`
    : '';
  isFullSlotModalOpen.value = true;
}

function openFullSlotActionLink() {
  if (!fullSlotModalActionHref.value || typeof window === 'undefined') return;
  window.open(fullSlotModalActionHref.value, '_blank', 'noopener,noreferrer');
}

const displayTitle = computed(() => {
  if (isId.value && props.widgetProps?.i18n?.id?.title) return String(props.widgetProps.i18n.id.title);
  return String(props.widgetProps?.title || 'SELECT ENTRY TIME SLOT');
});

const displaySubtitle = computed(() => {
  if (isId.value && props.widgetProps?.i18n?.id?.subtitle) return String(props.widgetProps.i18n.id.subtitle);
  return String(props.widgetProps?.subtitle || '');
});

const titleClass = computed(() =>
  resolve707TypographyClass(props.widgetProps?.titleTypographyStyle, { fallback: 'heading-3' })
);

const allSlots = computed<TimeSlotDefItem[]>(() =>
  generateTimeSlotsForWidget(props.widgetProps, props.eventConfig)
);

const availableDates = computed<string[]>(() => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of allSlots.value) {
    if (!seen.has(s.dateIso)) {
      seen.add(s.dateIso);
      out.push(s.dateIso);
    }
  }
  return out;
});

const hasDailyGuestLimit = computed(() => props.widgetProps?.limitSlotsPerDay !== false);

const maxPerDay = computed(() => {
  const n = Number(props.widgetProps?.maxSlotsPerDay);
  return Number.isFinite(n) && n >= 1 ? Math.min(24, Math.floor(n)) : 4;
});

const timezone = computed(() => String(props.widgetProps?.timezone || 'Asia/Jakarta'));

const activeDate = ref<string>('');
watch(availableDates, (dates) => {
  if (dates.length === 0) {
    activeDate.value = '';
    return;
  }
  if (!dates.includes(activeDate.value)) {
    const today = getTodayIsoInTz(new Date(), timezone.value);
    activeDate.value = dates.find(d => d >= today) || dates[0];
  }
}, { immediate: true });

const localSelected = ref<string[]>([]);
watch(
  () => props.selectedOptionIds,
  (ids) => {
    localSelected.value = Array.isArray(ids) ? [...ids] : [];
  },
  { immediate: true, deep: true }
);

const quotaHint = ref<string>('');
let quotaTimer: ReturnType<typeof setTimeout> | null = null;

function showQuotaHint(msg: string) {
  quotaHint.value = msg;
  if (quotaTimer) clearTimeout(quotaTimer);
  quotaTimer = setTimeout(() => {
    quotaHint.value = '';
  }, 3500);
}

const stickyButtonLabel = computed(() => {
  const count = localSelected.value.length;
  if (count === 0) {
    return isId.value ? 'PILIH MINIMAL 1 SLOT' : 'SELECT AT LEAST 1 SLOT';
  }
  return isId.value
    ? `JADWAL KUNJUNGAN (${count})`
    : `BOOKED ARRIVALS (${count})`;
});

function chipOf(dateIso: string) {
  return formatIsoDateChip(dateIso, props.guestLocale);
}

function selectDate(dateIso: string) {
  activeDate.value = dateIso;
  nextTick(() => {
    const strip = dateStripRef.value;
    const btn = strip?.querySelector<HTMLElement>(`[data-date-iso="${dateIso}"]`);
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  });
}

function dateCardClass(dIso: string): string {
  if (activeDate.value === dIso) {
    return 'bg-black text-white border-black';
  }
  if (selectedCountForDate(dIso) > 0) {
    return 'bg-transparent text-black border-[#0D72CB] hover:border-black';
  }
  return 'bg-transparent text-black border-black/25 hover:border-black';
}

const slotsForActiveDate = computed<TimeSlotDefItem[]>(() =>
  allSlots.value.filter(s => s.dateIso === activeDate.value)
);

function isSelected(optionId: string): boolean {
  return localSelected.value.includes(optionId);
}

/** Returns 1-based chronological slot number (1..4) for selected slots on the same date, or 0 if not selected. */
function selectionNumberForSlot(slot: TimeSlotDefItem): number {
  if (!isSelected(slot.optionId)) return 0;
  const sameDaySelected = slotsForActiveDate.value
    .filter(s => isSelected(s.optionId))
    .sort((a, b) => a.startMin - b.startMin);
  const idx = sameDaySelected.findIndex(s => s.optionId === slot.optionId);
  return idx >= 0 ? idx + 1 : 0;
}

function selectedCountForDate(dateIso: string): number {
  let count = 0;
  for (const id of localSelected.value) {
    const parsed = parseTimeSlotOptionId(id);
    if (parsed && parsed.dateIso === dateIso) count += 1;
  }
  return count;
}

function getPlaceState(slot: TimeSlotDefItem): PlacesInfo | undefined {
  if (!places?.value) return undefined;
  return places.value[placeKey(props.widgetId, slot.optionId)];
}

function isSlotPassed(slot: TimeSlotDefItem): boolean {
  if (!props.isInteractive) return false;
  const today = getTodayIsoInTz(new Date(), timezone.value);
  if (slot.dateIso < today) return true;
  if (slot.dateIso > today) return false;
  const nowMin = getMinutesSinceMidnightInTz(new Date(), timezone.value);
  return nowMin >= slot.endMin;
}

function isSlotFull(slot: TimeSlotDefItem): boolean {
  const ps = getPlaceState(slot);
  if (ps) return Boolean(ps.closed || (ps.remaining !== null && ps.remaining <= 0));
  return false;
}

function isSlotUnavailable(slot: TimeSlotDefItem): boolean {
  return isSlotPassed(slot) || isSlotFull(slot);
}

function isDateClosed(dateIso: string): boolean {
  if (!props.isInteractive) return false;
  const today = getTodayIsoInTz(new Date(), timezone.value);
  return dateIso < today;
}

function isSlotDisabled(slot: TimeSlotDefItem): boolean {
  if (!props.isInteractive) return false;
  if (isSelected(slot.optionId)) return false;
  if (isSlotPassed(slot)) return true;
  if (isSlotFull(slot)) return !fullSlotHintEnabled.value;
  return false;
}

function slotButtonClass(slot: TimeSlotDefItem): string {
  if (isSelected(slot.optionId)) {
    return 'bg-black text-white border-black';
  }
  if (isSlotUnavailable(slot)) {
    return 'bg-transparent text-black/28 border-black/10';
  }
  return 'bg-transparent text-black border-black/25 hover:border-black';
}

function slotSubtextClass(slot: TimeSlotDefItem): string {
  if (isSelected(slot.optionId)) return 'text-white/75';
  if (isSlotFull(slot)) return 'text-[#9b0707]/75';
  if (isSlotPassed(slot)) return 'text-black/35';
  return 'text-[#0D72CB]';
}

function slotStatusNote(slot: TimeSlotDefItem): string {
  if (isSlotPassed(slot)) return isId.value ? 'Berakhir' : 'Ended';
  if (isSlotFull(slot)) return isId.value ? 'Penuh' : 'Full';
  const ps = getPlaceState(slot);
  const rem = ps?.remaining !== undefined ? ps.remaining : slot.capacity;
  if (rem !== null && rem <= 10) {
    return isId.value ? `Sisa ${rem}` : `${rem} left`;
  }
  return '';
}

const bookedDateGroups = computed(() => {
  const byDate = new Map<string, Array<{ optionId: string; dateIso: string; label: string; startMin: number }>>();
  const byId = new Map(allSlots.value.map(s => [s.optionId, s]));
  for (const id of localSelected.value) {
    const slot = byId.get(id) || parseTimeSlotOptionId(id);
    if (!slot) continue;
    const list = byDate.get(slot.dateIso) || [];
    list.push({ optionId: slot.optionId, dateIso: slot.dateIso, label: slot.label, startMin: slot.startMin });
    byDate.set(slot.dateIso, list);
  }
  return Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([dateIso, slots]) => {
      const sorted = [...slots].sort((a, b) => a.startMin - b.startMin);
      return {
        dateIso,
        count: sorted.length,
        fullDate: formatIsoDateShort(dateIso, props.guestLocale),
        slots: sorted
      };
    });
});

const nextUnbookedDate = computed<string | null>(() => {
  const bookedSet = new Set(bookedDateGroups.value.map(g => g.dateIso));
  const candidate = availableDates.value.find(d => !isDateClosed(d) && !bookedSet.has(d));
  return candidate || null;
});

function emitSelection(nextIds: string[]) {
  const sorted = [...nextIds].sort();
  const byId = new Map(allSlots.value.map(s => [s.optionId, s]));
  const sessions = sorted.map(id => {
    const slot = byId.get(id) || parseTimeSlotOptionId(id);
    return {
      id,
      label: slot ? slot.label : id,
      sublabel: slot ? formatIsoDateShort(slot.dateIso, props.guestLocale) : '',
      description: ''
    };
  });
  emit('change', {
    optionIds: sorted,
    sessions,
    picks: sorted.map(option => ({ widget: props.widgetId, option }))
  });
}

function toggleSlot(slot: TimeSlotDefItem) {
  if (!props.isInteractive) return;
  if (isSelected(slot.optionId)) {
    const next = localSelected.value.filter(id => id !== slot.optionId);
    localSelected.value = next;
    quotaHint.value = '';
    emitSelection(next);
    return;
  }
  if (isSlotUnavailable(slot)) {
    if (!isSlotPassed(slot) && isSlotFull(slot) && fullSlotHintEnabled.value) {
      openFullSlotModal(slot);
    }
    return;
  }
  const countOnDate = selectedCountForDate(slot.dateIso);
  if (hasDailyGuestLimit.value && countOnDate >= maxPerDay.value) {
    showQuotaHint(
      isId.value
        ? `Maksimal ${maxPerDay.value} slot kunjungan per hari untuk ${formatIsoDateShort(slot.dateIso, 'id')}.`
        : `Maximum ${maxPerDay.value} entry slots per day for ${formatIsoDateShort(slot.dateIso, 'en')}.`
    );
    return;
  }
  const next = [...localSelected.value, slot.optionId];
  localSelected.value = next;
  quotaHint.value = '';
  emitSelection(next);
}

function openBookingListModal() {
  if (localSelected.value.length === 0) return;
  isBookingModalOpen.value = true;
}

function editDateFromModal(dateIso: string) {
  isBookingModalOpen.value = false;
  selectDate(dateIso);
}

function bookAnotherDateFromModal() {
  const next = nextUnbookedDate.value;
  isBookingModalOpen.value = false;
  if (next) selectDate(next);
}

function removeSingleSlot(optionId: string) {
  if (!props.isInteractive) return;
  const next = localSelected.value.filter(id => id !== optionId);
  localSelected.value = next;
  quotaHint.value = '';
  emitSelection(next);
  if (next.length === 0) {
    isBookingModalOpen.value = false;
  }
}

function removeDateGroup(dateIso: string) {
  if (!props.isInteractive) return;
  const next = localSelected.value.filter(id => {
    const parsed = parseTimeSlotOptionId(id);
    return !parsed || parsed.dateIso !== dateIso;
  });
  localSelected.value = next;
  quotaHint.value = '';
  emitSelection(next);
  if (next.length === 0) {
    isBookingModalOpen.value = false;
  }
}

function handleConfirmBookings() {
  if (localSelected.value.length === 0) return;
  isBookingModalOpen.value = false;
  emit('confirm');
}
</script>
