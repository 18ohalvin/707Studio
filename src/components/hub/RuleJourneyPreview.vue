<template>
  <aside class="hidden xl:flex flex-col gap-2 xl:pt-[16px] sticky top-[68px] select-none" @click="showInfo = false">
    <!-- External Section Header (Normal Case + Info + Simulate) -->
    <div class="px-1 flex items-center justify-between gap-2">
      <div class="flex items-center gap-1.5 min-w-0">
        <span
          class="text-[13px] font-medium tracking-[-0.01em] truncate"
          :class="isDark ? 'text-white/85' : 'text-[#111111]'"
        >
          {{ t('journeyTitle') }}
        </span>
        <div class="relative inline-flex items-center" @click.stop>
          <button
            type="button"
            @click="showInfo = !showInfo"
            class="size-4 rounded-full flex items-center justify-center transition-colors cursor-pointer opacity-45 hover:opacity-100"
            :class="isDark ? 'text-white' : 'text-[#111111]'"
            :title="t('journeyTitle')"
          >
            <Info class="w-3.5 h-3.5" />
          </button>
          <div
            v-if="showInfo"
            class="editor-glass-popover absolute top-full right-0 mt-2 w-60 p-3 rounded-[16px] text-[11.5px] font-normal leading-relaxed z-40 animate-apple-pop"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
          >
            {{ t('journeyInfo') }}
          </div>
        </div>
      </div>

      <button
        type="button"
        @click="runSimulation"
        class="text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
        :class="simStep > 0
          ? 'text-[#0D72CB]'
          : (isDark ? 'text-white/55 hover:text-white' : 'text-[#6e6e73] hover:text-[#111111]')"
      >
        <Play class="w-2.5 h-2.5 fill-current" />
        <span>{{ simStep > 0 ? t('running') : t('simulate') }}</span>
      </button>
    </div>

    <!-- Interactive Journey Card -->
    <div
      class="rounded-[16px] border-[0.5px] p-3.5 flex flex-col gap-0 transition-colors"
      :class="isDark
        ? 'bg-[#212121] border-white/[0.08] text-[#F5F5F5]'
        : 'bg-white/95 border-black/[0.07] text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'"
    >
      <!-- STAGE 1: REGISTRATION ENTRY -->
      <button
        type="button"
        @click="emit('select-group', 'registration')"
        class="w-full p-2.5 rounded-[12px] border-[0.5px] text-left transition-all cursor-pointer flex flex-col gap-1.5"
        :class="stageCardClass('registration', 1)"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="size-5 rounded-[6px] flex items-center justify-center shrink-0" :class="stageIconClass('registration', 1)">
              <CalendarClock class="w-3 h-3" />
            </span>
            <span class="text-[12px] font-medium truncate">{{ t('stepSignUp') }}</span>
          </div>
          <span class="text-[10px] font-medium shrink-0" :class="rules.accessGate.enabled || rules.window.enabled ? 'text-[#0D72CB]' : mutedClass">
            {{ entryHeadline }}
          </span>
        </div>

        <div class="flex flex-wrap gap-1 pl-7">
          <span
            v-if="rules.window.paused"
            class="px-1.5 py-[1px] rounded-[5px] text-[9.5px] font-medium"
            :class="isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-50 text-amber-800'"
          >
            {{ t('chipPaused') }}
          </span>
          <span v-if="rules.window.enabled" :class="blueChipClass">{{ t('chipScheduled') }}</span>
          <span v-if="rules.accessGate.enabled" :class="blueChipClass">
            {{ `${t('chipInviteOnly')}${allowlistTotal > 0 ? ` (${allowlistTotal})` : ''}` }}
          </span>
          <span :class="rules.duplicateGuard.enabled ? neutralChipClass : mutedChipClass">
            {{ rules.duplicateGuard.enabled
              ? (rules.duplicateGuard.onDuplicate === 'block' ? t('chipBlockDup') : t('chipShowPass'))
              : t('chipDupAllowed') }}
          </span>
        </div>
      </button>

      <!-- Vertical Flow Connector 1 -> 2 -->
      <div class="pl-[21px] h-[18px] flex items-center">
        <div class="w-[1.5px] h-full relative overflow-hidden rounded-full" :class="connectorClass(1)">
          <span v-if="simStep === 1" class="journey-pulse-v" />
        </div>
      </div>

      <!-- STAGE 2: APPROVAL & QUOTA -->
      <button
        type="button"
        @click="emit('select-group', 'approval')"
        class="w-full p-2.5 rounded-[12px] border-[0.5px] text-left transition-all cursor-pointer flex flex-col gap-1.5"
        :class="stageCardClass('approval', 2)"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="size-5 rounded-[6px] flex items-center justify-center shrink-0" :class="stageIconClass('approval', 2)">
              <ShieldCheck class="w-3 h-3" />
            </span>
            <span class="text-[12px] font-medium truncate">{{ t('stepAfterSubmit') }}</span>
          </div>
          <span class="text-[10px] font-medium shrink-0 text-[#0D72CB]">
            {{ rules.approval.enabled ? t('statusCurated') : t('statusInstantQr') }}
          </span>
        </div>

        <!-- Curated Approval Visual Branch -->
        <div v-if="rules.approval.enabled" class="pl-7 flex flex-col gap-1">
          <div class="flex items-center gap-1.5 text-[10.5px]">
            <span
              class="px-1.5 py-[1px] rounded-[5px] text-[9.5px] font-medium"
              :class="isDark ? 'bg-amber-500/15 text-amber-300' : 'bg-amber-50 text-amber-800'"
            >
              {{ t('chipPendingNoQr') }}
            </span>
          </div>
          <div class="flex flex-col gap-1 pl-2 border-l-[1px] mt-0.5" :class="isDark ? 'border-white/[0.10]' : 'border-black/10'">
            <div class="flex items-center justify-between gap-1 text-[10px]">
              <span class="font-medium">{{ t('chipApproved') }}</span>
              <span class="text-[#0D72CB] font-medium">
                {{ rules.approval.dispatchMode === 'auto' ? t('chipAutoQr') : t('chipAskQr') }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-1 text-[10px]" :class="mutedClass">
              <span>{{ t('chipDeclined') }}</span>
              <span>{{ rules.approval.sendDeclinedEmail ? t('chipPoliteEmail') : t('chipSilent') }}</span>
            </div>
          </div>
        </div>

        <!-- Instant Registration Path -->
        <div v-else class="pl-7 flex flex-wrap gap-1">
          <span :class="blueChipClass">{{ t('chipQrSent') }}</span>
        </div>

        <!-- Capacity / Waitlist Side Branch -->
        <div v-if="rules.capacity.enabled" class="pl-7 pt-1 mt-0.5 border-t-[0.5px] flex items-center justify-between gap-1 text-[10px]" :class="isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'">
          <span :class="mutedClass">
            {{ rules.capacity.limitMode === 'per_option'
              ? t('chipPerOptionCap')
              : t('chipCapCount', { n: rules.capacity.maxRegistrations, unit: rules.capacity.countUnit === 'pax' ? t('pax') : t('entries') }) }}
          </span>
          <span class="font-medium" :class="rules.capacity.whenFull === 'waitlist' ? 'text-[#0D72CB]' : mutedClass">
            {{ rules.capacity.whenFull === 'waitlist'
              ? (rules.capacity.waitlistPromotion === 'auto' ? t('chipWaitlistAuto') : t('chipWaitlist'))
              : t('chipHardStop') }}
          </span>
        </div>
      </button>

      <!-- Vertical Flow Connector 2 -> 3 -->
      <div class="pl-[21px] h-[18px] flex items-center">
        <div class="w-[1.5px] h-full relative overflow-hidden rounded-full" :class="connectorClass(2)">
          <span v-if="simStep === 2" class="journey-pulse-v" />
        </div>
      </div>

      <!-- STAGE 3: DOOR & VENUE -->
      <button
        type="button"
        @click="emit('select-group', 'door')"
        class="w-full p-2.5 rounded-[12px] border-[0.5px] text-left transition-all cursor-pointer flex flex-col gap-1.5"
        :class="stageCardClass('door', 3)"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="size-5 rounded-[6px] flex items-center justify-center shrink-0" :class="stageIconClass('door', 3)">
              <ScanLine class="w-3 h-3" />
            </span>
            <span class="text-[12px] font-medium truncate">{{ t('stepAtDoor') }}</span>
          </div>
          <span class="text-[10px] font-medium shrink-0" :class="mutedClass">
            {{ doorScanLabel }}
          </span>
        </div>

        <div class="flex flex-wrap gap-1 pl-7">
          <span v-if="rules.queue.enabled" :class="blueChipClass">{{ t('chipVirtualQueue') }}</span>
          <span v-if="rules.queue.enabled && rules.door.venueCapEnabled" :class="blueChipClass">{{ t('chipRoomMax', { n: rules.door.maxInside }) }}</span>
          <span
            v-if="!rules.queue.enabled"
            :class="mutedChipClass"
          >
            {{ t('chipStandardScan') }}
          </span>
        </div>
      </button>

      <!-- Footer: Active Channels Bar -->
      <button
        type="button"
        @click="emit('select-group', 'notifications')"
        class="mt-3 pt-2.5 border-t-[0.5px] flex items-center justify-between gap-2 text-left cursor-pointer group"
        :class="isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'"
      >
        <div class="flex items-center gap-2 text-[10.5px]">
          <span class="inline-flex items-center gap-1" :class="emailEnabled ? '' : mutedClass">
            <span class="size-1.5 rounded-full" :class="emailEnabled ? 'bg-[#0D72CB]' : 'bg-neutral-400/50'" />
            <span>{{ t('emailChannel') }}</span>
          </span>
          <span class="inline-flex items-center gap-1" :class="waEnabled ? '' : mutedClass">
            <span class="size-1.5 rounded-full" :class="waEnabled ? (waConnected ? 'bg-[#0D72CB]' : 'bg-amber-500') : 'bg-neutral-400/50'" />
            <span>{{ t('whatsappChannel') }}</span>
          </span>
          <span v-if="rules.notifications.reminder.enabled" class="inline-flex items-center gap-1 text-[#0D72CB] font-medium">
            <span>· {{ t('chipReminder') }}</span>
          </span>
        </div>
        <ChevronRight class="w-3 h-3 opacity-35 group-hover:opacity-80 transition-opacity" />
      </button>

      <!-- Live Simulation Caption -->
      <div
        v-if="simCaption"
        class="mt-2.5 px-2.5 py-1.5 rounded-[9px] text-[10.5px] font-medium flex items-center gap-1.5 animate-apple-fade"
        :class="isDark ? 'bg-[#0D72CB]/[0.16] text-[#76B8F1]' : 'bg-[#0D72CB]/[0.08] text-[#0D72CB]'"
      >
        <span class="size-1.5 rounded-full bg-[#0D72CB] animate-pulse shrink-0" />
        <span class="truncate">{{ simCaption }}</span>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { CalendarClock, ChevronRight, Info, Play, ScanLine, ShieldCheck } from 'lucide-vue-next';
import type { CampaignRulesConfig } from './hubUtils.ts';
import { useI18n } from '../../i18n/index.ts';
import { RULES_DICT } from '../../i18n/rules.ts';

type GroupId = 'registration' | 'approval' | 'door' | 'notifications';

const props = withDefaults(defineProps<{
  rules: CampaignRulesConfig;
  activeGroup: GroupId;
  emailEnabled?: boolean;
  waEnabled?: boolean;
  waConnected?: boolean;
  allowlistTotal?: number;
  dark?: boolean;
}>(), {
  emailEnabled: true,
  waEnabled: false,
  waConnected: false,
  allowlistTotal: 0,
  dark: false
});

const emit = defineEmits<{
  (e: 'select-group', group: GroupId): void;
}>();

const isDark = computed(() => Boolean(props.dark));
const { t, pick } = useI18n(RULES_DICT);
const showInfo = ref(false);
const simStep = ref<0 | 1 | 2 | 3>(0);
const simCaption = ref('');
let simTimers: ReturnType<typeof setTimeout>[] = [];

function clearSim() {
  simTimers.forEach(clearTimeout);
  simTimers = [];
  simStep.value = 0;
  simCaption.value = '';
}

function runSimulation() {
  clearSim();
  const r = props.rules;
  simStep.value = 1;
  simCaption.value = r.window.paused
    ? pick('New sign-ups paused · Existing passes stay active', 'Pendaftaran dijeda · Tiket lama tetap aktif')
    : r.accessGate.enabled
      ? pick('Checking guest list… Matched ✓', 'Cek daftar undangan… Cocok ✓')
      : pick('Guest submits sign-up…', 'Tamu mengirim pendaftaran…');

  simTimers.push(setTimeout(() => {
    simStep.value = 2;
    simCaption.value = r.approval.enabled
      ? (r.approval.dispatchMode === 'auto'
          ? pick('Pending → Approved → QR sent right away', 'Menunggu → Disetujui → QR langsung terkirim')
          : pick('Waiting for review (no QR pass yet)', 'Menunggu tinjauan (belum dapat QR)'))
      : pick('Confirmed → QR pass emailed', 'Terdaftar → Tiket QR dikirim ke email');
  }, 950));

  simTimers.push(setTimeout(() => {
    simStep.value = 3;
    simCaption.value = r.door.scanMode === 'single'
      ? pick('Scanned at door · Pass locked ✓', 'Dipindai di pintu · Tiket terkunci ✓')
      : r.door.scanMode === 'daily'
        ? pick('Scanned for today’s visit ✓', 'Dipindai untuk hari ini ✓')
        : pick('Checked in · Re-entry allowed ✓', 'Check-in berhasil · Boleh keluar-masuk ✓');
  }, 2000));

  simTimers.push(setTimeout(() => {
    clearSim();
  }, 3300));
}

onUnmounted(clearSim);

const entryHeadline = computed(() => {
  if (props.rules.window.paused) return t('statusPaused');
  if (props.rules.accessGate.enabled) return t('statusPrivate');
  if (props.rules.window.enabled) return t('statusTimed');
  return t('statusOpen');
});

const doorScanLabel = computed(() => {
  if (props.rules.door.scanMode === 'single') return t('scanSingle');
  if (props.rules.door.scanMode === 'daily') return t('scanDaily');
  return t('scanReentry');
});

const mutedClass = computed(() => isDark.value ? 'text-white/45' : 'text-[#6e6e73]');
const blueChipClass = computed(() =>
  `px-1.5 py-[1px] rounded-[5px] text-[9.5px] font-medium ${
    isDark.value ? 'bg-[#0D72CB]/20 text-[#76B8F1]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'
  }`
);
const neutralChipClass = computed(() =>
  `px-1.5 py-[1px] rounded-[5px] text-[9.5px] font-medium ${
    isDark.value ? 'bg-white/[0.07] text-white/75' : 'bg-black/[0.045] text-[#3a3a3c]'
  }`
);
const mutedChipClass = computed(() =>
  `px-1.5 py-[1px] rounded-[5px] text-[9.5px] ${
    isDark.value ? 'bg-white/[0.04] text-white/40' : 'bg-black/[0.03] text-[#6e6e73]'
  }`
);

function stageCardClass(group: GroupId, step: number): string {
  const isSim = simStep.value === step;
  const isActive = props.activeGroup === group;
  if (isSim) {
    return isDark.value
      ? 'bg-white/[0.07] border-[#0D72CB]/60 shadow-[0_0_0_2px_rgba(13,114,203,0.18)]'
      : 'bg-[#0D72CB]/[0.06] border-[#0D72CB]/55 shadow-[0_0_0_2px_rgba(13,114,203,0.12)]';
  }
  if (isActive) {
    return isDark.value
      ? 'bg-white/[0.05] border-white/[0.12]'
      : 'bg-black/[0.025] border-black/[0.10]';
  }
  return isDark.value
    ? 'bg-transparent border-transparent hover:bg-white/[0.035]'
    : 'bg-transparent border-transparent hover:bg-black/[0.02]';
}

function stageIconClass(group: GroupId, step: number): string {
  if (simStep.value === step || props.activeGroup === group) {
    return 'bg-[#0D72CB] text-white';
  }
  return isDark.value ? 'bg-white/[0.07] text-white/65' : 'bg-black/[0.05] text-[#525252]';
}

function connectorClass(step: number): string {
  if (simStep.value >= step && simStep.value > 0) return 'bg-[#0D72CB]/55';
  return isDark.value ? 'bg-white/[0.10]' : 'bg-black/10';
}
</script>

<style scoped>
.journey-pulse-v {
  position: absolute;
  top: -8px;
  left: 0;
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: #0D72CB;
  animation: journeyDrop 0.9s ease-in-out infinite;
}
@keyframes journeyDrop {
  0% { transform: translateY(0); opacity: 0; }
  30% { opacity: 1; }
  100% { transform: translateY(24px); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .journey-pulse-v { animation: none; }
}
</style>
