<template>
  <!-- Structured Guest Email Setup Sidebar (Matches EPassSetupSidebar / TicketSetupSidebar Apple Inspector Rail) -->
  <aside
    v-if="isOpen && emailPage"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Email Design Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <div class="flex items-center gap-2 min-w-0">
        <Mail class="size-[14.5px] text-black shrink-0 opacity-75" />
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          Guest Email
        </p>
      </div>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press"
        title="Close"
        aria-label="Close"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Single Scrollable Apple Disclosure Body (Matches All Other Editor Inspectors) -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">

      <!-- 1. Email Stage & Active Toggle (Open by default) -->
      <InspectorSection title="Email Content" :summary="isCurrentVariantEnabled ? currentVariantMeta.shortLabel : `${currentVariantMeta.shortLabel} · Off`" :default-open="true">
        <!-- Stage Picker + Per-Stage Active Toggle -->
        <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">Email Stage</p>
            <InfoHint text="Choose a notification step and toggle whether guests receive an email at that stage." />
          </div>
          <div
            class="grid gap-1.5 w-full"
            :class="contextualVariants.length === 2 ? 'grid-cols-2' : 'grid-cols-3'"
          >
            <button
              v-for="v in contextualVariants"
              :key="v.key"
              type="button"
              @click="editorStore.setActiveEmailVariant(v.key)"
              :class="activeVariant === v.key ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="h-[34px] rounded-[8px] text-[10.5px] font-707 flex items-center justify-center gap-1.5 text-center px-1.5 cursor-pointer transition-all truncate"
              :aria-pressed="activeVariant === v.key"
            >
              <span
                class="size-[5.5px] rounded-full shrink-0"
                :class="isVariantEnabled(v.key)
                  ? 'bg-[#0D72CB]'
                  : (activeVariant === v.key ? 'bg-white/35' : 'bg-black/20')"
              />
              <span class="truncate">{{ v.shortLabel }}</span>
            </button>
          </div>

          <!-- Per-Stage Active Toggle Switch -->
          <div class="flex items-center justify-between w-full pt-1">
            <div class="flex flex-col min-w-0 pr-2">
              <p class="font-707 font-medium text-[12.5px] leading-[16px] text-black">
                Send {{ currentVariantMeta.shortLabel }} Email
              </p>
              <p class="font-707 text-[10.5px] leading-[14px] text-neutral-500 mt-[2px]">
                {{ isCurrentVariantEnabled ? currentVariantMeta.triggerHint : 'Paused — guests will not receive this email.' }}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="isCurrentVariantEnabled"
              @click="patchTemplate({ enabled: !isCurrentVariantEnabled })"
              class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none"
              :class="{ 'is-on': isCurrentVariantEnabled }"
              :title="isCurrentVariantEnabled ? 'Disable this email stage' : 'Enable this email stage'"
            >
              <span
                aria-hidden="true"
                class="apple-glass-switch-thumb h-[17px] w-[17px]"
                :class="isCurrentVariantEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>
        </div>

        <!-- Paused Empty State when this email stage is turned off -->
        <div
          v-if="!isCurrentVariantEnabled"
          class="p-[24px] w-full flex flex-col gap-2"
        >
          <p class="font-707 text-[12px] leading-[18px] text-neutral-500">
            This notification stage is currently off. Turn on <span class="font-medium text-black">Send {{ currentVariantMeta.shortLabel }} Email</span> above to customize its subject, banner, and message.
          </p>
        </div>

        <!-- Subject, Headline, Body & Footer Inputs (Only when this stage is active) -->
        <div v-else class="content-stretch flex flex-col gap-[16px] items-start p-[24px] shrink-0 w-full">
          <!-- Subject Line -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              Subject Line
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="activeTemplate.subject"
                @input="patchTemplate({ subject: ($event.target as HTMLInputElement).value })"
                placeholder="Your 707 ticket for {{campaign}}"
                class="w-full text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>

          <!-- Email Headline -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              Headline
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="activeTemplate.heading"
                @input="patchTemplate({ heading: ($event.target as HTMLInputElement).value })"
                placeholder="Your ticket"
                class="w-full text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>

          <!-- Message Body -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              Message Body
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[96px] p-[10px] rounded-[8px] w-full bg-white transition-colors">
              <textarea
                rows="4"
                :value="activeTemplate.body"
                @input="patchTemplate({ body: ($event.target as HTMLTextAreaElement).value })"
                placeholder="Write your confirmation message..."
                class="w-full text-[12.5px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-y leading-[18px]"
              />
            </div>

            <!-- Dynamic Variable Pills -->
            <div class="flex flex-wrap gap-1.5 pt-1">
              <button
                v-for="v in EMAIL_VARIABLE_TOKENS"
                :key="v.key"
                type="button"
                @click="appendTokenToBody(v.token)"
                class="apple-glass-btn h-[26px] px-2.5 rounded-[6px] text-[10.5px] font-707 font-medium cursor-pointer transition-all"
                :title="`Insert ${v.token}`"
              >
                + {{ v.label }}
              </button>
            </div>
          </div>

          <!-- Footer Note -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              Footer Note
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="activeTemplate.footer || ''"
                @input="patchTemplate({ footer: ($event.target as HTMLInputElement).value })"
                placeholder="Keep this email. Your ticket is the attached PDF."
                class="w-full text-[12.5px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 2. Header Banner Image -->
      <InspectorSection v-if="isCurrentVariantEnabled" title="Header Banner" :summary="activeTemplate.bannerUrl ? 'Active' : 'None'" :default-open="false">
        <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] shrink-0 w-full">
          <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">Banner Image</p>
              <InfoHint text="Optional edge-to-edge header image shown at the top of the delivered guest email." />
            </div>
            <button
              v-if="activeTemplate.bannerUrl"
              type="button"
              @click="patchTemplate({ bannerUrl: '' })"
              class="font-707 text-[11px] font-medium text-rose-500 hover:text-rose-600 cursor-pointer"
            >
              Remove
            </button>
          </div>

          <div
            v-if="activeTemplate.bannerUrl"
            class="relative w-full h-[104px] rounded-[8px] overflow-hidden border-[0.5px] border-neutral-200 bg-neutral-50"
          >
            <img
              :src="sizedUrl(activeTemplate.bannerUrl, 480)"
              alt="Email header banner"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="grid grid-cols-2 gap-1.5 w-full">
            <label
              class="apple-glass-btn h-[34px] px-2.5 rounded-[8px] text-[11.5px] font-707 font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>{{ isUploadingBanner ? 'Uploading…' : 'Upload' }}</span>
              <input
                type="file"
                accept="image/*"
                class="hidden"
                :disabled="isUploadingBanner"
                @change="handleBannerFileChange"
              />
            </label>

            <button
              type="button"
              @click="useCampaignCoverBanner"
              :disabled="!firstCampaignImageUrl"
              class="apple-glass-btn h-[34px] px-2.5 rounded-[8px] text-[11.5px] font-707 font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              title="Reuse the cover banner image from Page 1"
            >
              <ImageIcon class="w-3.5 h-3.5" />
              <span>Use Cover</span>
            </button>
          </div>
        </div>
      </InspectorSection>

      <!-- 3. Live Pass CTA Button (Ticket & Pass / Turn Ready) -->
      <InspectorSection
        v-if="isCurrentVariantEnabled && currentVariantMeta.showCtaAndPdf"
        title="Live Pass Button"
        :summary="activeTemplate.includeLiveTrackingButton !== false ? 'Shown' : 'Hidden'"
        :default-open="false"
      >
        <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
          <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                Show Action Button
              </p>
              <InfoHint text="Adds a primary black button linking guests straight to their live QR pass or queue status." />
            </div>

            <!-- Exact Native Apple Liquid Glass Toggle Switch -->
            <button
              type="button"
              role="switch"
              :aria-checked="activeTemplate.includeLiveTrackingButton !== false"
              @click="patchTemplate({ includeLiveTrackingButton: activeTemplate.includeLiveTrackingButton === false })"
              class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
              :class="{ 'is-on': activeTemplate.includeLiveTrackingButton !== false }"
              title="Toggle Live Pass Button"
            >
              <span
                aria-hidden="true"
                class="apple-glass-switch-thumb h-[17px] w-[17px]"
                :class="activeTemplate.includeLiveTrackingButton !== false ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <div v-if="activeTemplate.includeLiveTrackingButton !== false" class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              Button Label
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="activeTemplate.liveTrackingButtonLabel || ''"
                @input="patchTemplate({ liveTrackingButtonLabel: ($event.target as HTMLInputElement).value })"
                :placeholder="activeVariant === 'ready' ? 'VIEW LIVE QUEUE' : 'VIEW LIVE PASS'"
                class="w-full text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase tracking-tight"
              />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 4. Delivery & Actions -->
      <InspectorSection title="Delivery & Actions" :default-open="false">
        <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] shrink-0 w-full">
          <p class="font-707 text-[11.5px] leading-[16px] text-neutral-500">
            Email design syncs automatically on save. Turn automated sending on/off and manage guest delivery logs in Campaign Hub.
          </p>

          <button
            type="button"
            @click="resetCurrentVariant"
            class="apple-glass-btn w-full h-[36px] rounded-[8px] font-707 font-medium text-[12px] flex items-center justify-center cursor-pointer transition-all"
          >
            Reset {{ currentVariantMeta.shortLabel }} to Default
          </button>

          <button
            type="button"
            @click="handleRemoveEmailPage"
            class="apple-glass-btn w-full h-[36px] rounded-[8px] font-707 font-medium text-[12px] !text-rose-600 flex items-center justify-center cursor-pointer transition-all"
          >
            Remove Email Page
          </button>
        </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { Mail, X, Upload, Image as ImageIcon } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { uploadMediaDirectly } from '../../services/mediaService.ts';
import { sizedUrl } from '../../services/responsiveImage.ts';
import InspectorSection from './InspectorSection.vue';
import InfoHint from '../common/InfoHint.vue';
import type { EmailTemplateDesign, EmailTemplateVariantKey } from '../../types/editor.ts';
import {
  DEFAULT_EMAIL_DESIGN,
  EMAIL_VARIABLE_TOKENS,
  getContextualEmailVariants,
  resolveEmailDesign,
  getEmailVariantTemplate
} from '../../utils/emailDesign.ts';

defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const isUploadingBanner = ref(false);

const emailPage = computed(() => {
  if (editorStore.currentPage?.kind === 'email') return editorStore.currentPage;
  return editorStore.pages.find(p => p.kind === 'email') || null;
});

const contextualVariants = computed(() =>
  getContextualEmailVariants(editorStore.pages, editorStore.campaignGoal)
);

const emailDesign = computed(() => resolveEmailDesign(emailPage.value));
const activeVariant = computed<EmailTemplateVariantKey>(() => {
  const raw = emailDesign.value.activeVariant || 'pass';
  return contextualVariants.value.some(v => v.key === raw)
    ? raw
    : contextualVariants.value[0].key;
});
const currentVariantMeta = computed(
  () => contextualVariants.value.find(v => v.key === activeVariant.value) || contextualVariants.value[0]
);
const activeTemplate = computed(() =>
  getEmailVariantTemplate(emailDesign.value, activeVariant.value)
);

function isVariantEnabled(variant: EmailTemplateVariantKey): boolean {
  return getEmailVariantTemplate(emailDesign.value, variant).enabled !== false;
}

const isCurrentVariantEnabled = computed(() => isVariantEnabled(activeVariant.value));

const firstCampaignImageUrl = computed(() => {
  for (const p of editorStore.pages) {
    if (p.kind === 'ticket' || p.kind === 'email') continue;
    for (const w of p.widget_tree || []) {
      if (w.type === 'HeroDrop' && !w.isHidden) {
        const url = w.props?.imageUrl || w.props?.mediaUrl || w.props?.posterUrl;
        if (url && typeof url === 'string' && !url.startsWith('blob:')) return url;
      }
    }
  }
  return '';
});

function patchTemplate(patch: Partial<EmailTemplateDesign>) {
  editorStore.updateEmailTemplate(activeVariant.value, patch);
}

function appendTokenToBody(token: string) {
  const curr = activeTemplate.value.body || '';
  const sep = curr && !curr.endsWith(' ') && !curr.endsWith('\n') ? ' ' : '';
  patchTemplate({ body: `${curr}${sep}${token}` });
}

function useCampaignCoverBanner() {
  if (!firstCampaignImageUrl.value) return;
  patchTemplate({ bannerUrl: firstCampaignImageUrl.value });
}

async function handleBannerFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  isUploadingBanner.value = true;
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(file);
    });
    const uploaded = await uploadMediaDirectly({
      dataUrl,
      title: file.name,
      filename: file.name,
      category: 'Photos'
    });
    if (uploaded?.url) {
      patchTemplate({ bannerUrl: uploaded.url });
    }
  } finally {
    isUploadingBanner.value = false;
    input.value = '';
  }
}

function resetCurrentVariant() {
  const defaults = DEFAULT_EMAIL_DESIGN[activeVariant.value];
  editorStore.updateEmailTemplate(activeVariant.value, { ...defaults });
  editorStore.showToast(`Reset ${currentVariantMeta.value.shortLabel} email to defaults.`);
}

function handleRemoveEmailPage() {
  editorStore.removeEmailPage();
  emit('close');
}
</script>
