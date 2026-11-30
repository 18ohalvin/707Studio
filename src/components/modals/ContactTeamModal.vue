<template>
  <Teleport to="body">
    <Transition name="apple-modal-fade">
      <div 
        v-if="isOpen"
        class="fixed inset-0 z-[100] studio-glass-scrim flex items-center justify-center p-4 select-none font-sans tracking-normal"
        @click.self="handleClose"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
      >
        <!-- Main Modal Window (Apple Liquid Glass Dialog) -->
        <div 
          class="studio-glass-modal w-full max-w-[480px] p-6 sm:p-7 flex flex-col overflow-hidden relative animate-apple-pop transition-all duration-200"
          :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
        >
          <!-- Header: 707 Studio Monogram + Live Indicator + Close Button -->
          <div class="flex items-start justify-between w-full mb-5">
            <div class="flex items-center gap-3">
              <div 
                class="size-10 rounded-[12px] flex items-center justify-center font-medium text-[13px] tracking-tight shrink-0 border-[0.5px]"
                :class="isDark ? 'bg-white text-[#111111] border-white/80' : 'bg-[#111111] text-white border-black/40'"
              >
                707
              </div>
              <div class="flex flex-col">
                <div class="flex items-center gap-2">
                  <h3 id="contact-modal-title" class="font-sans text-[16px] font-medium leading-tight">
                    {{ pick('Get in Touch', 'Hubungi Tim') }}
                  </h3>
                  <!-- Live Pulse Status Indicator -->
                  <span 
                    class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border-[0.5px]"
                    :class="isDark 
                      ? 'bg-moss-950/60 text-moss-300 border-moss-700/50' 
                      : 'bg-moss-50 text-moss-700 border-moss-200/80'"
                  >
                    <span class="size-1.5 rounded-full bg-moss-500 animate-pulse" />
                    {{ pick('Online', 'Online') }}
                  </span>
                </div>
                <p 
                  class="text-[12px] font-normal mt-0.5"
                  :class="isDark ? 'text-white/50' : 'text-black/48'"
                >
                  {{ pick('Direct help from the 707 Studio team', 'Bantuan langsung dari tim 707 Studio') }}
                </p>
              </div>
            </div>

            <!-- Close Button -->
            <button 
              type="button"
              @click="handleClose"
              class="editor-drawer-close"
              :class="isDark ? 'is-dark' : ''"
              :title="pick('Close', 'Tutup')"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Segmented Tab Switcher: Direct Channels vs Quick Dispatch -->
          <div 
            class="p-1 rounded-full flex items-center gap-1 border-[0.5px] mb-5"
            :class="isDark ? 'bg-white/[0.05] border-white/10' : 'bg-black/[0.04] border-black/8'"
          >
            <button 
              type="button" 
              @click="activeTab = 'channels'"
              :class="activeTab === 'channels' 
                ? 'apple-glass-btn-dark font-medium' 
                : (isDark ? 'text-white/55 hover:text-white border-transparent' : 'text-black/55 hover:text-black border-transparent')"
              class="flex-1 h-[32px] rounded-full text-[12px] transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles class="w-3.5 h-3.5" />
              <span>{{ pick('Quick Contacts', 'Kontak Langsung') }}</span>
            </button>
            <button 
              type="button" 
              @click="activeTab = 'dispatch'"
              :class="activeTab === 'dispatch' 
                ? 'apple-glass-btn-dark font-medium' 
                : (isDark ? 'text-white/55 hover:text-white border-transparent' : 'text-black/55 hover:text-black border-transparent')"
              class="flex-1 h-[32px] rounded-full text-[12px] transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Send class="w-3.5 h-3.5" />
              <span>{{ pick('Send a Message', 'Kirim Pesan') }}</span>
            </button>
          </div>

          <!-- TAB 1: DIRECT CHANNELS (Interactive Channel Cards) -->
          <div v-if="activeTab === 'channels'" class="flex flex-col gap-3">
            <!-- Channel 1: Internal Slack -->
            <div 
              class="p-3.5 rounded-[14px] border transition-all duration-200 flex items-start justify-between gap-3 group"
              :class="isDark 
                ? 'bg-white/[0.04] hover:bg-white/[0.07] border-white/10 hover:border-white/20' 
                : 'bg-black/[0.02] hover:bg-black/[0.04] border-black/8 hover:border-black/15'"
            >
              <div class="flex items-start gap-3 min-w-0 flex-1">
                <div 
                  class="size-8 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5"
                  :class="isDark ? 'bg-white/10 text-white' : 'bg-neutral-100 text-neutral-800'"
                >
                  <MessageSquare class="w-4 h-4" />
                </div>
                <div class="flex flex-col min-w-0 flex-1">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-[12.5px] font-medium truncate" :class="isDark ? 'text-white' : 'text-black'">
                      #707-design-studio-help
                    </span>
                    <span 
                      class="text-[9.5px] font-mono px-1.5 py-0.2 rounded border"
                      :class="isDark ? 'bg-white/10 border-white/15 text-neutral-300' : 'bg-black/5 border-black/5 text-neutral-600'"
                    >
                      {{ pick('Fastest', 'Tercepat') }}
                    </span>
                  </div>
                  <p class="text-[11.5px] font-light mt-0.5" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                    {{ pick('Quick questions, bug reports, or help setting up a campaign.', 'Pertanyaan cepat, lapor kendala, atau butuh bantuan setup campaign.') }}
                  </p>
                </div>
              </div>

              <!-- Action: 1-Click Copy with feedback -->
              <button 
                type="button"
                @click="copy('slack', '#707-design-studio-help')"
                class="px-3 h-[28px] rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                :class="copiedKey === 'slack'
                  ? 'bg-moss-600 text-white border-[0.5px] border-moss-600'
                  : 'apple-glass-btn'"
                :title="pick('Copy Slack channel name', 'Salin nama channel Slack')"
              >
                <Check v-if="copiedKey === 'slack'" class="w-3 h-3" />
                <Copy v-else class="w-3 h-3 opacity-60" />
                <span>{{ copiedKey === 'slack' ? pick('Copied', 'Tersalin') : pick('Copy', 'Salin') }}</span>
              </button>
            </div>

            <!-- Channel 2: Lead Designer & Systems Desk -->
            <div 
              class="p-3.5 rounded-[14px] border transition-all duration-200 flex items-start justify-between gap-3 group"
              :class="isDark 
                ? 'bg-white/[0.04] hover:bg-white/[0.07] border-white/10 hover:border-white/20' 
                : 'bg-black/[0.02] hover:bg-black/[0.04] border-black/8 hover:border-black/15'"
            >
              <div class="flex items-start gap-3 min-w-0 flex-1">
                <div 
                  class="size-8 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5"
                  :class="isDark ? 'bg-white/10 text-white' : 'bg-neutral-100 text-neutral-800'"
                >
                  <Mail class="w-4 h-4" />
                </div>
                <div class="flex flex-col min-w-0 flex-1">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-[12px] font-medium truncate" :class="isDark ? 'text-white' : 'text-black'">
                      uiux@707designstudio.internal
                    </span>
                    <span 
                      class="text-[9.5px] font-mono px-1.5 py-0.2 rounded border"
                      :class="isDark ? 'bg-white/10 border-white/15 text-neutral-300' : 'bg-black/5 border-black/5 text-neutral-600'"
                    >
                      {{ pick('Email', 'Email') }}
                    </span>
                  </div>
                  <p class="text-[11.5px] font-light mt-0.5" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                    {{ pick('Custom layouts, special event requests, or campaign reviews.', 'Request desain khusus, kebutuhan event spesial, atau review campaign.') }}
                  </p>
                </div>
              </div>

              <!-- Action: 1-Click Mailto & Copy -->
              <div class="flex items-center gap-1.5 shrink-0">
                <a 
                  href="mailto:uiux@707designstudio.internal?subject=707%20Design%20Studio%20Inquiry"
                  class="apple-glass-icon-btn size-[28px] rounded-full flex items-center justify-center transition-all cursor-pointer"
                  :title="pick('Open email app', 'Buka aplikasi Email')"
                >
                  <ExternalLink class="w-3 h-3 opacity-70" />
                </a>
                <button 
                  type="button"
                  @click="copy('email', 'uiux@707designstudio.internal')"
                  class="px-3 h-[28px] rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                  :class="copiedKey === 'email'
                    ? 'bg-moss-600 text-white border-[0.5px] border-moss-600'
                    : 'apple-glass-btn'"
                  :title="pick('Copy email address', 'Salin alamat Email')"
                >
                  <Check v-if="copiedKey === 'email'" class="w-3 h-3" />
                  <Copy v-else class="w-3 h-3 opacity-60" />
                  <span>{{ copiedKey === 'email' ? pick('Copied', 'Tersalin') : pick('Copy', 'Salin') }}</span>
                </button>
              </div>
            </div>

            <!-- Operational SLA Notice Box -->
            <div 
              class="px-3.5 py-2.5 rounded-[12px] border flex items-center gap-2.5 text-[11.5px]"
              :class="isDark 
                ? 'bg-white/[0.02] border-white/8 text-neutral-400' 
                : 'bg-neutral-50 border-black/5 text-neutral-600'"
            >
              <Clock class="w-3.5 h-3.5 shrink-0 text-neutral-400" />
              <div class="flex-1 leading-snug">
                <span>
                  {{ pick('Support hours:', 'Jam operasional:') }}
                  <strong>{{ pick('Mon–Sat, 09:00–21:00 WIB', 'Sen–Sab, 09.00–21.00 WIB') }}</strong>{{ pick(' · Live events monitored 24/7.', ' · Event aktif dipantau 24/7.') }}
                </span>
              </div>
            </div>
          </div>

          <!-- TAB 2: SEND QUICK DISPATCH -->
          <form v-else @submit.prevent="handleDispatchSubmit" class="flex flex-col gap-3">
            <!-- Topic Chips -->
            <div class="flex flex-col gap-1.5">
              <label class="text-[11px] font-mono uppercase tracking-wider" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                {{ pick('What do you need help with?', 'Butuh bantuan apa?') }}
              </label>
              <div class="grid grid-cols-2 gap-1.5">
                <button
                  v-for="cat in categories"
                  :key="cat.id"
                  type="button"
                  @click="selectedCategory = cat.id"
                  class="px-3 py-2 rounded-[10px] text-[11.5px] font-sans transition-all text-left cursor-pointer"
                  :class="selectedCategory === cat.id
                    ? 'apple-glass-btn-dark font-medium'
                    : 'apple-glass-btn'"
                >
                  {{ cat.label }}
                </button>
              </div>
            </div>

            <!-- Message Area -->
            <div class="flex flex-col gap-1.5">
              <label class="text-[11px] font-mono uppercase tracking-wider" :class="isDark ? 'text-white/48' : 'text-black/48'">
                {{ pick('Your Message', 'Pesan Kamu') }}
              </label>
              <textarea
                v-model="dispatchMessage"
                required
                rows="3"
                :placeholder="pick('Tell us about your event, timeline, or question…', 'Ceritain kebutuhan event, jadwal, atau pertanyaan kamu di sini…')"
                class="w-full px-3.5 py-2.5 rounded-[12px] text-[12.5px] font-sans font-normal outline-none transition-all resize-none border-[0.5px]"
                :class="isDark 
                  ? 'bg-white/[0.06] border-white/14 focus:border-white/35 text-white placeholder:text-white/35' 
                  : 'bg-white/75 border-black/12 focus:border-black/40 text-[#111111] placeholder:text-black/35'"
              />
            </div>

            <!-- Submit Button -->
            <button 
              type="submit"
              :disabled="isSubmitting || !dispatchMessage.trim()"
              class="w-full h-[38px] rounded-full font-sans text-[12.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-40"
              :class="isSubmitted
                ? 'bg-moss-600 text-white'
                : 'apple-glass-btn-dark'"
            >
              <Check v-if="isSubmitted" class="w-3.5 h-3.5" />
              <Send v-else class="w-3.5 h-3.5" />
              <span>{{ isSubmitted ? pick('Message Sent', 'Pesan Terkirim') : (isSubmitting ? pick('Sending…', 'Mengirim…') : pick('Send Message', 'Kirim Pesan')) }}</span>
            </button>
          </form>

          <!-- Modal Action Footer -->
          <div class="mt-4 pt-3 border-t flex items-center justify-between" :class="isDark ? 'border-white/10' : 'border-black/5'">
            <span class="text-[11px] font-mono" :class="isDark ? 'text-neutral-500' : 'text-neutral-400'">
              707 Studio v2.0
            </span>
            <button 
              type="button" 
              @click="handleClose"
              class="text-[12px] font-medium transition-colors cursor-pointer bg-transparent border-0 p-0"
              :class="isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-black'"
            >
              {{ pick('Close', 'Tutup') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { 
  X, 
  MessageSquare, 
  Mail, 
  Copy, 
  Check, 
  ExternalLink, 
  Send, 
  Sparkles, 
  Clock 
} from 'lucide-vue-next';
import { useCopiedFlag } from '../../services/campaignLink.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  dark?: boolean;
}>(), {
  dark: undefined,
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'dispatched', payload: { category: string; message: string }): void;
}>();

const route = useRoute();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const { copiedKey, copy } = useCopiedFlag();
const { pick } = useI18n();

const isDark = computed(() => {
  if (typeof props.dark === 'boolean') return props.dark;
  return themeStore.isDark || route.path.startsWith('/dev') || (authStore.isSuperAdmin && route.path !== '/');
});

const activeTab = ref<'channels' | 'dispatch'>('channels');

const categories = computed(() => [
  { id: 'widget', label: pick('🧩 Custom Block', '🧩 Blok Khusus') },
  { id: 'review', label: pick('👁️ Campaign Review', '👁️ Review Campaign') },
  { id: 'hardware', label: pick('🎟️ Door & QR Scan', '🎟️ Scan QR & Pintu') },
  { id: 'general', label: pick('💬 General Question', '💬 Pertanyaan Umum') },
]);

const selectedCategory = ref('widget');
const dispatchMessage = ref('');
const isSubmitting = ref(false);
const isSubmitted = ref(false);

function handleClose() {
  emit('close');
  // Reset state after transition
  setTimeout(() => {
    isSubmitted.value = false;
    dispatchMessage.value = '';
    activeTab.value = 'channels';
  }, 250);
}

function handleDispatchSubmit() {
  if (!dispatchMessage.value.trim()) return;
  isSubmitting.value = true;
  
  setTimeout(() => {
    isSubmitting.value = false;
    isSubmitted.value = true;
    emit('dispatched', {
      category: selectedCategory.value,
      message: dispatchMessage.value.trim()
    });
    setTimeout(() => {
      handleClose();
    }, 900);
  }, 400);
}
</script>

