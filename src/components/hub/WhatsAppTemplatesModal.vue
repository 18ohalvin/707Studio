<template>
  <Teleport to="body">
    <Transition name="wa-modal-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-black/45"
        @click.self="emit('close')"
      >
        <div
          class="w-full max-w-[980px] max-h-[92vh] rounded-[22px] border-[0.5px] overflow-hidden flex flex-col shadow-[0_24px_70px_rgba(0,0,0,0.28)] animate-apple-pop font-sans"
          :class="isDark
            ? 'bg-[#181818] border-white/[0.12] text-[#F5F5F5]'
            : 'bg-[#F2F2F2] border-black/[0.08] text-[#111111]'"
        >
          <!-- Top Bar (Unified #F2F2F2 / #181818 matching Rules & Hub Header) -->
          <div
            class="px-5 py-3.5 border-b-[0.5px] flex items-center justify-between gap-3 shrink-0"
            :class="isDark ? 'border-white/[0.08] bg-[#181818]' : 'border-black/[0.07] bg-[#F2F2F2]'"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="size-8 rounded-[10px] bg-[#0D72CB] text-white shadow-[0_3px_10px_rgba(13,114,203,0.26)] flex items-center justify-center shrink-0">
                <MessageCircle class="w-4 h-4 stroke-[2]" />
              </span>
              <div class="min-w-0">
                <h3 class="text-[14px] font-semibold tracking-[-0.01em] leading-tight truncate">
                  {{ pick('WhatsApp Messages', 'Pesan WhatsApp') }}
                </h3>
                <p class="text-[11px] mt-0.5 truncate" :class="mutedTextClass">
                  {{ pick('Customize automated WhatsApp copy with a live iPhone 17 preview.', 'Atur teks WhatsApp otomatis dengan pratinjau langsung di iPhone 17.') }}
                </p>
              </div>
            </div>

            <button
              type="button"
              @click="emit('close')"
              class="size-7 rounded-full flex items-center justify-center cursor-pointer transition-colors"
              :class="isDark ? 'text-white/60 hover:text-white hover:bg-white/[0.08]' : 'text-[#6e6e73] hover:text-[#111111] hover:bg-black/[0.06]'"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Unified Rules-Style 3-Column Canvas: Frameless Left Menu Rail · Floating Detail Card · Floating iPhone 17 Pro -->
          <div class="flex-1 min-h-0 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-[224px_minmax(0,1fr)_272px] gap-6 items-start">
            <!-- COLUMN 1: Frameless macOS Rules Left Rail -->
            <aside class="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible pb-1 md:pb-0 select-none">
              <button
                v-for="tab in TEMPLATE_TABS"
                :key="tab.key"
                type="button"
                @click="activeKey = tab.key"
                class="group shrink-0 md:w-full px-3 py-2.5 rounded-[14px] text-left flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer apple-press"
                :class="activeKey === tab.key
                  ? (isDark ? 'bg-white/[0.10] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]' : 'bg-black/[0.06] text-[#111111]')
                  : (isDark ? 'text-white/60 hover:text-white hover:bg-white/[0.045]' : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.035]')"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <span
                    class="size-7 rounded-[9px] flex items-center justify-center shrink-0 transition-all duration-200"
                    :class="activeKey === tab.key
                      ? 'bg-[#0D72CB] text-white shadow-[0_3px_10px_rgba(13,114,203,0.28)]'
                      : (isDark ? 'bg-white/[0.07] text-white/70 group-hover:bg-white/[0.11]' : 'bg-black/[0.05] text-[#525252] group-hover:bg-black/[0.08]')"
                  >
                    <component :is="tab.icon" class="w-3.5 h-3.5 stroke-[1.9]" />
                  </span>
                  <span class="text-[12.5px] font-medium tracking-[-0.01em] truncate leading-tight">
                    {{ tab.label }}
                  </span>
                </div>
                <span
                  v-if="tab.active"
                  class="px-1.5 py-[1.5px] rounded-full text-[9.5px] font-medium leading-none shrink-0"
                  :class="isDark ? 'bg-[#0D72CB]/22 text-[#7CC0F7]' : 'bg-[#0D72CB]/[0.11] text-[#0D72CB]'"
                >
                  {{ pick('Active', 'Aktif') }}
                </span>
              </button>
            </aside>

            <!-- COLUMN 2: Floating White Rules Detail Sheet (No redundant section title above) -->
            <div class="flex flex-col min-w-0">
              <!-- Grouped Apple Settings Card -->
              <div
                class="rounded-[16px] border-[0.5px] divide-y-[0.5px] overflow-hidden"
                :class="isDark
                  ? 'bg-[#212121] border-white/[0.08] divide-white/[0.07] text-[#F5F5F5]'
                  : 'bg-white/95 border-black/[0.07] divide-black/[0.06] text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'"
              >
                <!-- Section 1: Trigger Context -->
                <div class="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div class="min-w-0">
                    <div class="text-[12.5px] font-medium leading-snug">{{ pick('When this sends', 'Kapan pesan dikirim') }}</div>
                    <div class="text-[11.5px] mt-0.5 leading-snug" :class="mutedTextClass">
                      {{ currentTab.desc }}
                    </div>
                  </div>
                </div>

                <!-- Section 2: Message Textarea -->
                <div class="p-4 flex flex-col gap-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[12px] font-medium">{{ pick('Message Text', 'Isi Pesan') }}</span>
                    <div class="flex items-center gap-2">
                      <span class="text-[11px] tabular-nums" :class="mutedTextClass">
                        {{ currentText.length }} {{ pick('chars', 'karakter') }}
                      </span>
                      <span class="opacity-30 text-[11px]">·</span>
                      <button
                        type="button"
                        @click="resetCurrentTemplate"
                        class="text-[11px] font-medium cursor-pointer transition-colors"
                        :class="isDark ? 'text-[#7CC0F7] hover:text-white' : 'text-[#0D72CB] hover:underline'"
                      >
                        {{ pick('Reset default', 'Reset standar') }}
                      </button>
                    </div>
                  </div>

                  <textarea
                    ref="textareaRef"
                    :value="currentText"
                    @input="onTextInput(($event.target as HTMLTextAreaElement).value)"
                    rows="7"
                    :placeholder="pick('Write your WhatsApp message…', 'Tulis pesan WhatsApp kamu…')"
                    class="w-full p-3 rounded-[12px] border-[0.5px] text-[13px] leading-relaxed font-sans outline-none transition-colors resize-none"
                    :class="isDark
                      ? 'bg-white/[0.05] border-white/[0.09] text-[#F5F5F5] placeholder:text-white/30 focus:border-[#0D72CB]/70'
                      : 'bg-[#F8F8FA] border-black/[0.08] text-[#111111] placeholder:text-black/35 focus:bg-white focus:border-[#0D72CB]'"
                  />
                </div>

                <!-- Section 3: Dynamic Variables -->
                <div class="px-4 py-3.5 flex flex-col gap-2">
                  <span class="text-[11.5px] font-medium" :class="mutedTextClass">
                    {{ pick('Insert guest detail', 'Sisipkan data tamu') }}
                  </span>
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="v in VARIABLES"
                      :key="v.tag"
                      type="button"
                      @click="insertVariable(v.tag)"
                      class="h-[26px] px-2.5 rounded-[8px] text-[11px] font-medium cursor-pointer transition-colors apple-press border-[0.5px]"
                      :class="isDark
                        ? 'bg-white/[0.06] border-white/[0.08] text-white/85 hover:bg-white/[0.12]'
                        : 'bg-[#F4F4F6] border-black/[0.06] text-[#27272a] hover:bg-[#E7E7EC]'"
                    >
                      + {{ v.label }}
                    </button>
                  </div>
                </div>

                <!-- Subtle Formatting Footnote -->
                <div class="px-4 py-2.5 flex items-center gap-2 text-[11px]" :class="mutedTextClass">
                  <Check class="w-3 h-3 shrink-0 text-[#0D72CB]" />
                  <span>{{ pick('Supports WhatsApp *bold* and _italic_ formatting.', 'Mendukung format WhatsApp *tebal* dan _miring_.') }}</span>
                </div>
              </div>
            </div>

            <!-- COLUMN 3: Frameless Right iPhone 17 Pro Live Preview (Aligned flush with Detail header) -->
            <div class="flex flex-col items-center gap-2 select-none">
              <!-- External Preview Header -->
              <div class="w-[244px] px-0.5 flex items-center justify-between gap-2">
                <span
                  class="text-[13px] font-medium tracking-[-0.01em]"
                  :class="isDark ? 'text-white/85' : 'text-[#111111]'"
                >
                  {{ pick('Preview', 'Pratinjau') }}
                </span>
                <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
                  <button
                    type="button"
                    @click="waChatDark = false"
                    class="studio-segmented-tab h-[22px] px-2 text-[10.5px] cursor-pointer"
                    :class="[isDark ? 'is-dark' : '', !waChatDark ? 'is-active' : '']"
                  >
                    {{ pick('Light', 'Terang') }}
                  </button>
                  <button
                    type="button"
                    @click="waChatDark = true"
                    class="studio-segmented-tab h-[22px] px-2 text-[10.5px] cursor-pointer"
                    :class="[isDark ? 'is-dark' : '', waChatDark ? 'is-active' : '']"
                  >
                    {{ pick('Dark', 'Gelap') }}
                  </button>
                </div>
              </div>

              <!-- Authentic iPhone 17 Lavender Hardware Frame (Exact 393×852 Proportions at 0.60x) -->
              <IPhone17LavenderFrame
                :scale="0.60"
                :dark="isDark"
                :screen-bg="waChatDark ? '#0B141A' : '#EFEAE2'"
              >
                <!-- iOS 26 Status Bar + Authentic Dynamic Island -->
                <div
                  class="h-[46px] w-full px-7 flex items-center justify-between shrink-0 relative z-30"
                  :class="waChatDark ? 'bg-[#1F2C34] text-white' : 'bg-[#F6F6F6] text-[#111111]'"
                >
                  <span class="font-sans font-semibold text-[14px] tracking-tight tabular-nums">9:41</span>

                  <div class="absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[28px] bg-black rounded-full flex items-center justify-between px-3 shadow-md">
                    <div class="size-2.5 rounded-full bg-[#0a0a14] border border-[#1e1e2d] relative flex items-center justify-center">
                      <div class="size-1 rounded-full bg-[#1e293b]/60" />
                    </div>
                    <div class="size-2 rounded-full bg-[#080811]" />
                  </div>

                  <div class="flex items-center gap-1.5">
                    <div class="flex items-end gap-[1.5px] h-3">
                      <div class="w-[2.5px] h-1 rounded-[0.5px]" :class="waChatDark ? 'bg-white' : 'bg-[#111111]'" />
                      <div class="w-[2.5px] h-1.5 rounded-[0.5px]" :class="waChatDark ? 'bg-white' : 'bg-[#111111]'" />
                      <div class="w-[2.5px] h-2 rounded-[0.5px]" :class="waChatDark ? 'bg-white' : 'bg-[#111111]'" />
                      <div class="w-[2.5px] h-2.5 rounded-[0.5px]" :class="waChatDark ? 'bg-white' : 'bg-[#111111]'" />
                    </div>
                    <Wifi class="w-3.5 h-3.5" />
                    <div
                      class="w-[21px] h-[11px] rounded-[3px] border p-[1.5px] flex items-center relative ml-0.5"
                      :class="waChatDark ? 'border-white/80' : 'border-[#111111]/80'"
                    >
                      <div class="h-full w-full rounded-[1.5px]" :class="waChatDark ? 'bg-white' : 'bg-[#111111]'" />
                      <div
                        class="absolute -right-[3px] top-1/2 -translate-y-1/2 w-[2px] h-[4px] rounded-r-[1px]"
                        :class="waChatDark ? 'bg-white/80' : 'bg-[#111111]/80'"
                      />
                    </div>
                  </div>
                </div>

                <!-- Authentic iOS WhatsApp Navigation Header -->
                <div
                  class="px-3.5 py-2.5 border-b-[0.5px] flex items-center justify-between gap-2 shrink-0 z-20"
                  :class="waChatDark
                    ? 'bg-[#1F2C34] border-white/[0.08] text-white'
                    : 'bg-[#F6F6F6] border-black/[0.08] text-[#111111]'"
                >
                  <div class="flex items-center gap-2 min-w-0">
                    <ChevronLeft class="w-6 h-6 text-[#007AFF] -ml-1 shrink-0" />
                    <div class="size-9 rounded-full bg-[#111111] text-white text-[13px] font-bold flex items-center justify-center shrink-0 border border-black/10">
                      {{ senderInitials }}
                    </div>
                    <div class="min-w-0 leading-tight">
                      <div class="flex items-center gap-1">
                        <span class="text-[15px] font-semibold truncate">{{ senderName }}</span>
                        <BadgeCheck class="w-4 h-4 text-[#25D366] shrink-0" />
                      </div>
                      <div class="text-[11.5px]" :class="waChatDark ? 'text-white/55' : 'text-[#667781]'">
                        {{ pick('Official Account', 'Akun Resmi') }}
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center gap-4 pr-1 text-[#007AFF] shrink-0">
                    <Video class="w-5 h-5" />
                    <Phone class="w-4.5 h-4.5" />
                  </div>
                </div>

                <!-- Authentic WhatsApp Chat Canvas -->
                <div
                  class="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 wa-wallpaper"
                  :class="waChatDark ? 'is-dark' : ''"
                >
                  <div class="flex justify-center">
                    <span
                      class="px-3 py-1 rounded-[8px] text-[12px] font-medium shadow-[0_1px_1.5px_rgba(0,0,0,0.06)]"
                      :class="waChatDark ? 'bg-[#182229] text-[#8696A0]' : 'bg-white/95 text-[#54656F]'"
                    >
                      {{ pick('Today', 'Hari Ini') }}
                    </span>
                  </div>

                  <div class="flex justify-center px-3">
                    <div
                      class="px-3 py-1.5 rounded-[8px] text-[11px] text-center leading-snug"
                      :class="waChatDark ? 'bg-[#182229]/95 text-[#FFD279]/85' : 'bg-[#FFF5C4]/95 text-[#54656F]'"
                    >
                      {{ pick('Automated guest notification from your event.', 'Notifikasi otomatis tamu dari acara kamu.') }}
                    </div>
                  </div>

                  <!-- Incoming WhatsApp Bubble with Authentic Speech Tail -->
                  <div class="relative max-w-[90%] self-start pl-2 mt-0.5">
                    <svg
                      viewBox="0 0 8 13"
                      width="10"
                      height="16"
                      class="absolute top-0 left-0"
                      :class="waChatDark ? 'text-[#202C33]' : 'text-white'"
                    >
                      <path fill="currentColor" d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
                    </svg>

                    <div
                      class="rounded-[13px] rounded-tl-[2px] p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.11)] flex flex-col gap-2"
                      :class="waChatDark ? 'bg-[#202C33] text-[#E9EDEF]' : 'bg-white text-[#111B21]'"
                    >
                      <!-- Rich Link Preview Card when {{link}} is present -->
                      <div
                        v-if="hasLinkInMessage"
                        class="rounded-[9px] overflow-hidden border-l-[3.5px] border-[#25D366] px-2.5 py-2 flex flex-col gap-0.5"
                        :class="waChatDark ? 'bg-[#182229]' : 'bg-[#F0F2F5]'"
                      >
                        <span class="text-[12.5px] font-semibold leading-tight truncate">
                          {{ displayCampaignName }} · E-Pass
                        </span>
                        <span class="text-[11px] leading-snug line-clamp-2" :class="waChatDark ? 'text-[#8696A0]' : 'text-[#667781]'">
                          {{ pick('View your live QR pass and entry status.', 'Lihat tiket QR dan status masuk kamu.') }}
                        </span>
                        <span class="text-[10.5px] font-mono opacity-65 truncate">
                          707.studio/p/A94F
                        </span>
                      </div>

                      <!-- Live Formatted WhatsApp Message -->
                      <div class="px-1 text-[14.5px] leading-[1.42] whitespace-pre-wrap break-words">
                        <template v-for="(seg, idx) in parsedSegments" :key="idx">
                          <strong v-if="seg.type === 'bold'" class="font-semibold">{{ seg.text }}</strong>
                          <em v-else-if="seg.type === 'italic'" class="italic">{{ seg.text }}</em>
                          <span
                            v-else-if="seg.type === 'link'"
                            class="underline break-all"
                            :class="waChatDark ? 'text-[#53BDEB]' : 'text-[#027EB5]'"
                          >{{ seg.text }}</span>
                          <span v-else>{{ seg.text }}</span>
                        </template>
                      </div>

                      <div class="flex justify-end items-center pr-1 -mt-1">
                        <span class="text-[11px] tabular-nums" :class="waChatDark ? 'text-[#8696A0]' : 'text-[#667781]'">
                          13:42
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Authentic iOS WhatsApp Bottom Compose Bar + Home Indicator -->
                <div
                  class="px-3.5 pt-2.5 pb-2 border-t-[0.5px] flex flex-col gap-3 shrink-0"
                  :class="waChatDark
                    ? 'bg-[#1F2C34] border-white/[0.06]'
                    : 'bg-[#F6F6F6] border-black/[0.07]'"
                >
                  <div class="flex items-center gap-2.5">
                    <Plus class="w-6 h-6 text-[#007AFF] shrink-0" />
                    <div
                      class="flex-1 h-[34px] rounded-full px-3.5 border-[0.5px] flex items-center text-[13.5px]"
                      :class="waChatDark
                        ? 'bg-[#2A3942] border-white/[0.06] text-white/35'
                        : 'bg-white border-black/[0.10] text-black/35'"
                    >
                      {{ pick('Message', 'Pesan') }}
                    </div>
                    <Camera class="w-5 h-5 text-[#007AFF] shrink-0" />
                    <Mic class="w-5 h-5 text-[#007AFF] shrink-0" />
                  </div>

                  <div class="flex justify-center pb-0.5">
                    <span
                      class="w-[134px] h-[5px] rounded-full"
                      :class="waChatDark ? 'bg-white/45' : 'bg-black/80'"
                    />
                  </div>
                </div>
              </IPhone17LavenderFrame>
            </div>
          </div>

          <!-- Modal Footer (Unified #F2F2F2 / #181818) -->
          <div
            class="px-5 py-3 border-t-[0.5px] flex flex-wrap items-center justify-between gap-2 shrink-0"
            :class="isDark ? 'border-white/[0.08] bg-[#181818]' : 'border-black/[0.07] bg-[#F2F2F2]'"
          >
            <span class="text-[11px]" :class="mutedTextClass">
              {{ pick('Sample guest: Alex Tan · Queue #12 · ID 707-A94', 'Contoh tamu: Alex Tan · Antrean #12 · ID 707-A94') }}
            </span>

            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="emit('open-test-modal')"
                class="editor-glass-btn h-[32px] px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
                :class="isDark ? 'is-dark' : ''"
              >
                <Send class="w-3 h-3 text-[#0D72CB]" />
                <span>{{ pick('Send Test', 'Kirim Tes') }}</span>
              </button>
              <button
                type="button"
                @click="emit('close')"
                class="h-[32px] px-4 rounded-full text-[12px] font-semibold bg-[#0D72CB] hover:bg-[#0B63B2] text-white cursor-pointer transition-colors apple-press"
              >
                {{ pick('Done', 'Selesai') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch, type Component } from 'vue';
import {
  BadgeCheck,
  BellRing,
  CalendarClock,
  Camera,
  Check,
  ChevronLeft,
  Clock,
  MessageCircle,
  Mic,
  Phone,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Ticket,
  Video,
  Wifi,
  X
} from 'lucide-vue-next';
import type { CampaignRulesConfig } from './hubUtils.ts';
import IPhone17LavenderFrame from '../common/IPhone17LavenderFrame.vue';
import { useI18n } from '../../i18n/index.ts';

type WaTemplateKey = 'welcome' | 'approved' | 'approaching' | 'ready' | 'pickupReady' | 'expired' | 'reminder';

const DEFAULT_WA_TEMPLATES: Record<WaTemplateKey, string> = {
  welcome: 'Hello {{name}}! You are registered for *{{campaign}}* (Access ID: *{{access_id}}*). View your official QR pass here: {{link}}',
  approved: 'Hello {{name}}! Great news — your spot for *{{campaign}}* is approved. Show Access ID *{{access_id}}* or open your QR pass here: {{link}}',
  approaching: 'Hello {{name}}! Your turn is almost up (#{{queue_number}}). Please head toward the entrance area now. Live status: {{link}}',
  ready: 'Hello {{name}}! It is your turn to enter *{{campaign}}* now. Please show Access ID *{{access_id}}* to the door staff. Your pass: {{link}}',
  pickupReady: 'Hello {{name}}! Your custom item (*{{access_id}}*) for *{{campaign}}* is finished and READY FOR PICKUP. Return to the counter and present your QR pass: {{link}}',
  expired: 'Hi {{name}}, queue number #{{queue_number}} was skipped. You can rejoin the line and get a new number anytime here: {{link}}',
  reminder: 'Hi {{name}}! Friendly reminder — *{{campaign}}* is coming up soon. Keep your Access ID *{{access_id}}* ready at the door: {{link}}'
};

const props = withDefaults(defineProps<{
  isOpen: boolean;
  waTemplates: Record<string, string>;
  rules?: CampaignRulesConfig;
  campaignName?: string;
  senderPhone?: string;
  initialKey?: WaTemplateKey;
  dark?: boolean;
}>(), {
  campaignName: '707 Event',
  senderPhone: '',
  initialKey: 'welcome',
  dark: false
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'open-test-modal'): void;
}>();

const { pick } = useI18n();
const isDark = computed(() => props.dark);
const mutedTextClass = computed(() => (isDark.value ? 'text-white/50' : 'text-[#6e6e73]'));

const activeKey = ref<WaTemplateKey>(props.initialKey || 'welcome');
const waChatDark = ref(false);
const textareaRef = ref<HTMLTextAreaElement | null>(null);

watch(() => props.isOpen, (open) => {
  if (open && props.initialKey) {
    activeKey.value = props.initialKey;
  }
});

const TEMPLATE_TABS = computed<Array<{ key: WaTemplateKey; label: string; desc: string; icon: Component; active: boolean }>>(() => [
  {
    key: 'welcome',
    label: pick('Pass & Welcome', 'Tiket & Daftar'),
    desc: pick('Sent right after a guest registers (when instant pass is active).', 'Terkirim otomatis saat tamu selesai mendaftar.'),
    icon: Ticket,
    active: !props.rules?.approval?.enabled
  },
  {
    key: 'approved',
    label: pick('Approved', 'Disetujui'),
    desc: pick('Sent when you approve a guest application.', 'Terkirim saat pendaftaran tamu kamu setujui.'),
    icon: ShieldCheck,
    active: Boolean(props.rules?.approval?.enabled)
  },
  {
    key: 'approaching',
    label: pick('Almost Ready', 'Hampir Giliran'),
    desc: pick('Heads-up alert sent when a guest’s queue number is getting close.', 'Peringatan saat nomor antrean tamu sudah hampir tiba.'),
    icon: Clock,
    active: Boolean(props.rules?.queue?.enabled)
  },
  {
    key: 'ready',
    label: pick('Turn Ready', 'Giliran Masuk'),
    desc: pick('Sent when a guest’s queue number is called to enter.', 'Terkirim saat nomor antrean tamu dipanggil masuk.'),
    icon: BellRing,
    active: Boolean(props.rules?.queue?.enabled)
  },
  {
    key: 'pickupReady',
    label: pick('Ready for Pickup', 'Siap Diambil'),
    desc: pick('Sent when a custom/engraved item is done and ready to be picked up.', 'Terkirim saat pesanan ukir selesai & siap diambil tamu.'),
    icon: BellRing,
    active: Boolean(props.rules?.door?.doorFlowMode === 'service_dropoff')
  },
  {
    key: 'expired',
    label: pick('Missed Turn', 'Terlewat'),
    desc: pick('Sent if a guest misses their called queue turn.', 'Terkirim jika giliran antrean tamu terlewat.'),
    icon: RotateCcw,
    active: Boolean(props.rules?.queue?.enabled)
  },
  {
    key: 'reminder',
    label: pick('Event Reminder', 'Pengingat Acara'),
    desc: pick('Sent before event start when Event Reminder is enabled.', 'Terkirim sebelum acara dimulai jika Pengingat Acara aktif.'),
    icon: CalendarClock,
    active: Boolean(props.rules?.notifications?.reminder?.enabled)
  }
]);

const currentTab = computed(() =>
  TEMPLATE_TABS.value.find(t => t.key === activeKey.value) || TEMPLATE_TABS.value[0]
);

const currentText = computed(() =>
  props.waTemplates[activeKey.value] ?? DEFAULT_WA_TEMPLATES[activeKey.value]
);

function onTextInput(val: string) {
  props.waTemplates[activeKey.value] = val;
}

function resetCurrentTemplate() {
  props.waTemplates[activeKey.value] = DEFAULT_WA_TEMPLATES[activeKey.value];
}

const VARIABLES = computed(() => [
  { tag: 'name', label: pick('Guest Name', 'Nama Tamu') },
  { tag: 'campaign', label: pick('Event Name', 'Nama Acara') },
  { tag: 'access_id', label: pick('Access ID', 'Kode Tiket') },
  { tag: 'queue_number', label: pick('Queue #', 'No. Antrean') },
  { tag: 'link', label: pick('Pass Link', 'Link Tiket') }
]);

function insertVariable(tag: string) {
  const token = `{{${tag}}}`;
  const el = textareaRef.value;
  const cur = currentText.value;
  if (el && typeof el.selectionStart === 'number') {
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = cur.slice(0, start) + token + cur.slice(end);
    props.waTemplates[activeKey.value] = next;
    void nextTick(() => {
      el.focus();
      const pos = start + token.length;
      el.setSelectionRange(pos, pos);
    });
  } else {
    props.waTemplates[activeKey.value] = `${cur} ${token}`.trim();
  }
}

/* ---------- Live WhatsApp Preview Interpolation & Formatting ---------- */
const displayCampaignName = computed(() => props.campaignName?.trim() || '707 Event');
const senderName = computed(() => props.senderPhone?.trim() || displayCampaignName.value || '707 Studio');
const senderInitials = computed(() => {
  const words = displayCampaignName.value.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return displayCampaignName.value.slice(0, 2).toUpperCase() || '70';
});

const interpolatedPreview = computed(() => {
  const raw = currentText.value || '';
  return raw
    .replace(/\{\{\s*name\s*\}\}/gi, 'Alex Tan')
    .replace(/\{\{\s*campaign\s*\}\}/gi, displayCampaignName.value)
    .replace(/\{\{\s*access_id\s*\}\}/gi, '707-A94')
    .replace(/\{\{\s*queue_number\s*\}\}/gi, '12')
    .replace(/\{\{\s*party_size\s*\}\}/gi, '1')
    .replace(/\{\{\s*link\s*\}\}/gi, 'https://707.studio/p/A94');
});

const hasLinkInMessage = computed(() =>
  /https?:\/\/\S+/i.test(interpolatedPreview.value)
);

interface TextSegment {
  type: 'text' | 'bold' | 'italic' | 'link';
  text: string;
}

const parsedSegments = computed<TextSegment[]>(() => {
  const src = interpolatedPreview.value;
  const segments: TextSegment[] = [];
  const regex = /(https?:\/\/[^\s]+)|(\*[^*\n]+\*)|(_[^_\n]+_)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(src)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', text: src.slice(lastIndex, match.index) });
    }
    if (match[1]) {
      segments.push({ type: 'link', text: match[1] });
    } else if (match[2]) {
      segments.push({ type: 'bold', text: match[2].slice(1, -1) });
    } else if (match[3]) {
      segments.push({ type: 'italic', text: match[3].slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < src.length) {
    segments.push({ type: 'text', text: src.slice(lastIndex) });
  }
  return segments;
});
</script>

<style scoped>
.wa-modal-fade-enter-active,
.wa-modal-fade-leave-active {
  transition: opacity 0.18s ease;
}
.wa-modal-fade-enter-from,
.wa-modal-fade-leave-to {
  opacity: 0;
}

/* Subtle authentic WhatsApp chat wallpaper texture */
.wa-wallpaper {
  background-image: radial-gradient(rgba(11, 20, 26, 0.055) 1.2px, transparent 1.2px);
  background-size: 20px 20px;
}
.wa-wallpaper.is-dark {
  background-image: radial-gradient(rgba(255, 255, 255, 0.045) 1.2px, transparent 1.2px);
  background-size: 20px 20px;
}
</style>
