<template>
  <!-- Structured Ticket (PDF) Setup Sidebar — Exact Match to EmailSetupSidebar Apple Inspector Rail -->
  <aside
    v-if="isOpen && ticketPage"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Ticket Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[24px] pt-[18px] pb-[14px] shrink-0 w-full">
      <div class="flex items-center gap-2 min-w-0">
        <Ticket class="size-[14.5px] text-black shrink-0 opacity-75" />
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('PDF Ticket', 'Tiket PDF') }}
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

    <!-- Single Scrollable Apple Disclosure Body (Exact 1:1 Spacing with EmailSetupSidebar) -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">

      <!-- 1. APPEARANCE & BRANDING -->
      <InspectorSection :title="pick('Appearance', 'Tampilan')" :summary="design.theme === 'dark' ? pick('Dark', 'Gelap') : pick('Light', 'Terang')" :default-open="true">
        <div class="content-stretch flex flex-col gap-[16px] items-start p-[24px] shrink-0 w-full">
          <!-- Theme Mode: Strictly Light & Dark -->
          <div class="flex flex-col gap-[6px] w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">{{ pick('Preview Theme', 'Tema Pratinjau') }}</p>
              <InfoHint :text="pick('Preview Light or Dark here. Guest PDFs automatically match each guest’s device theme.', 'Pratinjau tema Terang atau Gelap di sini. Tiket PDF tamu otomatis mengikuti tema perangkat mereka.')" />
            </div>
            <div class="grid grid-cols-2 gap-1.5 w-full">
              <button
                type="button"
                @click="patch({ theme: 'light' })"
                :class="design.theme === 'light' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="h-[34px] rounded-[8px] text-[11.5px] font-707 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <Sun class="w-3.5 h-3.5" />
                <span>{{ pick('Light', 'Terang') }}</span>
              </button>
              <button
                type="button"
                @click="patch({ theme: 'dark' })"
                :class="design.theme === 'dark' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="h-[34px] rounded-[8px] text-[11.5px] font-707 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <Moon class="w-3.5 h-3.5" />
                <span>{{ pick('Dark', 'Gelap') }}</span>
              </button>
            </div>
          </div>

          <!-- Pass Title -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">{{ pick('Ticket Title', 'Judul Tiket') }}</p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="design.title"
                @input="patch({ title: ($event.target as HTMLInputElement).value })"
                :placeholder="pick('ACCESS PASS', 'TIKET MASUK')"
                class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase"
              />
              <AiRefineButton
                :text="design.title"
                field-role="ticket title"
                widget-type="TicketPDF"
                :sibling-context="design.badgeLabel"
                @apply="patch({ title: $event })"
              />
            </div>
          </div>

          <!-- Header Badge -->
          <div class="flex flex-col gap-[6px] w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">{{ pick('Top Tag', 'Label Atas') }}</p>
              <InfoHint :text="pick('Small label in the top-right corner of the ticket. Leave empty to hide.', 'Label kecil di pojok kanan atas tiket. Kosongkan jika tidak perlu.')" />
            </div>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="design.badgeLabel"
                @input="patch({ badgeLabel: ($event.target as HTMLInputElement).value })"
                :placeholder="pick('OFFICIAL PASS', 'TIKET RESMI')"
                class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase"
              />
              <AiRefineButton
                :text="design.badgeLabel"
                field-role="badge tag"
                widget-type="TicketPDF"
                :sibling-context="design.title"
                @apply="patch({ badgeLabel: $event })"
              />
            </div>
          </div>

          <!-- Header Banner Toggle + Media Controls -->
          <div class="flex flex-col gap-[10px] w-full pt-2 border-t border-[#f0f0f0]">
            <div class="flex items-center justify-between w-full gap-3">
              <div class="flex flex-col min-w-0">
                <p class="font-707 font-medium text-[12.5px] leading-[16px] text-black">{{ pick('Banner Image', 'Banner Gambar') }}</p>
                <p class="font-707 text-[10.5px] leading-[14px] text-neutral-500 mt-[2px]">{{ pick('Wide banner image at the top of the PDF', 'Gambar banner lebar di bagian atas PDF') }}</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="design.showHeaderBanner"
                @click="patch({ showHeaderBanner: !design.showHeaderBanner })"
                class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none"
                :class="{ 'is-on': design.showHeaderBanner }"
              >
                <span
                  aria-hidden="true"
                  class="apple-glass-switch-thumb h-[17px] w-[17px]"
                  :class="design.showHeaderBanner ? 'translate-x-[18px]' : 'translate-x-0'"
                />
              </button>
            </div>

            <div v-if="design.showHeaderBanner" class="flex flex-col gap-[8px] w-full">
              <div
                v-if="effectiveBannerUrl"
                class="relative w-full h-[86px] rounded-[8px] overflow-hidden border border-black/10 bg-neutral-100"
              >
                <img
                  :src="sizedUrl(effectiveBannerUrl, 640)"
                  :alt="pick('Ticket banner preview', 'Preview banner tiket')"
                  class="w-full h-full object-cover"
                />
                <button
                  v-if="design.bannerUrl"
                  type="button"
                  @click="patch({ bannerUrl: '' })"
                  class="absolute top-1.5 right-1.5 size-[22px] rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                  :title="pick('Use cover image instead', 'Kembalikan ke gambar cover')"
                >
                  <X class="w-3 h-3" />
                </button>
              </div>
              <div class="grid grid-cols-2 gap-1.5 w-full">
                <button
                  type="button"
                  @click="triggerBannerUpload"
                  :disabled="isUploadingBanner"
                  class="apple-glass-btn h-[32px] rounded-[8px] text-[11px] font-707 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Upload class="w-3 h-3" />
                  <span>{{ isUploadingBanner ? pick('Uploading…', 'Mengupload…') : pick('Upload', 'Upload') }}</span>
                </button>
                <button
                  type="button"
                  @click="useCampaignCover"
                  :disabled="!campaignCoverUrl"
                  class="apple-glass-btn h-[32px] rounded-[8px] text-[11px] font-707 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <ImageIcon class="w-3 h-3" />
                  <span>{{ pick('Use Cover', 'Pakai Cover') }}</span>
                </button>
              </div>
              <input
                ref="bannerFileInput"
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleBannerFileChange"
              />
            </div>
          </div>

          <!-- Brand Logo Controls -->
          <div class="flex flex-col gap-[10px] w-full pt-2 border-t border-[#f0f0f0]">
            <div class="flex items-center justify-between w-full gap-3">
              <div class="flex flex-col min-w-0">
                <p class="font-707 font-medium text-[12.5px] leading-[16px] text-black">{{ pick('Brand Logo', 'Logo Brand') }}</p>
                <p class="font-707 text-[10.5px] leading-[14px] text-neutral-500 mt-[2px]">
                  {{ projectBrandLogoUrl ? pick('Synced from your cover banner', 'Otomatis ikut banner utama') : pick('Uses campaign name if no logo is set', 'Pakai nama campaign jika belum ada logo') }}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="design.showBrandLogo"
                @click="patch({ showBrandLogo: !design.showBrandLogo })"
                class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none"
                :class="{ 'is-on': design.showBrandLogo }"
              >
                <span
                  aria-hidden="true"
                  class="apple-glass-switch-thumb h-[17px] w-[17px]"
                  :class="design.showBrandLogo ? 'translate-x-[18px]' : 'translate-x-0'"
                />
              </button>
            </div>

            <template v-if="design.showBrandLogo && projectBrandLogoUrl">
              <!-- Logo Color Mode -->
              <div class="grid grid-cols-2 gap-1.5 w-full">
                <button
                  type="button"
                  @click="patch({ logoColorMode: 'normal' })"
                  :class="design.logoColorMode === 'normal' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="h-[32px] rounded-[8px] text-[11px] font-707 flex items-center justify-center cursor-pointer transition-all"
                >
                  {{ pick('Original', 'Asli') }}
                </button>
                <button
                  type="button"
                  @click="patch({ logoColorMode: 'black' })"
                  :class="design.logoColorMode === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="h-[32px] rounded-[8px] text-[11px] font-707 flex items-center justify-center cursor-pointer transition-all"
                >
                  {{ design.theme === 'dark' ? pick('Pure White', 'Putih Pekat') : pick('Pure Black', 'Hitam Pekat') }}
                </button>
              </div>

              <!-- Logo Height & Alignment Sync Info (Follows Hero Banner Global Setting) -->
              <div
                v-if="hasHeroLogoSetting"
                class="flex items-center justify-between w-full px-3 py-2 rounded-[8px] bg-black/[0.035] border border-black/[0.06]"
              >
                <span class="font-707 text-[11px] text-neutral-600">{{ pick('Synced with cover banner', 'Ikut banner utama') }}</span>
                <span class="font-707 text-[11px] font-medium text-black tabular-nums">
                  {{ syncedHeroLogoHeight }}px · {{ syncedHeroLogoAlignLabel }}
                </span>
              </div>
              <div v-else class="flex flex-col gap-[6px] w-full pt-1">
                <div class="flex items-center justify-between w-full">
                  <span class="font-707 text-[11.5px] font-medium text-neutral-700">{{ pick('Logo Size', 'Ukuran Logo') }}</span>
                  <span class="font-707 text-[11.5px] text-black tabular-nums">{{ design.logoHeight }}px</span>
                </div>
                <StudioRangeSlider
                  :model-value="design.logoHeight"
                  :min="5"
                  :max="64"
                  :step="1"
                  :aria-label="pick('Ticket logo size', 'Ukuran logo tiket')"
                  @update:model-value="(val) => patch({ logoHeight: val })"
                />
              </div>
            </template>
          </div>
        </div>
      </InspectorSection>

      <!-- 2. TICKET FIELDS -->
      <InspectorSection :title="pick('Shown on Ticket', 'Info di Tiket')" :summary="pick('{count} shown', '{count} tampil', { count: enabledFieldCount })" :default-open="true">
        <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
          <div
            v-for="field in visibleFieldToggles"
            :key="field.key"
            class="flex items-center justify-between w-full gap-3"
          >
            <div class="flex flex-col min-w-0">
              <p class="font-707 font-medium text-[12.5px] leading-[16px] text-black">{{ field.label }}</p>
              <p class="font-707 text-[10.5px] leading-[14px] text-neutral-500 mt-[2px]">{{ field.hint }}</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="Boolean(design[field.key])"
              @click="patch({ [field.key]: !design[field.key] })"
              class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none"
              :class="{ 'is-on': Boolean(design[field.key]) }"
            >
              <span
                aria-hidden="true"
                class="apple-glass-switch-thumb h-[17px] w-[17px]"
                :class="design[field.key] ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>
        </div>
      </InspectorSection>

      <!-- 3. FOOTER & EXPORT -->
      <InspectorSection :title="pick('Footer & Sample PDF', 'Catatan & Contoh PDF')" :default-open="false">
        <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-neutral-700">{{ pick('Footer Note', 'Catatan Bawah') }}</p>
            <div class="relative w-full">
              <textarea
                rows="2"
                :value="design.footerNote || ''"
                @input="patch({ footerNote: ($event.target as HTMLTextAreaElement).value })"
                :placeholder="pick('Show this ticket at the entrance for check-in.', 'Tunjukkan tiket ini di pintu masuk untuk check-in.')"
                class="w-full p-[12px] pr-[34px] rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12.5px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-none leading-[1.45]"
              />
              <AiRefineButton
                :text="design.footerNote"
                field-role="ticket footer note"
                widget-type="TicketPDF"
                :sibling-context="design.title"
                :multiline="true"
                @apply="patch({ footerNote: $event })"
              />
            </div>
          </div>

          <button
            type="button"
            @click="downloadSample"
            :disabled="isDownloadingSample"
            class="apple-glass-btn-dark h-[36px] w-full rounded-[8px] text-[12px] font-707 font-medium flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            <Download class="w-3.5 h-3.5" />
            <span>{{ isDownloadingSample ? pick('Building Sample PDF…', 'Membuat Contoh PDF…') : pick('Download Sample PDF', 'Unduh Contoh PDF') }}</span>
          </button>

          <button
            type="button"
            @click="editorStore.removeTicketPage()"
            class="h-[32px] w-full rounded-[8px] text-[11.5px] font-707 text-red-600 hover:bg-red-500/10 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Trash2 class="w-3.5 h-3.5" />
            <span>{{ pick('Remove PDF Ticket', 'Hapus Tiket PDF') }}</span>
          </button>
        </div>
      </InspectorSection>

      <!-- Distinct RULES Group (Always Last Section, Monochrome 707 Tokens) -->
      <div v-if="editorStore.currentProjectId && !editorStore.isTemplateMode" class="w-full px-[24px] mt-[24px] pt-[12px] pb-[12px] flex flex-col gap-3">
        <div class="inspector-group-header pb-[10px] mb-[6px] flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-black">
            <SlidersHorizontal class="size-[13px] text-black/75" />
            <span>{{ pick('Rules', 'Aturan') }}</span>
          </span>
        </div>

        <button
          type="button"
          @click="editorStore.openCampaignRules('door')"
          class="w-full px-3 py-2.5 rounded-[12px] border border-black/[0.09] bg-black/[0.03] hover:bg-black/[0.06] flex items-center justify-between gap-2 transition-colors cursor-pointer text-left"
        >
          <div class="flex items-center gap-2 min-w-0">
            <SlidersHorizontal class="size-[14px] shrink-0 text-[#111111]" />
            <div class="flex flex-col min-w-0 gap-0.5">
              <span class="font-sans text-[12px] leading-[15px] font-medium text-[#111111]">
                {{ pick('Door Check-In & Queue', 'Check-In Pintu & Antrean') }}
              </span>
              <span class="font-sans text-[10.5px] leading-[14px] text-neutral-600">
                {{ pick('Pass entry mode, room limit & queue numbers', 'Aturan masuk tiket, batas ruangan & nomor antrean') }}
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
import { Ticket, X, Sun, Moon, Upload, Image as ImageIcon, Download, Trash2, SlidersHorizontal, ArrowRight } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import type { TicketDesignConfig } from '../../types/editor.ts';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import InfoHint from '../common/InfoHint.vue';
import StudioRangeSlider from '../common/StudioRangeSlider.vue';
import { resolveTicketDesign, resolveTicketDesignConfig } from './ticket/ticketDesign.ts';
import { renderTicketPdf } from './ticket/ticketPdf.ts';
import { sizedUrl } from '../../services/responsiveImage.ts';
import { uploadMediaDirectly } from '../../services/mediaService.ts';
import { useI18n } from '../../i18n/index.ts';

defineProps<{ isOpen: boolean }>();
defineEmits<{ (e: 'close'): void }>();

const editorStore = useEditorStore();
const { pick } = useI18n();
const bannerFileInput = ref<HTMLInputElement | null>(null);
const isUploadingBanner = ref(false);
const isDownloadingSample = ref(false);

const ticketPage = computed(() =>
  editorStore.pages.find(p => p.kind === 'ticket') || null
);

const design = computed(() => resolveTicketDesignConfig(ticketPage.value));

const allWidgets = computed(() => editorStore.pages.flatMap(p => p.widget_tree || []));
const hasLiveQueue = computed(() => allWidgets.value.some(w => w.type === 'LiveQueuePass'));

const heroLogoWidget = computed(() =>
  allWidgets.value.find(w => w.type === 'HeroDrop' && w.props?.brandLogoUrl) || null
);

const hasHeroLogoSetting = computed(() => Boolean(heroLogoWidget.value));

const syncedHeroLogoAlign = computed(() => {
  const raw = heroLogoWidget.value?.props?.brandLogoAlign;
  return raw === 'center' || raw === 'right' ? raw : 'left';
});

const syncedHeroLogoAlignLabel = computed(() => {
  if (syncedHeroLogoAlign.value === 'center') return pick('Center', 'Tengah');
  if (syncedHeroLogoAlign.value === 'right') return pick('Right', 'Kanan');
  return pick('Left', 'Kiri');
});

const syncedHeroLogoHeight = computed(() => {
  const h = Number(heroLogoWidget.value?.props?.brandLogoHeight);
  return Number.isFinite(h) && h > 0 ? Math.min(200, Math.max(5, Math.round(h))) : 48;
});

const projectBrandLogoUrl = computed(() => {
  if (heroLogoWidget.value?.props?.brandLogoUrl) return String(heroLogoWidget.value.props.brandLogoUrl);
  const pass = allWidgets.value.find(w => (w.type === 'GuestEPass' || w.type === 'LiveQueuePass') && w.props?.brandLogoUrl);
  if (pass?.props?.brandLogoUrl) return String(pass.props.brandLogoUrl);
  const anyLogo = allWidgets.value.find(w => w.props?.brandLogoUrl);
  return String(anyLogo?.props?.brandLogoUrl || '');
});

const campaignCoverUrl = computed(() => {
  const hero = allWidgets.value.find(w => w.type === 'HeroDrop' && w.props?.imageUrl && !w.props?.isSolidSpace);
  return String(hero?.props?.imageUrl || '');
});

const effectiveBannerUrl = computed(() => design.value.bannerUrl || campaignCoverUrl.value);

type BooleanFieldKey =
  | 'showQr'
  | 'showGuestName'
  | 'showGuestType'
  | 'showAccessId'
  | 'showVenue'
  | 'showEmail'
  | 'showSessions'
  | 'showQueueNumber';

const visibleFieldToggles = computed<Array<{ key: BooleanFieldKey; label: string; hint: string }>>(() => {
  const list: Array<{ key: BooleanFieldKey; label: string; hint: string }> = [
    { key: 'showQr', label: pick('QR Code', 'Kode QR'), hint: pick('Scannable check-in QR code', 'Kode QR untuk scan di pintu masuk') },
    { key: 'showGuestName', label: pick('Guest Name', 'Nama Tamu'), hint: pick('Full name from registration', 'Nama lengkap dari formulir daftar') },
    { key: 'showGuestType', label: pick('Guest Type', 'Tipe Tamu'), hint: pick('Tier label (e.g. VIP, Public)', 'Label tier (mis. VIP, Umum)') },
    { key: 'showAccessId', label: 'Access ID', hint: pick('Unique check-in code (e.g. 707-K92)', 'Kode unik check-in (mis. 707-K92)') },
    { key: 'showVenue', label: pick('Venue', 'Lokasi Acara'), hint: pick('Synced from your QR Pass venue', 'Otomatis ikut lokasi di Tiket QR') },
    { key: 'showEmail', label: 'Email', hint: pick('Guest email address', 'Alamat email tamu') },
    { key: 'showSessions', label: pick('Valid For', 'Berlaku Untuk'), hint: pick('Selected dates or pass options', 'Tanggal atau sesi yang dipilih tamu') }
  ];
  if (hasLiveQueue.value) {
    list.splice(1, 0, { key: 'showQueueNumber', label: pick('Queue Number', 'Nomor Antrean'), hint: pick('Live queue badge (e.g. #042)', 'Label nomor antrean (mis. #042)') });
  }
  return list;
});

const enabledFieldCount = computed(() =>
  visibleFieldToggles.value.filter(f => Boolean(design.value[f.key])).length
);

function patch(updates: Partial<TicketDesignConfig>) {
  editorStore.updateTicketDesign(updates);
}

function useCampaignCover() {
  if (!campaignCoverUrl.value) return;
  patch({ showHeaderBanner: true, bannerUrl: campaignCoverUrl.value });
}

function triggerBannerUpload() {
  bannerFileInput.value?.click();
}

async function handleBannerFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  isUploadingBanner.value = true;
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const uploaded = await uploadMediaDirectly({
      dataUrl,
      title: file.name,
      filename: file.name,
      category: 'Photos'
    });
    const url = uploaded?.url || dataUrl;
    patch({ showHeaderBanner: true, bannerUrl: url });
    editorStore.showToast(pick('Ticket banner updated.', 'Banner tiket diperbarui.'));
  } catch (err) {
    console.error('[TicketSetupSidebar] Banner upload failed:', err);
    editorStore.showToast(pick('Could not upload ticket banner.', 'Gagal mengupload banner tiket.'));
  } finally {
    isUploadingBanner.value = false;
    input.value = '';
  }
}

async function downloadSample() {
  if (isDownloadingSample.value) return;
  isDownloadingSample.value = true;
  const actId = editorStore.startActivity(pick('Generating sample PDF…', 'Membuat contoh PDF…'), { id: 'ticket-sample-pdf' });
  try {
    const { page, context } = resolveTicketDesign(
      editorStore.pages,
      editorStore.projectTitle || '707 Activation',
      editorStore.currentPage?.brand_slug || ''
    );
    await renderTicketPdf({
      page,
      context,
      fileName: `${(editorStore.projectTitle || '707-ticket').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-sample`,
      isSample: true
    });
    editorStore.finishActivity(actId, pick('Sample PDF ready', 'Contoh PDF siap'));
  } catch (err) {
    console.error('[TicketSetupSidebar] Sample PDF failed:', err);
    editorStore.failActivity(actId);
    editorStore.showToast(pick('Could not create sample PDF right now.', 'Belum bisa membuat contoh PDF saat ini.'));
  } finally {
    isDownloadingSample.value = false;
  }
}
</script>
