<template>
  <aside 
    v-if="isOpen"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-node-id="113:3887"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
        {{ pick('Banner Media', 'Media Banner') }}
      </p>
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

    <!-- Single Scrollable Apple Disclosure Body (Zero Tabs) -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">
      <!-- 1. Media & Brand Logo (Open by default) -->
      <InspectorSection :title="pick('Banner & Brand Logo', 'Banner & Logo Brand')" :default-open="true">
      <!-- Background Type Switcher: Media vs Slideshow vs Solid Color -->
      <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex flex-col gap-[8px] w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Background', 'Latar Banner') }}
          </p>
          <div class="grid grid-cols-3 gap-[3px] p-[3px] rounded-[9px] bg-black/[0.045] border border-black/[0.05] w-full">
            <button
              type="button"
              @click="setBackgroundMode('media')"
              class="h-[28px] px-[8px] rounded-[6px] font-sans text-[11.5px] font-medium transition-all cursor-pointer flex items-center justify-center"
              :class="backgroundMode === 'media'
                ? 'bg-white text-black shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                : 'text-neutral-500 hover:text-black'"
            >
              {{ pick('Media', 'Media') }}
            </button>
            <button
              type="button"
              @click="setBackgroundMode('slideshow')"
              class="h-[28px] px-[8px] rounded-[6px] font-sans text-[11.5px] font-medium transition-all cursor-pointer flex items-center justify-center"
              :class="backgroundMode === 'slideshow'
                ? 'bg-white text-black shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                : 'text-neutral-500 hover:text-black'"
            >
              {{ pick('Slideshow', 'Slideshow') }}
            </button>
            <button
              type="button"
              @click="setBackgroundMode('solid')"
              class="h-[28px] px-[8px] rounded-[6px] font-sans text-[11.5px] font-medium transition-all cursor-pointer flex items-center justify-center"
              :class="backgroundMode === 'solid'
                ? 'bg-white text-black shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                : 'text-neutral-500 hover:text-black'"
            >
              {{ pick('Solid', 'Solid') }}
            </button>
          </div>
        </div>

        <!-- Solid Color Interactive Adobe-Style Picker -->
        <div v-if="backgroundMode === 'solid'" class="w-full pt-[2px]">
          <StudioColorPicker
            v-model="solidBackgroundColor"
            default-color="#111111"
            :default-open="true"
          />
        </div>

        <!-- Slideshow Multi-Image Mode -->
        <div v-else-if="backgroundMode === 'slideshow'" class="w-full flex flex-col gap-[14px]">
          <input
            type="file"
            ref="slideshowFileInputRef"
            multiple
            accept="image/*,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
            @change="handleSlideshowFilesChange"
            class="hidden"
          />
          <div
            @click="triggerSlideshowUpload"
            @dragover.prevent="isDragOverSlideshow = true"
            @dragleave="isDragOverSlideshow = false"
            @drop.prevent="handleSlideshowDrop"
            :class="[
              isDragOverSlideshow ? 'border-black bg-neutral-100 scale-[0.99]' : 'bg-[#f5f5f5] hover:bg-[#efefef] border-[#d9d9d9]',
              'border border-dashed flex flex-col gap-[8px] py-[18px] px-3 items-center justify-center rounded-[8px] w-full cursor-pointer transition-all relative overflow-hidden'
            ]"
          >
            <div v-if="isUploadingSlideshow" class="flex items-center gap-2 text-black">
              <Loader2 class="size-4 animate-spin" />
              <span class="font-707 text-[12px] font-medium">{{ pick('Uploading slides…', 'Mengunggah slide…') }}</span>
            </div>
            <template v-else>
              <div class="size-[36px] flex items-center justify-center pointer-events-none text-black opacity-60">
                <Images class="size-[26px] stroke-[1.4]" />
              </div>
              <p class="font-707 font-normal text-[12px] text-black text-center">
                <button
                  type="button"
                  @click.stop="openSlideshowGallery"
                  class="font-medium underline hover:opacity-75 cursor-pointer"
                >
                  {{ pick('Add from gallery', 'Tambah dari galeri') }}
                </button>
                <span>{{ pick(' or drop multiple photos', ' atau tarik beberapa foto') }}</span>
              </p>
            </template>
          </div>

          <!-- Slide Sequence Strip -->
          <div v-if="slideshowImages.length > 0" class="w-full flex flex-col gap-[8px]">
            <div class="flex items-center justify-between">
              <span class="font-sans text-[11px] font-medium text-neutral-500">
                {{ slideshowImages.length === 1 ? pick('1 slide', '1 slide') : pick('{count} slides', '{count} slide', { count: slideshowImages.length }) }}
              </span>
              <button
                v-if="pinnedSlideIndex !== null"
                type="button"
                @click="clearPinnedSlide"
                class="font-sans text-[11px] font-medium text-[#0D72CB] hover:underline cursor-pointer"
              >
                {{ pick('Resume preview', 'Lanjut pratinjau') }}
              </button>
            </div>
            <div class="flex flex-col gap-[6px]">
              <div
                v-for="(slide, idx) in slideshowImages"
                :key="slide.id"
                @click="togglePinSlide(idx)"
                class="group flex items-center gap-[8px] p-[6px] rounded-[9px] border transition-all cursor-pointer"
                :class="pinnedSlideIndex === idx
                  ? 'border-[#0D72CB] bg-[#0D72CB]/[0.05]'
                  : 'border-black/[0.08] bg-white hover:border-black/20'"
              >
                <div class="relative size-[40px] rounded-[6px] overflow-hidden bg-black/5 shrink-0">
                  <video
                    v-if="isVideoUrl(slide.url)"
                    :src="slide.url"
                    muted
                    playsinline
                    class="size-full object-cover"
                  />
                  <img
                    v-else
                    :src="sizedUrl(slide.url, 160)"
                    alt=""
                    class="size-full object-cover"
                  />
                  <span class="absolute bottom-0.5 left-0.5 px-1 rounded-[3px] bg-black/70 text-white text-[9px] font-medium leading-[13px]">
                    {{ idx + 1 }}
                  </span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-sans text-[11.5px] font-medium text-black truncate">
                    {{ slide.alt || pick('Slide {n}', 'Slide {n}', { n: idx + 1 }) }}
                  </p>
                  <p class="font-sans text-[10px] text-neutral-400 truncate">
                    {{ pinnedSlideIndex === idx ? pick('Previewing on canvas', 'Ditampilkan di kanvas') : pick('Click to inspect', 'Klik untuk pratinjau') }}
                  </p>
                </div>
                <div class="flex items-center gap-[2px] shrink-0" @click.stop>
                  <button
                    type="button"
                    :disabled="idx === 0"
                    @click="moveSlide(idx, -1)"
                    class="size-[22px] rounded-[5px] flex items-center justify-center text-neutral-500 hover:text-black hover:bg-black/[0.06] disabled:opacity-25 cursor-pointer"
                    :title="pick('Move up', 'Naikkan')"
                  >
                    <ChevronUp class="size-3.5" />
                  </button>
                  <button
                    type="button"
                    :disabled="idx === slideshowImages.length - 1"
                    @click="moveSlide(idx, 1)"
                    class="size-[22px] rounded-[5px] flex items-center justify-center text-neutral-500 hover:text-black hover:bg-black/[0.06] disabled:opacity-25 cursor-pointer"
                    :title="pick('Move down', 'Turunkan')"
                  >
                    <ChevronDown class="size-3.5" />
                  </button>
                  <button
                    type="button"
                    @click="removeSlide(idx)"
                    class="size-[22px] rounded-[5px] flex items-center justify-center text-neutral-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                    :title="pick('Remove slide', 'Hapus slide')"
                  >
                    <Trash2 class="size-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Transition Style -->
          <div class="w-full flex flex-col gap-[8px] pt-[2px]">
            <p class="font-707 font-medium text-[12px] text-black">
              {{ pick('Transition Style', 'Gaya Transisi') }}
            </p>
            <div class="grid grid-cols-3 gap-[5px]">
              <button
                v-for="opt in slideshowTransitionOptions"
                :key="opt.value"
                type="button"
                @click="setSlideshowTransition(opt.value)"
                class="h-[32px] px-[6px] rounded-[7px] font-707 text-[11px] font-medium transition-all cursor-pointer truncate"
                :class="slideshowTransition === opt.value ? 'apple-glass-btn-dark shadow-sm' : 'apple-glass-btn'"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <!-- Slide Duration -->
          <div class="w-full flex items-center justify-between gap-2">
            <p class="font-707 font-medium text-[12px] text-black">
              {{ pick('Duration', 'Durasi') }}
            </p>
            <div class="flex items-center gap-[4px]">
              <button
                v-for="sec in slideshowDurationOptions"
                :key="sec"
                type="button"
                @click="setSlideshowInterval(sec)"
                class="h-[28px] min-w-[36px] px-[8px] rounded-[7px] font-707 text-[11px] font-medium transition-all cursor-pointer"
                :class="slideshowIntervalSec === sec ? 'apple-glass-btn-dark shadow-sm' : 'apple-glass-btn'"
              >
                {{ sec }}s
              </button>
            </div>
          </div>

          <!-- Minimal Slide Indicators Toggle -->
          <div class="w-full flex items-center justify-between gap-3">
            <p class="font-707 font-medium text-[12px] text-black">
              {{ pick('Slide Progress Bars', 'Indikator Slide') }}
            </p>
            <button
              type="button"
              role="switch"
              :aria-checked="slideshowIndicators"
              @click="toggleSlideshowIndicators"
              class="apple-glass-switch h-[22px] w-[40px] focus:outline-none shrink-0"
              :class="{ 'is-on': slideshowIndicators }"
            >
              <span
                aria-hidden="true"
                class="apple-glass-switch-thumb h-[17px] w-[17px]"
                :class="slideshowIndicators ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>
        </div>

        <!-- Upload or Drag Media Section (Single Media Mode Only) -->
        <template v-else>
        <input 
          type="file" 
          ref="fileInputRef" 
          accept="image/*,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" 
          @change="handleFileChange" 
          class="hidden" 
        />
        <div 
          @click="triggerUpload"
          @dragover.prevent="isDragOverMedia = true"
          @dragleave="isDragOverMedia = false"
          @drop.prevent="handleMediaDrop"
          :class="[
            isDragOverMedia ? 'border-black bg-neutral-100 scale-[0.99]' : 'bg-[#f5f5f5] hover:bg-[#efefef] border-[#d9d9d9]',
            'border border-dashed content-stretch flex flex-col gap-[10px] h-[150px] items-center justify-center rounded-[8px] shrink-0 w-full cursor-pointer transition-all relative overflow-hidden group'
          ]"
        >
          <!-- If media already uploaded, show photo or video preview with replace overlay -->
          <template v-if="currentImageUrl && !isCurrentSolidSpace">
            <video
              v-if="isCurrentMediaVideo"
              v-ios-autoplay="isVideoLoopEnabled"
              :src="currentImageUrl"
              autoplay
              muted
              :loop="isVideoLoopEnabled"
              playsinline
              webkit-playsinline
              class="size-full object-cover absolute inset-0 pointer-events-none"
              @error="handleUploadThumbError"
            />
            <img 
              v-else
              :src="sizedUrl(currentImageUrl, 640)" 
              class="size-full object-cover absolute inset-0" 
              :alt="pick('Uploaded banner', 'Banner yang diupload')" 
              @error="handleUploadThumbError"
            />
            <span
              v-if="isCurrentMediaVideo"
              class="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded-[5px] bg-black/70 backdrop-blur-sm text-white font-sans text-[9px] font-semibold tracking-wider uppercase flex items-center gap-1 pointer-events-none"
            >
              <Film class="size-2.5" />
              <span>VIDEO</span>
            </span>
            <div
              v-if="isUploadingMedia"
              class="absolute inset-0 z-20 bg-black/55 backdrop-blur-[2px] flex flex-col items-center justify-center text-white gap-1.5"
            >
              <Loader2 class="size-5 animate-spin" />
              <span class="font-707 text-[11px] font-medium">{{ pick('Uploading media…', 'Mengunggah media…') }}</span>
            </div>
            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity text-white gap-1.5 p-2 text-center z-10">
              <span class="font-707 font-medium text-[12px]">{{ pick('Click or drop to replace', 'Klik atau tarik file untuk ganti') }}</span>
              <button 
                @click.stop="removeUploadedMedia"
                class="apple-glass-btn px-2.5 py-1 rounded-full text-[11px] font-707 text-black shadow-sm"
              >
                {{ isCurrentMediaVideo ? pick('Clear video', 'Hapus video') : pick('Clear image', 'Hapus gambar') }}
              </button>
            </div>
          </template>

          <!-- Default upload placeholder -->
          <template v-else>
            <div class="size-[52px] flex items-center justify-center pointer-events-none text-black opacity-55">
              <Images class="size-[36px] stroke-[1.35]" />
            </div>
            <p class="font-707 font-normal text-[12px] text-black text-center px-3">
              <button 
                type="button" 
                @click.stop="openMediaGallery"
                class="font-medium underline hover:opacity-75 cursor-pointer"
              >
                {{ pick('Choose from gallery', 'Pilih dari galeri') }}
              </button>
              <span>{{ pick(' or drop photo / video', ' atau tarik foto / video') }}</span>
            </p>
          </template>
        </div>

        <!-- Video Playback Options (Visible Only When Hero Banner Media Is a Video) -->
        <div
          v-if="currentImageUrl && !isCurrentSolidSpace && isCurrentMediaVideo"
          class="w-full flex items-center justify-between gap-3 pt-3"
        >
          <div class="flex items-center gap-1.5 min-w-0">
            <p class="font-707 font-medium text-[12.5px] leading-[17px] text-black truncate">
              {{ pick('Loop Video', 'Putar Berulang') }}
            </p>
            <InfoHint :text="pick('Keep playing continuously in the background. Turn off to play once and stop on the final frame.', 'Putar video terus-menerus di latar belakang. Matikan agar video diputar sekali lalu berhenti di frame terakhir.')" />
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="isVideoLoopEnabled"
            @click="toggleVideoLoop"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none shrink-0"
            :class="{ 'is-on': isVideoLoopEnabled }"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="isVideoLoopEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>
        </template>
      </div>

      <!-- Ratio Presets -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Banner Size', 'Ukuran Banner') }}
        </p>
        <div class="flex flex-nowrap overflow-x-auto gap-[8px] items-center -mx-[24px] px-[24px] w-[calc(100%+48px)] pb-1 no-scrollbar">
          <button 
            v-for="ratio in availableRatios" 
            :key="ratio"
            @click="selectedRatio = ratio"
            :class="selectedRatio === ratio ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="shrink-0 whitespace-nowrap content-stretch flex h-[36px] items-center justify-center px-[13px] py-[6px] rounded-[8px] text-[12px] font-707 cursor-pointer"
          >
            {{ formatRatioLabel(ratio) }}
          </button>
        </div>

        <!-- Interactive Crop & Move Studio Button (Images only; video uses Fit/Fill framing) -->
        <div v-if="backgroundMode === 'media' && currentImageUrl && !isCurrentSolidSpace && !isCurrentMediaVideo" class="w-full flex flex-col gap-2 pt-1">
          <button
            type="button"
            @click="editorStore.openCropStudio"
            class="apple-glass-btn-dark w-full flex items-center justify-center gap-2 h-[38px] rounded-full transition-all font-707 text-[12px] font-medium cursor-pointer"
            :title="pick('Crop image', 'Potong gambar')"
          >
            <Crop class="size-3.5" />
            <span>{{ pick('Crop Image', 'Potong Gambar') }}</span>
          </button>
          <button
            v-if="isCustomPositionOrZoom"
            type="button"
            @click="resetImagePositionAndZoom"
            class="self-center font-707 text-[11px] text-neutral-500 hover:text-black transition-colors underline cursor-pointer"
          >
            {{ pick('Reset framing', 'Reset posisi') }}
          </button>
        </div>
      </div>

      <!-- Set Media Fits (Media & Slideshow Modes) -->
      <div v-if="backgroundMode !== 'solid'" class="content-stretch flex flex-col gap-[8px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0] relative">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black whitespace-nowrap">
            {{ pick('Image Fit', 'Posisi Gambar') }}
          </p>
          <InfoHint :text="pick('Fill covers the banner cleanly; Fit keeps the whole image visible.', 'Isi penuh menutup banner rapi; Tampilkan utuh menjaga seluruh gambar tetap terlihat.')" />
        </div>
        <div class="relative w-full" ref="mediaFitBtnRef">
          <button
            type="button"
            @click="isMediaFitDropdownOpen = !isMediaFitDropdownOpen"
            class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer text-left"
          >
            <span class="font-707 text-[13px] text-black truncate">{{ formatMediaFitLabel(selectedMediaFit) }}</span>
            <ChevronDown 
              class="size-[15px] text-black transition-transform duration-200 shrink-0 ml-2" 
              :class="isMediaFitDropdownOpen ? 'rotate-180' : ''"
            />
          </button>

          <!-- Dropdown Menu (Teleported to body to eliminate frame bleeding) -->
          <Teleport to="body">
            <div 
              v-if="isMediaFitDropdownOpen" 
              ref="mediaFitMenuRef"
              :style="mediaFitPopoverStyle"
              class="editor-glass-popover rounded-[12px] py-1 z-50 flex flex-col overflow-y-auto animate-in fade-in duration-150 select-none"
            >
              <button
                v-for="fit in mediaFitOptions"
                :key="fit"
                type="button"
                @click="selectMediaFit(fit)"
                class="flex items-center justify-between px-[14px] py-[8px] text-left hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                :class="selectedMediaFit === fit ? 'font-medium bg-black/5 dark:bg-white/10' : 'opacity-80'"
              >
                <span class="font-sans text-[12.5px]">{{ formatMediaFitLabel(fit) }}</span>
                <Check v-if="selectedMediaFit === fit" class="size-[14px] shrink-0" />
              </button>
            </div>
          </Teleport>
        </div>
      </div>

      <!-- Zero Top Padding (Non-Cover Pages, Top Layer Only) -->
      <div
        v-if="isNonCoverTopLayerHero"
        class="content-stretch flex items-center justify-between gap-3 px-[24px] py-[16px] shrink-0 w-full border-b border-[#f0f0f0]"
      >
        <div class="flex flex-col gap-[2px] min-w-0">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Zero Top Padding', 'Tanpa Jarak Atas') }}
          </p>
          <p class="font-707 text-[11px] leading-[15px] text-neutral-500">
            {{ pick('Flush banner directly to the top edge of the screen', 'Tempelkan banner langsung ke tepi atas layar') }}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="zeroTopPadding"
          @click="toggleZeroTopPadding"
          class="relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 border-0 outline-none"
          :class="zeroTopPadding ? 'bg-black' : 'bg-black/15'"
        >
          <span
            class="pointer-events-none inline-block size-[18px] rounded-full bg-white shadow-sm transition-transform duration-200"
            :class="zeroTopPadding ? 'translate-x-[18px]' : 'translate-x-[2px]'"
          />
        </button>
      </div>

      <!-- Banner Tap Link (External URL — turns entire banner into a clickable link) -->
      <div class="content-stretch flex flex-col gap-[8px] items-start px-[24px] py-[16px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center justify-between w-full gap-2">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Banner Link (Optional)', 'Tautan Banner (Opsional)') }}
          </p>
          <button
            v-if="bannerLinkUrl"
            type="button"
            @click="clearBannerLinkUrl"
            class="font-707 text-[11px] text-neutral-500 hover:text-black cursor-pointer bg-transparent border-0 p-0"
          >
            {{ pick('Clear', 'Hapus') }}
          </button>
        </div>
        <input
          type="url"
          v-model="bannerLinkUrl"
          @input="handleBannerLinkUrlInput"
          :placeholder="pick('https://example.com', 'https://contoh.com')"
          class="w-full h-[36px] px-[12px] rounded-[8px] border border-black/12 bg-white text-[12.5px] font-707 text-black placeholder:text-neutral-400 outline-none focus:border-black/40 transition-colors"
        />
        <p class="font-707 text-[11px] leading-[15px] text-neutral-500">
          {{ pick('Tapping anywhere on this banner opens this external link.', 'Mengetuk banner ini akan langsung membuka tautan eksternal tersebut.') }}
        </p>
      </div>

      <!-- Add Brand Logo Section -->
      <div class="content-stretch flex flex-col gap-[16px] items-start p-[24px] shrink-0 w-full">
        <!-- Title row with Apple Style Toggle Switch -->
        <div class="flex items-center justify-between w-full">
          <div class="flex flex-col gap-0.5">
            <p 
              class="font-707 font-medium text-[13px] leading-[18px]"
              :class="isTopPosition ? 'text-black' : 'text-neutral-400'"
            >
              {{ pick('Show Brand Logo', 'Tampilkan Logo Brand') }}
            </p>
            <p v-if="!isTopPosition" class="text-[10px] font-707 text-neutral-400">
              {{ pick('Only available on the top banner', 'Hanya tersedia di banner paling atas') }}
            </p>
          </div>

          <!-- Apple Liquid Glass Toggle Switch -->
          <button
            type="button"
            role="switch"
            :disabled="!isTopPosition"
            :aria-checked="isTopPosition && isBrandLogoEnabled"
            @click="toggleBrandLogo"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
            :class="[
              !isTopPosition ? 'opacity-40 !cursor-not-allowed' : '',
              (isTopPosition && isBrandLogoEnabled) ? 'is-on' : ''
            ]"
            :title="isTopPosition ? pick('Toggle brand logo', 'Aktifkan/matikan logo brand') : pick('Logo is only available on the top banner', 'Logo hanya tersedia di banner paling atas')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="(isTopPosition && isBrandLogoEnabled) ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>

        <!-- Brand Logo Controls (appear only if banner is top AND toggle is on) -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="transform opacity-0 -translate-y-2"
          enter-to-class="transform opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="transform opacity-100 translate-y-0"
          leave-to-class="transform opacity-0 -translate-y-2"
        >
          <div v-if="isTopPosition && isBrandLogoEnabled" class="flex flex-col gap-[16px] w-full">
            <!-- Logo Preview or Drop/Select Area -->
            <div 
              v-if="brandLogoUrl" 
              class="relative border border-[#d9d9d9] rounded-[8px] p-3 flex items-center justify-between bg-white hover:border-black transition-colors"
            >
              <div class="flex items-center gap-3">
                <div class="h-[52px] min-w-[52px] max-w-[150px] flex items-center justify-center bg-neutral-50 px-2 rounded border border-neutral-200">
                  <img :src="sizedUrl(brandLogoUrl, 640)" :alt="pick('Brand Logo', 'Logo Brand')" class="max-h-[48px] w-auto max-w-full object-contain" />
                </div>
                <div class="flex flex-col">
                  <span class="text-[12px] font-707 font-medium text-black truncate max-w-[130px]">{{ pick('Brand Logo', 'Logo Brand') }}</span>
                  <span class="text-[10px] font-707 text-neutral-400">{{ pick('Height: {h}px · Top: {top}px', 'Tinggi: {h}px · Atas: {top}px', { h: brandLogoHeight, top: brandLogoVerticalPosition }) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-1.5">
                <button 
                  type="button"
                  @click="openMediaGalleryForLogo"
                  class="apple-glass-btn text-[11px] font-707 px-2.5 py-1 rounded-[6px] cursor-pointer"
                  :title="pick('Change logo', 'Ganti logo')"
                >
                  {{ pick('Change', 'Ganti') }}
                </button>
                <button 
                  type="button"
                  @click="removeBrandLogo" 
                  class="apple-glass-icon-btn size-7 rounded-[6px] flex items-center justify-center text-neutral-500 hover:text-red-600 cursor-pointer"
                  :title="pick('Remove logo', 'Hapus logo')"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div 
              v-else
              @click="triggerLogoUpload"
              @dragover.prevent="isDragOverLogo = true"
              @dragleave="isDragOverLogo = false"
              @drop.prevent="handleLogoDrop"
              :class="[
                isDragOverLogo ? 'border-black bg-neutral-100' : 'bg-[#f5f5f5] hover:bg-[#efefef] border-[#d9d9d9]',
                'border border-dashed content-stretch flex flex-col gap-[4px] py-[14px] px-[14px] items-center justify-center rounded-[8px] shrink-0 w-full cursor-pointer transition-all relative group'
              ]"
            >
              <input 
                type="file" 
                ref="logoInputRef" 
                accept="image/*" 
                @change="handleLogoFileChange" 
                class="hidden" 
              />
              <p class="font-707 text-[12px] text-neutral-700 text-center">
                <button 
                  type="button" 
                  @click.stop="openMediaGalleryForLogo"
                  class="font-medium text-black underline hover:text-neutral-700 cursor-pointer"
                >
                  {{ pick('Choose from gallery', 'Pilih dari galeri') }}
                </button>
                <span>{{ pick(' or drop a file', ' atau tarik file ke sini') }}</span>
              </p>
            </div>

            <!-- Logo Height Slider -->
            <div v-if="brandLogoUrl" class="flex flex-col gap-[8px] w-full">
              <div class="flex items-center justify-between w-full">
                <p class="font-707 font-medium text-[13px] leading-[18px] text-black">{{ pick('Logo Size', 'Ukuran Logo') }}</p>
                <div class="flex items-center gap-1.5">
                  <div class="border-[0.5px] border-[#aaa] focus-within:border-black flex h-[28px] items-center px-2 rounded-[6px] bg-white transition-colors">
                    <input
                      type="number"
                      :min="LOGO_HEIGHT.min"
                      :max="LOGO_HEIGHT.max"
                      :value="brandLogoHeight"
                      @change="brandLogoHeight = clampLogoHeight(($event.target as HTMLInputElement).value)"
                      class="w-[44px] text-[12px] font-707 text-black text-right outline-none tabular-nums bg-transparent"
                      :aria-label="pick('Logo height in pixels', 'Tinggi logo dalam piksel')"
                    />
                    <span class="text-[11px] font-707 text-neutral-400 ml-0.5">px</span>
                  </div>
                  <button
                    v-if="brandLogoHeight !== LOGO_HEIGHT.default"
                    type="button"
                    @click="brandLogoHeight = LOGO_HEIGHT.default"
                    class="h-[28px] px-2 rounded-[6px] text-[11px] font-707 text-neutral-600 hover:text-black hover:bg-black/5 cursor-pointer"
                    :title="pick('Reset to default size', 'Kembalikan ke ukuran awal')"
                  >
                    {{ pick('Reset', 'Reset') }}
                  </button>
                </div>
              </div>
              <StudioRangeSlider
                v-model="brandLogoHeight"
                :min="LOGO_HEIGHT.min"
                :max="LOGO_HEIGHT.max"
                :step="1"
                :aria-label="pick('Logo height', 'Tinggi logo')"
              />
              <div class="flex justify-between text-[10px] font-707 text-neutral-400 tabular-nums">
                <span>{{ LOGO_HEIGHT.min }}px</span>
                <span>{{ LOGO_HEIGHT.max }}px</span>
              </div>
            </div>

            <!-- Logo Vertical Position Slider -->
            <div v-if="brandLogoUrl" class="flex flex-col gap-[8px] w-full">
              <div class="flex items-center justify-between w-full">
                <p class="font-707 font-medium text-[13px] leading-[18px] text-black">{{ pick('Top Spacing', 'Jarak dari Atas') }}</p>
                <div class="flex items-center gap-1.5">
                  <div class="border-[0.5px] border-[#aaa] focus-within:border-black flex h-[28px] items-center px-2 rounded-[6px] bg-white transition-colors">
                    <input
                      type="number"
                      :min="LOGO_VERTICAL_POSITION.min"
                      :max="LOGO_VERTICAL_POSITION.max"
                      :value="brandLogoVerticalPosition"
                      @change="brandLogoVerticalPosition = clampLogoVerticalPosition(($event.target as HTMLInputElement).value)"
                      class="w-[44px] text-[12px] font-707 text-black text-right outline-none tabular-nums bg-transparent"
                      :aria-label="pick('Logo top spacing in pixels', 'Jarak atas logo dalam piksel')"
                    />
                    <span class="text-[11px] font-707 text-neutral-400 ml-0.5">px</span>
                  </div>
                  <button
                    v-if="brandLogoVerticalPosition !== LOGO_VERTICAL_POSITION.default"
                    type="button"
                    @click="brandLogoVerticalPosition = LOGO_VERTICAL_POSITION.default"
                    class="h-[28px] px-2 rounded-[6px] text-[11px] font-707 text-neutral-600 hover:text-black hover:bg-black/5 cursor-pointer"
                    :title="pick('Reset to default spacing (16px)', 'Kembalikan ke jarak awal (16px)')"
                  >
                    {{ pick('Reset', 'Reset') }}
                  </button>
                </div>
              </div>
              <StudioRangeSlider
                v-model="brandLogoVerticalPosition"
                :min="LOGO_VERTICAL_POSITION.min"
                :max="LOGO_VERTICAL_POSITION.max"
                :step="1"
                :aria-label="pick('Logo top spacing', 'Jarak atas logo')"
              />
              <div class="flex justify-between text-[10px] font-707 text-neutral-400 tabular-nums">
                <span>{{ pick('{min}px (Top)', '{min}px (Atas)', { min: LOGO_VERTICAL_POSITION.min }) }}</span>
                <span>{{ LOGO_VERTICAL_POSITION.max }}px</span>
              </div>
            </div>

            <!-- Logo Alignment (Left, Center, Right) -->
            <div class="flex items-center justify-between w-full">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Logo Position', 'Posisi Logo') }}
              </p>
              <div class="flex gap-[6px] items-center">
                <button 
                  v-for="align in (['left', 'center', 'right'] as const)" 
                  :key="align"
                  @click="brandLogoAlign = align"
                  :class="brandLogoAlign === align ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="w-[64px] h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer"
                >
                  {{ formatAlignLabel(align) }}
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
      </InspectorSection>

      <!-- 2. Text & Overlay Scrim -->
      <InspectorSection :title="pick('Text & Overlay', 'Teks & Lapisan Gelap')" :summary="isBannerTextEnabled ? pick('On', 'Aktif') : pick('Off', 'Mati')">
      <!-- Add Banner Text Section with Apple Style Toggle Switch -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center justify-between w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Show Banner Text', 'Tampilkan Teks Banner') }}
          </p>

          <!-- Apple Liquid Glass Toggle Switch -->
          <button
            type="button"
            role="switch"
            :aria-checked="isBannerTextEnabled"
            @click="toggleBannerText"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
            :class="{ 'is-on': isBannerTextEnabled }"
            :title="pick('Toggle banner text', 'Aktifkan/matikan teks banner')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="isBannerTextEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>

        <!-- Presets (Headline, Subheadline, Text Position, Text Alignment) -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="transform opacity-0 -translate-y-2"
          enter-to-class="transform opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="transform opacity-100 translate-y-0"
          leave-to-class="transform opacity-0 -translate-y-2"
        >
          <div v-if="isBannerTextEnabled" class="flex flex-col gap-[12px] w-full pt-1">
            <!-- Headline -->
            <div class="relative border border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] h-auto items-start px-[14px] py-[6px] rounded-[8px] w-full bg-white transition-all">
              <textarea 
                ref="headlineRef"
                v-model="headline"
                rows="1"
                @input="handleHeadlineInput"
                :placeholder="pick('Heading', 'Judul')"
                class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-none bg-transparent leading-[20px] overflow-hidden p-0 m-0"
              />
              <AiRefineButton
                :text="headline"
                field-role="cover headline"
                widget-type="HeroDrop"
                :sibling-context="subheadline"
                :multiline="true"
                @apply="headline = $event"
              />
            </div>

            <!-- Head Title Font Style Option (H1 Display / H2 Heading / H3 Sub-heading) -->
            <div class="flex items-center justify-between w-full pt-0.5">
              <span class="font-707 text-[12px] text-neutral-500">{{ pick('Heading Size', 'Ukuran Judul') }}</span>
              <div class="flex gap-[6px] items-center">
                <button 
                  type="button"
                  @click="setHeadlineStyle('h1')"
                  :class="currentHeadlineStyle === 'h1' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="w-[44px] h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] cursor-pointer transition-all"
                  :title="pick('Large heading (32px)', 'Judul besar (32px)')"
                >
                  H1
                </button>
                <button 
                  type="button"
                  @click="setHeadlineStyle('h2')"
                  :class="currentHeadlineStyle === 'h2' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="w-[44px] h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] cursor-pointer transition-all"
                  :title="pick('Medium heading (22px)', 'Judul sedang (22px)')"
                >
                  H2
                </button>
                <button 
                  type="button"
                  @click="setHeadlineStyle('h3')"
                  :class="currentHeadlineStyle === 'h3' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="w-[44px] h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] cursor-pointer transition-all"
                  :title="pick('Small heading (18px)', 'Judul kecil (18px)')"
                >
                  H3
                </button>
              </div>
            </div>

            <!-- Subheadline -->
            <div class="relative border border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] h-auto items-start px-[14px] py-[6px] rounded-[8px] w-full bg-white transition-all">
              <textarea 
                ref="subheadlineRef"
                v-model="subheadline"
                rows="1"
                @input="handleSubheadlineInput"
                :placeholder="pick('Subheading', 'Subjudul')"
                class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-none bg-transparent leading-[20px] overflow-hidden p-0 m-0"
              />
              <AiRefineButton
                :text="subheadline"
                field-role="cover subtitle"
                widget-type="HeroDrop"
                :sibling-context="headline"
                :multiline="true"
                @apply="subheadline = $event"
              />
            </div>

            <!-- Tag / Badge (Optional) -->
            <div v-if="!isBadgeOptionOpen && !badge" class="flex items-center w-full pt-0.5">
              <button 
                type="button" 
                @click="showBadgeInput"
                class="apple-glass-btn font-707 text-[12px] flex items-center gap-1.5 py-1.5 px-3 rounded-lg cursor-pointer"
              >
                <Plus class="w-3.5 h-3.5 text-neutral-500" />
                <span>{{ pick('Add Tag', 'Tambah Label') }}</span>
              </button>
            </div>
            <div v-else class="flex flex-col gap-1.5 w-full">
              <div class="flex items-center justify-between">
                <span class="font-707 text-[11px] font-medium text-neutral-600">{{ pick('Tag', 'Label') }}</span>
                <button 
                  type="button" 
                  @click="removeBadge" 
                  class="apple-glass-btn font-707 text-[11px] px-2 py-0.5 rounded-[4px] text-neutral-500 hover:text-red-500 cursor-pointer"
                >
                  {{ pick('Remove', 'Hapus') }}
                </button>
              </div>
              <div class="relative border border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
                <input 
                  ref="badgeInputRef"
                  v-model="badge"
                  :placeholder="pick('e.g. EXCLUSIVE, NEW DROP', 'mis. EKSKLUSIF, RILIS BARU')"
                  class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="badge"
                  field-role="badge tag"
                  widget-type="HeroDrop"
                  :sibling-context="headline"
                  @apply="badge = $event"
                />
              </div>
            </div>

            <!-- Text Position -->
            <div class="flex items-center justify-between w-full pt-1">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Text Position', 'Posisi Teks') }}
              </p>
              <div class="flex gap-[6px] items-center">
                <button 
                  v-for="pos in textPositions" 
                  :key="pos.value"
                  @click="textPosition = pos.value"
                  :class="textPosition === pos.value ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                  class="w-[64px] h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer"
                >
                  {{ pos.label }}
                </button>
              </div>
            </div>

            <!-- Text Alignment -->
            <div class="flex items-center justify-between w-full pt-1">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Text Align', 'Rata Teks') }}
              </p>
              <div class="flex gap-[6px] items-center">
                <button 
                  @click="textAlign = 'left'"
                  :class="textAlign === 'left' ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
                  class="rounded-[6px] size-[32px] flex items-center justify-center cursor-pointer"
                  :title="pick('Align left', 'Rata kiri')"
                >
                  <AlignLeft class="size-3.5" />
                </button>
                <button 
                  @click="textAlign = 'center'"
                  :class="textAlign === 'center' ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
                  class="rounded-[6px] size-[32px] flex items-center justify-center cursor-pointer"
                  :title="pick('Align center', 'Rata tengah')"
                >
                  <AlignCenter class="size-3.5" />
                </button>
                <button 
                  @click="textAlign = 'right'"
                  :class="textAlign === 'right' ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
                  class="rounded-[6px] size-[32px] flex items-center justify-center cursor-pointer"
                  :title="pick('Align right', 'Rata kanan')"
                >
                  <AlignRight class="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <!-- Image Overlay / Scrim Section -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
        <div class="flex items-center justify-between w-full">
          <div>
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Dark Overlay', 'Lapisan Gelap') }}
            </p>
            <p v-if="textPosition === 'center'" class="font-707 text-[10px] text-neutral-400 mt-0.5">
              {{ pick('Turned off automatically when text is centered', 'Otomatis nonaktif saat teks di tengah') }}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            :aria-checked="isOverlayEnabled && textPosition !== 'center'"
            :disabled="textPosition === 'center'"
            @click="toggleOverlay"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
            :class="[
              textPosition === 'center' ? 'opacity-40 !cursor-not-allowed' : '',
              (isOverlayEnabled && textPosition !== 'center') ? 'is-on' : ''
            ]"
            :title="textPosition === 'center' ? pick('Dark overlay is off when text is centered', 'Lapisan gelap nonaktif saat teks di tengah') : pick('Toggle dark overlay', 'Aktifkan/matikan lapisan gelap')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="(isOverlayEnabled && textPosition !== 'center') ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>

        <!-- Scrim Intensity / Opacity Slider -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="transform opacity-0 -translate-y-2"
          enter-to-class="transform opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="transform opacity-100 translate-y-0"
          leave-to-class="transform opacity-0 -translate-y-2"
        >
          <div v-if="isOverlayEnabled" class="flex flex-col gap-[10px] w-full pt-1">
            <div class="flex items-center justify-between w-full">
              <span class="font-707 text-[12px] text-neutral-500">{{ pick('Darkness', 'Kepekatan') }}</span>
              <span class="font-707 text-[12px] font-medium text-black bg-neutral-100 px-2 py-0.5 rounded-[4px]">{{ overlayOpacity }}%</span>
            </div>
            <div class="flex items-center w-full">
              <StudioRangeSlider
                v-model="overlayOpacity"
                :min="0"
                :max="100"
                :step="1"
                :aria-label="pick('Overlay darkness', 'Kepekatan lapisan gelap')"
              />
            </div>
          </div>
        </Transition>
      </div>
      </InspectorSection>

      <!-- 3. Action Button CTA -->
      <InspectorSection :title="pick('Action Button', 'Tombol Aksi')" :summary="isCtaEnabled ? pick('On', 'Aktif') : pick('Off', 'Mati')">
      <div
        class="content-stretch flex flex-col gap-[12px] items-start p-[24px] shrink-0 w-full"
        :class="isCtaEnabled ? 'pb-[18px] border-b border-[#f0f0f0]' : ''"
      >
        <!-- Title row with Apple Style Toggle Switch -->
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Show Action Button', 'Tampilkan Tombol') }}
            </p>
            <InfoHint :text="pick('Add one or two buttons (like Yes / No) on or under this banner.', 'Tambahkan satu atau dua tombol (mis. Ya / Tidak) di atas atau di bawah banner ini.')" />
          </div>

          <!-- Apple Liquid Glass Toggle Switch -->
          <button
            type="button"
            role="switch"
            :aria-checked="isCtaEnabled"
            @click="toggleCta"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
            :class="{ 'is-on': isCtaEnabled }"
            :title="pick('Toggle action button', 'Aktifkan/matikan tombol aksi')"
          >
            <span
              aria-hidden="true"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="isCtaEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <!-- Unified Single & Dual CTA Configuration Sections -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="transform opacity-0 -translate-y-2"
        enter-to-class="transform opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="transform opacity-100 translate-y-0"
        leave-to-class="transform opacity-0 -translate-y-2"
      >
        <div v-if="isCtaEnabled && targetWidget" class="w-full flex flex-col">
          <CtaButtonConfigSections :widget="targetWidget" section="all" control-width-class="w-full" />
        </div>
      </Transition>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { LOGO_HEIGHT, clampLogoHeight, LOGO_VERTICAL_POSITION, clampLogoVerticalPosition } from './logoSize.ts';
import { sizedUrl, isVideoUrl, isVideoFile, registerVideoBlobUrl, unregisterVideoBlobUrl } from '../../services/responsiveImage.ts';
import { vIosAutoplay } from '../../utils/iosVideoAutoplay.ts';
import StudioRangeSlider from '../common/StudioRangeSlider.vue';
import StudioColorPicker from '../common/StudioColorPicker.vue';
import { normalizeHex } from '../../utils/colorUtils.ts';
import { ref, computed, watch, nextTick } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { X, AlignLeft, AlignCenter, AlignRight, ChevronDown, ChevronUp, Check, Trash2, Plus, Crop, Images, Film, Loader2 } from 'lucide-vue-next';
import { uploadMediaDirectly } from '../../services/mediaService.ts';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import CtaButtonConfigSections from './CtaButtonConfigSections.vue';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import type { WidgetItem } from '../../types/editor.ts';
import { useI18n } from '../../i18n/index.ts';

const props = defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick } = useI18n();

const fileInputRef = ref<HTMLInputElement | null>(null);
const logoInputRef = ref<HTMLInputElement | null>(null);
const headlineRef = ref<HTMLTextAreaElement | null>(null);
const subheadlineRef = ref<HTMLTextAreaElement | null>(null);
const badgeInputRef = ref<HTMLInputElement | null>(null);
const isBadgeOptionOpen = ref(false);

const targetWidget = computed<WidgetItem | null>(() => {
  if (editorStore.selectedWidget && editorStore.selectedWidget.type === 'HeroDrop') {
    return editorStore.selectedWidget;
  }
  return editorStore.currentPage?.widget_tree.find(w => w.type === 'HeroDrop') || null;
});

function getTargetWidgetId(): string | null {
  if (targetWidget.value) {
    if (editorStore.selectedWidgetId !== targetWidget.value.id) {
      editorStore.selectWidget(targetWidget.value.id);
    }
    return targetWidget.value.id;
  }
  return null;
}

function updateHeroProps(propsToUpdate: Record<string, any>) {
  const widgetId = getTargetWidgetId();
  if (widgetId) {
    editorStore.updateWidgetProps(widgetId, propsToUpdate);
  }
}

const pinnedSlideIndex = ref<number | null>(null);

// Auto select target widget whenever sidebar opens; unpin slide preview when closing
watch(() => props.isOpen, (open) => {
  if (open) {
    const target = targetWidget.value;
    if (target && editorStore.selectedWidgetId !== target.id) {
      editorStore.selectWidget(target.id);
    }
  } else if (pinnedSlideIndex.value !== null) {
    pinnedSlideIndex.value = null;
    if (targetWidget.value?.props?.editorPreviewSlideIndex != null) {
      editorStore.updateWidgetProps(targetWidget.value.id, { editorPreviewSlideIndex: null });
    }
  }
}, { immediate: true });

function showBadgeInput() {
  isBadgeOptionOpen.value = true;
  nextTick(() => {
    badgeInputRef.value?.focus();
  });
}

function removeBadge() {
  badge.value = '';
  isBadgeOptionOpen.value = false;
  updateHeroProps({ badge: '' });
}

function autoResize(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

function handleHeadlineInput(e: Event) {
  autoResize(e.target as HTMLTextAreaElement);
}

function handleSubheadlineInput(e: Event) {
  autoResize(e.target as HTMLTextAreaElement);
}

const isDragOverMedia = ref(false);
const isDragOverSlideshow = ref(false);
const isUploadingSlideshow = ref(false);
const slideshowFileInputRef = ref<HTMLInputElement | null>(null);
const currentImageUrl = ref('');
const isCurrentSolidSpace = ref(true);
const backgroundMode = ref<'media' | 'slideshow' | 'solid'>('media');
const solidBackgroundColor = ref('#111111');
const slideshowImages = ref<Array<{ id: string; url: string; alt?: string }>>([]);
const slideshowTransition = ref<'kenburns' | 'crossfade' | 'editorial-slide'>('kenburns');
const slideshowIntervalSec = ref<number>(4);
const slideshowIndicators = ref<boolean>(true);

const slideshowTransitionOptions = computed(() => [
  { value: 'kenburns' as const, label: pick('Cinematic', 'Sinematik') },
  { value: 'crossfade' as const, label: pick('Silk Fade', 'Halus') },
  { value: 'editorial-slide' as const, label: pick('Parallax', 'Paralaks') }
]);
const slideshowDurationOptions = [3, 4, 5, 7] as const;

function syncSlideshowToStore(nextSlides: Array<{ id: string; url: string; alt?: string }>) {
  slideshowImages.value = nextSlides;
  const firstUrl = nextSlides[0]?.url || '';
  currentImageUrl.value = firstUrl;
  isCurrentSolidSpace.value = nextSlides.length === 0;
  updateHeroProps({
    backgroundMode: 'slideshow',
    slideshowImages: nextSlides,
    slideshowTransition: slideshowTransition.value,
    slideshowIntervalSec: slideshowIntervalSec.value,
    slideshowIndicators: slideshowIndicators.value,
    imageUrl: firstUrl,
    isSolidSpace: nextSlides.length === 0
  });
}

function setBackgroundMode(mode: 'media' | 'slideshow' | 'solid') {
  backgroundMode.value = mode;
  pinnedSlideIndex.value = null;
  if (mode === 'solid') {
    const hex = normalizeHex(solidBackgroundColor.value, '#111111');
    solidBackgroundColor.value = hex;
    isCurrentSolidSpace.value = false;
    updateHeroProps({
      backgroundMode: 'solid',
      solidBackgroundColor: hex,
      isSolidSpace: false,
      editorPreviewSlideIndex: null
    });
  } else if (mode === 'slideshow') {
    // Preserve existing hero photo as Slide 1 when switching from single media to slideshow
    let seeded = [...slideshowImages.value];
    if (seeded.length === 0 && currentImageUrl.value && !isCurrentSolidSpace.value) {
      seeded = [{ id: `slide_seed_${Date.now()}`, url: currentImageUrl.value, alt: 'Slide 1' }];
    }
    slideshowImages.value = seeded;
    isCurrentSolidSpace.value = seeded.length === 0;
    updateHeroProps({
      backgroundMode: 'slideshow',
      slideshowImages: seeded,
      slideshowTransition: slideshowTransition.value,
      slideshowIntervalSec: slideshowIntervalSec.value,
      slideshowIndicators: slideshowIndicators.value,
      imageUrl: seeded[0]?.url || '',
      isSolidSpace: seeded.length === 0,
      editorPreviewSlideIndex: null
    });
  } else {
    const fallbackUrl = currentImageUrl.value || slideshowImages.value[0]?.url || '';
    currentImageUrl.value = fallbackUrl;
    isCurrentSolidSpace.value = !fallbackUrl;
    updateHeroProps({
      backgroundMode: 'media',
      imageUrl: fallbackUrl,
      isSolidSpace: !fallbackUrl,
      editorPreviewSlideIndex: null
    });
  }
}

function triggerSlideshowUpload() {
  slideshowFileInputRef.value?.click();
}

function openSlideshowGallery() {
  editorStore.openMediaGallery('slideshowSlide');
}

function handleSlideshowFilesChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = input.files ? Array.from(input.files) : [];
  if (files.length > 0) {
    processSlideshowFiles(files);
  }
  input.value = '';
}

function handleSlideshowDrop(event: DragEvent) {
  isDragOverSlideshow.value = false;
  const files = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
  if (files.length > 0) {
    processSlideshowFiles(files);
  }
}

async function processSlideshowFiles(files: File[]) {
  const validFiles = files.filter(f => f.type.startsWith('image/') || isVideoFile(f));
  if (validFiles.length === 0) return;

  let targetWidgetId = getTargetWidgetId();
  if (!targetWidgetId) {
    const newWidget = editorStore.addWidget('HeroDrop', 0, {
      backgroundMode: 'slideshow',
      slideshowImages: [],
      slideshowTransition: slideshowTransition.value,
      slideshowIntervalSec: slideshowIntervalSec.value,
      slideshowIndicators: slideshowIndicators.value,
      isSolidSpace: false,
      ratio: selectedRatio.value || 'Full screen landing page'
    });
    if (!newWidget) return;
    targetWidgetId = newWidget.id;
    editorStore.selectWidget(newWidget.id);
  }

  const pendingEntries = validFiles.map((file, idx) => {
    const isVideo = isVideoFile(file);
    const previewUrl = URL.createObjectURL(file);
    if (isVideo) registerVideoBlobUrl(previewUrl);
    return {
      file,
      isVideo,
      previewUrl,
      slide: {
        id: `slide_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        url: previewUrl,
        alt: file.name.replace(/\.[^/.]+$/, '')
      }
    };
  });

  syncSlideshowToStore([...slideshowImages.value, ...pendingEntries.map(e => e.slide)]);
  isUploadingSlideshow.value = true;

  try {
    await Promise.all(
      pendingEntries.map(async (entry) => {
        try {
          const savedMedia = await uploadMediaDirectly({
            file: entry.file,
            title: entry.slide.alt || 'Slide',
            category: entry.isVideo ? 'Videos' : 'Photos',
            filename: entry.file.name
          });
          if (savedMedia?.url && savedMedia.url !== entry.previewUrl) {
            const updated = slideshowImages.value.map(s =>
              s.id === entry.slide.id ? { ...s, url: savedMedia.url } : s
            );
            syncSlideshowToStore(updated);
            if (entry.isVideo) unregisterVideoBlobUrl(entry.previewUrl);
            URL.revokeObjectURL(entry.previewUrl);
          }
        } catch (err) {
          console.warn('Slideshow slide upload failed:', err);
        }
      })
    );
  } finally {
    isUploadingSlideshow.value = false;
  }
}

function moveSlide(index: number, delta: -1 | 1) {
  const nextIndex = index + delta;
  if (nextIndex < 0 || nextIndex >= slideshowImages.value.length) return;
  const copy = [...slideshowImages.value];
  const [moved] = copy.splice(index, 1);
  copy.splice(nextIndex, 0, moved);
  if (pinnedSlideIndex.value === index) {
    pinnedSlideIndex.value = nextIndex;
    updateHeroProps({ editorPreviewSlideIndex: nextIndex });
  }
  syncSlideshowToStore(copy);
}

function removeSlide(index: number) {
  const copy = slideshowImages.value.filter((_, i) => i !== index);
  if (pinnedSlideIndex.value !== null) {
    if (copy.length === 0) {
      pinnedSlideIndex.value = null;
    } else if (pinnedSlideIndex.value >= copy.length) {
      pinnedSlideIndex.value = copy.length - 1;
    }
    updateHeroProps({ editorPreviewSlideIndex: pinnedSlideIndex.value });
  }
  syncSlideshowToStore(copy);
}

function togglePinSlide(idx: number) {
  pinnedSlideIndex.value = pinnedSlideIndex.value === idx ? null : idx;
  updateHeroProps({ editorPreviewSlideIndex: pinnedSlideIndex.value });
}

function clearPinnedSlide() {
  pinnedSlideIndex.value = null;
  updateHeroProps({ editorPreviewSlideIndex: null });
}

function setSlideshowTransition(style: 'kenburns' | 'crossfade' | 'editorial-slide') {
  slideshowTransition.value = style;
  updateHeroProps({ slideshowTransition: style });
}

function setSlideshowInterval(sec: number) {
  slideshowIntervalSec.value = sec;
  updateHeroProps({ slideshowIntervalSec: sec });
}

function toggleSlideshowIndicators() {
  slideshowIndicators.value = !slideshowIndicators.value;
  updateHeroProps({ slideshowIndicators: slideshowIndicators.value });
}

const ratios = ['Original', 'Full screen landing page', 'Dynamic Fit', '3:4', '4:5', '4:3', '16:9', '9:16', '1:1'];
// Ticket pages follow content height, and content pages with forms/passes should never use 1-screen Dynamic Fit.
const availableRatios = computed(() => {
  const page = editorStore.currentPage;
  if (page?.kind === 'ticket') {
    return ratios.filter(r => r !== 'Full screen landing page' && r !== 'Dynamic Fit');
  }
  const hasNonDynamicFitWidgets = (page?.widget_tree || []).some(
    w => !w.isHidden && w.type !== 'HeroDrop' && w.type !== 'TextBanner' && w.type !== 'ActionButton' && w.type !== 'ModalOverlay'
  );
  return hasNonDynamicFitWidgets ? ratios.filter(r => r !== 'Dynamic Fit') : ratios;
});
const selectedRatio = ref(editorStore.selectedMediaRatio || 'Full screen landing page');

function formatRatioLabel(ratio: string): string {
  if (ratio === 'Original') return pick('Original', 'Asli');
  if (ratio === 'Full screen landing page') return pick('Full Screen', 'Layar Penuh');
  if (ratio === 'Dynamic Fit') return pick('Fit Screen', 'Pas Layar');
  return ratio;
}

const mediaFitOptions = ['Fill the screen', 'Fit to screen', 'Center'] as const;
const selectedMediaFit = ref<'Fill the screen' | 'Fit to screen' | 'Center'>('Fill the screen');

function formatMediaFitLabel(fit: string): string {
  if (fit === 'Fill the screen') return pick('Fill banner', 'Isi penuh');
  if (fit === 'Fit to screen') return pick('Fit whole image', 'Tampilkan utuh');
  if (fit === 'Center') return pick('Center', 'Tengah');
  return fit;
}

function formatAlignLabel(align: 'left' | 'center' | 'right'): string {
  if (align === 'left') return pick('Left', 'Kiri');
  if (align === 'center') return pick('Center', 'Tengah');
  return pick('Right', 'Kanan');
}
const isMediaFitDropdownOpen = ref(false);
const mediaFitBtnRef = ref<HTMLElement | null>(null);
const { style: mediaFitPopoverStyle, menuRef: mediaFitMenuRef } = useModalPopover(mediaFitBtnRef, isMediaFitDropdownOpen, { align: 'right', width: 240 });

function selectMediaFit(fit: 'Fill the screen' | 'Fit to screen' | 'Center') {
  selectedMediaFit.value = fit;
  isMediaFitDropdownOpen.value = false;
  updateHeroProps({ mediaFit: fit });
}

const zeroTopPadding = ref(false);
const isNonCoverTopLayerHero = computed(() => {
  const page = editorStore.pages[editorStore.activePageIndex];
  if (!page || page.kind === 'ticket' || editorStore.activePageIndex === 0) return false;
  const widget = targetWidget.value;
  if (!widget || widget.type !== 'HeroDrop') return false;
  const firstVisible = (page.widget_tree || []).find((w: any) => !w.isHidden && w.type !== 'ModalOverlay');
  return firstVisible?.id === widget.id;
});

function toggleZeroTopPadding() {
  zeroTopPadding.value = !zeroTopPadding.value;
  updateHeroProps({ zeroTopPadding: zeroTopPadding.value });
}

const bannerLinkUrl = ref('');
function handleBannerLinkUrlInput() {
  updateHeroProps({ bannerLinkUrl: bannerLinkUrl.value.trim() });
}
function clearBannerLinkUrl() {
  bannerLinkUrl.value = '';
  updateHeroProps({ bannerLinkUrl: '' });
}

const imagePositionY = ref<number>(50);
const imagePositionX = ref<number>(50);
const imageZoom = ref<number>(100);

const isCustomPositionOrZoom = computed(() => {
  return imagePositionY.value !== 50 || imageZoom.value !== 100;
});

const headlineStyle = ref<'h1' | 'h2' | 'h3'>('h1');

const currentHeadlineStyle = computed<'h1' | 'h2' | 'h3'>({
  get: () => {
    const s: string = (targetWidget.value?.props?.headlineStyle || targetWidget.value?.props?.headTitleStyle || targetWidget.value?.props?.titleTypographyStyle || headlineStyle.value || 'h1') as string;
    if (s === 'h2' || s === 'heading-2') return 'h2';
    if (s === 'h3' || s === 'heading-3') return 'h3';
    return 'h1';
  },
  set: (val: 'h1' | 'h2' | 'h3') => {
    setHeadlineStyle(val);
  }
});

function setHeadlineStyle(style: 'h1' | 'h2' | 'h3') {
  headlineStyle.value = style;
  updateHeroProps({
    headlineStyle: style,
    headTitleStyle: style,
    titleTypographyStyle: style === 'h2' ? 'heading-2' : (style === 'h3' ? 'heading-3' : 'headline-1')
  });
}

function resetImagePositionAndZoom() {
  imagePositionY.value = 50;
  imagePositionX.value = 50;
  imageZoom.value = 100;
  updateHeroProps({
    imagePosition: 'center',
    imagePositionY: 50,
    imagePositionX: 50,
    imageZoom: 100
  });
}

function openMediaGallery() {
  getTargetWidgetId();
  editorStore.openMediaGallery('bannerImage');
}

function openMediaGalleryForLogo() {
  getTargetWidgetId();
  editorStore.openMediaGallery('brandLogo');
}

const textPositions = computed(() => [
  { label: pick('Bottom', 'Bawah'), value: 'bottom' as const },
  { label: pick('Center', 'Tengah'), value: 'center' as const },
  { label: pick('Top', 'Atas'), value: 'top' as const },
]);

// Brand Logo state (Only active when banner is at the top of the canvas, index 0)
const isTopPosition = computed(() => {
  const tree = editorStore.currentPage?.widget_tree || [];
  const target = targetWidget.value;
  if (!target || tree.length === 0) return false;
  return tree[0]?.id === target.id;
});

const isBrandLogoEnabled = ref(false);
const brandLogoUrl = ref('');
const brandLogoAlign = ref<'left' | 'center' | 'right'>('left');
const brandLogoHeight = ref<number>(LOGO_HEIGHT.default);
const brandLogoVerticalPosition = ref<number>(LOGO_VERTICAL_POSITION.default);
const isDragOverLogo = ref(false);

const badge = ref('');
const headline = ref('');
const subheadline = ref('');
const textAlign = ref<'left' | 'center' | 'right'>('left');
const textPosition = ref<'bottom' | 'center' | 'top'>('bottom');
const isBannerTextEnabled = ref(false);

const isOverlayEnabled = ref(false);
const overlayOpacity = ref(50);

const isCtaEnabled = computed(() => {
  const p = targetWidget.value?.props;
  if (!p) return false;
  if (typeof p.isCtaEnabled === 'boolean') return p.isCtaEnabled;
  return !!(p.buttonText || p.ctaLabel || p.showButton);
});

function toggleBrandLogo() {
  if (!isTopPosition.value) return;
  isBrandLogoEnabled.value = !isBrandLogoEnabled.value;
  updateHeroProps({
    isBrandLogoEnabled: isBrandLogoEnabled.value
  });
}

function triggerLogoUpload() {
  logoInputRef.value?.click();
}

function handleLogoFileChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    processLogoFile(file);
  }
}

function handleLogoDrop(event: DragEvent) {
  isDragOverLogo.value = false;
  const jsonStr = event.dataTransfer?.getData('application/json');
  if (jsonStr) {
    try {
      const data = JSON.parse(jsonStr);
      if (data?.customProps?.imageUrl) {
        brandLogoUrl.value = data.customProps.imageUrl;
        isBrandLogoEnabled.value = true;
        updateHeroProps({
          brandLogoUrl: data.customProps.imageUrl,
          isBrandLogoEnabled: true
        });
        return;
      }
    } catch (_) {}
  }
  const file = event.dataTransfer?.files?.[0];
  if (file) {
    processLogoFile(file);
  }
}

function processLogoFile(file: File) {
  const reader = new FileReader();
  reader.onload = async (e) => {
    const result = e.target?.result as string;
    if (result) {
      brandLogoUrl.value = result;
      isBrandLogoEnabled.value = true;
      updateHeroProps({
        brandLogoUrl: result,
        isBrandLogoEnabled: true
      });
      
      const savedMedia = await uploadMediaDirectly({
        dataUrl: result,
        title: file.name.replace(/\.[^/.]+$/, ""),
        category: 'Logo',
        filename: file.name
      });

      if (savedMedia?.url) {
        brandLogoUrl.value = savedMedia.url;
        updateHeroProps({
          brandLogoUrl: savedMedia.url,
          isBrandLogoEnabled: true
        });
      }
    }
  };
  reader.readAsDataURL(file);
}

function removeBrandLogo() {
  brandLogoUrl.value = '';
  brandLogoVerticalPosition.value = LOGO_VERTICAL_POSITION.default;
  updateHeroProps({
    brandLogoUrl: '',
    brandLogoVerticalPosition: LOGO_VERTICAL_POSITION.default
  });
}

function toggleBannerText() {
  isBannerTextEnabled.value = !isBannerTextEnabled.value;
  updateHeroProps({
    showBannerText: isBannerTextEnabled.value
  });
}

function toggleOverlay() {
  if (textPosition.value === 'center') return;
  isOverlayEnabled.value = !isOverlayEnabled.value;
  updateHeroProps({
    isOverlayEnabled: isOverlayEnabled.value,
    overlayOpacity: overlayOpacity.value
  });
}

function toggleCta() {
  const next = !isCtaEnabled.value;
  const p = targetWidget.value?.props || {};
  const existingText = p.buttonText || p.ctaLabel || p.label || '';
  const updatedButtonText = next ? (existingText || 'Action') : '';
  const currentVar = p.variant || p.buttonVariant || 'black';
  updateHeroProps({
    isCtaEnabled: next,
    showButton: next,
    buttonText: updatedButtonText,
    ctaLabel: updatedButtonText,
    buttonVariant: currentVar,
    variant: currentVar,
    layoutMode: p.layoutMode || 'single',
    dualOrientation: p.dualOrientation || 'horizontal'
  });
}

function triggerUpload() {
  fileInputRef.value?.click();
}

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    processFile(file);
  }
  target.value = '';
}

function handleMediaDrop(event: DragEvent) {
  isDragOverMedia.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) {
    processFile(file);
  }
}

const isUploadingMedia = ref(false);
const isCurrentMediaVideo = computed(() => isVideoUrl(currentImageUrl.value));
const isVideoLoopEnabled = computed(() => targetWidget.value?.props?.videoLoop !== false);

function toggleVideoLoop() {
  updateHeroProps({
    videoLoop: !isVideoLoopEnabled.value
  });
}

async function processFile(file: File) {
  const isVideo = isVideoFile(file);
  const previewUrl = URL.createObjectURL(file);
  if (isVideo) registerVideoBlobUrl(previewUrl);

  let targetWidgetId = getTargetWidgetId();
  if (!targetWidgetId) {
    const newWidget = editorStore.addWidget('HeroDrop', 0, {
      imageUrl: previewUrl,
      isSolidSpace: false,
      ratio: selectedRatio.value || 'Full screen landing page'
    });
    targetWidgetId = newWidget.id;
    editorStore.selectWidget(newWidget.id);
  }

  currentImageUrl.value = previewUrl;
  isCurrentSolidSpace.value = false;
  if (targetWidgetId) {
    editorStore.updateWidgetProps(targetWidgetId, {
      imageUrl: previewUrl,
      isSolidSpace: false
    });
  }

  isUploadingMedia.value = true;
  try {
    const savedMedia = await uploadMediaDirectly({
      file,
      title: file.name.replace(/\.[^/.]+$/, ''),
      category: isVideo ? 'Videos' : 'Photos',
      filename: file.name
    });

    if (savedMedia?.url && savedMedia.url !== previewUrl) {
      currentImageUrl.value = savedMedia.url;
      if (targetWidgetId) {
        editorStore.updateWidgetProps(targetWidgetId, {
          imageUrl: savedMedia.url,
          isSolidSpace: false
        });
      }
      if (isVideo) unregisterVideoBlobUrl(previewUrl);
      URL.revokeObjectURL(previewUrl);
    }
  } catch (uploadErr) {
    console.warn('Server upload failed, keeping local preview:', uploadErr);
    editorStore.showToast(
      pick('Could not upload media to server — please try again.', 'Gagal mengunggah media ke server — silakan coba lagi.')
    );
  } finally {
    isUploadingMedia.value = false;
  }
}

function handleUploadThumbError() {
  currentImageUrl.value = '';
  isCurrentSolidSpace.value = true;
  updateHeroProps({
    imageUrl: '',
    isSolidSpace: true
  });
}

function removeUploadedMedia() {
  currentImageUrl.value = '';
  isCurrentSolidSpace.value = true;
  updateHeroProps({
    imageUrl: '',
    isSolidSpace: true
  });
}

// Sync from target widget
watch(targetWidget, (widget) => {
  if (widget) {
    selectedRatio.value = widget.props.ratio || 'Full screen landing page';
    
    // Brand Logo Sync
    if (typeof widget.props.isBrandLogoEnabled === 'boolean') {
      isBrandLogoEnabled.value = widget.props.isBrandLogoEnabled;
    } else {
      isBrandLogoEnabled.value = !!widget.props.brandLogoUrl;
    }
    brandLogoUrl.value = widget.props.brandLogoUrl || '';
    brandLogoAlign.value = widget.props.brandLogoAlign || 'left';
    brandLogoHeight.value = clampLogoHeight(widget.props.brandLogoHeight);
    brandLogoVerticalPosition.value = clampLogoVerticalPosition(widget.props.brandLogoVerticalPosition ?? widget.props.brandLogoTop);

    badge.value = widget.props.badge || '';
    isBadgeOptionOpen.value = !!widget.props.badge;
    headline.value = widget.props.headline || widget.props.title || '';
    subheadline.value = widget.props.subheadline || widget.props.subtitle || '';
    const rawHeadlineStyle = widget.props.headlineStyle || widget.props.headTitleStyle || widget.props.titleTypographyStyle;
    if (rawHeadlineStyle === 'h2' || rawHeadlineStyle === 'heading-2') {
      headlineStyle.value = 'h2';
    } else if (rawHeadlineStyle === 'h3' || rawHeadlineStyle === 'heading-3') {
      headlineStyle.value = 'h3';
    } else {
      headlineStyle.value = 'h1';
    }
    textAlign.value = widget.props.textAlign || 'left';
    textPosition.value = widget.props.textPosition || 'bottom';
    currentImageUrl.value = widget.props.imageUrl || '';
    backgroundMode.value = widget.props.backgroundMode === 'solid'
      ? 'solid'
      : (widget.props.backgroundMode === 'slideshow' ? 'slideshow' : 'media');
    solidBackgroundColor.value = normalizeHex(widget.props.solidBackgroundColor, '#111111');
    slideshowImages.value = Array.isArray(widget.props.slideshowImages)
      ? widget.props.slideshowImages
          .filter((s: any) => s && typeof s.url === 'string' && s.url.trim())
          .map((s: any, idx: number) => ({ id: s.id || `slide_${idx}`, url: s.url, alt: s.alt || '' }))
      : [];
    slideshowTransition.value =
      widget.props.slideshowTransition === 'crossfade' || widget.props.slideshowTransition === 'editorial-slide'
        ? widget.props.slideshowTransition
        : 'kenburns';
    slideshowIntervalSec.value = typeof widget.props.slideshowIntervalSec === 'number'
      ? widget.props.slideshowIntervalSec
      : 4;
    slideshowIndicators.value = widget.props.slideshowIndicators !== false;
    pinnedSlideIndex.value = typeof widget.props.editorPreviewSlideIndex === 'number'
      ? widget.props.editorPreviewSlideIndex
      : null;
    isCurrentSolidSpace.value = widget.props.backgroundMode === 'solid'
      ? false
      : (widget.props.backgroundMode === 'slideshow'
          ? slideshowImages.value.length === 0
          : (widget.props.isSolidSpace ?? (!widget.props.imageUrl)));
    selectedMediaFit.value = widget.props.mediaFit || 'Fill the screen';
    zeroTopPadding.value = widget.props.zeroTopPadding === true;
    bannerLinkUrl.value = String(widget.props.bannerLinkUrl || '');
    imagePositionY.value = typeof widget.props.imagePositionY === 'number' 
      ? widget.props.imagePositionY 
      : (widget.props.imagePosition === 'top' ? 0 : (widget.props.imagePosition === 'bottom' ? 100 : 50));
    imagePositionX.value = typeof widget.props.imagePositionX === 'number' ? widget.props.imagePositionX : 50;
    imageZoom.value = typeof widget.props.imageZoom === 'number' ? widget.props.imageZoom : 100;
    
    if (typeof widget.props.isOverlayEnabled === 'boolean') {
      isOverlayEnabled.value = widget.props.isOverlayEnabled;
    } else {
      isOverlayEnabled.value = false;
    }
    overlayOpacity.value = typeof widget.props.overlayOpacity === 'number' ? widget.props.overlayOpacity : 50;

    if (typeof widget.props.showBannerText === 'boolean') {
      isBannerTextEnabled.value = widget.props.showBannerText;
    } else {
      isBannerTextEnabled.value = !!(widget.props.headline || widget.props.title || widget.props.subheadline || widget.props.subtitle);
    }

    nextTick(() => {
      autoResize(headlineRef.value);
      autoResize(subheadlineRef.value);
    });
  }
}, { immediate: true });

watch(solidBackgroundColor, (newHex) => {
  if (backgroundMode.value !== 'solid') return;
  const clean = normalizeHex(newHex, '#111111');
  if (targetWidget.value?.props?.solidBackgroundColor !== clean || targetWidget.value?.props?.backgroundMode !== 'solid') {
    updateHeroProps({
      backgroundMode: 'solid',
      solidBackgroundColor: clean,
      isSolidSpace: false
    });
  }
});

watch(isBrandLogoEnabled, (newVal) => {
  updateHeroProps({ isBrandLogoEnabled: newVal });
});

watch(brandLogoUrl, (newUrl) => {
  if (targetWidget.value?.props?.brandLogoUrl !== newUrl) {
    updateHeroProps({ brandLogoUrl: newUrl });
  }
});

watch(() => targetWidget.value?.props?.brandLogoUrl, (storeUrl) => {
  if (storeUrl !== undefined && storeUrl !== brandLogoUrl.value) {
    brandLogoUrl.value = storeUrl || '';
  }
});

watch(brandLogoAlign, (newAlign) => {
  updateHeroProps({ brandLogoAlign: newAlign });
});

watch(brandLogoHeight, (height) => {
  const clamped = clampLogoHeight(height);
  if (clamped !== height) {
    brandLogoHeight.value = clamped;
    return;
  }
  if (clamped !== clampLogoHeight(targetWidget.value?.props?.brandLogoHeight)) {
    updateHeroProps({ brandLogoHeight: clamped });
  }
});

watch(brandLogoVerticalPosition, (val) => {
  const clamped = clampLogoVerticalPosition(val);
  if (clamped !== val) {
    brandLogoVerticalPosition.value = clamped;
    return;
  }
  if (clamped !== clampLogoVerticalPosition(targetWidget.value?.props?.brandLogoVerticalPosition ?? targetWidget.value?.props?.brandLogoTop)) {
    updateHeroProps({ brandLogoVerticalPosition: clamped });
  }
});

watch(isBannerTextEnabled, (newVal) => {
  updateHeroProps({ showBannerText: newVal });
});

watch(isOverlayEnabled, (newVal) => {
  updateHeroProps({ isOverlayEnabled: newVal });
});

watch(overlayOpacity, (newVal) => {
  updateHeroProps({ overlayOpacity: newVal });
});

watch(() => editorStore.selectedMediaRatio, (newRatio) => {
  if (newRatio) {
    selectedRatio.value = newRatio;
  }
});

watch(selectedRatio, (newRatio) => {
  updateHeroProps({ ratio: newRatio });
});

watch(badge, (newBadge) => {
  updateHeroProps({ badge: newBadge });
});

watch(headline, (newHeadline) => {
  updateHeroProps({ headline: newHeadline, title: newHeadline });
  nextTick(() => autoResize(headlineRef.value));
});

watch(subheadline, (newSub) => {
  updateHeroProps({ subheadline: newSub, subtitle: newSub });
  nextTick(() => autoResize(subheadlineRef.value));
});

watch(textAlign, (newAlign) => {
  updateHeroProps({ textAlign: newAlign });
});

watch(textPosition, (newPos) => {
  if (newPos === 'center') {
    isOverlayEnabled.value = false;
  }
  updateHeroProps({ 
    textPosition: newPos,
    ...(newPos === 'center' ? { isOverlayEnabled: false } : {})
  });
});

watch(imagePositionY, (newVal) => {
  const currentY = targetWidget.value?.props?.imagePositionY ?? (targetWidget.value?.props?.imagePosition === 'top' ? 0 : (targetWidget.value?.props?.imagePosition === 'bottom' ? 100 : 50));
  if (newVal !== currentY) {
    const preset = newVal === 0 ? 'top' : (newVal === 100 ? 'bottom' : (newVal === 50 ? 'center' : 'custom'));
    updateHeroProps({
      imagePositionY: newVal,
      imagePosition: preset
    });
  }
});

watch(imageZoom, (newVal) => {
  const currentZoom = targetWidget.value?.props?.imageZoom || 100;
  if (newVal !== currentZoom) {
    updateHeroProps({
      imageZoom: newVal
    });
  }
});
</script>
