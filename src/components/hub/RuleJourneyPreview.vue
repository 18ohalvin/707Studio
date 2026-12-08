<template>
  <aside class="hidden xl:flex flex-col gap-2 xl:pt-[16px] sticky top-[68px] select-none">
    <!-- External Section Header -->
    <div class="px-1 flex items-center justify-between gap-2">
      <span
        class="text-[13px] font-medium tracking-[-0.01em] truncate"
        :class="isDark ? 'text-white/85' : 'text-[#111111]'"
      >
        {{ pick('Live Summary', 'Ringkasan Aturan') }}
      </span>
      <span class="inline-flex items-center gap-1.5 text-[11px] font-medium" :class="mutedClass">
        <span class="size-1.5 rounded-full bg-emerald-500" />
        <span>{{ pick('Synced', 'Otomatis') }}</span>
      </span>
    </div>

    <!-- Single Clean Apple Grouped Summary Card (Zero nested boxes, zero badge soup) -->
    <div
      class="rounded-[16px] border-[0.5px] overflow-hidden divide-y-[0.5px] transition-colors"
      :class="isDark
        ? 'bg-[#212121] border-white/[0.08] divide-white/[0.07] text-[#F5F5F5]'
        : 'bg-white/95 border-black/[0.07] divide-black/[0.06] text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'"
    >
      <button
        v-for="item in summarySteps"
        :key="item.group"
        type="button"
        @click="emit('select-group', item.group)"
        class="relative w-full px-3.5 py-3 text-left flex flex-col gap-1 transition-colors cursor-pointer group"
        :class="activeGroup === item.group
          ? (isDark ? 'bg-[#0D72CB]/[0.11]' : 'bg-[#0D72CB]/[0.045]')
          : (isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-black/[0.018]')"
      >
        <!-- Crisp Left Active Accent Bar -->
        <span
          v-if="activeGroup === item.group"
          class="absolute left-0 top-2.5 bottom-2.5 w-[2.5px] rounded-r-full bg-[#0D72CB]"
        />

        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="size-1.5 rounded-full shrink-0 transition-colors"
              :class="item.dotClass"
            />
            <span
              class="text-[12px] font-medium truncate"
              :class="activeGroup === item.group
                ? (isDark ? 'text-white' : 'text-[#111111]')
                : (isDark ? 'text-white/85' : 'text-[#27272a]')"
            >
              {{ item.title }}
            </span>
          </div>

          <span
            class="text-[11px] font-medium shrink-0"
            :class="item.statusClass"
          >
            {{ item.status }}
          </span>
        </div>

        <p
          class="text-[11px] leading-snug pl-3.5"
          :class="mutedClass"
        >
          {{ item.sentence }}
        </p>
      </button>

      <!-- Bottom Venue Readiness Strip -->
      <div
        class="px-3.5 py-2.5 flex items-center justify-between gap-2 text-[10.5px]"
        :class="isDark ? 'bg-white/[0.02] text-white/55' : 'bg-[#FAFAFB] text-[#6e6e73]'"
      >
        <span class="shrink-0">{{ pick('At the venue', 'Di lokasi') }}</span>
        <span
          class="font-medium truncate text-right"
          :class="isDark ? 'text-white/80' : 'text-[#27272a]'"
        >
          {{ venueReadinessText }}
        </span>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CampaignRulesConfig } from './hubUtils.ts';
import { useI18n } from '../../i18n/index.ts';
import { RULES_DICT } from '../../i18n/rules.ts';

type GroupId = 'registration' | 'approval' | 'door' | 'notifications';

interface SummaryRow {
  group: GroupId;
  title: string;
  status: string;
  sentence: string;
  dotClass: string;
  statusClass: string;
}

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
const mutedClass = computed(() => (isDark.value ? 'text-white/50' : 'text-[#6e6e73]'));

const summarySteps = computed<SummaryRow[]>(() => {
  const r = props.rules;

  /* 1. Registration */
  const regStatus = r.window.paused
    ? t('statusPaused')
    : r.accessGate.enabled
      ? t('statusPrivate')
      : r.window.enabled
        ? t('statusTimed')
        : t('statusOpen');

  const regParts: string[] = [];
  if (r.window.paused) {
    regParts.push(pick('New sign-ups paused; existing passes still work.', 'Pendaftaran dijeda; tiket lama tetap aktif.'));
  } else if (r.accessGate.enabled) {
    regParts.push(
      props.allowlistTotal > 0
        ? pick('Invited list only ({n} guests).', 'Khusus undangan ({n} tamu).', { n: props.allowlistTotal })
        : pick('Invited list only.', 'Khusus tamu undangan.')
    );
  } else if (r.window.enabled) {
    regParts.push(pick('Open on a fixed schedule.', 'Buka sesuai jadwal yang diatur.'));
  } else {
    regParts.push(pick('Open for anyone to register.', 'Terbuka untuk siapa saja.'));
  }

  if (!r.window.paused) {
    if (r.duplicateGuard.enabled) {
      regParts.push(
        r.duplicateGuard.onDuplicate === 'block'
          ? pick('Duplicate sign-ups blocked.', 'Pendaftaran ganda diblokir.')
          : pick('Returning guests see their pass.', 'Tamu lama langsung lihat tiket.')
      );
    } else {
      regParts.push(pick('Multiple sign-ups allowed.', 'Boleh daftar lebih dari sekali.'));
    }
  }

  /* 2. Quota & Approval */
  const approvalStatus = r.approval.enabled
    ? t('statusCurated')
    : r.capacity.enabled
      ? (r.capacity.limitMode === 'per_option'
          ? pick('Per Option', 'Per Pilihan')
          : pick('Max {n}', 'Maks {n}', { n: r.capacity.maxRegistrations }))
      : t('statusInstantQr');

  const approvalParts: string[] = [];
  if (r.capacity.enabled) {
    if (r.capacity.limitMode === 'per_option') {
      approvalParts.push(pick('Quota synced per form option.', 'Kuota per pilihan formulir.'));
    } else {
      approvalParts.push(
        r.capacity.whenFull === 'waitlist'
          ? pick('{n} spots, then waitlist.', 'Kuota {n}, lalu daftar tunggu.', { n: r.capacity.maxRegistrations })
          : pick('{n} spots, closes when full.', 'Kuota {n}, tutup saat penuh.', { n: r.capacity.maxRegistrations })
      );
    }
  } else {
    approvalParts.push(pick('Unlimited spots.', 'Kuota tidak terbatas.'));
  }
  approvalParts.push(
    r.approval.enabled
      ? pick('Requires your approval before QR is sent.', 'Perlu persetujuan sebelum QR dikirim.')
      : pick('QR pass sent right away.', 'Tiket QR langsung terkirim.')
  );

  /* 3. Door & Queue */
  const doorStatus = r.door.scanMode === 'single'
    ? t('scanSingle')
    : r.door.scanMode === 'daily'
      ? t('scanDaily')
      : t('scanReentry');

  const doorParts: string[] = [];
  if (r.door.scanMode === 'single') {
    doorParts.push(pick('1 scan per pass.', '1x scan per tiket.'));
  } else if (r.door.scanMode === 'daily') {
    doorParts.push(pick('1 scan per day.', '1x scan per hari.'));
  } else {
    doorParts.push(pick('Guests can scan out & re-enter.', 'Boleh keluar-masuk.'));
  }
  if (r.door.venueCapEnabled) {
    doorParts.push(pick('Max {n} inside.', 'Maks {n} di dalam.', { n: r.door.maxInside }));
  }
  if (r.queue.enabled) {
    doorParts.push(
      r.queue.autoAdvanceOnScan
        ? pick('Queue numbers (Auto).', 'Nomor antrean (Otomatis).')
        : pick('Queue numbers (Manual).', 'Nomor antrean (Manual).')
    );
  }

  /* 4. Notifications */
  const waReady = props.waEnabled && props.waConnected;
  const waNeedsLink = props.waEnabled && !props.waConnected;
  const notifStatus = props.emailEnabled && props.waEnabled
    ? pick('Email & WA', 'Email & WA')
    : props.emailEnabled
      ? pick('Email', 'Email')
      : props.waEnabled
        ? pick('WhatsApp', 'WhatsApp')
        : pick('Paused', 'Nonaktif');

  const notifParts: string[] = [];
  if (!props.emailEnabled && !props.waEnabled) {
    notifParts.push(pick('No automatic messages will send.', 'Tidak ada pesan otomatis yang dikirim.'));
  } else if (waNeedsLink) {
    notifParts.push(pick('Link WhatsApp QR to start WA delivery.', 'Hubungkan QR WhatsApp untuk mulai kirim WA.'));
  } else {
    notifParts.push(
      waReady && props.emailEnabled
        ? pick('Passes & updates via Email and WhatsApp.', 'Tiket & info lewat Email dan WhatsApp.')
        : waReady
          ? pick('Passes & updates via WhatsApp.', 'Tiket & info lewat WhatsApp.')
          : pick('Passes & updates via Email.', 'Tiket & info lewat Email.')
    );
  }
  if (r.notifications.reminder.enabled) {
    notifParts.push(pick('Reminder {h}h before.', 'Pengingat {h} jam sebelum.', { h: r.notifications.reminder.hoursBefore }));
  }

  return [
    {
      group: 'registration',
      title: pick('Registration', 'Pendaftaran'),
      status: regStatus,
      sentence: regParts.join(' '),
      dotClass: r.window.paused ? 'bg-amber-500' : (r.accessGate.enabled || r.window.enabled ? 'bg-[#0D72CB]' : 'bg-emerald-500'),
      statusClass: r.window.paused ? 'text-amber-600 dark:text-amber-400' : (r.accessGate.enabled || r.window.enabled ? 'text-[#0D72CB]' : mutedClass.value)
    },
    {
      group: 'approval',
      title: pick('Quota & Approval', 'Kuota & Persetujuan'),
      status: approvalStatus,
      sentence: approvalParts.join(' '),
      dotClass: r.approval.enabled || r.capacity.enabled ? 'bg-[#0D72CB]' : 'bg-neutral-400/55',
      statusClass: r.approval.enabled || r.capacity.enabled ? 'text-[#0D72CB]' : mutedClass.value
    },
    {
      group: 'door',
      title: pick('Door & Queue', 'Pintu & Antrean'),
      status: doorStatus,
      sentence: doorParts.join(' '),
      dotClass: r.door.venueCapEnabled || r.queue.enabled ? 'bg-[#0D72CB]' : 'bg-neutral-400/55',
      statusClass: r.door.venueCapEnabled || r.queue.enabled ? 'text-[#0D72CB]' : mutedClass.value
    },
    {
      group: 'notifications',
      title: pick('Notifications', 'Notifikasi'),
      status: notifStatus,
      sentence: notifParts.join(' '),
      dotClass: (!props.emailEnabled && !props.waEnabled) || waNeedsLink ? 'bg-amber-500' : 'bg-[#0D72CB]',
      statusClass: (!props.emailEnabled && !props.waEnabled) || waNeedsLink ? 'text-amber-600 dark:text-amber-400' : mutedClass.value
    }
  ];
});

const venueReadinessText = computed(() => {
  const needsExit = props.rules.door.venueCapEnabled || props.rules.door.scanMode === 'reentry';
  const gate = needsExit
    ? pick('Entrance + Exit Gate', 'Pintu Masuk + Keluar')
    : pick('Entrance Gate only', 'Pintu Masuk saja');
  return props.rules.queue.enabled
    ? `${gate} · ${pick('Queue tab', 'Tab Antrean')}`
    : gate;
});
</script>

