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
          {{ pick('Email Templates', 'Template Email') }}
        </p>
      </div>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press"
        :title="pick('Close', 'Tutup')"
        :aria-label="pick('Close', 'Tutup')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Single Scrollable Apple Disclosure Body (Matches All Other Editor Inspectors) -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">

      <!-- 1. Email Stage & Active Toggle (Open by default) -->
      <InspectorSection :title="pick('Email Content', 'Isi Email')" :summary="isCurrentVariantEnabled ? currentShortLabel : pick('{name} · Off', '{name} · Mati', { name: currentShortLabel })" :default-open="true">
        <!-- Stage Picker + Per-Stage Active Toggle -->
        <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">{{ pick('Email Type', 'Jenis Email') }}</p>
            <InfoHint :text="pick('Pick an email type and turn it on or off for your guests.', 'Pilih jenis email dan aktifkan atau matikan pengirimannya untuk tamu.')" />
          </div>
          <div class="grid grid-cols-2 gap-1.5 w-full">
            <button
              v-for="v in studioVariants"
              :key="v.key"
              type="button"
              @click="editorStore.setActiveEmailVariant(v.key)"
              :class="activeVariant === v.key ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="h-[32px] rounded-[8px] text-[10.5px] font-707 flex items-center justify-start gap-1.5 text-left px-2.5 cursor-pointer transition-all truncate"
              :aria-pressed="activeVariant === v.key"
            >
              <span
                class="size-[5.5px] rounded-full shrink-0"
                :class="isVariantEnabled(v.key)
                  ? 'bg-[#0D72CB]'
                  : (activeVariant === v.key ? 'bg-white/35' : 'bg-black/20')"
              />
              <span class="truncate">{{ variantShortLabel(v) }}</span>
            </button>
          </div>

          <!-- Per-Stage Active Toggle Switch -->
          <div class="flex items-center justify-between w-full pt-1">
            <div class="flex flex-col min-w-0 pr-2">
              <p class="font-707 font-medium text-[12.5px] leading-[16px] text-black">
                {{ pick('Send {name} Email', 'Kirim Email {name}', { name: currentShortLabel }) }}
              </p>
              <p class="font-707 text-[10.5px] leading-[14px] text-neutral-500 mt-[2px]">
                {{ isCurrentVariantEnabled ? variantTriggerHint(currentVariantMeta) : pick('Off — guests will not receive this email.', 'Mati — tamu tidak akan menerima email ini.') }}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="isCurrentVariantEnabled"
              @click="patchTemplate({ enabled: !isCurrentVariantEnabled })"
              class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none"
              :class="{ 'is-on': isCurrentVariantEnabled }"
              :title="isCurrentVariantEnabled ? pick('Turn off this email', 'Matikan email ini') : pick('Turn on this email', 'Aktifkan email ini')"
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
            <template v-if="isId">
              Email ini sedang mati. Aktifkan <span class="font-medium text-black">Kirim Email {{ currentShortLabel }}</span> di atas untuk edit subjek, banner, dan isi pesannya.
            </template>
            <template v-else>
              This email is currently off. Turn on <span class="font-medium text-black">Send {{ currentShortLabel }} Email</span> above to edit its subject, banner, and message.
            </template>
          </p>
        </div>

        <!-- Subject, Headline, Body & Footer Inputs (Only when this stage is active) -->
        <div v-else class="content-stretch flex flex-col gap-[16px] items-start p-[24px] shrink-0 w-full">
          <!-- Subject Line -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              {{ pick('Subject Line', 'Subjek Email') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="activeTemplate.subject"
                @input="patchTemplate({ subject: ($event.target as HTMLInputElement).value })"
                :placeholder="pick('Your ticket for {{campaign}}', 'Tiket kamu untuk {{campaign}}')"
                class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
              />
              <AiRefineButton
                :text="activeTemplate.subject"
                field-role="email subject"
                widget-type="GuestEmail"
                :sibling-context="activeTemplate.heading"
                @apply="patchTemplate({ subject: $event })"
              />
            </div>
          </div>

          <!-- Email Headline -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              {{ pick('Heading', 'Judul') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="activeTemplate.heading"
                @input="patchTemplate({ heading: ($event.target as HTMLInputElement).value })"
                :placeholder="pick('Your ticket', 'Tiket kamu')"
                class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
              />
              <AiRefineButton
                :text="activeTemplate.heading"
                field-role="email heading"
                widget-type="GuestEmail"
                :sibling-context="activeTemplate.subject"
                @apply="patchTemplate({ heading: $event })"
              />
            </div>
          </div>

          <!-- Message Body -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              {{ pick('Message', 'Isi Pesan') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[96px] p-[10px] rounded-[8px] w-full bg-white transition-colors">
              <textarea
                rows="4"
                :value="activeTemplate.body"
                @input="patchTemplate({ body: ($event.target as HTMLTextAreaElement).value })"
                :placeholder="pick('Write your message to guests...', 'Tulis pesan untuk tamu...')"
                class="w-full pr-[30px] text-[12.5px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-y leading-[18px]"
              />
              <AiRefineButton
                :text="activeTemplate.body"
                field-role="email message body"
                widget-type="GuestEmail"
                :sibling-context="activeTemplate.heading"
                :multiline="true"
                @apply="patchTemplate({ body: $event })"
              />
            </div>

            <!-- Dynamic Variable Pills -->
            <div class="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                v-for="v in EMAIL_VARIABLE_TOKENS"
                :key="v.key"
                type="button"
                @click="appendTokenToBody(v.token)"
                class="apple-glass-btn h-[26px] px-2.5 rounded-[6px] text-[10.5px] font-707 font-medium cursor-pointer transition-all"
                :title="pick('Insert {token}', 'Sisipkan {token}', { token: v.token })"
              >
                + {{ tokenLabel(v.key, v.label) }}
              </button>
              <InfoHint
                :text="pick('Click a chip to insert it. It automatically fills in each guest’s real details when sent.', 'Klik chip untuk menyisipkan. Akan otomatis terisi data asli masing-masing tamu saat dikirim.')"
              />
            </div>
          </div>

          <!-- Footer Note -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">
              {{ pick('Footer Note', 'Catatan Bawah') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="activeTemplate.footer || ''"
                @input="patchTemplate({ footer: ($event.target as HTMLInputElement).value })"
                :placeholder="pick('Keep this email. Your ticket is attached as a PDF.', 'Simpan email ini. Tiket kamu terlampir dalam bentuk PDF.')"
                class="w-full pr-[30px] text-[12.5px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
              />
              <AiRefineButton
                :text="activeTemplate.footer"
                field-role="email footer note"
                widget-type="Email"
                :sibling-context="activeTemplate.subject"
                @apply="patchTemplate({ footer: $event })"
              />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 2. Header Banner Image -->
      <InspectorSection v-if="isCurrentVariantEnabled" :title="pick('Banner Image', 'Banner Gambar')" :summary="activeTemplate.bannerUrl ? pick('Added', 'Ada') : pick('None', 'Kosong')" :default-open="false">
        <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] shrink-0 w-full">
          <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">{{ pick('Banner Image', 'Banner Gambar') }}</p>
              <InfoHint :text="pick('Optional image shown at the top of this email.', 'Gambar opsional yang muncul di bagian atas email ini.')" />
            </div>
            <button
              v-if="activeTemplate.bannerUrl"
              type="button"
              @click="patchTemplate({ bannerUrl: '' })"
              class="font-707 text-[11px] font-medium text-rose-500 hover:text-rose-600 cursor-pointer"
            >
              {{ pick('Remove', 'Hapus') }}
            </button>
          </div>

          <div
            v-if="activeTemplate.bannerUrl"
            class="relative w-full h-[104px] rounded-[8px] overflow-hidden border-[0.5px] border-neutral-200 bg-neutral-50"
          >
            <img
              :src="sizedUrl(activeTemplate.bannerUrl, 480)"
              :alt="pick('Email banner image', 'Gambar banner email')"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="grid grid-cols-2 gap-1.5 w-full">
            <label
              class="apple-glass-btn h-[34px] px-2.5 rounded-[8px] text-[11.5px] font-707 font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>{{ isUploadingBanner ? pick('Uploading…', 'Mengupload…') : pick('Upload', 'Upload') }}</span>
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
              :title="pick('Use the cover image from Page 1', 'Pakai gambar cover dari Halaman 1')"
            >
              <ImageIcon class="w-3.5 h-3.5" />
              <span>{{ pick('Use Cover', 'Pakai Cover') }}</span>
            </button>
          </div>
        </div>
      </InspectorSection>

      <!-- 3. Live Pass CTA Button (Ticket & Pass / Turn Ready) -->
      <InspectorSection
        v-if="isCurrentVariantEnabled && currentVariantMeta.showCtaAndPdf"
        :title="pick('Action Button', 'Tombol Aksi')"
        :summary="activeTemplate.includeLiveTrackingButton !== false ? pick('Shown', 'Tampil') : pick('Hidden', 'Sembunyi')"
        :default-open="false"
      >
        <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
          <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Show Action Button', 'Tampilkan Tombol') }}
              </p>
              <InfoHint :text="pick('Adds a button taking guests straight to their QR pass or live queue.', 'Tambahkan tombol agar tamu bisa langsung buka tiket QR atau antrean mereka.')" />
            </div>

            <!-- Exact Native Apple Liquid Glass Toggle Switch -->
            <button
              type="button"
              role="switch"
              :aria-checked="activeTemplate.includeLiveTrackingButton !== false"
              @click="patchTemplate({ includeLiveTrackingButton: activeTemplate.includeLiveTrackingButton === false })"
              class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
              :class="{ 'is-on': activeTemplate.includeLiveTrackingButton !== false }"
              :title="pick('Toggle action button', 'Aktifkan/matikan tombol aksi')"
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
              {{ pick('Button Label', 'Label Tombol') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="activeTemplate.liveTrackingButtonLabel || ''"
                @input="patchTemplate({ liveTrackingButtonLabel: ($event.target as HTMLInputElement).value })"
                :placeholder="activeVariant === 'ready' ? pick('VIEW LIVE QUEUE', 'LIHAT ANTREAN') : pick('VIEW QR PASS', 'LIHAT TIKET QR')"
                class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase tracking-tight"
              />
              <AiRefineButton
                :text="activeTemplate.liveTrackingButtonLabel"
                field-role="email button"
                widget-type="Email"
                :sibling-context="activeTemplate.heading || activeTemplate.subject"
                @apply="patchTemplate({ liveTrackingButtonLabel: $event })"
              />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 4. Delivery & Actions -->
      <InspectorSection :title="pick('Sending & Reset', 'Pengiriman & Reset')" :default-open="false">
        <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] shrink-0 w-full">
          <p class="font-707 text-[11.5px] leading-[16px] text-neutral-500">
            {{ pick('Your email design saves automatically. Configure auto-send channels, WhatsApp copy & event reminders below.', 'Desain email tersimpan otomatis. Atur saluran kirim, pesan WhatsApp & pengingat acara di bawah.') }}
          </p>

          <button
            type="button"
            @click="resetCurrentVariant"
            class="apple-glass-btn w-full h-[36px] rounded-[8px] font-707 font-medium text-[12px] flex items-center justify-center cursor-pointer transition-all"
          >
            {{ pick('Reset {name} to Default', 'Reset {name} ke Awal', { name: currentShortLabel }) }}
          </button>

          <button
            type="button"
            @click="handleRemoveEmailPage"
            class="apple-glass-btn w-full h-[36px] rounded-[8px] font-707 font-medium text-[12px] !text-rose-600 flex items-center justify-center cursor-pointer transition-all"
          >
            {{ pick('Remove Email Templates', 'Hapus Template Email') }}
          </button>
        </div>
      </InspectorSection>

      <!-- Distinct RULES Group (Always Last Section, Monochrome 707 Tokens) -->
      <div v-if="editorStore.currentProjectId && !editorStore.isTemplateMode" class="w-full px-[16px] pt-[12px] pb-[6px] flex flex-col gap-2">
        <div class="pt-[10px] border-t-[0.5px] border-black/[0.08] flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold tracking-normal text-[#111111]">
            <SlidersHorizontal class="size-[11.5px] text-black/65" />
            <span>{{ pick('Rules', 'Aturan') }}</span>
          </span>
        </div>

        <button
          type="button"
          @click="editorStore.openCampaignRules('notifications')"
          class="w-full px-3 py-2.5 rounded-[12px] border border-black/[0.09] bg-black/[0.03] hover:bg-black/[0.06] flex items-center justify-between gap-2 transition-colors cursor-pointer text-left"
        >
          <div class="flex items-center gap-2 min-w-0">
            <SlidersHorizontal class="size-[14px] shrink-0 text-[#111111]" />
            <div class="flex flex-col min-w-0 gap-0.5">
              <span class="font-sans text-[12px] leading-[15px] font-medium text-[#111111]">
                {{ pick('Delivery Channels & WhatsApp', 'Saluran Kirim & WhatsApp') }}
              </span>
              <span class="font-sans text-[10.5px] leading-[14px] text-neutral-600">
                {{ pick('Toggle email/WhatsApp, edit WA messages & set reminders', 'Aktifkan email/WA, edit pesan WA & atur pengingat') }}
              </span>
            </div>
          </div>
          <ArrowRight class="size-[13.5px] shrink-0 text-neutral-400" />
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { Mail, X, Upload, Image as ImageIcon, SlidersHorizontal, ArrowRight } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { uploadMediaDirectly } from '../../services/mediaService.ts';
import { sizedUrl } from '../../services/responsiveImage.ts';
import { useI18n } from '../../i18n/index.ts';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import InfoHint from '../common/InfoHint.vue';
import type { EmailTemplateDesign, EmailTemplateVariantKey } from '../../types/editor.ts';
import {
  DEFAULT_EMAIL_DESIGN,
  EMAIL_VARIABLE_TOKENS,
  getAllStudioEmailVariants,
  resolveEmailDesign,
  getEmailVariantTemplate,
  type EmailVariantMeta
} from '../../utils/emailDesign.ts';

defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick, isId } = useI18n();
const isUploadingBanner = ref(false);

const emailPage = computed(() => {
  if (editorStore.currentPage?.kind === 'email') return editorStore.currentPage;
  return editorStore.pages.find(p => p.kind === 'email') || null;
});

const studioVariants = computed(() =>
  getAllStudioEmailVariants(editorStore.pages, editorStore.campaignGoal)
);

const emailDesign = computed(() => resolveEmailDesign(emailPage.value));
const activeVariant = computed<EmailTemplateVariantKey>(() => {
  const raw = emailDesign.value.activeVariant || 'pass';
  return studioVariants.value.some(v => v.key === raw)
    ? raw
    : studioVariants.value[0].key;
});
const currentVariantMeta = computed(
  () => studioVariants.value.find(v => v.key === activeVariant.value) || studioVariants.value[0]
);
const activeTemplate = computed(() =>
  getEmailVariantTemplate(emailDesign.value, activeVariant.value)
);

function variantShortLabel(meta: EmailVariantMeta): string {
  switch (meta.key) {
    case 'pass':
      return meta.shortLabel === 'Confirmation'
        ? pick('Confirmation', 'Konfirmasi')
        : pick('Ticket & Pass', 'Tiket QR');
    case 'applicationReceived':
      return pick('Received', 'Pendaftaran Masuk');
    case 'declined':
      return pick('Not Selected', 'Belum Terpilih');
    case 'waitlist':
      return pick('Waitlist', 'Daftar Tunggu');
    case 'promoted':
      return pick('Spot Opened', 'Dapat Slot');
    case 'ready':
      return pick('Turn Ready', 'Giliran Masuk');
    case 'reminder':
      return pick('Reminder', 'Pengingat');
    default:
      return meta.shortLabel;
  }
}

function variantTriggerHint(meta: EmailVariantMeta): string {
  switch (meta.key) {
    case 'pass':
      return meta.shortLabel === 'Confirmation'
        ? pick('Sent automatically when a guest submits the form.', 'Terkirim otomatis saat tamu selesai isi formulir.')
        : pick('Sent automatically when a guest registers or gets approved.', 'Terkirim otomatis saat tamu daftar atau disetujui.');
    case 'applicationReceived':
      return pick('Sent right away for approval-based campaigns.', 'Langsung terkirim untuk campaign dengan kurasi tamu.');
    case 'declined':
      return pick('Sent politely if an applicant is not selected.', 'Terkirim sopan jika pendaftar belum terpilih.');
    case 'waitlist':
      return pick('Sent when slots are full and a guest joins the waitlist.', 'Terkirim saat kuota penuh dan tamu masuk daftar tunggu.');
    case 'promoted':
      return pick('Sent with their QR pass when a spot opens up.', 'Terkirim bersama tiket QR saat ada slot kosong.');
    case 'ready':
      return pick('Sent when a guest in queue is called to enter.', 'Terkirim saat giliran tamu di antrean dipanggil masuk.');
    case 'reminder':
      return pick('Sent before the event with their QR pass attached.', 'Terkirim sebelum acara dengan tiket QR terlampir.');
    default:
      return meta.triggerHint;
  }
}

function tokenLabel(key: string, fallback: string): string {
  if (key === 'name') return pick('Guest Name', 'Nama Tamu');
  if (key === 'campaign') return pick('Campaign', 'Nama Acara');
  if (key === 'queue_number') return pick('Queue #', 'No. Antrean');
  if (key === 'access_id') return 'Access ID';
  return fallback;
}

const currentShortLabel = computed(() => variantShortLabel(currentVariantMeta.value));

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
  editorStore.showToast(
    pick('Reset {name} email to default.', 'Email {name} dikembalikan ke awal.', { name: currentShortLabel.value })
  );
}

function handleRemoveEmailPage() {
  editorStore.removeEmailPage();
  emit('close');
}
</script>
