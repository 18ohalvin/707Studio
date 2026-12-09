<template>
  <Teleport to="body">
    <Transition name="rules-modal-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/45 backdrop-blur-[6px]"
        @click.self="emit('close')"
      >
        <section
          class="relative w-full max-w-[1120px] h-[min(740px,calc(100vh-36px))] rounded-[24px] border-[0.5px] overflow-hidden flex flex-col shadow-[0_28px_80px_rgba(0,0,0,0.32)] animate-apple-pop font-sans"
          :class="isDark
            ? 'bg-[#181818] border-white/[0.12] text-[#F5F5F5]'
            : 'bg-[#F2F2F2] border-black/[0.08] text-[#111111]'"
          role="dialog"
          aria-modal="true"
          aria-labelledby="campaign-rules-modal-title"
        >
          <!-- Unified 3-Tab Campaign Settings Top Bar (Matches ProjectInfoSettingsModal 1:1) -->
          <header
            class="px-5 sm:px-6 py-3.5 border-b-[0.5px] flex flex-wrap items-center justify-between gap-3 shrink-0 select-none"
            :class="isDark ? 'border-white/[0.09] bg-[#181818]' : 'border-black/[0.08] bg-[#F2F2F2]'"
          >
            <div class="flex flex-col gap-[2px] min-w-0">
              <h2
                id="campaign-rules-modal-title"
                class="text-[17px] font-medium leading-[22px] tracking-[-0.015em] truncate"
                :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
              >
                {{ pick('Campaign Settings', 'Pengaturan Campaign') }}
                <span v-if="campaignTitle" class="font-normal opacity-50 ml-1">· {{ campaignTitle }}</span>
              </h2>
              <p
                class="text-[11.5px] leading-snug truncate"
                :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'"
              >
                {{ activeSection === 'notifications'
                  ? pick('Manage Email & WhatsApp channels, message copy, and event reminders.', 'Atur saluran Email & WhatsApp, teks pesan, dan pengingat acara.')
                  : pick('Configure QR pass entry rules, room capacity limit, and queue numbers.', 'Atur mode scan tiket QR, batas kapasitas ruangan, dan nomor antrean.') }}
              </p>
            </div>

            <div class="flex items-center gap-3 shrink-0">
              <!-- Unified 3-Tab Settings Switcher: Campaign Info | Door & Queue | Delivery -->
              <div
                class="studio-segmented-track w-fit"
                :class="isDark ? 'is-dark' : ''"
              >
                <button
                  v-if="canSwitchToInfo"
                  type="button"
                  @click="emit('switch-to-info')"
                  class="studio-segmented-tab h-[28px] px-3.5 text-[12px] cursor-pointer"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Campaign Info', 'Info Campaign') }}
                </button>
                <button
                  type="button"
                  @click="activeSection = 'door'"
                  class="studio-segmented-tab h-[28px] px-3.5 text-[12px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', activeSection === 'door' ? 'is-active' : '']"
                >
                  {{ pick('Door & Queue', 'Pintu & Antrean') }}
                </button>
                <button
                  type="button"
                  @click="activeSection = 'notifications'"
                  class="studio-segmented-tab h-[28px] px-3.5 text-[12px] cursor-pointer"
                  :class="[isDark ? 'is-dark' : '', activeSection === 'notifications' ? 'is-active' : '']"
                >
                  {{ pick('Delivery', 'Pengiriman') }}
                </button>
              </div>

              <button
                type="button"
                @click="emit('close')"
                class="size-[30px] rounded-full flex items-center justify-center cursor-pointer transition-colors apple-press"
                :class="isDark ? 'bg-white/[0.08] text-white/75 hover:text-white hover:bg-white/[0.14]' : 'bg-black/[0.06] text-[#525252] hover:text-[#111111] hover:bg-black/[0.10]'"
                :title="pick('Close (Esc)', 'Tutup (Esc)')"
                :aria-label="pick('Close', 'Tutup')"
              >
                <X class="w-[14px] h-[14px] stroke-[2]" />
              </button>
            </div>
          </header>

          <!-- Unified Scrollable Body + Sticky Footer (Pixel-identical to Campaign Info tab) -->
          <div class="flex-1 min-h-0 flex flex-col overflow-hidden">
            <QueueSettingsPanel
              v-if="pageId"
              :page-id="pageId"
              :rows="rows"
              :has-live-queue="hasLiveQueue"
              :campaign-goal="campaignGoal"
              :pages="pages"
              :dark="isDark"
              :initial-group="activeSection"
              :embedded-in-modal="true"
              @close="emit('close')"
              @toast="emit('toast', $event)"
              @rules-updated="emit('rules-updated', $event)"
              @open-invited-list="emit('open-invited-list')"
            />
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue';
import { X } from 'lucide-vue-next';
import type { ActivationPage, CampaignGoal } from '../../types/editor.ts';
import type { CampaignRulesConfig, Submission } from './hubUtils.ts';
import QueueSettingsPanel from './QueueSettingsPanel.vue';
import { useI18n } from '../../i18n/index.ts';

export type RulesSectionId = 'door' | 'notifications';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  pageId: string;
  campaignTitle?: string;
  rows?: Submission[];
  hasLiveQueue?: boolean;
  campaignGoal?: CampaignGoal;
  pages?: ActivationPage[];
  initialSection?: RulesSectionId;
  canSwitchToInfo?: boolean;
  dark?: boolean;
}>(), {
  campaignTitle: '',
  rows: () => [],
  hasLiveQueue: false,
  campaignGoal: 'ticketing',
  pages: () => [],
  initialSection: 'door',
  canSwitchToInfo: true,
  dark: false
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'switch-to-info'): void;
  (e: 'toast', msg: string): void;
  (e: 'rules-updated', rules: CampaignRulesConfig): void;
  (e: 'open-invited-list'): void;
}>();

const { pick } = useI18n();
const isDark = computed(() => Boolean(props.dark));
const activeSection = ref<RulesSectionId>(props.initialSection || 'door');

watch(
  () => [props.isOpen, props.initialSection] as const,
  ([open, sec]) => {
    if (open) {
      activeSection.value = sec === 'notifications' ? 'notifications' : 'door';
    }
  },
  { immediate: true }
);

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.isOpen) {
    emit('close');
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown));
onUnmounted(() => window.removeEventListener('keydown', onKeyDown));
</script>

<style scoped>
.rules-modal-fade-enter-active,
.rules-modal-fade-leave-active {
  transition: opacity 0.18s ease;
}
.rules-modal-fade-enter-from,
.rules-modal-fade-leave-to {
  opacity: 0;
}
</style>
