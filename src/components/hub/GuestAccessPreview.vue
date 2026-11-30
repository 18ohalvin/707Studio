<template>
  <div class="w-full flex flex-col items-center select-none">
    <!-- Exact 393 × 852 Canvas Artboard (104px × 225px, combined Verify Screen + Live Decline Bottom Modal) -->
    <button
      type="button"
      :disabled="!active"
      @click="active && replay()"
      class="group relative w-[104px] h-[225px] rounded-[1px] border-[0.5px] overflow-hidden flex flex-col justify-between text-left bg-[#f5f5f5] transition-all duration-200"
      :class="[
        dark
          ? 'border-white/[0.16] shadow-[0_10px_28px_rgba(0,0,0,0.5)]'
          : 'border-black/15 shadow-[0_8px_22px_rgba(0,0,0,0.1)]',
        active ? 'cursor-pointer hover:scale-[1.015]' : 'cursor-default opacity-65'
      ]"
      :title="active ? pick('Click to replay preview', 'Klik untuk ulang pratinjau') : pick('Turn on to preview invite-only gate', 'Aktifkan untuk melihat pratinjau')"
    >
      <!-- 707 Brand Header Bar -->
      <div class="h-[16px] px-2 border-b-[0.5px] border-black/[0.08] bg-white flex items-center justify-center shrink-0">
        <span class="w-4.5 h-[2px] bg-black/80" />
      </div>

      <!-- Upper Canvas: 707 WhatsApp VIP Verification Screen -->
      <div class="flex-1 flex flex-col justify-start gap-[7px] px-[8px] pt-[12px]">
        <div class="flex flex-col gap-[2px]">
          <span class="font-mono text-[4.8px] uppercase tracking-wider text-[#0D72CB] font-medium">
            {{ pick('INVITE ONLY', 'KHUSUS UNDANGAN') }}
          </span>
          <span class="font-707 text-[7.5px] font-medium leading-[9.5px] text-black">
            {{ pick('Check WhatsApp', 'Cek WhatsApp') }}
          </span>
        </div>

        <!-- Underline WhatsApp input -->
        <div class="border-b-[0.5px] border-black/45 pb-[2.5px] flex items-center justify-between gap-1">
          <span class="font-mono text-[5.8px] text-black/60 truncate">+62 812 3456…</span>
          <span
            class="px-1 py-[0.5px] rounded-full text-[4.6px] font-medium shrink-0"
            :class="allowlistTotal > 0 ? 'bg-[#0D72CB]/[0.12] text-[#0D72CB]' : 'bg-amber-100 text-amber-800'"
          >
            {{ allowlistTotal > 0 ? pick('{n} invited', '{n} tamu', { n: allowlistTotal }) : pick('No list', 'Belum ada') }}
          </span>
        </div>

        <!-- Sharp black Verify CTA -->
        <div class="h-[13px] w-full bg-[#111111]/85 flex items-center justify-center">
          <span class="font-707 text-[5px] font-medium tracking-wider text-white uppercase">{{ pick('CHECK ACCESS', 'CEK AKSES') }}</span>
        </div>
      </div>

      <!-- Frosted Dim Backdrop -->
      <div
        class="absolute inset-0 bg-black/30 backdrop-blur-[0.8px] pointer-events-none transition-opacity duration-300"
        :class="[
          active ? 'opacity-100 access-backdrop' : 'opacity-20',
          replaying ? 'is-replaying' : ''
        ]"
      />

      <!-- Live 707 Sticky Bottom Decline Modal -->
      <div
        class="absolute inset-x-0 bottom-0 z-10 rounded-t-[9px] bg-white/95 backdrop-blur-xl border-t border-white/80 text-[#111111] px-[8px] pt-[8px] pb-[8px] shadow-[0_-6px_18px_rgba(0,0,0,0.18)] flex flex-col gap-[4px] transition-all duration-300"
        :class="[
          active ? 'access-sheet' : 'translate-y-[8px] opacity-80',
          replaying ? 'is-replaying' : ''
        ]"
      >
        <div class="font-707 text-[7.6px] font-medium leading-[9.5px] tracking-tight text-black line-clamp-2 break-words">
          {{ displayDeclineTitle }}
        </div>
        <p class="font-707 text-[6px] leading-[7.8px] text-neutral-600 line-clamp-3 break-words">
          {{ displayDeclineMessage }}
        </p>
        <div class="mt-[2px] h-[13px] w-full bg-[#111111] flex items-center justify-center">
          <span class="font-707 text-[5px] font-medium tracking-wider text-white uppercase">{{ pick('TRY AGAIN', 'COBA LAGI') }}</span>
        </div>
      </div>

      <!-- Subtle replay icon on hover when active -->
      <span
        v-if="active"
        class="absolute top-1.5 right-1.5 z-20 size-4 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150"
      >
        <RotateCcw class="w-2.5 h-2.5" />
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RotateCcw } from 'lucide-vue-next';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const props = withDefaults(defineProps<{
  active?: boolean;
  allowlistTotal?: number;
  declineTitle?: string;
  declineMessage?: string;
  dark?: boolean;
}>(), {
  active: false,
  allowlistTotal: 0,
  declineTitle: '',
  declineMessage: '',
  dark: false
});

const displayDeclineTitle = computed(() =>
  props.declineTitle?.trim() || 'Not on Invited List'
);

const displayDeclineMessage = computed(() =>
  props.declineMessage?.trim() || 'Sorry, your details were not found on our invited guest list.'
);

const replaying = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

function replay() {
  replaying.value = false;
  if (timer) clearTimeout(timer);
  requestAnimationFrame(() => {
    replaying.value = true;
    timer = setTimeout(() => {
      replaying.value = false;
    }, 520);
  });
}

watch(() => props.active, (next, prev) => {
  if (next && !prev) replay();
});
</script>

<style scoped>
.access-sheet {
  transform: translateY(0%);
  opacity: 1;
}
.access-sheet.is-replaying {
  animation: accessSheetReplay 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.access-backdrop.is-replaying {
  animation: accessFade 0.38s ease-out both;
}

@keyframes accessSheetReplay {
  0% { transform: translateY(100%); opacity: 0.25; }
  100% { transform: translateY(0%); opacity: 1; }
}
@keyframes accessFade {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .access-sheet.is-replaying, .access-backdrop.is-replaying {
    animation: none !important;
  }
}
</style>
