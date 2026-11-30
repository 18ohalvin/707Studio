<template>
  <div class="relative" ref="rootRef" @click.stop>
    <!-- Liquid Glass Trigger Pill -->
    <button
      type="button"
      @click="toggleOpen"
      class="w-full h-[34px] px-3 rounded-[10px] border-[0.5px] flex items-center justify-between gap-2 text-[12px] font-sans transition-all cursor-pointer apple-press"
      :class="[
        isDark
          ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] hover:bg-white/[0.09]'
          : 'bg-white/90 border-black/10 text-[#111111] hover:bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.03)]',
        isOpen ? (isDark ? '!border-[#0D72CB]/60 bg-white/[0.09]' : '!border-[#0D72CB]/60 ring-2 ring-[#0D72CB]/15') : ''
      ]"
    >
      <div class="flex items-center gap-2 min-w-0">
        <Calendar class="w-3.5 h-3.5 shrink-0" :class="modelValue ? 'text-[#0D72CB]' : 'opacity-45'" />
        <span class="truncate" :class="modelValue ? 'font-medium tabular-nums' : 'opacity-45'">
          {{ formattedDisplay || displayPlaceholder }}
        </span>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <span
          v-if="modelValue"
          role="button"
          tabindex="0"
          @click.stop="clearValue"
          @keydown.enter.stop="clearValue"
          class="size-4 rounded-full inline-flex items-center justify-center opacity-45 hover:opacity-100 transition-opacity"
          :title="pick('Clear', 'Hapus')"
        >
          <X class="w-3 h-3" />
        </span>
        <ChevronDown v-else class="w-3 h-3 opacity-45" />
      </div>
    </button>

    <!-- Apple Liquid Glass Calendar & Time Popover -->
    <Transition name="hub-pop">
      <div
        v-if="isOpen"
        class="editor-glass-popover absolute top-[calc(100%+8px)] z-50 w-[284px] p-3.5 rounded-[20px] flex flex-col gap-3 select-none font-sans"
        :class="[
          isDark ? 'is-dark text-white' : 'text-[#111111]',
          align === 'right' ? 'right-0' : 'left-0'
        ]"
      >
        <!-- Month Header -->
        <div class="flex items-center justify-between gap-2">
          <button
            type="button"
            @click="shiftMonth(-1)"
            class="size-7 rounded-full flex items-center justify-center cursor-pointer transition-colors"
            :class="isDark ? 'hover:bg-white/10 text-white/75' : 'hover:bg-black/[0.06] text-[#111111]'"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="text-[13px] font-medium tracking-[-0.01em]">
            {{ monthLabel }}
          </span>
          <button
            type="button"
            @click="shiftMonth(1)"
            class="size-7 rounded-full flex items-center justify-center cursor-pointer transition-colors"
            :class="isDark ? 'hover:bg-white/10 text-white/75' : 'hover:bg-black/[0.06] text-[#111111]'"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>

        <!-- Weekday Strip -->
        <div class="grid grid-cols-7 gap-0.5 text-center">
          <span
            v-for="d in weekdayLabels"
            :key="d"
            class="text-[10px] font-medium py-0.5"
            :class="isDark ? 'text-white/35' : 'text-[#8e8e93]'"
          >
            {{ d }}
          </span>
        </div>

        <!-- Calendar Day Grid -->
        <div class="grid grid-cols-7 gap-0.5">
          <button
            v-for="cell in calendarCells"
            :key="cell.key"
            type="button"
            @click="selectDay(cell.year, cell.month, cell.day)"
            class="h-[30px] rounded-full text-[12px] tabular-nums flex items-center justify-center transition-all cursor-pointer"
            :class="[
              cell.isSelected
                ? 'bg-[#0D72CB] text-white font-medium shadow-[0_2px_8px_rgba(13,114,203,0.35)]'
                : cell.isToday
                  ? (isDark ? 'bg-white/10 text-[#76B8F1] font-medium' : 'bg-[#0D72CB]/10 text-[#0D72CB] font-medium')
                  : cell.inMonth
                    ? (isDark ? 'text-white/85 hover:bg-white/10' : 'text-[#111111] hover:bg-black/[0.06]')
                    : (isDark ? 'text-white/20 hover:bg-white/5' : 'text-black/25 hover:bg-black/[0.03]')
            ]"
          >
            {{ cell.day }}
          </button>
        </div>

        <!-- Time Picker Strip -->
        <div
          class="pt-2.5 border-t-[0.5px] flex items-center justify-between gap-2"
          :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
        >
          <div class="flex items-center gap-1.5 text-[11.5px]" :class="isDark ? 'text-white/60' : 'text-[#6e6e73]'">
            <Clock class="w-3.5 h-3.5 text-[#0D72CB]" />
            <span>{{ pick('Time', 'Jam') }}</span>
          </div>
          <div class="flex items-center gap-1">
            <select
              :value="selectedHour"
              @change="onHourChange(($event.target as HTMLSelectElement).value)"
              class="h-[28px] px-2 rounded-[8px] border-[0.5px] text-[12px] font-medium tabular-nums outline-none cursor-pointer"
              :class="isDark ? 'bg-white/[0.07] border-white/[0.10] text-white' : 'bg-black/[0.04] border-black/[0.08] text-[#111111]'"
            >
              <option v-for="h in 24" :key="h - 1" :value="pad(h - 1)" class="text-black bg-white">
                {{ pad(h - 1) }}
              </option>
            </select>
            <span class="text-[12px] font-medium opacity-50">:</span>
            <select
              :value="selectedMinute"
              @change="onMinuteChange(($event.target as HTMLSelectElement).value)"
              class="h-[28px] px-2 rounded-[8px] border-[0.5px] text-[12px] font-medium tabular-nums outline-none cursor-pointer"
              :class="isDark ? 'bg-white/[0.07] border-white/[0.10] text-white' : 'bg-black/[0.04] border-black/[0.08] text-[#111111]'"
            >
              <option v-for="m in minuteOptions" :key="m" :value="m" class="text-black bg-white">
                {{ m }}
              </option>
            </select>
          </div>
        </div>

        <!-- Footer Quick Actions -->
        <div class="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            @click="pickNow"
            class="text-[11.5px] font-medium cursor-pointer transition-colors"
            :class="isDark ? 'text-[#76B8F1] hover:text-white' : 'text-[#0D72CB] hover:text-[#111111]'"
          >
            {{ pick('Today', 'Hari ini') }}
          </button>
          <div class="flex items-center gap-2">
            <button
              v-if="modelValue"
              type="button"
              @click="clearValue"
              class="text-[11.5px] cursor-pointer transition-colors"
              :class="isDark ? 'text-white/45 hover:text-white' : 'text-[#6e6e73] hover:text-[#111111]'"
            >
              {{ pick('Clear', 'Hapus') }}
            </button>
            <button
              type="button"
              @click="isOpen = false"
              class="h-[26px] px-3 rounded-full text-[11.5px] font-medium bg-[#0D72CB] text-white cursor-pointer apple-press"
            >
              {{ pick('Done', 'Selesai') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Clock, X } from 'lucide-vue-next';
import { useI18n } from '../../i18n/index.ts';

const { pick, isId } = useI18n();

const props = withDefaults(defineProps<{
  modelValue: string;
  placeholder?: string;
  dark?: boolean;
  align?: 'left' | 'right';
}>(), {
  placeholder: '',
  dark: false,
  align: 'left'
});

const displayPlaceholder = computed(() => props.placeholder || pick('Pick date & time', 'Pilih tanggal & jam'));
const weekdayLabels = computed(() =>
  isId.value ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const isDark = computed(() => Boolean(props.dark));
const isOpen = ref(false);
const rootRef = ref<HTMLElement | null>(null);

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function parseValue(raw: string): { year: number; month: number; day: number; hour: string; minute: string } | null {
  const m = String(raw || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  return {
    year: Number(m[1]),
    month: Number(m[2]) - 1,
    day: Number(m[3]),
    hour: m[4],
    minute: m[5]
  };
}

const now = new Date();
const viewYear = ref(now.getFullYear());
const viewMonth = ref(now.getMonth());

watch(() => props.modelValue, (val) => {
  const parsed = parseValue(val);
  if (parsed) {
    viewYear.value = parsed.year;
    viewMonth.value = parsed.month;
  }
}, { immediate: true });

const parsedCurrent = computed(() => parseValue(props.modelValue));
const selectedHour = computed(() => parsedCurrent.value?.hour ?? '10');
const selectedMinute = computed(() => parsedCurrent.value?.minute ?? '00');

const minuteOptions = computed(() => {
  const base = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
  if (parsedCurrent.value && !base.includes(parsedCurrent.value.minute)) {
    return [...base, parsedCurrent.value.minute].sort();
  }
  return base;
});

const monthLabel = computed(() => {
  return new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString(isId.value ? 'id-ID' : 'en-US', {
    month: 'long',
    year: 'numeric'
  });
});

const formattedDisplay = computed(() => {
  const p = parsedCurrent.value;
  if (!p) return '';
  const d = new Date(p.year, p.month, p.day, Number(p.hour), Number(p.minute));
  const datePart = d.toLocaleDateString(isId.value ? 'id-ID' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  return `${datePart}, ${p.hour}:${p.minute}`;
});

const calendarCells = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay();
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  const prevMonthDays = new Date(viewYear.value, viewMonth.value, 0).getDate();
  const today = new Date();
  const p = parsedCurrent.value;

  const cells: Array<{
    key: string;
    year: number;
    month: number;
    day: number;
    inMonth: boolean;
    isToday: boolean;
    isSelected: boolean;
  }> = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const prevDate = new Date(viewYear.value, viewMonth.value - 1, d);
    cells.push({
      key: `p-${d}`,
      year: prevDate.getFullYear(),
      month: prevDate.getMonth(),
      day: d,
      inMonth: false,
      isToday: false,
      isSelected: Boolean(p && p.year === prevDate.getFullYear() && p.month === prevDate.getMonth() && p.day === d)
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      key: `c-${d}`,
      year: viewYear.value,
      month: viewMonth.value,
      day: d,
      inMonth: true,
      isToday: today.getFullYear() === viewYear.value && today.getMonth() === viewMonth.value && today.getDate() === d,
      isSelected: Boolean(p && p.year === viewYear.value && p.month === viewMonth.value && p.day === d)
    });
  }

  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const nextDate = new Date(viewYear.value, viewMonth.value + 1, d);
    cells.push({
      key: `n-${d}`,
      year: nextDate.getFullYear(),
      month: nextDate.getMonth(),
      day: d,
      inMonth: false,
      isToday: false,
      isSelected: Boolean(p && p.year === nextDate.getFullYear() && p.month === nextDate.getMonth() && p.day === d)
    });
  }

  return cells;
});

function emitParts(year: number, month: number, day: number, hour: string, minute: string) {
  emit('update:modelValue', `${year}-${pad(month + 1)}-${pad(day)}T${hour}:${minute}`);
}

function selectDay(year: number, month: number, day: number) {
  viewYear.value = year;
  viewMonth.value = month;
  emitParts(year, month, day, selectedHour.value, selectedMinute.value);
}

function onHourChange(hour: string) {
  const base = parsedCurrent.value || {
    year: viewYear.value,
    month: viewMonth.value,
    day: new Date().getDate(),
    hour: '10',
    minute: '00'
  };
  emitParts(base.year, base.month, base.day, hour, base.minute);
}

function onMinuteChange(minute: string) {
  const base = parsedCurrent.value || {
    year: viewYear.value,
    month: viewMonth.value,
    day: new Date().getDate(),
    hour: '10',
    minute: '00'
  };
  emitParts(base.year, base.month, base.day, base.hour, minute);
}

function shiftMonth(delta: number) {
  const d = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = d.getFullYear();
  viewMonth.value = d.getMonth();
}

function pickNow() {
  const d = new Date();
  viewYear.value = d.getFullYear();
  viewMonth.value = d.getMonth();
  const roundedMin = pad(Math.floor(d.getMinutes() / 5) * 5);
  emitParts(d.getFullYear(), d.getMonth(), d.getDate(), pad(d.getHours()), roundedMin);
}

function clearValue() {
  emit('update:modelValue', '');
}

function toggleOpen() {
  isOpen.value = !isOpen.value;
}

function onDocumentClick(e: MouseEvent) {
  if (isOpen.value && rootRef.value && !rootRef.value.contains(e.target as Node)) {
    isOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onUnmounted(() => document.removeEventListener('click', onDocumentClick));
</script>
