<template>
  <!-- Pixelmator Pro Floating Apple Liquid Glass Media Panel -->
  <aside 
    v-if="isOpen"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-left max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[84vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    :class="isDark ? 'is-dark' : ''"
    data-node-id="171:5023"
    data-name="Media Gallery Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div
      class="sm:hidden w-10 h-1 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center"
      :class="isDark ? 'bg-white/25' : 'bg-black/20'"
    />

    <!-- Compact Pixelmator Single-Row Top Bar -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[10px] shrink-0 w-full" data-node-id="171:5025">
      <span
        class="inline-flex items-center h-[22px] px-[8px] rounded-full text-[10.5px] font-medium border-[0.5px] shrink-0"
        :class="isDark
          ? 'bg-white/[0.07] border-white/[0.12] text-[#d4d4d8]'
          : 'bg-black/[0.05] border-black/[0.08] text-[#525252]'"
      >
        {{ filteredMedia.length }}
      </span>

      <p
        class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] whitespace-nowrap"
        :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
        data-node-id="171:5026"
      >
        {{ pick('Media Gallery', 'Galeri Media') }}
      </p>

      <button 
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press"
        :class="isDark ? 'is-dark' : ''"
        :title="pick('Close media gallery', 'Tutup galeri media')"
        :aria-label="pick('Close media gallery', 'Tutup galeri media')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Search + Category Chips Toolbar -->
    <div
      class="flex flex-col gap-[9px] px-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px]"
      :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'"
    >
      <div
        class="editor-drawer-search flex items-center gap-[7px] h-[32px] px-[10px] rounded-[10px] w-full"
        :class="isDark ? 'is-dark' : ''"
      >
        <Search class="w-[13px] h-[13px] shrink-0 opacity-50" />
        <input
          v-model="mediaSearch"
          type="text"
          :placeholder="pick('Search photos, videos & logos…', 'Cari foto, video & logo…')"
          class="flex-1 min-w-0 bg-transparent text-[12px] font-normal outline-none border-none"
          :class="isDark ? 'text-[#f5f5f5] placeholder:text-white/35' : 'text-[#111111] placeholder:text-black/35'"
        />
        <button
          v-if="mediaSearch"
          type="button"
          @click="mediaSearch = ''"
          class="size-[16px] rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
          :aria-label="pick('Clear search', 'Hapus pencarian')"
        >
          <X class="w-[11px] h-[11px]" />
        </button>
      </div>

      <div class="flex gap-[5px] items-center overflow-x-auto -mx-[14px] px-[14px] w-[calc(100%+28px)] no-scrollbar">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          @click="activeCategory = cat"
          class="editor-drawer-pill !h-[24px] !px-[10px] !text-[11px] apple-press"
          :class="[isDark ? 'is-dark' : '', activeCategory === cat ? 'is-active' : '']"
        >
          {{ formatCategoryLabel(cat) }}
        </button>
      </div>
    </div>

    <!-- Scrollable Assets Body -->
    <div class="flex-1 overflow-y-auto px-[14px] py-[12px] flex flex-col gap-[10px] w-full no-scrollbar">
      <!-- Sub-toolbar: Section label + Multi-Select Controls -->
      <div class="flex items-center justify-between gap-2 w-full px-[2px]">
        <span
          class="font-sans font-medium text-[11px] uppercase tracking-[0.05em] truncate"
          :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
        >
          {{ activeCategory === 'All' ? pick('All Media', 'Semua Media') : formatCategoryLabel(activeCategory) }}
        </span>
        <div v-if="!selectMode" class="flex items-center gap-1.5 shrink-0">
          <button
            v-if="filteredMedia.length"
            type="button"
            @click="enterSelectMode"
            class="editor-drawer-pill !h-[22px] !px-[9px] !text-[10.5px] apple-press"
            :class="isDark ? 'is-dark' : ''"
            :title="pick('Select multiple files to delete', 'Pilih beberapa file untuk dihapus')"
          >
            {{ pick('Select', 'Pilih') }}
          </button>
        </div>
        <div v-else class="flex items-center gap-1 shrink-0">
          <button
            type="button"
            @click="toggleSelectAll"
            class="h-[22px] px-2 rounded-full text-[10.5px] font-sans font-medium cursor-pointer transition-colors"
            :class="isDark ? 'text-[#a3a3a3] hover:text-white hover:bg-white/[0.08]' : 'text-neutral-600 hover:text-black hover:bg-black/5'"
          >
            {{ allSelected ? pick('Clear', 'Kosongkan') : pick('All', 'Semua') }}
          </button>
          <button
            type="button"
            :disabled="!selectedIds.size || isDeleting"
            @click="deleteSelected"
            :title="pick('Delete selected images', 'Hapus gambar yang dipilih')"
            class="h-[22px] px-2 rounded-full text-[10.5px] font-sans font-medium text-white bg-[#9b0707] hover:bg-[#7f0606] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 transition-colors"
          >
            <Trash2 class="size-2.5" /> {{ isDeleting ? '…' : `${pick('Delete', 'Hapus')}${selectedIds.size ? ` (${selectedIds.size})` : ''}` }}
          </button>
          <button
            type="button"
            @click="exitSelectMode"
            class="editor-drawer-pill !h-[22px] !px-[8px] !text-[10.5px] apple-press"
            :class="isDark ? 'is-dark' : ''"
          >
            {{ pick('Done', 'Selesai') }}
          </button>
        </div>
      </div>

      <!-- Select Mode Grid -->
      <div v-if="selectMode && filteredMedia.length" class="grid grid-cols-2 gap-[8px] w-full">
        <button
          v-for="item in filteredMedia"
          :key="item.id"
          type="button"
          @click="toggleSelected(item.id)"
          class="group relative aspect-square rounded-[11px] overflow-hidden cursor-pointer border-2 transition-all"
          :class="[
            isDark ? 'bg-white/[0.06]' : 'bg-[#e5e5e5]',
            selectedIds.has(item.id)
              ? (isDark ? 'border-white' : 'border-black')
              : (isDark ? 'border-transparent hover:border-white/30' : 'border-transparent hover:border-black/30')
          ]"
          :aria-pressed="selectedIds.has(item.id)"
          :title="item.title"
        >
          <video
            v-if="isVideoItem(item)"
            :src="videoPosterSrc(item.url)"
            muted
            loop
            playsinline
            preload="metadata"
            class="w-full h-full object-cover"
            :class="selectedIds.has(item.id) ? 'opacity-80' : ''"
          />
          <img v-else :src="sizedUrl(item.url, 320)" loading="lazy" decoding="async" :alt="item.title" class="w-full h-full object-cover" :class="selectedIds.has(item.id) ? 'opacity-80' : ''" />
          <span
            v-if="isVideoItem(item)"
            class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[5px] bg-black/70 backdrop-blur-sm text-white font-sans text-[8.5px] font-semibold tracking-wider uppercase flex items-center gap-1 pointer-events-none"
          >
            <Film class="size-2.5" />
            <span>VIDEO</span>
          </span>
          <span
            class="absolute top-1.5 right-1.5 size-5 rounded-full border-2 flex items-center justify-center transition-colors"
            :class="selectedIds.has(item.id)
              ? (isDark ? 'bg-white border-white' : 'bg-black border-black')
              : 'bg-black/35 border-white/80'"
          >
            <Check v-if="selectedIds.has(item.id)" class="size-3 stroke-[3]" :class="isDark ? 'text-black' : 'text-white'" />
          </span>
          <span v-if="usedIds.has(item.id)" class="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-[5px] bg-black/75 text-white font-sans text-[9px] font-medium tracking-wide">
            {{ pick('In use', 'Dipakai') }}
          </span>
        </button>
      </div>

      <!-- Empty Library -->
      <div
        v-else-if="!isLibraryLoading && !filteredMedia.length"
        class="w-full flex flex-col items-center justify-center text-center gap-1.5 py-12 px-5 rounded-[14px] border border-dashed"
        :class="isDark ? 'border-white/15 bg-white/[0.02]' : 'border-black/15 bg-black/[0.015]'"
      >
        <p
          class="font-sans text-[12.5px] font-medium"
          :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
        >
          {{ mediaSearch ? pick('No matching media', 'Tidak ada media yang cocok') : (activeCategory === 'All' ? pick('No media yet', 'Belum ada media') : pick('No {cat} yet', 'Belum ada {cat}', { cat: formatCategoryLabel(activeCategory).toLowerCase() })) }}
        </p>
        <p
          class="font-sans text-[11px] max-w-[220px] leading-relaxed"
          :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
        >
          {{ pick('Upload photos or videos (MP4, WebM, MOV) below to use across your campaigns.', 'Upload foto atau video (MP4, WebM, MOV) di bawah untuk dipakai di campaign kamu.') }}
        </p>
      </div>

      <!-- Clean 2-Column Visual Photo Grid (Adapts Naturally to Slim 312px Panel) -->
      <div v-else-if="!selectMode" class="grid grid-cols-2 gap-[8px] w-full pb-2">
        <div
          v-for="(item, idx) in filteredMedia"
          :key="item.id"
          draggable="true"
          @dragstart="handleMediaDragStart($event, item)"
          @click="applyMediaToArtboard(item)"
          class="group relative rounded-[11px] overflow-hidden cursor-grab active:cursor-grabbing border-[0.5px] transition-all"
          :class="[
            idx === 0 && filteredMedia.length >= 3 ? 'col-span-2 aspect-[16/10]' : 'aspect-square',
            isDark
              ? 'bg-white/[0.06] border-white/[0.10] hover:border-white/40'
              : 'bg-[#e5e5e5] border-black/[0.07] hover:border-black/35 hover:shadow-md'
          ]"
          :title="pick('Click or drag {name}', 'Klik atau tarik {name}', { name: item.title })"
        >
          <video
            v-if="isVideoItem(item)"
            :src="videoPosterSrc(item.url)"
            muted
            loop
            playsinline
            preload="metadata"
            class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
            @mouseenter="playPreviewVideo($event)"
            @mouseleave="pausePreviewVideo($event)"
          />
          <img
            v-else
            :src="sizedUrl(item.url, idx === 0 ? 640 : 320)"
            loading="lazy"
            decoding="async"
            :alt="item.title"
            class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
          />
          <span
            v-if="isVideoItem(item)"
            class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[5px] bg-black/70 backdrop-blur-sm text-white font-sans text-[8.5px] font-semibold tracking-wider uppercase flex items-center gap-1 pointer-events-none z-20"
          >
            <Film class="size-2.5" />
            <span>VIDEO</span>
          </span>
          <button
            type="button"
            @click.stop="handleRemoveMedia(item.id)"
            class="absolute top-1.5 right-1.5 size-6 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-150 backdrop-blur-sm shadow-md cursor-pointer z-30"
            :title="pick('Delete image', 'Hapus gambar')"
          >
            <Trash2 class="size-3 text-white" />
          </button>
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2 pointer-events-none">
            <span class="text-white font-sans text-[10.5px] font-medium leading-tight truncate">{{ item.title }}</span>
            <span class="text-white/70 font-sans text-[9px] uppercase tracking-wider truncate">{{ formatCategoryLabel(item.category) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Upload Custom Media Footer -->
    <div
      class="px-[14px] py-[12px] shrink-0 w-full border-t-[0.5px]"
      :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'"
    >
      <input 
        ref="fileUploadInput"
        type="file" 
        accept="image/*,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" 
        class="hidden" 
        @change="handleCustomUpload"
      />
      <button 
        type="button"
        :disabled="isUploading"
        @click="triggerCustomUpload"
        class="editor-primary-btn w-full h-[38px] font-sans font-medium text-[12.5px] rounded-full flex items-center justify-center gap-1.5 cursor-pointer apple-press disabled:opacity-60"
        :class="isDark ? 'is-dark' : ''"
      >
        <Loader2 v-if="isUploading" class="w-3.5 h-3.5 animate-spin" />
        <Plus v-else class="w-3.5 h-3.5 stroke-[2]" />
        <span>{{ isUploading ? pick('Uploading…', 'Mengunggah…') : pick('Upload Photo or Video', 'Upload Foto atau Video') }}</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { glassConfirm } from '../../services/glassDialog.ts';
import { sizedUrl, isVideoUrl, isVideoFile, videoPosterSrc } from '../../services/responsiveImage.ts';
import { ref, computed, watch, onMounted } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { X, Search, Plus, Trash2, Check, Film, Loader2 } from 'lucide-vue-next';
import { 
  type MediaItem, 
  fetchServerMedia, 
  uploadMediaDirectly, 
  deleteServerMedia,
  bulkDeleteServerMedia,
  fetchMediaUsage 
} from '../../services/mediaService.ts';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick } = useI18n();
const isDark = computed(() => themeStore.isDark);
const fileUploadInput = ref<HTMLInputElement | null>(null);
const mediaSearch = ref('');

const isUploading = ref(false);
const categories = ['All', 'Photos', 'Videos', 'Logo', 'Product Catalog', 'Editorial Photos'] as const;
type MediaCategory = typeof categories[number];
const activeCategory = ref<MediaCategory>('All');

function isVideoItem(item: MediaItem): boolean {
  return item.mediaType === 'video' || item.category === 'Videos' || isVideoUrl(item.url);
}

function playPreviewVideo(event: Event) {
  const el = event.currentTarget as HTMLVideoElement | null;
  if (!el) return;
  el.play().catch(() => {});
}

function pausePreviewVideo(event: Event) {
  const el = event.currentTarget as HTMLVideoElement | null;
  if (!el) return;
  el.pause();
  try { el.currentTime = 0.001; } catch {}
}

function formatCategoryLabel(cat: string): string {
  if (cat === 'All') return pick('All', 'Semua');
  if (cat === 'Photos') return pick('Photos', 'Foto');
  if (cat === 'Videos') return pick('Videos', 'Video');
  if (cat === 'Logo') return pick('Logos', 'Logo');
  if (cat === 'Product Catalog') return pick('Products', 'Produk');
  if (cat === 'Editorial Photos') return pick('Editorial', 'Editorial');
  return cat;
}

// When Media Gallery is opened specifically for selecting a logo, auto-filter to 'Logo'
watch(() => editorStore.mediaGalleryTarget, (target) => {
  if (target === 'brandLogo') {
    activeCategory.value = 'Logo';
  } else {
    activeCategory.value = 'All';
  }
}, { immediate: true });

// Curated Media Gallery Library synchronized with server
const mediaLibrary = ref<MediaItem[]>([]);
const isLibraryLoading = ref(true);

onMounted(async () => {
  mediaLibrary.value = await fetchServerMedia();
  isLibraryLoading.value = false;
});

const filteredMedia = computed(() => {
  const q = mediaSearch.value.trim().toLowerCase();
  return mediaLibrary.value.filter(item => {
    if (activeCategory.value !== 'All' && item.category !== activeCategory.value) return false;
    if (q && !(item.title || '').toLowerCase().includes(q) && !(item.category || '').toLowerCase().includes(q)) return false;
    return true;
  });
});

function handleMediaDragStart(event: DragEvent, media: MediaItem) {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copy';
    const payload = {
      type: 'HeroDrop',
      label: media.title,
      customProps: {
        imageUrl: media.url,
        isSolidSpace: false,
        ratio: 'Full screen landing page',
        mediaFit: 'Fill the screen',
        title: '',
        headline: '',
        subtitle: '',
        subheadline: '',
        showBannerText: false,
        buttonText: '',
        isCtaEnabled: false,
        isOverlayEnabled: false,
        overlayOpacity: 50,
        isBrandLogoEnabled: false,
        brandLogoUrl: ''
      }
    };
    event.dataTransfer.setData('application/json', JSON.stringify(payload));
    event.dataTransfer.setData('text/plain', 'HeroDrop');
  }
  editorStore.setDraggedWidget('HeroDrop', {
    imageUrl: media.url,
    isSolidSpace: false,
    ratio: 'Full screen landing page',
    mediaFit: 'Fill the screen',
    title: '',
    headline: '',
    subtitle: '',
    subheadline: '',
    showBannerText: false,
    buttonText: '',
    isCtaEnabled: false,
    isOverlayEnabled: false,
    overlayOpacity: 50,
    isBrandLogoEnabled: false,
    brandLogoUrl: ''
  });
}

function applyMediaToArtboard(media: MediaItem) {
  const isChoiceOptionTarget = editorStore.mediaGalleryTarget === 'choiceOptionImage';
  if (isChoiceOptionTarget) {
    if (isVideoItem(media)) {
      editorStore.showToast(pick('Please choose an image for choice options — videos are supported on Hero Banners.', 'Pilih gambar untuk opsi pilihan — video didukung untuk Hero Banner.'));
      return;
    }
    if (editorStore.selectedWidget && editorStore.selectedWidget.type === 'MultipleChoice') {
      const options = [...(editorStore.selectedWidget.props.options || [])];
      const targetOptId = editorStore.choiceOptionTargetId;
      const optIdx = options.findIndex((o: any) => o.id === targetOptId);
      if (optIdx !== -1) {
        options[optIdx] = {
          ...options[optIdx],
          imageUrl: media.url
        };
        editorStore.updateWidgetProps(editorStore.selectedWidget.id, { options });
      }
    }
    editorStore.openChoiceSidebar();
    editorStore.mediaGalleryTarget = 'bannerImage';
    return;
  }

  const isBrandLogoTarget = editorStore.mediaGalleryTarget === 'brandLogo';
  const isAddNewTarget = editorStore.mediaGalleryTarget === 'addNewMedia';
  const isSlideshowSlideTarget = editorStore.mediaGalleryTarget === 'slideshowSlide';

  // Target selected hero banner widget if one is currently selected and we are not explicitly adding a new block
  const isHeroSelected = editorStore.selectedWidget && editorStore.selectedWidget.type === 'HeroDrop';
  const targetHero = (!isAddNewTarget && isHeroSelected) ? editorStore.selectedWidget : null;

  if (isSlideshowSlideTarget) {
    const heroToUse = targetHero || editorStore.currentPage.widget_tree.find(w => w.type === 'HeroDrop');
    const newSlide = {
      id: `slide_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      url: media.url,
      alt: media.title || ''
    };
    if (heroToUse) {
      const existing: Array<{ id: string; url: string; alt?: string }> = Array.isArray(heroToUse.props?.slideshowImages)
        ? heroToUse.props.slideshowImages.filter((s: any) => s && s.url)
        : (heroToUse.props?.imageUrl && !heroToUse.props?.isSolidSpace
            ? [{ id: `slide_seed_${Date.now()}`, url: heroToUse.props.imageUrl }]
            : []);
      const nextSlides = [...existing, newSlide];
      editorStore.updateWidgetProps(heroToUse.id, {
        backgroundMode: 'slideshow',
        slideshowImages: nextSlides,
        imageUrl: nextSlides[0]?.url || media.url,
        isSolidSpace: false
      });
      editorStore.selectWidget(heroToUse.id);
    } else {
      const newWidget = editorStore.addWidget('HeroDrop', 0, {
        backgroundMode: 'slideshow',
        slideshowImages: [newSlide],
        slideshowTransition: 'kenburns',
        slideshowIntervalSec: 4,
        slideshowIndicators: true,
        imageUrl: media.url,
        isSolidSpace: false,
        ratio: 'Full screen landing page',
        mediaFit: 'Fill the screen'
      });
      if (newWidget) editorStore.selectWidget(newWidget.id);
    }
    editorStore.openMediaSidebar();
    editorStore.mediaGalleryTarget = 'bannerImage';
    return;
  }

  if (isBrandLogoTarget) {
    if (isVideoItem(media)) {
      editorStore.showToast(pick('Please choose an image for the Brand Logo — videos are supported on Hero Banners.', 'Pilih gambar untuk Logo Brand — video didukung untuk Hero Banner.'));
      return;
    }
    // 1. BRAND LOGO SELECTION: Strictly update brandLogoUrl and activate brand logo
    const heroToUse = targetHero || editorStore.currentPage.widget_tree.find(w => w.type === 'HeroDrop');
    if (heroToUse) {
      editorStore.updateWidgetProps(heroToUse.id, {
        brandLogoUrl: media.url,
        isBrandLogoEnabled: true
      });
      editorStore.selectWidget(heroToUse.id);
    } else {
      // Create top hero widget with this brand logo
      const newWidget = editorStore.addWidget('HeroDrop', 0, {
        imageUrl: '',
        brandLogoUrl: media.url,
        isBrandLogoEnabled: true,
        isSolidSpace: true,
        ratio: 'Full screen landing page',
        mediaFit: 'Fill the screen'
      });
      editorStore.selectWidget(newWidget.id);
    }
  } else {
    // 2. HERO BANNER IMAGE SELECTION:
    if (targetHero) {
      // Explicitly update the selected hero banner's image
      editorStore.updateWidgetProps(targetHero.id, {
        imageUrl: media.url,
        isSolidSpace: false
      });
      editorStore.selectWidget(targetHero.id);
    } else {
      // Add a NEW hero banner image block to the canvas!
      const newWidget = editorStore.addWidget('HeroDrop', undefined, {
        imageUrl: media.category === 'Logo' ? '' : media.url,
        brandLogoUrl: media.category === 'Logo' ? media.url : '',
        isBrandLogoEnabled: media.category === 'Logo',
        isSolidSpace: media.category === 'Logo',
        ratio: 'Full screen landing page',
        mediaFit: 'Fill the screen',
        title: '',
        headline: '',
        subtitle: '',
        subheadline: '',
        showBannerText: false,
        buttonText: '',
        isCtaEnabled: false,
        isOverlayEnabled: false,
        overlayOpacity: 50
      });
      editorStore.selectWidget(newWidget.id);
    }
  }

  // Seamlessly transition back to Media/Banner setup sidebar
  editorStore.openMediaSidebar();
  // Reset media target back to bannerImage
  editorStore.mediaGalleryTarget = 'bannerImage';
}

/* ---------- Select & delete several ---------- */
const selectMode = ref(false);
const selectedIds = ref<Set<string>>(new Set());
const usedIds = ref<Set<string>>(new Set());
const isDeleting = ref(false);

const allSelected = computed(() => filteredMedia.value.length > 0 && filteredMedia.value.every(m => selectedIds.value.has(m.id)));

async function enterSelectMode() {
  selectMode.value = true;
  selectedIds.value = new Set();
  usedIds.value = await fetchMediaUsage();
}

function exitSelectMode() {
  selectMode.value = false;
  selectedIds.value = new Set();
}

function toggleSelected(id: string) {
  const next = new Set(selectedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  selectedIds.value = next;
}

function toggleSelectAll() {
  selectedIds.value = allSelected.value ? new Set() : new Set(filteredMedia.value.map(m => m.id));
}

async function deleteSelected() {
  const ids = [...selectedIds.value];
  if (!ids.length) return;
  const inUse = ids.filter(id => usedIds.value.has(id)).length;
  const ok = await glassConfirm({
    title: ids.length === 1
      ? pick('Delete 1 file?', 'Hapus 1 file?')
      : pick('Delete {count} files?', 'Hapus {count} file?', { count: ids.length }),
    message: inUse
      ? (inUse === 1
          ? pick('1 file is used in a campaign — it will leave your library, while the campaign keeps its copy. Others will be permanently deleted.', '1 file sedang dipakai di campaign — file akan hilang dari galeri, tapi campaign tetap aman. Sisanya dihapus permanen.')
          : pick('{count} files are used in campaigns — they will leave your library, while those campaigns keep their copies. Others will be permanently deleted.', '{count} file sedang dipakai di campaign — file akan hilang dari galeri, tapi campaign tetap aman. Sisanya dihapus permanen.', { count: inUse }))
      : pick('These files will be permanently deleted from your library.', 'File ini akan dihapus permanen dari galeri kamu.'),
    confirmLabel: pick('Delete', 'Hapus'),
    danger: true
  });
  if (!ok) return;
  isDeleting.value = true;
  try {
    const result = await bulkDeleteServerMedia(ids);
    const removed = new Set(result.removed);
    mediaLibrary.value = mediaLibrary.value.filter(m => !removed.has(m.id));
    editorStore.showToast(
      result.removed.length === 1
        ? pick('Deleted 1 file.', '1 file berhasil dihapus.')
        : pick('Deleted {count} files.', '{count} file berhasil dihapus.', { count: result.removed.length })
    );
    exitSelectMode();
  } catch (err: any) {
    editorStore.showToast(
      pick('Could not delete: {reason}', 'Gagal menghapus: {reason}', {
        reason: err?.message || pick('connection error', 'gangguan koneksi')
      })
    );
  } finally {
    isDeleting.value = false;
  }
}

async function handleRemoveMedia(id: string) {
  const item = mediaLibrary.value.find(m => m.id === id);
  const ok = await glassConfirm({
    title: pick('Delete this image?', 'Hapus gambar ini?'),
    message: pick(
      '"{name}" will be removed from your library. Any campaign using it will keep its copy; otherwise it is deleted permanently.',
      '"{name}" akan dihapus dari galeri kamu. Campaign yang memakainya tetap aman; selain itu file dihapus permanen.',
      { name: item?.title || pick('This image', 'Gambar ini') }
    ),
    confirmLabel: pick('Delete', 'Hapus'),
    danger: true
  });
  if (!ok) return;
  mediaLibrary.value = mediaLibrary.value.filter(m => m.id !== id);
  await deleteServerMedia(id);
}

function triggerCustomUpload() {
  fileUploadInput.value?.click();
}

async function handleCustomUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = '';
  if (!file || isUploading.value) return;

  const isVideo = isVideoFile(file);
  const category = isVideo
    ? 'Videos'
    : (activeCategory.value === 'Logo' || editorStore.mediaGalleryTarget === 'brandLogo')
      ? 'Logo'
      : 'Photos';

  isUploading.value = true;
  try {
    const savedMedia = await uploadMediaDirectly({
      file,
      title: file.name.replace(/\.[^/.]+$/, ''),
      category,
      filename: file.name
    });
    mediaLibrary.value.unshift(savedMedia);
    applyMediaToArtboard(savedMedia);
  } catch (err: any) {
    editorStore.showToast(
      pick('Upload failed: {reason}', 'Gagal mengunggah: {reason}', {
        reason: err?.message || pick('please try again', 'coba lagi sebentar')
      })
    );
  } finally {
    isUploading.value = false;
  }
}
</script>
