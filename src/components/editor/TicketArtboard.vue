<template>
  <div
    class="flex flex-col items-center shrink-0 select-none relative group/ticket-artboard"
    :class="isMiniPreview || isPdfCapture || isPhonePreview ? '' : 'w-[340px]'"
  >
    <!-- Clean Single Page Pill Above Ticket (Matches Standard Pages — Controls Live in Right Inspector) -->
    <div
      v-if="!isMiniPreview && !isPdfCapture && !isPhonePreview"
      class="w-full flex items-center justify-start mb-[14px] px-0.5"
    >
      <button
        type="button"
        @click.stop="selectTicket"
        class="inline-flex items-center gap-1.5 h-[26px] px-2.5 rounded-full text-[11.5px] font-sans font-medium transition-all cursor-pointer border shrink-0 apple-press"
        :class="isSelected
          ? (isEditorDark
              ? 'bg-white text-[#111111] border-white shadow-sm'
              : 'bg-[#111111] text-white border-[#111111] shadow-sm')
          : (isEditorDark
              ? 'bg-white/[0.07] hover:bg-white/[0.12] text-white/80 border-white/[0.12]'
              : 'bg-white/85 hover:bg-white text-[#111111] border-black/[0.09] shadow-2xs')"
      >
        <Ticket class="w-3 h-3 stroke-[2]" />
        <span>{{ pick('Ticket (PDF)', 'Tiket (PDF)') }}</span>
      </button>
    </div>

    <!-- Boarding-Pass Ticket Sheet (Pure Helvetica Neue · 0 Kerning · True Transparent Side Notches) -->
    <div
      data-artboard-frame
      @click.stop="selectTicket"
      class="ticket-canvas relative w-[340px] flex flex-col bg-transparent transition-all duration-200 tracking-normal"
      style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; letter-spacing: 0;"
      :class="[
        isPdfCapture || isMiniPreview
          ? ''
          : isPhonePreview
            ? 'drop-shadow-[0_24px_48px_rgba(0,0,0,0.85)]'
            : 'cursor-pointer',
        isDarkTicket
          ? 'text-[#F5F5F7]'
          : 'text-[#111111]',
        !isMiniPreview && !isPdfCapture && !isPhonePreview && isSelected
          ? (isEditorDark
              ? 'drop-shadow-[0_24px_48px_rgba(0,0,0,0.68)]'
              : 'drop-shadow-[0_20px_44px_rgba(0,0,0,0.14)]')
          : !isMiniPreview && !isPdfCapture && !isPhonePreview
            ? (isEditorDark
                ? 'drop-shadow-[0_14px_28px_rgba(0,0,0,0.48)] opacity-92 hover:opacity-100'
                : 'drop-shadow-[0_10px_24px_rgba(0,0,0,0.08)] opacity-94 hover:opacity-100')
            : ''
      ]"
    >
      <!-- Selected Neutral Hairline Outline (Editor Canvas Only) -->
      <div
        v-if="!isMiniPreview && !isPdfCapture && !isPhonePreview && isSelected"
        class="pointer-events-none absolute inset-0 z-40 rounded-[22px] border-solid transition-all"
        :class="isEditorDark ? 'border-[0.75px] border-white/25' : 'border-[0.75px] border-black/22'"
      />

      <!-- TOP HALF OF TICKET SHEET -->
      <div
        class="w-full flex flex-col overflow-hidden"
        :class="[
          isPdfCapture || isMiniPreview ? 'rounded-none' : 'rounded-t-[22px]',
          isDarkTicket ? 'bg-[#141416]' : 'bg-[#FFFFFF]'
        ]"
      >

      <!-- 1. OPTIONAL FULL-BLEED HEADER BANNER (Free natural source ratio, sharp <img> for 3x PDF capture) -->
      <div
        v-if="(design.showHeaderBanner || hasVipBannerOverride) && effectiveBannerUrl"
        class="w-[340px] overflow-hidden relative shrink-0"
        :class="isDarkTicket ? 'bg-[#1E1E22]' : 'bg-[#F2F2F4]'"
      >
        <img
          :src="sizedUrl(effectiveBannerUrl, 1600)"
          alt="Ticket banner"
          crossorigin="anonymous"
          class="w-full h-auto block"
        />
      </div>

      <!-- 2. BRAND HEADER (Optional Brand Logo) + REGULAR HEADLINE -->
      <div class="px-[24px] pt-[24px] pb-[18px] flex flex-col gap-[24px]">
        <!-- Top Brand Logo Header Row (Full-Width Alignment: Left / Center / Right) -->
        <div
          v-if="design.showBrandLogo && effectiveLogoUrl"
          class="w-full flex items-center"
          :class="effectiveLogoAlign === 'center' ? 'justify-center' : effectiveLogoAlign === 'right' ? 'justify-end' : 'justify-start'"
        >
          <img
            :src="logoSrc"
            alt="Brand logo"
            crossorigin="anonymous"
            class="w-auto max-w-full object-contain block transition-[height] duration-100"
            :style="logoInlineStyle"
          />
        </div>

        <!-- Editorial Pass Title (Regular Weight 400 · Helvetica Neue · 0 Kerning) + Optional Micro-Badge -->
        <div class="flex items-start justify-between gap-2.5">
          <h1
            class="text-[22px] font-normal leading-[1.14] uppercase break-words min-w-0"
            :class="isDarkTicket ? 'text-white' : 'text-[#111111]'"
          >
            {{ design.title || 'ACCESS PASS' }}
          </h1>
          <span
            v-if="design.badgeLabel.trim()"
            class="shrink-0 inline-flex items-center h-[21px] px-[8px] rounded-[6px] text-[9.5px] font-normal uppercase border mt-[2px]"
            :class="isDarkTicket
              ? 'bg-white/[0.06] border-white/[0.14] text-white/75'
              : 'bg-[#F5F5F7] border-black/[0.09] text-[#111111]/75'"
          >
            {{ design.badgeLabel }}
          </span>
        </div>
      </div>

      <!-- 3. CLEAN TRANSPARENT QR HERO (Same Layout, Zero Outer Container) -->
      <div
        v-if="design.showQr"
        class="px-[24px] pb-[20px]"
      >
        <div class="w-full py-[10px] flex flex-col items-center gap-[12px] bg-transparent">
          <!-- Queue Number Pill (Live Queue Campaigns Only) -->
          <div
            v-if="showQueueBadge"
            class="inline-flex items-center gap-1.5 h-[24px] px-[10px] rounded-full text-[10.5px] font-medium uppercase"
            :class="isDarkTicket
              ? 'bg-white text-[#111111]'
              : 'bg-[#111111] text-white'"
          >
            <span>QUEUE</span>
            <span class="tabular-nums">{{ displayQueueNumber }}</span>
          </div>

          <!-- Transparent QR on Light Paper; Crisp Quiet-Zone Pad on Dark Ticket for Door Scanners -->
          <div
            :class="isDarkTicket ? 'p-[8px] rounded-[10px] bg-white' : 'bg-transparent'"
          >
            <img
              v-if="qrDataUrl"
              :src="qrDataUrl"
              alt="Access QR Code"
              class="w-[144px] h-[144px] block"
              style="image-rendering: pixelated;"
            />
            <div
              v-else
              class="w-[144px] h-[144px] bg-neutral-100 rounded-[6px] flex items-center justify-center text-[10px] text-neutral-400"
            >
              QR
            </div>
          </div>

          <!-- Access ID + Door Instruction -->
          <div class="flex flex-col items-center gap-[2px] text-center">
            <span
              v-if="design.showAccessId"
              class="text-[14px] font-medium uppercase tabular-nums"
              :class="isDarkTicket ? 'text-white' : 'text-[#111111]'"
            >
              {{ displayAccessId }}
            </span>
            <span
              class="text-[9.5px] font-normal uppercase"
              :class="isDarkTicket ? 'text-white/40' : 'text-black/40'"
            >
              Scan at entrance
            </span>
          </div>
        </div>
      </div>

      </div>

      <!-- 4. PERFORATED BOARDING-PASS TEAR LINE (True Transparent Curved Side Notches — Zero Painted Blobs) -->
      <div class="relative w-full h-[20px] shrink-0 bg-transparent -my-[0.5px]">
        <svg
          viewBox="0 0 340 20"
          width="340"
          height="20"
          class="block w-full h-[20px]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M0 0 H340 A10 10 0 0 0 340 20 H0 A10 10 0 0 0 0 0 Z"
            :fill="isDarkTicket ? '#141416' : '#FFFFFF'"
          />
          <line
            x1="16"
            y1="10"
            x2="324"
            y2="10"
            :stroke="isDarkTicket ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)'"
            stroke-width="1"
            stroke-dasharray="3 3"
          />
        </svg>
      </div>

      <!-- BOTTOM HALF OF TICKET SHEET -->
      <div
        class="w-full flex flex-col overflow-hidden"
        :class="[
          isPdfCapture || isMiniPreview ? 'rounded-none' : 'rounded-b-[22px]',
          isDarkTicket ? 'bg-[#141416]' : 'bg-[#FFFFFF]'
        ]"
      >

      <!-- 5. STRUCTURED GUEST DETAILS & SESSIONS -->
      <div class="px-[24px] pt-[16px] pb-[20px] flex flex-col gap-[16px]">
        <!-- 2-Column Balanced Metadata Grid -->
        <div
          v-if="metadataItems.length > 0"
          class="grid grid-cols-2 gap-x-[14px] gap-y-[14px]"
        >
          <div
            v-for="item in metadataItems"
            :key="item.key"
            class="flex flex-col gap-[3px] min-w-0"
            :class="item.fullWidth ? 'col-span-2' : ''"
          >
            <span
              class="text-[9.5px] font-normal uppercase"
              :class="isDarkTicket ? 'text-white/42' : 'text-black/42'"
            >
              {{ item.label }}
            </span>
            <span
              v-if="item.key === 'guestType'"
              class="inline-flex items-center self-start h-[22px] px-[8px] rounded-[6px] text-[10.5px] font-medium uppercase mt-[1px]"
              :class="isDarkTicket
                ? 'bg-white/[0.10] text-white'
                : 'bg-[#111111]/[0.07] text-[#111111]'"
            >
              {{ item.value }}
            </span>
            <span
              v-else
              class="text-[12.5px] font-medium leading-[1.3] break-words"
              :class="[
                item.uppercase ? 'uppercase' : '',
                isDarkTicket ? 'text-white/92' : 'text-[#111111]'
              ]"
            >
              {{ item.value }}
            </span>
          </div>
        </div>

        <!-- Access Valid For (Sessions) -->
        <div
          v-if="design.showSessions && displaySessions.length > 0"
          class="flex flex-col gap-[7px]"
        >
          <span
            class="text-[9.5px] font-normal uppercase"
            :class="isDarkTicket ? 'text-white/42' : 'text-black/42'"
          >
            Access Valid For
          </span>
          <div class="flex flex-col gap-[6px]">
            <div
              v-for="(session, idx) in displaySessions"
              :key="idx"
              class="flex flex-col items-start gap-[3px] px-[12px] py-[9px] rounded-[10px] border"
              :class="isDarkTicket
                ? 'bg-white/[0.04] border-white/[0.08]'
                : 'bg-[#F7F7F9] border-black/[0.06]'"
            >
              <span
                class="text-[11.5px] font-medium leading-[1.3] break-words"
                :class="isDarkTicket ? 'text-white/92' : 'text-[#111111]'"
              >
                {{ session.label }}
              </span>
              <span
                v-if="session.sublabel"
                class="text-[10.5px] font-normal leading-[1.35] tabular-nums"
                :class="isDarkTicket ? 'text-white/55' : 'text-black/55'"
              >
                {{ session.sublabel }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. FOOTER & 707 VERIFICATION MARK -->
      <div
        class="px-[24px] py-[13px] border-t flex items-center justify-between gap-3"
        :class="isDarkTicket
          ? 'bg-white/[0.025] border-white/[0.08]'
          : 'bg-[#FAFAFB] border-black/[0.06]'"
      >
        <p
          class="text-[9.5px] leading-[1.35] flex-1 min-w-0"
          :class="isDarkTicket ? 'text-white/44' : 'text-black/48'"
        >
          {{ design.footerNote?.trim() || 'Present this pass at the venue entrance.' }}
        </p>
        <div class="shrink-0 h-[13px] w-[42px] flex items-center justify-end">
          <img
            :src="isDarkTicket ? FIGMA_ASSETS.logo707MarkWhite : FIGMA_ASSETS.logo707Mark"
            alt="707"
            class="h-full w-auto object-contain block pointer-events-none select-none transition-opacity opacity-80"
            crossorigin="anonymous"
            draggable="false"
          />
        </div>
      </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, inject, watch } from 'vue';
import QRCode from 'qrcode';
import { Ticket } from 'lucide-vue-next';
import type { ActivationPage } from '../../types/editor.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { LIVE_PASS_KEY } from './livePass.ts';
import { FIGMA_ASSETS } from '../../constants/figmaAssets.ts';
import { TICKET_CONTEXT_KEY } from './ticket/ticketFields.ts';
import { resolveTicketDesignConfig } from './ticket/ticketDesign.ts';
import { sizedUrl, isVideoUrl } from '../../services/responsiveImage.ts';
import { logoImageWidth } from './logoSize.ts';
import {
  resolveCampaignEventConfig,
  resolveEventSession,
  reconcileLivePassSessions,
  isDisclaimerChoiceWidget
} from '../../utils/eventDate.ts';
import { parseTimeSlotOptionId, formatIsoDateShort } from '../../../server/src/timeSlotHelpers.ts';
import { useI18n } from '../../i18n/index.ts';
import { formatAccessCode } from '../hub/hubUtils.ts';

const { pick } = useI18n();

const props = defineProps<{
  page: ActivationPage;
  pageIndex: number;
  isSelected: boolean;
  isMiniPreview?: boolean;
  isPdfCapture?: boolean;
  isPhonePreview?: boolean;
}>();

const emit = defineEmits<{
  (e: 'select-page', index: number): void;
}>();

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const injectedContext = inject(TICKET_CONTEXT_KEY, null);
const livePass = inject(LIVE_PASS_KEY, null);

const isEditorDark = computed(() => themeStore.isDark);
const design = computed(() => resolveTicketDesignConfig(props.page));
const isDarkTicket = computed(() => design.value.theme === 'dark');

const allWidgets = computed(() => editorStore.pages.flatMap(p => p.widget_tree || []));
const passWidget = computed(() =>
  injectedContext?.passWidget ||
  allWidgets.value.find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass') ||
  null
);
const hasLiveQueue = computed(() =>
  passWidget.value?.type === 'LiveQueuePass'
);

const isVipTicketPass = computed(() =>
  livePass
    ? Boolean(livePass.guestType && livePass.guestType.trim().toLowerCase() !== 'public')
    : (Boolean(passWidget.value?.props?.vipAccessEnabled) && String(passWidget.value?.props?.vipPreviewTier || '').toLowerCase() === 'vip')
);

const vipBannerOverrideUrl = computed(() => {
  const vipBanner = String(passWidget.value?.props?.vipBannerUrl || '').trim();
  return isVipTicketPass.value && vipBanner && !isVideoUrl(vipBanner) ? vipBanner : '';
});

const hasVipBannerOverride = computed(() => Boolean(vipBannerOverrideUrl.value));

const effectiveBannerUrl = computed(() => {
  if (vipBannerOverrideUrl.value) return vipBannerOverrideUrl.value;
  if (design.value.bannerUrl && !isVideoUrl(design.value.bannerUrl)) return design.value.bannerUrl;
  const hero = allWidgets.value.find(
    w => w.type === 'HeroDrop' && w.props?.imageUrl && !w.props?.isSolidSpace && !isVideoUrl(w.props.imageUrl)
  );
  return String(hero?.props?.imageUrl || '');
});

const heroLogoWidget = computed(() =>
  allWidgets.value.find(w => w.type === 'HeroDrop' && w.props?.brandLogoUrl) || null
);

const effectiveLogoUrl = computed(() => {
  if (injectedContext?.logoUrl) return injectedContext.logoUrl;
  const logoOwner =
    heroLogoWidget.value ||
    (passWidget.value?.props?.brandLogoUrl ? passWidget.value : null) ||
    allWidgets.value.find(w => w.props?.brandLogoUrl) ||
    null;
  return String(logoOwner?.props?.brandLogoUrl || '');
});

const effectiveLogoAlign = computed<'left' | 'center' | 'right'>(() => {
  const raw =
    injectedContext?.logoAlign ||
    heroLogoWidget.value?.props?.brandLogoAlign ||
    passWidget.value?.props?.brandLogoAlign ||
    'left';
  return raw === 'center' || raw === 'right' ? raw : 'left';
});

const effectiveLogoHeight = computed<number>(() => {
  if (typeof injectedContext?.logoHeight === 'number' && injectedContext.logoHeight > 0) {
    return Math.min(200, Math.max(5, Math.round(injectedContext.logoHeight)));
  }
  const heroH = Number(heroLogoWidget.value?.props?.brandLogoHeight);
  if (heroLogoWidget.value && Number.isFinite(heroH) && heroH > 0) {
    return Math.min(200, Math.max(5, Math.round(heroH)));
  }
  return design.value.logoHeight;
});

const logoSrc = computed(() => {
  const url = effectiveLogoUrl.value;
  if (!url) return '';
  if (url.startsWith('data:')) return url;
  return sizedUrl(url, logoImageWidth(effectiveLogoHeight.value));
});

const logoInlineStyle = computed(() => {
  const style: Record<string, string> = {
    height: `${effectiveLogoHeight.value}px`
  };
  if (design.value.logoColorMode === 'black' && !injectedContext?.logoIsBlack) {
    style.filter = isDarkTicket.value ? 'brightness(0) invert(1)' : 'brightness(0)';
  }
  return style;
});

const verificationWidget = computed(() =>
  allWidgets.value.find(w => w.type === 'AccessVerification' && !w.isHidden) || null
);

const studioSample = computed(() =>
  verificationWidget.value ? (editorStore.verificationDatabaseSample || {}) : {}
);

const displayGuestName = computed(() =>
  livePass?.guestName || studioSample.value.full_name || 'Sarah Jenkins'
);

const displayGuestType = computed(() => {
  if (livePass?.guestType) return livePass.guestType;
  if (passWidget.value?.props?.vipAccessEnabled) {
    const tier = String(passWidget.value.props?.vipPreviewTier || 'Public').toLowerCase();
    return tier === 'vip' ? (String(passWidget.value.props?.vipLabel || '').trim() || 'VIP') : 'Public';
  }
  return passWidget.value?.props?.guestType || 'VIP';
});

const displayAccessId = computed(() =>
  livePass?.code ? (formatAccessCode(livePass.code) || livePass.code) : '707-K92'
);

const displayVenue = computed(() =>
  passWidget.value?.props?.venue || '707 Event Space'
);

const displayEmail = computed(() => {
  if (livePass) return livePass.email || '';
  if (verificationWidget.value && Object.keys(studioSample.value).length > 0) {
    return studioSample.value.email || '';
  }
  return 'sarah.jenkins@icloud.com';
});

const displayPhone = computed(() =>
  livePass?.phone || studioSample.value.phone || ''
);

const displayVerifiedDetails = computed<Array<{ label: string; value: string }>>(() => {
  if (livePass) {
    return Array.isArray(livePass.extraDetails) ? livePass.extraDetails : [];
  }
  if (!verificationWidget.value?.props?.confirmationEnabled) return [];
  const configured = Array.isArray(verificationWidget.value.props.confirmationFields)
    ? verificationWidget.value.props.confirmationFields.filter((f: any) => f && f.key && f.enabled !== false)
    : [];
  const sample = studioSample.value;
  const contactShownAsPhone = !displayEmail.value && Boolean(displayPhone.value);
  const items: Array<{ label: string; value: string }> = [];
  for (const f of configured) {
    const k = String(f.key);
    const lower = k.toLowerCase();
    if (lower === 'full_name' || lower === 'email') continue;
    if (lower === 'phone' && contactShownAsPhone) continue;
    if (sample[k]) {
      items.push({ label: String(f.label || k), value: sample[k] });
    }
  }
  return items;
});

const displayQueueNumber = computed(() => {
  const raw = livePass?.queueNumber;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return `#${String(raw).padStart(3, '0')}`;
  }
  return '#042';
});

const showQueueBadge = computed(() =>
  hasLiveQueue.value && design.value.showQueueNumber
);

function formatCompactTimeSlotGroups(
  rawSessions: Array<{ id?: string; label?: string; sublabel?: string }>
): Array<{ label: string; sublabel?: string }> | null {
  const byDate = new Map<string, Array<{ startMin: number; label: string; startStr: string }>>();
  for (const s of rawSessions) {
    const parsed = parseTimeSlotOptionId(String(s?.id || ''));
    if (!parsed) continue;
    const startH = String(Math.floor(parsed.startMin / 60)).padStart(2, '0');
    const startM = String(parsed.startMin % 60).padStart(2, '0');
    const arr = byDate.get(parsed.dateIso) || [];
    arr.push({ startMin: parsed.startMin, label: parsed.label, startStr: `${startH}:${startM}` });
    byDate.set(parsed.dateIso, arr);
  }
  if (byDate.size === 0) return null;

  return Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([dateIso, slots]) => {
      const sorted = [...slots].sort((a, b) => a.startMin - b.startMin);
      const dateHeading = formatIsoDateShort(dateIso).toUpperCase();
      const timeSummary = sorted.length <= 2
        ? `${sorted.map(s => s.label).join('  ·  ')} WIB`
        : `${sorted.map(s => s.startStr).join(' · ')} WIB (${sorted.length} slots)`;
      return {
        label: dateHeading,
        sublabel: timeSummary
      };
    });
}

const displaySessions = computed<{ label: string; sublabel?: string }[]>(() => {
  const hasTimeSlotWidget = allWidgets.value.some(
    w => w.type === 'TimeSlotPicker' && !w.isHidden
  );
  const hasChoiceWidget = hasTimeSlotWidget || allWidgets.value.some(
    w => w.type === 'MultipleChoice' && !isDisclaimerChoiceWidget(w) && Array.isArray(w.props?.options) && w.props.options.length > 0
  );
  const campaignEventConfig =
    injectedContext?.eventConfig ||
    resolveCampaignEventConfig(editorStore.pages, props.page, editorStore.currentProject?.event_config);
  const resolvedSession = resolveEventSession({
    eventConfig: campaignEventConfig,
    passWidget: passWidget.value,
    isLiveSubmission: Boolean(livePass)
  });

  if (livePass?.sessions && livePass.sessions.length > 0) {
    const reconciled = reconcileLivePassSessions(livePass.sessions, resolvedSession, hasChoiceWidget);
    const compactSlots = formatCompactTimeSlotGroups(reconciled);
    if (compactSlots) return compactSlots;
    return reconciled.map(s => ({ label: s.label, sublabel: s.sublabel }));
  }
  if (hasTimeSlotWidget) {
    const sampleDate = campaignEventConfig?.startDate || campaignEventConfig?.eventDate || '2026-12-23';
    const sampleCompact = formatCompactTimeSlotGroups([
      { id: `ts_${sampleDate}_1000_1100` },
      { id: `ts_${sampleDate}_1400_1500` }
    ]);
    if (sampleCompact) return sampleCompact;
  }
  const choiceWidget = allWidgets.value.find(
    w => w.type === 'MultipleChoice' && !isDisclaimerChoiceWidget(w) && Array.isArray(w.props?.options) && w.props.options.length > 0
  );
  if (choiceWidget) {
    return choiceWidget.props.options.slice(0, 3).map((o: any) => ({
      label: String(o.label || 'Session Pass'),
      sublabel: o.sublabel ? String(o.sublabel) : undefined
    }));
  }
  if (Array.isArray(passWidget.value?.props?.defaultSessions) && passWidget.value.props.defaultSessions.length > 0) {
    return passWidget.value.props.defaultSessions;
  }
  return [
    { label: resolvedSession.label, sublabel: resolvedSession.sublabel }
  ];
});

const metadataItems = computed(() => {
  const items: Array<{ key: string; label: string; value: string; uppercase?: boolean; fullWidth?: boolean }> = [];
  if (design.value.showGuestName) {
    items.push({ key: 'guestName', label: 'Guest Name', value: displayGuestName.value, uppercase: true });
  }
  if (design.value.showGuestType) {
    items.push({ key: 'guestType', label: 'Guest Type', value: displayGuestType.value });
  }
  if (design.value.showVenue) {
    items.push({ key: 'venue', label: 'Venue', value: displayVenue.value, uppercase: true });
  }
  if (design.value.showAccessId && (!design.value.showQr || items.length % 2 === 1)) {
    items.push({ key: 'accessId', label: 'Access ID', value: displayAccessId.value, uppercase: true });
  }
  if (design.value.showEmail) {
    if (displayEmail.value) {
      items.push({ key: 'email', label: 'Email', value: displayEmail.value, fullWidth: items.length % 2 === 0 });
    } else if (displayPhone.value) {
      items.push({ key: 'phone', label: 'WhatsApp', value: displayPhone.value, fullWidth: items.length % 2 === 0 });
    }
  }
  for (const extra of displayVerifiedDetails.value) {
    items.push({
      key: `extra:${extra.label}`,
      label: extra.label,
      value: extra.value,
      uppercase: true
    });
  }
  return items;
});

const qrDataUrl = ref('');
watch(
  [displayAccessId, isDarkTicket],
  async ([code, dark]) => {
    try {
      qrDataUrl.value = await QRCode.toDataURL(code || '707-K92', {
        margin: 0,
        width: 320,
        errorCorrectionLevel: 'M',
        color: { dark: '#111111', light: dark ? '#FFFFFF' : '#00000000' }
      });
    } catch {
      qrDataUrl.value = '';
    }
  },
  { immediate: true }
);

function selectTicket() {
  if (props.isMiniPreview || props.isPdfCapture || props.isPhonePreview) return;
  emit('select-page', props.pageIndex);
  editorStore.openTicketSidebar();
}
</script>
