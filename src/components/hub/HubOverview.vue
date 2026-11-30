<template>
  <div class="flex flex-col gap-6 w-full font-sans font-light tracking-normal">
    <!-- Empty state -->
    <div
      v-if="!rows.length"
      class="flex flex-col items-center justify-center text-center gap-3 py-16 px-6 rounded-[14px] border border-dashed border-black/15"
    >
      <div class="size-11 rounded-full bg-black/5 flex items-center justify-center"><Users class="w-5 h-5 text-neutral-500" /></div>
      <p class="text-[15px] font-medium">{{ pick('No guests yet', 'Belum ada tamu') }}</p>
      <p class="text-[12.5px] text-neutral-500 max-w-[420px]">
        {{ pick('Guests will show up here as soon as someone submits your live form. Publish a campaign and share the link to get started.', 'Data tamu akan langsung muncul di sini begitu ada yang isi form. Publish campaign dan bagikan link-nya untuk mulai menerima tamu.') }}
      </p>
    </div>

    <template v-else>
      <!-- Stat tiles -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-for="tile in tiles" :key="tile.key" class="rounded-[12px] border border-black/10 bg-white px-4 py-3.5 flex flex-col gap-1">
          <span class="text-[11px] uppercase tracking-normal text-neutral-500">{{ tile.label }}</span>
          <span class="text-[26px] leading-[32px] tabular-nums">{{ tile.value }}</span>
          <span class="text-[11.5px] text-neutral-500 tabular-nums">{{ tile.hint }}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4">
        <!-- Status breakdown -->
        <div class="rounded-[12px] border border-black/10 bg-white p-4 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <p class="text-[13px] font-medium">{{ pick('Guest status', 'Status tamu') }}</p>
            <button type="button" @click="emit('go', 'guests')" class="text-[11.5px] text-neutral-500 hover:text-black cursor-pointer flex items-center gap-1">
              {{ pick('View guest list', 'Lihat daftar tamu') }} <ArrowRight class="w-3 h-3" />
            </button>
          </div>
          <div class="flex flex-col gap-2.5">
            <div v-for="s in statusBreakdown" :key="s.value" class="flex items-center gap-3">
              <span class="w-[96px] shrink-0 text-[12px] text-neutral-700">{{ s.label }}</span>
              <div class="flex-1 h-[8px] rounded-full bg-black/[0.05] overflow-hidden">
                <div class="h-full rounded-full bg-black transition-all duration-500" :style="{ width: `${s.pct}%` }" />
              </div>
              <span class="w-[64px] shrink-0 text-right text-[12px] tabular-nums text-neutral-600">{{ s.count }} · {{ s.pct }}%</span>
            </div>
          </div>
        </div>

        <!-- Quick actions -->
        <div class="rounded-[12px] border border-black/10 bg-white p-4 flex flex-col gap-2">
          <p class="text-[13px] font-medium mb-1">{{ pick('Event day', 'Hari H') }}</p>
          <button
            v-for="a in actions"
            :key="a.tab"
            type="button"
            @click="handleActionClick(a.tab)"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] border border-black/10 hover:border-black/30 hover:bg-black/[0.02] cursor-pointer text-left transition-colors"
          >
            <div class="size-8 rounded-[8px] bg-black text-white flex items-center justify-center shrink-0">
              <component :is="a.icon" class="w-4 h-4" />
            </div>
            <div class="flex flex-col min-w-0 flex-1">
              <span class="text-[12.5px] font-medium">{{ a.label }}</span>
              <span class="text-[11px] text-neutral-500 truncate">{{ a.hint }}</span>
            </div>
            <ArrowRight class="w-3.5 h-3.5 text-neutral-400" />
          </button>
        </div>
      </div>

      <!-- Recent registrations -->
      <div class="rounded-[12px] border border-black/10 bg-white p-4 flex flex-col gap-2">
        <p class="text-[13px] font-medium mb-1">{{ pick('Latest sign-ups', 'Pendaftar terbaru') }}</p>
        <div v-for="s in recent" :key="s.id" class="flex items-center gap-3 py-1.5 border-b border-black/5 last:border-b-0">
          <div class="size-8 rounded-full bg-neutral-100 border border-black/5 flex items-center justify-center text-[11px] font-medium shrink-0">
            {{ initials(guestName(s)) }}
          </div>
          <div class="flex flex-col min-w-0 flex-1">
            <span class="text-[12.5px] font-medium truncate">{{ guestName(s) }}</span>
            <span class="text-[11px] text-neutral-500 truncate">{{ campaignTitle(s.page_id) }}</span>
          </div>
          <span class="text-[10.5px] px-1.5 py-0.5 rounded-full border" :class="statusBadgeClass(s.status)">{{ localizedStatusLabel(s.status) }}</span>
          <span class="hidden sm:inline text-[11px] text-neutral-500 tabular-nums w-[110px] text-right">{{ formatEntryTime(s.created_at) }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Users, ArrowRight, ScanLine, Gift, Table2 } from 'lucide-vue-next';
import { useI18n } from '../../i18n/index.ts';
import {
  type Submission, STATUS_OPTIONS, normalizeStatus, statusBadgeClass,
  guestName, initials
} from './hubUtils.ts';

type TabId = 'overview' | 'guests' | 'scanner' | 'raffle' | 'queue';

const { pick, isId } = useI18n();

const props = defineProps<{
  rows: Submission[];
  campaignTitle: (pageId: string) => string;
  scannerHref?: string;
}>();

const emit = defineEmits<{
  (e: 'go', tab: TabId): void;
  (e: 'openScanner'): void;
}>();

function handleActionClick(tab: TabId) {
  if (tab === 'scanner') {
    emit('openScanner');
  } else {
    emit('go', tab);
  }
}

function localizedStatusLabel(status?: string): string {
  switch (normalizeStatus(status)) {
    case 'pending': return pick('Pending', 'Menunggu');
    case 'confirmed': return pick('Confirmed', 'Terkonfirmasi');
    case 'waitlisted': return pick('Waitlisted', 'Waitlist');
    case 'winner': return pick('Winner', 'Pemenang');
    case 'declined': return pick('Declined', 'Ditolak');
    default: return pick('Registered', 'Terdaftar');
  }
}

function formatEntryTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString(isId.value ? 'id-ID' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

const checkedIn = computed(() => props.rows.filter(r => r.checked_in_at).length);
const last24h = computed(() => {
  const since = Date.now() - 24 * 60 * 60 * 1000;
  return props.rows.filter(r => new Date(r.created_at).getTime() >= since).length;
});
const countByStatus = (status: string) => props.rows.filter(r => normalizeStatus(r.status) === status).length;

const tiles = computed(() => {
  const total = props.rows.length;
  return [
    {
      key: 'guests',
      label: pick('Guests', 'Total Tamu'),
      value: total,
      hint: pick('+{count} in the last 24h', '+{count} dalam 24 jam terakhir', { count: last24h.value })
    },
    {
      key: 'checked_in',
      label: pick('Checked in', 'Sudah Masuk'),
      value: checkedIn.value,
      hint: pick('{pct}% of guests', '{pct}% dari total tamu', { pct: pct(checkedIn.value, total) })
    },
    {
      key: 'confirmed',
      label: pick('Confirmed', 'Terkonfirmasi'),
      value: countByStatus('confirmed'),
      hint: pick('{count} waitlisted', '{count} masuk waitlist', { count: countByStatus('waitlisted') })
    },
    {
      key: 'winners',
      label: pick('Winners', 'Pemenang'),
      value: countByStatus('winner'),
      hint: pick('from raffle draws', 'dari undian raffle')
    }
  ];
});

const statusBreakdown = computed(() =>
  STATUS_OPTIONS.map(o => {
    const count = countByStatus(o.value);
    return {
      value: o.value,
      label: localizedStatusLabel(o.value),
      count,
      pct: pct(count, props.rows.length)
    };
  })
);

const recent = computed(() =>
  [...props.rows].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 6)
);

const actions = computed(() => [
  {
    tab: 'scanner' as TabId,
    label: pick('Door Scanner', 'Scanner Pintu'),
    hint: pick('Scan QR or look up guest Access ID', 'Scan QR atau cari Access ID tamu'),
    icon: ScanLine
  },
  {
    tab: 'raffle' as TabId,
    label: pick('Raffle Draw', 'Undian Raffle'),
    hint: pick('Pick winners fairly from eligible guests', 'Pilih pemenang secara adil dari tamu yang memenuhi syarat'),
    icon: Gift
  },
  {
    tab: 'guests' as TabId,
    label: pick('Guest List', 'Daftar Tamu'),
    hint: pick('Search guests, update status, or export CSV', 'Cari tamu, ubah status, atau ekspor CSV'),
    icon: Table2
  }
]);
</script>
