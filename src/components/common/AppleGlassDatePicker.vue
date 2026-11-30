<template>
  <div class="relative w-full" ref="triggerWrapRef">
    <button
      type="button"
      @click="toggle"
      class="picker-trigger w-full h-[42px] px-[12px] rounded-[11px] flex items-center justify-between gap-[7px] cursor-pointer text-left transition-all outline-none"
      :class="[
        isDark ? 'is-dark' : 'is-light',
        isOpen ? 'is-open' : ''
      ]"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
    >
      <span class="flex items-center gap-[7px] min-w-0 flex-1">
        <Calendar
          class="w-[13.5px] h-[13.5px] shrink-0 transition-colors"
          :class="isOpen
            ? (isDark ? 'text-white' : 'text-black')
            : (isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]')"
        />
        <span
          class="text-[12px] font-normal truncate"
          :class="modelValue
            ? (isDark ? 'text-[#f5f5f5]' : 'text-[#111111]')
            : (isDark ? 'text-[#71717a]' : 'text-[#a3a3a3]')"
        >
          {{ modelValue || placeholder }}
        </span>
      </span>
      <ChevronDown
        class="w-[12.5px] h-[12.5px] shrink-0 transition-transform duration-200"
        :class="[
          isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]',
          isOpen ? 'rotate-180' : ''
        ]"
      />
    </button>

    <Teleport to="body">
      <Transition :name="placedAbove ? 'cal-pop-up' : 'cal-pop'">
        <div
          v-if="isOpen"
          ref="popoverRef"
          :style="popoverStyle"
          class="apple-cal-popover fixed z-[140] w-[272px] p-[13px] rounded-[18px] font-sans select-none"
          :class="[
            isDark ? 'is-dark text-[#f5f5f5]' : 'is-light text-[#111111]',
            placedAbove ? 'origin-bottom' : 'origin-top'
          ]"
          role="dialog"
          :aria-label="label || 'Select date'"
        >
          <!-- Month / Year Navigation Header -->
          <div class="flex items-center justify-between gap-2 px-[2px] pb-[10px]">
            <button
              type="button"
              @click="shiftMonth(-1)"
              class="cal-nav-btn apple-press"
              :class="isDark ? 'is-dark' : 'is-light'"
              aria-label="Previous month"
            >
              <ChevronLeft class="w-[14px] h-[14px] stroke-[1.8]" />
            </button>

            <span
              class="text-[13px] font-medium tracking-[-0.01em]"
              :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
            >
              {{ monthLabel }}
            </span>

            <button
              type="button"
              @click="shiftMonth(1)"
              class="cal-nav-btn apple-press"
              :class="isDark ? 'is-dark' : 'is-light'"
              aria-label="Next month"
            >
              <ChevronRight class="w-[14px] h-[14px] stroke-[1.8]" />
            </button>
          </div>

          <!-- Weekday Labels -->
          <div class="grid grid-cols-7 gap-[2px] mb-[4px]">
            <span
              v-for="day in weekdayLabels"
              :key="day"
              class="h-[22px] flex items-center justify-center text-[10.5px] font-medium"
              :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
            >
              {{ day }}
            </span>
          </div>

          <!-- Calendar Days Grid (with gentle month fade) -->
          <Transition :name="monthSlideDir === 'next' ? 'cal-month-next' : 'cal-month-prev'" mode="out-in">
            <div :key="`${viewYear}-${viewMonth}`" class="grid grid-cols-7 gap-[2px]">
              <button
                v-for="cell in calendarCells"
                :key="cell.key"
                type="button"
                @click="selectDate(cell.date)"
                class="cal-day-btn apple-press"
                :class="[
                  isDark ? 'is-dark' : 'is-light',
                  cell.outside ? 'is-outside' : '',
                  cell.isToday ? 'is-today' : '',
                  cell.isInRange ? 'is-in-range' : '',
                  cell.isSelected ? 'is-selected' : '',
                  cell.isRangeEdge ? 'is-range-edge' : ''
                ]"
              >
                {{ cell.day }}
              </button>
            </div>
          </Transition>

          <!-- Footer Quick Action -->
          <div
            class="flex items-center justify-between pt-[9px] mt-[8px] border-t-[0.5px]"
            :class="isDark ? 'border-white/[0.10]' : 'border-[#1b1b1b]/[0.08]'"
          >
            <button
              type="button"
              @click="pickToday"
              class="border-0 bg-transparent px-[6px] py-[2px] rounded-[6px] text-[11.5px] font-medium cursor-pointer transition-colors"
              :class="isDark ? 'text-[#60a5fa] hover:bg-[#60a5fa]/10' : 'text-[#0D72CB] hover:bg-[#0D72CB]/[0.08]'"
            >
              {{ pick('Today', 'Hari ini') }}
            </button>
            <span
              class="text-[11px] tabular-nums"
              :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
            >
              {{ modelValue || pick('Pick a date', 'Pilih tanggal') }}
            </span>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { useI18n } from '../../i18n/index.ts';

const { pick, isId } = useI18n();
const weekdayLabels = computed(() =>
  isId.value ? ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
);

const props = withDefaults(defineProps<{
  modelValue: string;
  placeholder?: string;
  label?: string;
  dark?: boolean;
  rangeStart?: string;
  rangeEnd?: string;
}>(), {
  placeholder: 'Select date',
  label: '',
  dark: false,
  rangeStart: '',
  rangeEnd: ''
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'open-change', open: boolean): void;
}>();

const isDark = computed(() => props.dark);
const isOpen = ref(false);
const placedAbove = ref(false);
const triggerWrapRef = ref<HTMLElement | null>(null);
const popoverRef = ref<HTMLElement | null>(null);
const monthSlideDir = ref<'next' | 'prev'>('next');

const popoverCoords = ref({ top: 0, left: 0 });

const popoverStyle = computed(() => ({
  top: `${popoverCoords.value.top}px`,
  left: `${popoverCoords.value.left}px`
}));

function parseReadableDate(raw?: string): Date | null {
  if (!raw || !raw.trim()) return null;
  const parsed = new Date(raw.trim());
  if (!Number.isNaN(parsed.getTime())) {
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  }
  return null;
}

function formatReadable(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function dayStamp(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

const selectedDate = computed(() => parseReadableDate(props.modelValue));
const rangeStartDate = computed(() => parseReadableDate(props.rangeStart));
const rangeEndDate = computed(() => parseReadableDate(props.rangeEnd));

const today = new Date();
const todayStamp = dayStamp(today);

const initialDate = selectedDate.value || today;
const viewYear = ref(initialDate.getFullYear());
const viewMonth = ref(initialDate.getMonth());

watch(isOpen, (open) => {
  emit('open-change', open);
  if (open) {
    const base = selectedDate.value || new Date();
    viewYear.value = base.getFullYear();
    viewMonth.value = base.getMonth();
    updatePopoverPosition();
  }
});

const monthLabel = computed(() => {
  const d = new Date(viewYear.value, viewMonth.value, 1);
  return d.toLocaleDateString(isId.value ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' });
});

const calendarCells = computed(() => {
  const firstOfMonth = new Date(viewYear.value, viewMonth.value, 1);
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const startDate = new Date(viewYear.value, viewMonth.value, 1 - startOffset);

  const selStamp = selectedDate.value ? dayStamp(selectedDate.value) : null;
  const rStart = rangeStartDate.value ? dayStamp(rangeStartDate.value) : null;
  const rEnd = rangeEndDate.value ? dayStamp(rangeEndDate.value) : null;
  const minR = rStart !== null && rEnd !== null ? Math.min(rStart, rEnd) : null;
  const maxR = rStart !== null && rEnd !== null ? Math.max(rStart, rEnd) : null;

  const cells: Array<{
    key: string;
    date: Date;
    day: number;
    outside: boolean;
    isToday: boolean;
    isSelected: boolean;
    isInRange: boolean;
    isRangeEdge: boolean;
  }> = [];

  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
    const stamp = dayStamp(d);
    const isRangeEdge = Boolean(
      (minR !== null && maxR !== null) && (stamp === minR || stamp === maxR) && stamp !== selStamp
    );
    cells.push({
      key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
      date: d,
      day: d.getDate(),
      outside: d.getMonth() !== viewMonth.value,
      isToday: stamp === todayStamp,
      isSelected: selStamp !== null && stamp === selStamp,
      isInRange: minR !== null && maxR !== null && stamp > minR && stamp < maxR,
      isRangeEdge
    });
  }
  return cells;
});

function updatePopoverPosition() {
  const trigger = triggerWrapRef.value;
  if (!trigger) return;
  const rect = trigger.getBoundingClientRect();
  const popW = 272;
  const popH = 316;
  const pad = 12;

  let left = rect.left;
  if (left + popW + pad > window.innerWidth) {
    left = Math.max(pad, window.innerWidth - popW - pad);
  }
  let top = rect.bottom + 8;
  let above = false;
  if (top + popH + pad > window.innerHeight && rect.top - popH - 8 >= pad) {
    top = rect.top - popH - 8;
    above = true;
  }
  placedAbove.value = above;
  popoverCoords.value = { top, left };
}

function toggle() {
  isOpen.value = !isOpen.value;
}

function shiftMonth(delta: number) {
  monthSlideDir.value = delta > 0 ? 'next' : 'prev';
  const next = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = next.getFullYear();
  viewMonth.value = next.getMonth();
}

function selectDate(d: Date) {
  emit('update:modelValue', formatReadable(d));
  isOpen.value = false;
}

function pickToday() {
  const now = new Date();
  viewYear.value = now.getFullYear();
  viewMonth.value = now.getMonth();
  selectDate(now);
}

function handleOutside(e: MouseEvent) {
  if (!isOpen.value) return;
  const target = e.target as Node;
  if (triggerWrapRef.value?.contains(target) || popoverRef.value?.contains(target)) return;
  isOpen.value = false;
}

function handleKeydown(e: KeyboardEvent) {
  if (isOpen.value && e.key === 'Escape') {
    e.stopPropagation();
    isOpen.value = false;
  }
}

function handleReposition() {
  if (isOpen.value) updatePopoverPosition();
}

onMounted(() => {
  document.addEventListener('mousedown', handleOutside);
  window.addEventListener('keydown', handleKeydown, true);
  window.addEventListener('resize', handleReposition);
  window.addEventListener('scroll', handleReposition, true);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleOutside);
  window.removeEventListener('keydown', handleKeydown, true);
  window.removeEventListener('resize', handleReposition);
  window.removeEventListener('scroll', handleReposition, true);
});
</script>

<style scoped>
/* Trigger Button: matches SetupProjectModal hairline input tokens */
.picker-trigger.is-light {
  background: rgba(17, 17, 17, 0.035);
  border: 0.5px solid rgba(15, 23, 42, 0.14);
}
.picker-trigger.is-light:hover {
  background: rgba(255, 255, 255, 0.65);
  border-color: rgba(15, 23, 42, 0.28);
}
.picker-trigger.is-light.is-open {
  background: #ffffff;
  border: 0.75px solid #000000;
}

.picker-trigger.is-dark {
  background: rgba(255, 255, 255, 0.06);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
}
.picker-trigger.is-dark:hover {
  background: rgba(255, 255, 255, 0.09);
  border-color: rgba(255, 255, 255, 0.28);
}
.picker-trigger.is-dark.is-open {
  background: rgba(255, 255, 255, 0.11);
  border: 0.75px solid rgba(255, 255, 255, 0.58);
}

/* Apple Liquid Glass Calendar Popover */
.apple-cal-popover {
  -webkit-backdrop-filter: blur(28px) saturate(195%);
  backdrop-filter: blur(28px) saturate(195%);
}

.apple-cal-popover.is-light {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.78) 0%,
    rgba(248, 248, 251, 0.68) 100%
  );
  border: 0.5px solid rgba(255, 255, 255, 0.88);
  box-shadow:
    0 0 0 0.5px rgba(27, 27, 27, 0.11),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.96),
    inset 0 -1.5px 4px rgba(255, 255, 255, 0.45),
    0 24px 56px -12px rgba(0, 0, 0, 0.18),
    0 6px 18px -4px rgba(0, 0, 0, 0.06);
}

.apple-cal-popover.is-dark {
  background: linear-gradient(
    180deg,
    rgba(34, 34, 34, 0.86) 0%,
    rgba(26, 26, 26, 0.82) 100%
  );
  border: 0.5px solid rgba(255, 255, 255, 0.18);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    inset 0 -1px 0 rgba(255, 255, 255, 0.05),
    0 28px 64px -12px rgba(0, 0, 0, 0.78);
}

/* Prev / Next Month Buttons */
.cal-nav-btn {
  width: 26px;
  height: 26px;
  border-radius: 9999px;
  border: 0.5px solid transparent;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.cal-nav-btn.is-light { color: #525252; }
.cal-nav-btn.is-light:hover {
  background: rgba(17, 17, 17, 0.06);
  color: #111111;
}

.cal-nav-btn.is-dark { color: #a3a3a3; }
.cal-nav-btn.is-dark:hover {
  background: rgba(255, 255, 255, 0.10);
  color: #ffffff;
}

/* Day Cells */
.cal-day-btn {
  height: 30px;
  width: 100%;
  border-radius: 9999px;
  border: 0.5px solid transparent;
  background: transparent;
  font-size: 12px;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.13s ease, color 0.13s ease, border-color 0.13s ease, transform 0.12s ease;
}

.cal-day-btn.is-light { color: #171717; }
.cal-day-btn.is-light:hover:not(.is-selected) { background: rgba(17, 17, 17, 0.07); }
.cal-day-btn.is-light.is-outside { color: #b5b5b5; }
.cal-day-btn.is-light.is-today:not(.is-selected) {
  color: #0D72CB;
  font-weight: 500;
  border-color: rgba(13, 114, 203, 0.35);
}
.cal-day-btn.is-light.is-in-range {
  background: rgba(13, 114, 203, 0.10);
  color: #0a5ca5;
  border-radius: 8px;
}
.cal-day-btn.is-light.is-range-edge {
  background: rgba(13, 114, 203, 0.18);
  color: #0a5ca5;
  font-weight: 500;
}
.cal-day-btn.is-light.is-selected {
  background: #111111;
  color: #ffffff;
  font-weight: 500;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 3px 10px rgba(0, 0, 0, 0.18);
}

.cal-day-btn.is-dark { color: #e5e5e5; }
.cal-day-btn.is-dark:hover:not(.is-selected) { background: rgba(255, 255, 255, 0.10); }
.cal-day-btn.is-dark.is-outside { color: #52525b; }
.cal-day-btn.is-dark.is-today:not(.is-selected) {
  color: #60a5fa;
  font-weight: 500;
  border-color: rgba(96, 165, 250, 0.40);
}
.cal-day-btn.is-dark.is-in-range {
  background: rgba(96, 165, 250, 0.16);
  color: #93c5fd;
  border-radius: 8px;
}
.cal-day-btn.is-dark.is-range-edge {
  background: rgba(96, 165, 250, 0.28);
  color: #dbeafe;
  font-weight: 500;
}
.cal-day-btn.is-dark.is-selected {
  background: #ffffff;
  color: #000000;
  font-weight: 500;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 4px 12px rgba(0, 0, 0, 0.45);
}

/* Popover & Month Slide Animations */
.cal-pop-enter-active,
.cal-pop-up-enter-active {
  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.cal-pop-leave-active,
.cal-pop-up-leave-active {
  transition: opacity 0.14s ease, transform 0.16s cubic-bezier(0.4, 0, 1, 1);
}
.cal-pop-enter-from,
.cal-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.96);
}
.cal-pop-up-enter-from,
.cal-pop-up-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
}

.cal-month-next-enter-active,
.cal-month-next-leave-active,
.cal-month-prev-enter-active,
.cal-month-prev-leave-active {
  transition: opacity 0.14s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}
.cal-month-next-enter-from { opacity: 0; transform: translateX(8px); }
.cal-month-next-leave-to { opacity: 0; transform: translateX(-8px); }
.cal-month-prev-enter-from { opacity: 0; transform: translateX(-8px); }
.cal-month-prev-leave-to { opacity: 0; transform: translateX(8px); }
</style>
