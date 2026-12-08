<template>
  <div class="w-full flex flex-col items-center gap-2.5 select-none">
    <!-- Enlarged Interactive Landscape iPad Door Scanner (mirrors real DoorScanner.vue) -->
    <div
      class="relative w-full max-w-[468px] aspect-[16/9.4] rounded-[20px] p-[7px] bg-[#161618] border-[0.5px] transition-all duration-200"
      :class="dark
        ? 'border-white/[0.16] shadow-[0_18px_42px_rgba(0,0,0,0.55)]'
        : 'border-black/25 shadow-[0_14px_34px_rgba(0,0,0,0.14)]'"
    >
      <!-- Hardware camera dot -->
      <span class="absolute top-[3px] left-1/2 -translate-x-1/2 size-[3px] rounded-full bg-white/25 pointer-events-none" />

      <!-- iPad Screen (#F2F2F2 unified with DoorScannerView.vue) -->
      <div class="w-full h-full rounded-[13px] bg-[#F2F2F2] overflow-hidden flex flex-col">
        <!-- Top Glass Header Bar -->
        <div class="h-[24px] px-3 flex items-center justify-between border-b-[0.5px] border-black/[0.06] shrink-0">
          <div class="flex items-center gap-1.5">
            <span class="text-[8.5px] font-semibold tracking-tight text-[#111111]">Door Scanner</span>
            <span class="inline-flex items-center gap-1 px-1.5 py-[1px] rounded-full bg-white border-[0.5px] border-black/[0.06] text-[7.5px] font-medium text-[#52525b]">
              <span class="size-[4px] rounded-full bg-emerald-500" />
              <span>Live</span>
            </span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="text-[7.5px] font-medium text-[#6e6e73]">
              {{ needsExitGate ? pick('Entrance + Exit', 'Masuk + Keluar') : pick('Entrance only', 'Pintu Masuk') }}
            </span>
            <span class="size-[11px] rounded-full bg-[#111111] text-white text-[5.5px] font-semibold flex items-center justify-center">
              7
            </span>
          </div>
        </div>

        <!-- Two-Column Scanner Body -->
        <div class="flex-1 grid grid-cols-[1.03fr_0.97fr] gap-[7px] p-[7px] min-h-0">
          <!-- LEFT: Interactive Camera Stage (Click to test a real scan!) -->
          <button
            type="button"
            @click="cycleScanDemo"
            class="group relative rounded-[10px] bg-[#0B0B0D] overflow-hidden flex flex-col items-center justify-center p-2.5 text-left cursor-pointer transition-all duration-200"
            :class="focusTab === 'entry'
              ? 'ring-2 ring-[#0D72CB]/75 ring-offset-1 ring-offset-[#F2F2F2]'
              : 'hover:ring-1 hover:ring-black/20'"
            :title="pick('Click to test a live scan', 'Klik untuk tes scan langsung')"
          >
            <!-- Top-left Gate Role Pill -->
            <div class="absolute top-2 left-2 px-2 py-[2px] rounded-full bg-white/[0.11] border-[0.5px] border-white/[0.14] flex items-center gap-1">
              <span class="size-[4.5px] rounded-full bg-emerald-400" />
              <span class="text-[7.5px] font-medium text-white/90 leading-none">
                {{ needsExitGate ? pick('Entry & Exit', 'Masuk & Keluar') : pick('Entry Gate', 'Pintu Masuk') }}
              </span>
            </div>

            <!-- Top-right Interactive Test Pill -->
            <div class="absolute top-2 right-2 px-1.5 py-[2px] rounded-full bg-white/[0.12] group-hover:bg-[#0D72CB] text-white/85 group-hover:text-white text-[7px] font-medium inline-flex items-center gap-1 transition-colors">
              <Play class="w-2 h-2 fill-current" />
              <span>{{ pick('Test scan', 'Tes scan') }}</span>
            </div>

            <!-- QR Viewfinder -->
            <div class="relative size-[64px] flex items-center justify-center mb-5">
              <span class="absolute top-0 left-0 w-3 h-3 border-t-[1.5px] border-l-[1.5px] border-white/40 rounded-tl-[3px]" />
              <span class="absolute top-0 right-0 w-3 h-3 border-t-[1.5px] border-r-[1.5px] border-white/40 rounded-tr-[3px]" />
              <span class="absolute bottom-0 left-0 w-3 h-3 border-b-[1.5px] border-l-[1.5px] border-white/40 rounded-bl-[3px]" />
              <span class="absolute bottom-0 right-0 w-3 h-3 border-b-[1.5px] border-r-[1.5px] border-white/40 rounded-br-[3px]" />

              <QrCode class="w-6 h-6 text-white/35 group-hover:text-white/55 transition-colors" />
              <span class="scan-beam absolute inset-x-[6px] h-[1.5px] bg-[#0D72CB] shadow-[0_0_8px_#0D72CB]" />
            </div>

            <!-- Live Scan Result Overlay -->
            <div
              class="absolute inset-x-2 bottom-2 rounded-[8px] px-2 py-1.5 backdrop-blur-md border-[0.5px] flex items-center gap-2 transition-all duration-200"
              :class="[overlayClass, pulsing ? 'preview-pop' : '']"
            >
              <span class="size-[18px] rounded-full flex items-center justify-center shrink-0" :class="overlayIconClass">
                <Check v-if="demoState.tone === 'ok'" class="w-3 h-3 stroke-[2.75]" />
                <X v-else-if="demoState.tone === 'block'" class="w-3 h-3 stroke-[2.75]" />
                <ArrowLeftRight v-else-if="demoState.tone === 'out'" class="w-2.5 h-2.5 stroke-[2.5]" />
                <ScanLine v-else class="w-2.5 h-2.5 stroke-[2.5]" />
              </span>
              <div class="min-w-0 leading-tight">
                <div class="text-[9px] font-semibold truncate">{{ demoState.title }}</div>
                <div class="text-[7.5px] opacity-80 truncate">{{ demoState.sub }}</div>
              </div>
            </div>
          </button>

          <!-- RIGHT: Live White Control Card -->
          <div
            class="rounded-[10px] bg-white border-[0.5px] border-black/[0.06] p-2.5 flex flex-col gap-2 min-h-0 overflow-hidden transition-all duration-200"
            :class="focusTab !== 'entry'
              ? 'ring-2 ring-[#0D72CB]/75 ring-offset-1 ring-offset-[#F2F2F2]'
              : ''"
          >
            <!-- Top Capacity / Attendance Metric + Bar -->
            <div
              class="flex flex-col gap-1 p-1.5 -m-1.5 rounded-[7px] transition-colors"
              :class="focusTab === 'crowd' && rules.door.venueCapEnabled ? 'bg-[#0D72CB]/[0.05]' : ''"
            >
              <div class="flex items-baseline justify-between gap-1">
                <span class="text-[11px] font-semibold tabular-nums text-[#111111] leading-none">
                  {{ demoMetricMain }}
                  <span class="text-[8px] font-normal text-black/45">{{ demoMetricSuffix }}</span>
                </span>
                <span class="text-[8px] font-semibold tabular-nums leading-none" :style="{ color: barColor }">
                  {{ demoMetricRight }}
                </span>
              </div>
              <div class="h-[4px] w-full rounded-full bg-black/[0.07] overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :style="{ width: `${barPercent}%`, backgroundColor: barColor }"
                />
              </div>
            </div>

            <!-- Live Segmented Tabs -->
            <div class="flex items-center gap-[2px] p-[2px] rounded-[6px] bg-black/[0.05]">
              <span
                class="flex-1 text-center text-[7.5px] font-medium py-[2.5px] rounded-[4.5px] leading-none transition-colors"
                :class="!showQueuePanel ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.08)]' : 'text-black/45'"
              >
                {{ pick('Lookup', 'Cari') }}
              </span>
              <span
                v-if="showQueuePanel"
                class="flex-1 text-center text-[7.5px] font-semibold py-[2.5px] rounded-[4.5px] leading-none transition-colors"
                :class="rules.queue.enabled
                  ? 'bg-white text-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'bg-white/70 text-black/40'"
              >
                {{ pick('Queue', 'Antrean') }}
              </span>
              <span class="flex-1 text-center text-[7.5px] font-medium py-[2.5px] rounded-[4.5px] leading-none text-black/45">
                {{ pick('Checked In', 'Masuk') }}
              </span>
            </div>

            <!-- Panel Body A: Interactive Queue Caller (when Queue tab focused or Queue Numbers ON) -->
            <div v-if="showQueuePanel" class="flex-1 flex flex-col justify-between gap-1.5 relative">
              <div
                class="rounded-[7px] border-[0.5px] px-2 py-1.5 flex items-center justify-between transition-opacity"
                :class="[
                  rules.queue.enabled
                    ? 'bg-[#0D72CB]/[0.08] border-[#0D72CB]/20 opacity-100'
                    : 'bg-black/[0.03] border-black/[0.07] opacity-45'
                ]"
              >
                <div class="leading-tight">
                  <div class="flex items-center gap-1">
                    <span class="text-[7px] uppercase tracking-wider font-semibold" :class="rules.queue.enabled ? 'text-[#0D72CB]' : 'text-black/45'">
                      {{ pick('Now Calling', 'Dipanggil') }}
                    </span>
                    <span
                      v-if="rules.queue.enabled && rules.queue.numberingMode === 'daily_reset'"
                      class="px-1 py-[0.5px] rounded bg-black/[0.06] text-[6px] font-medium text-black/60 leading-none"
                    >
                      {{ pick('Day 1', 'Hari 1') }}
                    </span>
                  </div>
                  <div class="flex items-baseline gap-1.5 mt-0.5">
                    <span class="text-[14px] font-bold tabular-nums text-[#111111] leading-none">
                      #{{ liveQueueNo }}
                    </span>
                    <span
                      v-if="rules.queue.enabled && rules.queue.autoAdvanceOnScan"
                      class="text-[6.5px] font-medium text-emerald-700 leading-none"
                    >
                      {{ pick('Auto', 'Otomatis') }}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  :disabled="!rules.queue.enabled"
                  @click="callNextQueueDemo"
                  class="px-2 py-1 rounded-full text-[7.5px] font-semibold leading-none transition-all cursor-pointer apple-press disabled:opacity-40 disabled:cursor-default"
                  :class="rules.queue.enabled
                    ? (!rules.queue.autoAdvanceOnScan
                      ? 'bg-[#0D72CB] hover:bg-[#0B63B2] text-white shadow-[0_2px_6px_rgba(13,114,203,0.28)]'
                      : 'bg-white border-[0.5px] border-[#0D72CB]/35 text-[#0D72CB] hover:bg-[#0D72CB]/[0.06]')
                    : 'bg-black/15 text-black/50'"
                >
                  {{ pick('Call Next', 'Panggil') }}
                </button>
              </div>

              <!-- Next in Line + Live Heads-Up Alert Indicator -->
              <div class="flex flex-col gap-1" :class="rules.queue.enabled ? 'opacity-100' : 'opacity-40'">
                <div
                  v-for="(guest, idx) in nextQueueGuests"
                  :key="guest.no"
                  class="px-2 py-1 rounded-[5px] bg-black/[0.03] flex items-center justify-between text-[7.5px]"
                >
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="font-semibold tabular-nums text-[#111111]">#{{ guest.no }}</span>
                    <span class="text-black/65 truncate">{{ guest.name }}</span>
                  </div>
                  <span class="text-[6.5px] font-medium" :class="idx === 0 ? 'text-[#0D72CB]' : 'text-black/40'">
                    {{ idx === 0 ? pick('Up next', 'Berikutnya') : pick('Alert at #{n}', 'Info #{n}', { n: liveQueueNo + (Number(rules.queue.notifyThreshold) || 10) }) }}
                  </span>
                </div>
              </div>

              <!-- Subtle off-state hint when inspecting Capacity & Queue tab while both are OFF -->
              <div
                v-if="!rules.queue.enabled"
                class="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <span class="px-2 py-1 rounded-full bg-white/95 border-[0.5px] border-black/10 shadow-sm text-[7.5px] font-medium text-[#52525b]">
                  {{ pick('Turn on Queue Numbers below', 'Aktifkan Nomor Antrean di bawah') }}
                </span>
              </div>
            </div>

            <!-- Panel Body B: Search + Always-On Tablet Kiosk Keypad -->
            <div v-else class="flex-1 flex flex-col justify-between gap-1.5">
              <div class="h-[18px] rounded-[5px] bg-black/[0.04] border-[0.5px] border-black/[0.05] px-2 flex items-center justify-between">
                <span class="text-[7.5px] text-black/35">{{ pick('Search Name or ID…', 'Cari Nama atau ID…') }}</span>
                <span class="text-[7px] text-[#0D72CB] font-medium">123</span>
              </div>
              <div class="grid grid-cols-4 gap-[3px] flex-1">
                <span
                  v-for="k in ['1','2','3','A','4','5','6','B','7','8','9','0']"
                  :key="k"
                  class="rounded-[4px] bg-black/[0.045] flex items-center justify-center text-[7.5px] font-medium text-black/65"
                >
                  {{ k }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Subtle Live Helper Caption -->
    <div
      class="text-[11px] text-center leading-snug"
      :class="dark ? 'text-white/45' : 'text-[#6e6e73]'"
    >
      {{ pick('Live iPad Scanner preview · Click the camera to test a scan', 'Pratinjau Scanner iPad · Klik layar kamera untuk tes scan') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { ArrowLeftRight, Check, Play, QrCode, ScanLine, X } from 'lucide-vue-next';
import type { CampaignRulesConfig } from './hubUtils.ts';
import { useI18n } from '../../i18n/index.ts';

type PreviewFocusTab = 'entry' | 'crowd';

interface DemoStep {
  tone: 'idle' | 'ok' | 'block' | 'out';
  title: string;
  sub: string;
  inside: number;
}

const props = withDefaults(defineProps<{
  rules: CampaignRulesConfig;
  focusTab?: PreviewFocusTab;
  dark?: boolean;
}>(), {
  focusTab: 'entry',
  dark: false
});

const { pick } = useI18n();

const stepIndex = ref(0);
const liveQueueNo = ref(12);
const pulsing = ref(false);
let pulseTimer: ReturnType<typeof setTimeout> | null = null;

function triggerPop() {
  pulsing.value = false;
  if (pulseTimer) clearTimeout(pulseTimer);
  requestAnimationFrame(() => {
    pulsing.value = true;
    pulseTimer = setTimeout(() => { pulsing.value = false; }, 340);
  });
}

const maxCap = computed(() => Math.max(1, Number(props.rules.door.maxInside) || 50));
const needsExitGate = computed(() => props.rules.door.venueCapEnabled || props.rules.door.scanMode === 'reentry');
const showQueuePanel = computed(() =>
  props.rules.queue.enabled || (props.focusTab === 'crowd' && !props.rules.door.venueCapEnabled)
);

const DEMO_NAMES = ['Maya', 'Budi', 'Sari', 'Raka', 'Dina', 'Nadia'];
const nextQueueGuests = computed(() => [
  { no: liveQueueNo.value + 1, name: DEMO_NAMES[liveQueueNo.value % DEMO_NAMES.length] },
  { no: liveQueueNo.value + 2, name: DEMO_NAMES[(liveQueueNo.value + 1) % DEMO_NAMES.length] }
]);

// Build focused interactive scan steps tailored to what tab / rules are active
const demoSteps = computed<DemoStep[]>(() => {
  const cap = maxCap.value;
  const nearFull = Math.max(1, cap - 1);

  if (props.focusTab === 'crowd') {
    if (props.rules.door.venueCapEnabled) {
      return [
        {
          tone: 'ok',
          title: props.rules.queue.enabled
            ? pick('Guest #{n} Admitted', 'Tamu #{n} Masuk', { n: liveQueueNo.value })
            : pick('Alex Admitted', 'Alex Masuk'),
          sub: pick('{n}/{cap} inside', '{n}/{cap} di dalam', { n: nearFull, cap }),
          inside: nearFull
        },
        {
          tone: 'block',
          title: pick('Room Full', 'Ruangan Penuh'),
          sub: pick('Paused until exit scan', 'Ditahan sampai ada keluar'),
          inside: cap
        },
        {
          tone: 'out',
          title: pick('Alex Checked Out', 'Alex Keluar'),
          sub: props.rules.queue.enabled && props.rules.queue.autoAdvanceOnScan
            ? pick('Spot open · Called #{n}', 'Slot kosong · Panggil #{n}', { n: liveQueueNo.value + 1 })
            : pick('1 spot opened again', '1 slot terbuka lagi'),
          inside: nearFull
        }
      ];
    }

    if (props.rules.queue.enabled) {
      return [
        {
          tone: 'ok',
          title: pick('Guest #{n} Admitted', 'Tamu #{n} Masuk', { n: liveQueueNo.value }),
          sub: props.rules.queue.autoAdvanceOnScan
            ? pick('Auto-called #{n}', 'Otomatis panggil #{n}', { n: liveQueueNo.value + 1 })
            : pick('Tap Call Next when ready', 'Tekan Panggil saat siap'),
          inside: 42
        },
        {
          tone: 'out',
          title: pick('Guest Checked Out', 'Tamu Keluar'),
          sub: props.rules.queue.autoAdvanceOnScan
            ? pick('Auto-called #{n}', 'Otomatis panggil #{n}', { n: liveQueueNo.value + 1 })
            : pick('Ready to call next', 'Siap panggil berikut'),
          inside: 41
        }
      ];
    }

    return [
      {
        tone: 'ok',
        title: pick('Alex Admitted', 'Alex Masuk'),
        sub: pick('Standard entry (no cap or queue)', 'Masuk standar (tanpa batas)'),
        inside: 42
      }
    ];
  }

  // Pass Entry focus: demonstrate One-Time vs Re-Entry vs Once a Day cleanly!
  if (props.rules.door.scanMode === 'single') {
    return [
      {
        tone: 'ok',
        title: pick('Alex Admitted', 'Alex Masuk'),
        sub: pick('QR pass verified', 'Tiket QR valid'),
        inside: props.rules.door.venueCapEnabled ? nearFull : 42
      },
      {
        tone: 'block',
        title: pick('Already Used', 'Sudah Dipakai'),
        sub: pick('One-Time pass blocked', 'Tiket sekali pakai'),
        inside: props.rules.door.venueCapEnabled ? nearFull : 42
      }
    ];
  }

  if (props.rules.door.scanMode === 'daily') {
    return [
      {
        tone: 'ok',
        title: pick('Alex Admitted', 'Alex Masuk'),
        sub: pick('Checked in for today', 'Masuk untuk hari ini'),
        inside: props.rules.door.venueCapEnabled ? nearFull : 42
      },
      {
        tone: 'block',
        title: pick('Used Today', 'Sudah Dipakai Hari Ini'),
        sub: pick('Valid again tomorrow', 'Berlaku lagi besok'),
        inside: props.rules.door.venueCapEnabled ? nearFull : 42
      }
    ];
  }

  // Re-Entry
  return [
    {
      tone: 'ok',
      title: pick('Alex Admitted', 'Alex Masuk'),
      sub: pick('QR pass verified', 'Tiket QR valid'),
      inside: props.rules.door.venueCapEnabled ? nearFull : 42
    },
    {
      tone: 'out',
      title: pick('Alex Checked Out', 'Alex Keluar'),
      sub: pick('Can re-enter anytime', 'Bisa masuk lagi kapan saja'),
      inside: props.rules.door.venueCapEnabled ? Math.max(0, nearFull - 1) : 41
    },
    {
      tone: 'ok',
      title: pick('Welcome Back!', 'Selamat Datang Lagi!'),
      sub: pick('Re-Entry allowed', 'Keluar-Masuk diizinkan'),
      inside: props.rules.door.venueCapEnabled ? nearFull : 42
    }
  ];
});

const demoState = computed<DemoStep>(() => {
  const list = demoSteps.value;
  return list[stepIndex.value % list.length] || list[0];
});

function cycleScanDemo() {
  stepIndex.value = (stepIndex.value + 1) % demoSteps.value.length;
  if (props.rules.queue.enabled && props.focusTab === 'crowd' && props.rules.queue.autoAdvanceOnScan) {
    liveQueueNo.value += 1;
  }
  triggerPop();
}

function callNextQueueDemo() {
  if (!props.rules.queue.enabled) return;
  liveQueueNo.value += 1;
  triggerPop();
}

watch(
  () => [
    props.focusTab,
    props.rules.queue.enabled,
    props.rules.queue.autoAdvanceOnScan,
    props.rules.queue.numberingMode,
    props.rules.door.venueCapEnabled,
    props.rules.door.scanMode
  ],
  () => {
    stepIndex.value = 0;
    triggerPop();
  }
);

const demoMetricMain = computed(() => String(demoState.value.inside));
const demoMetricSuffix = computed(() =>
  props.rules.door.venueCapEnabled ? `/ ${maxCap.value} ${pick('inside', 'di dalam')}` : `/ 120 ${pick('in', 'masuk')}`
);
const barPercent = computed(() => {
  const denom = props.rules.door.venueCapEnabled ? maxCap.value : 120;
  return Math.min(100, Math.round((demoState.value.inside / Math.max(1, denom)) * 100));
});
const barColor = computed(() => {
  if (!props.rules.door.venueCapEnabled) return '#0D72CB';
  if (barPercent.value >= 100) return '#ef4444';
  if (barPercent.value >= 85) return '#f59e0b';
  return '#0D72CB';
});
const demoMetricRight = computed(() => {
  if (!props.rules.door.venueCapEnabled) return `${barPercent.value}%`;
  const open = Math.max(0, maxCap.value - demoState.value.inside);
  return open === 0 ? pick('Full', 'Penuh') : pick('{n} open', '{n} sisa', { n: open });
});

const overlayClass = computed(() => {
  switch (demoState.value.tone) {
    case 'ok':
      return 'bg-emerald-500/20 border-emerald-400/35 text-emerald-100';
    case 'block':
      return 'bg-red-500/25 border-red-400/40 text-red-100';
    case 'out':
      return 'bg-[#0D72CB]/30 border-[#60A5FA]/40 text-blue-50';
    default:
      return 'bg-white/10 border-white/15 text-white';
  }
});

const overlayIconClass = computed(() => {
  switch (demoState.value.tone) {
    case 'ok':
      return 'bg-emerald-500 text-white';
    case 'block':
      return 'bg-red-500 text-white';
    case 'out':
      return 'bg-[#0D72CB] text-white';
    default:
      return 'bg-white/20 text-white';
  }
});
</script>

<style scoped>
.scan-beam {
  animation: miniScanBeam 2.4s ease-in-out infinite;
}
@keyframes miniScanBeam {
  0%, 100% { transform: translateY(-24px); opacity: 0.35; }
  50% { transform: translateY(24px); opacity: 1; }
}

.preview-pop {
  animation: previewPop 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes previewPop {
  0% { transform: translateY(6px) scale(0.96); opacity: 0.35; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
</style>
