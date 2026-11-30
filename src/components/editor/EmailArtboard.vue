<template>
  <div class="relative flex flex-col items-center shrink-0 select-none">
    <!-- Clean Single Page Pill Above Email (Matches Standard Pages & Ticket PDF — Stage Controls Live in Right Inspector) -->
    <div
      v-if="!isMiniPreview"
      class="flex items-center justify-start w-[393px] mb-[14px] px-0.5"
    >
      <button
        type="button"
        @click.stop="handleSelectEmailPage"
        class="inline-flex items-center gap-1.5 h-[26px] px-2.5 rounded-full text-[11.5px] font-sans font-medium transition-all cursor-pointer border shrink-0 apple-press"
        :class="isSelected
          ? (isEditorDark
              ? 'bg-white text-[#111111] border-white shadow-sm'
              : 'bg-[#111111] text-white border-[#111111] shadow-sm')
          : (isEditorDark
              ? 'bg-white/[0.07] text-white/80 border-white/[0.12] hover:bg-white/[0.12]'
              : 'bg-white/85 text-[#111111] border-black/[0.09] hover:bg-white shadow-2xs')"
      >
        <Mail class="w-3 h-3 stroke-[2]" />
        <span>Email</span>
      </button>
    </div>

    <!-- Pixel-Faithful iOS 26 Apple Mail Open-Message Artboard (393 × 852px — Adapts Chrome to User Light/Dark Setting) -->
    <div
      @click.stop="handleSelectEmailPage"
      class="relative flex flex-col overflow-hidden font-sans transition-all duration-300"
      :class="[
        isMiniPreview
          ? 'w-[393px] h-[852px] rounded-none'
          : 'w-[393px] h-[852px] rounded-[22px] cursor-pointer',
        isEditorDark ? 'bg-[#1C1C1E] text-white' : 'bg-white text-[#111111]',
        !isMiniPreview && isSelected
          ? (isEditorDark
              ? 'shadow-[0_28px_72px_rgba(0,0,0,0.68),0_4px_16px_rgba(0,0,0,0.45)]'
              : 'shadow-[0_24px_60px_rgba(0,0,0,0.14),0_4px_14px_rgba(0,0,0,0.06)]')
          : !isMiniPreview
            ? (isEditorDark
                ? 'shadow-[0_14px_36px_rgba(0,0,0,0.48)] opacity-92 hover:opacity-100'
                : 'shadow-[0_10px_28px_rgba(0,0,0,0.08)] opacity-94 hover:opacity-100')
            : ''
      ]"
    >
      <!-- Selected Neutral Hairline Outline (Matching MobileArtboard Canvas Mode) -->
      <div
        v-if="!isMiniPreview && isSelected"
        class="pointer-events-none absolute inset-0 z-50 rounded-[22px] border-solid transition-all"
        :class="isEditorDark ? 'border-[0.75px] border-white/25' : 'border-[0.75px] border-black/22'"
      />

      <!-- ALL-OFF STATE: Only shown when EVERY email notification stage is toggled off -->
      <div
        v-if="!isAnyVariantEnabled"
        class="flex-1 flex flex-col items-center justify-center px-8 text-center gap-3.5"
        :class="isEditorDark ? 'bg-[#1C1C1E] text-white' : 'bg-[#F5F5F7] text-[#111111]'"
      >
        <div
          class="size-[48px] rounded-[14px] flex items-center justify-center border"
          :class="isEditorDark
            ? 'bg-white/[0.06] border-white/[0.10] text-white/45'
            : 'bg-white border-black/[0.08] text-black/40 shadow-2xs'"
        >
          <Mail class="w-[20px] h-[20px] stroke-[1.75]" />
        </div>
        <div class="flex flex-col gap-1 max-w-[240px]">
          <p class="text-[15px] font-semibold tracking-[-0.015em]">
            {{ pick('All Guest Emails Off', 'Semua Email Tamu Nonaktif') }}
          </p>
          <p
            class="text-[12px] leading-[17px]"
            :class="isEditorDark ? 'text-white/50' : 'text-black/50'"
          >
            {{ pick('Turn on any email to preview and send updates to guests.', 'Aktifkan salah satu email untuk melihat pratinjau dan mengirim info ke tamu.') }}
          </p>
        </div>
        <button
          v-if="!isMiniPreview && !editorStore.isReadOnlyViewer"
          type="button"
          @click.stop="enableCurrentVariant"
          class="mt-1 h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer transition-all apple-press"
          :class="isEditorDark
            ? 'bg-white text-[#111111] hover:bg-white/90'
            : 'bg-[#111111] text-white hover:bg-black/85'"
        >
          {{ pick('Turn On {label}', 'Aktifkan {label}', { label: currentVariantMeta.shortLabel }) }}
        </button>
      </div>

      <!-- ACTIVE STATE: Pixel-Faithful iOS 26 Open-Message Preview -->
      <template v-else>
      <!-- 1. iOS 26 Top Header Chrome (Matches User Light/Dark Setting) -->
      <div
        class="shrink-0 flex flex-col z-20 transition-colors duration-200"
        :class="isEditorDark ? 'bg-[#1C1C1E] text-white' : 'bg-white text-[#111111] border-b border-black/[0.07]'"
      >
        <!-- Status Bar -->
        <div class="h-[44px] px-[24px] pt-[12px] flex items-center justify-between">
          <span class="text-[14.5px] font-semibold tracking-[-0.02em] tabular-nums">14.31</span>
          <div class="flex items-center gap-[5px]">
            <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor" aria-hidden="true">
              <rect x="0" y="7" width="2.8" height="4" rx="0.9" />
              <rect x="4.2" y="5" width="2.8" height="6" rx="0.9" />
              <rect x="8.4" y="2.5" width="2.8" height="8.5" rx="0.9" />
              <rect x="12.6" y="0" width="2.8" height="11" rx="0.9" />
            </svg>
            <span class="text-[11px] font-semibold tracking-[-0.02em] leading-none">5G</span>
            <div class="flex items-center gap-[1.5px]">
              <div
                class="w-[23px] h-[12px] rounded-[4px] border p-[1.5px] flex items-center"
                :class="isEditorDark ? 'border-white/40' : 'border-black/35'"
              >
                <div
                  class="h-full w-full rounded-[2px]"
                  :class="isEditorDark ? 'bg-white' : 'bg-[#111111]'"
                />
              </div>
              <div
                class="w-[1.5px] h-[4px] rounded-r-[1px]"
                :class="isEditorDark ? 'bg-white/40' : 'bg-black/35'"
              />
            </div>
          </div>
        </div>

        <!-- Floating Liquid Glass Nav Row: Left (<) Orb + Right (∧  ∨) Pill -->
        <div class="px-[16px] pt-[8px] pb-[14px] flex items-center justify-between">
          <div
            class="ios26-glass size-[42px] rounded-full flex items-center justify-center shrink-0"
            :class="isEditorDark ? 'is-dark' : 'is-light'"
          >
            <ChevronLeft class="w-[21px] h-[21px] stroke-[2] -ml-0.5" />
          </div>

          <div
            class="ios26-glass h-[42px] px-[16px] rounded-full flex items-center gap-[22px] shrink-0"
            :class="isEditorDark ? 'is-dark' : 'is-light'"
          >
            <ChevronUp class="w-[18px] h-[18px] stroke-[1.9] opacity-55" />
            <ChevronDown class="w-[18px] h-[18px] stroke-[1.9] opacity-55" />
          </div>
        </div>

        <!-- Sender Row (Authentic iOS 26 Squircle Brand Icon + Sender + To + Timestamp) -->
        <div class="px-[20px] pb-[13px] flex items-center gap-[12px]">
          <div
            class="size-[42px] rounded-[11px] flex items-center justify-center overflow-hidden shrink-0 border"
            :class="isEditorDark
              ? 'bg-[#636366]/70 border-white/[0.12]'
              : 'bg-[#111111] border-black/[0.08]'"
          >
            <img
              v-if="brandLogoUrl"
              :src="sizedUrl(brandLogoUrl, 120)"
              :alt="brandDisplayName"
              class="size-full object-contain p-1.5 bg-white"
            />
            <span v-else class="text-[12px] font-bold tracking-tight text-white">707</span>
          </div>

          <div class="flex-1 min-w-0 flex flex-col gap-[2px]">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[15.5px] font-semibold leading-[19px] tracking-[-0.015em] truncate">
                {{ brandDisplayName }}
              </span>
              <span
                class="text-[13px] tabular-nums shrink-0"
                :class="isEditorDark ? 'text-white/48' : 'text-black/45'"
              >
                14:31
              </span>
            </div>
            <div class="flex items-center gap-1 text-[13.5px] leading-[17px]">
              <span class="font-medium shrink-0">To:</span>
              <span
                class="truncate"
                :class="isEditorDark ? 'text-white/52' : 'text-black/52'"
              >
                sarah.jenkins@icloud.com
              </span>
              <ChevronRight
                class="w-[13px] h-[13px] stroke-[2] shrink-0"
                :class="isEditorDark ? 'text-white/40' : 'text-black/35'"
              />
            </div>
          </div>
        </div>

        <!-- Crisp Hairline Divider + Bold Subject Line -->
        <div class="px-[20px]">
          <div
            class="w-full h-[0.5px]"
            :class="isEditorDark ? 'bg-white/[0.12]' : 'bg-black/[0.09]'"
          />
        </div>
        <div class="px-[20px] pt-[12px] pb-[14px]">
          <h2 class="text-[19px] font-bold leading-[1.24] tracking-[-0.02em]">
            {{ renderedSubject || 'Your 707 ticket' }}
          </h2>
        </div>
      </div>

      <!-- 2. Edge-to-Edge White HTML Email Canvas (Helvetica Neue · 0 Kerning · True-to-Life Delivered HTML Matching server/src/mailer.ts 1:1) -->
      <div
        class="ticket-canvas relative flex-1 min-h-0 overflow-y-auto no-scrollbar bg-white text-[#111111] pb-[92px] tracking-normal"
        style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; letter-spacing: 0;"
      >
        <!-- Optional Full-Bleed Header Banner -->
        <div
          v-if="activeTemplate.bannerUrl"
          class="w-full max-h-[188px] overflow-hidden bg-neutral-100 border-b border-black/[0.05]"
        >
          <img
            :src="sizedUrl(activeTemplate.bannerUrl, 786)"
            alt="Email banner"
            class="w-full h-full object-cover block"
          />
        </div>

        <!-- Email Body Content -->
        <div class="px-[24px] py-[26px] flex flex-col gap-[20px]">
          <!-- Brand Header + Official 707 Brandmark -->
          <div class="flex items-center justify-between pb-[14px] border-b border-black/[0.07]">
            <div class="flex items-center gap-2 min-w-0">
              <img
                v-if="brandLogoUrl"
                :src="sizedUrl(brandLogoUrl, 220)"
                :alt="brandDisplayName"
                class="h-[20px] w-auto max-w-[120px] object-contain"
              />
              <span v-else class="text-[14px] font-semibold text-[#111111] truncate">
                {{ brandDisplayName }}
              </span>
            </div>
            <img
              :src="FIGMA_ASSETS.logo707Mark"
              alt="707"
              class="h-[14px] w-auto object-contain shrink-0"
            />
          </div>

          <!-- Headline & Body Copy -->
          <div class="flex flex-col gap-[10px]">
            <h3 class="text-[22px] font-bold leading-[1.22] text-[#111111]">
              {{ renderedHeading || 'Your ticket' }}
            </h3>
            <p class="text-[14.5px] leading-[1.6] text-[#4A4A4D] whitespace-pre-wrap">
              {{ renderedBody }}
            </p>
          </div>

          <!-- Live Tracking CTA Button (Hidden on Application Received) -->
          <div
            v-if="previewVariantMeta.showCtaAndPdf && activeTemplate.includeLiveTrackingButton !== false"
            class="flex flex-col gap-2 pt-1"
          >
            <div class="w-full h-[46px] rounded-[12px] bg-[#111111] text-white text-[13px] font-bold uppercase flex items-center justify-center">
              {{ activeTemplate.liveTrackingButtonLabel?.trim() || (previewVariant === 'ready' ? 'VIEW LIVE QUEUE' : 'VIEW LIVE PASS') }}
            </div>
            <p class="text-[11.5px] text-center text-[#8E8E93]">
              {{ previewVariant === 'ready'
                ? 'Your live pass is active and ready for door scanning.'
                : 'Your live position and QR code update automatically on this page.' }}
            </p>
          </div>

          <!-- Attached Ticket PDF Card (Shown only when Pass/Ticket is part of the campaign) -->
          <div
            v-if="previewVariantMeta.showPdfCard"
            class="px-3.5 py-3 rounded-[12px] bg-[#F5F5F7] border border-black/[0.06] flex items-center justify-between gap-2 text-[12px]"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="px-1.5 py-0.5 rounded-[5px] bg-rose-100 text-rose-700 font-semibold text-[9.5px] shrink-0">
                PDF
              </span>
              <span class="font-medium text-[#111111] truncate">
                {{ samplePdfFilename }}
              </span>
            </div>
            <span class="text-[11px] text-[#8E8E93] shrink-0 tabular-nums">248 KB</span>
          </div>

          <!-- Footer Note -->
          <div class="pt-[16px] border-t border-[#ECECEE] text-[12.5px] leading-[1.55] text-[#8A8A8E]">
            {{ renderedFooter }}
          </div>
        </div>
      </div>

      <!-- 3. Authentic iOS 26 Floating Liquid Glass Bottom Controls (Floats Directly Over Content: [🗑  📁  ↩] + [✎]) -->
      <div class="pointer-events-none absolute inset-x-0 bottom-0 px-[22px] pb-[10px] pt-[12px] flex flex-col gap-[12px] z-30">
        <div class="flex items-center justify-between gap-3">
          <!-- Left Floating Liquid Glass 3-Action Capsule -->
          <div
            class="ios26-float-pill h-[46px] px-[22px] rounded-full flex items-center gap-[28px]"
            :class="isEditorDark ? 'is-dark' : 'is-light'"
          >
            <Trash2 class="w-[19px] h-[19px] stroke-[1.7]" />
            <Folder class="w-[19px] h-[19px] stroke-[1.7]" />
            <Reply class="w-[19.5px] h-[19.5px] stroke-[1.7]" />
          </div>

          <!-- Right Floating Liquid Glass Compose Circle -->
          <div
            class="ios26-float-pill size-[46px] rounded-full flex items-center justify-center shrink-0"
            :class="isEditorDark ? 'is-dark' : 'is-light'"
          >
            <SquarePen class="w-[18.5px] h-[18.5px] stroke-[1.7]" />
          </div>
        </div>

        <!-- iOS Home Bar Indicator -->
        <div class="w-[134px] h-[4.5px] rounded-full mx-auto bg-black/80" />
      </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  Mail,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Trash2,
  Folder,
  Reply,
  SquarePen
} from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { FIGMA_ASSETS } from '../../constants/figmaAssets.ts';
import { sizedUrl } from '../../services/responsiveImage.ts';
import type { ActivationPage, EmailTemplateVariantKey } from '../../types/editor.ts';
import {
  getAllStudioEmailVariants,
  resolveEmailDesign,
  getEmailVariantTemplate,
  renderEmailPreviewText
} from '../../utils/emailDesign.ts';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const props = withDefaults(defineProps<{
  page: ActivationPage;
  pageIndex: number;
  isSelected?: boolean;
  isMiniPreview?: boolean;
}>(), {
  isSelected: false,
  isMiniPreview: false
});

const emit = defineEmits<{
  (e: 'select-page'): void;
}>();

const editorStore = useEditorStore();
const brandStore = useBrandStore();
const themeStore = useThemeStore();
const isEditorDark = computed(() => themeStore.isDark);

const studioVariants = computed(() =>
  getAllStudioEmailVariants(editorStore.pages, editorStore.campaignGoal)
);

const emailDesign = computed(() => resolveEmailDesign(props.page));
const activeVariant = computed<EmailTemplateVariantKey>(() => {
  const raw = emailDesign.value.activeVariant || 'pass';
  return studioVariants.value.some(v => v.key === raw)
    ? raw
    : studioVariants.value[0].key;
});
const currentVariantMeta = computed(
  () => studioVariants.value.find(v => v.key === activeVariant.value) || studioVariants.value[0]
);

function isVariantEnabled(variant: EmailTemplateVariantKey): boolean {
  return getEmailVariantTemplate(emailDesign.value, variant).enabled !== false;
}

const enabledVariants = computed(() =>
  studioVariants.value.filter(v => isVariantEnabled(v.key))
);

const isAnyVariantEnabled = computed(() => enabledVariants.value.length > 0);

// Always preview the explicitly selected email template so editors can visually design any stage immediately
const previewVariant = computed<EmailTemplateVariantKey>(() => activeVariant.value);

const previewVariantMeta = computed(
  () => studioVariants.value.find(v => v.key === previewVariant.value) || studioVariants.value[0]
);

const activeTemplate = computed(() =>
  getEmailVariantTemplate(emailDesign.value, previewVariant.value)
);

function enableCurrentVariant() {
  editorStore.updateEmailTemplate(activeVariant.value, { enabled: true });
  editorStore.openEmailSidebar();
}

const campaignTitle = computed(
  () => editorStore.projectTitle || editorStore.pages[0]?.title || '707 Event'
);

const activeBrand = computed(() =>
  brandStore.brands.find(b => b.slug === (props.page.brand_slug || editorStore.pages[0]?.brand_slug))
);

const brandDisplayName = computed(() => activeBrand.value?.name || '707 Events');
const brandLogoUrl = computed(() => activeBrand.value?.logo_url || '');

const renderedSubject = computed(() =>
  renderEmailPreviewText(activeTemplate.value.subject, { campaignTitle: campaignTitle.value })
);
const renderedHeading = computed(() =>
  renderEmailPreviewText(activeTemplate.value.heading, { campaignTitle: campaignTitle.value })
);
const renderedBody = computed(() =>
  renderEmailPreviewText(activeTemplate.value.body, { campaignTitle: campaignTitle.value })
);
const renderedFooter = computed(() =>
  renderEmailPreviewText(activeTemplate.value.footer, { campaignTitle: campaignTitle.value })
);

const samplePdfFilename = computed(() => {
  const slug = (campaignTitle.value || 'ticket')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/(^-|-$)/g, '')
    .toLowerCase() || 'ticket';
  return `${slug}-707-K92F.pdf`;
});

function handleSelectEmailPage() {
  if (props.isMiniPreview) return;
  emit('select-page');
  if (!editorStore.isReadOnlyViewer) {
    editorStore.openEmailSidebar();
  }
}
</script>

<style scoped>
/* iOS 26 Top Bar Liquid Glass Orbs & Capsules */
.ios26-glass {
  backdrop-filter: blur(22px) saturate(185%);
  -webkit-backdrop-filter: blur(22px) saturate(185%);
}

.ios26-glass.is-dark {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.08) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.18);
  color: #f5f5f7;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.24),
    0 4px 14px rgba(0, 0, 0, 0.36);
}

.ios26-glass.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(242, 242, 247, 0.72) 100%);
  border: 0.75px solid rgba(0, 0, 0, 0.09);
  color: #111111;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 1),
    0 4px 14px rgba(0, 0, 0, 0.07);
}

/* iOS 26 Translucent Floating Action Pills Over White Email Sheet */
.ios26-float-pill {
  backdrop-filter: blur(18px) saturate(180%);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
}

.ios26-float-pill.is-dark {
  background: linear-gradient(180deg, rgba(130, 130, 136, 0.62) 0%, rgba(105, 105, 112, 0.56) 100%);
  border: 0.75px solid rgba(255, 255, 255, 0.42);
  color: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    0 8px 24px rgba(0, 0, 0, 0.16);
}

.ios26-float-pill.is-light {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.76) 0%, rgba(245, 245, 250, 0.64) 100%);
  border: 0.75px solid rgba(0, 0, 0, 0.10);
  color: #111111;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.98),
    0 8px 24px rgba(0, 0, 0, 0.10);
}
</style>
