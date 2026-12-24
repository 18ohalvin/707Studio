<template>
  <div 
    class="group/artboard relative select-none"
    :data-canvas-funnel-index="!isMiniPreview && !isPreviewModal && !isLivePage && !isTicketPage && pageIndex !== undefined ? pageIndex : undefined"
    :class="[
      isTicketPage
        ? 'w-[340px] h-auto shrink-0'
        : isLivePage 
        ? 'w-full h-full min-h-0 flex flex-col flex-1 overflow-hidden' 
        : (isPreviewModal
            ? 'w-full h-full min-h-0 flex flex-col flex-1 overflow-hidden'
            : 'w-[393px] h-[852px] shrink-0')
    ]"
    @click="handleSelectThisPage"
    @dblclick.stop="handleDoubleClickThisPage"
  >
    <!-- Crisp 707 Blue Vertical Drop Beam (Shown while dragging a page across artboards) -->
    <div
      v-if="pageDropSide === 'left'"
      class="pointer-events-none absolute -left-[34px] top-[18px] bottom-[18px] w-[3px] rounded-full bg-[#0D72CB] shadow-[0_0_16px_rgba(13,114,203,0.55)] z-[85]"
    >
      <span class="absolute -top-[4px] left-1/2 -translate-x-1/2 size-[9px] rounded-full bg-white border-[2px] border-[#0D72CB]" />
      <span class="absolute -bottom-[4px] left-1/2 -translate-x-1/2 size-[9px] rounded-full bg-white border-[2px] border-[#0D72CB]" />
    </div>
    <div
      v-if="pageDropSide === 'right'"
      class="pointer-events-none absolute -right-[34px] top-[18px] bottom-[18px] w-[3px] rounded-full bg-[#0D72CB] shadow-[0_0_16px_rgba(13,114,203,0.55)] z-[85]"
    >
      <span class="absolute -top-[4px] left-1/2 -translate-x-1/2 size-[9px] rounded-full bg-white border-[2px] border-[#0D72CB]" />
      <span class="absolute -bottom-[4px] left-1/2 -translate-x-1/2 size-[9px] rounded-full bg-white border-[2px] border-[#0D72CB]" />
    </div>

    <!-- Hover-Reveal "+ Insert Page Before" Gap Trigger (Before Page 1 & Between Every Funnel Artboard — Zero Layout Shift) -->
    <div
      v-if="!isMiniPreview && !isPreviewModal && !isLivePage && !isTicketPage && !editorStore.isReadOnlyViewer && draggingPageIndex === null"
      @click.stop
      @dblclick.stop
      class="group/insert-gap absolute -left-[56px] top-1/2 -translate-y-1/2 w-[48px] h-[240px] flex items-center justify-center z-[65] pointer-events-auto"
    >
      <button
        type="button"
        @click.stop="editorStore.insertPageAt(pageIndex ?? 0)"
        class="opacity-0 group-hover/insert-gap:opacity-100 focus:opacity-100 scale-90 group-hover/insert-gap:scale-100 size-[34px] rounded-full border-[0.5px] flex items-center justify-center transition-all duration-200 cursor-pointer backdrop-blur-xl apple-press"
        :class="isEditorDark
          ? 'bg-[#222224]/92 hover:bg-white text-white/85 hover:text-[#111111] border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.48)]'
          : 'bg-white/92 hover:bg-[#111111] text-[#111111] hover:text-white border-black/14 shadow-[0_8px_24px_rgba(0,0,0,0.12)]'"
        :title="(pageIndex ?? 0) === 0 ? pick('Insert blank page before Page 1', 'Sisipkan halaman kosong sebelum Halaman 1') : pick(`Insert blank page between Page ${pageIndex} & Page ${(pageIndex ?? 0) + 1}`, `Sisipkan halaman kosong antara Halaman ${pageIndex} & Halaman ${(pageIndex ?? 0) + 1}`)"
        :aria-label="(pageIndex ?? 0) === 0 ? pick('Insert page before Page 1', 'Sisipkan halaman sebelum Halaman 1') : pick(`Insert page before Page ${(pageIndex ?? 0) + 1}`, `Sisipkan halaman sebelum Halaman ${(pageIndex ?? 0) + 1}`)"
      >
        <Plus class="w-[15px] h-[15px] stroke-[2]" />
      </button>
    </div>

    <!-- Artboard Tab Label (Positioned absolutely above artboard so it never pushes or shifts canvas vertical centering) -->
    <template v-if="!isMiniPreview && !isPreviewModal && !isLivePage">
      <div 
        v-if="isSelected || (!isTicketPage && funnelPageCount > 1)"
        ref="pagePillRef"
        @pointerdown.stop="handlePagePillPointerDown"
        class="animate-apple-pop absolute bottom-full left-0 mb-[12px] group border-[0.5px] border-solid content-stretch flex h-[28px] items-center justify-center px-[10px] rounded-full shadow-sm transition-all cursor-grab active:cursor-grabbing will-change-transform backdrop-blur-md z-[70]"
        :class="[
          isSelected ? 'opacity-100' : 'opacity-0 group-hover/artboard:opacity-100',
          editorStore.isCanvasSpotlightActive && isSelected
            ? (isEditorDark
                ? 'bg-white hover:bg-white/90 border-white text-[#111111] shadow-[0_6px_18px_rgba(0,0,0,0.45)]'
                : 'bg-[#111111] hover:bg-black border-[#111111] text-white shadow-[0_6px_18px_rgba(0,0,0,0.22)]')
            : (isEditorDark
                ? 'bg-[#1a1a1a]/88 hover:bg-[#262626]/95 border-white/15 hover:border-white/35 text-[#f5f5f5]'
                : 'bg-white/80 hover:bg-white/95 border-black/12 hover:border-black/35 text-[#111111]')
        ]"
        :style="{
          transform: `scale(${100 / editorStore.zoomLevel})`,
          transformOrigin: 'bottom left'
        }"
        @click.stop="handlePagePillClick"
        @dblclick.stop
        :title="isTicketPage ? pick('Design the downloadable ticket PDF. Guest details fill in automatically for each guest.', 'Desain tiket PDF yang bisa diunduh. Data tamu otomatis terisi untuk setiap orang.') : (isEditingPageName ? '' : pick('Drag handle to reorder page · Click name to rename', 'Geser pegangan untuk atur urutan · Klik nama untuk ubah'))"
      >
        <!-- View mode -->
        <div v-if="!isEditingPageName" class="flex items-center gap-[5px]">
          <!-- Draggable Page Reorder Grip Handle -->
          <span
            v-if="!isTicketPage && !editorStore.isReadOnlyViewer && funnelPageCount > 1"
            @click.stop
            class="inline-flex items-center justify-center -ml-[3px] pr-[2px] opacity-45 group-hover:opacity-85 cursor-grab active:cursor-grabbing transition-opacity"
            :title="pick('Drag to reorder page', 'Geser untuk urutkan halaman')"
          >
            <GripVertical class="w-[12.5px] h-[12.5px] stroke-[2]" />
          </span>

          <span
            v-if="page?.audience === 'vip'"
            class="inline-flex items-center px-[5px] py-[1px] rounded-full font-sans text-[9px] font-medium uppercase shrink-0"
            :class="editorStore.isCanvasSpotlightActive && isSelected
              ? (isEditorDark ? 'bg-[#0D72CB] text-white' : 'bg-[#0D72CB] text-white')
              : (isEditorDark ? 'bg-[#0D72CB]/25 text-[#6BB6F6]' : 'bg-[#0D72CB]/12 text-[#0D72CB]')"
          >
            VIP
          </span>
          <p class="font-sans font-normal text-[11.5px] tracking-[-0.01em] whitespace-nowrap">
            <template v-if="isTicketPage">{{ pick('Ticket · PDF — height fits its content; not shown as a funnel page', 'Tiket · PDF — tinggi otomatis ikut isi; tidak tampil sebagai halaman biasa') }}</template>
            <template v-else-if="page?.audience === 'vip'">{{ currentPageName }}</template>
            <template v-else>{{ pick('Page', 'Halaman') }} {{ pageNumber }}: {{ currentPageName }}</template>
          </p>
          <Pencil v-if="!isTicketPage" class="w-2.5 h-2.5 opacity-0 group-hover:opacity-65 transition-opacity" />
        </div>

        <!-- Edit mode -->
        <div v-else class="flex items-center gap-1.5 relative" @click.stop>
          <span class="font-sans font-normal text-[11.5px] opacity-60 whitespace-nowrap select-none">
            {{ pick('Page', 'Halaman') }} {{ pageNumber }}:
          </span>
          <input 
            ref="pageNameInputRef"
            v-model="pageNameInput"
            @keydown.enter.prevent="savePageName()"
            @keydown.esc.prevent="cancelPageName"
            @blur="savePageName()"
            class="font-sans font-normal text-[11.5px] !bg-transparent border-b outline-none px-0.5 py-0 w-auto min-w-[72px] max-w-[140px]"
            :class="isEditorDark ? 'text-white border-white/55' : 'text-[#111111] border-black/60'"
          />
          <button 
            type="button"
            @click.stop="savePageName()" 
            class="size-4 rounded-full flex items-center justify-center transition-colors cursor-pointer"
            :class="isEditorDark ? 'text-white/80 hover:text-white hover:bg-white/10' : 'text-black/75 hover:text-black hover:bg-black/8'"
            :title="pick('Save name', 'Simpan nama')"
          >
            <Check class="w-3 h-3" />
          </button>
        </div>
      </div>
    </template>

    <!-- Figma-Style Live Widget & Canvas Comment Pins Layer (Canvas Edit Mode Only) -->
    <CanvasCommentLayer
      v-if="page && !isMiniPreview && !isPreviewModal && !isLivePage && !editorStore.isTemplateMode"
      :page="page"
      :page-index="pageIndex ?? 0"
      :artboard-el="artboardFrameRef"
    />

    <!-- Main Artboard (Figma Node 63:3386 / 134:4207) -->
    <div 
      ref="artboardFrameRef"
      data-artboard-frame="true"
      @wheel="handleArtboardWheel"
      class="relative flex flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
      :class="[
        'bg-[#f2f2f2]',
        isTicketPage
          ? ((isPreviewModal || isLivePage) ? 'w-[340px] h-auto border-none shadow-none' : 'border-[0.5px] w-[340px] h-auto min-h-[240px] rounded-[16px]')
          : isLivePage
          ? 'w-full h-full min-h-0 flex-1 border-none shadow-none'
          : (isPreviewModal
              ? 'w-full h-full min-h-0 flex-1 border-none shadow-none'
              : (isMiniPreview 
                  ? 'w-[393px] h-[852px] border-none shadow-none' 
                  : 'border-[0.5px] w-[393px] h-[852px] rounded-[16px]')),
        !isMiniPreview && !isPreviewModal && !isLivePage && draggingPageIndex === pageIndex
          ? '!opacity-45 !scale-[0.975]'
          : '',
        !isMiniPreview && !isPreviewModal && !isLivePage && isSelected 
          ? (editorStore.isCanvasSpotlightActive
              ? (isEditorDark
                  ? 'border-white/35 scale-100 opacity-100 shadow-[0_36px_88px_rgba(0,0,0,0.75),0_10px_24px_rgba(0,0,0,0.48)]'
                  : 'border-black/40 scale-100 opacity-100 shadow-[0_32px_80px_rgba(0,0,0,0.18),0_10px_24px_rgba(0,0,0,0.08)]')
              : (isEditorDark
                  ? 'border-white/20 scale-100 opacity-100 shadow-[0_24px_60px_rgba(0,0,0,0.62),0_4px_16px_rgba(0,0,0,0.38)]'
                  : 'border-black/15 scale-100 opacity-100 shadow-[0_20px_52px_rgba(0,0,0,0.11),0_4px_14px_rgba(0,0,0,0.05)]'))
          : (!isMiniPreview && !isPreviewModal && !isLivePage
              ? (editorStore.isCanvasSpotlightActive
                  ? 'border-neutral-300/70 scale-[0.975] opacity-45 hover:opacity-80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] cursor-pointer'
                  : 'border-neutral-300/80 scale-100 opacity-100 shadow-[0_8px_28px_rgba(0,0,0,0.06)] cursor-pointer')
              : '')
      ]"
    >
      <!-- Apple Keynote / Freeform Canvas Frame: Crisp Neutral Hairline Elevation (Popped in Double-Click Spotlight) -->
      <div 
        v-if="!isMiniPreview && !isPreviewModal && !isLivePage && isSelected" 
        class="pointer-events-none absolute inset-0 z-50 border-solid rounded-[16px] transition-all duration-300"
        :class="editorStore.isCanvasSpotlightActive
          ? (isEditorDark ? 'border-[1px] border-white/40' : 'border-[1px] border-black/45')
          : (isEditorDark ? 'border-[0.75px] border-white/25' : 'border-[0.75px] border-black/22')"
      />

      <!-- Full-Page Soft Ambient Breathing Background for Active Live Queue Pass (Fills Entire #F2F2F2 Viewport; skipped on Drop-Off QR only) -->
      <div
        v-if="activeLiveQueuePassStatus && activeLiveQueuePassStatus.kind !== 'dropoff'"
        class="queue-ambient-page pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#f2f2f2]"
        :class="[
          (activeLiveQueuePassStatus.kind === 'calling' || activeLiveQueuePassStatus.kind === 'ready_pickup' || activeLiveQueuePassStatus.kind === 'completed') ? 'is-calling' : '',
          activeLiveQueuePassStatus.kind === 'yellow' ? 'is-almost' : '',
          (activeLiveQueuePassStatus.kind === 'red' || activeLiveQueuePassStatus.kind === 'black') ? 'is-expired' : ''
        ]"
        aria-hidden="true"
      >
        <div class="queue-ambient-wash" />
        <div class="queue-ambient-orb queue-ambient-orb-a" />
        <div class="queue-ambient-orb queue-ambient-orb-b" />
        <div class="queue-ambient-orb queue-ambient-orb-c" />
      </div>

      <!-- Fixed 48px Header Bar — Rendered ONLY on Cover (Page 1) and Ticket Summary / Confirmation pages -->
      <div 
        v-if="!isTicketPage && isCoverHeaderPage"
        class="sticky top-0 left-0 right-0 h-[48px] w-full z-30 flex items-center px-[24px] shrink-0"
        :class="[
          activeLiveQueuePassStatus && activeLiveQueuePassStatus.kind !== 'dropoff' ? 'bg-transparent' : 'bg-[#f2f2f2]',
          isBilingualCampaign ? 'justify-between' : 'justify-end'
        ]"
      >
        <div
          v-if="isBilingualCampaign"
          class="inline-flex items-center border-[0.5px] border-black/20 bg-white/80 backdrop-blur-sm select-none"
          @click.stop
        >
          <button
            type="button"
            @click.stop="setActiveGuestLocale('en')"
            class="px-[8px] py-[4px] font-707 text-[10px] leading-none font-medium uppercase cursor-pointer transition-colors border-0"
            :class="activeGuestLocale === 'en' ? 'bg-black text-white' : 'bg-transparent text-black/55 hover:text-black'"
          >EN</button>
          <button
            type="button"
            @click.stop="setActiveGuestLocale('id')"
            class="px-[8px] py-[4px] font-707 text-[10px] leading-none font-medium uppercase cursor-pointer transition-colors border-0"
            :class="activeGuestLocale === 'id' ? 'bg-black text-white' : 'bg-transparent text-black/55 hover:text-black'"
          >ID</button>
        </div>
        <div class="h-[15px] w-[48px] relative flex items-center justify-end">
          <img 
            :src="FIGMA_ASSETS.logo707Mark" 
            alt="707 Logo" 
            class="size-full object-contain pointer-events-none" 
            @error="handleLogoError"
          />
          <span v-if="logoFailed" class="font-black text-[12px] tracking-tighter text-black">707</span>
        </div>
      </div>

      <!-- Floating EN | ID Switcher on Non-Header Form / T&C / TimeSlot Pages when Bilingual Mode is Active -->
      <div
        v-if="!isTicketPage && !isCoverHeaderPage && isBilingualCampaign"
        class="absolute top-[10px] right-[20px] z-30 inline-flex items-center border-[0.5px] border-black/20 bg-white/85 backdrop-blur-sm select-none"
        :style="isLivePage ? { top: 'calc(10px + env(safe-area-inset-top, 0px))' } : undefined"
        @click.stop
      >
        <button
          type="button"
          @click.stop="setActiveGuestLocale('en')"
          class="px-[8px] py-[4px] font-707 text-[10px] leading-none font-medium uppercase cursor-pointer transition-colors border-0"
          :class="activeGuestLocale === 'en' ? 'bg-black text-white' : 'bg-transparent text-black/55 hover:text-black'"
        >EN</button>
        <button
          type="button"
          @click.stop="setActiveGuestLocale('id')"
          class="px-[8px] py-[4px] font-707 text-[10px] leading-none font-medium uppercase cursor-pointer transition-colors border-0"
          :class="activeGuestLocale === 'id' ? 'bg-black text-white' : 'bg-transparent text-black/55 hover:text-black'"
        >ID</button>
      </div>

      <!-- Blank Canvas / Active Widgets Container (Platform-Exact Top Clearance on Non-Cover Pages: iPhone 64px incl. Dynamic Island, Android 32px) -->
      <div 
        ref="scrollContainerRef"
        @click.self="handleArtboardClick"
        @scroll="handleScroll"
        @wheel.stop="handleArtboardWheel"
        @mousedown="handleArtboardMouseDown"
        class="artboard-scroll-container flex-1 min-h-0 flex flex-col no-scrollbar px-0 pb-0 relative z-10 overscroll-contain will-change-scroll select-none w-full"
        :class="[
          activeLiveQueuePassStatus && activeLiveQueuePassStatus.kind !== 'dropoff' ? 'bg-transparent' : 'bg-[#f2f2f2]',
          isDragOver ? 'bg-neutral-200/60' : '',
          isTicketPage ? '!overflow-visible flex-none pt-[20px] pb-[20px]' : '',
          isSingleFullScreenHero ? 'overflow-hidden cursor-default' : (isArtboardDragging ? 'cursor-grabbing' : (isContentScrollable ? 'cursor-grab' : 'cursor-default')),
          (isSingleFullScreenHero || isAnyBottomSheetOpen) ? 'overflow-hidden' : 'overflow-y-auto'
        ]"
        :style="artboardScrollContainerStyle"
        @dragenter.prevent="handleDragEnter"
        @dragover.prevent="handleDragOver($event)"
        @dragleave="handleDragLeave"
        @drop.prevent="handleDrop($event)"
      >
        <!-- Drag Active Overlay Indicator on Artboard Frame -->
        <div 
          v-if="isDragOver" 
          class="absolute inset-0 pointer-events-none border-[1px] border-black/70 border-dashed m-1.5 rounded-lg z-40 bg-black/[0.02] flex items-center justify-center"
        >
          <div class="bg-black text-white px-3 py-1.5 rounded-full shadow-lg font-707 text-caption flex items-center gap-1.5 animate-bounce">
            <Plus class="w-3.5 h-3.5" />
            <span>{{ pick('Drop to add', 'Lepas untuk tambah') }} {{ editorStore.draggedWidget?.label || pick('block', 'blok') }}</span>
          </div>
        </div>

        <!-- Blank Canvas State Dropzone -->
        <div 
          v-if="inFlowWidgets.length === 0" 
          @click="handleArtboardClick"
          class="flex-1 flex flex-col items-center justify-center p-6 w-full min-h-[300px] cursor-default"
        >
          <div 
            v-if="isDragOver"
            class="flex flex-col items-center justify-center text-center p-8 w-full rounded-xl border border-neutral-300 bg-white/90 shadow-sm"
          >
            <div class="size-10 rounded-full bg-black text-white flex items-center justify-center mb-2">
              <Plus class="w-5 h-5" />
            </div>
            <p class="font-707 font-medium text-bodytext text-black">
              {{ pick('Drop block here', 'Lepas blok di sini') }}
            </p>
            <p class="font-707 text-caption text-neutral-500 mt-0.5">
              {{ pick('To start building this page', 'Untuk mulai susun halaman ini') }}
            </p>
          </div>
        </div>

        <!-- Widgets Stack (0px top for first widget, 8px between text-text, 16px between other widgets, dynamic 1-screen fit for Hero + Button, centered for Invite Check) -->
        <div 
          v-else 
          @click.self="handleArtboardClick"
          class="flex flex-col w-full min-h-full cursor-default"
          :class="[
            (isHeroWithButtonOnly || isVerificationFocusedPage || isMenuCatalogFocusedPage || isEngravingFocusedPage || isRulesBriefingFocusedPage || isTimeSlotFocusedPage) ? 'flex-1' : 'grow shrink-0',
            isVerificationFocusedPage ? 'h-full justify-center pb-[60px]' : containerBottomPaddingClass,
            (isHeroWithButtonOnly || isMenuCatalogFocusedPage || isEngravingFocusedPage || isRulesBriefingFocusedPage || isTimeSlotFocusedPage) ? 'h-full justify-between' : ''
          ]"
        >
          <!-- If widgets are added, render them sequentially -->
          <div 
            v-for="(widget, index) in inFlowWidgets" 
            :key="widget.id"
            :data-widget-id="widget.id"
            @click.stop="handleWidgetClick(widget)"
            @touchstart="handleWidgetTouchStart(widget, $event)"
            @touchmove="handleWidgetTouchMove($event)"
            @touchend="handleWidgetTouchEnd"
            @touchcancel="handleWidgetTouchEnd"
            @mouseenter="hoveredWidgetId = widget.id"
            @mouseleave="hoveredWidgetId = null"
            @dragover.prevent.stop="handleDragOver($event, index)"
            @drop.prevent.stop="handleDrop($event, index)"
            :class="[
              (widget.type === 'TextBanner' || widget.type === 'MultipleChoice' || widget.type === 'FieldInput' || widget.type === 'RegistrationForm' || widget.type === 'RaffleForm' || widget.type === 'ActionButton' || widget.type === 'DocumentUpload' || widget.type === 'AccessVerification' || widget.type === 'MenuCatalog' || widget.type === 'EngravingOrder' || widget.type === 'TimeSlotPicker' || widget.type === 'RulesBriefing' || widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass') ? 'overflow-visible' : 'overflow-hidden',
              getWidgetMarginTopClass(index),
              (isHeroWithButtonOnly && widget.type === 'HeroDrop') ? 'h-full min-h-0 flex-1' : '',
              ((isMenuCatalogFocusedPage && widget.type === 'MenuCatalog') || (isEngravingFocusedPage && widget.type === 'EngravingOrder') || (isRulesBriefingFocusedPage && widget.type === 'RulesBriefing') || (isTimeSlotFocusedPage && widget.type === 'TimeSlotPicker')) ? 'h-full min-h-0 flex-1 flex flex-col' : '',
              (inFlowWidgets.length === 1 && widget.type === 'LiveQueuePass') ? 'grow shrink-0 flex flex-col' : '',
              (isHeroWithButtonOnly && (widget.type === 'ActionButton' || widget.type === 'TextBanner')) ? 'shrink-0' : '',
              'group relative cursor-pointer w-full transition-opacity duration-300',
              ((isHeroWithButtonOnly && widget.type === 'HeroDrop') || (isMenuCatalogFocusedPage && widget.type === 'MenuCatalog') || (isEngravingFocusedPage && widget.type === 'EngravingOrder') || (isRulesBriefingFocusedPage && widget.type === 'RulesBriefing') || (isTimeSlotFocusedPage && widget.type === 'TimeSlotPicker') || (inFlowWidgets.length === 1 && widget.type === 'LiveQueuePass')) ? '' : 'shrink-0',
              copyFocusTarget
                ? (isWidgetCopyFocused(widget) ? 'z-30 opacity-100' : 'opacity-20')
                : ''
            ]"
          >
            <!-- Review Copy-Check Spotlight Frame: Normal Brightness + Animated 707 Blue Ambience Bar -->
            <div
              v-if="isWidgetCopyFocused(widget)"
              class="copy-focus-spotlight pointer-events-none absolute inset-x-[6px] -inset-y-[4px] rounded-[12px] z-40 overflow-hidden"
              aria-hidden="true"
            >
              <div class="copy-ambience-glow absolute inset-0 rounded-[12px]" />
              <div class="copy-ambience-bar copy-ambience-bar-top" />
              <div class="copy-ambience-bar copy-ambience-bar-bottom" />
              <FocusBlueSheenBorder
                :active="true"
                :loop="true"
                :loop-duration-ms="2200"
                :radius="12"
                :stroke-width="2.4"
                :trigger-key="`${widget.id}-${copyFocusTarget?.propPath || ''}`"
                :delay-ms="30"
              />
            </div>
            <!-- Floating Touch Quick-Actions Bar for iPad & Touch (Move Up, Move Down, Duplicate, Settings, Delete) -->
            <div 
              v-if="!isMiniPreview && !isPreviewModal && !isLivePage && isSelected && editorStore.selectedWidgetId === widget.id && (touchActionWidgetId === widget.id || isTouchDevice)"
              :class="index === 0 ? 'top-[8px]' : '-top-[42px]'"
              class="absolute left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 px-1.5 py-1 bg-black/95 text-white rounded-[12px] shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md border border-white/20 select-none animate-apple-pop pointer-events-auto"
              @click.stop
              @touchstart.stop
              @mousedown.stop
            >
              <!-- Move Up -->
              <button
                type="button"
                :disabled="index === 0"
                @click.stop="moveWidgetStep(index, -1)"
                class="size-[30px] rounded-[7px] flex items-center justify-center hover:bg-white/20 active:bg-white/30 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors apple-press"
                title="Move Up"
              >
                <ChevronUp class="w-4 h-4 text-white" />
              </button>

              <!-- Move Down -->
              <button
                type="button"
                :disabled="index === inFlowWidgets.length - 1"
                @click.stop="moveWidgetStep(index, 1)"
                class="size-[30px] rounded-[7px] flex items-center justify-center hover:bg-white/20 active:bg-white/30 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors apple-press"
                title="Move Down"
              >
                <ChevronDown class="w-4 h-4 text-white" />
              </button>

              <div class="w-px h-3.5 bg-white/20 mx-0.5" />

              <!-- Duplicate -->
              <button
                type="button"
                @click.stop="duplicateThisWidget(widget.id)"
                class="size-[30px] rounded-[7px] flex items-center justify-center hover:bg-white/20 active:bg-white/30 cursor-pointer transition-colors apple-press"
                title="Duplicate"
              >
                <Copy class="w-3.5 h-3.5 text-white" />
              </button>

              <!-- Settings / Edit -->
              <button
                type="button"
                @click.stop="handleAdjustWidget(widget)"
                class="size-[30px] rounded-[7px] flex items-center justify-center hover:bg-white/20 active:bg-white/30 cursor-pointer transition-colors apple-press"
                title="Widget Settings"
              >
                <SlidersHorizontal class="w-3.5 h-3.5 text-white" />
              </button>

              <!-- Delete -->
              <button
                type="button"
                @click.stop="deleteThisWidget(widget.id)"
                class="size-[30px] rounded-[7px] flex items-center justify-center hover:bg-red-600 active:bg-red-700 text-neutral-300 hover:text-white cursor-pointer transition-colors apple-press"
                title="Delete"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
            <!-- Apple Keynote / Freeform Inset Vector Selection Frame + White Corner Handles + Element Label -->
            <div 
              v-if="!isMiniPreview && !isPreviewModal && !isLivePage && widget.type !== 'TextBanner' && (editorStore.selectedWidgetId === widget.id || hoveredWidgetId === widget.id)" 
              class="absolute inset-[3px] rounded-[6px] pointer-events-none z-[25] transition-all duration-150"
              :class="editorStore.selectedWidgetId === widget.id
                ? 'border-[1.5px] border-solid border-[#0D72CB]'
                : 'border-[1px] border-solid border-[#0D72CB]/40'"
            >
              <FocusBlueSheenBorder
                v-if="editorStore.selectedWidgetId === widget.id"
                :active="true"
                :radius="6"
                :stroke-width="2"
                :trigger-key="widget.id"
              />
              <!-- 4 Crisp Apple White-Filled Corner Anchor Dots -->
              <template v-if="editorStore.selectedWidgetId === widget.id">
                <span class="absolute -top-[3.5px] -left-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
                <span class="absolute -top-[3.5px] -right-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
                <span class="absolute -bottom-[3.5px] -left-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
                <span class="absolute -bottom-[3.5px] -right-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
                <!-- Compact Element Type Chip -->
                <span class="absolute top-[5px] left-[5px] px-[6px] py-[2.5px] rounded-[4px] bg-[#0D72CB] text-white font-sans font-medium text-[9.5px] leading-none tracking-[-0.01em] shadow-[0_2px_6px_rgba(13,114,203,0.28)]">
                  {{ getWidgetBadgeLabel(widget) }}
                </span>
              </template>
            </div>

            <!-- Remote Collaborator (Superadmin/Editor) Live Selection Ring & Name Tag (Google Workspace / Figma style) -->
            <div 
              v-if="!isMiniPreview && !isPreviewModal && !isLivePage && getPeerOnWidget(widget.id)" 
              class="absolute inset-0 border-[1.5px] pointer-events-none z-30 transition-all"
              :style="{ borderColor: getPeerOnWidget(widget.id)?.color || '#7e2c32' }"
            >
              <!-- Name Badge floating at top-left of widget -->
              <div 
                class="absolute -top-[18px] left-[2px] px-1.5 py-0.5 text-white font-707 text-[9px] font-medium tracking-tight flex items-center gap-1 shadow-sm uppercase select-none pointer-events-none"
                :style="{ backgroundColor: getPeerOnWidget(widget.id)?.color || '#7e2c32' }"
              >
                <span>{{ getPeerOnWidget(widget.id)?.name }}</span>
                <span v-if="getPeerOnWidget(widget.id)?.role === 'superadmin'" class="opacity-80 text-[8px]">(Admin)</span>
              </div>
            </div>

            <!-- Insertion Line Indicator Above Widget -->
            <div 
              v-if="isDragOver && dropTargetIndex === index" 
              class="absolute top-0 left-0 right-0 h-1 bg-black z-30 shadow-md animate-pulse"
            />



            <!-- 1. HeroDrop / Media Banner Widget (Solid space preview blocking #EDEDED, custom solid color, or populated media) -->
            <div 
              v-if="widget.type === 'HeroDrop'" 
              @click="handleHeroBannerClick(widget, $event)"
              @dblclick.stop="startCanvasHeroDragMode(widget)"
              class="relative overflow-hidden w-full flex flex-col justify-between transition-all"
              :class="[
                isHeroSolidColor(widget)
                  ? (isHeroDarkSurface(widget) ? 'text-white' : 'text-black')
                  : (isHeroSlideshow(widget) ? 'bg-black text-white' : (widget.props.isSolidSpace || !widget.props.imageUrl ? 'bg-[#ededed] text-black' : 'bg-black text-white')),
                getRatioClass(heroRatio(widget)),
                heroRatio(widget) === 'Original' && (isHeroSolidColor(widget) || (!isHeroSlideshow(widget) && (widget.props.isSolidSpace || !widget.props.imageUrl))) ? 'min-h-[200px]' : '',
                hasHeroBannerLink(widget) && (isLivePage || isPreviewModal) ? 'cursor-pointer' : ''
              ]"
              :style="isHeroSolidColor(widget) ? { backgroundColor: normalizeHex(widget.props.solidBackgroundColor, '#111111') } : undefined"
            >
              <!-- If slideshow, image, or video is provided and not in solid color / solid placeholder mode, display hero media background -->
              <template v-if="!isHeroSolidColor(widget) && (isHeroSlideshow(widget) || (widget.props.imageUrl && !widget.props.isSolidSpace))">
                <!-- Luxury Slideshow Hero Mode (non-ticket pages) -->
                <HeroSlideshowLayer
                  v-if="isHeroSlideshow(widget) && !isTicketPage"
                  :slides="heroSlideshowImages(widget)"
                  :transition-style="widget.props.slideshowTransition || 'kenburns'"
                  :interval-sec="widget.props.slideshowIntervalSec || 4"
                  :show-indicators="widget.props.slideshowIndicators !== false"
                  :has-bottom-overlay-content="!!(widget.props.showBannerText || widget.props.isCtaEnabled)"
                  :media-fit-class="getMediaFitClass(widget.props.mediaFit)"
                  :hero-framing-style="getHeroImageStyle(widget.props)"
                  :is-interactive="isLivePage || isPreviewModal"
                  :pinned-slide-index="(!isLivePage && !isPreviewModal && typeof widget.props.editorPreviewSlideIndex === 'number') ? widget.props.editorPreviewSlideIndex : null"
                  :natural-ratio="heroRatio(widget) === 'Original'"
                  :priority="index === 0"
                />
                <!-- Ticket page: an <img> placed and sized by hand. The PDF capture draws an <img> from the
                     picture's full resolution, but ignores object-fit, and shrinks a CSS background to
                     screen pixels before stretching it back up (soft, blocky banners). -->
                <img
                  v-else-if="isTicketPage && !isVideoUrl(widget.props.imageUrl)"
                  :src="sizedUrl(widget.props.imageUrl, TICKET_BANNER_WIDTH)"
                  alt="Ticket banner"
                  class="absolute max-w-none pointer-events-none select-none"
                  :style="ticketBannerStyle(widget)"
                  crossorigin="anonymous"
                  draggable="false"
                  @load="rememberTicketBannerSize(widget.props.imageUrl, $event)"
                />
                <!-- Autoplay silent hero video (iOS Safari & iOS Chrome WebKit compatible) -->
                <video
                  v-else-if="isVideoUrl(widget.props.imageUrl)"
                  v-ios-autoplay="widget.props.videoLoop !== false"
                  :src="widget.props.imageUrl"
                  autoplay
                  muted
                  :loop="widget.props.videoLoop !== false"
                  playsinline
                  webkit-playsinline
                  preload="auto"
                  :class="heroRatio(widget) === 'Original'
                    ? 'w-full h-auto block transition-transform duration-150 pointer-events-none'
                    : ['w-full h-full absolute inset-0 transition-transform duration-150 pointer-events-none', getMediaFitClass(widget.props.mediaFit)]"
                  :style="heroRatio(widget) === 'Original' ? undefined : getHeroImageStyle(widget.props)"
                  @error="handleHeroImageError(widget)"
                />
                <!-- Screen-sized AVIF/WebP from the upload, not the photoshoot original; blurred preview until it lands -->
                <img 
                  v-else
                  v-bind="responsiveImgAttrs(widget.props.imageUrl, { priority: index === 0 })"
                  alt="Drop Banner" 
                  :class="heroRatio(widget) === 'Original'
                    ? 'w-full h-auto block transition-transform duration-150'
                    : ['w-full h-full absolute inset-0 transition-transform duration-150', getMediaFitClass(widget.props.mediaFit)]"
                  :style="[
                    isCoverFit(widget.props.mediaFit) ? placeholderStyle(widget.props.imageUrl) : undefined,
                    getHeroImageStyle(widget.props)
                  ]"
                  @error="handleHeroImageError(widget)"
                />
                <!-- Dynamic Image Overlay / Scrim automatically following text position (auto disabled on Center) -->
                <div 
                  v-if="widget.props.isOverlayEnabled && widget.props.textPosition !== 'center'" 
                  class="absolute inset-0 z-10 pointer-events-none transition-all duration-300"
                  :style="getOverlayStyle(widget.props)"
                />

                <!-- Interactive In-Canvas Free Drag Overlay -->
                <div 
                  v-if="!isPreviewModal && !isLivePage && isFreeDragTarget(widget)"
                  class="absolute inset-0 z-30 cursor-grab active:cursor-grabbing select-none touch-none bg-black/15"
                  @pointerdown="startCanvasHeroDrag(widget, $event)"
                  @pointermove="onCanvasHeroDrag(widget, $event)"
                  @pointerup="endCanvasHeroDrag"
                  @pointercancel="endCanvasHeroDrag"
                  @wheel.prevent.stop="onCanvasHeroWheel(widget, $event)"
                >
                  <!-- 3x3 Rule of Thirds Grid -->
                  <div class="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none border border-white/50">
                    <div v-for="i in 9" :key="i" class="border border-white/30 border-dashed" />
                  </div>

                  <!-- Floating Status Pill (click outside or press Esc to finish) -->
                  <div 
                    :class="stickyButtonForThisPage ? 'bottom-[80px]' : 'bottom-3'"
                    class="pointer-events-none absolute left-1/2 -translate-x-1/2 bg-black/85 text-white backdrop-blur-xl px-3.5 py-1.5 rounded-full shadow-2xl flex items-center gap-2 z-40 border border-white/15 select-none whitespace-nowrap transition-all duration-200"
                  >
                    <Move class="size-3 text-white/90 shrink-0" />
                    <span class="text-[11px] font-707 font-medium">Drag to move</span>
                    <span class="text-white/30">·</span>
                    <span class="text-[11px] font-mono text-neutral-300">{{ Math.round(widget.props.imageZoom || 100) }}%</span>
                    <span class="text-white/30">·</span>
                    <span class="text-[10.5px] font-707 text-white/75">Click outside</span>
                  </div>
                </div>
              </template>

              <!-- Solid space blocking placeholder (#EDEDED for layout preview per Figma Node 134:4207 — hidden when Solid Color mode is active) -->
              <div v-else-if="!isHeroSolidColor(widget)" class="size-full flex flex-col items-center justify-center p-6 text-center select-none bg-[#ededed] min-h-[160px]">
                <div class="size-[48px] rounded-full bg-black/5 border border-black/5 flex items-center justify-center pointer-events-none shadow-sm">
                  <svg class="size-6 text-black/50" viewBox="0 0 94 94" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M70.0242 83.1312H20.0926C18.868 83.1338 17.655 82.8946 16.5232 82.4273C15.3913 81.96 14.3628 81.2738 13.4968 80.4081C12.6307 79.5424 11.9441 78.5143 11.4763 77.3826C11.0086 76.2509 10.7688 75.038 10.7709 73.8135V23.9602" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M77.1348 10.8668H32.947C29.5812 10.8668 26.8527 13.5953 26.8527 16.9611V61.149C26.8527 64.5148 29.5812 67.2433 32.947 67.2433H77.1348C80.5006 67.2433 83.2292 64.5148 83.2292 61.149V16.9611C83.2292 13.5953 80.5006 10.8668 77.1348 10.8668Z" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M34.6312 55.2544H74.8554L61.0061 37.7802L51.939 49.4029L45.594 42.0669L34.6312 55.2544Z" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </div>

              <!-- Brand Logo Area under header (Only available and rendered on the top-most banner) -->
              <div 
                v-if="index === 0 && (widget.props.isBrandLogoEnabled || widget.props.brandLogoUrl)"
                class="relative z-20 w-full px-[24px] flex items-center transition-all"
                :class="[
                  widget.props.brandLogoAlign === 'center' ? 'justify-center' : 
                  widget.props.brandLogoAlign === 'right' ? 'justify-end' : 
                  'justify-start'
                ]"
                :style="{ paddingTop: `${logoVerticalPositionOf(widget)}px` }"
                @dragover.prevent.stop="isDragOverLogoSlot = widget.id"
                @dragleave.prevent.stop="isDragOverLogoSlot = null"
                @drop.prevent.stop="handleLogoDropOnBanner($event, widget.id)"
              >
                <!-- Render brand logo if url exists (Fixed height 48px, width auto to maintain aspect ratio) -->
                <div v-if="widget.props.brandLogoUrl" class="flex items-center min-w-0 max-w-full" :style="{ height: `${logoHeightOf(widget)}px` }">
                  <img 
                    :src="sizedUrl(widget.props.brandLogoUrl, logoImageWidth(logoHeightOf(widget)))" 
                    alt="Brand Logo" 
                    class="w-auto max-w-full object-contain transition-transform"
                    :style="{ height: `${logoHeightOf(widget)}px` }"
                  />
                </div>
                <!-- Placeholder if enabled but no logo uploaded yet -->
                <div 
                  v-else
                  @click.stop="handleOpenLogoPicker(widget.id)"
                  class="h-[48px] px-3 border border-dashed rounded-[8px] flex items-center gap-1.5 text-[11px] font-707 cursor-pointer transition-colors"
                  :class="[
                    !isHeroDarkSurface(widget) ? 'bg-black/5 border-black/30 text-black/70' : 'bg-white/20 border-white/40 text-white backdrop-blur-sm',
                    isDragOverLogoSlot === widget.id ? 'border-black ring-2 ring-black' : ''
                  ]"
                  title="Click or drop a brand logo"
                >
                  <span>Select / Drop Brand Logo</span>
                </div>
              </div>

              <!-- Banner Text Content Overlay if present (Presets: Top, Center, Bottom) -->
              <div 
                v-if="((widget.props.showBannerText ?? true) && (widget.props.title || widget.props.headline || widget.props.subtitle || widget.props.subheadline)) || ((widget.props.isCtaEnabled ?? (!!widget.props.buttonText || !!widget.props.ctaLabel || !!widget.props.showButton)) && (widget.props.layoutMode === 'dual' || widget.props.buttonText || widget.props.ctaLabel || widget.props.showButton))" 
                class="absolute left-0 right-0 px-[24px] z-20 flex flex-col transition-all duration-200"
                :class="[
                  widget.props.textPosition === 'top' ? ((index === 0 && (widget.props.isBrandLogoEnabled || widget.props.brandLogoUrl)) ? 'top-0 pt-[68px] pb-[24px]' : 'top-0 pt-[36px] pb-[24px]') : 
                  widget.props.textPosition === 'center' ? 'top-1/2 -translate-y-1/2 py-[24px]' : 
                  (stickyButtonForThisPage ? 'bottom-0 pt-[24px]' : 'bottom-0 pt-[24px] pb-[64px]'),
                  widget.props.textAlign === 'center' ? 'text-center items-center' : 
                  widget.props.textAlign === 'right' ? 'text-right' : 
                  'text-left items-start'
                ]"
                :style="getHeroTextOverlayStyle(widget, index)"
              >
                <!-- 1. Optional Tag / Badge (Placed on Top of H1 Headline) -->
                <div 
                  v-if="(widget.props.showBannerText ?? true) && widget.props.badge"
                  class="mb-2"
                >
                  <span 
                    class="inline-block font-bold text-[9px] tracking-widest px-2 py-0.5 uppercase rounded-sm font-707 shadow-sm transition-colors"
                    :class="!isHeroDarkSurface(widget) ? 'bg-black text-white' : 'bg-white text-black'"
                  >
                    {{ widget.props.badge }}
                  </span>
                </div>

                <!-- 2. Headline (H1 / H2 / H3 Font Style Options) -->
                <component 
                  :is="getHeroHeadlineTag(widget)"
                  v-if="(widget.props.showBannerText ?? true) && (widget.props.title || widget.props.headline)" 
                  class="font-707 whitespace-pre-line" 
                  :class="[
                    getHeroHeadlineClass(widget),
                    !isHeroDarkSurface(widget) ? 'text-black' : 'text-white',
                    (!widget.props.textAlign || widget.props.textAlign === 'left') ? 'pr-[24px]' : ''
                  ]"
                >
                  {{ widget.props.title || widget.props.headline }}
                </component>

                <!-- 3. Sub Headline -->
                <p 
                  v-if="(widget.props.showBannerText ?? true) && (widget.props.subtitle || widget.props.subheadline)" 
                  class="font-707 font-medium text-subtext-lead tracking-normal leading-[22px] mt-1.5 whitespace-pre-line" 
                  :class="[
                    !isHeroDarkSurface(widget) ? 'text-neutral-700' : 'text-[#ffffff]',
                    (!widget.props.textAlign || widget.props.textAlign === 'left') ? 'pr-[24px]' : ''
                  ]"
                >
                  {{ widget.props.subtitle || widget.props.subheadline }}
                </p>

                <!-- CTA Button automatically under subheadline with auto light/dark color adaptation (only rendered in-flow if not sticky bottom) -->
                <div 
                  v-if="(widget.props.isCtaEnabled ?? (!!widget.props.buttonText || !!widget.props.ctaLabel || !!widget.props.showButton)) && (widget.props.layoutMode === 'dual' || widget.props.buttonText || widget.props.ctaLabel || widget.props.showButton) && widget.props.ctaPositionMode !== 'sticky-bottom' && widget.props.positionMode !== 'sticky-bottom'" 
                  class="mt-4 flex"
                  :class="[
                    widget.props.layoutMode === 'dual'
                      ? 'w-full'
                      : (widget.props.textAlign === 'center'
                          ? 'justify-center w-full'
                          : (widget.props.textAlign === 'right' ? 'justify-end w-full' : 'justify-start'))
                  ]"
                >
                  <button 
                    v-if="widget.props.layoutMode !== 'dual'"
                    type="button"
                    @click.stop="handleHeroCtaClick(widget, 'primary')"
                    :disabled="isButtonInactive(widget, 'primary')"
                    :class="[
                      getSingleButtonClass(widget, isHeroDarkSurface(widget)),
                      'font-707 font-medium text-btn h-[48px] px-[16px] py-[12px] cursor-pointer whitespace-nowrap flex items-center justify-center uppercase outline-none'
                    ]"
                    :style="getButtonCustomStyle(widget, 'primary')"
                  >
                    {{ widget.props.buttonText || widget.props.ctaLabel || widget.props.label || 'Action' }}
                  </button>

                  <!-- Dual CTA Buttons Inside Hero Banner -->
                  <div
                    v-else
                    :class="widget.props.dualOrientation === 'vertical' ? 'flex flex-col gap-2 w-full items-stretch' : 'grid grid-cols-2 gap-2.5 w-full items-stretch'"
                  >
                    <button
                      type="button"
                      @click.stop="handleHeroCtaClick(widget, 'primary')"
                      :disabled="isButtonInactive(widget, 'primary')"
                      :class="getDualPrimaryButtonClass(widget, isHeroDarkSurface(widget))"
                      :style="getButtonCustomStyle(widget, 'primary')"
                      class="w-full h-[48px] px-[12px] py-[12px] rounded-[0px] flex items-center justify-center gap-[8px] font-707 font-medium text-[13px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none"
                    >
                      <span class="truncate uppercase">{{ widget.props.buttonText || widget.props.ctaLabel || widget.props.label || 'YES' }}</span>
                    </button>

                    <button
                      type="button"
                      @click.stop="handleHeroCtaClick(widget, 'secondary')"
                      :disabled="isButtonInactive(widget, 'secondary')"
                      :class="getDualSecondaryButtonClass(widget, isHeroDarkSurface(widget))"
                      :style="getButtonCustomStyle(widget, 'secondary')"
                      class="w-full h-[48px] px-[12px] py-[12px] rounded-[0px] flex items-center justify-center gap-[8px] font-707 font-medium text-[13px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none"
                    >
                      <span class="truncate uppercase">{{ widget.props.secondaryLabel || 'NO' }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. CountdownTimer Widget (24px top-bottom, 16px side padding) -->
            <div 
              v-else-if="widget.type === 'CountdownTimer'" 
              @click.stop="handleWidgetClick(widget)"
              class="bg-black text-white py-[24px] px-[16px] border-y border-neutral-800 text-center cursor-pointer relative"
              :class="[
                !isMiniPreview && (editorStore.selectedWidgetId === widget.id || hoveredWidgetId === widget.id)
                  ? 'ring-1 ring-white/60' 
                  : ''
              ]"
            >
              <div class="text-[9px] font-mono tracking-widest uppercase text-neutral-400 mb-2">
                {{ widget.props.label || 'RAFFLE CLOSES IN' }}
              </div>
              <div class="grid grid-cols-4 gap-1.5 max-w-[240px] mx-auto">
                <div class="bg-neutral-900 border border-neutral-800 rounded p-1.5 text-center">
                  <div class="text-base font-black font-mono">02</div>
                  <div class="text-[8px] text-neutral-500 font-mono">DAYS</div>
                </div>
                <div class="bg-neutral-900 border border-neutral-800 rounded p-1.5 text-center">
                  <div class="text-base font-black font-mono">14</div>
                  <div class="text-[8px] text-neutral-500 font-mono">HOURS</div>
                </div>
                <div class="bg-neutral-900 border border-neutral-800 rounded p-1.5 text-center">
                  <div class="text-base font-black font-mono">38</div>
                  <div class="text-[8px] text-neutral-500 font-mono">MINS</div>
                </div>
                <div class="bg-neutral-900 border border-neutral-800 rounded p-1.5 text-center">
                  <div class="text-base font-black font-mono text-moss-400">42</div>
                  <div class="text-[8px] text-neutral-500 font-mono">SECS</div>
                </div>
              </div>
            </div>

            <!-- 4. RsvpForm Widget (24px top-bottom, 16px side padding) -->
            <div 
              v-else-if="widget.type === 'RsvpForm'" 
              @click.stop="handleWidgetClick(widget)"
              class="py-[24px] px-[16px] bg-white text-black space-y-3.5 cursor-pointer relative"
            >
              <div>
                <div class="text-[9px] font-mono uppercase tracking-wider text-neutral-500 font-bold">
                  PASS RESERVATION
                </div>
                <h2 class="text-base font-black tracking-tight uppercase font-707">
                  {{ widget.props.heading || 'CONFIRM ATTENDANCE' }}
                </h2>
                <p class="text-[11px] text-neutral-600 mt-0.5 font-707">
                  {{ widget.props.subheading }}
                </p>
              </div>

              <!-- Sessions -->
              <div class="space-y-1.5">
                <div 
                  v-for="(session, sIdx) in (widget.props.sessions || [])"
                  :key="session.label"
                  :class="sIdx === 0 ? 'border-black bg-neutral-50 ring-1 ring-black' : 'border-neutral-200'"
                  class="p-2.5 rounded-lg border flex items-center justify-between text-[11px]"
                >
                  <div>
                    <div class="font-bold font-707">{{ session.label }}</div>
                    <div class="text-[9px] text-moss-600 font-medium">● {{ session.remaining }} spots remaining</div>
                  </div>
                  <div class="w-3.5 h-3.5 rounded-full border-2 border-black flex items-center justify-center">
                    <div v-if="sIdx === 0" class="w-1.5 h-1.5 rounded-full bg-black"></div>
                  </div>
                </div>
              </div>

              <button class="w-full h-[48px] bg-black text-white font-707 font-medium text-[14px] leading-[18px] tracking-normal uppercase rounded-none apple-cta-btn apple-cta-btn-dark border-0 border-none outline-none cursor-pointer">
                {{ widget.props.ctaLabel || 'CLAIM PASS' }}
              </button>
            </div>

            <!-- 5. RulesAccordion Widget (24px top-bottom, 16px side padding) -->
            <div 
              v-else-if="widget.type === 'RulesAccordion'" 
              @click.stop="handleWidgetClick(widget)"
              class="py-[24px] px-[16px] bg-neutral-50 text-black border-t border-neutral-200 cursor-pointer relative"
              :class="[
                !isMiniPreview && (editorStore.selectedWidgetId === widget.id || hoveredWidgetId === widget.id)
                  ? 'ring-1 ring-black/40' 
                  : ''
              ]"
            >
              <div class="text-[11px] font-black uppercase tracking-tight mb-2 font-707">
                {{ widget.props.title || 'TERMS & CONDITIONS' }}
              </div>
              <div class="space-y-1.5">
                <div 
                  v-for="(item, rIdx) in (widget.props.items || [])"
                  :key="rIdx"
                  class="bg-white p-2.5 rounded border border-neutral-200 text-[11px]"
                >
                  <div class="font-bold mb-0.5 font-707">{{ item.title }}</div>
                  <div class="text-neutral-600 text-[11px] leading-relaxed">{{ item.content }}</div>
                </div>
              </div>
            </div>



            <!-- 6. TextBanner Widget (Free Text Tool, Figma Nodes 180:5836 & 181:6087 - Zero vertical padding for precise 4px text-to-text spacing) -->
            <div 
              v-else-if="widget.type === 'TextBanner'" 
              class="relative w-full px-[24px] py-0 select-text overflow-visible"
              @click.stop="handleWidgetClick(widget)"
            >
              <!-- Container with Apple Keynote / Freeform Crisp Vector Selection Frame (Zero Fuzzy Glow) -->
              <div 
                class="w-full relative flex flex-col justify-center rounded-[6px] transition-all"
                :class="[
                  widget.props.variant === 'scrim' ? 'bg-black/90 text-white p-4 shadow-sm' : 'p-0',
                  !isMiniPreview && !isPreviewModal && !isLivePage && editorStore.selectedWidgetId === widget.id
                    ? 'border-[1.5px] border-solid border-[#0D72CB]'
                    : (!isMiniPreview && !isPreviewModal && !isLivePage && hoveredWidgetId === widget.id
                        ? 'border-[1px] border-solid border-[#0D72CB]/40 bg-transparent'
                        : 'border-[0.5px] border-transparent')
                ]"
                data-node-id="181:5864"
                data-name="Container"
              >
                <FocusBlueSheenBorder
                  v-if="!isMiniPreview && !isPreviewModal && !isLivePage && editorStore.selectedWidgetId === widget.id"
                  :active="true"
                  :radius="6"
                  :stroke-width="2"
                  :trigger-key="widget.id"
                />
                <template v-if="!isMiniPreview && !isPreviewModal && !isLivePage && editorStore.selectedWidgetId === widget.id">
                  <span class="pointer-events-none absolute -top-[3.5px] -left-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)] z-30" />
                  <span class="pointer-events-none absolute -top-[3.5px] -right-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)] z-30" />
                  <span class="pointer-events-none absolute -bottom-[3.5px] -left-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)] z-30" />
                  <span class="pointer-events-none absolute -bottom-[3.5px] -right-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)] z-30" />
                </template>
                <!-- Floating Action Toolbar for Text Widget (Figma Node 180:5844 / 181:6098) -->
                <div 
                  v-if="!isMiniPreview && !isPreviewModal && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                  class="absolute z-30 apple-glass-modal flex gap-[5px] items-center p-[4px] rounded-[10px] shadow-[0px_8px_24px_rgba(0,0,0,0.12)] border border-white/80 transition-all animate-in fade-in duration-150 select-none"
                  :class="index === 0 ? 'top-[6px] right-[6px]' : '-top-[26px] right-0'"
                  data-node-id="180:5844"
                  data-name="Buttons Container"
                >
                  <!-- Button 1: Adjust / Open Text Sidebar Setup (Hidden when setup modal is open) -->
                  <button 
                    v-if="!isWidgetSetupModalOpen(widget)"
                    @click.stop="handleAdjustWidget(widget)"
                    class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                    title="Text Setup"
                  >
                    <SlidersHorizontal class="w-3.5 h-3.5" />
                  </button>

                  <!-- Button 2: Duplicate -->
                  <button 
                    @click.stop="editorStore.duplicateWidget(widget.id)"
                    class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                    title="Duplicate"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>

                  <!-- Button 3: Move to Page -->
                  <div class="relative">
                    <button 
                      @click.stop="toggleMoveMenu(widget.id)"
                      class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                      title="Move to Page"
                    >
                      <ArrowRightLeft class="w-3.5 h-3.5" />
                    </button>

                    <div 
                      v-if="moveMenuWidgetId === widget.id" 
                      class="absolute top-full right-0 mt-1 min-w-[160px] bg-white border border-black/10 rounded-[10px] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-0.5"
                      @click.stop
                    >
                      <div class="px-2 py-1 text-[9.5px] uppercase font-mono text-neutral-400 font-medium border-b border-black/5">Move to Page</div>
                      <button 
                        v-for="(p, pIdx) in editorStore.pages" 
                        :key="p.id"
                        :disabled="pIdx === pageIndex"
                        @click.stop="editorStore.moveWidgetToPage(widget.id, pIdx); moveMenuWidgetId = null"
                        class="w-full text-left px-2 py-1.5 rounded-[6px] text-[11px] font-sans font-medium flex items-center justify-between transition-colors"
                        :class="pIdx === pageIndex ? 'opacity-40 cursor-not-allowed text-neutral-400 bg-neutral-50' : 'hover:bg-black/5 text-neutral-800 cursor-pointer'"
                      >
                        <span class="truncate">Page {{ pIdx + 1 }}: {{ p.page_name || 'Untitled' }}</span>
                        <Check v-if="pIdx === pageIndex" class="w-3 h-3 text-neutral-400 shrink-0" />
                      </button>
                    </div>
                  </div>

                  <!-- Button 4: Remove -->
                  <button 
                    @click.stop="editorStore.removeWidget(widget.id)"
                    class="apple-glass-icon-btn size-[24px] hover:text-red-600 flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-red-50"
                    title="Remove"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>

                <!-- Live Preview in Mini Preview Mode & Preview Mode (Pure Semantic Paragraph, Zero JS race conditions, true UI testing) -->
                <div 
                  v-if="isMiniPreview || isPreviewModal"
                  class="flex flex-col gap-[6px] w-full min-w-0 max-w-full select-none pointer-events-none"
                  :class="(!widget.props.textAlign || widget.props.textAlign === 'left') ? 'pr-[24px]' : ''"
                >
                  <p 
                    class="w-full min-w-0 max-w-full bg-transparent font-707 m-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere]"
                    :class="[
                      getTextTypographyClass(widget),
                      widget.props.textAlign === 'center' ? 'text-center' : (widget.props.textAlign === 'right' ? 'text-right' : 'text-left'),
                      widget.props.variant === 'scrim' ? 'text-white' : (!widget.props.text ? 'text-neutral-400 opacity-60' : 'text-black')
                    ]"
                  >
                    {{ localizedProp(widget, 'text') || widget.props.placeholder || 'WRITE YOUR TEXT HERE' }}
                  </p>
                  <p 
                    v-if="hasTextBannerBody(widget)"
                    class="w-full min-w-0 max-w-full bg-transparent font-707 m-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere]"
                    :class="[
                      getTextBodyTypographyClass(widget),
                      widget.props.textAlign === 'center' ? 'text-center' : (widget.props.textAlign === 'right' ? 'text-right' : 'text-left'),
                      widget.props.variant === 'scrim' ? 'text-white/85' : (!localizedProp(widget, 'bodyText') ? 'text-neutral-400 opacity-60' : 'text-neutral-700')
                    ]"
                  >
                    {{ localizedProp(widget, 'bodyText') || widget.props.bodyPlaceholder || 'Write body text here...' }}
                  </p>
                </div>

                <!-- Full Editable Mode on Canvas with Auto-Sizing CSS Grid -->
                <div 
                  v-else
                  class="flex flex-col gap-[6px] w-full min-w-0 max-w-full"
                  :class="(!widget.props.textAlign || widget.props.textAlign === 'left') ? 'pr-[24px]' : ''"
                >
                  <div class="grid w-full min-w-0 max-w-full relative">
                    <!-- Invisible sizing twin: expands the grid row to the exact wrapped text height -->
                    <div 
                      class="col-start-1 row-start-1 invisible w-full min-w-0 max-w-full min-h-0 font-707 p-0 m-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere] pointer-events-none select-none"
                      :class="[
                        getTextTypographyClass(widget),
                        widget.props.textAlign === 'center' ? 'text-center' : (widget.props.textAlign === 'right' ? 'text-right' : 'text-left')
                      ]"
                      aria-hidden="true"
                    >{{ (localizedProp(widget, 'text') || widget.props.placeholder || 'WRITE YOUR TEXT HERE') + '\u200B' }}</div>

                    <!-- Real Textarea overlaid in same grid cell: 100% width and height -->
                    <textarea
                      :ref="el => registerTextarea(widget.id, el)"
                      :value="localizedProp(widget, 'text')"
                      :placeholder="widget.props.placeholder || 'WRITE YOUR TEXT HERE'"
                      @input="handleTextInput($event, widget.id)"
                      @focus="handleWidgetClick(widget)"
                      @blur="handleTextBlur(widget)"
                      @mousedown.stop
                      rows="1"
                      wrap="soft"
                      class="col-start-1 row-start-1 w-full max-w-full min-w-0 h-full min-h-0 bg-transparent resize-none border-none outline-none font-707 overflow-hidden p-0 m-0 select-text cursor-text relative z-10 block whitespace-pre-wrap break-words [overflow-wrap:anywhere]"
                      :class="[
                        getTextTypographyClass(widget),
                        widget.props.textAlign === 'center' ? 'text-center' : (widget.props.textAlign === 'right' ? 'text-right' : 'text-left')
                      ]"
                    />
                  </div>

                  <!-- Optional Body Text Editable Field -->
                  <div v-if="hasTextBannerBody(widget)" class="grid w-full min-w-0 max-w-full relative">
                    <div 
                      class="col-start-1 row-start-1 invisible w-full min-w-0 max-w-full min-h-0 font-707 p-0 m-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere] pointer-events-none select-none"
                      :class="[
                        getTextBodyTypographyClass(widget),
                        widget.props.textAlign === 'center' ? 'text-center' : (widget.props.textAlign === 'right' ? 'text-right' : 'text-left')
                      ]"
                      aria-hidden="true"
                    >{{ (localizedProp(widget, 'bodyText') || widget.props.bodyPlaceholder || 'Write body text here...') + '\u200B' }}</div>
                    <textarea
                      :value="localizedProp(widget, 'bodyText')"
                      :placeholder="widget.props.bodyPlaceholder || 'Write body text here...'"
                      @input="handleBodyTextInput($event, widget.id)"
                      @focus="handleWidgetClick(widget)"
                      @blur="handleTextBlur(widget)"
                      @mousedown.stop
                      rows="1"
                      wrap="soft"
                      class="col-start-1 row-start-1 w-full max-w-full min-w-0 h-full min-h-0 bg-transparent resize-none border-none outline-none font-707 overflow-hidden p-0 m-0 select-text cursor-text relative z-10 block whitespace-pre-wrap break-words [overflow-wrap:anywhere]"
                      :class="[
                        getTextBodyTypographyClass(widget),
                        widget.props.textAlign === 'center' ? 'text-center' : (widget.props.textAlign === 'right' ? 'text-right' : 'text-left'),
                        widget.props.variant === 'scrim' ? 'text-white/85 placeholder:text-white/50' : 'text-neutral-700 placeholder:text-neutral-400'
                      ]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- 7. FieldInput Widget (Gucci & 707 Luxury Animated Form Input - Figma Node 236:11400) -->
            <div 
              v-else-if="widget.type === 'FieldInput'" 
              class="relative w-full px-[24px] py-[4px] select-text overflow-visible cursor-text"
              @click.stop="handleFieldContainerClick(widget)"
              data-node-id="236:11400"
              data-name="Input field base"
            >
              <!-- Field Content Structure with Luxury Underline & Direct Placeholder -->
              <div 
                class="w-full flex flex-col items-start relative pt-[6px]"
                :class="isDesignCanvas || isDateField(widget) ? 'cursor-pointer' : ''"
                @click.stop="isDesignCanvas ? handleFieldContainerClick(widget) : (isDateField(widget) ? openDateSelectorSheet(widget) : undefined)"
              >
                <!-- Input Row with Underline Stack & Jitter Shake on Error -->
                <div 
                  class="w-full flex items-center gap-[8px] pt-[8px] pb-[10px] relative"
                  :class="[
                    shakingFieldIds.has(widget.id) ? 'animate-luxury-jitter' : ''
                  ]"
                >
                  <!-- WhatsApp / Phone Country Calling Code Selector (Always visible for phone inputs) -->
                  <div 
                    v-if="isPhoneField(widget)"
                    class="flex items-center gap-[4px] shrink-0 select-none cursor-pointer pr-[4px] group/code relative z-20"
                    @click.stop="isDesignCanvas ? handleFieldContainerClick(widget) : openCountryCodeSheet(widget)"
                    title="Select Country Calling Code"
                  >
                    <span class="font-707 text-[14px] leading-[20px] text-black font-normal tracking-tight">
                      {{ widget.props.countryCode || '+62' }}
                    </span>
                    <ChevronDown class="w-[12px] h-[12px] text-neutral-400 group-hover/code:text-black transition-colors stroke-[2]" />
                  </div>

                  <!-- Gender Selector (707 Form UI Bottom Sheet) -->
                  <div v-if="isGenderField(widget)" class="relative w-full flex items-center z-10">
                    <input
                      :value="widget.props.value || ''"
                      type="text"
                      readonly
                      :placeholder="widget.props.placeholder || `Select Gender${widget.props.required !== false ? '*' : ''}`"
                      :tabindex="isDesignCanvas ? -1 : 0"
                      :style="isDesignCanvas ? { pointerEvents: 'none' } : undefined"
                      @click="openGenderSelectorSheet(widget)"
                      @keydown.enter.prevent="openGenderSelectorSheet(widget)"
                      @keydown.space.prevent="openGenderSelectorSheet(widget)"
                      class="font-707 font-normal text-[14px] leading-[20px] w-full bg-transparent outline-none border-none p-0 m-0 pr-6 transition-colors placeholder:text-[#737373] placeholder:font-normal"
                      :class="[
                        widget.props.stateVariant === 'Wrong alert' ? '!text-[#9b0707]' : 'text-black',
                        isDesignCanvas ? '' : 'cursor-pointer'
                      ]"
                    />
                    <ChevronDown class="size-3.5 text-neutral-400 pointer-events-none absolute right-0 shrink-0" />
                  </div>

                  <input 
                    v-else
                    :ref="el => registerInputField(widget.id, el)"
                    :value="widget.props.value || ''"
                    :type="isDateField(widget) ? 'text' : (widget.props.inputType || 'text')"
                    :inputmode="isDateField(widget) ? 'none' : (isPhoneField(widget) ? 'numeric' : (widget.props.inputType === 'email' || (widget.props.label && widget.props.label.toLowerCase().includes('email')) ? 'email' : 'text'))"
                    :placeholder="isDateField(widget) ? (widget.props.placeholder || 'DD / MM / YYYY') : (isPhoneField(widget) ? (widget.props.placeholder || 'WhatsApp Number*') : (widget.props.placeholder || `${widget.props.label || 'Email'}${widget.props.required ? '*' : ''}`))"
                    @click="isDateField(widget) ? openDateSelectorSheet(widget) : undefined"
                    @input="handleFieldInputChange($event, widget)"
                    @focus="isDateField(widget) ? openDateSelectorSheet(widget) : handleFieldFocus(widget)"
                    @blur="handleFieldBlur(widget)"
                    :readonly="isDateField(widget) || isMiniPreview || isDesignCanvas"
                    :tabindex="isDesignCanvas ? -1 : undefined"
                    :style="isDesignCanvas ? { pointerEvents: 'none' } : undefined"
                    class="font-707 font-normal text-[14px] leading-[20px] w-full bg-transparent outline-none border-none p-0 m-0 transition-colors duration-300 relative z-10 placeholder:text-[#737373] placeholder:font-normal"
                    :class="[
                      widget.props.stateVariant === 'Wrong alert' ? 'text-[#9b0707]' : 'text-black',
                      isDateField(widget) ? 'cursor-pointer' : ''
                    ]"
                  />

                  <!-- Calendar Trigger Icon for Date fields -->
                  <div 
                    v-if="isDateField(widget)"
                    class="size-[18px] shrink-0 flex items-center justify-center text-neutral-400 hover:text-black cursor-pointer transition-colors relative z-10"
                    @click.stop="isDesignCanvas ? handleFieldContainerClick(widget) : openDateSelectorSheet(widget)"
                    title="Select Date"
                  >
                    <Calendar class="size-4 stroke-[1.75]" />
                  </div>

                  <!-- Error Alert Icon (Kept visible on error state even when dismissed) -->
                  <div 
                    class="size-[16px] shrink-0 flex items-center justify-center text-[#9b0707] transition-all duration-300 transform relative z-10"
                    :class="[
                      isFieldError(widget)
                        ? 'opacity-100 scale-100 pointer-events-auto'
                        : 'opacity-0 scale-75 pointer-events-none'
                    ]"
                  >
                    <AlertCircle class="size-[16px] stroke-[1.75]" />
                  </div>

                  <!-- 1. Luxury Underline - Resting Base Line (Default Lighter Grey at the beginning) -->
                  <div class="luxury-input-line-base" />

                  <!-- 2. Luxury Underline - Animated Active Line (Expands on focus, shrinks back to center when dismissed/blurred) -->
                  <div 
                    class="luxury-input-line-active"
                    :class="[
                      isFieldUnderlineActive(widget)
                        ? (isFieldError(widget) ? 'scale-x-100 bg-[#9b0707]' : 'scale-x-100 bg-black')
                        : 'scale-x-0 bg-black'
                    ]"
                  />
                </div>

                <!-- Error Message Alert Helper Text with Smooth Expand/Slide Transition (Active only on-going input / focused error state) -->
                <div 
                  class="w-full overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  :class="[
                    isFieldErrorMessageVisible(widget)
                      ? 'max-h-[36px] opacity-100 pt-[6px] translate-y-0'
                      : 'max-h-0 opacity-0 pt-0 -translate-y-1'
                  ]"
                >
                  <p class="font-707 font-normal text-[11px] leading-[14px] text-[#9b0707]">
                    {{ widget.props.errorMessage || 'Please enter a valid email address with @domain (e.g. name@domain.com).' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- 7b. RegistrationForm & RaffleForm Widget (Unified 707 Form Section with Title, Subtitle, Optional Raffle Size Picker, & Underline Fields) -->
            <div 
              v-else-if="widget.type === 'RegistrationForm' || widget.type === 'RaffleForm'"
              class="relative w-full px-[24px] pt-0 pb-[4px] select-text overflow-visible cursor-pointer"
              @click.stop="handleRegistrationFormContainerClick(widget)"
              :data-name="widget.type === 'RaffleForm' ? 'Raffle Entry Section' : 'Registration Form Section'"
            >
              <!-- Floating Action Toolbar for RegistrationForm -->
              <div 
                v-if="!isMiniPreview && !isPreviewModal && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute top-[4px] right-[12px] z-30 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] border border-black/10 transition-all animate-in fade-in duration-150 select-none"
                data-name="Buttons Container"
              >
                <!-- Icon 1: Form Setup Sidebar -->
                <button 
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  title="Form Setup"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>

                <!-- Icon 2: Duplicate -->
                <button 
                  @click.stop="editorStore.duplicateWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  title="Duplicate"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>

                <!-- Icon 3: Move to Page -->
                <div class="relative">
                  <button 
                    @click.stop="toggleMoveMenu(widget.id)"
                    class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                    title="Move to Page"
                  >
                    <ArrowRightLeft class="w-3.5 h-3.5" />
                  </button>

                  <div 
                    v-if="moveMenuWidgetId === widget.id" 
                    class="absolute top-full right-0 mt-1 min-w-[160px] bg-white border border-black/10 rounded-[10px] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-0.5"
                    @click.stop
                  >
                    <div class="px-2 py-1 text-[9.5px] uppercase font-mono text-neutral-400 font-medium border-b border-black/5">Move to Page</div>
                    <button 
                      v-for="(p, pIdx) in editorStore.pages" 
                      :key="p.id"
                      :disabled="pIdx === pageIndex"
                      @click.stop="editorStore.moveWidgetToPage(widget.id, pIdx); moveMenuWidgetId = null"
                      class="w-full text-left px-2 py-1.5 rounded-[6px] text-[11px] font-sans font-medium flex items-center justify-between transition-colors"
                      :class="pIdx === pageIndex ? 'opacity-40 cursor-not-allowed text-neutral-400 bg-neutral-50' : 'hover:bg-black/5 text-neutral-800 cursor-pointer'"
                    >
                      <span class="truncate">Page {{ pIdx + 1 }}: {{ p.page_name || 'Untitled' }}</span>
                      <Check v-if="pIdx === pageIndex" class="w-3 h-3 text-neutral-400 shrink-0" />
                    </button>
                  </div>
                </div>

                <!-- Icon 4: Remove -->
                <button 
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] hover:text-red-600 flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-red-50"
                  title="Remove"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- Form Header Stack: Title + Subtitle (48px right clearance from page edge: 24px outer + 24px inner) -->
              <div class="flex flex-col items-start w-full pr-[24px]">
                <h3 
                  v-if="widget.props.title || widget.props.heading" 
                  :class="getTitleTypographyClass(widget.props.titleTypographyStyle || widget.props.typographyStyle || 'heading-3')"
                  class="font-707 font-medium text-black uppercase tracking-tight whitespace-pre-line"
                >
                  {{ widget.props.title || widget.props.heading }}
                </h3>

                <p 
                  v-if="widget.props.subtitle || widget.props.subheading" 
                  class="font-707 font-normal text-[12px] leading-[18px] text-[#737373] mt-[8px] whitespace-pre-line"
                >
                  {{ widget.props.subtitle || widget.props.subheading }}
                </p>
              </div>

              <!-- Optional Raffle Size / Option Picker (Clean 707 Monochrome Tiles) -->
              <div
                v-if="widget.type === 'RaffleForm' && widget.props.showSizePicker !== false && raffleSizesFor(widget).length > 0"
                class="w-full flex flex-col items-start mt-[20px]"
                :class="shakingFieldIds.has(`${widget.id}_size`) ? 'animate-luxury-jitter' : ''"
              >
                <div class="w-full flex items-baseline justify-between gap-2 mb-[10px]">
                  <span
                    class="font-707 font-medium text-[11px] leading-[14px] uppercase tracking-[0.04em]"
                    :class="widget.props.sizeError ? 'text-[#9b0707]' : 'text-black'"
                  >
                    {{ widget.props.sizeLabel || 'Select Size' }}<span v-if="widget.props.sizeRequired !== false">*</span>
                  </span>
                  <span
                    v-if="widget.props.sizeSystem && widget.props.sizeSystem !== 'Custom'"
                    class="font-707 font-normal text-[11px] leading-[14px] text-[#737373]"
                  >
                    {{ widget.props.sizeSystem }}
                  </span>
                </div>

                <div
                  class="w-full grid gap-[6px]"
                  :class="raffleSizeGridColsClass(widget)"
                >
                  <div
                    v-for="sz in raffleSizesFor(widget)"
                    :key="sz"
                    role="button"
                    :tabindex="isDesignCanvas ? -1 : 0"
                    @click.stop="isDesignCanvas ? handleRegistrationFormContainerClick(widget) : selectRaffleSize(widget, sz)"
                    @keydown.enter.prevent="!isDesignCanvas && selectRaffleSize(widget, sz)"
                    @keydown.space.prevent="!isDesignCanvas && selectRaffleSize(widget, sz)"
                    class="h-[38px] px-2 flex items-center justify-center font-707 text-[12.5px] leading-none transition-colors select-none truncate"
                    :class="[
                      !isDesignCanvas && widget.props.selectedSize === sz
                        ? 'bg-black text-white border border-black font-medium'
                        : widget.props.sizeError
                          ? 'bg-white text-black border border-[#9b0707]/50 hover:border-black font-normal'
                          : 'bg-white text-black border border-black/15 hover:border-black font-normal',
                      isDesignCanvas ? 'cursor-pointer' : 'cursor-pointer active:scale-[0.98]'
                    ]"
                  >
                    <span class="truncate">{{ sz }}</span>
                  </div>
                </div>

                <p
                  v-if="widget.props.sizeError"
                  class="font-707 font-normal text-[11px] leading-[15px] text-[#9b0707] mt-[6px]"
                >
                  {{ widget.props.sizeError }}
                </p>
              </div>

              <!-- Fields List Stack -->
              <div class="w-full flex flex-col gap-[12px] mt-[12px]">
                <div 
                  v-for="(field, fIdx) in (widget.props.fields || [])"
                  :key="field.id || fIdx"
                  class="w-full flex flex-col items-start relative pt-[6px]"
                  :class="isDesignCanvas || isDateItem(field) || field.type === 'file' ? 'cursor-pointer' : 'cursor-text'"
                  @click.stop="isDesignCanvas ? handleRegistrationFormContainerClick(widget) : (isDateItem(field) ? openDateSelectorSheet(widget, field) : (field.type === 'file' ? (isLivePage || isPreviewModal ? triggerDocumentPicker(`${widget.id}_${field.id}`) : undefined) : focusRegistrationFormField(widget.id, field.id)))"
                >
                  <!-- File Upload: Dropzone style with sharp edges (707 Token UI) -->
                  <div 
                    v-if="field.type === 'file'"
                    class="w-full flex flex-col gap-1.5"
                  >
                    <!-- Hidden file input for file-type field -->
                    <input 
                      :ref="el => registerDocumentInput(`${widget.id}_${field.id}`, el)"
                      type="file"
                      class="hidden"
                      :multiple="field.allowMultiple === true"
                      :accept="resolveUploadExtensions(field).join(',')"
                      @change="handleRegistrationFormFileChange($event, widget, field)"
                    />

                    <!-- Dropzone Container: Sharp edges, soft light grey 707 token styling -->
                    <div 
                      class="w-full rounded-none border border-dashed transition-all p-4 flex flex-col items-center justify-center text-center gap-2 relative overflow-hidden group/upload cursor-pointer"
                      :class="[
                        field.errorMessage 
                          ? 'border-[#9b0707] bg-[#f8f1f1]' 
                          : 'border-black/15 hover:border-black/35 bg-[#f0f0f0] hover:bg-[#ebebeb]'
                      ]"
                      @click.stop="isDesignCanvas ? handleRegistrationFormContainerClick(widget) : (isLivePage || isPreviewModal ? triggerDocumentPicker(`${widget.id}_${field.id}`) : undefined)"
                    >
                      <!-- State 1: Uploading Spinner -->
                      <div v-if="uploadingWidgetIds.has(`${widget.id}_${field.id}`)" class="py-2.5 flex flex-col items-center gap-2">
                        <Loader2 class="size-5 text-black animate-spin" />
                        <span class="font-707 text-[12px] font-medium text-black">Uploading document...</span>
                      </div>

                      <!-- State 2: Uploaded File(s) List -->
                      <div v-else-if="getFieldUploadedFiles(field).length > 0" class="w-full flex flex-col gap-1.5">
                        <div
                          v-for="(uFile, fIdx) in getFieldUploadedFiles(field)"
                          :key="uFile.url || fIdx"
                          class="w-full flex items-center justify-between p-2.5 rounded-none bg-[#f2f2f2] border border-black/10 shadow-xs gap-2"
                        >
                          <div class="flex items-center gap-2.5 min-w-0">
                            <div class="size-8 rounded-none bg-[#e6e6e6] flex items-center justify-center shrink-0">
                              <FileText class="size-4 text-black" />
                            </div>
                            <div class="flex flex-col text-left min-w-0">
                              <span class="font-707 text-[12px] font-medium text-black truncate">{{ uFile.name || field.name || 'Document' }}</span>
                              <span v-if="uFile.size" class="font-707 text-[10.5px] text-neutral-500 font-mono">{{ formatFileSize(uFile.size) }}</span>
                            </div>
                          </div>
                          <button 
                            v-if="isLivePage || isPreviewModal"
                            type="button" 
                            @click.stop="removeRegistrationFormFile(widget, field, fIdx)"
                            class="size-6 rounded-none hover:bg-black/10 flex items-center justify-center text-neutral-500 hover:text-black cursor-pointer shrink-0 transition-colors"
                            title="Remove file"
                          >
                            <X class="size-3.5" />
                          </button>
                        </div>

                        <button
                          v-if="(isLivePage || isPreviewModal) && field.allowMultiple && getFieldUploadedFiles(field).length < (field.maxFiles || 3)"
                          type="button"
                          @click.stop="triggerDocumentPicker(`${widget.id}_${field.id}`)"
                          class="mt-0.5 w-full py-1.5 rounded-none border border-dashed border-black/20 hover:border-black/40 text-[11px] font-707 font-medium text-neutral-600 hover:text-black flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          <Plus class="size-3" />
                          <span>Add another file</span>
                        </button>
                      </div>

                      <!-- State 3: Empty Dropzone / Tap to Upload -->
                      <div v-else class="flex flex-col items-center gap-1.5 py-1 w-full">
                        <div class="size-9 rounded-none bg-[#ececec] group-hover/upload:bg-[#e5e5e5] flex items-center justify-center text-black transition-colors shrink-0">
                          <FileUp class="size-4 stroke-[1.8]" />
                        </div>
                        <div class="flex flex-col items-center">
                          <p class="font-707 font-medium text-[12.5px] text-black tracking-tight uppercase">
                            {{ field.name || 'UPLOAD DOCUMENT' }}{{ field.required !== false ? '*' : '' }}
                          </p>
                          <p class="font-707 text-[11px] text-[#737373] mt-0.5 max-w-[280px]">
                            {{ field.placeholder || formatUploadHelperSummary(field) }}
                          </p>
                        </div>
                        <div class="mt-1 px-3 py-1 rounded-none bg-black text-white text-[10.5px] font-707 font-medium tracking-wider uppercase flex items-center gap-1.5 shadow-xs">
                          <span>Browse Files</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Standard Input Row with Underline Stack (Text, Email, Phone, Date, Gender) -->
                  <div 
                    v-else
                    class="w-full flex items-center gap-[8px] pt-[8px] pb-[10px] relative"
                    :class="[
                      shakingFieldIds.has(`${widget.id}_${field.id}`) ? 'animate-luxury-jitter' : ''
                    ]"
                  >
                    <!-- WhatsApp / Phone Country Calling Code Selector (Always visible for phone inputs) -->
                    <div 
                      v-if="isPhoneItem(field)"
                      class="flex items-center gap-[4px] shrink-0 select-none cursor-pointer pr-[4px] group/code relative z-20"
                      @click.stop="isDesignCanvas ? handleRegistrationFormContainerClick(widget) : openCountryCodeSheet(widget, field)"
                      title="Select Country Calling Code"
                    >
                      <span class="font-707 text-[14px] leading-[20px] text-black font-normal tracking-tight">
                        {{ field.countryCode || '+62' }}
                      </span>
                      <ChevronDown class="w-[12px] h-[12px] text-neutral-400 group-hover/code:text-black transition-colors stroke-[2]" />
                    </div>

                    <!-- Gender Selector (707 Form UI Bottom Sheet) -->
                    <div v-if="isGenderItem(field)" class="relative w-full flex items-center z-10">
                      <input
                        :value="field.value || ''"
                        type="text"
                        readonly
                        :placeholder="field.placeholder || `Select Gender${field.required !== false ? '*' : ''}`"
                        :tabindex="isDesignCanvas ? -1 : 0"
                        :style="isDesignCanvas ? { pointerEvents: 'none' } : undefined"
                        @click="openGenderSelectorSheet(widget, field)"
                        @keydown.enter.prevent="openGenderSelectorSheet(widget, field)"
                        @keydown.space.prevent="openGenderSelectorSheet(widget, field)"
                        class="font-707 font-normal text-[14px] leading-[20px] w-full bg-transparent outline-none border-none p-0 m-0 pr-6 transition-colors placeholder:text-[#737373] placeholder:font-normal"
                        :class="[
                          field.errorMessage ? '!text-[#9b0707]' : 'text-black',
                          isDesignCanvas ? '' : 'cursor-pointer'
                        ]"
                      />
                      <ChevronDown class="size-3.5 text-neutral-400 pointer-events-none absolute right-0 shrink-0" />
                    </div>

                    <input 
                      v-else
                      :ref="el => registerInputField(`${widget.id}_${field.id}`, el)"
                      :value="field.value || ''"
                      :type="isDateItem(field) ? 'text' : (field.type || 'text')"
                      :inputmode="isDateItem(field) ? 'none' : (isPhoneItem(field) ? 'numeric' : (field.type === 'email' || /e-?mail/i.test(field.name || '') ? 'email' : 'text'))"
                      :placeholder="isDateItem(field) ? (field.placeholder || 'DD / MM / YYYY') : (isPhoneItem(field) ? (field.placeholder || 'WhatsApp Number*') : (field.placeholder || `${field.name || 'Field'}${field.required !== false ? '*' : ''}`))"
                      @click="isDateItem(field) ? openDateSelectorSheet(widget, field) : undefined"
                      @input="handleRegistrationFormItemInput($event, widget, field)"
                      @focus="isDateItem(field) ? openDateSelectorSheet(widget, field) : handleRegistrationFormFieldFocus(widget.id, field.id)"
                      @blur="handleRegistrationFormFieldBlur(widget.id, field.id)"
                      :readonly="isDateItem(field) || isMiniPreview || isDesignCanvas"
                      :tabindex="isDesignCanvas ? -1 : undefined"
                      :style="isDesignCanvas ? { pointerEvents: 'none' } : undefined"
                      class="font-707 font-normal text-[14px] leading-[20px] w-full bg-transparent outline-none border-none p-0 m-0 transition-colors duration-300 relative z-10 placeholder:text-[#737373] placeholder:font-normal"
                      :class="[
                        field.errorMessage ? 'text-[#9b0707]' : 'text-black',
                        isDateItem(field) ? 'cursor-pointer' : ''
                      ]"
                    />

                    <!-- Calendar Trigger Icon for Date of Birth / Date items -->
                    <div 
                      v-if="isDateItem(field)"
                      class="size-[18px] shrink-0 flex items-center justify-center text-neutral-400 hover:text-black cursor-pointer transition-colors relative z-10"
                      @click.stop="isDesignCanvas ? handleRegistrationFormContainerClick(widget) : openDateSelectorSheet(widget, field)"
                      title="Select Date"
                    >
                      <Calendar class="size-4 stroke-[1.75]" />
                    </div>

                    <!-- Error Alert Icon -->
                    <div 
                      class="size-[16px] shrink-0 flex items-center justify-center text-[#9b0707] transition-all duration-300 transform relative z-10"
                      :class="[
                        field.errorMessage
                          ? 'opacity-100 scale-100 pointer-events-auto'
                          : 'opacity-0 scale-75 pointer-events-none'
                      ]"
                    >
                      <AlertCircle class="size-[16px] stroke-[1.75]" />
                    </div>

                    <!-- 1. Luxury Underline - Resting Base Line -->
                    <div class="luxury-input-line-base" />

                    <!-- 2. Luxury Underline - Animated Active Line -->
                    <div 
                      class="luxury-input-line-active"
                      :class="[
                        isFormItemUnderlineActive(widget.id, field)
                          ? (field.errorMessage ? 'scale-x-100 bg-[#9b0707]' : 'scale-x-100 bg-black')
                          : 'scale-x-0 bg-black'
                      ]"
                    />
                  </div>

                  <!-- Error Message Alert Helper Text -->
                  <div 
                    class="w-full overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    :class="[
                      field.errorMessage
                        ? 'max-h-[36px] opacity-100 pt-[6px] translate-y-0'
                        : 'max-h-0 opacity-0 pt-0 -translate-y-1'
                    ]"
                  >
                    <p class="font-707 font-normal text-[11px] leading-[14px] text-[#9b0707]">
                      {{ field.errorMessage }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- Optional "Why we need this" Helper Link Trigger (Matches Invite Check 1:1) -->
              <div
                v-if="widget.props?.showWhyWeNeedThis === true"
                class="pt-[64px] w-full flex items-center"
              >
                <button
                  type="button"
                  class="inline-flex items-center gap-[8px] bg-transparent border-none p-0 group/why transition-opacity"
                  :class="(isLivePage || isPreviewModal) ? 'cursor-pointer hover:opacity-70' : 'cursor-default pointer-events-none'"
                  :tabindex="(isLivePage || isPreviewModal) ? 0 : -1"
                  @click.stop="openFormWhySheet(widget)"
                >
                  <span
                    class="size-[20px] rounded-full bg-black text-white flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 20 20" fill="none" class="size-[12px]">
                      <circle cx="10" cy="5.5" r="1.35" fill="currentColor" />
                      <rect x="8.85" y="8.5" width="2.3" height="6.8" rx="1.15" fill="currentColor" />
                    </svg>
                  </span>
                  <span class="font-707 font-semibold text-[14px] leading-[18px] text-black underline underline-offset-[3px] decoration-black">
                    {{ String(widget.props?.whyWeNeedThisLabel || '').trim() || 'Why we need this' }}
                  </span>
                  <ChevronRight class="w-[15px] h-[15px] text-black stroke-[1.85] -ml-[4px] transition-transform group-hover/why:translate-x-0.5" />
                </button>
              </div>
            </div>

            <!-- 7.6. AccessVerification Widget (Invited Guest Allowlist Gate) -->
            <div
              v-else-if="widget.type === 'AccessVerification'"
              class="relative w-full select-none"
              @click.stop="handleAdjustWidget(widget)"
              data-name="Guest Verification Widget"
            >
              <!-- Floating Action Toolbar (Editor Mode) -->
              <div
                v-if="!isMiniPreview && !isPreviewModal && !isLivePage && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute top-[4px] right-[12px] z-30 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] border border-black/10 transition-all animate-in fade-in duration-150 select-none"
              >
                <button
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  :title="pick('Invite Check setup', 'Atur Cek Undangan')"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>
                <button
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-red-500 cursor-pointer hover:bg-red-50"
                  :title="pick('Delete', 'Hapus')"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <AccessVerificationWidget
                :ref="(el) => setAccessVerificationRef(widget.id, el)"
                :widget-id="widget.id"
                :title="widget.props.title"
                :subtitle="widget.props.subtitle"
                :title-typography-style="widget.props.titleTypographyStyle || widget.props.typographyStyle || 'heading-3'"
                :country-code="widget.props.countryCode || '+62'"
                :placeholder="widget.props.placeholder"
                :target-page-id="widget.props.targetPageId"
                :page-id="submissionPageId || activePage?.id"
                :is-live="isLivePage"
                :is-preview="isPreviewModal"
                :show-why-we-need-this="widget.props.showWhyWeNeedThis !== false"
                :why-we-need-this-label="widget.props.whyWeNeedThisLabel"
                :why-we-need-this-body="widget.props.whyWeNeedThisBody"
                :verify-field="widget.props.verifyField || 'phone'"
                :verify-custom-column="widget.props.verifyCustomColumn || ''"
                :fallback-enabled="widget.props.fallbackEnabled === true"
                :fallback-field="widget.props.fallbackField || 'email'"
                :fallback-custom-column="widget.props.fallbackCustomColumn || ''"
                :fallback-title="widget.props.fallbackTitle || ''"
                :fallback-subtitle="widget.props.fallbackSubtitle || ''"
                :fallback-primary-label="widget.props.fallbackPrimaryLabel || ''"
                :fallback-secondary-label="widget.props.fallbackSecondaryLabel || ''"
                :confirmation-enabled="widget.props.confirmationEnabled === true"
                :confirmation-title="widget.props.confirmationTitle || ''"
                :confirmation-subtitle="widget.props.confirmationSubtitle || ''"
                :confirmation-primary-label="widget.props.confirmationPrimaryLabel || ''"
                :confirmation-secondary-label="widget.props.confirmationSecondaryLabel || ''"
                :confirmation-fields="widget.props.confirmationFields || []"
                @verified="(payload) => emit('access-verified', payload)"
                @preview-verified="(payload) => goToNextPage(undefined, payload.targetPageId)"
                @request-confirm="handleVerificationConfirmRequest"
                @request-fallback="handleVerificationFallbackRequest"
                @open-country-code="openCountryCodeSheet(widget)"
                @open-modal="(payload) => { activeTriggeredModal = payload; }"
                @state-change="(nextState) => { verificationUiState = nextState; }"
              />
            </div>

            <!-- 7.7. MenuCatalog Widget (F&B Full-Screen Orbital PNG Turntable & 707 Editorial Tile Grid) -->
            <div
              v-else-if="widget.type === 'MenuCatalog'"
              class="relative w-full h-full flex-1 flex flex-col select-none"
              @click.stop="handleAdjustWidget(widget)"
              data-name="Menu Catalog Widget"
            >
              <!-- Floating Action Toolbar (Editor Mode) -->
              <div
                v-if="!isMiniPreview && !isPreviewModal && !isLivePage && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute top-[8px] right-[12px] z-30 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] border border-black/10 transition-all animate-in fade-in duration-150 select-none"
              >
                <button
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  :title="pick('Menu Catalog setup', 'Atur Katalog Menu')"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>
                <button
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-red-500 cursor-pointer hover:bg-red-50"
                  :title="pick('Delete', 'Hapus')"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <MenuCatalogWidget
                :ref="(el) => setMenuCatalogRef(widget.id, el)"
                :widget-props="widget.props"
                :is-selected="editorStore.selectedWidgetId === widget.id"
                :project-id="submissionPageId || editorStore.currentProjectId || ''"
                :is-live="isLivePage || isPreviewModal"
                :initial-wishlist="activeQueueWishlist"
                :overlay-action-label="getMenuCatalogContinueLabel(widget)"
                :focused-item-id="editorStore.selectedWidgetId === widget.id ? editorStore.focusedMenuCatalogItemId : null"
                @selection-change="(payload) => handleMenuCatalogSelectionChange(widget.id, payload)"
                @continue="handleActionButtonClick(widget, 'primary')"
              />
            </div>

            <!-- 7.8. EngravingOrder Widget (Live Font Preview, Multi-Item Builder & Order Summary) -->
            <div
              v-else-if="widget.type === 'EngravingOrder'"
              class="relative w-full h-full flex-1 flex flex-col select-none"
              @click.stop="handleAdjustWidget(widget)"
              data-name="Engraving Order Widget"
            >
              <!-- Floating Action Toolbar (Editor Mode) -->
              <div
                v-if="!isMiniPreview && !isPreviewModal && !isLivePage && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute top-[8px] right-[12px] z-[70] apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] border border-black/10 transition-all animate-in fade-in duration-150 select-none"
              >
                <button
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  :title="pick('Custom Engraving setup', 'Atur Ukir Kustom')"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>
                <button
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-red-500 cursor-pointer hover:bg-red-50"
                  :title="pick('Delete', 'Hapus')"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <EngravingOrderWidget
                :ref="(el) => setEngravingRef(widget.id, el)"
                :widget-props="widget.props"
                :is-selected="editorStore.selectedWidgetId === widget.id"
                :is-setup-open="isWidgetSetupModalOpen(widget)"
                :is-live="isLivePage || isPreviewModal"
                :hide-in-flow-button="widget.props?.positionMode !== 'in-flow'"
                :initial-items="activeQueueEngravingOrder"
                :submitting="Boolean(livePass && livePass.status === 'pending')"
                @change="(items) => handleEngravingOrderChange(items)"
                @confirm="(items) => handleEngravingOrderConfirm(widget, items)"
                @ui-state="(st) => handleEngravingUiState(widget.id, st)"
                @exit-preview="setWidgetProps(widget, { editorPreviewStep: 'configure' })"
                @select-widget="handleAdjustWidget(widget)"
              />
            </div>

            <!-- 7.45. TimeSlotPicker Widget (Date Strip -> Hourly Entry Time Slots Grid) -->
            <div
              v-else-if="widget.type === 'TimeSlotPicker'"
              class="relative w-full select-none"
              :class="[
                isTimeSlotFocusedPage ? 'h-full flex-1 flex flex-col' : '',
                shakingFieldIds.has(widget.id) ? 'animate-luxury-jitter' : ''
              ]"
              @click.stop="handleWidgetClick(widget)"
              data-name="Time Slot Picker Widget"
            >
              <!-- Floating Action Toolbar (Editor Mode) -->
              <div
                v-if="!isMiniPreview && !isPreviewModal && !isLivePage && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute top-[4px] right-[12px] z-30 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] border border-black/10 transition-all animate-in fade-in duration-150 select-none"
              >
                <button
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  :title="pick('Time Slot Setup', 'Atur Jadwal')"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>
                <button
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-red-500 cursor-pointer hover:bg-red-50"
                  :title="pick('Delete', 'Hapus')"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <TimeSlotPickerWidget
                :widget-id="widget.id"
                :widget-props="widget.props"
                :event-config="(props.campaignPages?.[0]?.page_settings?.eventConfig || editorStore.pages[0]?.page_settings?.eventConfig || activePage?.page_settings?.eventConfig || null)"
                :selected-option-ids="widget.props?.selectedValues || []"
                :is-interactive="isLivePage || isPreviewModal"
                :is-focused-page="isTimeSlotFocusedPage"
                :guest-locale="activeGuestLocale"
                @change="(payload) => handleTimeSlotSelectionChange(widget, payload)"
                @confirm="handleTimeSlotConfirm(widget)"
              />
            </div>

            <!-- 7.45. RulesBriefing Widget (Interactive 2.0 Rules Deck + Slide-to-Agree Finale) -->
            <div
              v-else-if="widget.type === 'RulesBriefing'"
              class="relative w-full h-full flex-1 flex flex-col select-none"
              data-name="Rules Briefing Wrapper"
            >
              <!-- Floating Action Toolbar (Editor Mode) -->
              <div
                v-if="!isMiniPreview && !isPreviewModal && !isLivePage && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute top-[10px] right-[12px] z-30 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] border border-black/10 transition-all animate-in fade-in duration-150 select-none"
              >
                <button
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  :title="pick('Rules Briefing Setup', 'Pengaturan Panduan Acara')"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>
                <button
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-red-500 cursor-pointer hover:bg-red-50"
                  :title="pick('Delete', 'Hapus')"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <RulesBriefingWidget
                :widget-props="widget.props"
                :is-live="isLivePage || isPreviewModal"
                :guest-locale="activeGuestLocale"
                @preview-slide-change="(idx) => setWidgetProps(widget, { editorPreviewSlide: idx })"
                @agree="handleRulesBriefingAgree(widget)"
              />
            </div>

            <!-- 7.5. DocumentUpload Widget (Option A - Luxury Document / File Upload Dropzone) -->
            <div 
              v-else-if="widget.type === 'DocumentUpload'"
              class="relative w-full px-[24px] py-[6px] select-none"
              :class="[
                shakingFieldIds.has(widget.id) ? 'animate-luxury-jitter' : ''
              ]"
              @click.stop="handleDocumentWidgetClick(widget)"
              data-name="Document Upload Widget"
            >
              <!-- Hidden native file input -->
              <input 
                :ref="el => registerDocumentInput(widget.id, el)"
                type="file"
                class="hidden"
                :multiple="widget.props.allowMultiple === true"
                :accept="(widget.props.allowedExtensions || []).join(',')"
                @change="handleDocumentUploadChange($event, widget)"
              />

              <!-- Floating Action Toolbar for DocumentUpload (Editor Mode) -->
              <div 
                v-if="!isMiniPreview && !isPreviewModal && !isLivePage && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute top-[4px] right-[12px] z-30 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] border border-black/10 transition-all animate-in fade-in duration-150 select-none"
              >
                <!-- Icon 1: Setup Sidebar -->
                <button 
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  title="Document Setup"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>

                <!-- Icon 2: Duplicate -->
                <button 
                  @click.stop="editorStore.duplicateWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                  title="Duplicate"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>

                <!-- Icon 3: Move to Page -->
                <div class="relative">
                  <button 
                    @click.stop="toggleMoveMenu(widget.id)"
                    class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-black/10"
                    title="Move to Page"
                  >
                    <ArrowRightLeft class="w-3.5 h-3.5" />
                  </button>

                  <div 
                    v-if="moveMenuWidgetId === widget.id" 
                    class="absolute top-full right-0 mt-1 min-w-[160px] bg-white border border-black/10 rounded-[10px] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-0.5"
                    @click.stop
                  >
                    <div class="px-2 py-1 text-[9.5px] uppercase font-mono text-neutral-400 font-medium border-b border-black/5">Move to Page</div>
                    <button 
                      v-for="(p, pIdx) in editorStore.pages" 
                      :key="p.id"
                      :disabled="pIdx === pageIndex"
                      @click.stop="editorStore.moveWidgetToPage(widget.id, pIdx); moveMenuWidgetId = null"
                      class="w-full text-left px-2 py-1.5 rounded-[6px] text-[11px] font-sans font-medium flex items-center justify-between transition-colors"
                      :class="pIdx === pageIndex ? 'opacity-40 cursor-not-allowed text-neutral-400 bg-neutral-50' : 'hover:bg-black/5 text-neutral-800 cursor-pointer'"
                    >
                      <span class="truncate">Page {{ pIdx + 1 }}: {{ p.page_name || 'Untitled' }}</span>
                      <Check v-if="pIdx === pageIndex" class="w-3 h-3 text-neutral-400 shrink-0" />
                    </button>
                  </div>
                </div>

                <!-- Icon 4: Remove -->
                <button 
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] hover:text-red-600 flex items-center justify-center rounded-[6px] text-black cursor-pointer hover:bg-red-50"
                  title="Remove"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- Main Upload Box Container -->
              <div 
                class="w-full rounded-none border border-dashed transition-all p-5 flex flex-col items-center justify-center text-center gap-2 relative overflow-hidden group/upload"
                :class="[
                  widget.props.errorMessage 
                    ? 'border-[#9b0707] bg-[#f8f1f1]' 
                    : (isSelected && editorStore.selectedWidgetId === widget.id && !isLivePage && !isPreviewModal
                        ? 'border-black bg-[#eaeaea] shadow-sm'
                        : 'border-black/15 hover:border-black/35 bg-[#f0f0f0] hover:bg-[#ebebeb]')
                ]"
              >
                <!-- State 1: Uploading Spinner -->
                <div v-if="uploadingWidgetIds.has(widget.id)" class="py-4 flex flex-col items-center gap-2">
                  <Loader2 class="size-6 text-black animate-spin" />
                  <span class="font-707 text-[12px] font-medium text-black">Uploading document...</span>
                </div>

                <!-- State 2: Already Uploaded File List -->
                <div v-else-if="widget.props.uploadedFiles && widget.props.uploadedFiles.length > 0" class="w-full flex flex-col gap-2">
                  <div class="flex items-center justify-between w-full pb-1 border-b border-black/5">
                    <span class="font-707 text-[12px] font-medium text-black uppercase tracking-tight">{{ widget.props.title || 'UPLOADED DOCUMENT' }}</span>
                    <span class="font-707 text-[10.5px] text-[#0d72cb] font-medium flex items-center gap-1">
                      <Check class="size-3 stroke-[2.5]" />
                      <span>Ready</span>
                    </span>
                  </div>

                  <div 
                    v-for="(file, fIdx) in widget.props.uploadedFiles" 
                    :key="file.url || fIdx"
                    class="w-full flex items-center justify-between p-2.5 rounded-none bg-[#f2f2f2] border border-black/10 shadow-xs gap-2.5"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <div class="size-8 rounded-none bg-[#e6e6e6] flex items-center justify-center shrink-0">
                        <FileText class="size-4 text-black" />
                      </div>
                      <div class="flex flex-col text-left min-w-0">
                        <span class="font-707 text-[12px] font-medium text-black truncate">{{ file.name }}</span>
                        <span class="font-707 text-[10.5px] text-neutral-500 font-mono">{{ formatFileSize(file.size) }}</span>
                      </div>
                    </div>
                    <button 
                      v-if="isLivePage || isPreviewModal"
                      type="button"
                      @click.stop="removeUploadedDocument(widget, fIdx)"
                      class="size-6 rounded-none hover:bg-black/10 flex items-center justify-center text-neutral-500 hover:text-black cursor-pointer shrink-0 transition-colors"
                      title="Remove file"
                    >
                      <X class="size-3.5" />
                    </button>
                  </div>

                  <!-- Optional: Add another button if multiple allowed and not reached max -->
                  <button 
                    v-if="(isLivePage || isPreviewModal) && widget.props.allowMultiple && widget.props.uploadedFiles.length < (widget.props.maxFiles || 3)"
                    type="button"
                    @click.stop="triggerDocumentPicker(widget.id)"
                    class="mt-1 w-full py-1.5 rounded-none border border-dashed border-black/20 hover:border-black/50 text-[11px] font-707 font-medium text-neutral-600 hover:text-black flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Plus class="size-3" />
                    <span>Add another document</span>
                  </button>
                </div>

                <!-- State 3: Empty Dropzone / Tap to Upload -->
                <div v-else class="flex flex-col items-center gap-2 py-1 w-full">
                  <div class="size-9 rounded-none bg-[#ececec] group-hover/upload:bg-[#e5e5e5] flex items-center justify-center text-black transition-colors shrink-0">
                    <FileUp class="size-5 stroke-[1.8]" />
                  </div>
                  <div class="flex flex-col items-center">
                    <p class="font-707 font-medium text-[13px] text-black tracking-tight uppercase">
                      {{ widget.props.title || 'UPLOAD DOCUMENT' }}{{ widget.props.required ? '*' : '' }}
                    </p>
                    <p class="font-707 text-[11.5px] text-[#737373] mt-0.5 max-w-[280px]">
                      {{ widget.props.subtitle || 'Tap to choose file (PDF, PNG, JPG up to 10MB)' }}
                    </p>
                  </div>
                  <div class="mt-1 px-3.5 py-1.5 rounded-none bg-black text-white text-[11px] font-707 font-medium tracking-wide flex items-center gap-1.5 shadow-xs">
                    <span>Browse Files</span>
                  </div>
                </div>

                <!-- Error Helper Text -->
                <p 
                  v-if="widget.props.errorMessage" 
                  class="font-707 text-[11px] text-[#9b0707] font-medium pt-1 animate-in fade-in duration-200"
                >
                  {{ widget.props.errorMessage }}
                </p>
              </div>
            </div>

            <!-- 8. ActionButton Widget (707 Standard Action Button - Figma Node 244:11560) -->
            <div 
              v-else-if="widget.type === 'ActionButton' && widget.props.positionMode !== 'sticky-bottom' && widget.props.ctaPositionMode !== 'sticky-bottom'" 
              class="relative w-full px-[24px] py-[4px] select-none group/btn"
              @click.stop="handleActionButtonClick(widget)"
              data-node-id="244:11560"
              data-name="Action Button Container"
            >
              <!-- Container with sharp edges -->
              <div 
                class="w-full relative flex items-center justify-center rounded-none transition-all p-0"
              >
                <!-- Floating Action Toolbar for ActionButton (Figma Node 180:5844) -->
                <div 
                  v-if="!isMiniPreview && !isPreviewModal && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                  class="absolute z-40 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] transition-all animate-in fade-in duration-150 select-none top-1/2 -translate-y-1/2 right-[8px]"
                  data-name="Buttons Container"
                >
                  <!-- Button 1: Adjust / Open Button Setup Sidebar (Hidden when setup modal is open) -->
                  <button 
                    v-if="!isWidgetSetupModalOpen(widget)"
                    @click.stop="handleAdjustWidget(widget)"
                    class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                    title="Button Setup"
                  >
                    <SlidersHorizontal class="w-3.5 h-3.5" />
                  </button>

                  <!-- Button 2: Duplicate -->
                  <button 
                    @click.stop="editorStore.duplicateWidget(widget.id)"
                    class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                    title="Duplicate"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>

                  <!-- Button 3: Move to Page -->
                  <div class="relative">
                    <button 
                      @click.stop="toggleMoveMenu(widget.id)"
                      class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                      title="Move to Page"
                    >
                      <ArrowRightLeft class="w-3.5 h-3.5" />
                    </button>

                    <div 
                      v-if="moveMenuWidgetId === widget.id" 
                      class="absolute top-full right-0 mt-1 min-w-[160px] bg-white border border-black/10 rounded-[10px] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-0.5"
                      @click.stop
                    >
                      <div class="px-2 py-1 text-[9.5px] uppercase font-mono text-neutral-400 font-medium border-b border-black/5">Move to Page</div>
                      <button 
                        v-for="(p, pIdx) in editorStore.pages" 
                        :key="p.id"
                        :disabled="pIdx === pageIndex"
                        @click.stop="editorStore.moveWidgetToPage(widget.id, pIdx); moveMenuWidgetId = null"
                        class="w-full text-left px-2 py-1.5 rounded-[6px] text-[11px] font-sans font-medium flex items-center justify-between transition-colors"
                        :class="pIdx === pageIndex ? 'opacity-40 cursor-not-allowed text-neutral-400 bg-neutral-50' : 'hover:bg-black/5 text-neutral-800 cursor-pointer'"
                      >
                        <span class="truncate">Page {{ pIdx + 1 }}: {{ p.page_name || 'Untitled' }}</span>
                        <Check v-if="pIdx === pageIndex" class="w-3 h-3 text-neutral-400 shrink-0" />
                      </button>
                    </div>
                  </div>

                  <!-- Button 4: Remove -->
                  <button 
                    @click.stop="editorStore.removeWidget(widget.id)"
                    class="apple-glass-icon-btn size-[24px] hover:text-red-600 flex items-center justify-center rounded-[6px] text-black hover:bg-red-50 cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>

                <!-- Single Button Layout: Slide to Confirm -->
                <SlideConfirmButton
                  v-if="widget.props.layoutMode !== 'dual' && widget.props.interactionMode === 'slide'"
                  :label="widget.props.label || 'SLIDE TO CONTINUE'"
                  :confirmed-label="activeGuestLocale === 'id' ? 'TERKONFIRMASI' : 'CONFIRMED'"
                  :disabled="isButtonInactive(widget, 'primary')"
                  :interactive="isLivePage || isPreviewModal"
                  @confirm="handleActionButtonClick(widget, 'primary')"
                  @disabled-tap="validateActivePageRequiredFields()"
                />

                <!-- Single Button Layout: Standard Tap -->
                <button 
                  v-else-if="widget.props.layoutMode !== 'dual'"
                  type="button"
                  @click.stop="handleActionButtonClick(widget, 'primary')"
                  :disabled="isButtonInactive(widget, 'primary')"
                  :class="getSingleButtonClass(widget, false)"
                  :style="getButtonCustomStyle(widget, 'primary', { height: `${widget.props.height || 48}px` })"
                  class="w-full px-[16px] py-[12px] rounded-[0px] flex items-center justify-center gap-[10px] font-707 font-medium text-[14px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none"
                >
                  <span class="whitespace-nowrap uppercase">{{ widget.props.label || 'BUTTON CTA' }}</span>
                </button>

                <!-- Dual Buttons Layout (Yes / No or Independent Dual Options) -->
                <div 
                  v-else
                  :class="widget.props.dualOrientation === 'vertical' ? 'flex flex-col gap-2 w-full items-stretch' : 'grid grid-cols-2 gap-2.5 w-full items-stretch'"
                >
                  <!-- Primary Button (Button 1: Yes / Agree) -->
                  <button 
                    type="button"
                    @click.stop="handleActionButtonClick(widget, 'primary')"
                    :disabled="isButtonInactive(widget, 'primary')"
                    :class="getDualPrimaryButtonClass(widget)"
                    :style="getButtonCustomStyle(widget, 'primary', { height: `${widget.props.height || 48}px` })"
                    class="w-full px-[12px] py-[12px] rounded-[0px] flex items-center justify-center gap-[8px] font-707 font-medium text-[13px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none"
                  >
                    <span class="truncate uppercase">{{ widget.props.label || 'YES' }}</span>
                  </button>

                  <!-- Secondary Button (Button 2: No / Disagree) -->
                  <button 
                    type="button"
                    @click.stop="handleActionButtonClick(widget, 'secondary')"
                    :disabled="isButtonInactive(widget, 'secondary')"
                    :class="getDualSecondaryButtonClass(widget)"
                    :style="getButtonCustomStyle(widget, 'secondary', { height: `${widget.props.height || 48}px` })"
                    class="w-full px-[12px] py-[12px] rounded-[0px] flex items-center justify-center gap-[8px] font-707 font-medium text-[13px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none"
                  >
                    <span class="truncate uppercase">{{ widget.props.secondaryLabel || 'NO' }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- 9. MultipleChoice Widget (Figma Node 276:4224 - Exact Dimensions, Typography, Checkbox Inset & Add-Filled Icon) -->
            <div 
              v-else-if="widget.type === 'MultipleChoice'" 
              class="relative w-full px-[24px] py-0 select-none group/choice text-black"
              @click.stop="handleMultipleChoiceContainerClick(widget)"
              data-node-id="276:4224"
              data-name="Multiple Choice Container"
            >
              <!-- Floating Action Toolbar for MultipleChoice (Figma Node 180:5844) -->
              <div 
                v-if="!isMiniPreview && !isPreviewModal && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute z-40 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] transition-all animate-in fade-in duration-150 select-none top-[8px] right-[12px]"
                data-name="Choice Toolbar"
              >
                <!-- Button 1: Adjust / Open Choice Setup Sidebar (Hidden when setup modal is open) -->
                <button 
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                  title="Choice Setup"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>

                <!-- Button 2: Duplicate -->
                <button 
                  @click.stop="editorStore.duplicateWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                  title="Duplicate"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>

                <!-- Button 3: Move to Page -->
                <div class="relative">
                  <button 
                    @click.stop="toggleMoveMenu(widget.id)"
                    class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                    title="Move to Page"
                  >
                    <ArrowRightLeft class="w-3.5 h-3.5" />
                  </button>

                  <div 
                    v-if="moveMenuWidgetId === widget.id" 
                    class="absolute top-full right-0 mt-1 min-w-[160px] bg-white border border-black/10 rounded-[10px] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-0.5"
                    @click.stop
                  >
                    <div class="px-2 py-1 text-[9.5px] uppercase font-mono text-neutral-400 font-medium border-b border-black/5">Move to Page</div>
                    <button 
                      v-for="(p, pIdx) in editorStore.pages" 
                      :key="p.id"
                      :disabled="pIdx === pageIndex"
                      @click.stop="editorStore.moveWidgetToPage(widget.id, pIdx); moveMenuWidgetId = null"
                      class="w-full text-left px-2 py-1.5 rounded-[6px] text-[11px] font-sans font-medium flex items-center justify-between transition-colors"
                      :class="pIdx === pageIndex ? 'opacity-40 cursor-not-allowed text-neutral-400 bg-neutral-50' : 'hover:bg-black/5 text-neutral-800 cursor-pointer'"
                    >
                      <span class="truncate">Page {{ pIdx + 1 }}: {{ p.page_name || 'Untitled' }}</span>
                      <Check v-if="pIdx === pageIndex" class="w-3 h-3 text-neutral-400 shrink-0" />
                    </button>
                  </div>
                </div>

                <!-- Button 4: Remove -->
                <button 
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] hover:text-red-600 flex items-center justify-center rounded-[6px] text-black hover:bg-red-50 cursor-pointer"
                  title="Remove"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- Title & Subtitle Header (Figma: Title with preset, Subtitle with Body Text style: 12px, 8px gap, 24px bottom spacing, 48px right edge clearance) -->
              <div v-if="localizedProp(widget, 'title') || localizedProp(widget, 'subtitle')" class="w-full flex flex-col gap-[8px] items-start mb-[24px] pr-[24px]">
                <h3 v-if="localizedProp(widget, 'title')" class="font-707 whitespace-pre-line" :class="getChoiceTitleTypographyClass(widget)">
                  {{ localizedProp(widget, 'title') }}<span v-if="widget.props.required" class="text-neutral-400 text-[18px] ml-0.5">*</span>
                </h3>
                <p v-if="localizedProp(widget, 'subtitle')" class="font-707 font-normal text-bodytext text-[12px] leading-[18px] text-neutral-700 whitespace-pre-line">
                  {{ localizedProp(widget, 'subtitle') }}
                </p>
              </div>

              <!-- Variant 1: Detailed Cards (8px gap between button tiles, 16px padding, 24px gap between checkbox and text) -->
              <div v-if="(widget.props.variant || 'detailed-card') === 'detailed-card'" class="flex flex-col gap-[8px] w-full">
                <div 
                  v-for="opt in (widget.props.options || [])" 
                  :key="opt.id"
                  @click.stop="toggleChoiceOption(widget, opt.id)"
                  class="luxury-choice-tile border-[0.5px] border-solid border-[#d4d4d4] flex gap-[24px] w-full select-none transition-all duration-150 rounded-none"
                  :class="[
                    isChoiceSelected(widget, opt.id) ? 'is-selected' : '',
                    isChoiceOptionDisabled(widget, opt)
                      ? 'opacity-40 cursor-not-allowed pointer-events-none bg-neutral-100/50'
                      : 'cursor-pointer bg-transparent',
                    opt.description && opt.description.trim()
                      ? 'items-start p-[16px]'
                      : 'items-center min-h-[48px] h-[48px] px-[16px] py-[12px]'
                  ]"
                >
                  <!-- Checkbox Container (18px outer square with 12px inner square when active) -->
                  <div 
                    class="relative shrink-0 size-[18px] border-[0.5px] border-black border-solid flex items-center justify-center bg-transparent"
                    :class="opt.description && opt.description.trim() ? 'mt-[1px]' : ''"
                  >
                    <div 
                      class="luxury-choice-checkbox-inner size-[12px] bg-black border-[0.5px] border-black border-solid transform"
                      :class="isChoiceSelected(widget, opt.id) ? 'scale-100 opacity-100' : 'scale-0 opacity-0'"
                    />
                  </div>

                  <!-- Option Content (Zero text bleeding, crisp line-height, vertically centered when no description) -->
                  <div 
                    class="flex-1 flex min-w-0"
                    :class="opt.description && opt.description.trim() ? 'flex-col gap-[8px] items-start' : 'items-center'"
                  >
                    <!-- Layout A: With Event Description -->
                    <div v-if="opt.description && opt.description.trim()" class="w-full flex flex-col gap-[8px]">
                      <div class="flex items-baseline justify-between w-full font-707 gap-3">
                        <span class="font-707 truncate" :class="getChoiceOptionTypographyClass(widget, opt)">{{ opt.label }}</span>
                        <span v-if="opt.sublabel" class="shrink-0 font-707 font-normal text-[12px] leading-[18px] text-neutral-500">{{ opt.sublabel }}</span>
                      </div>
                      <div class="font-707 font-normal text-bodytext text-[12px] leading-[18px] text-neutral-600 whitespace-pre-line">
                        {{ opt.description }}
                      </div>
                      <!-- Badge Label "XX Slots Available" Under Event Description -->
                      <div v-if="getOptionSlotsBadge(widget, opt)" class="inline-flex items-center pt-[2px]">
                        <span 
                          class="inline-flex items-center px-[8px] py-[2px] border-[0.5px] rounded-[4px] font-707 text-[10px] font-medium leading-[14px]"
                          :class="isChoiceOptionDisabled(widget, opt) ? 'bg-neutral-200 text-neutral-500 border-neutral-300' : 'bg-neutral-100 border-[#e0e0e0] text-neutral-700'"
                        >
                          {{ getOptionSlotsBadge(widget, opt) }}
                        </span>
                      </div>
                    </div>

                    <!-- Layout B: Without Event Description (Badge Label Under the Date) -->
                    <div v-else class="flex items-center justify-between w-full font-707 gap-3">
                      <span class="font-707 truncate" :class="getChoiceOptionTypographyClass(widget, opt)">{{ opt.label }}</span>
                      <div class="flex flex-col items-end shrink-0 gap-[3px]">
                        <span v-if="opt.sublabel" class="font-707 font-normal text-[12px] leading-[16px] text-neutral-500">{{ opt.sublabel }}</span>
                        <span 
                          v-if="getOptionSlotsBadge(widget, opt)" 
                          class="inline-flex items-center px-[6px] py-[1.5px] border-[0.5px] rounded-[4px] font-707 text-[10px] font-medium leading-[13px]"
                          :class="isChoiceOptionDisabled(widget, opt) ? 'bg-neutral-200 text-neutral-500 border-neutral-300' : 'bg-neutral-100 border-[#e0e0e0] text-neutral-700'"
                        >
                          {{ getOptionSlotsBadge(widget, opt) }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Add More Slot -->
                <button 
                  v-if="!isPreviewModal"
                  type="button"
                  @click.stop="handleChoiceAddMore(widget)"
                  class="border-[0.5px] border-[#d4d4d4] hover:border-black border-solid min-h-[48px] h-[48px] flex gap-[24px] items-center px-[16px] py-[12px] w-full cursor-pointer transition-colors bg-transparent select-none text-left rounded-none"
                >
                  <div class="relative shrink-0 size-[18px] flex items-center justify-center">
                    <img :src="FIGMA_ASSETS.addFilled" class="size-[18px] shrink-0 pointer-events-none object-contain" alt="Add" />
                  </div>
                  <span class="font-707 truncate" :class="getChoiceOptionTypographyClass(widget)">
                    Add more
                  </span>
                </button>
              </div>

              <!-- Variant 2: Simple Rows (Global 48px/flexible height, 8px pile gap, 16px padding, 24px gap with checkbox) -->
              <div v-else-if="widget.props.variant === 'simple-row'" class="flex flex-col gap-[8px] w-full">
                <div 
                  v-for="opt in (widget.props.options || [])" 
                  :key="opt.id"
                  @click.stop="toggleChoiceOption(widget, opt.id)"
                  class="luxury-choice-tile border-[0.5px] border-solid border-[#d4d4d4] flex gap-[24px] px-[16px] w-full select-none rounded-none"
                  :class="[
                    isChoiceSelected(widget, opt.id) ? 'is-selected' : '',
                    isChoiceOptionDisabled(widget, opt)
                      ? 'opacity-40 cursor-not-allowed pointer-events-none bg-neutral-100/50'
                      : 'cursor-pointer bg-transparent',
                    getOptionSlotsBadge(widget, opt)
                      ? 'items-start py-[12px]'
                      : 'items-center min-h-[48px] h-[48px] py-[12px]'
                  ]"
                >
                  <!-- Checkbox Container (18px outer square with 12px inner square when active) -->
                  <div 
                    class="relative shrink-0 size-[18px] border-[0.5px] border-black border-solid flex items-center justify-center bg-transparent"
                    :class="getOptionSlotsBadge(widget, opt) ? 'mt-[1px]' : ''"
                  >
                    <div 
                      class="luxury-choice-checkbox-inner size-[12px] bg-black border-[0.5px] border-black border-solid transform"
                      :class="isChoiceSelected(widget, opt.id) ? 'scale-100 opacity-100' : 'scale-0 opacity-0'"
                    />
                  </div>

                  <!-- Label & Slot Capacity under option title -->
                  <div v-if="getOptionSlotsBadge(widget, opt)" class="flex-1 flex flex-col items-start gap-[4px] min-w-0">
                    <span class="font-707 truncate" :class="getChoiceOptionTypographyClass(widget, opt)">
                      {{ opt.label }}
                    </span>
                    <span 
                      class="inline-flex items-center px-[6px] py-[1.5px] border-[0.5px] rounded-[4px] font-707 text-[10px] font-medium leading-[13px]"
                      :class="isChoiceOptionDisabled(widget, opt) ? 'bg-neutral-200 text-neutral-500 border-neutral-300' : 'bg-neutral-100 border-[#e0e0e0] text-neutral-700'"
                    >
                      {{ getOptionSlotsBadge(widget, opt) }}
                    </span>
                  </div>
                  <div v-else class="flex-1 font-707 truncate" :class="getChoiceOptionTypographyClass(widget, opt)">
                    {{ opt.label }}
                  </div>
                </div>

                <!-- Add More Slot -->
                <button 
                  v-if="!isPreviewModal"
                  type="button"
                  @click.stop="handleChoiceAddMore(widget)"
                  class="border-[0.5px] border-[#d4d4d4] hover:border-black border-solid min-h-[48px] h-[48px] flex gap-[24px] items-center px-[16px] py-[12px] w-full cursor-pointer transition-colors bg-transparent select-none text-left rounded-none"
                >
                  <div class="relative shrink-0 size-[18px] flex items-center justify-center">
                    <img :src="FIGMA_ASSETS.addFilled" class="size-[18px] shrink-0 pointer-events-none object-contain" alt="Add" />
                  </div>
                  <span class="font-707 truncate" :class="getChoiceOptionTypographyClass(widget)">
                    Add more
                  </span>
                </button>
              </div>

              <!-- Variant 3: Horizontal Blocks (Global 48px height, 8px pile gap, 16px padding) -->
              <div v-else-if="widget.props.variant === 'horizontal-block'" class="flex gap-[8px] items-start w-full overflow-x-auto no-scrollbar pb-1">
                <div 
                  v-for="opt in (widget.props.options || [])" 
                  :key="opt.id"
                  @click.stop="toggleChoiceOption(widget, opt.id)"
                  class="luxury-choice-tile min-w-[128px] max-w-[200px] min-h-[48px] px-[16px] py-[10px] flex flex-col items-start justify-center gap-[2px] shrink-0 border-[0.5px] border-solid border-[#d4d4d4] select-none font-707 rounded-none"
                  :class="[
                    isChoiceSelected(widget, opt.id) ? 'is-selected' : '',
                    isChoiceOptionDisabled(widget, opt)
                      ? 'opacity-40 cursor-not-allowed pointer-events-none bg-neutral-100/50'
                      : 'cursor-pointer bg-transparent'
                  ]"
                >
                  <span class="font-707 truncate max-w-full" :class="getChoiceOptionTypographyClass(widget, opt)">{{ opt.label }}</span>
                  <span
                    v-if="getOptionSlotsBadge(widget, opt)"
                    class="font-707 text-[10px] leading-[12px] truncate max-w-full"
                    :class="isChoiceSelected(widget, opt.id) ? 'text-white/75' : 'text-neutral-500'"
                  >
                    {{ getOptionSlotsBadge(widget, opt) }}
                  </span>
                </div>

                <!-- Add More Button -->
                <button 
                  v-if="!isPreviewModal"
                  type="button"
                  @click.stop="handleChoiceAddMore(widget)"
                  class="min-h-[48px] h-[48px] px-[16px] py-[12px] border-[0.5px] border-[#d4d4d4] hover:border-black border-solid flex gap-[16px] items-center shrink-0 cursor-pointer transition-colors bg-transparent select-none rounded-none"
                >
                  <img :src="FIGMA_ASSETS.addFilled" class="size-[24px] shrink-0 pointer-events-none" alt="Add" />
                  <span class="font-707 whitespace-nowrap" :class="getChoiceOptionTypographyClass(widget)">
                    Add more
                  </span>
                </button>
              </div>

              <!-- Variant 4: Image Grid (Figma: Dynamic 1-4 columns, 3:4 ratio, 8px grid gap, transparent Add more button with Add (Enter) more) -->
              <div 
                v-else-if="widget.props.variant === 'image-grid'" 
                class="grid gap-[8px] w-full"
                :class="getImageGridColsClass(widget)"
              >
                <div 
                  v-for="opt in (widget.props.options || [])" 
                  :key="opt.id"
                  @click.stop="toggleChoiceOption(widget, opt.id)"
                  @dragover.prevent="dragOverChoiceOptionId = `${widget.id}_${opt.id}`"
                  @dragleave="dragOverChoiceOptionId = null"
                  @drop.prevent="handleChoiceImageDrop($event, widget, opt.id)"
                  class="luxury-choice-tile aspect-[3/4] bg-[#ededed] relative overflow-hidden select-none rounded-none border border-solid border-transparent group/imagecard"
                  :class="[
                    isChoiceSelected(widget, opt.id) ? 'is-selected' : '',
                    isChoiceOptionDisabled(widget, opt)
                      ? 'opacity-40 cursor-not-allowed pointer-events-none grayscale'
                      : 'cursor-pointer',
                    dragOverChoiceOptionId === `${widget.id}_${opt.id}` ? 'ring-2 ring-black ring-offset-1' : ''
                  ]"
                >
                  <img 
                    v-if="opt.imageUrl" 
                    v-bind="responsiveImgAttrs(opt.imageUrl, { sizes: '(max-width: 440px) 50vw, 220px' })"
                    :alt="opt.label"
                    class="size-full object-cover pointer-events-none transition-transform duration-300" 
                  />
                  <div v-else class="size-full flex flex-col items-center justify-center font-707 font-medium text-[11px] leading-[14px] text-black p-1 text-center bg-[#ededed]">
                    <span>{{ opt.label }}</span>
                  </div>

                  <!-- 30% Darker Overlay on Selection -->
                  <div 
                    class="absolute inset-0 bg-black/30 pointer-events-none transition-opacity duration-200 z-[1]"
                    :class="isChoiceSelected(widget, opt.id) ? 'opacity-100' : 'opacity-0'"
                  />

                  <!-- Centered Simple Minimal White Check Icon -->
                  <div 
                    class="luxury-choice-matrix-check absolute inset-0 flex items-center justify-center pointer-events-none z-[2] transform"
                    :class="isChoiceSelected(widget, opt.id) ? 'scale-100 opacity-100' : 'scale-50 opacity-0'"
                  >
                    <Check class="size-6 text-white stroke-[2.5] drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]" />
                  </div>

                  <!-- Capacity / Full / Waitlist Pill for Image Matrix -->
                  <div
                    v-if="getOptionSlotsBadge(widget, opt)"
                    class="absolute bottom-1.5 left-1.5 right-1.5 z-[3] px-1.5 py-0.5 bg-black/75 backdrop-blur-sm text-white font-707 text-[9.5px] leading-[12px] text-center truncate pointer-events-none"
                  >
                    {{ getOptionSlotsBadge(widget, opt) }}
                  </div>

                  <!-- Drop Highlight Overlay -->
                  <div 
                    v-if="dragOverChoiceOptionId === `${widget.id}_${opt.id}`" 
                    class="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-707 text-[10px] font-medium z-10 pointer-events-none"
                  >
                    Drop image
                  </div>
                </div>

                <!-- Add More Tile (No container / transparent, 3:4 ratio, Add (Enter) more text) -->
                <button 
                  v-if="!isPreviewModal"
                  type="button"
                  @click.stop="handleChoiceAddMore(widget)"
                  class="aspect-[3/4] bg-transparent border border-dashed border-[#ccc] flex flex-col gap-[6px] items-center justify-center cursor-pointer transition-all select-none rounded-none p-1.5"
                  title="Add more models"
                >
                  <img :src="FIGMA_ASSETS.addFilled" class="size-[20px] shrink-0 pointer-events-none" alt="Add" />
                  <span class="font-707 text-center leading-[14px] whitespace-pre-line" :class="getChoiceOptionTypographyClass(widget)">Add
more</span>
                </button>
              </div>

              <!-- Variant 5: Disclaimer Checklist (Borderless continuous points, zero enter-space gap) -->
              <div v-else-if="widget.props.variant === 'disclaimer-checklist'" class="flex flex-col gap-[4px] w-full">
                <div
                  v-for="opt in (widget.props.options || [])"
                  :key="opt.id"
                  @click.stop="toggleChoiceOption(widget, opt.id)"
                  class="flex items-start gap-[14px] w-full select-none cursor-pointer"
                >
                  <div class="relative shrink-0 size-[18px] mt-[3px] border-[0.5px] border-black border-solid flex items-center justify-center bg-transparent">
                    <div
                      class="luxury-choice-checkbox-inner size-[12px] bg-black border-[0.5px] border-black border-solid transform"
                      :class="isChoiceSelected(widget, opt.id) ? 'scale-100 opacity-100' : 'scale-0 opacity-0'"
                    />
                  </div>
                  <div class="flex-1 min-w-0 font-707 text-[12.5px] leading-[22px] font-normal whitespace-pre-line break-words" :class="isChoiceSelected(widget, opt.id) ? 'text-black' : 'text-neutral-800'">
                    {{ opt.label }}
                  </div>
                </div>
              </div>

              <!-- Variant 6: Terms Agreement (Borderless wide-spaced Terms Paragraphs + Single borderless I Agree checkbox) -->
              <div v-else-if="widget.props.variant === 'disclaimer-agree'" class="flex flex-col gap-[24px] w-full">
                <div
                  v-if="localizedProp(widget, 'disclaimerBody').trim()"
                  class="w-full flex flex-col gap-0 font-707 font-normal text-[12.5px] leading-[22px] text-neutral-700 break-words select-text"
                >
                  <div
                    v-for="(line, lIdx) in localizedProp(widget, 'disclaimerBody').split(/\r?\n/).map(s => s.trim()).filter(Boolean)"
                    :key="`term-line-${lIdx}`"
                    class="flex items-start gap-[10px] w-full"
                  >
                    <span class="w-[16px] shrink-0 tabular-nums text-neutral-500 leading-[22px]">
                      {{ lIdx + 1 }}.
                    </span>
                    <p class="flex-1 min-w-0 m-0 leading-[22px]">
                      {{ line.replace(/^(?:[•\-*]|\d+[.)])\s*/, '') }}
                    </p>
                  </div>
                </div>
                <div
                  v-for="opt in (widget.props.options || []).slice(0, 1)"
                  :key="opt.id"
                  @click.stop="toggleChoiceOption(widget, opt.id)"
                  class="flex items-start gap-[14px] py-[2px] w-full select-none cursor-pointer"
                >
                  <div class="relative shrink-0 size-[18px] mt-[3px] border-[0.5px] border-black border-solid flex items-center justify-center bg-transparent">
                    <div
                      class="luxury-choice-checkbox-inner size-[12px] bg-black border-[0.5px] border-black border-solid transform"
                      :class="isChoiceSelected(widget, opt.id) ? 'scale-100 opacity-100' : 'scale-0 opacity-0'"
                    />
                  </div>
                  <div class="flex-1 min-w-0 font-707 text-[12.5px] leading-[21px] font-medium whitespace-pre-line break-words text-black">
                    {{ opt.label }}
                  </div>
                </div>
              </div>
              <p
                v-if="choiceMaxHintByWidget[widget.id]"
                class="font-707 text-[11px] leading-[15px] text-[#9b0707] mt-[6px]"
              >
                {{ choiceMaxHintByWidget[widget.id] }}
              </p>
            </div>

            <!-- Ticket data block (Ticket page): guest fields, filled in per guest -->
            <div
              v-else-if="widget.type === 'TicketField'"
              class="relative w-full px-[20px] py-[6px] select-none text-black"
              @click.stop="handleWidgetClick(widget)"
            >
              <!-- Floating Action Toolbar on Canvas -->
              <div
                v-if="isDesignCanvas && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                class="absolute z-40 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] animate-in fade-in duration-150 select-none top-[2px] right-[8px]"
              >
                <button
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                  title="Choose the data in this block"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>
                <button
                  @click.stop="editorStore.duplicateWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                  title="Duplicate"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>
                <button
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] hover:text-red-600 flex items-center justify-center rounded-[6px] text-black hover:bg-red-50 cursor-pointer"
                  title="Remove block"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
              <div
                class="grid gap-x-[20px] gap-y-[12px] w-full"
                :class="ticketFieldsOf(widget).length > 1 ? 'grid-cols-2' : 'grid-cols-1'"
                :style="{ textAlign: widget.props?.align || 'left' }"
              >
                <div v-for="field in ticketFieldsOf(widget)" :key="field" class="flex flex-col min-w-0" :class="ticketAlignClass(widget)">
                  <!-- QR of the guest's Access ID -->
                  <div v-if="field === 'qr'" class="size-[120px] border-[0.5px] border-black rounded-[6px] p-[9px] flex items-center justify-center">
                    <img v-if="ticketQr" :src="ticketQr" alt="Pass QR code" class="size-full object-contain [image-rendering:pixelated]" />
                  </div>
                  <!-- Brand logo, or the campaign title when there is none -->
                  <template v-else-if="field === 'brandLogo'">
                    <img 
                      v-if="ticketLogo" 
                      :src="ticketLogoSrc || sizedUrl(ticketLogo, logoImageWidth(ticketLogoHeight(widget)))" 
                      alt="Brand logo" 
                      class="w-auto max-w-full object-contain" 
                      :class="{ 'brightness-0': ticketLogoColorMode(widget) === 'black' && !ticketLogoSrc }" 
                      :style="{ 
                        height: `${ticketLogoHeight(widget)}px`, 
                        filter: ticketLogoColorMode(widget) === 'black' && !ticketLogoSrc ? 'brightness(0)' : 'none' 
                      }" 
                      crossorigin="anonymous" 
                    />
                    <span v-else class="font-707 text-[10px] uppercase tracking-[0.12em] text-neutral-500">{{ ticketCampaignTitle }}</span>
                  </template>
                  <!-- Sessions the guest picked -->
                  <template v-else-if="field === 'sessions'">
                    <span class="font-707 text-[10px] leading-[13px] text-neutral-500 uppercase tracking-tight mb-[6px]">{{ ticketCaption(widget, field) }}</span>
                    <div class="flex flex-col gap-[6px] w-full">
                      <!-- Wraps and grows instead of truncating: clipped text is cut off in the PDF capture, and a long session name should be readable on a ticket -->
                      <div v-for="(sessionItem, sIdx) in ticketSessions" :key="sIdx" class="border-[0.5px] border-[#d4d4d4] min-h-[34px] px-[12px] py-[9px] flex items-center justify-between gap-3">
                        <span class="font-707 font-medium text-[11px] leading-[15px] min-w-0 break-words">{{ sessionItem.label }}</span>
                        <span v-if="sessionItem.sublabel" class="font-707 text-[11px] leading-[15px] text-neutral-500 shrink-0">{{ sessionItem.sublabel }}</span>
                      </div>
                    </div>
                  </template>
                  <!-- Text fields -->
                  <template v-else>
                    <span class="font-707 text-[10px] leading-[13px] text-neutral-500 uppercase tracking-tight">{{ ticketCaption(widget, field) }}</span>
                    <span
                      class="font-707 font-medium text-[13px] leading-[18px] tracking-tight break-words mt-[2px]"
                      :class="[field === 'email' ? 'lowercase' : 'uppercase', field === 'accessId' ? 'font-mono' : '']"
                    >{{ ticketValue(widget, field) || '—' }}</span>
                  </template>
                </div>
              </div>
            </div>

            <!-- 10. GuestEPass / LiveQueuePass Widget (Figma Node 222:4188 & 328:3545) -->
            <div 
              v-else-if="widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass'" 
              class="ticket-canvas relative w-full px-[24px] pt-0 select-none group/epass text-black bg-transparent flex flex-col tracking-normal"
              :class="[
                'gap-[22px]',
                widget.type === 'LiveQueuePass'
                  ? (stickyButtonForThisPage ? 'pb-[92px]' : 'pb-[20px]')
                  : 'pb-0',
                widget.type === 'LiveQueuePass' ? 'grow shrink-0' : ''
              ]"
              style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; letter-spacing: 0;"
              @click.stop="handleWidgetClick(widget)"
              data-node-id="222:4188"
              data-name="Guest E-Pass Container"
            >
              <!-- Floating Action Toolbar on Canvas (Stays Inside Top Edge on First Widget so 707 Header Never Clips It) -->
              <div 
                v-if="!isMiniPreview && !isPreviewModal && (hoveredWidgetId === widget.id || editorStore.selectedWidgetId === widget.id)"
                :class="index === 0 ? 'top-[6px] right-[16px]' : '-top-[22px] right-[16px]'"
                class="absolute z-40 apple-glass-modal flex gap-[4px] items-center p-[4px] rounded-[8px] shadow-[0px_4px_16px_rgba(0,0,0,0.18)] transition-all animate-in fade-in duration-150 select-none"
                data-name="Buttons Container"
              >
                <!-- Button 1: Adjust / Setup -->
                <button 
                  v-if="!isWidgetSetupModalOpen(widget)"
                  @click.stop="handleAdjustWidget(widget)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                  title="E-Pass Setup"
                >
                  <SlidersHorizontal class="w-3.5 h-3.5" />
                </button>

                <!-- Button 2: Duplicate -->
                <button 
                  @click.stop="editorStore.duplicateWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                  title="Duplicate"
                >
                  <Copy class="w-3.5 h-3.5" />
                </button>

                <!-- Button 3: Move to Page -->
                <div class="relative">
                  <button 
                    @click.stop="toggleMoveMenu(widget.id)"
                    class="apple-glass-icon-btn size-[24px] flex items-center justify-center rounded-[6px] text-black hover:bg-black/10 cursor-pointer"
                    title="Move to Page"
                  >
                    <ArrowRightLeft class="w-3.5 h-3.5" />
                  </button>

                  <div 
                    v-if="moveMenuWidgetId === widget.id" 
                    class="absolute top-full right-0 mt-1 min-w-[160px] bg-white border border-black/10 rounded-[10px] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-0.5"
                    @click.stop
                  >
                    <div class="px-2 py-1 text-[9.5px] uppercase text-neutral-400 font-medium border-b border-black/5">Move to Page</div>
                    <button 
                      v-for="(p, pIdx) in editorStore.pages" 
                      :key="p.id"
                      :disabled="pIdx === pageIndex"
                      @click.stop="editorStore.moveWidgetToPage(widget.id, pIdx); moveMenuWidgetId = null"
                      class="w-full text-left px-2 py-1.5 rounded-[6px] text-[11px] font-sans font-medium flex items-center justify-between transition-colors"
                      :class="pIdx === pageIndex ? 'opacity-40 cursor-not-allowed text-neutral-400 bg-neutral-50' : 'hover:bg-black/5 text-neutral-800 cursor-pointer'"
                    >
                      <span class="truncate">Page {{ pIdx + 1 }}: {{ p.page_name || 'Untitled' }}</span>
                      <Check v-if="pIdx === pageIndex" class="w-3 h-3 text-neutral-400 shrink-0" />
                    </button>
                  </div>
                </div>

                <!-- Button 4: Remove -->
                <button 
                  @click.stop="editorStore.removeWidget(widget.id)"
                  class="apple-glass-icon-btn size-[24px] hover:text-red-600 flex items-center justify-center rounded-[6px] text-black hover:bg-red-50 cursor-pointer"
                  title="Remove"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- 1. Brand Logo (Part of Summary Page Flow — Scrolls Naturally & Follows Global Cover Hero Banner Alignment & Size) -->
              <div
                v-if="shouldShowBrandLogo(widget) && getBrandLogo(widget)"
                class="w-full flex items-center"
                :class="[
                  widget.type !== 'LiveQueuePass' && widget.props?.passMode !== 'queue' && widget.props?.showHeaderBanner === true ? 'mb-[2px]' : 'mb-[10px]',
                  getBrandLogoAlign(widget) === 'center' ? 'justify-center' :
                  getBrandLogoAlign(widget) === 'right' ? 'justify-end' :
                  'justify-start'
                ]"
              >
                <img 
                  :src="sizedUrl(getBrandLogo(widget), logoImageWidth(getBrandLogoHeight(widget)))" 
                  alt="Brand Logo" 
                  class="w-auto max-w-full object-contain block transition-all" 
                  :class="{ 'brightness-0': getLogoColorMode(widget) === 'black' }"
                  :style="{ 
                    height: `${getBrandLogoHeight(widget)}px`, 
                    filter: getLogoColorMode(widget) === 'black' ? 'brightness(0)' : 'none' 
                  }"
                />
              </div>

              <!-- 1b. Optional Landscape Editorial Banner Cover (Standard E-Pass Only — Sleek 2:1 Cinema Ratio for Single-Screen Fit) -->
              <div
                v-if="widget.type !== 'LiveQueuePass' && widget.props?.passMode !== 'queue' && widget.props?.showHeaderBanner === true"
                class="w-full aspect-[2/1] bg-[#111111] overflow-hidden relative shrink-0"
              >
                <img
                  v-if="getPassBannerUrl(widget)"
                  :src="sizedUrl(getPassBannerUrl(widget), 800)"
                  alt="Event Cover Banner"
                  class="w-full h-full object-cover block"
                />
                <div
                  v-else
                  class="w-full h-full flex items-end justify-between p-[14px] text-white/35"
                >
                  <span class="font-707 text-[10px] uppercase">Landscape Cover Banner</span>
                </div>
              </div>

              <!-- 2. Editorial Headline (Standard Pass keeps crisp Display Headline right below optional Banner; Live Queue Pass uses quiet Apple-style eyebrow below) -->
              <div
                v-if="widget.type !== 'LiveQueuePass' && widget.props?.passMode !== 'queue'"
                class="flex flex-col gap-[4px]"
              >
                <h2
                  class="font-normal uppercase text-black whitespace-pre-line break-words"
                  :class="widget.props?.showHeaderBanner === true ? 'text-[21px] leading-[1.12]' : 'text-[24px] leading-[1.15]'"
                >
                  {{ getPassHeadline(widget) }}
                </h2>
                <p v-if="isLivePass && livePass!.waitlisted" class="text-[12px] leading-[17px] text-neutral-600">
                  Your details are held. We will write to you the moment a place opens — this code does not admit you until then.
                </p>
              </div>
              <div
                v-else-if="isLivePass && livePass!.waitlisted"
                class="flex flex-col gap-[6px]"
              >
                <h2 class="font-normal text-[24px] leading-[1.15] uppercase text-black whitespace-pre-line break-words">
                  {{ getPassHeadline(widget) }}
                </h2>
                <p class="text-[12px] leading-[17px] text-neutral-600">
                  Your details are held. We will write to you the moment a place opens — this code does not admit you until then.
                </p>
              </div>

              <!-- 3a. Revamped Borderless, Phase-Aware Apple-Style Live Queue Pass -->
              <div 
                v-if="(widget.type === 'LiveQueuePass' || widget.props?.passMode === 'queue') && !(isLivePass && livePass!.waitlisted)" 
                class="w-full grow shrink-0 flex flex-col gap-[28px] pt-[4px] text-left"
              >
                <!-- 1. Human-First 707 Headline + Clean Subtext -->
                <div class="flex flex-col items-start gap-[6px] pr-[24px]">
                  <h2
                    role="button"
                    tabindex="0"
                    @click.stop="openQueueStatusInfoSheet(widget)"
                    @keydown.enter.prevent.stop="openQueueStatusInfoSheet(widget)"
                    @keydown.space.prevent.stop="openQueueStatusInfoSheet(widget)"
                    class="font-normal text-[24px] leading-[1.18] uppercase text-black whitespace-pre-line break-words cursor-pointer group select-none transition-opacity hover:opacity-75 text-left"
                  >
                    <span>{{ getQueuePhaseCopy(widget).headline }}</span><Info
                      class="inline-block size-[16px] stroke-[1.75] ml-[7px] -mt-[3px] align-middle transition-colors"
                      :class="(getQueueStatus(widget).kind === 'calling' || getQueueStatus(widget).kind === 'ready_pickup')
                        ? 'text-[#0D72CB]'
                        : (getQueueStatus(widget).kind === 'red' || getQueueStatus(widget).kind === 'black'
                            ? 'text-[#9b0707]/80'
                            : 'text-black/40 group-hover:text-black')"
                    />
                  </h2>

                  <span
                    class="font-707 font-normal text-[14px] leading-[19px] whitespace-pre-line"
                    :class="(getQueueStatus(widget).kind === 'calling' || getQueueStatus(widget).kind === 'ready_pickup')
                      ? 'text-[#0D72CB] font-medium'
                      : (getQueueStatus(widget).kind === 'red' || getQueueStatus(widget).kind === 'black'
                          ? 'text-[#9b0707]'
                          : 'text-[#595959]')"
                  >
                    {{ getQueuePhaseCopy(widget).subtext }}
                  </span>
                </div>

                <!-- 2. Borderless Hero Zone (Rests Over Full-Page Soft Ambient Motion) -->
                <div
                  class="w-full"
                  :class="(getQueueStatus(widget).kind === 'calling' && !(campaignMenuCatalogWidget && campaignWishlistEnabled && activeQueueWishlist.length > 0) && !showQueueEngravingModule) ? 'flex-1 flex flex-col justify-center pb-[16px]' : ''"
                >
                  <!-- PHASE D (ENGRAVING LINE SELF-COMPLETE): ENGRAVING COMPLETE (Seamless Orb Handoff + Living Bare Animated Check-Circle) -->
                  <div
                    v-if="getQueueStatus(widget).kind === 'completed'"
                    class="w-full flex flex-col items-center text-center pt-[12px] pb-[4px] gap-[16px]"
                  >
                    <div class="relative size-[124px] flex items-center justify-center overflow-visible">
                      <!-- Inline 2s Stippled Particle Orbit -> Luminous 707 Blue Dissolve Right Into Hero Check-Circle -->
                      <VerificationOrbOverlay
                        v-if="engravingCompleteOrbState !== 'idle'"
                        :status="engravingCompleteOrbState"
                        :inline="true"
                        :transparent-bg="true"
                        :hide-verified-check="true"
                      />
                      <!-- Soft containerless ambient blue aura -->
                      <span
                        v-if="engravingCompleteCheckVisible"
                        class="engraving-complete-aura pointer-events-none absolute inset-[6px] rounded-full"
                        aria-hidden="true"
                      />
                      <svg
                        v-if="engravingCompleteCheckVisible"
                        :key="`complete-icon-${engravingCompleteAnimKey}`"
                        class="engraving-complete-svg relative z-10 size-[76px] text-[#0D72CB] overflow-visible"
                        viewBox="0 0 76 76"
                        fill="none"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="engravingCompleteGlintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
                            <stop offset="55%" stop-color="#60b5ff" stop-opacity="0.7" />
                            <stop offset="100%" stop-color="#0D72CB" stop-opacity="0" />
                          </linearGradient>
                        </defs>
                        <!-- Dual Staggered Gossamer Outer Pulse Rings -->
                        <circle class="engraving-complete-halo" cx="38" cy="38" r="34" stroke="currentColor" stroke-width="1.15" />
                        <circle class="engraving-complete-halo is-delayed" cx="38" cy="38" r="34" stroke="currentColor" stroke-width="1.15" />
                        <!-- Primary Crisp 0 -> 100% Ring Stroke -->
                        <circle
                          class="engraving-complete-ring"
                          cx="38"
                          cy="38"
                          r="34"
                          stroke="currentColor"
                          stroke-width="1.85"
                          stroke-linecap="round"
                          pathLength="100"
                          transform="rotate(-90 38 38)"
                        />
                        <!-- Continuous Luminous Orbital Glint Travelling Around Ring -->
                        <circle
                          class="engraving-complete-glint"
                          cx="38"
                          cy="38"
                          r="34"
                          stroke="url(#engravingCompleteGlintGrad)"
                          stroke-width="2.4"
                          stroke-linecap="round"
                          pathLength="100"
                          transform="rotate(-90 38 38)"
                        />
                        <!-- Crisp 0 -> 100% Checkmark Path -->
                        <path
                          class="engraving-complete-tick"
                          d="M24.5 39.2L33.8 48.5L52.2 29.2"
                          stroke="currentColor"
                          stroke-width="2.15"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          pathLength="100"
                        />
                      </svg>
                    </div>
                    <div class="flex flex-col items-center gap-[12px]">
                      <span
                        v-if="getQueueStatus(widget).myNumber > 0"
                        class="font-707 font-medium text-[32px] leading-none text-black tabular-nums"
                      >
                        #{{ String(getQueueStatus(widget).myNumber).padStart(3, '0') }}
                      </span>
                      <span class="font-707 font-medium text-[13.5px] leading-[18px] uppercase text-black break-words max-w-[280px]">
                        {{ getGuestName(widget) }}
                      </span>
                      <button
                        type="button"
                        @click.stop="copyAccessId(getAccessId(widget))"
                        class="inline-flex items-center gap-[5px] bg-transparent border-0 p-0 font-707 font-medium text-[11.5px] leading-[15px] text-[#737373] hover:text-black transition-colors tabular-nums cursor-pointer select-none"
                        title="Copy Access ID"
                      >
                        <span>{{ getAccessId(widget) }}</span>
                        <Check v-if="copiedAccessId" class="size-[11px] text-[#0D72CB] shrink-0" />
                        <Copy v-else class="size-[11px] opacity-55 shrink-0" />
                      </button>
                    </div>
                  </div>

                  <!-- PHASE B / DROP-OFF QR / PICKUP QR: Centered Scannable QR Focal Point -->
                  <div
                    v-else-if="getQueueStatus(widget).kind === 'calling' || getQueueStatus(widget).kind === 'dropoff' || getQueueStatus(widget).kind === 'ready_pickup'"
                    class="w-full flex flex-col items-center text-center pt-[4px] gap-[24px]"
                  >
                    <div class="size-[208px] shrink-0 flex items-center justify-center bg-transparent">
                      <template v-if="isLivePass">
                        <img v-if="livePass!.status === 'ready' && livePassQr" :src="livePassQr" :alt="`QR code for ${livePass!.code}`" class="size-full object-contain [image-rendering:pixelated]" />
                        <div v-else class="flex flex-col items-center justify-center gap-2">
                          <span class="size-5 rounded-full border-2 border-black/15 border-t-black animate-spin" />
                          <span class="text-[10px] text-neutral-500 uppercase">Issuing…</span>
                        </div>
                      </template>
                      <svg v-else class="size-full text-black" viewBox="0 0 100 100" fill="currentColor">
                        <rect x="6" y="6" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                        <rect x="15" y="15" width="10" height="10" />
                        <rect x="66" y="6" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                        <rect x="75" y="15" width="10" height="10" />
                        <rect x="6" y="66" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                        <rect x="15" y="75" width="10" height="10" />
                        <rect x="42" y="8" width="6" height="6" />
                        <rect x="52" y="8" width="6" height="6" />
                        <rect x="42" y="20" width="6" height="12" />
                        <rect x="52" y="26" width="6" height="6" />
                        <rect x="8" y="42" width="6" height="6" />
                        <rect x="20" y="42" width="12" height="6" />
                        <rect x="38" y="40" width="8" height="8" />
                        <rect x="52" y="42" width="6" height="6" />
                        <rect x="66" y="42" width="12" height="6" />
                        <rect x="84" y="42" width="8" height="8" />
                        <rect x="8" y="54" width="18" height="6" />
                        <rect x="32" y="52" width="6" height="12" />
                        <rect x="44" y="54" width="14" height="6" />
                        <rect x="64" y="54" width="8" height="14" />
                        <rect x="78" y="54" width="14" height="6" />
                        <rect x="42" y="66" width="6" height="8" />
                        <rect x="52" y="68" width="6" height="6" />
                        <rect x="78" y="66" width="6" height="14" />
                        <rect x="42" y="80" width="16" height="6" />
                        <rect x="64" y="80" width="8" height="12" />
                        <rect x="86" y="84" width="6" height="8" />
                      </svg>
                    </div>

                    <div class="relative z-10 w-full flex flex-col items-center gap-[12px]">
                      <span
                        v-if="getQueueStatus(widget).kind !== 'dropoff' && getQueueStatus(widget).myNumber > 0"
                        class="font-707 font-medium text-[28px] leading-none text-black tabular-nums"
                      >
                        #{{ String(getQueueStatus(widget).myNumber).padStart(3, '0') }}
                      </span>

                      <span class="font-707 font-medium text-[13.5px] leading-[18px] uppercase text-black break-words max-w-[280px]">
                        {{ getGuestName(widget) }}
                      </span>

                      <button
                        type="button"
                        @click.stop="copyAccessId(getAccessId(widget))"
                        class="inline-flex items-center gap-[5px] bg-transparent border-0 p-0 font-707 font-medium text-[11.5px] leading-[15px] text-[#737373] hover:text-black transition-colors tabular-nums cursor-pointer select-none"
                        title="Copy Access ID"
                      >
                        <span>{{ getAccessId(widget) }}</span>
                        <Check v-if="copiedAccessId" class="size-[11px] text-[#0D72CB] shrink-0" />
                        <Copy v-else class="size-[11px] opacity-55 shrink-0" />
                      </button>
                    </div>
                  </div>

                  <!-- PHASE C: EXPIRED — Big Now Serving Hero + Dark Red Bar + Passed Number Under Bar -->
                  <div
                    v-else-if="getQueueStatus(widget).kind === 'red' || getQueueStatus(widget).kind === 'black'"
                    class="relative z-10 w-full flex flex-col gap-[22px]"
                  >
                    <div class="flex flex-col items-start gap-[6px] w-full">
                      <span class="font-707 font-normal text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">
                        NOW SERVING
                      </span>
                      <span class="font-707 font-medium text-[64px] leading-[0.92] tracking-[-0.03em] text-black tabular-nums">
                        #{{ String(getQueueStatus(widget).serving).padStart(3, '0') }}
                      </span>
                    </div>

                    <!-- Dark Red Expired Bar Line -->
                    <div class="relative h-[3px] w-full bg-[#9b0707] rounded-none overflow-hidden" />

                    <!-- Passed Queue Number & Expired Status Underneath Dark Red Bar -->
                    <div class="grid grid-cols-2 gap-[16px] w-full">
                      <div class="flex flex-col gap-[5px] items-start min-w-0">
                        <span class="font-707 font-normal text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">
                          YOUR PASSED NUMBER
                        </span>
                        <span class="font-707 font-medium text-[20px] leading-[24px] text-[#737373] line-through tabular-nums">
                          #{{ String(getQueueStatus(widget).myNumber).padStart(3, '0') }}
                        </span>
                      </div>

                      <div class="flex flex-col gap-[5px] items-end text-right min-w-0">
                        <span class="font-707 font-normal text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">
                          STATUS
                        </span>
                        <span class="font-707 font-medium text-[20px] leading-[24px] text-[#9b0707]">
                          Expired
                        </span>
                      </div>
                    </div>
                  </div>

                  <!-- PHASE A: WAITING / ALMOST — Borderless Swiss Hero Typography -->
                  <div
                    v-else
                    class="relative z-10 w-full flex flex-col gap-[22px]"
                  >
                    <span class="font-707 font-medium text-[64px] leading-[0.92] tracking-[-0.03em] text-black tabular-nums">
                      #{{ String(getQueueStatus(widget).myNumber).padStart(3, '0') }}
                    </span>

                    <!-- Razor-Thin Hairline Progress Bar with Subtle Liquid Shimmer -->
                    <div class="relative h-[3px] w-full bg-black/10 rounded-none overflow-hidden">
                      <div
                        class="relative h-full rounded-none transition-all duration-500 ease-out overflow-hidden"
                        :style="{
                          backgroundColor: getQueueStatus(widget).kind === 'green' ? '#0D72CB' : getQueueStatus(widget).accentColor,
                          width: `${getQueueStatus(widget).progressPercent}%`
                        }"
                      >
                        <span
                          class="queue-bar-shimmer absolute inset-y-0 w-[45%] pointer-events-none"
                        />
                      </div>
                    </div>

                    <!-- Bare Tabular Metrics Pair (No Card Box) -->
                    <div class="grid grid-cols-2 gap-[16px] w-full">
                      <div class="flex flex-col gap-[5px] items-start min-w-0">
                        <span class="font-707 font-normal text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">
                          {{ getQueueStatus(widget).isEngravingNow || getQueueStatus(widget).isServiceQueue ? 'NOW ENGRAVING' : 'NOW CALLING' }}
                        </span>
                        <span class="font-707 font-medium text-[20px] leading-[24px] text-black tabular-nums">
                          #{{ String(getQueueStatus(widget).serving).padStart(3, '0') }}
                        </span>
                      </div>

                      <div class="flex flex-col gap-[5px] items-end text-right min-w-0">
                        <span class="font-707 font-normal text-[10px] leading-[12px] uppercase tracking-[0.06em] text-[#737373]">
                          {{ getQueueStatus(widget).isEngravingNow ? 'STATUS' : 'AHEAD OF YOU' }}
                        </span>
                        <span
                          class="font-707 font-medium text-[20px] leading-[24px] tabular-nums"
                          :class="getQueueStatus(widget).isEngravingNow ? 'text-[#8f7c50]' : 'text-black'"
                        >
                          {{ getQueueStatus(widget).aheadDisplay }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 3. MENU & WISHLIST MODULE (Placed Inline Under Queue Status Detail Numbers) -->
                <div
                  v-if="campaignMenuCatalogWidget && (getQueueStatus(widget).kind === 'green' || getQueueStatus(widget).kind === 'yellow' || (getQueueStatus(widget).kind === 'calling' && campaignWishlistEnabled && activeQueueWishlist.length > 0))"
                  class="w-full pt-[24px] border-t border-black/10 flex flex-col gap-[14px]"
                  @click.stop
                >
                  <template v-if="campaignWishlistEnabled">
                    <div class="flex items-baseline justify-between gap-[12px]">
                      <span class="font-707 font-medium text-[10.5px] leading-[14px] uppercase tracking-[0.08em] text-[#737373]">
                        {{ getQueueStatus(widget).kind === 'calling' ? 'READY TO ORDER' : 'MY WISHLIST' }}<template v-if="activeQueueWishlistTotal > 0"> ({{ activeQueueWishlistTotal }})</template>
                      </span>
                    </div>

                    <!-- Populated Wishlist Rows (Borderless, Live Sold-Out Sync — Tap Opens Wishlist Modal) -->
                    <div
                      v-if="activeQueueWishlist.length > 0"
                      class="w-full flex flex-col divide-y divide-black/[0.07]"
                    >
                      <button
                        v-for="wEntry in activeQueueWishlist"
                        :key="wEntry.key"
                        type="button"
                        @click.stop="openQueueWishlistModal()"
                        class="w-full py-[10px] first:pt-[2px] last:pb-[2px] flex items-center gap-[12px] text-left bg-transparent border-0 rounded-none cursor-pointer group"
                      >
                        <img
                          v-if="wEntry.imageUrl"
                          :src="wEntry.imageUrl"
                          :alt="wEntry.itemName"
                          class="size-[46px] aspect-square object-contain shrink-0 transition-opacity"
                          :class="isQueueWishlistEntrySoldOut(wEntry) ? 'grayscale opacity-45' : ''"
                        />
                        <div class="flex-1 min-w-0 flex flex-col items-start text-left">
                          <span
                            class="font-707 font-medium text-[13px] leading-[17px] uppercase tracking-tight line-clamp-1"
                            :class="isQueueWishlistEntrySoldOut(wEntry) ? 'text-[#737373] line-through' : 'text-black'"
                          >
                            {{ wEntry.itemName }}
                          </span>
                          <span class="font-707 font-normal text-[11px] leading-[15px] uppercase text-[#737373] mt-[2px]">
                            {{ wEntry.variantLabel }}
                          </span>
                          <span
                            v-if="isQueueWishlistEntrySoldOut(wEntry)"
                            class="inline-flex items-center gap-[4px] font-707 font-medium text-[10.5px] leading-[14px] text-[#9b0707] mt-[3px]"
                          >
                            <span class="size-[4.5px] rounded-full bg-[#9b0707]" />
                            <span>Sold Out — Tap to swap</span>
                          </span>
                        </div>

                        <div class="shrink-0 flex flex-col items-end text-right">
                          <span
                            class="font-707 font-medium text-[13px] leading-[17px] tabular-nums"
                            :class="isQueueWishlistEntrySoldOut(wEntry) ? 'text-[#737373]' : 'text-[#0D72CB]'"
                          >
                            {{ wEntry.qty }}×
                          </span>
                          <span
                            v-if="wEntry.price"
                            class="font-707 font-normal text-[11.5px] leading-[15px] text-[#404040] tabular-nums mt-[2px]"
                          >
                            {{ formatQueueWishlistLinePrice(wEntry.price, wEntry.qty) }}
                          </span>
                        </div>
                      </button>
                    </div>

                    <!-- Quiet Empty Wishlist Prompt -->
                    <div
                      v-else
                      class="w-full py-[2px] flex flex-col items-start gap-[8px]"
                    >
                      <p class="font-707 font-normal text-[12.5px] leading-[18px] text-[#595959]">
                        Browse today’s menu and save your wishlist while you wait — the cashier will see your picks the moment you scan your QR.
                      </p>
                    </div>
                  </template>

                  <!-- Inline 707 Menu / Cashier Order Action Button -->
                  <button
                    v-if="getQueueStatus(widget).kind === 'calling' && campaignWishlistEnabled && activeQueueWishlistTotal > 0"
                    type="button"
                    @click.stop="openQueueWishlistModal()"
                    class="w-full h-[44px] px-[16px] rounded-none bg-transparent hover:bg-black/5 text-black border-[0.5px] border-solid border-black flex items-center justify-between gap-[10px] font-707 font-medium text-[12px] leading-none uppercase tracking-[0.04em] cursor-pointer transition-colors"
                  >
                    <span class="truncate">SHOW ORDER TO CASHIER ({{ activeQueueWishlistTotal }})</span>
                    <ChevronRight class="size-[14px] stroke-[1.85] shrink-0 opacity-75" />
                  </button>
                  <button
                    v-else-if="getQueueStatus(widget).kind === 'green' || getQueueStatus(widget).kind === 'yellow'"
                    type="button"
                    @click.stop="openQueuePassMenuOverlay()"
                    class="w-full h-[44px] px-[16px] rounded-none bg-transparent hover:bg-black/5 text-black border-[0.5px] border-solid border-black flex items-center justify-between gap-[10px] font-707 font-medium text-[12px] leading-none uppercase tracking-[0.04em] cursor-pointer transition-colors"
                  >
                    <span class="truncate">BROWSE TODAY'S MENU</span>
                    <ChevronRight class="size-[14px] stroke-[1.85] shrink-0 opacity-75" />
                  </button>
                </div>

                <!-- 3b. ENGRAVING ORDER SUMMARY MODULE (Clean Borderless Hairline Rows; hidden on self_line In Line & Now Engraving so customer opens the protected Order Modal for the engraver) -->
                <div
                  v-if="showQueueEngravingModule && !(getQueueStatus(widget).isSelfLine && (getQueueStatus(widget).kind === 'green' || getQueueStatus(widget).kind === 'yellow'))"
                  class="w-full pt-[28px] border-t border-black/10 flex flex-col gap-[10px]"
                  @click.stop
                >
                  <div class="flex items-baseline justify-between gap-[12px]">
                    <span class="font-707 font-medium text-[10.5px] leading-[14px] uppercase text-[#737373]">
                      {{
                        getQueueStatus(widget).kind === 'ready_pickup'
                          ? 'READY FOR PICKUP'
                          : (getQueueStatus(widget).isEngravingNow
                              ? 'NOW ENGRAVING'
                              : (getQueueStatus(widget).kind === 'calling' ? 'READY TO ENGRAVE' : 'YOUR ENGRAVING ORDER'))
                      }}<template v-if="displayQueueEngravingItems.length > 0"> ({{ displayQueueEngravingItems.length }})</template>
                    </span>
                  </div>

                  <div class="w-full flex flex-col divide-y-[0.5px] divide-black/10 overflow-visible">
                    <div
                      v-for="(eItem, eIdx) in displayQueueEngravingItems"
                      :key="`${eItem.id}-${eIdx}`"
                      class="w-full py-[14px] flex items-baseline justify-between gap-[12px] overflow-visible"
                    >
                      <div class="flex items-baseline gap-[10px] min-w-0 flex-1 overflow-visible">
                        <span class="font-707 text-[11px] font-medium tabular-nums text-black/40 shrink-0">
                          {{ eIdx + 1 }}.
                        </span>
                        <div class="flex flex-col items-start min-w-0 flex-1 overflow-visible">
                          <span
                            class="text-black leading-[1.45] whitespace-normal break-words max-w-full inline-block py-[4px] px-[8px] -mx-[8px] -my-[4px]"
                            :style="getQueueEngravingItemStyle(eItem)"
                          >
                            {{ eItem.text }}
                          </span>
                          <span v-if="eItem.note" class="font-707 text-[10.5px] leading-[14px] text-[#737373] mt-[4px] break-words">
                            {{ eItem.note }}
                          </span>
                        </div>
                      </div>
                      <span class="font-707 text-[10px] uppercase text-[#737373] shrink-0">
                        {{ eItem.fontName }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 3b. Standard E-Pass Swiss Editorial Manifest (Fits One Screen: Banner -> Headline -> Full-Width Guest Name -> 2-Col Details -> Simplified Valid For -> Access ID + Corner QR) -->
              <div 
                v-if="(widget.type !== 'LiveQueuePass' && widget.props?.passMode !== 'queue') || (isLivePass && livePass!.waitlisted)"
                class="w-full flex flex-col gap-[22px] transition-all"
              >
                <!-- Crisp Editorial Hairline Divider -->
                <div class="w-full border-t border-black/15" />

                <!-- 4. Pass Information Manifest (Guest Name Full-Width + Strict 2-Column Details Grid) -->
                <div class="flex flex-col gap-[18px] w-full">
                  <!-- Guest Name (Full Width) + Guest Type Badge -->
                  <div class="flex items-start justify-between gap-3 w-full">
                    <div class="flex flex-col gap-[2px] min-w-0 flex-1">
                      <span class="text-[9.5px] font-normal text-black/45 uppercase leading-[1.3]">
                        GUEST NAME
                      </span>
                      <span class="text-[12px] font-medium leading-[1.32] text-black uppercase break-words">
                        {{ getGuestName(widget) }}
                      </span>
                    </div>
                    <span
                      class="inline-flex items-center shrink-0 h-[21px] px-[8px] rounded-[4px] bg-black/[0.07] text-[9.5px] font-medium uppercase text-black mt-[10px]"
                    >
                      {{ getGuestType(widget) }}
                    </span>
                  </div>

                  <!-- Strict 2-Column Details Grid (Venue + Email/WhatsApp + Top Verified Columns — Excluding Duplicate Access ID) -->
                  <div class="grid grid-cols-2 gap-x-[18px] gap-y-[16px] w-full">
                    <div
                      v-for="item in getPassManifestSplit(widget).primary.filter(i => i.key !== 'access_id')"
                      :key="item.key"
                      class="flex flex-col gap-[2px] min-w-0 col-span-1"
                    >
                      <span class="text-[9.5px] font-normal text-black/45 uppercase leading-[1.3] truncate">
                        {{ item.label }}
                      </span>
                      <span
                        class="text-[12px] font-medium leading-[1.32] text-black tabular-nums"
                        :class="item.lowercase ? 'lowercase break-all' : 'uppercase break-words'"
                      >
                        {{ item.value }}
                      </span>
                    </div>
                  </div>

                  <!-- Optional Extra Database Details (Collapsed by default so mobile pass fits one screen) -->
                  <template v-if="getPassManifestSplit(widget).extra.length > 0">
                    <div
                      v-if="showPassExtraDetails"
                      class="grid grid-cols-2 gap-x-[18px] gap-y-[16px] w-full pt-[14px] border-t-[0.5px] border-black/10"
                    >
                      <div
                        v-for="item in getPassManifestSplit(widget).extra"
                        :key="item.key"
                        class="flex flex-col gap-[2px] min-w-0 col-span-1"
                      >
                        <span class="text-[9.5px] font-normal text-black/45 uppercase leading-[1.3] truncate">
                          {{ item.label }}
                        </span>
                        <span
                          class="text-[12px] font-medium leading-[1.32] text-black tabular-nums"
                          :class="item.lowercase ? 'lowercase break-all' : 'uppercase break-words'"
                        >
                          {{ item.value }}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      @click.stop="showPassExtraDetails = !showPassExtraDetails"
                      class="self-start inline-flex items-center gap-[5px] py-[1px] bg-transparent border-0 text-[10px] font-medium uppercase text-black/45 hover:text-black transition-colors cursor-pointer"
                    >
                      <span>{{ showPassExtraDetails ? 'Hide extra details' : `View ${getPassManifestSplit(widget).extra.length} more details` }}</span>
                      <ChevronDown class="size-[12px] transition-transform duration-200" :class="{ 'rotate-180': showPassExtraDetails }" />
                    </button>
                  </template>
                </div>

                <!-- 5. Simplified ACCESS VALID FOR Section (Booked Arrivals button for TimeSlotPicker; crisp 2-line validity otherwise) -->
                <div
                  v-if="hasBookedTimeSlots(widget) || getValidForSessions(widget).length > 0"
                  class="flex flex-col gap-[8px] w-full pt-[20px] border-t-[0.5px] border-black/10"
                >
                  <span class="text-[9.5px] font-normal text-black/45 uppercase leading-[1.3]">
                    {{ activeGuestLocale === 'id' ? 'JADWAL KUNJUNGAN' : 'ACCESS VALID FOR' }}
                  </span>

                  <!-- Time-Slot Campaign: Clean Booked Arrivals Button -> 707 Bottom Sheet Modal (Zero Pass Clutter!) -->
                  <template v-if="hasBookedTimeSlots(widget)">
                    <button
                      type="button"
                      @click.stop="openPassBookedArrivalsModal(widget)"
                      class="w-full h-[40px] px-[12px] rounded-none border-[0.5px] border-solid border-black/35 hover:border-black bg-transparent text-black font-707 font-medium text-[11.5px] uppercase tracking-[0.05em] flex items-center justify-between gap-[8px] cursor-pointer transition-colors"
                    >
                      <span class="truncate">
                        {{ activeGuestLocale === 'id'
                          ? `JADWAL KUNJUNGAN (${getBookedTimeSlotCount(widget)})`
                          : `BOOKED ARRIVALS (${getBookedTimeSlotCount(widget)})` }}
                      </span>
                      <ChevronRight class="size-[14px] stroke-[2] shrink-0 text-black/65" />
                    </button>
                  </template>

                  <div v-else class="flex flex-col divide-y-[0.5px] divide-black/10 w-full">
                    <div 
                      v-for="(sessionItem, sIdx) in getValidForSessions(widget)" 
                      :key="sessionItem.id || sIdx"
                      class="w-full select-none py-[4px] first:pt-0 last:pb-0 flex flex-col gap-[2px]"
                    >
                      <span class="font-medium text-[12px] leading-[1.32] uppercase text-black break-words">
                        {{ sessionItem.label }}
                      </span>
                      <span
                        v-if="sessionItem.sublabel"
                        class="font-normal text-[10.5px] leading-[1.35] uppercase text-black/55 tabular-nums"
                      >
                        {{ sessionItem.sublabel }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- 5b. Swiss Editorial Footer Anchor: Access ID Left · Optional Compact Corner QR Right (Tap QR for Full Brightness Gate Sheet) -->
                <div class="w-full pt-[20px] border-t-[0.5px] border-black/10 flex items-end justify-between gap-[14px]">
                  <div class="flex flex-col items-start gap-[6px] min-w-0 flex-1">
                    <div class="flex flex-col items-start gap-[1px] min-w-0 w-full">
                      <span class="text-[9.5px] font-normal uppercase text-black/45 leading-[1.3]">
                        {{ copiedAccessId ? 'COPIED' : 'ACCESS ID' }}
                      </span>
                      <button
                        type="button"
                        @click.stop="copyAccessId(getAccessId(widget))"
                        class="inline-flex items-center gap-[8px] -ml-[4px] px-[4px] py-[1px] rounded-[5px] hover:bg-black/[0.05] transition-colors cursor-pointer group/copy max-w-full"
                        title="Copy Access ID"
                      >
                        <span class="text-[24px] leading-[1.1] font-medium uppercase text-black tabular-nums truncate">
                          {{ getAccessId(widget) }}
                        </span>
                        <Check v-if="copiedAccessId" class="w-4 h-4 text-emerald-600 shrink-0" />
                        <Copy v-else class="w-4 h-4 text-black/35 group-hover/copy:text-black/75 transition-colors shrink-0" />
                      </button>
                    </div>

                    <button
                      v-if="isLivePass && livePass!.passUrl"
                      type="button"
                      @click.stop="copyLivePassLink(livePass!.passUrl!)"
                      class="inline-flex items-center gap-[5px] bg-transparent border-0 p-0 font-707 font-normal text-[10.5px] leading-[14px] text-[#595959] hover:text-black transition-colors cursor-pointer select-none"
                    >
                      <Check v-if="copiedPassLink" class="size-[11.5px] text-[#0D72CB] stroke-[2.2]" />
                      <Link2 v-else class="size-[11.5px] stroke-[1.8]" />
                      <span class="underline underline-offset-[3px]">{{ copiedPassLink ? 'Link copied' : 'Copy pass link' }}</span>
                    </button>
                  </div>

                  <!-- Compact Swiss Bottom-Right QR (Tappable to open full-brightness QR sheet; hidden when Show QR Code toggle is OFF) -->
                  <button
                    v-if="widget.props?.showQrCode !== false && !(isLivePass && livePass!.waitlisted)"
                    type="button"
                    @click.stop="openQueuePassDetailsSheet(widget)"
                    class="size-[78px] shrink-0 p-0 border-0 bg-transparent flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
                    title="Tap to enlarge QR for gate scanner"
                  >
                    <template v-if="isLivePass">
                      <img v-if="livePass!.status === 'ready' && livePassQr" :src="livePassQr" :alt="`QR code for ${livePass!.code}`" class="size-full object-contain [image-rendering:pixelated]" />
                      <span v-else-if="livePass!.status === 'error'" class="text-[9.5px] leading-[12px] text-neutral-600 text-center">{{ livePass!.error }}</span>
                      <span v-else class="size-5 rounded-full border-2 border-black/15 border-t-black animate-spin" />
                    </template>
                    <svg v-else class="size-full text-black" viewBox="0 0 100 100" fill="currentColor">
                      <rect x="6" y="6" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                      <rect x="15" y="15" width="10" height="10" />
                      <rect x="66" y="6" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                      <rect x="75" y="15" width="10" height="10" />
                      <rect x="6" y="66" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                      <rect x="15" y="75" width="10" height="10" />
                      <rect x="42" y="8" width="6" height="6" />
                      <rect x="52" y="8" width="6" height="6" />
                      <rect x="42" y="20" width="6" height="12" />
                      <rect x="52" y="26" width="6" height="6" />
                      <rect x="8" y="42" width="6" height="6" />
                      <rect x="20" y="42" width="12" height="6" />
                      <rect x="38" y="40" width="8" height="8" />
                      <rect x="52" y="42" width="6" height="6" />
                      <rect x="66" y="42" width="12" height="6" />
                      <rect x="84" y="42" width="8" height="8" />
                      <rect x="8" y="54" width="18" height="6" />
                      <rect x="32" y="52" width="6" height="12" />
                      <rect x="44" y="54" width="14" height="6" />
                      <rect x="64" y="54" width="8" height="14" />
                      <rect x="78" y="54" width="14" height="6" />
                      <rect x="42" y="66" width="6" height="8" />
                      <rect x="52" y="68" width="6" height="6" />
                      <rect x="78" y="66" width="6" height="14" />
                      <rect x="42" y="80" width="16" height="6" />
                      <rect x="64" y="80" width="8" height="12" />
                      <rect x="86" y="84" width="6" height="8" />
                    </svg>
                  </button>
                </div>

                <!-- 6. Built-In In-Flow Save Pass Action (Shown only when sticky CTA is disabled) -->
                <button
                  v-if="!stickyButtonForThisPage && !(isLivePass && livePass!.waitlisted)"
                  type="button"
                  :disabled="isDownloadingPass"
                  @click.stop="triggerPassSaveAction(widget)"
                  :class="isDownloadingPass ? 'bg-black text-white/90 cursor-wait opacity-90' : getEPassPrimaryButtonClass(widget)"
                  :style="getButtonCustomStyle(widget, 'primary')"
                  class="w-full h-[52px] px-[16px] rounded-none text-[13px] font-medium uppercase flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Loader2 v-if="passDownloadStatus === 'preparing'" class="w-4 h-4 shrink-0 animate-spin" />
                  <Check v-else-if="passDownloadStatus === 'ready'" class="w-4 h-4 shrink-0 stroke-[2.25]" />
                  <component
                    v-else-if="widget.props?.showIcon !== false"
                    :is="getButtonIcon(widget)"
                    class="w-4 h-4 shrink-0"
                  />
                  <span class="truncate">
                    {{
                      passDownloadStatus === 'preparing'
                        ? 'Preparing…'
                        : passDownloadStatus === 'ready'
                          ? 'Ready'
                          : getCompactPassDownloadLabel(widget, false)
                    }}
                  </span>
                </button>

                <!-- 7. Quiet, Refined Support Footer (Auto-hidden when no email was used, e.g. WhatsApp Invite Check) -->
                <div v-if="shouldShowEmailNotice(widget)" class="flex items-start gap-[8px] w-full pt-[14px] border-t border-black/[0.08]">
                  <Info class="size-[13px] text-black/40 shrink-0 mt-[1px]" />
                  <div class="flex flex-col gap-[2px] min-w-0">
                    <span class="font-medium text-[10px] leading-[1.35] text-black/75 uppercase">
                      {{ widget.props?.footerNoticeTitle || "DIDN'T RECEIVE THE EMAIL?" }}
                    </span>
                    <p class="font-normal text-[10px] leading-[1.4] text-black/55">
                      <template v-for="(token, tkIdx) in parseNoticeTokens(widget)" :key="tkIdx">
                        <span v-if="token.type === 'text'">{{ token.text }}</span>
                        <a 
                          v-else-if="token.type === 'link'"
                          :href="token.url || '#'"
                          @click.stop.prevent="handleNoticeLinkClick(token, widget)"
                          class="underline underline-offset-2 cursor-pointer font-medium text-black/80 hover:text-black transition-colors inline"
                        >
                          {{ token.text }}
                        </a>
                      </template>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Physical Bottom Clearance Spacer for Sticky Bottom Button: 64px gap + 60px flush button = 124px -->
          <div 
            v-if="stickyButtonForThisPage && !isLastWidgetHero && !isMenuCatalogFocusedPage && !isRulesBriefingFocusedPage && !isTimeSlotFocusedPage" 
            class="h-[124px] w-full shrink-0 pointer-events-none" 
            aria-hidden="true" 
          />
          <!-- Exclusive 32px bottom padding spacer when the latest order of widgets is a text widget and no sticky button -->
          <div 
            v-else-if="isLastWidgetText" 
            class="h-[32px] w-full shrink-0 pointer-events-none" 
            aria-hidden="true" 
          />
          <!-- Exclusive 48px bottom padding spacer when the latest order of widgets is a standard (not sticky) button widget (disabled when isHeroWithButtonOnly so page fits 100% in 1 screen) -->
          <div 
            v-else-if="isLastWidgetButton && !isHeroWithButtonOnly" 
            class="h-[48px] w-full shrink-0 pointer-events-none" 
            aria-hidden="true" 
          />
        </div>
      </div>

      <!-- Floating iOS-style Auto-hide Scrollbar Indicator (Zero layout space, shows only on scrolling) -->
      <div 
        v-if="isContentScrollable"
        class="absolute right-[3px] w-[3px] rounded-full bg-black/40 z-40 transition-opacity duration-300 pointer-events-none"
        :class="isScrolling ? 'opacity-100' : 'opacity-0'"
        :style="{
          top: `${48 + scrollIndicatorTop}px`,
          height: `${scrollIndicatorHeight}px`
        }"
      />

      <!-- Fullscreen Monochrome Stippled Particle Orb Verification State -->
      <VerificationOrbOverlay
        v-if="isVerificationFocusedPage"
        :status="verificationUiState"
      />

      <!-- Fullscreen Monochrome Stippled Particle Orb Ticket Download State -->
      <VerificationOrbOverlay
        v-if="downloadOrbState !== 'idle'"
        :status="downloadOrbState"
        checking-label="Preparing your ticket…"
        verified-title="Ticket Ready"
        :verified-subtitle="downloadOrbVerifiedSubtitle"
      />

      <!-- Floating Viewport Sticky Bottom Button (24px bottom clearance from screen edge) -->
      <div 
        v-if="stickyButtonForThisPage"
        ref="stickyButtonBarRef"
        :data-widget-id="stickyButtonForThisPage.id"
        @click.stop="handleStickyWrapperClick(stickyButtonForThisPage)"
        @mouseenter="hoveredWidgetId = stickyButtonForThisPage.id"
        @mouseleave="hoveredWidgetId = null"
        :style="stickyBarOuterStyle"
        class="absolute bottom-0 inset-x-0 z-30 w-full px-0 pt-0 transition-all duration-300 select-none group/sticky cursor-pointer"
        :class="[
          isStickyBarTransparent ? 'bg-transparent' : 'bg-[#f2f2f2]',
          copyFocusTarget
            ? (isStickyCtaCopyFocused ? '!z-40 opacity-100' : 'opacity-20')
            : ''
        ]"
      >
        <!-- Review Copy-Check Spotlight Frame on Sticky Bottom Button -->
        <div
          v-if="isStickyCtaCopyFocused"
          class="copy-focus-spotlight pointer-events-none absolute inset-[2px] rounded-[6px] z-40 overflow-hidden"
          aria-hidden="true"
        >
          <div class="copy-ambience-glow absolute inset-0 rounded-[6px]" />
          <div class="copy-ambience-bar copy-ambience-bar-top" />
          <div class="copy-ambience-bar copy-ambience-bar-bottom" />
          <FocusBlueSheenBorder
            :active="true"
            :loop="true"
            :loop-duration-ms="2200"
            :radius="6"
            :stroke-width="2.4"
            :trigger-key="`${stickyButtonForThisPage.id}-${copyFocusTarget?.propPath || ''}`"
            :delay-ms="30"
          />
        </div>
        <!-- Apple Keynote / Freeform Inset Vector Selection Frame for Sticky Bottom Button -->
        <div
          v-if="!isMiniPreview && !isPreviewModal && !isLivePage && (editorStore.selectedWidgetId === stickyButtonForThisPage.id || hoveredWidgetId === stickyButtonForThisPage.id)"
          class="pointer-events-none absolute inset-[3px] rounded-[5px] z-40 transition-all duration-150"
          :class="editorStore.selectedWidgetId === stickyButtonForThisPage.id
            ? 'border-[1.5px] border-solid border-[#0D72CB]'
            : 'border-[1px] border-solid border-[#0D72CB]/45'"
        >
          <FocusBlueSheenBorder
            v-if="editorStore.selectedWidgetId === stickyButtonForThisPage.id"
            :active="true"
            :radius="5"
            :stroke-width="2"
            :trigger-key="stickyButtonForThisPage.id"
          />
          <template v-if="editorStore.selectedWidgetId === stickyButtonForThisPage.id">
            <span class="absolute -top-[3.5px] -left-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
            <span class="absolute -top-[3.5px] -right-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
            <span class="absolute -bottom-[3.5px] -left-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
            <span class="absolute -bottom-[3.5px] -right-[3.5px] size-[6px] rounded-full bg-white border-[1.5px] border-[#0D72CB] shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
            <span class="absolute top-[5px] left-[5px] px-[6px] py-[2.5px] rounded-[4px] bg-[#0D72CB] text-white font-sans font-medium text-[9.5px] leading-none tracking-[-0.01em] shadow-[0_2px_6px_rgba(13,114,203,0.28)]">
              Button
            </span>
          </template>
        </div>
        <!-- Floating Toolbar on Hover for Sticky Bottom Button in Editor -->
        <div 
          v-if="!isMiniPreview && !isPreviewModal && !isLivePage && (hoveredWidgetId === stickyButtonForThisPage.id || editorStore.selectedWidgetId === stickyButtonForThisPage.id)"
          class="absolute z-40 apple-glass-modal flex gap-[5px] items-center p-[4px] rounded-[10px] shadow-[0px_8px_24px_rgba(0,0,0,0.12)] border border-white/80 transition-all -top-[28px] right-[12px] select-none"
        >
          <button 
            v-if="!isWidgetSetupModalOpen(stickyButtonForThisPage)"
            @click.stop="handleAdjustWidget(stickyButtonForThisPage)"
            class="apple-glass-icon-btn size-[22px] flex items-center justify-center rounded-[6px] text-black cursor-pointer"
            title="Button Setup"
          >
            <SlidersHorizontal class="w-3.5 h-3.5" />
          </button>
          <button 
            v-if="stickyButtonForThisPage.type !== 'AccessVerification'"
            @click.stop="handleRemoveStickyButton(stickyButtonForThisPage)"
            class="apple-glass-icon-btn size-[22px] hover:text-red-600 flex items-center justify-center rounded-[6px] text-black cursor-pointer"
            title="Remove Sticky Button"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Option A: Split Sticky Bottom Bar for MenuCatalog Turntable Mode (Wishlist Mode Only) -->
        <div
          v-if="stickyButtonForThisPage.type === 'MenuCatalog' && stickyButtonForThisPage.props?.layoutMode !== 'grid' && isMenuWishlistEnabled(stickyButtonForThisPage)"
          class="w-full flex items-stretch select-none"
        >
          <!-- Left (44%): Sold Out / Inline Stepper (− qty +) / + ADD -->
          <div
            :style="stickyButtonStyle"
            class="w-[44%] shrink-0 bg-[#f2f2f2] border-t-[0.5px] border-r-[0.5px] border-black/15 pt-[12px] pb-[12px] flex items-center justify-center"
          >
            <span
              v-if="menuCatalogActiveSoldOut[stickyButtonForThisPage.id]"
              class="font-707 font-medium text-[12px] leading-[18px] uppercase tracking-[0.04em] text-[#9b0707]/80 px-2 truncate"
            >
              SOLD OUT
            </span>
            <div
              v-else-if="(menuCatalogActiveQty[stickyButtonForThisPage.id] || 0) > 0"
              class="w-full h-full flex items-center justify-between px-[6px]"
            >
              <button
                type="button"
                @click.stop="decrementMenuCatalogActiveQty(stickyButtonForThisPage.id)"
                class="flex-1 h-[36px] bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0 outline-none"
                aria-label="Decrease quantity"
              >
                <Minus class="size-[15px] stroke-[2]" />
              </button>
              <span class="w-[34px] shrink-0 h-[36px] flex items-center justify-center font-707 font-medium text-[15px] leading-none text-[#0D72CB] tabular-nums">
                {{ menuCatalogActiveQty[stickyButtonForThisPage.id] }}
              </span>
              <button
                type="button"
                :disabled="(menuCatalogActiveQty[stickyButtonForThisPage.id] || 0) >= (menuCatalogActiveMaxQty[stickyButtonForThisPage.id] ?? 99)"
                @click.stop="incrementMenuCatalogActiveQty(stickyButtonForThisPage.id)"
                class="flex-1 h-[36px] bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0 outline-none disabled:opacity-25 disabled:cursor-not-allowed"
                aria-label="Increase quantity"
              >
                <Plus class="size-[15px] stroke-[2]" />
              </button>
            </div>
            <button
              v-else
              type="button"
              @click.stop="openMenuCatalogQtyModal(stickyButtonForThisPage.id)"
              class="w-full h-[36px] px-[12px] bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black font-707 font-medium text-[13.5px] leading-[18px] uppercase tracking-[0.04em] flex items-center justify-center gap-[6px] cursor-pointer transition-colors border-0 outline-none"
            >
              <Plus class="size-[14px] stroke-[2.2]" />
              <span>ADD</span>
            </button>
          </div>

          <!-- Right (56%): MY WISHLIST (N) or JOIN QUEUE -->
          <button
            type="button"
            @click.stop="handleMenuCatalogRightCtaClick(stickyButtonForThisPage)"
            :disabled="isButtonInactive(stickyButtonForThisPage, 'primary')"
            :style="getButtonCustomStyle(stickyButtonForThisPage, 'primary', stickyButtonStyle)"
            class="flex-1 min-w-0 px-[14px] py-[12px] rounded-none bg-black hover:bg-[#1f1f1f] text-white apple-cta-btn-dark apple-cta-btn border-0 flex items-center justify-center gap-[8px] font-707 font-medium text-[13.5px] leading-[18px] tracking-[0.04em] uppercase cursor-pointer outline-none shadow-none"
          >
            <span class="truncate uppercase">
              <template v-if="(menuCatalogSelectedCounts[stickyButtonForThisPage.id] || 0) > 0">
                MY WISHLIST ({{ menuCatalogSelectedCounts[stickyButtonForThisPage.id] }})
              </template>
              <template v-else>
                {{ getMenuCatalogContinueLabel(stickyButtonForThisPage) }}
              </template>
            </span>
          </button>
        </div>

        <!-- Single Sticky Slide-to-Confirm ActionButton -->
        <div
          v-else-if="stickyButtonForThisPage.type === 'ActionButton' && stickyButtonForThisPage.props?.layoutMode !== 'dual' && stickyButtonForThisPage.props?.interactionMode === 'slide'"
          class="w-full bg-[#f2f2f2] px-[20px] pt-[8px] pb-[16px]"
        >
          <SlideConfirmButton
            :label="stickyButtonForThisPage.props?.label || 'SLIDE TO CONTINUE'"
            :confirmed-label="activeGuestLocale === 'id' ? 'TERKONFIRMASI' : 'CONFIRMED'"
            :disabled="isButtonInactive(stickyButtonForThisPage, 'primary')"
            :interactive="isLivePage || isPreviewModal"
            @confirm="handlePrimaryStickyClick(stickyButtonForThisPage)"
            @disabled-tap="validateActivePageRequiredFields()"
          />
        </div>

        <!-- Single Sticky Button (Also handles Standard E-Pass single CTA → opens Save Pass Sheet for Wallet + PDF) -->
        <button 
          v-else-if="stickyButtonForThisPage.props?.layoutMode !== 'dual'"
          type="button"
          @click.stop="handlePrimaryStickyClick(stickyButtonForThisPage)"
          :disabled="isButtonInactive(stickyButtonForThisPage, 'primary') || isDownloadingPass || (stickyButtonForThisPage.type === 'AccessVerification' && (verificationUiState === 'checking' || verificationUiState === 'verified' || verificationUiState === 'exiting'))"
          :class="[
            isDownloadingPass && isDownloadPassButton(stickyButtonForThisPage)
              ? 'bg-black text-white/90 cursor-wait transition-colors duration-200'
              : stickyButtonForThisPage.type === 'AccessVerification' && (verificationUiState === 'verified' || verificationUiState === 'exiting')
                ? '!bg-black !text-white transition-colors duration-300'
                : stickyButtonForThisPage.type === 'AccessVerification' && verificationUiState === 'checking'
                  ? 'bg-black text-white/90 cursor-wait transition-colors duration-300'
                  : isButtonInactive(stickyButtonForThisPage, 'primary')
                    ? ((stickyButtonForThisPage.props?.variant === 'white' || stickyButtonForThisPage.props?.buttonVariant === 'white')
                        ? '!bg-[#e5e5e5] !text-[#8e8e93] border-0 border-none cursor-not-allowed pointer-events-none'
                        : '!bg-[#262626] !text-[#737373] border-0 border-none cursor-not-allowed pointer-events-none')
                    : ((stickyButtonForThisPage.props?.variant === 'custom' || stickyButtonForThisPage.props?.buttonVariant === 'custom' || (stickyButtonForThisPage.type === 'EngravingOrder' && stickyButtonForThisPage.props?.primaryButtonVariant === 'custom'))
                        ? 'apple-cta-btn border-0 border-none'
                        : (stickyButtonForThisPage.props?.variant === 'ghost' || stickyButtonForThisPage.props?.buttonVariant === 'ghost' || (stickyButtonForThisPage.type === 'EngravingOrder' && stickyButtonForThisPage.props?.primaryButtonVariant === 'ghost'))
                          ? (isStickyButtonOnDarkBackground
                              ? 'bg-transparent text-white border-[0.5px] border-solid border-white hover:bg-white/10'
                              : 'bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5')
                          : (stickyButtonForThisPage.props?.variant === 'white' || stickyButtonForThisPage.props?.buttonVariant === 'white' || (stickyButtonForThisPage.type === 'EngravingOrder' && stickyButtonForThisPage.props?.primaryButtonVariant === 'white'))
                            ? 'bg-white text-black apple-cta-btn-white border-t border-black/10 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] apple-cta-btn'
                            : (stickyButtonForThisPage.props?.variant === 'black' || stickyButtonForThisPage.props?.buttonVariant === 'black' || (stickyButtonForThisPage.type === 'EngravingOrder' && (!stickyButtonForThisPage.props?.primaryButtonVariant || stickyButtonForThisPage.props?.primaryButtonVariant === 'black')))
                              ? 'bg-black text-white apple-cta-btn-dark border-0 border-none apple-cta-btn'
                              : (isStickyButtonOnDarkBackground
                                  ? 'bg-white text-black apple-cta-btn-white border-t border-black/10 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] apple-cta-btn'
                                  : 'bg-black text-white apple-cta-btn-dark border-0 border-none apple-cta-btn'))
          ]"
          :style="getButtonCustomStyle(stickyButtonForThisPage, 'primary', stickyButtonStyle)"
          class="w-full px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[10px] font-707 font-medium text-[14px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none"
        >
          <!-- Ticket PDF Preparing / Ready Icons -->
          <Loader2
            v-if="isDownloadPassButton(stickyButtonForThisPage) && passDownloadStatus === 'preparing'"
            class="size-[15px] shrink-0 animate-spin"
          />
          <Check
            v-else-if="isDownloadPassButton(stickyButtonForThisPage) && passDownloadStatus === 'ready'"
            class="size-[16px] shrink-0 stroke-[2.25]"
          />
          <!-- Verification Checking / Verified Icons -->
          <Loader2
            v-else-if="stickyButtonForThisPage.type === 'AccessVerification' && verificationUiState === 'checking'"
            class="size-[15px] shrink-0 animate-spin"
          />
          <Check
            v-else-if="stickyButtonForThisPage.type === 'AccessVerification' && verificationUiState === 'verified'"
            class="size-[16px] shrink-0 stroke-[2.25]"
          />
          <!-- Live Queue Pass Action Icon (Order View for Self-Line In-Line/Engraving, QR for Pass Details) -->
          <FileText
            v-else-if="(stickyButtonForThisPage.type === 'LiveQueuePass' || stickyButtonForThisPage.props?.passMode === 'queue') && getQueueStatus(stickyButtonForThisPage).isSelfLine && (getQueueStatus(stickyButtonForThisPage).kind === 'green' || getQueueStatus(stickyButtonForThisPage).kind === 'yellow')"
            class="size-[15px] shrink-0 stroke-[1.85]"
          />
          <!-- Action Icon (Standard E-Pass download buttons only) -->
          <component
            :is="getButtonIcon(stickyButtonForThisPage)"
            v-else-if="stickyButtonForThisPage.type === 'GuestEPass' && stickyButtonForThisPage.props?.showIcon"
            class="size-[16px] shrink-0"
          />
          <span class="whitespace-nowrap uppercase">
            <template v-if="isDownloadPassButton(stickyButtonForThisPage) && passDownloadStatus === 'preparing'">
              PREPARING TICKET…
            </template>
            <template v-else-if="isDownloadPassButton(stickyButtonForThisPage) && passDownloadStatus === 'ready'">
              TICKET READY
            </template>
            <template v-else-if="stickyButtonForThisPage.type === 'AccessVerification' && verificationUiState === 'checking'">
              CHECKING…
            </template>
            <template v-else-if="stickyButtonForThisPage.type === 'AccessVerification' && (verificationUiState === 'verified' || verificationUiState === 'exiting')">
              VERIFIED
            </template>
            <template v-else-if="stickyButtonForThisPage.type === 'MenuCatalog'">
              <template v-if="isMenuWishlistEnabled(stickyButtonForThisPage) && (menuCatalogSelectedCounts[stickyButtonForThisPage.id] || 0) > 0">MY WISHLIST ({{ menuCatalogSelectedCounts[stickyButtonForThisPage.id] }})</template>
              <template v-else>{{ getMenuCatalogContinueLabel(stickyButtonForThisPage) }}</template>
            </template>
            <template v-else-if="stickyButtonForThisPage.type === 'LiveQueuePass' || stickyButtonForThisPage.props?.passMode === 'queue'">
              <template v-if="getQueueStatus(stickyButtonForThisPage).kind === 'red' || getQueueStatus(stickyButtonForThisPage).kind === 'black'">
                RE-GENERATE QUEUE NUMBER
              </template>
              <template v-else-if="getQueueStatus(stickyButtonForThisPage).isSelfLine && getQueueStatus(stickyButtonForThisPage).kind === 'green'">
                SHOW ORDER TO ENGRAVER
              </template>
              <template v-else-if="getQueueStatus(stickyButtonForThisPage).isSelfLine && getQueueStatus(stickyButtonForThisPage).kind === 'yellow'">
                OPEN ORDER FOR ENGRAVER
              </template>
              <template v-else>
                PASS DETAILS
              </template>
            </template>
            <template v-else-if="stickyButtonForThisPage.type === 'EngravingOrder'">
              <template v-if="engravingUiStates[stickyButtonForThisPage.id]?.isEditing">SAVE &amp; REVIEW</template>
              <template v-else>
                {{ stickyButtonForThisPage.props?.submitLabel || 'REVIEW' }}
                <template v-if="(isLivePage || isPreviewModal) && (engravingUiStates[stickyButtonForThisPage.id]?.pendingCount || 0) > 0">
                  ({{ engravingUiStates[stickyButtonForThisPage.id]?.pendingCount }})
                </template>
              </template>
            </template>
            <template v-else>
              {{ stickyButtonForThisPage.props?.buttonLabel || stickyButtonForThisPage.props?.label || stickyButtonForThisPage.props?.buttonText || stickyButtonForThisPage.props?.ctaLabel || (stickyButtonForThisPage.type === 'AccessVerification' ? 'VERIFY & CONTINUE' : 'BUTTON CTA') }}
            </template>
          </span>
        </button>

        <!-- Dual Sticky Buttons (Side-by-Side or Stacked; 24px bottom clearance handled by outer sticky bar) -->
        <div 
          v-else
          :class="[
            stickyButtonForThisPage.props?.dualOrientation === 'vertical' ? 'flex flex-col gap-2 w-full px-2.5 pt-2.5 pb-[16px]' : 'grid grid-cols-2 gap-2.5 w-full px-2.5 pt-2.5 pb-[16px]',
            isStickyBarTransparent ? 'bg-transparent' : 'bg-[#f2f2f2] border-t border-black/10'
          ]"
        >
          <!-- Primary (Yes / Agree) -->
          <button 
            type="button"
            @click.stop="handleActionButtonClick(stickyButtonForThisPage, 'primary')"
            :disabled="isButtonInactive(stickyButtonForThisPage, 'primary')"
            :class="getDualPrimaryButtonClass(stickyButtonForThisPage, isStickyButtonOnDarkBackground)"
            :style="getButtonCustomStyle(stickyButtonForThisPage, 'primary', stickyDualButtonStyle)"
            class="w-full px-[12px] py-[12px] rounded-[0px] flex items-center justify-center gap-[8px] font-707 font-medium text-[13px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none"
          >
            <span class="truncate uppercase">{{ stickyButtonForThisPage.props?.label || stickyButtonForThisPage.props?.buttonText || stickyButtonForThisPage.props?.ctaLabel || 'YES' }}</span>
          </button>

          <!-- Secondary (No / Disagree) -->
          <button 
            type="button"
            @click.stop="handleActionButtonClick(stickyButtonForThisPage, 'secondary')"
            :disabled="isButtonInactive(stickyButtonForThisPage, 'secondary')"
            :class="getDualSecondaryButtonClass(stickyButtonForThisPage, isStickyButtonOnDarkBackground)"
            :style="getButtonCustomStyle(stickyButtonForThisPage, 'secondary', stickyDualButtonStyle)"
            class="w-full px-[12px] py-[12px] rounded-[0px] flex items-center justify-center gap-[8px] font-707 font-medium text-[13px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none"
          >
            <span class="truncate uppercase">{{ stickyButtonForThisPage.props?.secondaryLabel || 'NO' }}</span>
          </button>
        </div>
      </div>

      <!-- Interactive Pop Up Modal Bottom Sheet (Figma Node 276:4722) -->
      <Transition name="apple-bottom-sheet">
        <div 
          v-if="isModalOverlayVisible"
          class="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden"
          @click.stop="handleBackdropClick"
        >
          <!-- Frosted Dark Backdrop -->
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <!-- Bottom Sheet Card (White background with premium Apple blur transparent effect) -->
          <div 
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] max-h-[85%] flex flex-col overflow-hidden"
            data-node-id="276:4722"
            data-name="Bottom Modal Popup"
          >
            <!-- Sheet Top Fixed Header (Title + Subtitle) -->
            <div class="px-[24px] pt-[32px] pb-[12px] shrink-0 flex flex-col items-start w-full">
              <!-- Header: Title + Subtitle -->
              <div class="flex flex-col gap-[6px] items-start w-full">
                <h3 class="font-707 font-medium text-heading-h3 text-black tracking-tight whitespace-pre-line">
                  {{ modalDisplayProps.title || (modalDisplayProps.variant === 'social-follow-gate' ? 'Follow on Instagram' : 'Select Arrival Date') }}
                </h3>
                <p
                  v-if="modalDisplayProps.variant !== 'social-follow-gate' || modalDisplayProps.subtitle"
                  class="font-707 font-normal text-bodytext text-neutral-700 whitespace-pre-line"
                >
                  {{ modalDisplayProps.subtitle || 'Please provide a valid email address. We will resend your E-Pass immediately.' }}
                </p>
              </div>
            </div>

            <!-- Scrollable Middle Contents Area (Scrolls behind sticky bottom button) -->
            <div 
              ref="modalScrollRef"
              @wheel.stop="handleModalWheel"
              @mousedown="handleModalMouseDown"
              class="flex-1 overflow-y-auto no-scrollbar px-[24px] py-[8px] flex flex-col gap-[16px] w-full overscroll-contain select-none"
              :class="isModalDragging ? 'cursor-grabbing' : 'cursor-grab'"
              style="scrollbar-width: none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch;"
            >
              <!-- Variant 1: Message / Alert (Clean notice, title + subtitle only) -->

              <!-- Variant 2: Message + Field placeholder -->
              <div v-if="modalDisplayProps.variant === 'message-field'" class="w-full">
                <!-- WhatsApp / Phone Mode -->
                <div 
                  v-if="modalDisplayProps.fieldType === 'tel' || modalDisplayProps.fieldType === 'whatsapp'"
                  class="border-b-[0.5px] border-black py-[8px] bg-transparent w-full flex items-center gap-[8px] relative"
                >
                  <!-- WhatsApp Country Calling Code Selector with Chevron -->
                  <div 
                    class="flex items-center gap-[4px] shrink-0 select-none cursor-pointer pr-[4px] group/code relative z-10"
                    @click.stop="openCountryCodeSheet(null, null, true)"
                    title="Select Country Calling Code"
                  >
                    <span class="font-707 text-[14px] leading-[20px] text-black font-normal tracking-tight">
                      {{ modalCountryCode }}
                    </span>
                    <ChevronDown class="w-[12px] h-[12px] text-neutral-400 group-hover/code:text-black transition-colors stroke-[2]" />
                  </div>

                  <input 
                    v-model="modalInputValue"
                    :readonly="isDesignCanvas"
                    :style="isDesignCanvas ? { pointerEvents: 'none' } : undefined"
                    :placeholder="modalDisplayProps.fieldPlaceholder || '81234567890'"
                    type="tel"
                    inputmode="numeric"
                    class="w-full font-707 text-[14px] leading-[20px] text-black placeholder:text-neutral-400 bg-transparent border-none outline-none p-0 m-0 relative z-10"
                  />
                </div>

                <!-- Standard Text / Email Mode -->
                <div 
                  v-else
                  class="border-b-[0.5px] border-black py-[8px] bg-transparent w-full flex items-center"
                >
                  <input 
                    v-model="modalInputValue"
                    :readonly="isDesignCanvas"
                    :style="isDesignCanvas ? { pointerEvents: 'none' } : undefined"
                    :placeholder="modalDisplayProps.fieldPlaceholder || (modalDisplayProps.fieldType === 'text' ? 'Text*' : 'Email*')"
                    :type="modalDisplayProps.fieldType === 'text' ? 'text' : 'email'"
                    :inputmode="modalDisplayProps.fieldType === 'text' ? 'text' : 'email'"
                    class="w-full font-707 text-[14px] leading-[20px] text-black placeholder:text-neutral-400 bg-transparent border-none outline-none p-0 m-0"
                  />
                </div>
              </div>

              <!-- Variant 3: Multiple Choice (Detailed) (Strictly following MultipleChoice widget styling & functions) -->
              <div v-else-if="modalDisplayProps.variant === 'choice-detailed'" class="w-full flex flex-col gap-[8px]">
                <div 
                  v-for="(opt, oIdx) in (modalDisplayProps.options || [])"
                  :key="opt.id || oIdx"
                  @click="toggleModalOption(opt.id || oIdx)"
                  class="luxury-choice-tile border-[0.5px] border-solid border-[#d4d4d4] bg-transparent flex gap-[24px] w-full select-none transition-all duration-150 rounded-none cursor-pointer hover:border-black/50"
                  :class="[
                    isModalOptionSelected(opt) ? 'is-selected border-black bg-transparent ring-[0.5px] ring-black shadow-none' : '',
                    opt.description && opt.description.trim()
                      ? 'items-start p-[16px]'
                      : 'items-center min-h-[48px] h-[48px] px-[16px] py-[12px]'
                  ]"
                >
                  <!-- Checkbox Container (18px outer square with 12px inner square when active) -->
                  <div 
                    class="relative shrink-0 size-[18px] border-[0.5px] border-black border-solid flex items-center justify-center bg-transparent rounded-none"
                    :class="opt.description && opt.description.trim() ? 'mt-[1px]' : ''"
                  >
                    <div 
                      class="luxury-choice-checkbox-inner size-[12px] bg-black border-[0.5px] border-black border-solid rounded-none transform transition-all duration-150"
                      :class="isModalOptionSelected(opt) ? 'scale-100 opacity-100' : 'scale-0 opacity-0'"
                    />
                  </div>

                  <!-- Option Content -->
                  <div 
                    class="flex-1 flex min-w-0"
                    :class="opt.description && opt.description.trim() ? 'flex-col gap-[6px] items-start' : 'items-center'"
                  >
                    <!-- Layout A: With Event Description -->
                    <template v-if="opt.description && opt.description.trim()">
                      <div class="flex items-baseline justify-between w-full font-707 gap-3">
                        <span class="font-707 font-medium text-bodytext-medium text-black truncate">{{ opt.label }}</span>
                        <span v-if="opt.sublabel" class="shrink-0 font-707 font-normal text-[12px] leading-[18px] text-neutral-500">{{ opt.sublabel }}</span>
                      </div>
                      <div class="font-707 font-normal text-bodytext text-[12px] leading-[18px] text-neutral-600 whitespace-pre-line">
                        {{ opt.description }}
                      </div>
                      <!-- Badge Label "XX Slots Available" Under Event Description -->
                      <div v-if="getModalOptionSlotsBadge(opt)" class="inline-flex items-center pt-[2px]">
                        <span 
                          class="inline-flex items-center px-[6px] py-[1.5px] border-[0.5px] rounded-[4px] font-707 text-[10px] font-medium leading-[13px] bg-transparent border-[#e0e0e0] text-neutral-700"
                        >
                          {{ getModalOptionSlotsBadge(opt) }}
                        </span>
                      </div>
                    </template>

                    <!-- Layout B: Without Event Description (Badge Label Under the Date) -->
                    <template v-else>
                      <div class="flex items-center justify-between w-full font-707 gap-3">
                        <span class="font-707 font-medium text-bodytext-medium text-black truncate">{{ opt.label }}</span>
                        <div class="flex flex-col items-end shrink-0 gap-[3px]">
                          <span v-if="opt.sublabel" class="font-707 font-normal text-[12px] leading-[16px] text-neutral-500">{{ opt.sublabel }}</span>
                          <span 
                            v-if="getModalOptionSlotsBadge(opt)" 
                            class="inline-flex items-center px-[6px] py-[1.5px] border-[0.5px] rounded-[4px] font-707 text-[10px] font-medium leading-[13px] bg-transparent border-[#e0e0e0] text-neutral-700"
                          >
                            {{ getModalOptionSlotsBadge(opt) }}
                          </span>
                        </div>
                      </div>
                    </template>
                  </div>
                </div>

                <!-- Add More Slot -->
                <button 
                  v-if="!isPreviewModal"
                  type="button"
                  @click.stop="handleModalAddOption"
                  class="border-[0.5px] border-[#d4d4d4] hover:border-black border-solid min-h-[48px] h-[48px] flex gap-[24px] items-center px-[16px] py-[12px] w-full cursor-pointer transition-colors bg-transparent select-none text-left rounded-none"
                >
                  <div class="relative shrink-0 size-[18px] flex items-center justify-center">
                    <img :src="FIGMA_ASSETS.addFilled" class="size-[18px] shrink-0 pointer-events-none object-contain" alt="Add" />
                  </div>
                  <span class="font-707 font-medium text-bodytext-medium text-black truncate">
                    Add more
                  </span>
                </button>
              </div>

              <!-- Variant 4: Simple Multiple Choice (Strictly following MultipleChoice simple-row widget) -->
              <div v-else-if="modalDisplayProps.variant === 'choice-simple'" class="w-full flex flex-col gap-[8px]">
                <div 
                  v-for="(opt, oIdx) in (modalDisplayProps.options || [])"
                  :key="opt.id || oIdx"
                  @click="toggleModalOption(opt.id || oIdx)"
                  class="luxury-choice-tile border-[0.5px] border-solid border-[#d4d4d4] bg-transparent flex gap-[24px] px-[16px] w-full select-none rounded-none cursor-pointer hover:border-black/50"
                  :class="[
                    isModalOptionSelected(opt) ? 'is-selected border-black bg-transparent ring-[0.5px] ring-black shadow-none' : '',
                    getModalOptionSlotsBadge(opt)
                      ? 'items-start py-[12px]'
                      : 'items-center min-h-[48px] h-[48px] py-[12px]'
                  ]"
                >
                  <!-- Checkbox Container (18px outer square with 12px inner square when active) -->
                  <div 
                    class="relative shrink-0 size-[18px] border-[0.5px] border-black border-solid flex items-center justify-center bg-transparent rounded-none"
                    :class="getModalOptionSlotsBadge(opt) ? 'mt-[1px]' : ''"
                  >
                    <div 
                      class="luxury-choice-checkbox-inner size-[12px] bg-black border-[0.5px] border-black border-solid rounded-none transform transition-all duration-150"
                      :class="isModalOptionSelected(opt) ? 'scale-100 opacity-100' : 'scale-0 opacity-0'"
                    />
                  </div>

                  <!-- Label & Slot Capacity under option title, or right sublabel -->
                  <div v-if="getModalOptionSlotsBadge(opt)" class="flex-1 flex flex-col items-start gap-[4px] min-w-0">
                    <div class="flex items-center justify-between w-full font-707 gap-2">
                      <span class="font-707 font-medium text-bodytext-medium text-black truncate">{{ opt.label }}</span>
                      <span v-if="opt.sublabel" class="font-707 font-normal text-[12px] leading-[18px] text-neutral-500 shrink-0">{{ opt.sublabel }}</span>
                    </div>
                    <span 
                      class="inline-flex items-center px-[6px] py-[1.5px] border-[0.5px] rounded-[4px] font-707 text-[10px] font-medium leading-[13px] bg-transparent border-[#e0e0e0] text-neutral-700"
                    >
                      {{ getModalOptionSlotsBadge(opt) }}
                    </span>
                  </div>
                  <div v-else class="flex-1 flex items-center justify-between font-707 gap-2">
                    <span class="font-707 font-medium text-bodytext-medium text-black truncate">{{ opt.label }}</span>
                    <span v-if="opt.sublabel" class="font-707 font-normal text-[12px] leading-[18px] text-neutral-500 shrink-0">{{ opt.sublabel }}</span>
                  </div>
                </div>

                <!-- Add More Slot -->
                <button 
                  v-if="!isPreviewModal"
                  type="button"
                  @click.stop="handleModalAddOption"
                  class="border-[0.5px] border-[#d4d4d4] hover:border-black border-solid min-h-[48px] h-[48px] flex gap-[24px] items-center px-[16px] py-[12px] w-full cursor-pointer transition-colors bg-transparent select-none text-left rounded-none"
                >
                  <div class="relative shrink-0 size-[18px] flex items-center justify-center">
                    <img :src="FIGMA_ASSETS.addFilled" class="size-[18px] shrink-0 pointer-events-none object-contain" alt="Add" />
                  </div>
                  <span class="font-707 font-medium text-bodytext-medium text-black truncate">
                    Add more
                  </span>
                </button>
              </div>

              <!-- Variant 5: Matrix Image Pop Up (3:4 ratio) -->
              <div v-else-if="modalDisplayProps.variant === 'image-matrix'" class="w-full grid grid-cols-4 gap-[8px]">
                <div 
                  v-for="(slot, sIdx) in (modalDisplayProps.imageSlots || [])"
                  :key="slot.id || sIdx"
                  @click="toggleModalSlot(slot.id || sIdx)"
                  class="aspect-[3/4] bg-transparent border-[0.5px] border-solid border-neutral-300 relative overflow-hidden transition-all cursor-pointer select-none rounded-none"
                  :class="isModalSlotSelected(slot) ? 'border-black ring-[0.5px] ring-black' : 'hover:border-black/50'"
                >
                  <img v-if="slot.url" :src="sizedUrl(slot.url, 640)" loading="lazy" decoding="async" class="w-full h-full object-cover" />
                  <div v-if="isModalSlotSelected(slot)" class="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <Check class="size-4 text-white stroke-[2.5]" />
                  </div>
                </div>
              </div>

              <!-- Variant 6: Social Follow Gate (707 Luxury Choice Tile Token + Sharp Sticky Action Pair) -->
              <div
                v-else-if="modalDisplayProps.variant === 'social-follow-gate'"
                class="w-full flex flex-col gap-[10px]"
              >
                <button
                  type="button"
                  @click.stop="toggleFollowGateCheckbox"
                  :disabled="!isFollowGateVisited && (modalDisplayProps.autoCheckOnReturn ?? true)"
                  :class="[
                    isFollowGateChecked ? 'opacity-100' : 'opacity-30',
                    (isFollowGateVisited || !(modalDisplayProps.autoCheckOnReturn ?? true)) ? 'cursor-pointer' : 'cursor-not-allowed pointer-events-none'
                  ]"
                  class="flex gap-[14px] items-center py-[6px] w-full text-left select-none bg-transparent border-0 p-0 transition-opacity duration-200"
                >
                  <span class="relative shrink-0 size-[18px] border-[0.5px] border-black border-solid flex items-center justify-center bg-transparent rounded-none">
                    <span
                      class="luxury-choice-checkbox-inner size-[12px] bg-black border-[0.5px] border-black border-solid rounded-none transform transition-all duration-150"
                      :class="isFollowGateChecked ? 'scale-100 opacity-100' : 'scale-0 opacity-0'"
                    />
                  </span>
                  <span class="font-707 font-medium text-bodytext-medium text-black leading-[18px] flex-1">
                    {{ modalDisplayProps.followCheckboxLabel || 'I have followed on Instagram' }}
                  </span>
                </button>
              </div>
            </div>

            <!-- Fixed / Sticky Bottom Action CTA Button(s) -->
            <div
              class="px-[24px] pt-[8px] shrink-0 w-full bg-transparent z-20"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <!-- Stacked 707 Follow Gate Action Pair -->
              <div
                v-if="modalDisplayProps.variant === 'social-follow-gate'"
                class="flex flex-col gap-[8px] w-full"
              >
                <button
                  type="button"
                  data-modal-btn="follow"
                  @click.stop="handleFollowGateVisit"
                  :style="isFollowGateChecked ? undefined : followGateButtonStyle"
                  :class="isFollowGateChecked
                    ? 'bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5'
                    : 'apple-cta-btn apple-cta-btn-dark border-0 border-none hover:opacity-90'"
                  class="w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[8px] font-707 font-medium text-[14px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none transition-all"
                >
                  <span class="truncate uppercase">{{ modalDisplayProps.followButtonText || 'FOLLOW ON INSTAGRAM' }}</span>
                </button>
                <button
                  type="button"
                  data-modal-btn="primary"
                  @click.stop="handleModalButtonClick('primary')"
                  :disabled="isModalButtonInactive"
                  :class="isModalButtonInactive
                    ? `${getModalButtonClass(modalDisplayProps.buttonVariant || 'black')} opacity-30 cursor-not-allowed pointer-events-none`
                    : `${getModalButtonClass(modalDisplayProps.buttonVariant || 'black')} cursor-pointer`"
                  class="w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[10px] font-707 font-medium text-[14px] leading-[18px] tracking-normal outline-none shadow-none transition-all"
                >
                  <span class="whitespace-nowrap uppercase">{{ modalDisplayProps.buttonText || 'CONTINUE' }}</span>
                </button>
              </div>

              <!-- Dual Buttons Layout (Message / Alert only, with independent button actions) -->
              <div
                v-else-if="isModalDualButtons"
                :class="modalDisplayProps.dualOrientation === 'vertical' ? 'flex flex-col gap-2 w-full items-stretch' : 'grid grid-cols-2 gap-2.5 w-full items-stretch'"
                data-name="Modal Dual Buttons"
              >
                <button
                  type="button"
                  data-modal-btn="primary"
                  @click.stop="handleModalButtonClick('primary')"
                  :class="[
                    getModalButtonClass(modalDisplayProps.buttonVariant || 'black'),
                    'w-full h-[48px] px-[12px] py-[12px] rounded-none flex items-center justify-center gap-[8px] font-707 font-medium text-[13px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none transition-all'
                  ]"
                >
                  <span class="truncate uppercase">{{ modalDisplayProps.buttonText || 'DONE' }}</span>
                </button>
                <button
                  type="button"
                  data-modal-btn="secondary"
                  @click.stop="handleModalButtonClick('secondary')"
                  :class="[
                    getModalButtonClass(modalDisplayProps.secondaryButtonVariant || 'ghost'),
                    'w-full h-[48px] px-[12px] py-[12px] rounded-none flex items-center justify-center gap-[8px] font-707 font-medium text-[13px] leading-[18px] tracking-normal cursor-pointer outline-none shadow-none transition-all'
                  ]"
                >
                  <span class="truncate uppercase">{{ modalDisplayProps.secondaryButtonText || 'CANCEL' }}</span>
                </button>
              </div>

              <!-- Single Button Layout -->
              <button 
                v-else
                type="button"
                data-modal-btn="primary"
                @click.stop="handleModalButtonClick('primary')"
                :disabled="isModalButtonInactive"
                :class="[
                  isModalButtonInactive ? '!bg-[#262626] !text-[#737373] cursor-not-allowed pointer-events-none' : 'apple-cta-btn',
                  'apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[10px] font-707 font-medium text-[14px] leading-[18px] tracking-normal cursor-pointer border-0 border-none outline-none shadow-none transition-all'
                ]"
              >
                <span class="whitespace-nowrap uppercase">{{ modalDisplayProps.buttonText || 'DONE' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Sticky Bottom Modal Pop-Up (Editorial Boarding-Pass Apple Frost Bottom Sheet) -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="displayedVerificationConfirm && verificationConfirmLayout"
          class="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden"
          @click.stop="handleVerificationConfirmNo"
          data-name="Guest Verification Confirmation Modal"
        >
          <!-- Frosted Dark Backdrop -->
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <!-- Sticky Bottom Sheet Card -->
          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/70 text-black rounded-t-[24px] shadow-[0px_-14px_44px_rgba(0,0,0,0.20),0_-1px_3px_rgba(0,0,0,0.06)] max-h-[82%] flex flex-col overflow-hidden font-707"
            role="dialog"
            aria-modal="true"
            :aria-label="displayedVerificationConfirm.title"
          >
            <!-- Native iOS Sheet Grabber Handle -->
            <div class="w-full pt-[10px] pb-[4px] flex justify-center shrink-0">
              <div class="w-[36px] h-[4px] rounded-full bg-black/15" />
            </div>

            <!-- Sheet Top Fixed Header (Status Eyebrow + Close + Title + Subtitle — Unified 3-Step Swiss Type Scale) -->
            <div class="px-[24px] pt-[8px] pb-[14px] shrink-0 flex flex-col items-start w-full">
              <div class="flex items-center justify-between gap-2 w-full mb-[10px]">
                <span class="inline-flex items-center gap-[6px] text-[10px] font-medium uppercase tracking-[0.08em] text-black/55">
                  <span class="size-[15px] rounded-full bg-black text-white inline-flex items-center justify-center shrink-0">
                    <Check class="size-[9.5px] stroke-[2.75]" />
                  </span>
                  Invitation Matched
                </span>

                <button
                  type="button"
                  @click.stop="handleVerificationConfirmNo"
                  class="size-[28px] -mr-[4px] rounded-full flex items-center justify-center text-black/45 hover:text-black hover:bg-black/[0.06] transition-colors cursor-pointer bg-transparent border-0 p-0 shrink-0"
                  aria-label="Close"
                >
                  <X class="size-[15px]" />
                </button>
              </div>

              <h3 class="font-707 font-medium text-[18px] leading-[23px] text-black uppercase tracking-[-0.01em] whitespace-pre-line">
                {{ displayedVerificationConfirm.title }}
              </h3>
              <p
                v-if="displayedVerificationConfirm.subtitle"
                class="font-707 font-normal text-[12px] leading-[17px] text-black/55 mt-[4px] whitespace-pre-line"
              >
                {{ displayedVerificationConfirm.subtitle }}
              </p>
            </div>

            <!-- Scrollable Editorial Identity Details (Flat on sheet · Strict 10px Labels / 13px Values) -->
            <div class="flex-1 overflow-y-auto no-scrollbar px-[24px] w-full overscroll-contain">
              <div class="w-full border-t-[0.5px] border-b-[0.5px] border-black/10">
                <!-- Hero Identity Block (Full Name + Role · Organization) -->
                <div
                  v-if="verificationConfirmLayout.heroName"
                  class="py-[14px] flex flex-col gap-[2px]"
                >
                  <span class="text-[10px] font-normal uppercase tracking-[0.06em] text-black/45 leading-[1.3]">
                    {{ verificationConfirmLayout.heroName.label }}
                  </span>
                  <div class="text-[18px] font-medium leading-[1.3] tracking-[-0.01em] text-black break-words">
                    {{ verificationConfirmLayout.heroName.value }}
                  </div>
                  <p
                    v-if="verificationConfirmLayout.heroSubline"
                    class="text-[12px] font-normal leading-[1.4] text-black/60 mt-[1px] break-words"
                  >
                    {{ verificationConfirmLayout.heroSubline }}
                  </p>
                </div>

                <!-- 2-Column Metadata Grid (Unified 10px Labels · 13px Values, Single Font Family + tabular-nums) -->
                <div
                  v-if="verificationConfirmLayout.gridFields.length > 0"
                  class="grid grid-cols-2 gap-x-[20px] gap-y-[13px] py-[14px]"
                  :class="verificationConfirmLayout.heroName ? 'border-t-[0.5px] border-black/10' : ''"
                >
                  <div
                    v-for="field in verificationConfirmLayout.gridFields"
                    :key="field.key"
                    class="flex flex-col gap-[2px] min-w-0"
                    :class="field.spanFull ? 'col-span-2' : 'col-span-1'"
                  >
                    <span class="text-[10px] font-normal uppercase tracking-[0.06em] text-black/45 leading-[1.3] truncate">
                      {{ field.label }}
                    </span>
                    <span class="text-[13px] font-medium leading-[1.35] text-black break-words tabular-nums">
                      {{ field.displayValue }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Action Footer (Primary Black CTA + Clean Minimal Text Secondary Action) -->
            <div
              class="px-[24px] pt-[16px] shrink-0 w-full bg-transparent z-20 flex flex-col gap-[6px]"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <button
                type="button"
                @click.stop="handleVerificationConfirmYes"
                class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[54px] px-[16px] py-[14px] rounded-none flex items-center justify-center font-707 font-medium text-[13px] leading-[18px] tracking-[0.04em] uppercase cursor-pointer border-0 outline-none shadow-none transition-all"
              >
                <span class="truncate">{{ displayedVerificationConfirm.primaryLabel }}</span>
              </button>
              <button
                type="button"
                @click.stop="handleVerificationConfirmNo"
                class="w-full h-[38px] px-[12px] rounded-none bg-transparent hover:bg-black/[0.04] active:bg-black/[0.07] text-black/55 hover:text-black border-0 flex items-center justify-center font-707 font-medium text-[12px] leading-[16px] tracking-[0.04em] uppercase cursor-pointer outline-none shadow-none transition-colors"
              >
                <span class="truncate">{{ displayedVerificationConfirm.secondaryLabel }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Sticky Bottom Fallback Verification Sheet (Appears on 2nd failed attempt to exit dead-end cleanly) -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="displayedVerificationFallback"
          class="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden"
          @click.stop="handleVerificationFallbackDismiss"
          data-name="Guest Verification Fallback Modal"
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
            role="dialog"
            aria-modal="true"
            :aria-label="displayedVerificationFallback.title"
          >
            <!-- Pure 707 Header Row: Title + Subtitle -->
            <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px]">
              <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight whitespace-pre-line">
                {{ displayedVerificationFallback.title }}
              </h3>
              <p
                v-if="displayedVerificationFallback.subtitle"
                class="font-707 font-normal text-bodytext text-neutral-700 whitespace-pre-line"
              >
                {{ displayedVerificationFallback.subtitle }}
              </p>
            </div>

            <!-- 707 Padded Dual Button Stack -->
            <div
              class="px-[24px] pt-[8px] shrink-0 w-full bg-transparent z-20 flex flex-col gap-[8px]"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <button
                type="button"
                @click.stop="handleVerificationFallbackSwitch"
                class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer border-0 outline-none shadow-none transition-all"
              >
                <span class="truncate">{{ displayedVerificationFallback.primaryLabel }}</span>
              </button>
              <button
                type="button"
                @click.stop="handleVerificationFallbackDismiss"
                class="w-full h-[48px] px-[16px] py-[12px] rounded-none bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5 flex items-center justify-center font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer outline-none shadow-none transition-all"
              >
                <span class="truncate">{{ displayedVerificationFallback.secondaryLabel }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Pass Booked Arrivals Bottom Sheet Modal (Symmetrical 32px Top / 32px Bottom) -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="showPassBookedArrivalsModal"
          @click.stop="showPassBookedArrivalsModal = false"
          class="absolute inset-0 z-[88] flex flex-col justify-end overflow-hidden"
          data-name="Pass Booked Arrivals Modal"
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />
          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] max-h-[85%] flex flex-col overflow-hidden font-707 text-left"
          >
            <!-- Pure 707 Header Row: Title + Subtitle -->
            <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px] w-full text-left border-b border-black/[0.08]">
              <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight text-left">
                {{ activeGuestLocale === 'id'
                  ? `JADWAL KUNJUNGAN (${passBookedArrivalsTotalCount})`
                  : `BOOKED ARRIVALS (${passBookedArrivalsTotalCount})` }}
              </h3>
              <p class="font-707 font-normal text-bodytext text-neutral-700 text-left">
                {{ activeGuestLocale === 'id'
                  ? 'Hadir 30 menit sebelum jadwal · Tunjukkan QR e-pass ini di pintu masuk'
                  : 'Arrive 30 min before your slot · Present this single QR at entrance' }}
              </p>
            </div>

            <div class="flex-1 min-h-0 overflow-y-auto px-[24px] py-[16px] no-scrollbar flex flex-col divide-y divide-black/[0.08]">
              <div
                v-for="(grp, gIdx) in passBookedArrivalsGroups"
                :key="grp.dateIso"
                class="py-[12px] first:pt-0 last:pb-0 flex flex-col gap-[8px]"
              >
                <div class="flex items-center justify-between gap-[10px]">
                  <div class="flex items-center gap-[8px] min-w-0">
                    <span class="font-707 text-[11.5px] font-medium tabular-nums text-[#888888] shrink-0">
                      {{ gIdx + 1 }}.
                    </span>
                    <span class="font-707 font-medium text-[13.5px] text-black truncate">
                      {{ grp.fullDate }}
                    </span>
                  </div>
                  <span class="font-707 text-[10px] font-medium tabular-nums px-[6px] py-[2px] rounded-none border-[0.5px] border-[#0D72CB]/60 text-[#0D72CB] shrink-0">
                    {{ grp.slots.length }} {{ activeGuestLocale === 'id' ? 'slot' : (grp.slots.length === 1 ? 'slot' : 'slots') }}
                  </span>
                </div>
                <div class="pl-[18px] flex flex-wrap gap-[6px]">
                  <span
                    v-for="s in grp.slots"
                    :key="s.optionId"
                    class="inline-flex items-center px-[8px] py-[4px] rounded-none border-[0.5px] border-black/25 font-707 text-[11px] font-medium tabular-nums text-black"
                  >
                    {{ s.label }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 707 Padded Bottom Close Action -->
            <div
              class="px-[24px] pt-[12px] shrink-0 w-full bg-transparent z-20"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <button
                type="button"
                @click.stop="showPassBookedArrivalsModal = false"
                class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center font-707 font-medium text-[13.5px] leading-[18px] tracking-normal cursor-pointer border-0 outline-none shadow-none uppercase transition-all"
              >
                <span>{{ activeGuestLocale === 'id' ? 'TUTUP' : 'CLOSE' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Live Queue Tracking Notice Bottom Sheet (Figma Node 276:4722 Token Harmonization) -->
      <Transition name="apple-bottom-sheet">
        <div 
          v-if="showTrackNoticeSheet"
          class="absolute inset-0 z-[85] flex flex-col justify-end overflow-hidden"
          @click.stop="resolveTrackNotice(false)"
        >
          <!-- Frosted Dark Backdrop -->
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <!-- Bottom Sheet Card (Apple frost strong, rounded top, shadow) -->
          <div 
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] max-h-[85%] flex flex-col overflow-hidden"
            data-node-id="276:4722"
            data-name="Live Queue Tracking Notice Modal"
          >
            <!-- Pure 707 Header Row: Title + Subtitle -->
            <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px] w-full text-left">
              <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight whitespace-pre-line text-left">
                {{ trackNoticeData.title }}
              </h3>
              <p class="font-707 font-normal text-bodytext text-neutral-700 whitespace-pre-line text-left">
                {{ trackNoticeData.message }}
              </p>
            </div>

            <!-- 707 Padded Dual Button Stack -->
            <div
              class="px-[24px] pt-[8px] shrink-0 w-full flex flex-col gap-[8px] bg-transparent z-20"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <button 
                type="button"
                @click.stop="resolveTrackNotice(true)"
                class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[8px] font-707 font-medium text-[13.5px] leading-[18px] tracking-normal cursor-pointer border-0 outline-none shadow-none uppercase transition-all"
              >
                <span>{{ trackNoticeData.confirmLabel }}</span>
              </button>
              <button 
                v-if="trackNoticeData.cancelLabel"
                type="button"
                @click.stop="resolveTrackNotice(false)"
                class="w-full h-[48px] px-[16px] py-[12px] rounded-none bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5 flex items-center justify-center font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer outline-none shadow-none transition-all"
              >
                <span>{{ trackNoticeData.cancelLabel }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- WhatsApp / Phone Country Code Sticky Bottom Sheet Modal (707 Design Token Style - Minimalist Text-Only) -->
      <Transition name="apple-bottom-sheet">
        <div 
          v-if="showCountryCodeSheet"
          class="absolute inset-0 z-[60] flex flex-col justify-end overflow-hidden"
          @click.stop="closeCountryCodeSheet"
        >
          <!-- Frosted Dark Backdrop -->
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <!-- Bottom Sheet Card (707 Swiss Architectural Monochrome, Sharp 0px Border Radius) -->
          <div 
            @click.stop
            class="relative z-10 w-full bg-white border-t border-black/10 text-black rounded-t-[20px] max-h-[85%] h-[520px] flex flex-col overflow-hidden shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)]"
            data-name="Country Code Selector Bottom Sheet"
          >
            <!-- Sheet Header -->
            <div class="px-[20px] pt-[24px] pb-[16px] flex items-center justify-between shrink-0 border-b-[0.5px] border-black bg-white">
              <span class="font-707 font-medium text-[14px] leading-tight text-black tracking-normal uppercase">
                SELECT COUNTRY
              </span>
              <button 
                type="button" 
                @click.stop="closeCountryCodeSheet" 
                class="font-707 text-[12px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0"
              >
                CLOSE
              </button>
            </div>

            <!-- Search input (707 Minimal Underline Design Token) -->
            <div class="px-[20px] pt-[14px] pb-[10px] shrink-0 border-b-[0.5px] border-[#e5e5e5] bg-white">
              <div class="relative flex items-center w-full">
                <input 
                  v-model="countrySearchQuery"
                  type="text"
                  placeholder="SEARCH COUNTRY OR CALLING CODE..."
                  class="w-full font-707 text-[13px] text-black placeholder:text-[#737373] bg-transparent outline-none border-none p-0 uppercase tracking-wide"
                />
                <button 
                  v-if="countrySearchQuery"
                  @click="countrySearchQuery = ''"
                  type="button"
                  class="text-[12px] font-707 text-neutral-400 hover:text-black cursor-pointer uppercase tracking-wider ml-2 shrink-0"
                >
                  CLEAR
                </button>
              </div>
            </div>

            <!-- Country list (Text Only with 707 Design Token Style, No Flags, No Icons) -->
            <div class="flex-1 overflow-y-auto overscroll-contain px-0 pt-0 pb-[16px] no-scrollbar flex flex-col">
              <div 
                v-for="country in filteredCountries" 
                :key="country.code + country.name"
                @click.stop="selectCountryCode(country.code)"
                class="flex items-center justify-between h-[46px] px-[20px] border-b-[0.5px] border-[#f0f0f0] hover:bg-[#fafafa] transition-colors cursor-pointer select-none group rounded-none shrink-0"
                :class="isSelectedCountry(country.code) ? 'bg-[#f7f7f7]' : ''"
              >
                <span 
                  class="font-707 text-[13px] leading-tight truncate uppercase tracking-wide"
                  :class="isSelectedCountry(country.code) ? 'text-black font-medium' : 'text-neutral-900 group-hover:text-black'"
                >
                  {{ country.name }}
                </span>
                <div class="flex items-center gap-[12px] shrink-0 font-707 text-[13px]">
                  <span 
                    :class="isSelectedCountry(country.code) ? 'text-black font-medium' : 'text-[#737373] group-hover:text-black'"
                  >
                    {{ country.code }}
                  </span>
                  <span 
                    v-if="isSelectedCountry(country.code)" 
                    class="font-707 text-[11px] font-medium text-black uppercase tracking-wider"
                  >
                    SELECTED
                  </span>
                </div>
              </div>
              <div v-if="filteredCountries.length === 0" class="py-12 text-center text-[#737373] font-707 text-[12px] uppercase tracking-wider">
                NO COUNTRY FOUND
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Interactive Date Selector Sticky Bottom Sheet Modal (707 Design Token Style) -->
      <Transition name="apple-bottom-sheet">
        <div 
          v-if="showDateSelectorSheet"
          class="absolute inset-0 z-[60] flex flex-col justify-end overflow-hidden"
          @click.stop="closeDateSelectorSheet"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
          @mousedown.stop
        >
          <!-- Frosted Dark Backdrop -->
          <div 
            class="absolute inset-0 bg-black/45 transition-opacity" 
            :style="{ opacity: dateSheetDragY > 0 ? Math.max(0.2, 1 - dateSheetDragY / 260) : undefined }"
          />

          <!-- Bottom Sheet Card (707 Swiss Architectural Monochrome, Sharp 0px Border Radius) -->
          <div 
            @click.stop
            @touchstart.stop="handleDateSheetTouchStart"
            @touchmove="handleDateSheetTouchMove"
            @touchend.stop="handleDateSheetTouchEnd"
            @touchcancel.stop="handleDateSheetTouchEnd"
            class="apple-bottom-sheet-card relative z-10 w-full bg-white border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden"
            :class="isDateSheetDragging ? 'transition-none' : 'transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]'"
            :style="{ transform: dateSheetDragY > 0 ? `translateY(${dateSheetDragY}px)` : undefined }"
            data-name="Interactive Date Selector Bottom Sheet"
          >
            <!-- Sheet Header -->
            <div
              class="shrink-0 bg-white border-b-[0.5px] border-black select-none touch-none cursor-grab active:cursor-grabbing"
              @mousedown="handleDateHeaderMouseDown"
            >
              <div class="px-[20px] pt-[24px] pb-[14px] flex items-center justify-between shrink-0">
                <span class="font-707 font-medium text-[14px] leading-tight text-black tracking-normal uppercase">
                  {{ dateSheetTitle || 'SELECT DATE' }}
                </span>
                <button 
                  type="button" 
                  @click.stop="closeDateSelectorSheet" 
                  class="font-707 text-[12px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0"
                >
                  CLOSE
                </button>
              </div>
            </div>

            <!-- Selected Date Hero Display -->
            <div class="px-[20px] py-[12px] flex items-center justify-between bg-neutral-50/70 border-b-[0.5px] border-[#e5e5e5] shrink-0">
              <div class="flex flex-col">
                <span class="font-707 text-[10px] text-neutral-400 uppercase tracking-widest font-normal">Selected</span>
                <span class="font-707 text-[15px] text-black font-medium tracking-tight mt-0.5 uppercase">
                  {{ formattedDatePreview }}
                </span>
              </div>
              <span 
                v-if="calculatedAge !== null" 
                class="px-2 py-0.5 border-[0.5px] border-black text-black font-707 text-[11px] font-medium tracking-wider uppercase rounded-none"
              >
                {{ calculatedAge }} YRS
              </span>
            </div>

            <!-- 3-Column Interactive Date Picker (Day / Month / Year) -->
            <div class="relative px-[16px] py-[12px] grid grid-cols-12 grid-rows-1 gap-2 shrink-0 h-[320px]">
              <!-- Subtle Center Indicator Band -->
              <div class="pointer-events-none absolute left-3 right-3 top-[152px] h-[36px] border-y border-black/10 bg-neutral-100/50 z-0" />

              <!-- Day Column (cols 3) -->
              <div class="relative z-10 col-span-3 flex flex-col h-full min-h-0 overflow-hidden">
                <span class="font-707 text-[10px] text-neutral-400 uppercase tracking-widest text-center mb-1.5 font-medium shrink-0">DAY</span>
                <div 
                  ref="dayListRef"
                  @wheel.stop="handleDayListWheel"
                  @mousedown="handleDayListMouseDown"
                  @scroll.passive="handleDayColumnScroll"
                  class="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar flex flex-col gap-1 pr-1 pt-[120px] pb-[120px] select-none"
                  :class="isDayListDragging ? 'cursor-grabbing' : 'cursor-grab'"
                  style="scrollbar-width: none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; scroll-snap-type: y proximity;"
                >
                  <button
                    v-for="d in daysList"
                    :key="'d_' + d"
                    :data-day="d"
                    type="button"
                    @click="selectDay(d)"
                    class="h-[36px] rounded-none flex items-center justify-center font-707 text-[13px] transition-all cursor-pointer shrink-0 select-none uppercase"
                    :class="selectedDay === d ? 'bg-black text-white font-medium' : 'text-neutral-700 hover:bg-neutral-100 hover:text-black'"
                    style="scroll-snap-align: center;"
                  >
                    {{ String(d).padStart(2, '0') }}
                  </button>
                </div>
              </div>

              <!-- Month Column (cols 5) -->
              <div class="relative z-10 col-span-5 flex flex-col h-full min-h-0 overflow-hidden border-x border-black/5 px-2">
                <span class="font-707 text-[10px] text-neutral-400 uppercase tracking-widest text-center mb-1.5 font-medium shrink-0">MONTH</span>
                <div 
                  ref="monthListRef"
                  @wheel.stop="handleMonthListWheel"
                  @mousedown="handleMonthListMouseDown"
                  @scroll.passive="handleMonthColumnScroll"
                  class="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar flex flex-col gap-1 pt-[120px] pb-[120px] select-none"
                  :class="isMonthListDragging ? 'cursor-grabbing' : 'cursor-grab'"
                  style="scrollbar-width: none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; scroll-snap-type: y proximity;"
                >
                  <button
                    v-for="m in monthsList"
                    :key="'m_' + m.value"
                    :data-month="m.value"
                    type="button"
                    @click="selectMonth(m.value)"
                    class="h-[36px] rounded-none flex items-center justify-between px-2.5 font-707 text-[12px] transition-all cursor-pointer shrink-0 select-none uppercase"
                    :class="selectedMonth === m.value ? 'bg-black text-white font-medium' : 'text-neutral-700 hover:bg-neutral-100 hover:text-black'"
                    style="scroll-snap-align: center;"
                  >
                    <span>{{ m.name }}</span>
                    <span class="text-[10px]" :class="selectedMonth === m.value ? 'text-white/70' : 'text-neutral-400'">{{ String(m.value).padStart(2, '0') }}</span>
                  </button>
                </div>
              </div>

              <!-- Year Column (cols 4) -->
              <div class="relative z-10 col-span-4 flex flex-col h-full min-h-0 overflow-hidden">
                <span class="font-707 text-[10px] text-neutral-400 uppercase tracking-widest text-center mb-1.5 font-medium shrink-0">YEAR</span>
                <div 
                  ref="yearListRef"
                  @wheel.stop="handleYearListWheel"
                  @mousedown="handleYearListMouseDown"
                  @scroll.passive="handleYearColumnScroll"
                  class="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar flex flex-col gap-1 pl-1 pt-[120px] pb-[120px] select-none"
                  :class="isYearListDragging ? 'cursor-grabbing' : 'cursor-grab'"
                  style="scrollbar-width: none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; scroll-snap-type: y proximity;"
                >
                  <button
                    v-for="y in yearsList"
                    :key="'y_' + y"
                    :data-year="y"
                    type="button"
                    @click="selectYear(y)"
                    class="h-[36px] rounded-none flex items-center justify-center font-707 text-[13px] transition-all cursor-pointer shrink-0 select-none uppercase"
                    :class="selectedYear === y ? 'bg-black text-white font-medium' : 'text-neutral-700 hover:bg-neutral-100 hover:text-black'"
                    style="scroll-snap-align: center;"
                  >
                    {{ y }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Sticky Bottom CTA Button -->
            <div
              class="px-[20px] pt-2 shrink-0 w-full bg-white border-t border-black/5 z-20"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <button 
                type="button"
                @click.stop="confirmDateSelection"
                class="apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[10px] font-707 font-medium text-[14px] leading-[18px] tracking-normal cursor-pointer border-0 outline-none uppercase transition-all"
              >
                <span>CONFIRM DATE</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Gender Selector Bottom Sheet (707 Design Token Style - Minimalist Monochrome) -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="showGenderSelectorSheet"
          class="absolute inset-0 z-[60] flex flex-col justify-end overflow-hidden"
          @click.stop="closeGenderSelectorSheet"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <!-- Frosted Dark Backdrop -->
          <div
            class="absolute inset-0 bg-black/45 transition-opacity"
            :style="{ opacity: genderSheetDragY > 0 ? Math.max(0.2, 1 - genderSheetDragY / 260) : undefined }"
          />

          <!-- Bottom Sheet Card (707 Swiss Architectural Monochrome, Sharp 0px Border Radius) -->
          <div
            @click.stop
            @touchstart.stop="handleGenderSheetTouchStart"
            @touchmove="handleGenderSheetTouchMove"
            @touchend.stop="handleGenderSheetTouchEnd"
            @touchcancel.stop="handleGenderSheetTouchEnd"
            class="apple-bottom-sheet-card relative z-10 w-full max-h-[85%] bg-white border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden"
            :class="isGenderSheetDragging ? 'transition-none' : 'transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]'"
            :style="{ transform: genderSheetDragY > 0 ? `translateY(${genderSheetDragY}px)` : undefined }"
            data-name="Gender Selector Bottom Sheet"
          >
            <!-- Sheet Header -->
            <div
              @mousedown="handleGenderHeaderMouseDown"
              class="shrink-0 bg-white border-b-[0.5px] border-black select-none touch-none cursor-grab active:cursor-grabbing"
            >
              <div class="px-[20px] pt-[24px] pb-[14px] flex items-center justify-between">
                <span class="font-707 font-medium text-[14px] leading-tight text-black tracking-normal uppercase">
                  SELECT GENDER
                </span>
                <button
                  type="button"
                  @click.stop="closeGenderSelectorSheet"
                  @mousedown.stop
                  class="font-707 text-[12px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0"
                >
                  CLOSE
                </button>
              </div>
            </div>

            <!-- Options List (Scrollable on constrained viewports) -->
            <div
              ref="genderListRef"
              @wheel.stop="handleGenderListWheel"
              @mousedown="handleGenderListMouseDown"
              class="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar flex flex-col pb-[max(32px,calc(16px+env(safe-area-inset-bottom)))] select-none"
              :class="isGenderListDragging ? 'cursor-grabbing' : 'cursor-grab'"
              style="-webkit-overflow-scrolling: touch;"
            >
              <button
                v-for="genderOpt in GOOGLE_GENDER_PRESETS"
                :key="genderOpt"
                type="button"
                @click.stop="selectGenderOption(genderOpt)"
                class="flex items-center justify-between shrink-0 h-[48px] px-[20px] border-b-[0.5px] border-[#f0f0f0] hover:bg-[#fafafa] transition-colors cursor-pointer select-none group rounded-none text-left border-x-0 border-t-0 w-full"
                :class="getCurrentGenderValue() === genderOpt ? 'bg-[#f7f7f7]' : 'bg-transparent'"
              >
                <span
                  class="font-707 text-[13px] leading-tight uppercase tracking-wide"
                  :class="getCurrentGenderValue() === genderOpt ? 'text-black font-medium' : 'text-neutral-900 group-hover:text-black'"
                >
                  {{ genderOpt }}
                </span>
                <span
                  v-if="getCurrentGenderValue() === genderOpt"
                  class="font-707 text-[11px] font-medium text-black uppercase tracking-wider"
                >
                  SELECTED
                </span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           LIVE QUEUE PASS — RE-JOIN QUEUE CONFIRMATION MODAL (Solid #F2F2F2, Pure Dark Scrim)
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="queueRejoinConfirmWidget"
          class="absolute inset-0 z-[65] flex flex-col justify-end overflow-hidden"
          @click.stop="queueRejoinConfirmWidget = null"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
          >
            <!-- Pure 707 Header Row: Title + Subtitle -->
            <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px]">
              <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight">
                RE-JOIN QUEUE?
              </h3>
              <p class="font-707 font-normal text-bodytext text-neutral-700">
                Confirm to receive a new live queue number using your existing registration details — no need to register again.
              </p>
            </div>

            <!-- Existing Registration Summary -->
            <div class="px-[24px] pb-[16px] flex flex-col gap-[12px]">
              <div class="grid grid-cols-2 gap-[14px] pt-[14px] border-t border-black/10">
                <div class="flex flex-col gap-[4px] min-w-0">
                  <span class="text-[10px] uppercase tracking-[0.06em] text-[#737373]">GUEST NAME</span>
                  <span class="text-[13px] font-medium uppercase text-black break-words leading-[1.35]">
                    {{ getGuestName(queueRejoinConfirmWidget) }}
                  </span>
                </div>
                <div class="flex flex-col gap-[4px] items-end text-right min-w-0">
                  <span class="text-[10px] uppercase tracking-[0.06em] text-[#737373]">ACCESS ID</span>
                  <span class="inline-flex items-center px-[7px] py-[3px] rounded-none bg-black text-white font-medium text-[11.5px] leading-none uppercase tracking-[0.05em] tabular-nums">
                    {{ getAccessId(queueRejoinConfirmWidget) }}
                  </span>
                </div>
              </div>

              <p
                v-if="activeQueueWishlistTotal > 0"
                class="font-707 font-normal text-[12px] leading-[17px] text-[#0D72CB]"
              >
                Your saved wishlist ({{ activeQueueWishlistTotal }} {{ activeQueueWishlistTotal === 1 ? 'item' : 'items' }}) will stay attached to your new queue number.
              </p>
            </div>

            <!-- 707 Padded Dual Button Stack -->
            <div
              class="px-[24px] pt-[8px] shrink-0 w-full bg-transparent flex flex-col gap-[8px]"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <button
                type="button"
                @click.stop="confirmRejoinQueue()"
                class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[8px] font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer border-0 outline-none shadow-none transition-all"
              >
                <RefreshCw class="size-[15px] stroke-[2]" />
                <span>YES, RE-JOIN QUEUE</span>
              </button>
              <button
                type="button"
                @click.stop="queueRejoinConfirmWidget = null"
                class="w-full h-[48px] px-[16px] py-[12px] rounded-none bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5 flex items-center justify-center font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer outline-none shadow-none transition-all"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           LIVE QUEUE PASS — QUEUE STATUS DETAIL BOTTOM SHEET (Solid #F2F2F2, Pure Dark Scrim)
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="queueStatusInfoWidget"
          class="absolute inset-0 z-[65] flex flex-col justify-end overflow-hidden"
          @click.stop="queueStatusInfoWidget = null"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full max-h-[84%] bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
          >
            <!-- Minimal Modal Top Bar (Current Status Title + Top-Aligned CLOSE for Multi-Line Safety) -->
            <div class="shrink-0 bg-[#f2f2f2] px-[24px] pt-[30px] pb-[12px] flex items-start justify-between gap-[16px] select-none">
              <span class="font-707 font-medium text-[17px] leading-[22px] text-black uppercase tracking-tight break-words">
                {{ getQueuePhaseCopy(queueStatusInfoWidget).headline }}
              </span>
              <button
                type="button"
                @click.stop="queueStatusInfoWidget = null"
                class="font-707 text-[12px] leading-[22px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0 shrink-0"
              >
                CLOSE
              </button>
            </div>

            <!-- Airy Status Detail Body (Copy ONLY for Current Status + Animated Progressive Stage Bar) -->
            <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-[24px] pt-[4px] pb-[44px] flex flex-col gap-[32px] bg-[#f2f2f2]">
              <p class="font-707 font-normal text-[13.5px] leading-[21px] text-[#595959]">
                <template v-if="getQueueStatus(queueStatusInfoWidget).kind === 'completed'">
                  Your engraving order is complete. Thank you for visiting!
                </template>
                <template v-else-if="getQueueStatus(queueStatusInfoWidget).kind === 'dropoff' && getQueueStatus(queueStatusInfoWidget).isSelfLine">
                  Show this QR code to the line host at the engraving entrance to enter the line and get your queue number.
                </template>
                <template v-else-if="getQueueStatus(queueStatusInfoWidget).kind === 'dropoff'">
                  Present this QR code to the engraver when dropping off your item. Scanning it starts your engraving queue.
                </template>
                <template v-else-if="getQueueStatus(queueStatusInfoWidget).isEngravingNow && getQueueStatus(queueStatusInfoWidget).isSelfLine">
                  Keep your order screen open for the engraver. Slide to complete once your item is finished.
                </template>
                <template v-else-if="getQueueStatus(queueStatusInfoWidget).isEngravingNow">
                  Your item is on the engraving station right now. Feel free to stay nearby — we’ll switch this pass to your Pickup QR as soon as it finishes.
                </template>
                <template v-else-if="getQueueStatus(queueStatusInfoWidget).kind === 'ready_pickup'">
                  Your item is finished and ready for pickup. Show this QR at the counter to collect.
                </template>
                <template v-else-if="getQueueStatus(queueStatusInfoWidget).kind === 'calling'">
                  {{ queueStatusInfoWidget?.props?.queueStyle === 'stay_in_line'
                    ? 'Your number is being called. Step forward to the counter and show your QR.'
                    : 'Your number is being called. Walk up to the counter and show your QR.' }}
                </template>
                <template v-else-if="getQueueStatus(queueStatusInfoWidget).kind === 'yellow'">
                  {{ queueStatusInfoWidget?.props?.queueStyle === 'stay_in_line'
                    ? 'Only a few guests remain ahead of you. Keep your QR and wishlist ready.'
                    : 'Only a few guests remain ahead of you. Start heading back toward the booth.' }}
                </template>
                <template v-else-if="getQueueStatus(queueStatusInfoWidget).kind === 'red' || getQueueStatus(queueStatusInfoWidget).kind === 'black'">
                  Your turn window has passed. Re-generate a fresh number or check with staff.
                </template>
                <template v-else>
                  {{ getQueueStatus(queueStatusInfoWidget).isSelfLine
                    ? 'You are in the engraving line. When you reach the engraver, tap "Show Order to Engraver" to start.'
                    : (getQueueStatus(queueStatusInfoWidget).isServiceQueue
                      ? 'Your item is queued for engraving — feel free to explore while this pass tracks live workshop progress.'
                      : (queueStatusInfoWidget?.props?.queueStyle === 'stay_in_line'
                          ? 'Please remain in the queue line — this pass updates live as the queue moves.'
                          : 'Feel free to explore around — this pass updates live as the queue moves.')) }}
                </template>
              </p>

              <!-- Animated 3-Stage Progressive Waiting Bar -->
              <div class="flex flex-col py-[4px]">
                <div class="grid grid-cols-3 gap-[8px] w-full">
                  <!-- Stage 1: In Queue / Drop-Off -->
                  <div class="flex flex-col gap-[10px]">
                    <div class="relative h-[4px] w-full bg-black/10 rounded-none overflow-hidden">
                      <div
                        class="relative h-full rounded-none transition-all duration-500 ease-out overflow-hidden"
                        :style="{
                          width: getQueueStatus(queueStatusInfoWidget).kind === 'dropoff'
                            ? '40%'
                            : (getQueueStatus(queueStatusInfoWidget).kind === 'green'
                                ? `${Math.max(28, Math.min(92, getQueueStatus(queueStatusInfoWidget).progressPercent))}%`
                                : '100%'),
                          backgroundColor: '#0D72CB'
                        }"
                      >
                        <span
                          v-if="getQueueStatus(queueStatusInfoWidget).kind === 'green' || getQueueStatus(queueStatusInfoWidget).kind === 'dropoff'"
                          class="queue-bar-shimmer absolute inset-y-0 w-[55%] pointer-events-none"
                        />
                      </div>
                    </div>
                    <span
                      class="font-707 text-[10px] leading-none uppercase tracking-[0.06em]"
                      :class="(getQueueStatus(queueStatusInfoWidget).kind === 'green' || getQueueStatus(queueStatusInfoWidget).kind === 'dropoff') ? 'font-medium text-[#0D72CB]' : 'font-normal text-[#737373]'"
                    >
                      {{ getQueueStatus(queueStatusInfoWidget).kind === 'dropoff' ? 'DROP-OFF QR' : 'IN QUEUE' }}
                    </span>
                  </div>

                  <!-- Stage 2: Almost Ready / Now Engraving -->
                  <div class="flex flex-col gap-[10px]">
                    <div class="relative h-[4px] w-full bg-black/10 rounded-none overflow-hidden">
                      <div
                        class="relative h-full rounded-none transition-all duration-500 ease-out overflow-hidden"
                        :style="{
                          width: (getQueueStatus(queueStatusInfoWidget).kind === 'green' || getQueueStatus(queueStatusInfoWidget).kind === 'dropoff')
                            ? '0%'
                            : (getQueueStatus(queueStatusInfoWidget).kind === 'yellow' ? '68%' : '100%'),
                          backgroundColor: getQueueStatus(queueStatusInfoWidget).kind === 'yellow' && getQueueStatus(queueStatusInfoWidget).isEngravingNow ? '#8f7c50' : '#0D72CB'
                        }"
                      >
                        <span
                          v-if="getQueueStatus(queueStatusInfoWidget).kind === 'yellow'"
                          class="queue-bar-shimmer absolute inset-y-0 w-[55%] pointer-events-none"
                        />
                      </div>
                    </div>
                    <span
                      class="font-707 text-[10px] leading-none uppercase tracking-[0.06em] text-center"
                      :class="getQueueStatus(queueStatusInfoWidget).kind === 'yellow'
                        ? (getQueueStatus(queueStatusInfoWidget).isEngravingNow ? 'font-medium text-[#8f7c50]' : 'font-medium text-[#0D72CB]')
                        : 'font-normal text-[#737373]'"
                    >
                      {{ getQueueStatus(queueStatusInfoWidget).isEngravingNow || getQueueStatus(queueStatusInfoWidget).isServiceQueue ? 'NOW ENGRAVING' : 'ALMOST READY' }}
                    </span>
                  </div>

                  <!-- Stage 3: Your Turn / Pickup Ready / Expired -->
                  <div class="flex flex-col gap-[10px]">
                    <div class="relative h-[4px] w-full bg-black/10 rounded-none overflow-hidden">
                      <div
                        class="relative h-full rounded-none transition-all duration-500 ease-out overflow-hidden"
                        :style="{
                          width: ['calling', 'ready_pickup', 'red', 'black'].includes(getQueueStatus(queueStatusInfoWidget).kind)
                            ? '100%'
                            : '0%',
                          backgroundColor: '#0D72CB'
                        }"
                      >
                        <span
                          v-if="getQueueStatus(queueStatusInfoWidget).kind === 'calling' || getQueueStatus(queueStatusInfoWidget).kind === 'ready_pickup'"
                          class="queue-bar-shimmer absolute inset-y-0 w-[55%] pointer-events-none"
                        />
                      </div>
                    </div>
                    <span
                      class="font-707 text-[10px] leading-none uppercase tracking-[0.06em] text-right"
                      :class="(getQueueStatus(queueStatusInfoWidget).kind === 'calling' || getQueueStatus(queueStatusInfoWidget).kind === 'ready_pickup')
                        ? 'font-medium text-[#0D72CB]'
                        : ((getQueueStatus(queueStatusInfoWidget).kind === 'red' || getQueueStatus(queueStatusInfoWidget).kind === 'black')
                            ? 'font-medium text-[#9b0707]'
                            : 'font-normal text-[#737373]')"
                    >
                      {{
                        (getQueueStatus(queueStatusInfoWidget).kind === 'red' || getQueueStatus(queueStatusInfoWidget).kind === 'black')
                          ? 'EXPIRED'
                          : (getQueueStatus(queueStatusInfoWidget).kind === 'ready_pickup' ? 'PICKUP QR' : 'YOUR TURN')
                      }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Live Snapshot Row (Hidden on Drop-Off before queue number is issued) -->
              <div
                v-if="getQueueStatus(queueStatusInfoWidget).kind !== 'dropoff' && getQueueStatus(queueStatusInfoWidget).myNumber > 0"
                class="grid grid-cols-3 gap-[12px] pt-[24px] border-t border-black/10"
              >
                <div class="flex flex-col gap-[6px]">
                  <span class="text-[10px] uppercase tracking-[0.06em] text-[#737373]">YOUR NUMBER</span>
                  <span class="font-medium text-[18px] leading-none text-black tabular-nums">
                    #{{ String(getQueueStatus(queueStatusInfoWidget).myNumber).padStart(3, '0') }}
                  </span>
                </div>
                <div class="flex flex-col gap-[6px]">
                  <span class="text-[10px] uppercase tracking-[0.06em] text-[#737373]">NOW CALLING</span>
                  <span class="font-medium text-[18px] leading-none text-black tabular-nums">
                    #{{ String(getQueueStatus(queueStatusInfoWidget).serving).padStart(3, '0') }}
                  </span>
                </div>
                <div class="flex flex-col gap-[6px] items-end text-right">
                  <span class="text-[10px] uppercase tracking-[0.06em] text-[#737373]">AHEAD</span>
                  <span class="font-medium text-[18px] leading-none text-[#0D72CB] tabular-nums">
                    {{ getQueueStatus(queueStatusInfoWidget).aheadDisplay }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           STANDARD E-PASS — SAVE PASS ACTION SHEET (Apple / Google Wallet + PDF)
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="savePassSheetWidget"
          class="absolute inset-0 z-[70] flex flex-col justify-end overflow-hidden"
          @click.stop="savePassSheetWidget = null"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
          >
            <!-- Pure 707 Header Row: Title + Subtitle -->
            <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px]">
              <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight">
                SAVE YOUR PASS
              </h3>
              <p class="font-707 font-normal text-bodytext text-neutral-700">
                Choose how you'd like to keep your pass for entry.
              </p>
            </div>

            <!-- 707 Padded Dual Button Stack (Matches Native 707 Modal Actions) -->
            <div
              class="px-[24px] pt-[8px] shrink-0 w-full bg-transparent flex flex-col gap-[8px]"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <!-- Option 1: Apple Wallet / Google Wallet (Device-matched) -->
              <button
                v-if="showAppleWalletButton || showGoogleWalletButton"
                type="button"
                :disabled="showGoogleWalletButton && isOpeningGoogleWallet"
                @click.stop="handleWalletLinkClick(showAppleWalletButton ? 'apple' : 'google')"
                class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center gap-[8px] font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer border-0 outline-none shadow-none transition-all disabled:opacity-50"
              >
                <WalletBrandIcon
                  :provider="showAppleWalletButton ? 'apple' : 'google'"
                  class="w-[19px] h-[15px] shrink-0"
                />
                <span>
                  {{
                    showGoogleWalletButton && isOpeningGoogleWallet
                      ? 'OPENING GOOGLE WALLET…'
                      : (showAppleWalletButton ? 'ADD TO APPLE WALLET' : 'ADD TO GOOGLE WALLET')
                  }}
                </span>
              </button>

              <!-- Option 2: Download PDF Pass -->
              <button
                type="button"
                :disabled="isDownloadingPass"
                @click.stop="downloadPass(savePassSheetWidget)"
                class="w-full h-[48px] px-[16px] py-[12px] rounded-none bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5 flex items-center justify-center gap-[8px] font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer outline-none shadow-none transition-all disabled:opacity-45"
              >
                <Loader2 v-if="passDownloadStatus === 'preparing'" class="size-[15px] shrink-0 animate-spin" />
                <Check v-else-if="passDownloadStatus === 'ready'" class="size-[15px] shrink-0 stroke-[2.2]" />
                <Download v-else class="size-[15px] shrink-0 stroke-[1.85]" />
                <span>
                  <template v-if="passDownloadStatus === 'preparing'">PREPARING PDF PASS…</template>
                  <template v-else-if="passDownloadStatus === 'ready'">TICKET DOWNLOADED</template>
                  <template v-else>DOWNLOAD PDF PASS</template>
                </span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           LIVE QUEUE PASS — PASS & QR DETAILS BOTTOM SHEET (Solid #F2F2F2, Pure Dark Scrim)
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="queuePassDetailsWidget"
          class="absolute inset-0 z-[65] flex flex-col justify-end overflow-hidden"
          @click.stop="queuePassDetailsWidget = null"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full max-h-[90%] bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
          >
            <!-- Sheet Header (Guest Class + Queue #042 Label + CLOSE, No Divider Line) -->
            <div class="shrink-0 bg-[#f2f2f2] px-[24px] pt-[26px] pb-[18px] flex items-center justify-between select-none">
              <div class="inline-flex items-baseline gap-[8px]">
                <template v-if="getQueueStatus(queuePassDetailsWidget).kind === 'dropoff' || getQueueStatus(queuePassDetailsWidget).myNumber <= 0">
                  <span class="font-707 font-medium text-[14px] leading-tight text-black uppercase">
                    PASS DETAILS
                  </span>
                </template>
                <template v-else>
                  <span class="font-707 font-medium text-[14px] leading-tight text-black uppercase">
                    {{ getGuestType(queuePassDetailsWidget) }}
                  </span>
                  <span class="font-707 font-medium text-[13px] leading-tight text-[#0D72CB] tabular-nums">
                    #{{ String(getQueueStatus(queuePassDetailsWidget).myNumber).padStart(3, '0') }}
                  </span>
                </template>
              </div>
              <button
                type="button"
                @click.stop="queuePassDetailsWidget = null"
                class="font-707 text-[12px] font-medium uppercase text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0"
              >
                CLOSE
              </button>
            </div>

            <!-- Scrollable Pass Details Body (Centered QR + Code, Info Manifest Below) -->
            <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-[24px] pt-[8px] pb-[32px] flex flex-col gap-[26px] bg-[#f2f2f2]">
              <!-- Centered Scannable QR + Access ID Code Directly Beneath -->
              <div class="w-full flex flex-col items-center justify-center text-center pt-[4px] pb-[4px] gap-[14px]">
                <div class="size-[164px] shrink-0 flex items-center justify-center">
                  <template v-if="isLivePass">
                    <img v-if="livePass!.status === 'ready' && livePassQr" :src="livePassQr" :alt="`QR code for ${livePass!.code}`" class="size-full object-contain [image-rendering:pixelated]" />
                    <div v-else class="flex flex-col items-center justify-center gap-2">
                      <span class="size-5 rounded-full border-2 border-black/15 border-t-black animate-spin" />
                      <span class="text-[10px] text-neutral-500 uppercase">Issuing…</span>
                    </div>
                  </template>
                  <svg v-else class="size-full text-black" viewBox="0 0 100 100" fill="currentColor">
                    <rect x="6" y="6" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                    <rect x="15" y="15" width="10" height="10" />
                    <rect x="66" y="6" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                    <rect x="75" y="15" width="10" height="10" />
                    <rect x="6" y="66" width="28" height="28" fill="none" stroke="currentColor" stroke-width="5" />
                    <rect x="15" y="75" width="10" height="10" />
                    <rect x="42" y="8" width="6" height="6" />
                    <rect x="52" y="8" width="6" height="6" />
                    <rect x="42" y="20" width="6" height="12" />
                    <rect x="52" y="26" width="6" height="6" />
                    <rect x="8" y="42" width="6" height="6" />
                    <rect x="20" y="42" width="12" height="6" />
                    <rect x="38" y="40" width="8" height="8" />
                    <rect x="52" y="42" width="6" height="6" />
                    <rect x="66" y="42" width="12" height="6" />
                    <rect x="84" y="42" width="8" height="8" />
                    <rect x="8" y="54" width="18" height="6" />
                    <rect x="32" y="52" width="6" height="12" />
                    <rect x="44" y="54" width="14" height="6" />
                    <rect x="64" y="54" width="8" height="14" />
                    <rect x="78" y="54" width="14" height="6" />
                    <rect x="42" y="66" width="6" height="8" />
                    <rect x="52" y="68" width="6" height="6" />
                    <rect x="78" y="66" width="6" height="14" />
                    <rect x="42" y="80" width="16" height="6" />
                    <rect x="64" y="80" width="8" height="12" />
                    <rect x="86" y="84" width="6" height="8" />
                  </svg>
                </div>

                <div class="flex flex-col items-center gap-[4px]">
                  <span class="text-[10px] uppercase text-[#737373]">
                    {{ copiedAccessId ? 'COPIED ACCESS ID' : 'ACCESS ID' }}
                  </span>
                  <button
                    type="button"
                    @click.stop="copyAccessId(getAccessId(queuePassDetailsWidget))"
                    class="inline-flex items-center justify-center gap-[8px] bg-transparent border-0 p-0 text-[22px] leading-[26px] font-medium uppercase text-black tabular-nums cursor-pointer"
                  >
                    <span>{{ getAccessId(queuePassDetailsWidget) }}</span>
                    <Check v-if="copiedAccessId" class="size-[16px] text-[#0D72CB] shrink-0" />
                    <Copy v-else class="size-[15px] opacity-45 shrink-0" />
                  </button>
                </div>
              </div>

              <!-- Info Manifest: Guest Name above Venue & Contact + Access Valid For -->
              <div class="flex flex-col gap-[20px] pt-[22px] border-t border-black/10">
                <div class="flex flex-col gap-[4px] min-w-0">
                  <span class="text-[10px] uppercase text-[#737373]">GUEST NAME</span>
                  <span class="text-[13px] font-medium leading-[1.35] uppercase text-black break-words">
                    {{ getGuestName(queuePassDetailsWidget) }}
                  </span>
                </div>

                <div class="grid grid-cols-2 gap-x-[20px] gap-y-[18px]">
                  <div
                    v-for="item in getPassManifestSplit(queuePassDetailsWidget).primary.filter(i => i.key !== 'access_id')"
                    :key="`qpd-${item.key}`"
                    class="flex flex-col gap-[4px] min-w-0"
                    :class="item.spanFull ? 'col-span-2' : 'col-span-1'"
                  >
                    <span class="text-[10px] uppercase text-[#737373] truncate">{{ item.label }}</span>
                    <span
                      class="text-[13px] font-medium leading-[1.35] text-black tabular-nums"
                      :class="item.lowercase ? 'lowercase break-all' : 'uppercase break-words'"
                    >{{ item.value }}</span>
                  </div>
                </div>

                <div v-if="hasBookedTimeSlots(queuePassDetailsWidget) || getValidForSessions(queuePassDetailsWidget).length > 0" class="flex flex-col gap-[8px] pt-[20px] border-t border-black/10">
                  <span class="text-[10px] uppercase text-[#737373]">{{ activeGuestLocale === 'id' ? 'JADWAL KUNJUNGAN' : 'ACCESS VALID FOR' }}</span>
                  <template v-if="hasBookedTimeSlots(queuePassDetailsWidget)">
                    <button
                      type="button"
                      @click.stop="openPassBookedArrivalsModal(queuePassDetailsWidget)"
                      class="w-full h-[40px] px-[12px] rounded-none border-[0.5px] border-solid border-black/35 hover:border-black bg-transparent text-black font-707 font-medium text-[11.5px] uppercase tracking-[0.05em] flex items-center justify-between gap-[8px] cursor-pointer transition-colors"
                    >
                      <span class="truncate">
                        {{ activeGuestLocale === 'id'
                          ? `JADWAL KUNJUNGAN (${getBookedTimeSlotCount(queuePassDetailsWidget)})`
                          : `BOOKED ARRIVALS (${getBookedTimeSlotCount(queuePassDetailsWidget)})` }}
                      </span>
                      <ChevronRight class="size-[14px] stroke-[2] shrink-0 text-black/65" />
                    </button>
                  </template>
                  <template v-else>
                    <div v-for="(sItem, sIdx) in getValidForSessions(queuePassDetailsWidget)" :key="`qpds-${sIdx}`" class="flex flex-col gap-[4px]">
                      <span class="text-[13px] font-medium leading-[1.35] uppercase text-black break-words">{{ sItem.label }}</span>
                      <span v-if="sItem.sublabel" class="text-[11.5px] leading-[1.35] uppercase text-[#737373] tabular-nums">{{ sItem.sublabel }}</span>
                    </div>
                  </template>
                </div>

                <!-- Live Pass Share Link (when issued on live page) -->
                <div
                  v-if="!(isLivePass && livePass!.waitlisted) && isLivePass && livePass!.passUrl"
                  class="flex items-center pt-[18px] border-t border-black/10"
                >
                  <button
                    type="button"
                    @click.stop="copyLivePassLink(livePass!.passUrl!)"
                    class="inline-flex items-center gap-[5px] bg-transparent border-0 py-[2px] px-0 font-707 font-normal text-[11.5px] leading-[16px] text-[#595959] hover:text-black transition-colors cursor-pointer select-none"
                  >
                    <Check v-if="copiedPassLink" class="size-[13px] text-[#0D72CB] stroke-[2.2]" />
                    <Link2 v-else class="size-[13px] stroke-[1.8]" />
                    <span class="underline underline-offset-[3px]">{{ copiedPassLink ? 'Link copied' : 'Copy pass link' }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Unified Save Pass Footer CTA (Opens Wallet / PDF Sheet just like Standard E-Pass) -->
            <button
              v-if="!(isLivePass && livePass!.waitlisted)"
              type="button"
              :disabled="isDownloadingPass"
              @click.stop="triggerPassSaveAction(queuePassDetailsWidget, true)"
              :style="isLivePage ? { minHeight: 'calc(58px + env(safe-area-inset-bottom, 0px))', paddingBottom: 'env(safe-area-inset-bottom, 0px)' } : undefined"
              class="w-full h-[58px] shrink-0 rounded-none bg-black hover:bg-[#1f1f1f] text-white font-707 font-medium text-[13px] uppercase flex items-center justify-center gap-[8px] cursor-pointer border-0 transition-colors"
            >
              <Loader2 v-if="passDownloadStatus === 'preparing'" class="size-[15px] animate-spin" />
              <Check v-else-if="passDownloadStatus === 'ready'" class="size-[15px] stroke-[2.25]" />
              <Download v-else class="size-[15px] stroke-[1.9]" />
              <span>{{ passDownloadStatus === 'preparing' ? 'PREPARING TICKET…' : (passDownloadStatus === 'ready' ? 'TICKET READY' : 'SAVE E-PASS') }}</span>
            </button>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           ENGRAVING LINE — PRE-OPEN CONFIRMATION SHEET ("ONLY SHOW TO ENGRAVER")
           Matches 707 Modal Language: Solid #F2F2F2, rounded-t-[20px], Bare Animated SVG Icon, Flush Black CTA
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="engraverOpenConfirmWidget"
          data-testid="engraver-open-confirm"
          class="absolute inset-0 z-[75] flex flex-col justify-end overflow-hidden"
          @click.stop="engraverOpenConfirmWidget = null"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
          >
            <!-- Top Row: Bare Animated Icon (No Container) + NOT YET -->
            <div class="shrink-0 px-[24px] pt-[32px] pb-[12px] flex items-start justify-between gap-[16px] select-none">
              <svg
                class="engraver-alert-icon size-[34px] text-black shrink-0 overflow-visible"
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
              >
                <circle class="engraver-ring-echo" cx="18" cy="18" r="15" stroke="currentColor" stroke-width="1.25" />
                <circle class="engraver-ring-draw" cx="18" cy="18" r="15" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
                <path class="engraver-stem-drop" d="M18 10.5V19.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <circle class="engraver-dot-pop" cx="18" cy="24.5" r="1.35" fill="currentColor" />
              </svg>
              <button
                type="button"
                @click.stop="engraverOpenConfirmWidget = null"
                class="font-707 text-[12px] leading-[22px] font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0 shrink-0"
              >
                NOT YET
              </button>
            </div>

            <!-- Left-Aligned 707 Copy -->
            <div class="px-[24px] pt-[2px] pb-[18px] flex flex-col gap-[6px]">
              <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight">
                ONLY SHOW TO ENGRAVER
              </h3>
              <p class="font-707 font-normal text-bodytext text-neutral-700">
                Only open your order when you are right in front of the engraver. Opening it will start your engraving session.
              </p>
            </div>

            <!-- Slide-to-Open Bar (707 Modal Footer Padding) -->
            <div
              class="shrink-0 px-[24px] pt-[8px] bg-transparent"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <div
                ref="slideOpenTrackRef"
                data-testid="engraver-slide-open"
                class="slide-pill-track relative w-full h-[56px] rounded-full border overflow-hidden select-none touch-none flex items-center justify-center"
                :class="slideOpenProgress >= 0.85 ? 'is-confirmed border-[#0D72CB]/80' : 'bg-black/[0.08] border-black/[0.1]'"
              >
                <!-- Base Black Fill Following Handle Smoothly -->
                <div
                  class="absolute inset-y-0 left-0 bg-black pointer-events-none transition-[width] ease-out"
                  :class="isDraggingSlideOpen ? 'duration-0' : 'duration-300'"
                  :style="{
                    width: slideOpenProgress >= 0.85
                      ? '100%'
                      : (slideOpenProgress > 0 ? `${Math.round(slideOpenTranslatePx + 52)}px` : '0px')
                  }"
                />

                <!-- Liquid 707 Blue (#0D72CB) Bloom Sweeping Elegantly Over Black -->
                <div
                  class="slide-blue-bloom absolute inset-0 pointer-events-none"
                  :class="slideOpenProgress >= 0.85 ? 'is-active' : ''"
                >
                  <span class="slide-blue-sheen absolute inset-y-0 w-[55%] pointer-events-none" />
                </div>

                <!-- Centered Animated SVG Stroke-Draw Checkmark (Dead-Center in Pill) -->
                <span
                  class="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                  :class="slideOpenProgress >= 0.85 ? 'slide-check-wrap is-active' : 'slide-check-wrap'"
                >
                  <svg class="size-[24px] text-white overflow-visible" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      class="slide-check-path"
                      d="M5.5 12.5L10.2 17.2L18.8 7.8"
                      stroke="currentColor"
                      stroke-width="2.4"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </span>

                <!-- Track Prompt Label -->
                <span
                  class="relative z-10 font-707 text-[12px] font-medium uppercase tracking-[0.05em] pointer-events-none pl-[44px] pr-[16px] text-center transition-opacity duration-200 text-black/70"
                  :style="{ opacity: slideOpenProgress >= 0.85 ? 0 : Math.max(0.12, 1 - slideOpenProgress * 1.45) }"
                >
                  SLIDE TO OPEN FOR ENGRAVER
                </span>

                <!-- Draggable Circular Handle (Melts Out Cleanly Into the Blue Bloom) -->
                <button
                  type="button"
                  @pointerdown.stop.prevent="onSlideOpenPointerDown"
                  aria-label="Slide to open for engraver"
                  class="absolute left-[4px] top-[4px] z-20 size-[48px] rounded-full bg-black text-white shadow-[0_4px_14px_rgba(0,0,0,0.22)] flex items-center justify-center border-0 cursor-grab active:cursor-grabbing touch-none transition-[transform,opacity] ease-out"
                  :class="[
                    isDraggingSlideOpen ? 'duration-0' : 'duration-300',
                    slideOpenProgress >= 0.85 ? 'opacity-0 scale-75 pointer-events-none' : (isDraggingSlideOpen ? 'scale-[1.03]' : 'opacity-100')
                  ]"
                  :style="{ transform: `translateX(${slideOpenTranslatePx}px)` }"
                >
                  <ChevronRight class="size-[22px] stroke-[2.2]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           ENGRAVING LINE (SELF-COMPLETE) — SHOW ORDER TO ENGRAVER MODAL + SLIDE TO COMPLETE
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="engraverOrderModalWidget"
          data-testid="engraver-order-modal"
          class="absolute inset-0 z-[70] flex flex-col justify-end overflow-hidden"
          @click.stop="requestCloseEngraverOrderModal"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full max-h-[94%] bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
          >
            <!-- Top Header: Queue # + NOW ENGRAVING Status + Protected BACK (Same Baseline & 12px Font Size) -->
            <div class="shrink-0 bg-[#f2f2f2] px-[24px] pt-[26px] pb-[16px] flex items-baseline justify-between gap-[12px] border-b border-black/[0.08] select-none">
              <div class="flex items-baseline gap-[10px] min-w-0">
                <span
                  v-if="getQueueStatus(engraverOrderModalWidget).myNumber > 0"
                  class="font-707 font-medium text-[22px] leading-none text-black tabular-nums shrink-0"
                >
                  #{{ String(getQueueStatus(engraverOrderModalWidget).myNumber).padStart(3, '0') }}
                </span>
                <span class="inline-flex items-center gap-[6px] font-707 text-[12px] leading-none font-medium uppercase tracking-wider text-[#8f7c50] shrink-0">
                  <span class="size-[6px] rounded-full bg-[#8f7c50] animate-pulse shrink-0" />
                  <span>NOW ENGRAVING</span>
                </span>
              </div>
              <button
                type="button"
                @click.stop="requestCloseEngraverOrderModal"
                class="font-707 text-[12px] leading-none font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-0 bg-transparent p-0 shrink-0"
              >
                BACK
              </button>
            </div>

            <!-- Scrollable Large Engraver View (Borderless 707 Hairlines, Zero Clipping on Script Fonts) -->
            <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-[24px] pt-[20px] pb-[32px] flex flex-col gap-[20px] bg-[#f2f2f2]">
              <div class="flex items-baseline justify-between gap-[12px]">
                <div class="flex flex-col gap-[3px] min-w-0">
                  <span class="text-[10px] uppercase tracking-[0.06em] text-[#737373]">GUEST NAME</span>
                  <span class="text-[15px] font-medium uppercase text-black break-words">
                    {{ getGuestName(engraverOrderModalWidget) }}
                  </span>
                </div>
                <span class="text-[11px] font-medium uppercase text-[#737373] tabular-nums shrink-0">
                  {{ getAccessId(engraverOrderModalWidget) }}
                </span>
              </div>

              <div class="flex flex-col divide-y-[0.5px] divide-black/15 border-t border-black/10 overflow-visible">
                <div
                  v-for="(eItem, eIdx) in displayQueueEngravingItems"
                  :key="`engraver-modal-${eItem.id}-${eIdx}`"
                  class="w-full py-[20px] flex flex-col gap-[10px] overflow-visible"
                >
                  <div class="flex items-center justify-between gap-[10px]">
                    <span class="text-[10px] font-medium uppercase tracking-[0.06em] text-[#737373]">
                      ITEM {{ eIdx + 1 }} OF {{ displayQueueEngravingItems.length }}
                    </span>
                    <span class="text-[10.5px] font-medium uppercase tracking-[0.05em] text-black">
                      {{ eItem.fontName }} · {{ eItem.text.length }} CHARS
                    </span>
                  </div>

                  <!-- Oversized Unclipped Authentic Font Preview for Engraver -->
                  <div class="w-full py-[4px] overflow-visible">
                    <span
                      class="text-black leading-[1.35] whitespace-normal break-words max-w-full inline-block py-[6px] px-[10px] -mx-[10px] -my-[6px] select-text"
                      :style="getEngraverModalFontStyle(eItem)"
                    >
                      {{ eItem.text }}
                    </span>
                  </div>

                  <div
                    v-if="eItem.note"
                    class="pt-[4px] flex flex-col gap-[2px]"
                  >
                    <span class="text-[10px] uppercase tracking-[0.06em] text-[#737373]">PRODUCT / NOTE</span>
                    <span class="text-[13.5px] font-medium leading-[1.4] text-black break-words">
                      {{ eItem.note }}
                    </span>
                  </div>
                </div>
              </div>

              <p class="text-[11.5px] leading-[17px] text-[#737373]">
                Show this screen directly to your engraver. Keep it open until your item is finished.
              </p>
            </div>

            <!-- Bottom Slide-to-Complete Bar (Prevents Accidental Taps While Engraver Reads Screen) -->
            <div
              class="shrink-0 bg-[#f2f2f2] px-[20px] pt-[14px] border-t border-black/[0.08]"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <div
                ref="slideDoneTrackRef"
                data-testid="engraver-slide-done"
                class="slide-pill-track relative w-full h-[56px] rounded-full border overflow-hidden select-none touch-none flex items-center justify-center"
                :class="(slideDoneProgress >= 0.85 || isCompletingEngraving) ? 'is-confirmed border-[#0D72CB]/80' : 'bg-black/[0.08] border-black/[0.1]'"
              >
                <!-- Base Black Fill Following Handle Smoothly -->
                <div
                  class="absolute inset-y-0 left-0 bg-black pointer-events-none transition-[width] ease-out"
                  :class="isDraggingSlideDone ? 'duration-0' : 'duration-300'"
                  :style="{
                    width: (slideDoneProgress >= 0.85 || isCompletingEngraving)
                      ? '100%'
                      : (slideDoneProgress > 0 ? `${Math.round(slideDoneTranslatePx + 52)}px` : '0px')
                  }"
                />

                <!-- Liquid 707 Blue (#0D72CB) Bloom Sweeping Elegantly Over Black -->
                <div
                  class="slide-blue-bloom absolute inset-0 pointer-events-none"
                  :class="(slideDoneProgress >= 0.85 || isCompletingEngraving) ? 'is-active' : ''"
                >
                  <span class="slide-blue-sheen absolute inset-y-0 w-[55%] pointer-events-none" />
                </div>

                <!-- Centered Animated SVG Stroke-Draw Checkmark / Spinner (Dead-Center in Pill) -->
                <span
                  class="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                  :class="(slideDoneProgress >= 0.85 || isCompletingEngraving) ? 'slide-check-wrap is-active' : 'slide-check-wrap'"
                >
                  <Loader2 v-if="isCompletingEngraving" class="size-[22px] animate-spin text-white" />
                  <svg v-else class="size-[24px] text-white overflow-visible" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      class="slide-check-path"
                      d="M5.5 12.5L10.2 17.2L18.8 7.8"
                      stroke="currentColor"
                      stroke-width="2.4"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </span>

                <!-- Track Prompt Label -->
                <span
                  class="relative z-10 font-707 text-[12px] font-medium uppercase tracking-[0.05em] pointer-events-none pl-[44px] pr-[16px] text-center transition-opacity duration-200 text-black/70"
                  :style="{ opacity: (slideDoneProgress >= 0.85 || isCompletingEngraving) ? 0 : Math.max(0.12, 1 - slideDoneProgress * 1.45) }"
                >
                  SLIDE WHEN ENGRAVING IS DONE
                </span>

                <!-- Draggable Circular Handle (Melts Out Cleanly Into the Blue Bloom) -->
                <button
                  type="button"
                  :disabled="isCompletingEngraving"
                  @pointerdown.stop.prevent="onSlideDonePointerDown"
                  aria-label="Slide when engraving is done"
                  class="absolute left-[4px] top-[4px] z-20 size-[48px] rounded-full bg-black text-white shadow-[0_4px_14px_rgba(0,0,0,0.22)] flex items-center justify-center border-0 cursor-grab active:cursor-grabbing touch-none transition-[transform,opacity] ease-out"
                  :class="[
                    isDraggingSlideDone ? 'duration-0' : 'duration-300',
                    (slideDoneProgress >= 0.85 || isCompletingEngraving) ? 'opacity-0 scale-75 pointer-events-none' : (isDraggingSlideDone ? 'scale-[1.03]' : 'opacity-100')
                  ]"
                  :style="{ transform: `translateX(${slideDoneTranslatePx}px)` }"
                >
                  <ChevronRight class="size-[22px] stroke-[2.2]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           ENGRAVING LINE — ACCIDENTAL CLOSE / BACK CONFIRMATION SHEET (707 Modal Style)
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="engraverCloseConfirmOpen"
          data-testid="engraver-close-confirm"
          class="absolute inset-0 z-[80] flex flex-col justify-end overflow-hidden"
          @click.stop="engraverCloseConfirmOpen = false"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <div class="absolute inset-0 bg-black/50 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full apple-frost-strong border-t border-white/60 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
          >
            <!-- Pure 707 Header Row: Title + Subtitle -->
            <div class="shrink-0 px-[24px] pt-[32px] pb-[16px] flex flex-col gap-[6px]">
              <h3 class="font-707 font-medium text-heading-h3 text-black uppercase tracking-tight">
                IS YOUR ORDER FINISHED?
              </h3>
              <p class="font-707 font-normal text-bodytext text-neutral-700">
                Do not close this screen if your item is still being engraved.
              </p>
            </div>

            <!-- 707 Padded Dual Button Stack (Matches Native 707 Modal Actions) -->
            <div
              class="px-[24px] pt-[8px] shrink-0 w-full bg-transparent flex flex-col gap-[8px]"
              :style="isLivePage ? { paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' } : { paddingBottom: '32px' }"
            >
              <button
                type="button"
                @click.stop="engraverCloseConfirmOpen = false"
                class="apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 w-full h-[48px] px-[16px] py-[12px] rounded-none flex items-center justify-center font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer border-0 outline-none shadow-none transition-all"
              >
                NO, STILL ENGRAVING
              </button>
              <button
                type="button"
                :disabled="isCompletingEngraving"
                @click.stop="completeEngravingOrder()"
                class="w-full h-[48px] px-[16px] py-[12px] rounded-none bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5 flex items-center justify-center gap-[8px] font-707 font-medium text-[13.5px] leading-[18px] tracking-normal uppercase cursor-pointer outline-none shadow-none transition-all disabled:opacity-45"
              >
                <Loader2 v-if="isCompletingEngraving" class="size-[15px] animate-spin" />
                <span>{{ isCompletingEngraving ? 'FINISHING…' : 'YES, ORDER FINISHED' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           LIVE QUEUE PASS — WISHLIST LIST MODAL (Solid #F2F2F2, Pure Dark Scrim, Edit on Right of Each Card)
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="apple-bottom-sheet">
        <div
          v-if="queueWishlistModalOpen"
          class="absolute inset-0 z-[65] flex flex-col justify-end overflow-hidden"
          @click.stop="queueWishlistModalOpen = false"
          @touchstart.stop
          @touchmove.stop
          @touchend.stop
        >
          <div class="absolute inset-0 bg-black/45 transition-opacity" />

          <div
            @click.stop
            class="apple-bottom-sheet-card relative z-10 w-full max-h-[85%] bg-[#f2f2f2] border-t border-black/10 text-black rounded-t-[20px] shadow-[0px_-10px_40px_rgba(0,0,0,0.16),0_-1px_3px_rgba(0,0,0,0.05)] flex flex-col overflow-hidden text-left font-707"
          >
            <!-- Sheet Header (Cashier-Ready Order Header on IT'S YOUR TURN; Wishlist Header While Waiting) -->
            <div class="shrink-0 bg-[#f2f2f2] px-[24px] pt-[26px] pb-[14px] flex items-baseline justify-between gap-[12px] select-none" :class="activeLiveQueuePassStatus?.kind === 'calling' ? 'border-b border-black/[0.08]' : ''">
              <div v-if="activeLiveQueuePassStatus?.kind === 'calling'" class="flex items-baseline gap-[10px] min-w-0">
                <span
                  v-if="activeLiveQueuePassStatus.myNumber > 0"
                  class="font-707 font-medium text-[22px] leading-none text-black tabular-nums shrink-0"
                >
                  #{{ String(activeLiveQueuePassStatus.myNumber).padStart(3, '0') }}
                </span>
                <span class="inline-flex items-center gap-[6px] font-707 text-[12px] leading-none font-medium uppercase tracking-wider text-[#0D72CB] shrink-0">
                  <span class="size-[6px] rounded-full bg-[#0D72CB] animate-pulse shrink-0" />
                  <span>READY TO ORDER ({{ activeQueueWishlistTotal }})</span>
                </span>
              </div>
              <span v-else class="font-707 font-medium text-[15px] leading-none text-black uppercase tracking-tight">
                MY WISHLIST ({{ activeQueueWishlistTotal }})
              </span>
              <button
                type="button"
                @click.stop="queueWishlistModalOpen = false"
                class="font-707 text-[12px] leading-none font-medium uppercase tracking-wider text-black hover:text-neutral-500 transition-colors cursor-pointer border-none bg-transparent p-0 m-0 shrink-0"
              >
                CLOSE
              </button>
            </div>

            <!-- Selected Menu List Cards (With EDIT Button Right-Aligned to CLOSE → Opens Menu Page on Item) -->
            <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-[24px] pt-[8px] pb-[32px] flex flex-col divide-y divide-black/10 bg-[#f2f2f2]">
              <div
                v-for="wEntry in activeQueueWishlist"
                :key="`wm-${wEntry.key}`"
                class="py-[14px] w-full flex items-center gap-[12px]"
              >
                <img
                  v-if="wEntry.imageUrl"
                  :src="wEntry.imageUrl"
                  :alt="wEntry.itemName"
                  class="size-[52px] aspect-square object-contain shrink-0"
                  :class="isQueueWishlistEntrySoldOut(wEntry) ? 'grayscale opacity-45' : ''"
                />

                <div class="flex-1 min-w-0 flex flex-col items-start text-left">
                  <span
                    class="font-707 font-medium text-[13px] leading-[17px] uppercase tracking-tight line-clamp-1"
                    :class="isQueueWishlistEntrySoldOut(wEntry) ? 'text-[#737373] line-through' : 'text-black'"
                  >
                    {{ wEntry.itemName }}
                  </span>
                  <span class="font-707 font-normal text-[11px] leading-[15px] uppercase text-[#737373] mt-[2px]">
                    {{ wEntry.variantLabel }}
                  </span>
                  <div class="mt-[4px] flex items-center gap-[8px]">
                    <span
                      v-if="isQueueWishlistEntrySoldOut(wEntry)"
                      class="inline-flex items-center gap-[4px] font-707 font-medium text-[10.5px] leading-[14px] text-[#9b0707]"
                    >
                      <span class="size-[4.5px] rounded-full bg-[#9b0707]" />
                      <span>Sold Out</span>
                    </span>
                    <template v-else>
                      <span class="font-707 font-medium text-[12px] leading-[15px] text-[#0D72CB] tabular-nums">
                        {{ wEntry.qty }}×
                      </span>
                      <span
                        v-if="wEntry.price"
                        class="font-707 font-normal text-[12px] leading-[15px] text-[#404040] tabular-nums"
                      >
                        {{ formatQueueWishlistLinePrice(wEntry.price, wEntry.qty) }}
                      </span>
                    </template>
                  </div>
                </div>

                <!-- Right-Side Edit Button Aligned Flush to CLOSE → Opens Menu Page Focused on This Item -->
                <button
                  type="button"
                  @click.stop="editWishlistEntryInMenu(wEntry)"
                  class="shrink-0 pl-[10px] pr-0 py-[6px] rounded-none border-0 bg-transparent font-707 font-medium text-[11.5px] leading-none uppercase tracking-[0.05em] text-[#0D72CB] text-right cursor-pointer transition-opacity hover:opacity-70"
                >
                  EDIT
                </button>
              </div>
            </div>

            <!-- Sticky Full-Width Add / Browse More CTA -->
            <button
              type="button"
              @click.stop="openMenuFromWishlistModal()"
              class="w-full h-[58px] shrink-0 rounded-none bg-black hover:bg-[#1f1f1f] text-white font-707 font-medium text-[13.5px] uppercase tracking-[0.06em] flex items-center justify-center cursor-pointer border-0 transition-colors"
            >
              BROWSE MENU
            </button>
          </div>
        </div>
      </Transition>

      <!-- ═══════════════════════════════════════════════════════════════════════
           LIVE QUEUE PASS — FULL-SCREEN MENU CATALOG OVERLAY (Slides Up From Bottom / Down on Close)
           ═══════════════════════════════════════════════════════════════════════ -->
      <Transition name="menu-overlay-slide">
        <div
          v-if="queuePassMenuOverlayOpen && campaignMenuCatalogWidget"
          class="absolute inset-0 z-[65] flex flex-col bg-[#f2f2f2] text-black overflow-hidden font-707 will-change-transform pt-[32px]"
          :style="isLivePage ? { paddingTop: 'calc(32px + env(safe-area-inset-top, 0px))' } : undefined"
          @click.stop
          @touchstart.stop
        >
          <!-- Embedded Exact Campaign MenuCatalogWidget (No Top Bar, No Redundant Wishlist Button) -->
          <div class="flex-1 min-h-0 flex flex-col relative overflow-hidden">
            <MenuCatalogWidget
              ref="queueOverlayMenuRef"
              :widget-props="campaignMenuCatalogWidget.props"
              :is-selected="false"
              :project-id="submissionPageId || editorStore.currentProjectId || ''"
              :is-live="isLivePage || isPreviewModal"
              :initial-wishlist="activeQueueWishlist"
              :focused-item-id="overlayFocusedItemId"
              :hide-wishlist-trigger="true"
              overlay-action-label="DONE"
              @selection-change="handleOverlayMenuSelectionChange"
              @continue="handleOverlayMenuContinue"
            />

            <!-- Overlay Sticky Bottom Action Bar: Wishlist ON (Turntable Split Stepper / Grid DONE) · Catalog Only (Clean Full-Width BACK TO QUEUE) -->
            <div
              v-if="campaignWishlistEnabled && !overlayMenuHasOpenModal && campaignMenuCatalogWidget.props?.layoutMode !== 'grid'"
              class="absolute bottom-0 inset-x-0 z-30 w-full h-[60px] flex items-stretch rounded-none overflow-hidden"
            >
              <!-- Left: Direct Thumb-Friendly Quantity Selector (− qty +) or + ADD / SOLD OUT -->
              <div class="w-[164px] shrink-0 h-full bg-[#f2f2f2] border-t border-r border-black/15 flex items-stretch select-none">
                <div
                  v-if="overlayMenuActiveSoldOut"
                  class="w-full h-full flex items-center justify-center font-707 font-medium text-[11.5px] uppercase tracking-[0.06em] text-[#737373]"
                >
                  SOLD OUT
                </div>
                <button
                  v-else-if="overlayMenuActiveQty === 0"
                  type="button"
                  @click.stop="incrementOverlayActiveQty()"
                  class="w-full h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center gap-[6px] font-707 font-medium text-[13.5px] leading-none uppercase tracking-[0.06em] cursor-pointer transition-colors border-0"
                  aria-label="Add item to wishlist"
                >
                  <Plus class="size-[16px] stroke-[2.2]" />
                  <span>ADD</span>
                </button>
                <div
                  v-else
                  class="w-full h-full flex items-stretch"
                >
                  <button
                    type="button"
                    @click.stop="decrementOverlayActiveQty()"
                    class="w-[56px] h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0"
                    aria-label="Decrease quantity"
                  >
                    <Minus class="size-[18px] stroke-[2]" />
                  </button>
                  <span class="flex-1 h-full flex items-center justify-center font-707 font-medium text-[17px] leading-none text-[#0D72CB] tabular-nums">
                    {{ overlayMenuActiveQty }}
                  </span>
                  <button
                    type="button"
                    @click.stop="incrementOverlayActiveQty()"
                    class="w-[56px] h-full rounded-none bg-transparent hover:bg-black/[0.05] active:bg-black/[0.09] text-black flex items-center justify-center cursor-pointer transition-colors border-0"
                    aria-label="Increase quantity"
                  >
                    <Plus class="size-[18px] stroke-[2]" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                @click.stop="saveAndCloseQueuePassMenuOverlay()"
                class="flex-1 h-full rounded-none bg-black hover:bg-[#1f1f1f] text-white font-707 font-medium text-[14px] uppercase tracking-[0.06em] flex items-center justify-center cursor-pointer border-0 transition-colors"
              >
                {{ overlayWishlistCount > 0 ? `DONE (${overlayWishlistCount})` : 'DONE' }}
              </button>
            </div>

            <button
              v-else-if="!overlayMenuHasOpenModal"
              type="button"
              @click.stop="saveAndCloseQueuePassMenuOverlay()"
              :style="isLivePage ? { minHeight: 'calc(60px + env(safe-area-inset-bottom, 0px))', paddingBottom: 'env(safe-area-inset-bottom, 0px)' } : undefined"
              class="absolute bottom-0 inset-x-0 z-30 w-full h-[60px] rounded-none bg-black hover:bg-[#1f1f1f] text-white font-707 font-medium text-[14px] uppercase tracking-[0.06em] flex items-center justify-center cursor-pointer border-0 transition-colors"
            >
              {{ campaignWishlistEnabled ? (overlayWishlistCount > 0 ? `DONE (${overlayWishlistCount})` : 'DONE') : 'BACK TO QUEUE' }}
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { clampLogoHeight, clampLogoVerticalPosition, logoImageWidth, TICKET_LOGO_HEIGHT } from './logoSize.ts';
import { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted, inject } from 'vue';
import QRCode from 'qrcode';
import { PLACES_KEY, PAUSED_ALERT_KEY, placeStatus, placeKey, configuredLimit, type PlaceStatus } from '../../services/places.ts';
import { LIVE_PASS_KEY, SESSIONS_ANSWER_KEY, WISHLIST_ANSWER_KEY, ENGRAVING_ANSWER_KEY, type PassSession, type PassWishlistItem, type PassEngravingItem } from './livePass.ts';
import { normalizeCtaAction, normalizeExternalUrl, resolveTargetPageIndex, resolveChoiceRouteOverride, DEFAULT_CHOICE_ROUTE_MODAL_PROPS } from './ctaActions.ts';
import { resolveUploadExtensions, formatUploadHelperSummary } from './uploadFieldConfig.ts';
import { responsiveImgAttrs, placeholderStyle, sizedUrl, isVideoUrl } from '../../services/responsiveImage.ts';
import { vIosAutoplay } from '../../utils/iosVideoAutoplay.ts';
import { isLightHex, isValidHex, normalizeHex } from '../../utils/colorUtils.ts';
import { TICKET_CONTEXT_KEY, TICKET_SOURCE_KEY, TICKET_CANVAS, ticketFieldMeta, type TicketFieldKey } from './ticket/ticketFields.ts';
import { DEFAULT_TRACK_NOTICE, fillTrackNotice } from './trackNotice.ts';
import { defaultTicketPage } from './ticket/ticketDesign.ts';
import { isIosBrowser, deliverPdf } from './ticket/pdfDelivery.ts';
import { blackenLogo } from './ticket/blackLogo.ts';
import {
  resolveCampaignEventConfig,
  resolveEventSession,
  reconcileLivePassSessions,
  isDisclaimerChoiceWidget
} from '../../utils/eventDate.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { usePresenceStore } from '../../stores/presenceStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import FocusBlueSheenBorder from '../common/FocusBlueSheenBorder.vue';
import WalletBrandIcon from '../common/WalletBrandIcon.vue';
import CanvasCommentLayer from './CanvasCommentLayer.vue';
import AccessVerificationWidget, {
  type VerificationConfirmRequestPayload,
  type VerificationFallbackRequestPayload
} from './widgets/AccessVerificationWidget.vue';
import MenuCatalogWidget from './widgets/MenuCatalogWidget.vue';
import EngravingOrderWidget from './widgets/EngravingOrderWidget.vue';
import HeroSlideshowLayer from './widgets/HeroSlideshowLayer.vue';
import TimeSlotPickerWidget from './widgets/TimeSlotPickerWidget.vue';
import RulesBriefingWidget from './widgets/RulesBriefingWidget.vue';
import SlideConfirmButton from './widgets/SlideConfirmButton.vue';
import { parseTimeSlotOptionId, formatIsoDateShort, getTodayIsoInTz } from '../../../server/src/timeSlotHelpers.ts';
import { ENGRAVING_SAMPLE_ITEMS, resolveEngravingFont } from '../../utils/engravingDefaults.ts';
import VerificationOrbOverlay from './widgets/VerificationOrbOverlay.vue';
import { FIGMA_ASSETS } from '../../constants/figmaAssets.ts';
import { COUNTRY_CODES, type CountryCodeItem } from '../../constants/countryCodes.ts';
import { 
  SlidersHorizontal, 
  Copy, 
  Trash2, 
  Plus, 
  Minus, 
  Pencil, 
  Check, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  LayoutGrid,
  ArrowRight,
  Ticket,
  Users,
  Volume2,
  RefreshCw,
  Phone,
  Instagram,
  Image as ImageIcon,
  Crop,
  Move,
  ZoomIn,
  ArrowRightLeft,
  X,
  Search,
  Calendar,
  FileUp,
  FileText,
  Paperclip,
  Loader2,
  Download,
  QrCode,
  Info,
  Link2
} from 'lucide-vue-next';
import { fetchPublicQueueNow, formatAccessCode, selfEngravingStage } from '../hub/hubUtils.ts';
import { uploadMediaDirectly } from '../../services/mediaService.ts';
import type { ActivationPage } from '../../types/editor.ts';

const props = withDefaults(defineProps<{
  page?: ActivationPage;
  pageIndex?: number;
  campaignPages?: ActivationPage[];
  submissionPageId?: string;
  isSelected?: boolean;
  isMiniPreview?: boolean;
  isPreviewModal?: boolean;
  isLivePage?: boolean;
  interceptPreviewSubmit?: boolean;
  draggingPageIndex?: number | null;
  pageDropSide?: 'left' | 'right' | null;
}>(), {
  isSelected: true,
  isMiniPreview: false,
  isPreviewModal: false,
  isLivePage: false,
  interceptPreviewSubmit: false,
  draggingPageIndex: null,
  pageDropSide: null
});

const emit = defineEmits<{
  (e: 'select-page', index: number): void;
  (e: 'next-page', formData?: Record<string, any>, targetPageId?: string): void;
  (e: 'preview-submit', payload: { nextIdx: number; isQueue: boolean; isPass: boolean }): void;
  (e: 'prev-page'): void;
  (e: 'access-verified', payload: {
    verificationToken: string;
    matched?: { fullName: string; email: string; phone: string; note: string; extraFields?: Record<string, string> };
    targetPageId?: string;
    rawValue: string;
  }): void;
  (e: 'page-pointer-drag-start', payload: { index: number; pageNumber: number; label: string; clientX: number; clientY: number }): void;
  (e: 'page-pointer-drag-move', payload: { clientX: number; clientY: number }): void;
  (e: 'page-pointer-drag-end'): void;
}>();

const pagePillRef = ref<HTMLElement | null>(null);
let justDraggedPagePill = false;

function handlePagePillPointerDown(e: PointerEvent) {
  if (isTicketPage.value || isEditingPageName.value || editorStore.isReadOnlyViewer || props.pageIndex === undefined) return;
  if (funnelPageCount.value <= 1) return;
  if (e.button !== 0) return;
  // Never start page drag while interacting inside the inline rename input/buttons
  const tgt = e.target as HTMLElement | null;
  if (tgt && (tgt.closest('input') || tgt.closest('button'))) return;

  const dragIdx = props.pageIndex;
  const startX = e.clientX;
  const startY = e.clientY;
  let started = false;

  const onMove = (ev: PointerEvent) => {
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (!started && Math.hypot(dx, dy) >= 5) {
      started = true;
      justDraggedPagePill = true;
      emit('page-pointer-drag-start', {
        index: dragIdx,
        pageNumber: pageNumber.value,
        label: currentPageName.value,
        clientX: ev.clientX,
        clientY: ev.clientY
      });
    }
    if (started) {
      emit('page-pointer-drag-move', { clientX: ev.clientX, clientY: ev.clientY });
    }
  };

  const cleanup = () => {
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', onUp, true);
  };

  const onUp = () => {
    cleanup();
    if (started) {
      emit('page-pointer-drag-end');
      setTimeout(() => { justDraggedPagePill = false; }, 120);
    }
  };

  window.addEventListener('pointermove', onMove, true);
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);
}

const editorStore = useEditorStore();
const presenceStore = usePresenceStore();
const themeStore = useThemeStore();
const { pick } = useI18n();
const isEditorDark = computed(() => themeStore.isDark);

function getPeerOnWidget(widgetId: string) {
  return presenceStore.onlineCollaborators.find(p => p.selectedWidgetId === widgetId);
}
const moveMenuWidgetId = ref<string | null>(null);
function toggleMoveMenu(widgetId: string) {
  moveMenuWidgetId.value = moveMenuWidgetId.value === widgetId ? null : widgetId;
}

// Real pass state on a published page (provided by PublicDropView); absent in the editor.
const livePass = inject(LIVE_PASS_KEY, null);
const livePlaces = inject(PLACES_KEY, null);
const pausedAlert = inject(PAUSED_ALERT_KEY, null);
const isLivePass = computed(() => Boolean(props.isLivePage && livePass));
const livePassQr = ref('');

/** Same shape as the server's ticket codes (compact Airline PNR: XXX-XXX); preview only. */
const sampleAccessId = (() => {
  const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const rand3 = () => Array.from({ length: 3 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return `${rand3()}-${rand3()}`;
})();
watch(
  () => livePass?.code,
  async (code) => {
    livePassQr.value = '';
    if (!code) return;
    try {
      livePassQr.value = await QRCode.toDataURL(code, {
        margin: 0,
        width: 264,
        errorCorrectionLevel: 'M',
        color: { dark: '#000000', light: '#00000000' }
      });
    } catch (err) {
      console.warn('[MobileArtboard] Could not render pass QR:', err);
    }
  },
  { immediate: true }
);
const logoFailed = ref(false);

const activePage = computed(() => {
  return props.page || editorStore.currentPage;
});

/* ---------- Ticket page ---------- */
const isTicketPage = computed(() => activePage.value?.kind === 'ticket');
/**
 * The editor canvas is for design and layout only: fields cannot be typed in
 * and options cannot be picked there. Testing as a guest happens in Preview.
 */
const isDesignCanvas = computed(() => !props.isPreviewModal && !props.isLivePage && !props.isMiniPreview);
// Rendered on its own for the PDF: the campaign's pass, logo and title come in from outside.
const ticketContext = inject(TICKET_CONTEXT_KEY, null);
// On a live page: where the campaign's Ticket page is (it is not a funnel page).
const ticketSource = inject(TICKET_SOURCE_KEY, null);

function ticketPassWidget(): any | null {
  return ticketContext?.passWidget || findPassWidget(null);
}

function ticketFieldsOf(widget: any): TicketFieldKey[] {
  const fields = (Array.isArray(widget.props?.fields) ? widget.props.fields : [widget.props?.field || 'guestName']) as TicketFieldKey[];
  return fields;
}

function ticketCaption(widget: any, field: string): string {
  const custom = widget.props?.captions?.[field];
  return custom !== undefined && custom !== '' ? custom : ticketFieldMeta(field).caption;
}

function ticketAlignClass(widget: any): string {
  const align = widget.props?.align || 'left';
  return align === 'center' ? 'items-center' : align === 'right' ? 'items-end' : 'items-start';
}

function ticketValue(_widget: any, field: TicketFieldKey): string {
  const pass = ticketPassWidget();
  switch (field) {
    case 'guestName': return pass ? getGuestName(pass) : '[GUEST NAME]';
    case 'accessId': return pass ? getAccessId(pass) : sampleAccessId;
    case 'guestType': return pass ? getGuestType(pass) : 'PUBLIC';
    case 'email': return pass ? getEmail(pass) : 'guest@email.com';
    case 'venue': return pass ? getVenue(pass) : '[EVENT VENUE LOCATION]';
    case 'eventTitle': return ticketCampaignTitle.value;
    default: return '';
  }
}

const ticketCampaignTitle = computed(() => ticketContext?.campaignTitle || editorStore.projectTitle || 'Campaign');
const ticketLogo = computed(() => {
  if (ticketContext) return ticketContext.logoUrl;
  const pass = ticketPassWidget();
  return pass ? getBrandLogo(pass) : '';
});
const ticketColorMode = computed<'normal' | 'black'>(() => {
  const ticketWidget = activePage.value?.widget_tree?.find((w: any) => 
    w.type === 'TicketField' && (Array.isArray(w.props?.fields) ? w.props.fields.includes('brandLogo') : w.props?.field === 'brandLogo')
  );
  if (ticketWidget?.props?.logoColorMode) return ticketWidget.props.logoColorMode;
  if (ticketContext?.logoColorMode) return ticketContext.logoColorMode;
  const pass = ticketPassWidget();
  if (pass?.props?.logoColorMode) return pass.props.logoColorMode;
  return 'black';
});

function ticketLogoColorMode(widget?: any): 'normal' | 'black' {
  if (widget?.props?.logoColorMode) return widget.props.logoColorMode;
  return ticketColorMode.value;
}

// The logo prints according to the chosen color mode (normal or black).
// In black mode, the CSS filter stands in on screen while the logo pixels are made black for the PDF capture.
const ticketLogoSrc = ref('');
watch(
  () => [ticketLogo.value, ticketContext?.logoIsBlack, ticketColorMode.value] as const,
  async ([url, alreadyBlack, mode]) => {
    ticketLogoSrc.value = '';
    if (!url) return;
    if (mode === 'normal' || alreadyBlack) {
      ticketLogoSrc.value = url;
      return;
    }
    const black = await blackenLogo(sizedUrl(url, 1080));
    if (url === ticketLogo.value) ticketLogoSrc.value = black || '';
  },
  { immediate: true }
);

const ticketSessions = computed<PassSession[]>(() => {
  const pass = ticketPassWidget();
  return pass ? getValidForSessions(pass) : [];
});

// The QR on the ticket: a sample in the editor (same format as a real code), the guest's own when live.
// Its light modules are the ticket's background colour, so it sits on the page instead of
// showing as a white tile; black on #f5f5f5 stays well within what scanners need.
const ticketQr = ref('');
watch(
  () => (isLivePass.value ? livePass?.code : sampleAccessId) as string | undefined,
  async (code) => {
    ticketQr.value = '';
    if (!code) return;
    try {
      ticketQr.value = await QRCode.toDataURL(code, { margin: 0, width: 264, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#00000000' } });
    } catch (err) {
      console.warn('[MobileArtboard] Could not render the ticket QR:', err);
    }
  },
  { immediate: true }
);

const pageNumber = computed(() => {
  return typeof props.pageIndex === 'number' ? props.pageIndex + 1 : 1;
});

// Page Label Editable State
const isEditingPageName = ref(false);
const pageNameInput = ref('');
const pageNameInputRef = ref<HTMLInputElement | null>(null);

const currentPageName = computed(() => {
  if (activePage.value.is_custom_name && activePage.value.page_name) {
    return activePage.value.page_name;
  }
  return editorStore.inferPageName(activePage.value, pageNumber.value - 1);
});

function handleSelectThisPage() {
  if (typeof props.pageIndex === 'number') {
    if (!props.isSelected) {
      editorStore.selectPage(props.pageIndex);
      emit('select-page', props.pageIndex);
    } else if (!props.isPreviewModal && !props.isMiniPreview && !props.isLivePage) {
      editorStore.focusPage(props.pageIndex);
    }
  }
}

function getWidgetBadgeLabel(widget: any): string {
  switch (widget?.type) {
    case 'HeroDrop':
      return 'Media & Banner';
    case 'RegistrationForm':
      return 'Registration Form';
    case 'RaffleForm':
      return 'Raffle Entry';
    case 'RsvpForm':
      return 'RSVP Form';
    case 'FieldInput':
      return 'Form Field';
    case 'MultipleChoice':
      return 'Multiple Choice';
    case 'DocumentUpload':
      return 'Document Upload';
    case 'GuestEPass':
      return 'Guest E-Pass';
    case 'LiveQueuePass':
      return 'Live Queue Pass';
    case 'CountdownTimer':
      return 'Countdown';
    case 'ActionButton':
      return 'Button';
    case 'TextBanner':
      return 'Text';
    default:
      return String(widget?.type || 'Element');
  }
}

function handleDoubleClickThisPage(e?: MouseEvent) {
  if (props.isMiniPreview || props.isPreviewModal || props.isLivePage) return;
  // If double clicking inside an active text input, textarea, or editable element, allow native text selection
  const target = e?.target as HTMLElement | null;
  if (target && (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target.isContentEditable)) {
    return;
  }
  const pIdx = typeof props.pageIndex === 'number' ? props.pageIndex : editorStore.activePageIndex;
  editorStore.activateCanvasSpotlight(pIdx);
}

function handlePagePillClick() {
  if (justDraggedPagePill || wasDraggingRecently.value) return;
  if (!props.isSelected && typeof props.pageIndex === 'number') {
    handleSelectThisPage();
    return;
  }
  if (!isTicketPage.value) startEditingPageName();
}

function startEditingPageName() {
  if (wasDraggingRecently.value || justDraggedPagePill || editorStore.isReadOnlyViewer) return;
  pageNameInput.value = currentPageName.value;
  isEditingPageName.value = true;
  nextTick(() => {
    pageNameInputRef.value?.focus();
    pageNameInputRef.value?.select();
  });
}

function savePageName() {
  if (isEditingPageName.value) {
    const trimmed = pageNameInput.value.trim();
    if (trimmed) {
      activePage.value.page_name = trimmed;
      activePage.value.is_custom_name = true;
      activePage.value.title = `Page ${pageNumber.value}: ${trimmed}`;
    } else {
      activePage.value.is_custom_name = false;
      editorStore.syncPageName(activePage.value, pageNumber.value - 1);
    }
    isEditingPageName.value = false;
  }
}

function cancelPageName() {
  isEditingPageName.value = false;
}

const isDragOver = ref(false);
const dropTargetIndex = ref<number | null>(null);
const hoveredWidgetId = ref<string | null>(null);

const artboardFrameRef = ref<HTMLElement | null>(null);
const scrollContainerRef = ref<HTMLElement | null>(null);
const modalScrollRef = ref<HTMLElement | null>(null);
const genderListRef = ref<HTMLElement | null>(null);
const isScrolling = ref(false);
const isContentScrollable = ref(false);
const scrollIndicatorTop = ref(0);
const scrollIndicatorHeight = ref(30);
let scrollTimeout: any = null;

// Drag-to-scroll (Click + Hold to scroll) State & Handlers
const isArtboardDragging = ref(false);
const isModalDragging = ref(false);
const isGenderListDragging = ref(false);
const wasDraggingRecently = ref(false);
let dragSuppressTimer: any = null;

function markDragged() {
  wasDraggingRecently.value = true;
  if (dragSuppressTimer) clearTimeout(dragSuppressTimer);
  dragSuppressTimer = setTimeout(() => {
    wasDraggingRecently.value = false;
  }, 120);
}

function isInputElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return tagName === 'input' || tagName === 'textarea' || tagName === 'select' || target.isContentEditable;
}

function startDragToScroll(
  e: MouseEvent,
  targetContainer: HTMLElement | null,
  setDragging: (val: boolean) => void,
  onScrollCallback?: () => void
) {
  if (e.button !== 0 || isInputElement(e.target) || !targetContainer) return;

  const startY = e.clientY;
  const startScrollTop = targetContainer.scrollTop;
  let hasMoved = false;

  function onMouseMove(moveEvent: MouseEvent) {
    const deltaY = moveEvent.clientY - startY;
    if (!hasMoved && Math.abs(deltaY) > 3) {
      hasMoved = true;
      setDragging(true);
    }
    if (hasMoved && targetContainer) {
      targetContainer.scrollTop = startScrollTop - deltaY;
      onScrollCallback?.();
      moveEvent.preventDefault();
    }
  }

  function onMouseUp() {
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    if (hasMoved) {
      markDragged();
      onScrollCallback?.();
    }
    setTimeout(() => {
      setDragging(false);
    }, 10);
  }

  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
}

function handleArtboardMouseDown(e: MouseEvent) {
  if (props.isMiniPreview || isSingleFullScreenHero.value) return;
  startDragToScroll(e, scrollContainerRef.value, (val) => {
    isArtboardDragging.value = val;
  });
}

function handleModalMouseDown(e: MouseEvent) {
  startDragToScroll(e, modalScrollRef.value, (val) => {
    isModalDragging.value = val;
  });
}

function handleGenderListMouseDown(e: MouseEvent) {
  startDragToScroll(e, genderListRef.value, (val) => {
    isGenderListDragging.value = val;
  });
}

function handleScroll(e: Event) {
  const container = e.target as HTMLElement;
  if (!container) return;

  const { scrollTop, scrollHeight, clientHeight } = container;
  isContentScrollable.value = scrollHeight > clientHeight + 2;

  if (isContentScrollable.value) {
    const availableTrack = clientHeight - 8;
    const thumbHeight = Math.max(20, (clientHeight / scrollHeight) * availableTrack);
    const maxScroll = scrollHeight - clientHeight;
    const scrollRatio = maxScroll > 0 ? scrollTop / maxScroll : 0;
    const thumbTop = 4 + scrollRatio * (availableTrack - thumbHeight);

    scrollIndicatorHeight.value = thumbHeight;
    scrollIndicatorTop.value = thumbTop;

    isScrolling.value = true;
    if (scrollTimeout) clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isScrolling.value = false;
    }, 800);
  }
}

function updateScrollMetrics() {
  if (scrollContainerRef.value) {
    const { scrollHeight, clientHeight } = scrollContainerRef.value;
    isContentScrollable.value = scrollHeight > clientHeight + 4;
  }
}

const funnelPageCount = computed(
  () => editorStore.pages.filter(p => p.kind !== 'ticket').length
);

// 707 Mark appears ONLY on Cover (Page 1) and Ticket Summary / Confirmation pages (GuestEPass / LiveQueuePass);
// intermediate form pages use platform-exact top clearance:
// - iPhone (Preview & Live iOS): 64px total including Dynamic Island (46px bar + 18px content offset)
// - Android: 32px top clearance
const isCoverHeaderPage = computed(() => {
  if (isTicketPage.value) return false;
  const pIdx = typeof props.pageIndex === 'number' ? props.pageIndex : editorStore.activePageIndex;
  if (pIdx === 0) return true;
  const tree = activePage.value?.widget_tree || [];
  return tree.some(w => !w.isHidden && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass'));
});

const detectedMobilePlatform = computed<'ios' | 'android' | 'other'>(() => {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
});

const isStandaloneDisplay = computed(() => {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as any)?.standalone === true
  );
});

const artboardScrollContainerStyle = computed<Record<string, string>>(() => {
  const base: Record<string, string> = {
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
    WebkitOverflowScrolling: 'touch'
  };
  if (isTicketPage.value || isCoverHeaderPage.value || isVerificationFocusedPage.value) {
    return base;
  }
  if (isRulesBriefingFocusedPage.value) {
    if (props.isLivePage && detectedMobilePlatform.value === 'ios' && isStandaloneDisplay.value) {
      base.paddingTop = 'env(safe-area-inset-top, 0px)';
    } else {
      base.paddingTop = '0px';
    }
    return base;
  }
  const topFlowWidget = inFlowWidgets.value[0];
  if (topFlowWidget?.type === 'HeroDrop' && topFlowWidget?.props?.zeroTopPadding === true) {
    if (props.isLivePage && detectedMobilePlatform.value === 'ios' && isStandaloneDisplay.value) {
      base.paddingTop = 'env(safe-area-inset-top, 0px)';
    } else {
      base.paddingTop = '0px';
    }
    return base;
  }
  // All active headerless pages across every canvas (Editor, Mini Overview, Preview Modal, Live Mobile)
  // default strictly to 32px top padding (clearing Dynamic Island only in installed iOS standalone PWA).
  if (props.isLivePage) {
    if (detectedMobilePlatform.value === 'ios' && isStandaloneDisplay.value) {
      base.paddingTop = 'max(32px, calc(env(safe-area-inset-top, 0px) + 16px))';
    } else {
      base.paddingTop = '32px';
    }
    return base;
  }
  base.paddingTop = '32px';
  return base;
});

const globalHeroLogoWidget = computed(() => {
  const fromStore = editorStore.pages
    .flatMap(p => p.widget_tree || [])
    .find(w => w.type === 'HeroDrop' && w.props?.brandLogoUrl);
  if (fromStore) return fromStore;
  const localHero = (activePage.value?.widget_tree || []).find((w: any) => w.type === 'HeroDrop' && w.props?.brandLogoUrl);
  return localHero || null;
});

// Auto-scroll the artboard's internal viewport whenever a layer outside the current fold is selected (e.g. 2nd Media Banner from Layers panel)
watch(
  () => [editorStore.selectedWidgetId, props.isSelected] as const,
  ([selectedId, selectedPage]) => {
    if (!selectedPage || !selectedId || props.isMiniPreview || props.isPreviewModal || props.isLivePage) return;
    const belongsHere = (activePage.value?.widget_tree || []).some(w => w.id === selectedId && !w.isHidden);
    if (!belongsHere) return;
    nextTick(() => {
      const scroller = scrollContainerRef.value;
      if (!scroller) return;
      const targetEl = scroller.querySelector(`[data-widget-id="${selectedId}"]`) as HTMLElement | null;
      if (!targetEl) return;
      const scrollerRect = scroller.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      if (targetRect.height <= 0 || scrollerRect.height <= 0) return;
      const isAbove = targetRect.top < scrollerRect.top + 8;
      const isBelow = targetRect.bottom > scrollerRect.bottom - 8;
      if (isAbove || isBelow) {
        const scale = scrollerRect.height / Math.max(scroller.clientHeight, 1);
        const relTop = (targetRect.top - scrollerRect.top) / Math.max(scale, 0.01);
        const desiredTop = Math.max(0, scroller.scrollTop + relTop - 16);
        if (typeof scroller.scrollTo === 'function') {
          scroller.scrollTo({ top: desiredTop, behavior: 'smooth' });
        } else {
          scroller.scrollTop = desiredTop;
        }
      }
    });
  }
);

function scrollContainerByWheel(e: WheelEvent, container: HTMLElement | null) {
  if (e.ctrlKey || e.metaKey) return;
  e.stopPropagation();
  if (container) {
    container.scrollTop += e.deltaY;
  }
}

function handleArtboardWheel(e: WheelEvent) {
  if (e.ctrlKey || e.metaKey || props.isMiniPreview) return;
  e.stopPropagation();

  // Route wheel events to active bottom sheets instead of scrolling the artboard behind them
  if (isModalOverlayVisible.value) {
    if (modalScrollRef.value) modalScrollRef.value.scrollTop += e.deltaY;
    return;
  }
  if (showGenderSelectorSheet.value) {
    if (genderListRef.value) genderListRef.value.scrollTop += e.deltaY;
    return;
  }
  if (isAnyBottomSheetOpen.value) return;

  // Otherwise scroll artboard widget container
  if (scrollContainerRef.value && !isSingleFullScreenHero.value) {
    scrollContainerRef.value.scrollTop += e.deltaY;
  }
}

function handleModalWheel(e: WheelEvent) {
  scrollContainerByWheel(e, modalScrollRef.value);
}

function handleGenderListWheel(e: WheelEvent) {
  scrollContainerByWheel(e, genderListRef.value);
}

function scrollToWidget(id: string) {
  if (!scrollContainerRef.value || !props.isSelected || props.isMiniPreview) return;
  nextTick(() => {
    const el = scrollContainerRef.value?.querySelector(`[data-widget-id="${id}"]`) as HTMLElement | null;
    if (el && scrollContainerRef.value) {
      const container = scrollContainerRef.value;
      if (activePage.value.widget_tree[0]?.id === id) {
        container.scrollTo?.({ top: 0, behavior: 'smooth' });
      } else {
        const containerRect = container.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        if (elRect.top < containerRect.top || elRect.bottom > containerRect.bottom) {
          const targetScrollTop = container.scrollTop + (elRect.top - containerRect.top) - 16;
          container.scrollTo({ top: Math.max(0, targetScrollTop), behavior: 'smooth' });
        }
      }
      const ta = textareaRefs.get(id);
      if (ta && ta !== document.activeElement) {
        ta.focus({ preventScroll: true });
      }
    }
  });
}

watch(() => editorStore.selectedWidgetId, (newId) => {
  if (newId) {
    scrollToWidget(newId);
  }
});

watch(() => activePage.value.widget_tree.length, (newLen, oldLen) => {
  if (newLen > (oldLen || 0)) {
    const lastWidget = activePage.value.widget_tree[newLen - 1];
    if (lastWidget) {
      scrollToWidget(lastWidget.id);
    }
  }
});

watch(() => activePage.value.widget_tree, async () => {
  await nextTick();
  updateScrollMetrics();
}, { deep: true });

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  if (typeof window !== 'undefined') {
    isTouchDevice.value = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    window.addEventListener('focus', handleFollowGateReturn);
    document.addEventListener('visibilitychange', handleFollowGateReturn);
  }
  updateScrollMetrics();
  if (scrollContainerRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      updateScrollMetrics();
    });
    resizeObserver.observe(scrollContainerRef.value);
  }
});

function handleArtboardClick() {
  if (wasDraggingRecently.value) return;
  moveMenuWidgetId.value = null;
  handleSelectThisPage();
  editorStore.selectWidget(null);
  editorStore.closeAllSidebars();
}

const textareaRefs = new Map<string, HTMLTextAreaElement>();

function registerTextarea(id: string, el: any) {
  if (el) {
    textareaRefs.set(id, el as HTMLTextAreaElement);
    adjustTextareaHeight(el as HTMLTextAreaElement);
  } else {
    textareaRefs.delete(id);
  }
}

function adjustTextareaHeight(textarea: HTMLTextAreaElement) {
  if (!textarea) return;
  textarea.style.height = '100%';
}

function handleTextInput(e: Event, widgetId: string) {
  const target = e.target as HTMLTextAreaElement;
  adjustTextareaHeight(target);
  editorStore.updateWidgetProps(widgetId, { text: target.value });
}

function handleBodyTextInput(e: Event, widgetId: string) {
  const target = e.target as HTMLTextAreaElement;
  adjustTextareaHeight(target);
  editorStore.updateWidgetProps(widgetId, { bodyText: target.value });
}

function hasTextBannerBody(widget: any): boolean {
  const p = widget?.props;
  return Boolean(p?.hasBody || p?.variant === 'title-body' || p?.bodyText !== undefined);
}

function getTextBodyTypographyClass(widget: any) {
  return getTextTypographyClass({
    props: {
      ...widget?.props,
      typographyStyle: widget?.props?.bodyTypographyStyle || 'body-text'
    }
  });
}

function handleTextBlur(_widget: any) {
  // Retain unedited/empty text widgets even if user leaves them
}

function getTextTypographyClass(widget: any) {
  const style = widget.props.typographyStyle || 'headline-1';
  const isScrim = widget.props.variant === 'scrim';
  const textColor = isScrim ? 'text-white placeholder:text-white/60' : 'text-black placeholder:text-black';
  switch (style) {
    case 'heading-2':
      return `text-[22px] md:text-[24px] font-medium leading-[1.15] ${textColor}`;
    case 'heading-3':
      return `text-[17px] md:text-[18px] font-medium leading-[1.2] ${textColor}`;
    case 'subtext-lead':
      return `text-[15px] md:text-[16px] font-medium leading-[1.3] ${textColor}`;
    case 'body-text-medium':
    case 'body-text-bold':
      return `text-[12px] font-medium leading-[1.4] ${textColor}`;
    case 'body-text':
      return `text-[12px] font-normal leading-[1.4] ${textColor}`;
    case 'caption':
      return `text-[11px] font-normal leading-[1.4] ${textColor}`;
    case 'legal-micro':
      return isScrim ? 'text-[11px] font-normal leading-[1.4] text-white/70 placeholder:text-white/50' : 'text-[11px] font-normal leading-[1.4] text-neutral-500 placeholder:text-neutral-500';
    case 'headline-1':
    default:
      return `text-[28px] md:text-[32px] font-medium leading-[1.08] ${textColor}`;
  }
}

function getTitleTypographyClass(styleInput: any) {
  const style = typeof styleInput === 'string' ? styleInput : (styleInput?.props?.titleTypographyStyle || styleInput?.props?.typographyStyle || 'heading-3');
  switch (style) {
    case 'display-h1':
    case 'headline-1':
      return 'text-[28px] md:text-[32px] font-medium leading-[34px] text-black tracking-normal';
    case 'heading-1':
      return 'text-[24px] font-medium leading-[30px] text-black tracking-normal';
    case 'heading-2':
      return 'text-[22px] font-medium leading-[28px] text-black tracking-normal';
    case 'heading-3':
      return 'text-[18px] font-medium leading-[24px] text-black tracking-normal';
    case 'heading-4':
      return 'text-[14px] font-medium leading-[20px] text-black tracking-normal';
    case 'subtext-lead':
      return 'text-[16px] font-medium leading-[22px] text-black tracking-normal';
    case 'body-text-medium':
    case 'body-text-bold':
      return 'text-[12px] font-medium leading-[18px] text-black tracking-normal';
    case 'body-text':
      return 'text-[12px] font-normal leading-[18px] text-black tracking-normal';
    case 'caption':
      return 'text-[11px] font-normal leading-[14px] text-black tracking-normal';
    case 'legal-micro':
      return 'text-[11px] font-normal leading-[14px] text-neutral-500 tracking-normal';
    default:
      return 'text-[18px] font-medium leading-[24px] text-black tracking-normal';
  }
}

function getHeroHeadlineTag(widget: any): string {
  const s = widget.props?.headlineStyle || widget.props?.headTitleStyle || widget.props?.titleTypographyStyle;
  if (s === 'h2' || s === 'heading-2') return 'h2';
  if (s === 'h3' || s === 'heading-3') return 'h3';
  return 'h1';
}

function getHeroHeadlineClass(widget: any): string {
  const s = widget.props?.headlineStyle || widget.props?.headTitleStyle || widget.props?.titleTypographyStyle;
  if (s === 'h2' || s === 'heading-2') {
    return 'font-medium text-[22px] md:text-[24px] tracking-tight leading-[28px]';
  }
  if (s === 'h3' || s === 'heading-3') {
    return 'font-medium text-[18px] md:text-[20px] tracking-normal leading-[24px]';
  }
  // Default H1 display headline
  return 'font-medium text-display-h1 tracking-tight leading-[34px]';
}

function getChoiceTitleTypographyClass(widget: any) {
  return getTitleTypographyClass(widget);
}

function getChoiceOptionTypographyClass(widget: any, opt?: any) {
  const style = opt?.typographyStyle || widget.props.optionTypographyStyle || 'body-text-medium';
  switch (style) {
    case 'headline-1':
      return 'text-[24px] md:text-[28px] font-medium leading-[32px] text-black';
    case 'heading-2':
      return 'text-[20px] md:text-[22px] font-medium leading-[26px] text-black';
    case 'heading-3':
      return 'text-[17px] md:text-[18px] font-medium leading-[24px] text-black';
    case 'subtext-lead':
      return 'text-[16px] font-medium leading-[22px] text-black';
    case 'body-text':
      return 'text-[12px] font-normal leading-[18px] text-black';
    case 'caption':
      return 'text-[11px] font-normal leading-[14px] text-black';
    case 'legal-micro':
      return 'text-[11px] font-normal leading-[14px] text-neutral-500';
    case 'body-text-bold':
    case 'body-text-medium':
    default:
      return 'text-[12px] font-medium leading-[18px] text-black';
  }
}

/** How one option stands: live numbers on a published page, the configured limit as a preview in the editor. */
function placeStatusOf(widget: any, opt: any): PlaceStatus {
  const info = props.isLivePage ? livePlaces?.value?.[placeKey(String(widget?.id), String(opt?.id))] : undefined;
  const limit = configuredLimit(widget?.props, opt);
  return placeStatus(info, {
    limited: widget?.props?.limitPlaces === true,
    capacity: limit,
    closed: opt?.disabled === true,
    waitlist: widget?.props?.waitlistEnabled !== false
  });
}

function isChoiceOptionDisabled(widget: any, opt: any): boolean {
  if (!opt) return false;
  if (opt.disabled) return true;
  if (props.isLivePage && widget?.props?.hidePastDateOptions !== false && opt.dateIso) {
    const todayIso = getTodayIsoInTz(new Date(), 'Asia/Jakarta');
    if (String(opt.dateIso) < todayIso) return true;
  }
  return !placeStatusOf(widget, opt).selectable;
}

function getOptionSlotsBadge(widget: any, opt?: any): string {
  if (widget?.props?.showSlotsCapacity === false) return '';
  return placeStatusOf(widget, opt).label;
}

function getImageGridColsClass(widget: any): string {
  const cols = Number(widget.props?.gridColumns) || 4;
  switch (cols) {
    case 1: return 'grid-cols-1';
    case 2: return 'grid-cols-2';
    case 3: return 'grid-cols-3';
    case 4:
    default: return 'grid-cols-4';
  }
}

watch(() => editorStore.selectedWidgetId, async (newId) => {
  if (newId && !props.isMiniPreview) {
    await nextTick();
    const textarea = textareaRefs.get(newId);
    if (textarea && textarea !== document.activeElement) {
      textarea.focus({ preventScroll: true });
      adjustTextareaHeight(textarea);
    }
  }
});

// ==============================================================
// iPad Touch & Long-Press Widget Operations
// ==============================================================
const isTouchDevice = ref(false);
const touchActionWidgetId = ref<string | null>(null);
let widgetTouchTimer: ReturnType<typeof setTimeout> | null = null;
let widgetTouchStartX = 0;
let widgetTouchStartY = 0;

function handleWidgetTouchStart(widget: any, e: TouchEvent) {
  if (props.isPreviewModal || props.isMiniPreview) return;
  if (e.touches.length !== 1) return;

  const t = e.touches[0];
  widgetTouchStartX = t.clientX;
  widgetTouchStartY = t.clientY;

  if (widgetTouchTimer) clearTimeout(widgetTouchTimer);
  widgetTouchTimer = setTimeout(() => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([30, 20]);
    }
    handleSelectThisPage();
    editorStore.selectWidget(widget.id);
    touchActionWidgetId.value = widget.id;
  }, 360);
}

function handleWidgetTouchMove(e: TouchEvent) {
  if (widgetTouchTimer && e.touches.length === 1) {
    const t = e.touches[0];
    const dist = Math.hypot(t.clientX - widgetTouchStartX, t.clientY - widgetTouchStartY);
    // If finger moves > 8px, user is scrolling the artboard content vertically
    if (dist > 8) {
      clearTimeout(widgetTouchTimer);
      widgetTouchTimer = null;
    }
  }
}

function handleWidgetTouchEnd() {
  if (widgetTouchTimer) {
    clearTimeout(widgetTouchTimer);
    widgetTouchTimer = null;
  }
}

function moveWidgetStep(currentIndex: number, delta: number) {
  const targetIndex = currentIndex + delta;
  if (targetIndex >= 0 && targetIndex < inFlowWidgets.value.length) {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(20);
    editorStore.moveWidget(currentIndex, targetIndex);
  }
}

function duplicateThisWidget(widgetId: string) {
  if (editorStore.isReadOnlyViewer) return;
  if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(20);
  editorStore.duplicateWidget(widgetId);
  editorStore.showToast('Widget duplicated.');
}

function deleteThisWidget(widgetId: string) {
  if (editorStore.isReadOnlyViewer) return;
  if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(25);
  editorStore.removeWidget(widgetId);
  touchActionWidgetId.value = null;
  editorStore.showToast('Widget removed.');
}

const isBilingualCampaign = computed(() => {
  const pageFlag = Boolean((activePage.value?.page_settings as any)?.bilingualEnabled);
  const firstPageFlag = Boolean(((props.campaignPages?.[0] || editorStore.pages[0])?.page_settings as any)?.bilingualEnabled);
  return pageFlag || firstPageFlag;
});
const localGuestLocale = ref<'en' | 'id'>('en');
const activeGuestLocale = computed<'en' | 'id'>(() => {
  if (!isBilingualCampaign.value) return 'en';
  if (props.isLivePage || props.isPreviewModal) return localGuestLocale.value;
  return editorStore.previewGuestLocale || 'en';
});
function setActiveGuestLocale(lang: 'en' | 'id') {
  if (props.isLivePage || props.isPreviewModal) {
    localGuestLocale.value = lang;
  } else {
    editorStore.previewGuestLocale = lang;
  }
}
function localizedProp(widget: any, key: string, fallback = ''): string {
  if (activeGuestLocale.value === 'id') {
    const idVal = widget?.props?.i18n?.id?.[key];
    if (typeof idVal === 'string' && idVal.trim().length > 0) return idVal;
  }
  const baseVal = widget?.props?.[key];
  return typeof baseVal === 'string' ? baseVal : fallback;
}
function handleTimeSlotSelectionChange(
  widget: any,
  payload: { optionIds: string[]; sessions: any[]; picks: Array<{ widget: string; option: string }> }
) {
  setWidgetProps(widget, { selectedValues: [...(payload?.optionIds || [])] });
}

function handleWidgetClick(widget: any) {
  if (wasDraggingRecently.value || editorStore.isReadOnlyViewer) return;
  if (props.isPreviewModal || props.isMiniPreview) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  handleAdjustWidget(widget);
}

function isWidgetSetupModalOpen(widget: any): boolean {
  if (!widget) return false;
  if (widget.type === 'HeroDrop') {
    return editorStore.isMediaSidebarOpen || editorStore.isMediaGalleryOpen;
  }
  if (widget.type === 'TextBanner') {
    return editorStore.isTextSidebarOpen;
  }
  if (widget.type === 'ActionButton') {
    return editorStore.isButtonSidebarOpen;
  }
  if (widget.type === 'MultipleChoice') {
    return editorStore.isChoiceSidebarOpen;
  }
  if (widget.type === 'RegistrationForm' || widget.type === 'RaffleForm') {
    return editorStore.isFormSidebarOpen;
  }
  if (widget.type === 'DocumentUpload') {
    return editorStore.isDocumentSidebarOpen;
  }
  if (widget.type === 'AccessVerification') {
    return editorStore.isVerificationSidebarOpen;
  }
  if (widget.type === 'MenuCatalog') {
    return editorStore.isMenuCatalogSidebarOpen;
  }
  if (widget.type === 'EngravingOrder') {
    return editorStore.isEngravingSidebarOpen;
  }
  if (widget.type === 'TimeSlotPicker') {
    return editorStore.isTimeSlotSidebarOpen;
  }
  if (widget.type === 'RulesBriefing') {
    return editorStore.isRulesBriefingSidebarOpen;
  }
  if (widget.type === 'ModalOverlay') {
    return editorStore.isModalSidebarOpen;
  }
  if (widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass') {
    return editorStore.isEPassSidebarOpen;
  }
  if (widget.type === 'TicketField') {
    return editorStore.isTicketSidebarOpen;
  }
  return editorStore.isWidgetSidebarOpen;
}

function handleAdjustWidget(widget: any) {
  if (props.isPreviewModal || props.isMiniPreview || editorStore.isReadOnlyViewer) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  if (widget.type === 'HeroDrop') {
    editorStore.openMediaSidebar(widget.props?.ratio);
  } else if (widget.type === 'TextBanner') {
    editorStore.openTextSidebar();
  } else if (widget.type === 'ActionButton') {
    editorStore.openButtonSidebar();
  } else if (widget.type === 'MultipleChoice') {
    editorStore.openChoiceSidebar();
  } else if (widget.type === 'RegistrationForm' || widget.type === 'RaffleForm') {
    editorStore.openFormSidebar();
  } else if (widget.type === 'DocumentUpload') {
    editorStore.openDocumentSidebar();
  } else if (widget.type === 'AccessVerification') {
    editorStore.openVerificationSidebar();
  } else if (widget.type === 'MenuCatalog') {
    editorStore.openMenuCatalogSidebar();
  } else if (widget.type === 'EngravingOrder') {
    if (!editorStore.isEngravingSidebarOpen && widget.props?.editorPreviewStep === 'summary') {
      setWidgetProps(widget, { editorPreviewStep: 'configure' });
    }
    editorStore.openEngravingSidebar();
  } else if (widget.type === 'TimeSlotPicker') {
    editorStore.openTimeSlotSidebar();
  } else if (widget.type === 'RulesBriefing') {
    editorStore.openRulesBriefingSidebar();
  } else if (widget.type === 'ModalOverlay') {
    editorStore.openModalSidebar();
  } else if (widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass') {
    editorStore.openEPassSidebar();
  } else if (widget.type === 'TicketField') {
    editorStore.openTicketSidebar();
  } else {
    editorStore.openWidgetSidebar();
  }
}

function handleStickyWrapperClick(widget: any) {
  if (wasDraggingRecently.value) return;
  if (props.isPreviewModal || props.isLivePage) {
    // In preview/live mode, clicking a disabled single sticky button surfaces validation errors
    // instead of letting the click fall through and skip required form fields.
    if (widget?.props?.layoutMode !== 'dual' && isButtonInactive(widget, 'primary')) {
      validateActivePageRequiredFields();
    }
    return;
  }
  if (props.isMiniPreview) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  handleAdjustWidget(widget);
}

function handleActionButtonClick(widget: any, target: 'primary' | 'secondary' = 'primary') {
  if (wasDraggingRecently.value) return;
  if (props.isPreviewModal || props.isLivePage) {
    handleButtonClick(widget, target);
    return;
  }
  if (props.isMiniPreview) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  handleAdjustWidget(widget);
}

function handleHeroCtaClick(widget: any, target: 'primary' | 'secondary' = 'primary') {
  if (wasDraggingRecently.value) return;
  if (props.isPreviewModal || props.isLivePage) {
    handleButtonClick(widget, target);
    return;
  }
  if (props.isMiniPreview) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  editorStore.openButtonSidebar();
}

function getButtonIcon(widget: any) {
  const defaultIcon = widget?.type === 'GuestEPass' && widget?.props?.passMode !== 'queue'
    ? 'download'
    : 'arrow-right';
  const iconName = widget?.props?.iconName || defaultIcon;
  switch (iconName) {
    case 'download': return Download;
    case 'grid': return LayoutGrid;
    case 'ticket': return Ticket;
    case 'whatsapp': return Phone;
    case 'instagram': return Instagram;
    case 'arrow-right':
    default: return ArrowRight;
  }
}

function getSecondaryButtonIcon(widget: any) {
  const iconName = widget.props?.secondaryIconName || 'arrow-right';
  switch (iconName) {
    case 'grid': return LayoutGrid;
    case 'ticket': return Ticket;
    case 'whatsapp': return Phone;
    case 'instagram': return Instagram;
    case 'arrow-right':
    default: return ArrowRight;
  }
}

/**
 * Moves the guest to the next step. On a published page the step lives in
 * PublicDropView, so it has to be told (with this page's answers); calling the
 * editor's selectPage there did nothing, which left "Next Page" buttons dead
 * on live campaigns.
 */
function goToNextPage(formData?: Record<string, any>, targetPageId?: string) {
  if (props.isLivePage) {
    emit('next-page', formData, targetPageId);
    return;
  }
  const currentIdx = typeof props.pageIndex === 'number' ? props.pageIndex : editorStore.activePageIndex;
  // The Ticket page is the PDF design, not a step: the funnel ends before it.
  const nextIdx = resolveTargetPageIndex(editorStore.pages, currentIdx, targetPageId);
  if (nextIdx >= 0) {
    const targetPage = editorStore.pages[nextIdx];
    const currentPage = editorStore.pages[currentIdx];
    const targetHasPass = Boolean(targetPage?.widget_tree?.some(w => !w.isHidden && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass')));
    const targetHasQueue = Boolean(targetPage?.widget_tree?.some(w => !w.isHidden && (w.type === 'LiveQueuePass' || (w.type === 'GuestEPass' && w.props?.passMode === 'queue'))));
    const currentHasForm = Boolean(currentPage?.widget_tree?.some(w => !w.isHidden && (w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'MultipleChoice' || w.type === 'EngravingOrder')));
    if (props.interceptPreviewSubmit && (targetHasPass || (currentHasForm && nextIdx === editorStore.pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email' && p.audience !== 'vip').length - 1))) {
      emit('preview-submit', { nextIdx, isQueue: targetHasQueue, isPass: targetHasPass });
      return;
    }
    editorStore.selectPage(nextIdx);
  } else {
    editorStore.isTestFormModalOpen = true;
  }
}

/**
 * The guest's whole name. A form often asks First Name and Last Name separately; the
 * last field used to win, so only the surname was stored. A single "Full Name" field is
 * used as is; otherwise the parts are joined in the order they were asked.
 */
function composeGuestName(parts: { key: string; value: string }[]): string {
  if (!parts.length) return '';
  const full = parts.find(p => /full\s*name|nama\s*lengkap/i.test(p.key));
  if (full) return full.value;
  const seen = new Set<string>();
  return parts.filter(p => (seen.has(p.value.toLowerCase()) ? false : (seen.add(p.value.toLowerCase()), true))).map(p => p.value).join(' ');
}

/** The guest's answers on this page, keyed by field label with a stable ID index (`_field_map`). */
function collectPageAnswers(): Record<string, any> {
  const formData: Record<string, any> = {};
  const fieldMap: Record<string, string> = {};
  let userEmail = '';
  let userPhone = '';
  // Every name-like field in the order the guest sees them (First Name, Last Name, ...), joined below
  const nameParts: { key: string; value: string }[] = [];

  activePage.value.widget_tree.forEach((w) => {
    if (w.type === 'FieldInput') {
      const key = w.props?.label || w.props?.placeholder || w.id;
      const raw = w.props?.value || '';
      formData[key] = raw;
      if (w.id) fieldMap[`fi:${w.id}`] = key;
      if (w.props?.inputType === 'email' || /e-?mail/i.test(key)) userEmail = raw;
      if (/name|nama/i.test(key) && String(raw).trim()) nameParts.push({ key, value: String(raw).trim() });
      if (isPhoneField(w) || /whats\s?app|phone|telp|telepon|\bwa\b|mobile|hp\b/i.test(key)) {
        const country = String(w.props?.countryCode || '+62').replace(/\D/g, '') || '62';
        const digits = String(raw).replace(/\D/g, '');
        if (digits) {
          userPhone = digits.startsWith('0')
            ? country + digits.slice(1)
            : (digits.startsWith(country) ? digits : (digits.startsWith('8') ? country + digits : digits));
        }
      }
    } else if (w.type === 'RegistrationForm' || w.type === 'RaffleForm') {
      const fields = (w.props?.fields || []) as any[];
      fields.forEach((f: any) => {
        const key = f.name || f.label || f.placeholder || 'field';
        const raw = f.type === 'file'
          ? (f.allowMultiple && Array.isArray(f.uploadedFiles) && f.uploadedFiles.length
              ? f.uploadedFiles
              : (f.uploadedFiles?.[0] || f.fileData || f.value || ''))
          : (f.fileData || f.value || '');
        formData[key] = raw;
        if (w.id && f.id) fieldMap[`rf:${w.id}:${f.id}`] = key;
        if (f.type === 'email' || /e-?mail/i.test(key)) userEmail = typeof raw === 'string' ? raw : '';
        if (/name|nama/i.test(key) && typeof raw === 'string' && raw.trim()) nameParts.push({ key, value: raw.trim() });
        if (f.type === 'tel' || /whats\s?app|phone|telp|telepon|\bwa\b|mobile|hp\b/i.test(key)) {
          const country = String(f.countryCode || '+62').replace(/\D/g, '') || '62';
          const digits = String(raw).replace(/\D/g, '');
          if (digits) {
            userPhone = digits.startsWith('0')
              ? country + digits.slice(1)
              : (digits.startsWith(country) ? digits : (digits.startsWith('8') ? country + digits : digits));
          }
        }
      });
      if (w.type === 'RaffleForm' && w.props?.showSizePicker !== false && w.props?.selectedSize) {
        const sizeKey = String(w.props?.sizeLabel || 'Size').trim() || 'Size';
        const sizeVal = w.props?.sizeSystem && w.props.sizeSystem !== 'Custom'
          ? `${w.props.selectedSize} (${w.props.sizeSystem})`
          : String(w.props.selectedSize);
        formData[sizeKey] = sizeVal;
        formData.selectedSize = sizeVal;
        if (w.id) fieldMap[`raffle:${w.id}:size`] = sizeKey;
      }
    } else if (w.type === 'DocumentUpload') {
      const key = w.props?.fieldName || w.props?.title || 'Uploaded Document';
      const files = w.props?.uploadedFiles || [];
      if (files.length > 0) {
        formData[key] = w.props?.allowMultiple ? files : files[0];
      }
      if (w.id) fieldMap[`doc:${w.id}`] = key;
    } else if (w.type === 'MultipleChoice') {
      const key = w.props?.question || w.props?.title || w.id;
      const options = (w.props?.options || []) as any[];
      let selected = (w.props?.selectedValues || []) as string[];
      // Auto-select single option if limited and unselected
      if (selected.length === 0 && options.length === 1 && w.props?.limitPlaces && options[0]?.id) {
        const onlyId = options[0].id;
        setWidgetProps(w, { selectedValues: [onlyId] });
        selected = [onlyId];
      }
      // Store what the guest saw (labels), not internal option ids.
      const labels = options
        .filter((opt: any) => selected.includes(opt.id))
        .map((opt: any) => opt.label || opt.id);
      formData[key] = labels;
      if (w.id) fieldMap[`mc:${w.id}`] = key;
      if (w.id && key !== w.id) {
        formData[w.id] = labels;
      }
    } else if (w.type === 'TimeSlotPicker') {
      const selected = Array.isArray(w.props?.selectedValues) ? (w.props.selectedValues as string[]) : [];
      const key = (w.props?.title || 'Entry Time Slots').trim();
      const readable = selected.map((id: string) => {
        const parsed = parseTimeSlotOptionId(id);
        return parsed ? parsed.fullLabel : id;
      });
      formData[key] = readable;
      if (selected.length > 0) {
        formData.__time_slots__ = selected;
      }
      if (w.id) fieldMap['ts:' + w.id] = key;
    }
  });

  if (Object.keys(fieldMap).length > 0) {
    formData._field_map = fieldMap;
  }

  const sessions = selectedSessionsIn(activePage.value.widget_tree);
  if (sessions.length) {
    formData[SESSIONS_ANSWER_KEY] = sessions;
  }

  // Only real answers: placeholders are added once, at submission, so a later
  // page without a name field cannot overwrite the name given earlier.
  if (!formData.email && userEmail) formData.email = userEmail;
  const userName = composeGuestName(nameParts);
  if (!formData.fullName && userName) formData.fullName = userName;
  if (!formData.phone && userPhone) {
    formData.phone = userPhone;
    formData.whatsapp = userPhone;
  }
  if (activeQueueWishlist.value.length > 0) {
    formData[WISHLIST_ANSWER_KEY] = activeQueueWishlist.value.map(e => ({ ...e }));
  }
  if (activeQueueEngravingOrder.value.length > 0) {
    formData[ENGRAVING_ANSWER_KEY] = activeQueueEngravingOrder.value.map(item => ({ ...item }));
  }
  return formData;
}

function validateActivePageRequiredFields(): boolean {
  let allValid = true;
  let firstInvalidWidget: any = null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  activePage.value.widget_tree.forEach((w) => {
    if (w.type === 'FieldInput') {
      const isValid = validateField(w, true);
      if (!isValid) {
        allValid = false;
        if (!firstInvalidWidget) firstInvalidWidget = w;
      }
    } else if (w.type === 'RegistrationForm' || w.type === 'RaffleForm') {
      if (
        w.type === 'RaffleForm' &&
        w.props?.showSizePicker !== false &&
        w.props?.sizeRequired !== false &&
        raffleSizesFor(w).length > 0 &&
        !String(w.props?.selectedSize || '').trim()
      ) {
        w.props.sizeError = 'Please choose an option to continue.';
        allValid = false;
        if (!firstInvalidWidget) firstInvalidWidget = w;
        triggerFieldShake(`${w.id}_size`);
      }
      const fields = (w.props?.fields || []) as any[];
      fields.forEach((f: any) => {
        if (f.required !== false) {
          if (f.type === 'file') {
            const uploaded = Array.isArray(f.uploadedFiles) ? f.uploadedFiles.length : 0;
            if (!uploaded && !f.value && !f.fileData) {
              f.errorMessage = `Please upload ${(f.name || 'the document').toLowerCase()}.`;
              allValid = false;
              if (!firstInvalidWidget) firstInvalidWidget = w;
              triggerFieldShake(`${w.id}_${f.id}`);
            }
          } else {
            const val = String(f.value || '').trim();
            if (!val) {
              f.errorMessage = `Please enter your ${(f.name || 'details').toLowerCase()}.`;
              allValid = false;
              if (!firstInvalidWidget) firstInvalidWidget = w;
              triggerFieldShake(`${w.id}_${f.id}`);
            } else if ((f.type === 'email' || /e-?mail/i.test(f.name || '')) && !emailRegex.test(val)) {
              f.errorMessage = 'Please enter a valid email address.';
              allValid = false;
              if (!firstInvalidWidget) firstInvalidWidget = w;
              triggerFieldShake(`${w.id}_${f.id}`);
            }
          }
        }
      });
    } else if (w.type === 'DocumentUpload') {
      if (w.props?.required && (!w.props.uploadedFiles || !w.props.uploadedFiles.length)) {
        w.props.errorMessage = `Please upload ${w.props.title || 'the required document'}.`;
        allValid = false;
        if (!firstInvalidWidget) firstInvalidWidget = w;
        triggerFieldShake(w.id);
      }
    } else if (w.type === 'TimeSlotPicker') {
      const isReq = w.props?.required !== false;
      const minSel = Math.max(1, Number(w.props?.minSelections) || 1);
      const selected = Array.isArray(w.props?.selectedValues) ? w.props.selectedValues : [];
      if (isReq && selected.length < minSel) {
        allValid = false;
        if (!firstInvalidWidget) firstInvalidWidget = w;
        triggerFieldShake(w.id);
      }
    } else if (w.type === 'MultipleChoice') {
      const isReq = w.props?.required !== false || Boolean(w.props?.limitPlaces);
      if (isReq) {
        const options = (w.props?.options || []) as any[];
        let selected = (w.props?.selectedValues || []) as string[];
        // Auto-select single option if limited and unselected
        if (selected.length === 0 && options.length === 1 && w.props?.limitPlaces && options[0]?.id) {
          const onlyId = options[0].id;
          setWidgetProps(w, { selectedValues: [onlyId] });
          selected = [onlyId];
        }
        const selectedSet = new Set(selected);
        const isDisclaimer = w.props?.variant === 'disclaimer-checklist' || w.props?.variant === 'disclaimer-agree';
        const requireAllBoxes = isDisclaimer && w.props?.requireAll !== false;
        const ok = requireAllBoxes
          ? (options.length > 0 && options.every((o: any) => selectedSet.has(o.id) || Boolean(o.selected)))
          : (selected.length > 0 || options.some((o: any) => o.selected));
        if (!ok) {
          allValid = false;
          if (!firstInvalidWidget) firstInvalidWidget = w;
        }
      }
    }
  });

  if (!allValid && firstInvalidWidget) {
    scrollToWidget(firstInvalidWidget.id);
  }
  return allValid;
}

const accessVerificationRefs = new Map<string, any>();

function setAccessVerificationRef(widgetId: string, el: any) {
  if (el) accessVerificationRefs.set(widgetId, el);
  else accessVerificationRefs.delete(widgetId);
}

const verificationUiState = ref<'idle' | 'checking' | 'verified' | 'exiting' | 'error'>('idle');
const activeVerificationConfirm = ref<VerificationConfirmRequestPayload | null>(null);
const activeVerificationFallback = ref<VerificationFallbackRequestPayload | null>(null);

const displayedVerificationConfirm = computed(() => {
  if (activeVerificationConfirm.value) {
    return { ...activeVerificationConfirm.value, isStudioSample: false };
  }
  if (!props.isLivePage && !props.isMiniPreview && props.isSelected && editorStore.verificationConfirmPreview) {
    return { ...editorStore.verificationConfirmPreview, isStudioSample: true };
  }
  return null;
});

const displayedVerificationFallback = computed(() => {
  if (activeVerificationFallback.value) {
    return { ...activeVerificationFallback.value, isStudioSample: false };
  }
  if (!props.isLivePage && !props.isMiniPreview && props.isSelected && editorStore.verificationFallbackPreview) {
    return { ...editorStore.verificationFallbackPreview, isStudioSample: true };
  }
  return null;
});

function handleVerificationFallbackRequest(payload: VerificationFallbackRequestPayload) {
  activeVerificationFallback.value = payload;
}

function handleVerificationFallbackSwitch() {
  if (editorStore.verificationFallbackPreview && !activeVerificationFallback.value) {
    editorStore.verificationFallbackPreview = null;
    return;
  }
  const req = activeVerificationFallback.value;
  activeVerificationFallback.value = null;
  const widgetInstance = req?.widgetId
    ? accessVerificationRefs.get(req.widgetId)
    : Array.from(accessVerificationRefs.values())[0];
  if (widgetInstance?.switchToFallback) {
    widgetInstance.switchToFallback();
  }
}

function handleVerificationFallbackDismiss() {
  if (editorStore.verificationFallbackPreview && !activeVerificationFallback.value) {
    editorStore.verificationFallbackPreview = null;
    return;
  }
  const req = activeVerificationFallback.value;
  activeVerificationFallback.value = null;
  const widgetInstance = req?.widgetId
    ? accessVerificationRefs.get(req.widgetId)
    : Array.from(accessVerificationRefs.values())[0];
  if (widgetInstance?.focusAfterFallbackDismiss) {
    widgetInstance.focusAfterFallbackDismiss();
  }
}

function formatConfirmPhoneValue(raw: string): string {
  const trimmed = String(raw || '').trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return trimmed;
  if (trimmed.startsWith('+62') || digits.startsWith('62')) {
    const local = digits.startsWith('62') ? digits.slice(2) : digits;
    const chunks = local.match(/^(\d{3})(\d{4})(\d+)$/);
    return chunks ? `+62 ${chunks[1]} ${chunks[2]} ${chunks[3]}` : `+62 ${local}`;
  }
  if (digits.startsWith('0')) {
    const chunks = digits.match(/^(\d{4})(\d{4})(\d+)$/);
    return chunks ? `${chunks[1]} ${chunks[2]} ${chunks[3]}` : trimmed;
  }
  const generic = digits.match(/^(\d{3,4})(\d{4})(\d+)$/);
  return generic ? `${generic[1]} ${generic[2]} ${generic[3]}` : trimmed;
}

const verificationConfirmLayout = computed(() => {
  const modal = displayedVerificationConfirm.value;
  if (!modal) return null;
  const fields = Array.isArray(modal.fields) ? modal.fields : [];

  const isNameField = (f: { key: string; label: string }) => {
    const k = f.key.toLowerCase();
    const l = f.label.toLowerCase();
    return k === 'full_name' || k === 'name' || k === 'nama' || l === 'full name' || l === 'nama';
  };
  const isRoleField = (f: { key: string; label: string }) => {
    const s = `${f.key} ${f.label}`.toLowerCase();
    return /\b(job\s*position|position|role|jabatan|title)\b/.test(s);
  };
  const isOrgField = (f: { key: string; label: string }) => {
    const s = `${f.key} ${f.label}`.toLowerCase();
    return /\b(organization|organisation|company|brand|branch|store|outlet|perusahaan|department|divisi)\b/.test(s);
  };
  const isPhoneField = (f: { key: string; label: string }) => {
    const s = `${f.key} ${f.label}`.toLowerCase();
    return /\b(phone|whatsapp|wa|telp|mobile|hp)\b/.test(s);
  };
  const isMonoField = (f: { key: string; label: string }) => {
    const s = `${f.key} ${f.label}`.toLowerCase();
    return isPhoneField(f) || /\b(id|nik|nip|code|kode|employee|badge|member)\b/.test(s);
  };

  const heroName = fields.find(isNameField) || null;
  const usedKeys = new Set<string>();
  if (heroName) usedKeys.add(heroName.key);

  let heroSubline = '';
  if (heroName) {
    const roleField = fields.find(f => !usedKeys.has(f.key) && isRoleField(f));
    const orgField = fields.find(f => !usedKeys.has(f.key) && isOrgField(f));
    const subParts: string[] = [];
    if (roleField?.value) {
      subParts.push(roleField.value);
      usedKeys.add(roleField.key);
    }
    if (orgField?.value && orgField.value !== roleField?.value) {
      subParts.push(orgField.value);
      usedKeys.add(orgField.key);
    }
    heroSubline = subParts.join(' · ');
  }

  const remaining = fields
    .filter(f => !usedKeys.has(f.key))
    .map(f => {
      const phone = isPhoneField(f);
      const displayValue = phone ? formatConfirmPhoneValue(f.value) : f.value;
      const isLong = displayValue.length > 22 || f.key.toLowerCase() === 'email';
      return {
        ...f,
        displayValue,
        isMono: isMonoField(f),
        spanFull: isLong
      };
    });

  // Prevent awkward lonely half-column on the final row of the 2-col grid
  let colCursor = 0;
  for (let i = 0; i < remaining.length; i++) {
    const item = remaining[i];
    if (item.spanFull) {
      colCursor = 0;
    } else {
      const isLast = i === remaining.length - 1;
      const nextIsFull = !isLast && remaining[i + 1].spanFull;
      if (colCursor === 0 && (isLast || nextIsFull)) {
        item.spanFull = true;
        colCursor = 0;
      } else {
        colCursor = (colCursor + 1) % 2;
      }
    }
  }

  return {
    heroName,
    heroSubline,
    gridFields: remaining
  };
});

function handleVerificationConfirmRequest(payload: VerificationConfirmRequestPayload) {
  activeVerificationConfirm.value = payload;
}

function handleVerificationConfirmYes() {
  if (editorStore.verificationConfirmPreview && !activeVerificationConfirm.value) {
    editorStore.verificationConfirmPreview = null;
    return;
  }
  const req = activeVerificationConfirm.value;
  if (!req) return;
  activeVerificationConfirm.value = null;
  const widgetInstance = req.widgetId
    ? accessVerificationRefs.get(req.widgetId)
    : Array.from(accessVerificationRefs.values())[0];
  if (widgetInstance?.confirmVerified) {
    widgetInstance.confirmVerified(req.pendingPayload);
  } else if (req.pendingPayload.isPreview) {
    goToNextPage(undefined, req.pendingPayload.targetPageId);
  } else {
    emit('access-verified', req.pendingPayload);
  }
}

function handleVerificationConfirmNo() {
  if (editorStore.verificationConfirmPreview && !activeVerificationConfirm.value) {
    editorStore.verificationConfirmPreview = null;
    return;
  }
  const req = activeVerificationConfirm.value;
  activeVerificationConfirm.value = null;
  const widgetInstance = req?.widgetId
    ? accessVerificationRefs.get(req.widgetId)
    : Array.from(accessVerificationRefs.values())[0];
  if (widgetInstance?.resetAfterDecline) {
    widgetInstance.resetAfterDecline();
  }
}

const isVerificationFocusedPage = computed(() =>
  !isTicketPage.value && (activePage.value?.widget_tree || []).some(w => w.type === 'AccessVerification' && !w.isHidden)
);

const isMenuCatalogFocusedPage = computed(() =>
  !isTicketPage.value && (activePage.value?.widget_tree || []).some(w => w.type === 'MenuCatalog' && !w.isHidden)
);

const isEngravingFocusedPage = computed(() =>
  !isTicketPage.value && (activePage.value?.widget_tree || []).some(w => w.type === 'EngravingOrder' && !w.isHidden)
);

const isRulesBriefingFocusedPage = computed(() =>
  !isTicketPage.value && (activePage.value?.widget_tree || []).some(w => w.type === 'RulesBriefing' && !w.isHidden)
);

const isTimeSlotFocusedPage = computed(() => {
  if (isTicketPage.value) return false;
  const visible = (activePage.value?.widget_tree || []).filter(w => !w.isHidden && w.type !== 'ModalOverlay');
  return visible.some(w => w.type === 'TimeSlotPicker') && !visible.some(w => w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm');
});

const campaignEngravingWidget = computed(() => {
  const pagesToScan = Array.isArray(props.campaignPages) && props.campaignPages.length > 0
    ? props.campaignPages
    : editorStore.pages;
  for (const p of pagesToScan) {
    const found = (p?.widget_tree || []).find(w => w.type === 'EngravingOrder' && !w.isHidden);
    if (found) return found;
  }
  return null;
});

const activeQueueEngravingOrder = computed<PassEngravingItem[]>(() => {
  if (isLivePass.value && Array.isArray(livePass?.engravingOrder) && livePass.engravingOrder.length > 0) {
    return livePass.engravingOrder;
  }
  return editorStore.draftEngravingOrder || [];
});

const displayQueueEngravingItems = computed<PassEngravingItem[]>(() => {
  if (activeQueueEngravingOrder.value.length > 0) return activeQueueEngravingOrder.value;
  if (!props.isLivePage && !props.isPreviewModal && campaignEngravingWidget.value) {
    return ENGRAVING_SAMPLE_ITEMS.slice(0, 3);
  }
  return [];
});

const showQueueEngravingModule = computed(() =>
  displayQueueEngravingItems.value.length > 0
);

function getQueueEngravingItemStyle(item: PassEngravingItem) {
  const font = resolveEngravingFont(item.fontId, campaignEngravingWidget.value?.props?.fontLabelOverrides);
  const scale = font.summaryScale ?? 1;
  return {
    fontFamily: item.fontFamily || font.fontFamily,
    fontWeight: font.fontWeight ?? 400,
    fontStyle: font.fontStyle ?? 'normal',
    letterSpacing: font.letterSpacing ?? '0.02em',
    fontSize: `${Math.round(20 * scale)}px`
  };
}

function getEngraverModalFontStyle(item: PassEngravingItem) {
  const font = resolveEngravingFont(item.fontId, campaignEngravingWidget.value?.props?.fontLabelOverrides);
  const scale = font.summaryScale ?? 1;
  return {
    fontFamily: item.fontFamily || font.fontFamily,
    fontWeight: font.fontWeight ?? 400,
    fontStyle: font.fontStyle ?? 'normal',
    letterSpacing: font.letterSpacing ?? '0.02em',
    fontSize: `${Math.round(30 * scale)}px`
  };
}

function handleEngravingOrderChange(items: PassEngravingItem[]) {
  editorStore.draftEngravingOrder = (items || []).map(item => ({ ...item }));
}

function handleEngravingOrderConfirm(widget: any, items: PassEngravingItem[]) {
  handleEngravingOrderChange(items);
  handleActionButtonClick(widget, 'primary');
}

function handleRulesBriefingAgree(widget: any) {
  if (props.isLivePage || props.isPreviewModal) {
    handleActionButtonClick(widget, 'primary');
  }
}

function handleTimeSlotConfirm(widget: any) {
  if (isTimeSlotFocusedPage.value && (props.isLivePage || props.isPreviewModal)) {
    handleActionButtonClick(widget, 'primary');
  }
}

const engravingComponentRefs = new Map<string, { triggerPrimaryAction?: () => void }>();
const engravingUiStates = reactive<Record<string, { pendingCount: number; isEditing: boolean; sheetOpen: boolean }>>({});

function setEngravingRef(widgetId: string, el: unknown) {
  if (el && typeof el === 'object') {
    engravingComponentRefs.set(widgetId, el as { triggerPrimaryAction?: () => void });
  } else {
    engravingComponentRefs.delete(widgetId);
  }
}

function handleEngravingUiState(widgetId: string, st: { pendingCount: number; isEditing: boolean; sheetOpen: boolean }) {
  engravingUiStates[widgetId] = st;
}

const menuCatalogSelectedCounts = reactive<Record<string, number>>({});
const menuCatalogActiveQty = reactive<Record<string, number>>({});
const menuCatalogActiveMaxQty = reactive<Record<string, number>>({});
const menuCatalogActiveSoldOut = reactive<Record<string, boolean>>({});
const menuCatalogHasOpenModal = reactive<Record<string, boolean>>({});
const menuCatalogComponentRefs = new Map<
  string,
  {
    openTurntableQtyModal?: () => void;
    openWishlistSheet?: () => void;
    incrementActiveQty?: () => void;
    decrementActiveQty?: () => void;
  }
>();

function setMenuCatalogRef(widgetId: string, el: unknown) {
  if (el && typeof el === 'object') {
    menuCatalogComponentRefs.set(
      widgetId,
      el as {
        openTurntableQtyModal?: () => void;
        openWishlistSheet?: () => void;
        incrementActiveQty?: () => void;
        decrementActiveQty?: () => void;
      }
    );
  } else {
    menuCatalogComponentRefs.delete(widgetId);
  }
}

function openMenuCatalogQtyModal(widgetId: string) {
  menuCatalogComponentRefs.get(widgetId)?.openTurntableQtyModal?.();
}

function openMenuCatalogWishlistSheet(widgetId: string) {
  menuCatalogComponentRefs.get(widgetId)?.openWishlistSheet?.();
}

function incrementMenuCatalogActiveQty(widgetId: string) {
  menuCatalogComponentRefs.get(widgetId)?.incrementActiveQty?.();
}

function decrementMenuCatalogActiveQty(widgetId: string) {
  menuCatalogComponentRefs.get(widgetId)?.decrementActiveQty?.();
}

const campaignHasLiveQueuePass = computed(() => {
  const pagesToScan = Array.isArray(props.campaignPages) && props.campaignPages.length > 0
    ? props.campaignPages
    : editorStore.pages;
  return pagesToScan.some(
    p => p.kind !== 'ticket' && p.kind !== 'email' && (p?.widget_tree || []).some(
      w => !w.isHidden && (w.type === 'LiveQueuePass' || (w.type === 'GuestEPass' && w.props?.passMode === 'queue'))
    )
  );
});

function getMenuCatalogContinueLabel(widget: any): string {
  const explicit = String(
    widget?.props?.buttonLabel ||
    widget?.props?.label ||
    widget?.props?.buttonText ||
    widget?.props?.ctaLabel ||
    ''
  ).trim();
  if (explicit && explicit.toUpperCase() !== 'CONTINUE') {
    return explicit;
  }
  if (campaignHasLiveQueuePass.value) {
    return 'JOIN QUEUE';
  }
  return explicit || 'CONTINUE';
}

function resolveDefaultMenuCatalogTargetPageId(): string | undefined {
  const pagesToScan = Array.isArray(props.campaignPages) && props.campaignPages.length > 0
    ? props.campaignPages
    : editorStore.pages;
  const regPage = pagesToScan.find(
    p => p.id !== activePage.value?.id && p.kind !== 'ticket' && p.kind !== 'email' && (p?.widget_tree || []).some(
      w => !w.isHidden && (w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm' || w.type === 'AccessVerification')
    )
  );
  return regPage?.id;
}

function isMenuWishlistEnabled(widget: any): boolean {
  return widget?.props?.wishlistEnabled === true;
}

const campaignWishlistEnabled = computed(() =>
  isMenuWishlistEnabled(campaignMenuCatalogWidget.value)
);

function handleMenuCatalogRightCtaClick(widget: any) {
  if (isMenuWishlistEnabled(widget) && (menuCatalogSelectedCounts[widget.id] || 0) > 0) {
    openMenuCatalogWishlistSheet(widget.id);
    return;
  }
  handleActionButtonClick(widget, 'primary');
}

function handlePrimaryStickyClick(widget: any) {
  if (widget?.type === 'EngravingOrder') {
    if (!props.isLivePage && !props.isPreviewModal) {
      handleActionButtonClick(widget, 'primary');
    } else {
      engravingComponentRefs.get(widget.id)?.triggerPrimaryAction?.();
    }
    return;
  }
  if (widget?.type === 'MenuCatalog') {
    if (isMenuWishlistEnabled(widget) && (menuCatalogSelectedCounts[widget.id] || 0) > 0) {
      openMenuCatalogWishlistSheet(widget.id);
    } else {
      handleActionButtonClick(widget, 'primary');
    }
    return;
  }
  if (widget?.type === 'LiveQueuePass' || widget?.props?.passMode === 'queue') {
    const st = getQueueStatus(widget);
    if (st.kind === 'red' || st.kind === 'black') {
      openQueueRejoinConfirmSheet(widget);
      return;
    }
    if (st.isSelfLine && st.kind === 'green') {
      engraverOpenConfirmWidget.value = widget;
      return;
    }
    if (st.isSelfLine && st.kind === 'yellow') {
      void openEngraverOrderModal(widget);
      return;
    }
    if (st.kind === 'calling' || st.kind === 'dropoff' || st.kind === 'ready_pickup') {
      openQueuePassDetailsSheet(widget);
      return;
    }
    openQueuePassDetailsSheet(widget);
    return;
  }
  handleActionButtonClick(widget, 'primary');
}

function areWishlistEntriesEqual(a: PassWishlistItem[], b: PassWishlistItem[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].key !== b[i].key || a[i].qty !== b[i].qty) return false;
  }
  return true;
}

function handleMenuCatalogSelectionChange(
  widgetId: string,
  payload: {
    count: number;
    itemIds: string[];
    activeQty?: number;
    activeMaxQty?: number;
    activeSoldOut?: boolean;
    hasOpenModal?: boolean;
    entries?: PassWishlistItem[];
  }
) {
  menuCatalogSelectedCounts[widgetId] = payload?.count || 0;
  menuCatalogActiveQty[widgetId] = payload?.activeQty || 0;
  menuCatalogActiveMaxQty[widgetId] = typeof payload?.activeMaxQty === 'number' ? payload.activeMaxQty : 99;
  menuCatalogActiveSoldOut[widgetId] = Boolean(payload?.activeSoldOut);
  menuCatalogHasOpenModal[widgetId] = Boolean(payload?.hasOpenModal);
  if (Array.isArray(payload?.entries) && !areWishlistEntriesEqual(editorStore.draftMenuWishlist || [], payload.entries)) {
    editorStore.draftMenuWishlist = payload.entries.map(e => ({ ...e }));
    if (isLivePass.value && livePass?.updateWishlist) {
      void livePass.updateWishlist(payload.entries);
    }
  }
}

// ── Live Queue Pass Wishlist Module & Full-Screen Menu Catalog Overlay ──────
const campaignMenuCatalogWidget = computed(() => {
  const pagesToScan = Array.isArray(props.campaignPages) && props.campaignPages.length > 0
    ? props.campaignPages
    : editorStore.pages;
  for (const p of pagesToScan) {
    const found = (p?.widget_tree || []).find(w => w.type === 'MenuCatalog' && !w.isHidden);
    if (found) return found;
  }
  return null;
});

const activeQueueWishlist = computed<PassWishlistItem[]>(() => {
  if (isLivePass.value && Array.isArray(livePass?.wishlist) && livePass.wishlist.length > 0) {
    return livePass.wishlist;
  }
  return editorStore.draftMenuWishlist || [];
});

const activeQueueWishlistTotal = computed(() =>
  activeQueueWishlist.value.reduce((sum, e) => sum + (Number(e.qty) > 0 ? Number(e.qty) : 0), 0)
);

const activeLiveQueuePassStatus = computed(() => {
  if (isTicketPage.value) return null;
  if (isLivePass.value && livePass?.waitlisted) return null;
  const qWidget = (activePage.value?.widget_tree || []).find(
    w => !w.isHidden && (w.type === 'LiveQueuePass' || w.props?.passMode === 'queue')
  );
  if (!qWidget) return null;
  return getQueueStatus(qWidget);
});

const queueStatusInfoWidget = ref<any | null>(null);
const queueRejoinConfirmWidget = ref<any | null>(null);
const queuePassDetailsWidget = ref<any | null>(null);
const engraverOpenConfirmWidget = ref<any | null>(null);
const engraverOrderModalWidget = ref<any | null>(null);
const engraverCloseConfirmOpen = ref<boolean>(false);
const isCompletingEngraving = ref<boolean>(false);
const engravingCompleteOrbState = ref<'idle' | 'checking' | 'verified' | 'exiting'>('idle');
const engravingCompleteCheckVisible = ref<boolean>(true);
const engravingCompleteAnimKey = ref<number>(0);
const engravingCompleteTimers: ReturnType<typeof setTimeout>[] = [];

function clearEngravingCompleteTimers() {
  while (engravingCompleteTimers.length > 0) {
    const t = engravingCompleteTimers.pop();
    if (t) clearTimeout(t);
  }
}

function startEngravingCompleteOrbitSequence() {
  clearEngravingCompleteTimers();
  engravingCompleteCheckVisible.value = false;
  engravingCompleteOrbState.value = 'checking';
  // 2.00s smooth particle orbit -> morph into luminous 707 Blue & dissolve
  engravingCompleteTimers.push(setTimeout(() => {
    engravingCompleteOrbState.value = 'verified';
  }, 2000));
  // 2.38s (right as luminous blue dots evaporate) -> draw hero check-circle cleanly in the exact same center spot
  engravingCompleteTimers.push(setTimeout(() => {
    engravingCompleteAnimKey.value += 1;
    engravingCompleteCheckVisible.value = true;
  }, 2380));
  // 2.90s (once particles fully clear) -> stop inline canvas loop cleanly
  engravingCompleteTimers.push(setTimeout(() => {
    engravingCompleteOrbState.value = 'idle';
  }, 2900));
}

const slideDoneTrackRef = ref<HTMLElement | null>(null);
const slideDoneProgress = ref<number>(0);
const slideDoneTranslatePx = ref<number>(0);
const isDraggingSlideDone = ref<boolean>(false);
let slideDoneStartClientX = 0;
let slideDoneMaxTravel = 220;
let engraverHistoryGuardActive = false;

function onEngraverPopState() {
  if (!engraverOrderModalWidget.value) return;
  const st = getQueueStatus(engraverOrderModalWidget.value);
  if (st.kind === 'completed' || isCompletingEngraving.value) {
    engraverHistoryGuardActive = false;
    return;
  }
  // Re-push guard entry so browser swipe-back / Back button never exits the engraving order screen silently
  try {
    window.history.pushState({ engravingOrderGuard: true }, '');
  } catch { /* ignore history restrictions */ }
  engraverCloseConfirmOpen.value = true;
}

function onEngraverKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return;
  if (!engraverOrderModalWidget.value) return;
  e.preventDefault();
  e.stopPropagation();
  requestCloseEngraverOrderModal();
}

function onEngraverBeforeUnload(e: BeforeUnloadEvent) {
  if (!engraverOrderModalWidget.value || isCompletingEngraving.value) return;
  const st = getQueueStatus(engraverOrderModalWidget.value);
  if (st.kind === 'completed') return;
  e.preventDefault();
  e.returnValue = 'Do not close this screen if your item is still being engraved.';
}

function attachEngraverModalGuards() {
  if (typeof window === 'undefined') return;
  if (!engraverHistoryGuardActive) {
    try {
      window.history.pushState({ engravingOrderGuard: true }, '');
      engraverHistoryGuardActive = true;
    } catch { /* ignore */ }
  }
  window.addEventListener('popstate', onEngraverPopState);
  window.addEventListener('keydown', onEngraverKeyDown, true);
  window.addEventListener('beforeunload', onEngraverBeforeUnload);
}

function detachEngraverModalGuards() {
  if (typeof window === 'undefined') return;
  window.removeEventListener('popstate', onEngraverPopState);
  window.removeEventListener('keydown', onEngraverKeyDown, true);
  window.removeEventListener('beforeunload', onEngraverBeforeUnload);
  engraverHistoryGuardActive = false;
}

async function confirmOpenEngraverOrderModal() {
  const widget = engraverOpenConfirmWidget.value;
  engraverOpenConfirmWidget.value = null;
  if (!widget) return;
  await openEngraverOrderModal(widget);
}

async function openEngraverOrderModal(widget: any) {
  engraverOrderModalWidget.value = widget;
  engraverCloseConfirmOpen.value = false;
  slideDoneProgress.value = 0;
  slideDoneTranslatePx.value = 0;
  isDraggingSlideDone.value = false;
  attachEngraverModalGuards();

  // Trigger "Now Engraving" phase right when the customer opens their Order Modal for the engraver
  if (isLivePass.value && livePass?.code) {
    if (
      liveGuestCheckedInAt.value &&
      !liveGuestCheckedOutAt.value &&
      liveGuestQueueStatus.value !== 'engraving' &&
      liveGuestQueueStatus.value !== 'completed'
    ) {
      liveGuestQueueStatus.value = 'engraving';
      if (livePass) livePass.queueStatus = 'engraving';
      try {
        const res = await selfEngravingStage(
          livePass.code,
          'start',
          livePass.pageId || props.submissionPageId || activePage.value?.id
        );
        if (res?.queue_status) {
          liveGuestQueueStatus.value = String(res.queue_status);
          if (livePass) livePass.queueStatus = liveGuestQueueStatus.value;
        }
      } catch (err: any) {
        editorStore.showToast(err?.message || 'Could not start engraving status.');
      }
    }
  } else if (widget && !props.isPreviewModal) {
    // In Studio preview, switch the pass to "Now Engraving" so editors see the live transition
    if (widget.props?.previewState === 'green') {
      editorStore.updateWidgetProps(widget.id, { previewState: 'yellow' });
    }
  }
}

function requestCloseEngraverOrderModal() {
  const widget = engraverOrderModalWidget.value;
  if (!widget) return;
  if (getQueueStatus(widget).kind === 'completed') {
    closeEngraverOrderModalForce();
    return;
  }
  engraverCloseConfirmOpen.value = true;
}

function closeEngraverOrderModalForce() {
  engraverCloseConfirmOpen.value = false;
  engraverOrderModalWidget.value = null;
  slideDoneProgress.value = 0;
  slideDoneTranslatePx.value = 0;
  isDraggingSlideDone.value = false;
  detachEngraverModalGuards();
}

function minimizeEngraverOrderModal() {
  closeEngraverOrderModalForce();
}

async function completeEngravingOrder() {
  if (isCompletingEngraving.value) return;
  const widget = engraverOrderModalWidget.value;
  isCompletingEngraving.value = true;
  engraverCloseConfirmOpen.value = false;
  try {
    if (isLivePass.value && livePass?.code) {
      const res = await selfEngravingStage(
        livePass.code,
        'complete',
        livePass.pageId || props.submissionPageId || activePage.value?.id
      );
      liveGuestQueueStatus.value = String(res?.queue_status || 'completed');
      liveGuestCheckedOutAt.value = res?.checked_out_at || new Date().toISOString();
      if (livePass) {
        livePass.queueStatus = liveGuestQueueStatus.value;
        livePass.checkedOutAt = liveGuestCheckedOutAt.value;
      }
      closeEngraverOrderModalForce();
      startEngravingCompleteOrbitSequence();
    } else {
      if (widget && !props.isPreviewModal) {
        editorStore.updateWidgetProps(widget.id, { previewState: 'completed' });
      }
      liveGuestQueueStatus.value = 'completed';
      liveGuestCheckedOutAt.value = new Date().toISOString();
      closeEngraverOrderModalForce();
      startEngravingCompleteOrbitSequence();
    }
  } catch (err: any) {
    slideDoneProgress.value = 0;
    slideDoneTranslatePx.value = 0;
    editorStore.showToast(err?.message || 'Could not complete order. Please try again.');
  } finally {
    isCompletingEngraving.value = false;
  }
}

let slideDoneScale = 1;

function onSlideDonePointerMove(e: PointerEvent) {
  if (!isDraggingSlideDone.value) return;
  const delta = Math.max(0, Math.min(slideDoneMaxTravel, (e.clientX - slideDoneStartClientX) / slideDoneScale));
  slideDoneTranslatePx.value = delta;
  slideDoneProgress.value = slideDoneMaxTravel > 0 ? delta / slideDoneMaxTravel : 0;
}

function onSlideDonePointerUp() {
  if (!isDraggingSlideDone.value) return;
  isDraggingSlideDone.value = false;
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', onSlideDonePointerMove);
    window.removeEventListener('pointerup', onSlideDonePointerUp);
    window.removeEventListener('pointercancel', onSlideDonePointerUp);
  }
  if (slideDoneProgress.value >= 0.85) {
    slideDoneProgress.value = 1;
    slideDoneTranslatePx.value = slideDoneMaxTravel;
    setTimeout(() => {
      if (engraverOrderModalWidget.value && !isCompletingEngraving.value) {
        engraverCloseConfirmOpen.value = true;
      }
    }, 620);
  } else {
    slideDoneProgress.value = 0;
    slideDoneTranslatePx.value = 0;
  }
}

function onSlideDonePointerDown(e: PointerEvent) {
  if (isCompletingEngraving.value || slideDoneProgress.value >= 0.85) return;
  const trackEl = slideDoneTrackRef.value;
  if (!trackEl) return;
  const rect = trackEl.getBoundingClientRect();
  const unscaledW = trackEl.offsetWidth || rect.width;
  slideDoneScale = unscaledW > 0 ? (rect.width / unscaledW) || 1 : 1;
  slideDoneMaxTravel = Math.max(40, unscaledW - 56);
  slideDoneStartClientX = e.clientX - slideDoneTranslatePx.value * slideDoneScale;
  isDraggingSlideDone.value = true;
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onSlideDonePointerMove);
    window.addEventListener('pointerup', onSlideDonePointerUp);
    window.addEventListener('pointercancel', onSlideDonePointerUp);
  }
}

const slideOpenTrackRef = ref<HTMLElement | null>(null);
const slideOpenProgress = ref<number>(0);
const slideOpenTranslatePx = ref<number>(0);
const isDraggingSlideOpen = ref<boolean>(false);
let slideOpenStartClientX = 0;
let slideOpenMaxTravel = 220;
let slideOpenScale = 1;

watch(engraverOpenConfirmWidget, () => {
  slideOpenProgress.value = 0;
  slideOpenTranslatePx.value = 0;
  isDraggingSlideOpen.value = false;
});

watch(engraverCloseConfirmOpen, (open) => {
  if (!open && !isCompletingEngraving.value) {
    slideDoneProgress.value = 0;
    slideDoneTranslatePx.value = 0;
    isDraggingSlideDone.value = false;
  }
});

function onSlideOpenPointerMove(e: PointerEvent) {
  if (!isDraggingSlideOpen.value) return;
  const delta = Math.max(0, Math.min(slideOpenMaxTravel, (e.clientX - slideOpenStartClientX) / slideOpenScale));
  slideOpenTranslatePx.value = delta;
  slideOpenProgress.value = slideOpenMaxTravel > 0 ? delta / slideOpenMaxTravel : 0;
}

function onSlideOpenPointerUp() {
  if (!isDraggingSlideOpen.value) return;
  isDraggingSlideOpen.value = false;
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', onSlideOpenPointerMove);
    window.removeEventListener('pointerup', onSlideOpenPointerUp);
    window.removeEventListener('pointercancel', onSlideOpenPointerUp);
  }
  if (slideOpenProgress.value >= 0.85) {
    slideOpenProgress.value = 1;
    slideOpenTranslatePx.value = slideOpenMaxTravel;
    setTimeout(() => {
      void confirmOpenEngraverOrderModal();
    }, 620);
  } else {
    slideOpenProgress.value = 0;
    slideOpenTranslatePx.value = 0;
  }
}

function onSlideOpenPointerDown(e: PointerEvent) {
  if (slideOpenProgress.value >= 0.85) return;
  const trackEl = slideOpenTrackRef.value;
  if (!trackEl) return;
  const rect = trackEl.getBoundingClientRect();
  const unscaledW = trackEl.offsetWidth || rect.width;
  slideOpenScale = unscaledW > 0 ? (rect.width / unscaledW) || 1 : 1;
  slideOpenMaxTravel = Math.max(40, unscaledW - 56);
  slideOpenStartClientX = e.clientX - slideOpenTranslatePx.value * slideOpenScale;
  isDraggingSlideOpen.value = true;
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onSlideOpenPointerMove);
    window.addEventListener('pointerup', onSlideOpenPointerUp);
    window.addEventListener('pointercancel', onSlideOpenPointerUp);
  }
}

const savePassSheetWidget = ref<any | null>(null);
const queueWishlistModalOpen = ref<boolean>(false);
const queuePassMenuOverlayOpen = ref<boolean>(false);
const overlayFocusedItemId = ref<string | null>(null);
const queueOverlayMenuRef = ref<{
  openTurntableQtyModal?: () => void;
  incrementActiveQty?: () => void;
  decrementActiveQty?: () => void;
} | null>(null);
const overlayWishlistDraft = ref<PassWishlistItem[]>([]);
const overlayWishlistCount = ref<number>(0);
const overlayMenuActiveQty = ref<number>(0);
const overlayMenuActiveSoldOut = ref<boolean>(false);
const overlayMenuHasOpenModal = ref<boolean>(false);

// Live server availability overrides polled while viewing LiveQueuePass so sold-out wishlist rows flag immediately
const queuePassLiveItemsSoldOut = ref<Record<string, boolean>>({});
const queuePassLiveVariantsSoldOut = ref<Record<string, boolean>>({});
let queuePassAvailPollTimer: ReturnType<typeof setInterval> | null = null;

async function fetchQueuePassMenuAvailability() {
  const pid = props.submissionPageId || editorStore.currentProjectId || '';
  if (!pid || !campaignMenuCatalogWidget.value) return;
  if (!(props.isLivePage || props.isPreviewModal)) return;
  try {
    const res = await fetch(`/api/menu-availability/${encodeURIComponent(pid)}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    queuePassLiveItemsSoldOut.value = { ...(data.items || {}) };
    queuePassLiveVariantsSoldOut.value = { ...(data.variants || {}) };
  } catch {
    // Silent fallback
  }
}

watch(
  () => [props.isLivePage, props.isPreviewModal, Boolean(campaignMenuCatalogWidget.value)] as const,
  ([live, prev, hasMenu]) => {
    if (queuePassAvailPollTimer) {
      clearInterval(queuePassAvailPollTimer);
      queuePassAvailPollTimer = null;
    }
    const pageHasQueuePass = (activePage.value?.widget_tree || []).some(
      w => !w.isHidden && (w.type === 'LiveQueuePass' || w.props?.passMode === 'queue')
    );
    if ((live || prev) && hasMenu && pageHasQueuePass) {
      void fetchQueuePassMenuAvailability();
      queuePassAvailPollTimer = setInterval(fetchQueuePassMenuAvailability, 8000);
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('focus', handleFollowGateReturn);
    document.removeEventListener('visibilitychange', handleFollowGateReturn);
  }
  if (followGateFallbackTimer) {
    clearTimeout(followGateFallbackTimer);
    followGateFallbackTimer = null;
  }
  if (queuePassAvailPollTimer) {
    clearInterval(queuePassAvailPollTimer);
    queuePassAvailPollTimer = null;
  }
  detachEngraverModalGuards();
  clearEngravingCompleteTimers();
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', onSlideDonePointerMove);
    window.removeEventListener('pointerup', onSlideDonePointerUp);
    window.removeEventListener('pointercancel', onSlideDonePointerUp);
    window.removeEventListener('pointermove', onSlideOpenPointerMove);
    window.removeEventListener('pointerup', onSlideOpenPointerUp);
    window.removeEventListener('pointercancel', onSlideOpenPointerUp);
  }
});

function isQueueWishlistEntrySoldOut(entry: PassWishlistItem): boolean {
  if (queuePassLiveItemsSoldOut.value[entry.itemId]) return true;
  if (entry.variantId && queuePassLiveVariantsSoldOut.value[`${entry.itemId}::${entry.variantId}`]) return true;
  const catalogItems = campaignMenuCatalogWidget.value?.props?.items;
  if (Array.isArray(catalogItems)) {
    const item = catalogItems.find((i: any) => i.id === entry.itemId);
    if (item?.soldOut) return true;
    if (entry.variantId && Array.isArray(item?.variants)) {
      const v = item.variants.find((vr: any) => vr.id === entry.variantId);
      if (v?.soldOut) return true;
    }
  }
  return false;
}

function formatQueueWishlistLinePrice(rawPrice: string, qty: number): string {
  const s = (rawPrice || '').trim();
  if (!s) return '';
  const kMatch = s.match(/(\d+(?:[.,]\d+)?)\s*k\b/i);
  let unit: number | null = null;
  if (kMatch) {
    const num = Number(kMatch[1].replace(',', '.'));
    if (Number.isFinite(num)) unit = Math.round(num * 1000);
  } else {
    const digits = s.replace(/[^0-9]/g, '');
    if (digits) {
      const n = Number(digits);
      if (Number.isFinite(n) && n > 0) unit = n;
    }
  }
  if (unit !== null && qty >= 1) {
    return `IDR ${(unit * qty).toLocaleString('id-ID')}`;
  }
  return s;
}

function getQueuePhaseCopy(widget: any): { headline: string; subtext: string } {
  const statusObj = getQueueStatus(widget);
  const kind = statusObj.kind;
  const phaseKey = kind === 'completed'
    ? 'completed'
    : (kind === 'dropoff'
      ? 'dropoff'
      : (kind === 'ready_pickup'
          ? 'ready_pickup'
          : (kind === 'calling'
              ? 'calling'
              : (kind === 'yellow'
                  ? (statusObj.isEngravingNow ? 'engraving' : 'almost')
                  : ((kind === 'red' || kind === 'black') ? 'expired' : 'waiting')))));
  const isSelfLine = Boolean(statusObj.isSelfLine);
  const isStayInLine = !isServicePassCampaign() && widget?.props?.queueStyle === 'stay_in_line';
  const defaults: Record<string, { headline: string; subtext: string }> = isSelfLine
    ? {
        dropoff: { headline: 'READY FOR\nENGRAVING LINE', subtext: 'Show this QR to the line host' },
        waiting: { headline: 'YOU’RE IN\nTHE LINE', subtext: 'Open your order when you reach the engraver' },
        almost: { headline: 'YOU’RE IN\nTHE LINE', subtext: 'Open your order when you reach the engraver' },
        engraving: { headline: 'NOW ENGRAVING', subtext: 'Show your order screen to the engraver' },
        calling: { headline: 'NOW ENGRAVING', subtext: 'Show your order screen to the engraver' },
        expired: { headline: 'QUEUE EXPIRED', subtext: 'Your turn has passed' },
        ready_pickup: { headline: 'ENGRAVING\nCOMPLETE', subtext: 'Thank you — enjoy your item!' },
        completed: { headline: 'ENGRAVING\nCOMPLETE', subtext: 'Thank you — enjoy your item!' }
      }
    : (isStayInLine
      ? {
          dropoff: { headline: 'READY FOR\nDROP-OFF', subtext: 'Show this QR to the engraver' },
          waiting: { headline: 'STAY IN LINE', subtext: 'Your item is queued for engraving' },
          almost: { headline: 'GET READY', subtext: 'Have your QR & wishlist ready' },
          engraving: { headline: 'NOW ENGRAVING', subtext: 'Your order is being engraved now' },
          calling: { headline: "IT'S YOUR TURN", subtext: 'Step forward & show your QR' },
          expired: { headline: 'QUEUE EXPIRED', subtext: 'Your turn has passed' },
          ready_pickup: { headline: 'READY FOR\nPICKUP', subtext: 'Show your QR at the counter to collect' },
          completed: { headline: 'ENGRAVING\nCOMPLETE', subtext: 'Thank you — enjoy your item!' }
        }
      : {
          dropoff: { headline: 'READY FOR\nDROP-OFF', subtext: 'Show this QR to the engraver' },
          waiting: { headline: 'RELAX & EXPLORE', subtext: 'You’re in queue' },
          almost: { headline: 'ALMOST YOUR TURN', subtext: 'Head back toward the booth' },
          engraving: { headline: 'NOW ENGRAVING', subtext: 'Your order is being engraved now' },
          calling: { headline: "IT'S YOUR TURN", subtext: 'Show your QR at the counter' },
          expired: { headline: 'QUEUE EXPIRED', subtext: 'Your turn has passed' },
          ready_pickup: { headline: 'READY FOR\nPICKUP', subtext: 'Show your QR at the counter to collect' },
          completed: { headline: 'ENGRAVING\nCOMPLETE', subtext: 'Thank you — enjoy your item!' }
        });
  const custom = widget?.props?.queueStatusCopy?.[phaseKey];
  const def = defaults[phaseKey] || defaults.waiting;
  const headline = typeof custom?.headline === 'string' && custom.headline.trim() ? custom.headline : def.headline;
  const subtext = typeof custom?.subtext === 'string' && custom.subtext.trim() ? custom.subtext : def.subtext;
  return { headline, subtext };
}

function openQueueStatusInfoSheet(widget: any) {
  queueStatusInfoWidget.value = widget;
}

function openQueueRejoinConfirmSheet(widget: any) {
  queueRejoinConfirmWidget.value = widget;
}

function confirmRejoinQueue() {
  const widget = queueRejoinConfirmWidget.value;
  queueRejoinConfirmWidget.value = null;
  if (!widget) return;
  if (isLivePass.value && livePass?.retry) {
    livePass.retry();
    return;
  }
  // In Studio / Preview mode, cleanly transition preview back to Waiting so the full loop is testable
  editorStore.updateWidgetProps(widget.id, { previewState: 'green' });
  editorStore.showToast('Re-joined queue with a fresh number (preview).');
}

function openQueuePassDetailsSheet(widget: any) {
  queuePassDetailsWidget.value = widget;
}

function openQueueWishlistModal() {
  queueWishlistModalOpen.value = true;
}

function editWishlistEntryInMenu(entry: PassWishlistItem) {
  queueWishlistModalOpen.value = false;
  openQueuePassMenuOverlay(entry.itemId);
}

function openMenuFromWishlistModal() {
  queueWishlistModalOpen.value = false;
  openQueuePassMenuOverlay(null);
}

function openQueuePassMenuOverlay(focusItemId: string | null = null) {
  if (!campaignMenuCatalogWidget.value) return;
  overlayFocusedItemId.value = focusItemId;
  overlayWishlistDraft.value = activeQueueWishlist.value.map(e => ({ ...e }));
  overlayWishlistCount.value = activeQueueWishlistTotal.value;
  overlayMenuHasOpenModal.value = false;
  queuePassMenuOverlayOpen.value = true;
}

function closeQueuePassMenuOverlay() {
  queuePassMenuOverlayOpen.value = false;
}

async function persistOverlayWishlist(entries: PassWishlistItem[]) {
  const clean = Array.isArray(entries) ? entries.map(e => ({ ...e })) : [];
  if (areWishlistEntriesEqual(editorStore.draftMenuWishlist || [], clean)) return;
  editorStore.draftMenuWishlist = clean;
  if (isLivePass.value && livePass?.updateWishlist) {
    await livePass.updateWishlist(clean);
  }
}

function saveAndCloseQueuePassMenuOverlay() {
  void persistOverlayWishlist(overlayWishlistDraft.value);
  queuePassMenuOverlayOpen.value = false;
}

function handleOverlayMenuSelectionChange(payload: {
  count: number;
  activeQty?: number;
  activeSoldOut?: boolean;
  hasOpenModal?: boolean;
  entries?: PassWishlistItem[];
}) {
  overlayWishlistCount.value = payload?.count || 0;
  overlayMenuActiveQty.value = payload?.activeQty || 0;
  overlayMenuActiveSoldOut.value = Boolean(payload?.activeSoldOut);
  overlayMenuHasOpenModal.value = Boolean(payload?.hasOpenModal);
  if (Array.isArray(payload?.entries)) {
    overlayWishlistDraft.value = payload.entries.map(e => ({ ...e }));
    void persistOverlayWishlist(payload.entries);
  }
}

function handleOverlayMenuContinue(payload: { count: number; entries: PassWishlistItem[] }) {
  if (Array.isArray(payload?.entries)) {
    void persistOverlayWishlist(payload.entries);
  }
  queuePassMenuOverlayOpen.value = false;
}

function incrementOverlayActiveQty() {
  if (!overlayMenuActiveSoldOut.value) {
    queueOverlayMenuRef.value?.incrementActiveQty?.();
  }
}

function decrementOverlayActiveQty() {
  queueOverlayMenuRef.value?.decrementActiveQty?.();
}

function handleOverlayBottomCtaClick() {
  if (!campaignMenuCatalogWidget.value) return;
  if (campaignMenuCatalogWidget.value.props?.layoutMode !== 'grid') {
    if (!overlayMenuActiveSoldOut.value) {
      queueOverlayMenuRef.value?.openTurntableQtyModal?.();
    }
    return;
  }
  saveAndCloseQueuePassMenuOverlay();
}

const copyFocusTarget = computed(() =>
  (props.isMiniPreview && editorStore.focusedCopyTarget?.pageId === activePage.value?.id)
    ? editorStore.focusedCopyTarget
    : null
);

const isStickyCtaCopyFocused = computed(() => {
  const target = copyFocusTarget.value;
  const sticky = stickyButtonForThisPage.value;
  if (!target || !sticky || target.widgetId !== sticky.id) return false;
  if (sticky.type === 'AccessVerification') {
    return target.propPath === 'buttonLabel';
  }
  return true;
});

function isWidgetCopyFocused(widget: any): boolean {
  const target = copyFocusTarget.value;
  if (!target || !widget) return false;
  if (isStickyCtaCopyFocused.value) return false;
  return target.widgetId === widget.id;
}

watch(() => activePage.value?.id, () => {
  verificationUiState.value = 'idle';
  activeVerificationConfirm.value = null;
  activeVerificationFallback.value = null;
  savePassSheetWidget.value = null;
});

function handleButtonClick(widget: any, target: 'primary' | 'secondary' = 'primary') {
  if (widget.props?.disabled) return;
  const fallbackPrimary = (widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass') ? 'download-pass' : 'submit';
  const rawAction = target === 'secondary'
    ? (widget.props?.secondaryActionType || 'link')
    : (widget.props?.actionType || widget.props?.ctaActionType || fallbackPrimary);
  const actionType = normalizeCtaAction(rawAction) || (target === 'secondary' ? 'link' : fallbackPrimary);

  if (actionType === 'submit') {
    const verificationWidget = (activePage.value?.widget_tree || []).find(w => w.type === 'AccessVerification' && !w.isHidden);
    if (verificationWidget) {
      const baseTargetPageId = target === 'secondary'
        ? widget.props?.secondaryTargetPageId
        : (widget.props?.targetPageId || widget.props?.ctaTargetPageId);
      const instance = accessVerificationRefs.get(verificationWidget.id);
      if (instance?.verify) {
        instance.verify(baseTargetPageId);
      }
      return;
    }
    if (!validateActivePageRequiredFields()) {
      return;
    }
    const choiceOverride = resolveChoiceRouteOverride(activePage.value.widget_tree);
    if (choiceOverride?.kind === 'modal') {
      activeTriggeredModal.value = choiceOverride.modalProps;
      return;
    }
    if (choiceOverride?.kind === 'link') {
      if (props.isLivePage) {
        window.location.href = choiceOverride.url;
      } else {
        window.open(choiceOverride.url, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    const baseTargetPageId = target === 'secondary'
      ? widget.props?.secondaryTargetPageId
      : (widget.props?.targetPageId || widget.props?.ctaTargetPageId || (widget.type === 'MenuCatalog' ? resolveDefaultMenuCatalogTargetPageId() : undefined));
    const targetPageId = choiceOverride?.kind === 'page' ? choiceOverride.targetPageId : baseTargetPageId;
    goToNextPage(props.isLivePage ? collectPageAnswers() : undefined, targetPageId);
  } else if (actionType === 'link') {
    const rawUrl = target === 'secondary'
      ? (widget.props?.secondaryUrl || widget.props?.url || widget.props?.ctaUrl)
      : (widget.props?.url || widget.props?.ctaUrl);
    const shouldOpenNewTab = target === 'secondary'
      ? (widget.props?.secondaryOpenInNewTab ?? true)
      : Boolean(widget.props?.openInNewTab);
    const destination = normalizeExternalUrl(rawUrl);
    if (!destination) {
      if (!props.isLivePage) {
        editorStore.showToast('Please configure a valid destination URL.');
      }
      return;
    }
    if (shouldOpenNewTab) {
      window.open(destination, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = destination;
    }
  } else if (actionType === 'modal') {
    const requiresValidation = modalRequiresFormValidation(widget, target);
    if (requiresValidation && !validateActivePageRequiredFields()) {
      return;
    }
    // Respect option-level conditional routing (e.g. Yes -> Jump to Page 3, No -> Default CTA Flow / Modal)
    if (target === 'primary' || requiresValidation) {
      const choiceOverride = resolveChoiceRouteOverride(activePage.value.widget_tree);
      if (choiceOverride?.kind === 'modal') {
        activeTriggeredModal.value = choiceOverride.modalProps;
        return;
      }
      if (choiceOverride?.kind === 'link') {
        if (props.isLivePage) {
          window.location.href = choiceOverride.url;
        } else {
          window.open(choiceOverride.url, '_blank', 'noopener,noreferrer');
        }
        return;
      }
      if (choiceOverride?.kind === 'page') {
        goToNextPage(props.isLivePage ? collectPageAnswers() : undefined, choiceOverride.targetPageId);
        return;
      }
    }
    const defaultAlert = target === 'secondary'
      ? {
          variant: 'message-alert',
          title: 'Action Cancelled',
          subtitle: 'You clicked decline / cancel.',
          buttonText: 'Close',
          buttonVariant: 'black'
        }
      : {
          variant: 'message-alert',
          title: 'Your Pass Has Been Sent',
          subtitle: 'Please provide a valid email address. We will resend your E-Pass immediately.',
          buttonText: 'Done',
          buttonVariant: 'black'
        };
    activeTriggeredModal.value = (target === 'secondary' && widget.props?.secondaryModalProps)
      ? widget.props.secondaryModalProps
      : (widget.props?.modalProps || defaultAlert);
  } else if (actionType === 'download-pass') {
    triggerPassSaveAction(widget);
  }
}

function triggerPassSaveAction(widget: any, allowLiveQueueDetails = false) {
  const passWidget = findPassWidget(widget) || widget;
  const isStandardEPass = passWidget?.type === 'GuestEPass' && passWidget?.props?.passMode !== 'queue';
  const canShowSaveSheet = isStandardEPass || (allowLiveQueueDetails && isQueuePass(passWidget));
  const walletEnabled = passWidget?.props?.showWalletOption !== false && passWidget?.props?.showWalletButton !== false;
  const hasDeviceWallet = showAppleWalletButton.value || showGoogleWalletButton.value;
  if (canShowSaveSheet && walletEnabled && hasDeviceWallet && !(isLivePass.value && livePass?.waitlisted)) {
    savePassSheetWidget.value = passWidget;
    return;
  }
  downloadPass(passWidget);
}

/** The pass a download button belongs to: itself, or the Ticket Summary on this page. */
function findPassWidget(trigger: any): any | null {
  if (trigger?.type === 'GuestEPass' || trigger?.type === 'LiveQueuePass') return trigger;
  return activePage.value.widget_tree.find((w: any) => w.type === 'GuestEPass' || w.type === 'LiveQueuePass')
    || editorStore.pages.flatMap(p => p.widget_tree).find(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass')
    || null;
}

function isQueuePass(pass: any): boolean {
  return pass?.type === 'LiveQueuePass' || pass?.props?.passMode === 'queue';
}

function hasRealEmail(email?: string): boolean {
  const value = String(email || '').trim().toLowerCase();
  return Boolean(value) && value !== 'guest@activation.internal';
}

// The notice is shown once per pass on this device, not on every download
const queueNoticeKey = (code: string) => `queue_email_notice_${code}`;
function queueEmailNoticeSeen(code: string): boolean {
  try { return localStorage.getItem(queueNoticeKey(code)) === '1'; } catch { return false; }
}
function markQueueEmailNoticeSeen(code: string) {
  try { localStorage.setItem(queueNoticeKey(code), '1'); } catch { /* private mode: it just shows again */ }
}

const isDownloadingPass = ref(false);
const passDownloadStatus = ref<'idle' | 'preparing' | 'ready'>('idle');
const downloadOrbState = ref<'idle' | 'checking' | 'verified' | 'exiting'>('idle');
const downloadOrbVerifiedSubtitle = computed(() =>
  isIosBrowser() ? 'Opening your PDF pass…' : 'Your PDF pass is downloading…'
);
let passDownloadResetTimer: ReturnType<typeof setTimeout> | null = null;
let passDownloadExitTimer: ReturnType<typeof setTimeout> | null = null;

function clearDownloadTimers() {
  if (passDownloadResetTimer) {
    clearTimeout(passDownloadResetTimer);
    passDownloadResetTimer = null;
  }
  if (passDownloadExitTimer) {
    clearTimeout(passDownloadExitTimer);
    passDownloadExitTimer = null;
  }
}

function isDownloadPassButton(widget: any): boolean {
  if (!widget) return false;
  if (widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass') {
    const raw = widget.props?.actionType || widget.props?.ctaActionType || 'download-pass';
    return (normalizeCtaAction(raw) || 'download-pass') === 'download-pass';
  }
  const raw = widget.props?.actionType || widget.props?.ctaActionType;
  return normalizeCtaAction(raw) === 'download-pass';
}

function paintBeforeHeavyWork(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function waitMs(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function downloadPass(trigger: any) {
  if (isDownloadingPass.value) return;
  const pass = findPassWidget(trigger);
  if (isLivePass.value && livePass!.waitlisted) {
    editorStore.showToast('You are on the waitlist — your pass is issued once a place opens.');
    return;
  }
  if (isLivePass.value && livePass!.status !== 'ready') {
    editorStore.showToast(livePass!.status === 'error' ? 'Your pass was not issued yet — tap "Try again" on the pass first.' : 'Your pass is still being issued — one moment.');
    return;
  }

  // Queue campaigns: tell the guest where to follow their place live before the download starts.
  // The brand editor controls it (on/off and wording) on the Live Queue Pass.
  // Uses Figma Node 276:4722 Apple bottom sheet design token modal.
  if (isLivePass.value && isQueuePass(pass) && pass?.props?.trackNoticeEnabled !== false
      && hasRealEmail(livePass!.email) && !queueEmailNoticeSeen(livePass!.code)) {
    const p = pass?.props || {};
    trackNoticeData.value = {
      title: p.trackNoticeTitle || DEFAULT_TRACK_NOTICE.title,
      message: fillTrackNotice(p.trackNoticeMessage || DEFAULT_TRACK_NOTICE.message, livePass!.email),
      confirmLabel: p.trackNoticeConfirmLabel || DEFAULT_TRACK_NOTICE.confirmLabel,
      cancelLabel: p.trackNoticeCancelLabel || DEFAULT_TRACK_NOTICE.cancelLabel
    };
    showTrackNoticeSheet.value = true;
    const ok = await new Promise<boolean>(resolve => {
      trackNoticeResolve.value = resolve;
    });
    if (!ok) return;
    markQueueEmailNoticeSeen(livePass!.code);
  }

  clearDownloadTimers();
  isDownloadingPass.value = true;
  passDownloadStatus.value = 'preparing';
  downloadOrbState.value = 'checking';

  const startedAt = performance.now();
  const MIN_ORB_PREPARE_MS = 1100;

  const finishWithOrb = async (onReadyDeliver?: () => void) => {
    const elapsed = performance.now() - startedAt;
    if (elapsed < MIN_ORB_PREPARE_MS) {
      await waitMs(MIN_ORB_PREPARE_MS - elapsed);
    }

    passDownloadStatus.value = 'ready';
    downloadOrbState.value = 'verified';

    if (isIosBrowser()) {
      // Let the luminous blue bloom & checkmark complete before opening the PDF viewer on iOS.
      await waitMs(1350);
      downloadOrbState.value = 'idle';
      passDownloadStatus.value = 'idle';
      onReadyDeliver?.();
      return;
    }

    // Desktop & Android: trigger the download right as Ticket Ready appears, then fade the orb out smoothly.
    onReadyDeliver?.();
    await waitMs(1450);
    downloadOrbState.value = 'exiting';
    passDownloadExitTimer = setTimeout(() => {
      downloadOrbState.value = 'idle';
      passDownloadStatus.value = 'idle';
      passDownloadExitTimer = null;
    }, 340);
  };

  try {
    // Let the browser paint and bloom the fullscreen particle orb before html2canvas starts.
    await paintBeforeHeavyWork();
    await waitMs(220);

    // Always the current ticket design: the campaign's Ticket page, or the standard layout when it has none.
    const ticketPage = props.isLivePage
      ? (ticketSource?.page || defaultTicketPage())
      : (editorStore.pages.find(p => p.kind === 'ticket') || (pass ? defaultTicketPage() : null));
    if (ticketPage) {
      const resolvedEventConfig = props.isLivePage
        ? (ticketSource?.context?.eventConfig || activePage.value?.page_settings?.eventConfig)
        : resolveCampaignEventConfig(editorStore.pages, activePage.value, editorStore.currentProject?.event_config);
      const context = props.isLivePage && ticketSource
        ? {
            ...ticketSource.context,
            logoUrl: ticketSource.context.logoUrl || (pass ? getBrandLogo(pass) : ''),
            eventConfig: resolvedEventConfig
          }
        : {
            passWidget: pass,
            logoUrl: pass ? getBrandLogo(pass) : '',
            campaignTitle: editorStore.projectTitle,
            logoColorMode: ticketColorMode.value,
            eventConfig: resolvedEventConfig
          };
      const title = (context.campaignTitle || 'ticket').replace(/[^a-z0-9]+/gi, '-').replace(/(^-|-$)/g, '').toLowerCase() || 'ticket';
      const fileName = `${title}-${isLivePass.value ? livePass!.code : 'sample'}.pdf`;
      const { renderTicketPdfBlob } = await import('./ticket/ticketPdf.ts');
      const blob = await renderTicketPdfBlob({
        page: ticketPage,
        context,
        livePass: isLivePass.value ? livePass : null,
        fileName,
        isSample: !isLivePass.value
      });
      await finishWithOrb(() => deliverPdf(blob, fileName, null));
      return;
    }

    if (!pass) {
      downloadOrbState.value = 'idle';
      passDownloadStatus.value = 'idle';
      editorStore.showToast('Add a Ticket Summary to this campaign to offer a downloadable pass.');
      return;
    }
    const { downloadPassPdf } = await import('./passPdf.ts');
    await finishWithOrb(() => {
      void downloadPassPdf({
        headline: String(pass.props?.heading || 'SUCCESS.\nYOUR PASS HAS\nBEEN SENT.'),
        guestName: getGuestName(pass),
        venue: getVenue(pass),
        accessId: getAccessId(pass),
        guestType: getGuestType(pass),
        email: getEmail(pass),
        sessions: getValidForSessions(pass),
        logoUrl: getBrandLogo(pass) || undefined,
        campaignTitle: activePage.value.page_settings?.seoTitle || editorStore.projectTitle,
        pageUrl: typeof window !== 'undefined' && props.isLivePage ? window.location.href : undefined,
        showQr: pass.props?.showQrCode !== false,
        isSample: !isLivePass.value,
        showBrandLogo: shouldShowBrandLogo(pass),
        logoColorMode: getLogoColorMode(pass)
      }, null);
    });
  } catch (err) {
    clearDownloadTimers();
    downloadOrbState.value = 'idle';
    passDownloadStatus.value = 'idle';
    console.warn('[MobileArtboard] Could not render the ticket PDF:', err);
    editorStore.showToast('Could not create the PDF. Please take a screenshot of your pass instead.');
  } finally {
    isDownloadingPass.value = false;
  }
}

function handleLogoError() {
  logoFailed.value = true;
}

function getOverlayStyle(props: any) {
  const alpha = Math.max(0, Math.min(100, props.overlayOpacity ?? 50)) / 100;
  const position = props.textPosition || 'bottom';

  if (position === 'top') {
    return {
      background: `linear-gradient(to bottom, rgba(0, 0, 0, ${alpha}) 0%, rgba(0, 0, 0, ${alpha * 0.4}) 65%, transparent 100%)`
    };
  } else if (position === 'center') {
    return {
      background: `linear-gradient(to bottom, rgba(0, 0, 0, ${alpha * 0.1}) 0%, rgba(0, 0, 0, ${alpha}) 35%, rgba(0, 0, 0, ${alpha}) 65%, rgba(0, 0, 0, ${alpha * 0.1}) 100%)`
    };
  } else {
    // bottom
    return {
      background: `linear-gradient(to top, rgba(0, 0, 0, ${alpha}) 0%, rgba(0, 0, 0, ${alpha * 0.4}) 65%, transparent 100%)`
    };
  }
}

/** Width of the picture requested for a Ticket banner: more than the 3× capture of the 340 px ticket needs. */
const TICKET_BANNER_WIDTH = 1600;
const ticketBannerNatural = reactive<Record<string, { w: number; h: number }>>({});

function rememberTicketBannerSize(url: string, event: Event) {
  const img = event.target as HTMLImageElement;
  if (img?.naturalWidth) ticketBannerNatural[url] = { w: img.naturalWidth, h: img.naturalHeight };
}

/** Width ÷ height of a banner ratio such as "16:9". */
function ratioValue(ratio?: string): number {
  const match = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(String(ratio || ''));
  return match ? Number(match[1]) / Number(match[2]) : 16 / 9;
}

/**
 * Where a Ticket banner's picture goes inside its box: what object-fit
 * (cover / contain / none) would do, worked out by hand because the PDF
 * capture does not support object-fit.
 */
function ticketBannerStyle(widget: any): Record<string, string> {
  const natural = ticketBannerNatural[widget.props.imageUrl];
  if (!natural) return { left: '0', top: '0', width: '100%', height: '100%', opacity: '0' }; // until its size is known
  const boxW = TICKET_CANVAS.width;
  const boxH = boxW / ratioValue(heroRatio(widget));
  const fit = widget.props.mediaFit;
  let scale = (fit === 'Fit to screen' || fit === 'fit')
    ? Math.min(boxW / natural.w, boxH / natural.h)
    : (fit === 'Center' || fit === 'center')
      ? 1
      : Math.max(boxW / natural.w, boxH / natural.h);
  
  const zoom = Number(widget.props.imageZoom || widget.props.imageScale || 100);
  if (zoom > 100) {
    scale *= (zoom / 100);
  }

  const w = natural.w * scale;
  const h = natural.h * scale;

  let posY = 50;
  if (widget.props.imagePositionY !== undefined) {
    posY = Number(widget.props.imagePositionY);
  } else if (widget.props.imagePosition === 'top') {
    posY = 0;
  } else if (widget.props.imagePosition === 'bottom') {
    posY = 100;
  }
  
  let posX = 50;
  if (widget.props.imagePositionX !== undefined) {
    posX = Number(widget.props.imagePositionX);
  }

  const leftOffset = (boxW - w) * (posX / 100);
  const topOffset = (boxH - h) * (posY / 100);
  return { width: `${w}px`, height: `${h}px`, left: `${leftOffset}px`, top: `${topOffset}px` };
}

/** The blurred preview only suits cover-fit banners; letterboxed ones would show it around the image. */
function isCoverFit(fit?: string): boolean {
  return !fit || fit === 'Fill the screen' || fit === 'fill';
}

function getMediaFitClass(fit?: string) {
  switch (fit) {
    case 'Fit to screen':
    case 'fit':
      return 'object-contain';
    case 'Center':
    case 'center':
      return 'object-none';
    case 'Fill the screen':
    case 'fill':
    default:
      return 'object-cover';
  }
}

function getHeroImageStyle(props: any): Record<string, string> {
  if (!props) return { objectPosition: '50% 50%' };
  const style: Record<string, string> = {};
  
  const posX = props.imagePositionX !== undefined ? `${props.imagePositionX}%` : '50%';
  let posY = '50%';
  if (props.imagePositionY !== undefined) {
    posY = `${props.imagePositionY}%`;
  } else if (props.imagePosition === 'top') {
    posY = '0%';
  } else if (props.imagePosition === 'bottom') {
    posY = '100%';
  } else if (props.imagePosition === 'center') {
    posY = '50%';
  }
  style.objectPosition = `${posX} ${posY}`;

  const zoom = Number(props.imageZoom || props.imageScale || 100);
  if (zoom > 100) {
    style.transform = `scale(${zoom / 100})`;
    style.transformOrigin = `${posX} ${posY}`;
  }

  return style;
}

function handleHeroImageError(widget: any) {
  if (widget && widget.props) {
    editorStore.updateWidgetProps(widget.id, {
      isSolidSpace: true,
      imageUrl: ''
    });
  }
}

const isCanvasDragging = ref(false);
let heroDragStartX = 0;
let heroDragStartY = 0;
let heroDragInitialX = 50;
let heroDragInitialY = 50;
const activeCanvasDragWidgetId = ref<string | null>(null);

function isFreeDragTarget(widget: any): boolean {
  if (!editorStore.isHeroFreeDragActive) return false;
  return editorStore.selectedWidgetId === widget.id || (!editorStore.selectedWidgetId && widget.type === 'HeroDrop');
}

function startCanvasHeroDragMode(widget: any) {
  if (props.isPreviewModal || props.isLivePage) return;
  editorStore.selectWidget(widget.id);
  activeCanvasDragWidgetId.value = widget.id;
  editorStore.toggleHeroFreeDrag(true);
}

function startCanvasHeroDrag(widget: any, e: PointerEvent) {
  isCanvasDragging.value = true;
  activeCanvasDragWidgetId.value = widget.id;
  (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
  heroDragStartX = e.clientX;
  heroDragStartY = e.clientY;

  heroDragInitialX = typeof widget.props.imagePositionX === 'number' ? widget.props.imagePositionX : 50;
  if (typeof widget.props.imagePositionY === 'number') {
    heroDragInitialY = widget.props.imagePositionY;
  } else if (widget.props.imagePosition === 'top') {
    heroDragInitialY = 0;
  } else if (widget.props.imagePosition === 'bottom') {
    heroDragInitialY = 100;
  } else {
    heroDragInitialY = 50;
  }
}

function onCanvasHeroDrag(widget: any, e: PointerEvent) {
  if (!isCanvasDragging.value) return;

  const dx = e.clientX - heroDragStartX;
  const dy = e.clientY - heroDragStartY;

  const targetEl = e.currentTarget as HTMLElement;
  const w = targetEl?.clientWidth || 393;
  const h = targetEl?.clientHeight || 600;

  const percentDeltaX = (dx / w) * 100;
  const percentDeltaY = (dy / h) * 100;

  const newX = Math.min(100, Math.max(0, Math.round(heroDragInitialX - percentDeltaX)));
  const newY = Math.min(100, Math.max(0, Math.round(heroDragInitialY - percentDeltaY)));

  const preset = newY === 0 ? 'top' : (newY === 100 ? 'bottom' : (newY === 50 ? 'center' : 'custom'));

  editorStore.updateWidgetProps(widget.id, {
    imagePositionX: newX,
    imagePositionY: newY,
    imagePosition: preset
  });
}

function endCanvasHeroDrag(e: PointerEvent) {
  isCanvasDragging.value = false;
  try {
    (e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId);
  } catch (_) {}
}

function onCanvasHeroWheel(widget: any, e: WheelEvent) {
  const currentZoom = typeof widget.props.imageZoom === 'number' ? widget.props.imageZoom : 100;
  const delta = e.deltaY < 0 ? 5 : -5;
  const newZoom = Math.min(300, Math.max(100, currentZoom + delta));
  editorStore.updateWidgetProps(widget.id, {
    imageZoom: newZoom
  });
}

function stopCanvasHeroDrag() {
  isCanvasDragging.value = false;
  activeCanvasDragWidgetId.value = null;
  editorStore.toggleHeroFreeDrag(false);
}

/** Ratios that size a banner to the screen — meaningless on the Ticket, whose height follows its content. */
const SCREEN_RATIOS = ['Full screen landing page', 'Dynamic Fit', 'Buttons'];

/**
 * On the Ticket page a screen-sized banner had no height to take, so it
 * collapsed to nothing: it could not be hovered, selected or removed. There
 * it is drawn as 16:9 instead (new ones are saved that way too).
 */
function heroRatio(widget: any): string | undefined {
  const ratio = widget?.props?.ratio;
  if (isTicketPage.value && (!ratio || SCREEN_RATIOS.includes(ratio))) return '16:9';
  return ratio;
}

function hasHeroBannerLink(widget: any): boolean {
  return Boolean(String(widget?.props?.bannerLinkUrl || '').trim());
}

function handleHeroBannerClick(widget: any, event: MouseEvent) {
  if (!props.isLivePage && !props.isPreviewModal) return;
  const raw = String(widget?.props?.bannerLinkUrl || '').trim();
  if (!raw) return;
  const target = event?.target as HTMLElement | null;
  if (target?.closest('button, a, input, select, textarea')) return;
  const url = /^https?:\/\//i.test(raw) ? raw : ('https://' + raw);
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

function getRatioClass(ratio?: string) {
  switch (ratio) {
    case 'Original':
      return 'w-full shrink-0';
    case 'Dynamic Fit':
      if (isHeroWithButtonOnly.value) {
        return 'h-full min-h-0 flex-1 w-full shrink-0';
      }
      return 'aspect-[4/3] w-full shrink-0';
    case '4:5':
      return 'aspect-[4/5] w-full shrink-0';
    case '3:4':
      return 'aspect-[3/4] w-full shrink-0';
    case '4:3':
      return 'aspect-[4/3] w-full shrink-0';
    case '16:9':
      return 'aspect-video w-full shrink-0';
    case '9:16':
      return 'aspect-[9/16] w-full shrink-0';
    case '1:1':
      return 'aspect-square w-full shrink-0';
    case 'Buttons':
      return 'min-h-[76px] py-[16px] px-0 w-full shrink-0 flex flex-col justify-center';
    case 'Full screen landing page':
    default:
      if (isHeroWithButtonOnly.value) {
        return 'h-full min-h-0 flex-1 w-full shrink-0';
      }
      return props.isLivePage
        ? 'min-h-[calc(100dvh-48px)] min-[600px]:min-h-0 min-[600px]:h-full h-[calc(100dvh-48px)] w-full shrink-0'
        : 'h-[804px] min-h-[804px] w-full shrink-0';
  }
}

function getWidgetMarginTopClass(index: number) {
  const tree = inFlowWidgets.value;
  const currentWidget = tree[index];

  // Dedicated Invite Check pages vertically center the verification widget via parent justify-center
  if (isVerificationFocusedPage.value) {
    return '';
  }

  if (index === 0) {
    // Non-cover pages (Pages 2+) handle exact top clearance on the scroll container (32px on canvas)
    if (!isCoverHeaderPage.value && !isTicketPage.value) {
      return 'mt-0';
    }
    // If GuestEPass or LiveQueuePass is the first top widget on Cover, place it 8px under the header
    if (currentWidget?.type === 'GuestEPass' || currentWidget?.type === 'LiveQueuePass') {
      return 'mt-[8px]';
    }
    // If text widget, MultipleChoice, FieldInput, RegistrationForm, RaffleForm, AccessVerification, MenuCatalog, or EngravingOrder is the first top widget on Cover, apply 24px top margin
    if (currentWidget?.type === 'TextBanner' || currentWidget?.type === 'MultipleChoice' || currentWidget?.type === 'FieldInput' || currentWidget?.type === 'RegistrationForm' || currentWidget?.type === 'RaffleForm' || currentWidget?.type === 'AccessVerification' || currentWidget?.type === 'MenuCatalog' || currentWidget?.type === 'EngravingOrder') {
      return 'mt-[24px]';
    }
    // If action button is the first top widget
    if (currentWidget?.type === 'ActionButton') {
      if (isHeroWithButtonOnly.value) return 'mt-[16px]';
      if (isLastWidgetButton.value) return 'mt-[48px]';
      return 'mt-[16px]';
    }
    return 'mt-0';
  }
  const prevWidget = tree[index - 1];

  // 1. If hero banner meets another hero banner (Hero meets Hero in vertical carousel), 0px spacing
  if (currentWidget?.type === 'HeroDrop' && prevWidget?.type === 'HeroDrop') {
    return 'mt-0';
  }

  // 2. If text widget meets another text widget (Title meets Subtitle), 8px tight typographic spacing
  if (currentWidget?.type === 'TextBanner' && prevWidget?.type === 'TextBanner') {
    return 'mt-[8px]';
  }

  // 3. If ActionButton meets another ActionButton (Stacked button group), 12px spacing
  if (currentWidget?.type === 'ActionButton' && prevWidget?.type === 'ActionButton') {
    return 'mt-[12px]';
  }

  // 4. If single FieldInput meets another FieldInput, 16px spacing
  if (currentWidget?.type === 'FieldInput' && prevWidget?.type === 'FieldInput') {
    return 'mt-[16px]';
  }

  // 5. Hero + Button spacing (excluded from 64px requirement)
  if (currentWidget?.type === 'ActionButton' && prevWidget?.type === 'HeroDrop') {
    return isHeroWithButtonOnly.value ? 'mt-[16px]' : 'mt-[24px]';
  }

  // 6. CTA ActionButton following any non-Hero widget: strictly 64px gap space
  if (currentWidget?.type === 'ActionButton') {
    return 'mt-[64px]';
  }

  // 7. Default standard editorial gap between any distinct widgets on a single page: 48px
  return 'mt-[48px]';
}

function handleMultipleChoiceContainerClick(widget: any) {
  if (props.isMiniPreview) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  handleAdjustWidget(widget);
}

function isChoiceSelected(widget: any, optId: string): boolean {
  const selected = (widget.props?.selectedValues || []) as string[];
  return selected.includes(optId);
}

/**
 * Writes to the widget being shown. The editor store only knows the page
 * open in the editor, so on a published page — where the widget belongs to
 * the visitor's own copy of the campaign — its updateWidgetProps found
 * nothing: a guest's pick was never recorded, a required choice never became
 * valid, and the funnel could not move past it.
 */
function setWidgetProps(widget: any, patch: Record<string, any>) {
  if (props.isLivePage) {
    Object.assign(widget.props, patch);
    return;
  }
  editorStore.updateWidgetProps(widget.id, patch);
}

const choiceMaxHintByWidget = ref<Record<string, string>>({});
const choiceMaxHintTimers = new Map<string, ReturnType<typeof setTimeout>>();

function flashChoiceMaxHint(widgetId: string, maxSel: number) {
  const msg = activeGuestLocale.value === 'id'
    ? `Maksimal ${maxSel} pilihan yang diperbolehkan.`
    : `You can select up to ${maxSel} option${maxSel === 1 ? '' : 's'}.`;
  choiceMaxHintByWidget.value = { ...choiceMaxHintByWidget.value, [widgetId]: msg };
  const prev = choiceMaxHintTimers.get(widgetId);
  if (prev) clearTimeout(prev);
  choiceMaxHintTimers.set(widgetId, setTimeout(() => {
    const next = { ...choiceMaxHintByWidget.value };
    delete next[widgetId];
    choiceMaxHintByWidget.value = next;
    choiceMaxHintTimers.delete(widgetId);
  }, 3000));
}

function toggleChoiceOption(widget: any, optId: string) {
  if (wasDraggingRecently.value) return;
  if (props.isMiniPreview) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);

  // The canvas is for layout: picking an option there only selects the block.
  // Pre-selected options are set in the Choice setup; guests pick in Preview.
  if (isDesignCanvas.value) {
    handleAdjustWidget(widget);
    return;
  }

  const opt = (widget.props?.options || []).find((o: any) => o.id === optId);
  if (opt && isChoiceOptionDisabled(widget, opt)) {
    return;
  }

  const isDisclaimer = widget.props?.variant === 'disclaimer-checklist' || widget.props?.variant === 'disclaimer-agree';
  const allowMultiple = isDisclaimer
    ? true
    : (widget.props?.allowMultiple ?? true);
  const rawMax = Number(widget.props?.maxSelections);
  const maxSel = !isDisclaimer && allowMultiple && Number.isFinite(rawMax) && rawMax >= 1 ? Math.floor(rawMax) : 0;
  let selected = [...((widget.props?.selectedValues || []) as string[])];

  if (selected.includes(optId)) {
    selected = selected.filter(id => id !== optId);
    if (choiceMaxHintByWidget.value[widget.id]) {
      const next = { ...choiceMaxHintByWidget.value };
      delete next[widget.id];
      choiceMaxHintByWidget.value = next;
    }
  } else {
    if (allowMultiple) {
      if (maxSel > 0 && selected.length >= maxSel) {
        flashChoiceMaxHint(widget.id, maxSel);
        return;
      }
      selected.push(optId);
    } else {
      selected = [optId];
    }
  }

  setWidgetProps(widget, { selectedValues: selected });
}

function getAutomaticOptionLabel(v: string, index: number): string {
  if (v === 'detailed-card') return `Pass Option ${index + 1}`;
  if (v === 'simple-row') {
    const sizes = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
    return sizes[index] || `Option ${index + 1}`;
  }
  if (v === 'horizontal-block') {
    const sessions = ['Morning', 'Afternoon', 'Evening', 'Night', 'Session 5', 'Session 6'];
    return sessions[index] || `Session ${index + 1}`;
  }
  if (v === 'image-grid') return `Model ${String(index + 1).padStart(2, '0')}`;
  return `Option ${index + 1}`;
}

function handleChoiceAddMore(widget: any) {
  if (props.isMiniPreview) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);

  const currentOptions = [...(widget.props?.options || [])];
  const nextIdx = currentOptions.length;
  const variant = widget.props?.variant || 'detailed-card';
  const autoLabel = getAutomaticOptionLabel(variant, nextIdx);

  let newOption: any = {
    id: `opt_${Date.now()}`,
    label: autoLabel
  };

  if (variant === 'detailed-card') {
    const defaultDay = String(Math.min(24 + nextIdx, 31)).padStart(2, '0');
    newOption = {
      id: `opt_${Date.now()}`,
      label: autoLabel,
      sublabel: `${defaultDay} Oct 2026`,
      description: 'Access to activation area and special event lounge'
    };
  } else if (variant === 'image-grid') {
    const defaultImages = [
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=300&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=300&q=80',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=300&q=80'
    ];
    newOption = {
      id: `opt_${Date.now()}`,
      label: autoLabel,
      imageUrl: defaultImages[nextIdx % defaultImages.length]
    };
  }

  currentOptions.push(newOption);
  editorStore.updateWidgetProps(widget.id, { options: currentOptions });
}

const inputFieldRefs = new Map<string, HTMLInputElement>();

function registerInputField(id: string, el: any) {
  if (el) {
    inputFieldRefs.set(id, el as HTMLInputElement);
  } else {
    inputFieldRefs.delete(id);
  }
}

const focusedFieldId = ref<string | null>(null);
const shakingFieldIds = ref<Set<string>>(new Set());

function triggerFieldShake(widgetId: string) {
  shakingFieldIds.value.add(widgetId);
  setTimeout(() => {
    shakingFieldIds.value.delete(widgetId);
  }, 500);
}

// Watch for error states to trigger the tactile jitter/shake animation
watch(
  () => activePage.value.widget_tree.map(w => `${w.id}_${w.props?.stateVariant}_${w.props?.showError}`),
  (newVals, oldVals) => {
    if (!oldVals) return;
    newVals.forEach((val, idx) => {
      const oldVal = oldVals[idx];
      if (val !== oldVal) {
        const widget = activePage.value.widget_tree[idx];
        if (widget && widget.type === 'FieldInput') {
          if (widget.props?.stateVariant === 'Wrong alert' || widget.props?.stateVariant === 'Wrong' || widget.props?.showError) {
            triggerFieldShake(widget.id);
          }
        }
      }
    });
  }
);

function handleFieldContainerClick(widget: any) {
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  handleAdjustWidget(widget);
  if (!props.isMiniPreview && !isDesignCanvas.value) {
    const inputEl = inputFieldRefs.get(widget.id);
    if (inputEl && inputEl !== document.activeElement) {
      inputEl.focus();
    }
  }
}

function isPhoneField(widget: any): boolean {
  if (!widget || widget.type !== 'FieldInput') return false;
  const label = (widget.props?.label || '').toLowerCase();
  return widget.props?.inputType === 'tel' || label.includes('whatsapp') || label.includes('wa') || label.includes('phone') || !!widget.props?.countryCode;
}

function isDateField(widget: any): boolean {
  if (!widget || widget.type !== 'FieldInput') return false;
  const label = (widget.props?.label || '').toLowerCase();
  const placeholder = (widget.props?.placeholder || '').toLowerCase();
  return widget.props?.inputType === 'date' || label.includes('birth') || label.includes('dob') || label.includes('date') || label.includes('lahir') || placeholder.includes('dd / mm / yyyy');
}

const GOOGLE_GENDER_PRESETS = ['Female', 'Male', 'Custom'] as const;

const showGenderSelectorSheet = ref(false);
const genderSheetDragY = ref(0);
const isGenderSheetDragging = ref(false);
let genderSheetTouchStartY = 0;
let genderSheetCanDismiss = false;

const targetGenderContext = ref<{
  widgetId?: string;
  fieldId?: string;
  field?: any;
  widget?: any;
} | null>(null);

function openGenderSelectorSheet(widget?: any, field?: any) {
  if (wasDraggingRecently.value || isDesignCanvas.value) return;
  (document.activeElement as HTMLElement | null)?.blur?.();
  genderSheetDragY.value = 0;
  isGenderSheetDragging.value = false;
  targetGenderContext.value = {
    widgetId: widget?.id,
    fieldId: field?.id,
    field,
    widget
  };
  showGenderSelectorSheet.value = true;
}

function closeGenderSelectorSheet() {
  showGenderSelectorSheet.value = false;
  targetGenderContext.value = null;
  genderSheetDragY.value = 0;
  isGenderSheetDragging.value = false;
}

function handleGenderSheetTouchStart(e: TouchEvent) {
  if (!e.touches.length) return;
  genderSheetTouchStartY = e.touches[0].clientY;
  const listEl = genderListRef.value;
  const touchedInsideList = Boolean(listEl && e.target instanceof Node && listEl.contains(e.target));
  // Allow swipe-to-dismiss from the header anywhere, or from the options list when already at its top
  genderSheetCanDismiss = !touchedInsideList || (listEl?.scrollTop ?? 0) <= 0;
}

function handleGenderSheetTouchMove(e: TouchEvent) {
  if (!e.touches.length || !genderSheetCanDismiss) return;
  const deltaY = e.touches[0].clientY - genderSheetTouchStartY;
  const listEl = genderListRef.value;
  const isAtListTop = !listEl || listEl.scrollTop <= 0;

  if (deltaY > 6 && isAtListTop) {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    isGenderSheetDragging.value = true;
    genderSheetDragY.value = deltaY;
  } else if (deltaY < 0 && isGenderSheetDragging.value) {
    genderSheetDragY.value = 0;
  }
}

function handleGenderSheetTouchEnd() {
  if (isGenderSheetDragging.value && genderSheetDragY.value > 56) {
    isGenderSheetDragging.value = false;
    closeGenderSelectorSheet();
    return;
  }
  isGenderSheetDragging.value = false;
  genderSheetDragY.value = 0;
  genderSheetCanDismiss = false;
}

function handleGenderHeaderMouseDown(e: MouseEvent) {
  if (e.button !== 0) return;
  const startY = e.clientY;

  function onMouseMove(moveEvent: MouseEvent) {
    const deltaY = moveEvent.clientY - startY;
    if (deltaY > 3) {
      isGenderSheetDragging.value = true;
      genderSheetDragY.value = deltaY;
      moveEvent.preventDefault();
    } else if (isGenderSheetDragging.value) {
      genderSheetDragY.value = 0;
    }
  }

  function onMouseUp() {
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    if (isGenderSheetDragging.value && genderSheetDragY.value > 56) {
      isGenderSheetDragging.value = false;
      closeGenderSelectorSheet();
      return;
    }
    isGenderSheetDragging.value = false;
    genderSheetDragY.value = 0;
  }

  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
}

function getCurrentGenderValue(): string {
  const ctx = targetGenderContext.value;
  if (!ctx) return '';
  if (ctx.field) return ctx.field.value || '';
  if (ctx.widget?.props?.value) return ctx.widget.props.value || '';
  return '';
}

function selectGenderOption(gender: string) {
  if (wasDraggingRecently.value) return;
  const ctx = targetGenderContext.value;
  if (!ctx) {
    closeGenderSelectorSheet();
    return;
  }

  if (ctx.field) {
    ctx.field.value = gender;
    ctx.field.errorMessage = '';
  }
  if (ctx.widget && !ctx.field) {
    if (!ctx.widget.props) ctx.widget.props = {};
    ctx.widget.props.value = gender;
    ctx.widget.props.errorMessage = '';
    ctx.widget.props.showError = false;
    ctx.widget.props.stateVariant = 'Default';
  }

  const widgetId = ctx.widgetId || ctx.widget?.id;
  const fieldId = ctx.fieldId || ctx.field?.id;
  if (widgetId && fieldId) {
    const w = activePage.value?.widget_tree?.find(x => x.id === widgetId);
    if (w && Array.isArray(w.props?.fields)) {
      const f = w.props.fields.find((x: any) => x.id === fieldId);
      if (f) {
        f.value = gender;
        f.errorMessage = '';
        if (!props.isLivePage) {
          editorStore.updateWidgetProps(w.id, { fields: [...w.props.fields] });
        }
      }
    }
  } else if (widgetId) {
    const w = activePage.value?.widget_tree?.find(x => x.id === widgetId);
    if (w) {
      w.props = { ...w.props, value: gender, errorMessage: '', showError: false, stateVariant: 'Default' };
      if (!props.isLivePage) {
        editorStore.updateWidgetProps(w.id, { value: gender, errorMessage: '', showError: false, stateVariant: 'Default' });
      }
    }
  }

  closeGenderSelectorSheet();
}

function isGenderField(widget: any): boolean {
  if (!widget || widget.type !== 'FieldInput') return false;
  const label = (widget.props?.label || '').toLowerCase();
  const inputType = (widget.props?.inputType || '').toLowerCase();
  return inputType === 'gender' || label.includes('gender') || label.includes('jenis kelamin') || label.includes('sex');
}

function isGenderItem(field: any): boolean {
  if (!field) return false;
  const type = (field.type || '').toLowerCase();
  const name = (field.name || '').toLowerCase();
  const placeholder = (field.placeholder || '').toLowerCase();
  const label = (field.label || '').toLowerCase();
  return type === 'gender' || name.includes('gender') || label.includes('gender') || placeholder.includes('gender') || name.includes('jenis kelamin') || label.includes('jenis kelamin');
}

// Interactive Date Selector Bottom Sheet State (Figma Node 276:4722 Token Harmonization)
/** Top/bottom padding of the date picker lists (keep in sync with pt-/pb-[120px]): lets the first and last rows reach the center band. */
const DATE_LIST_EDGE_PAD = 120;

const showDateSelectorSheet = ref(false);
const dayListRef = ref<HTMLElement | null>(null);
const monthListRef = ref<HTMLElement | null>(null);
const yearListRef = ref<HTMLElement | null>(null);

const isDayListDragging = ref(false);
const isMonthListDragging = ref(false);
const isYearListDragging = ref(false);

const dateSheetDragY = ref(0);
const isDateSheetDragging = ref(false);
let dateSheetTouchStartY = 0;
let dateSheetCanDismiss = false;
const isProgrammaticScrolling = ref(false);

const targetDateContext = ref<{
  widgetId?: string;
  fieldId?: string;
  field?: any;
  widget?: any;
} | null>(null);

const dateSheetTitle = ref('SELECT DATE');
const selectedDay = ref(1);
const selectedMonth = ref(1);
const selectedYear = ref(2000);

function handleDayListMouseDown(e: MouseEvent) {
  startDragToScroll(
    e,
    dayListRef.value,
    (val) => { isDayListDragging.value = val; },
    () => updateCenterSelectionFromScroll(dayListRef.value, 'day')
  );
}

function handleMonthListMouseDown(e: MouseEvent) {
  startDragToScroll(
    e,
    monthListRef.value,
    (val) => { isMonthListDragging.value = val; },
    () => updateCenterSelectionFromScroll(monthListRef.value, 'month')
  );
}

function handleYearListMouseDown(e: MouseEvent) {
  startDragToScroll(
    e,
    yearListRef.value,
    (val) => { isYearListDragging.value = val; },
    () => updateCenterSelectionFromScroll(yearListRef.value, 'year')
  );
}

function handleDayListWheel(e: WheelEvent) {
  scrollContainerByWheel(e, dayListRef.value);
  updateCenterSelectionFromScroll(dayListRef.value, 'day');
}

function handleMonthListWheel(e: WheelEvent) {
  scrollContainerByWheel(e, monthListRef.value);
  updateCenterSelectionFromScroll(monthListRef.value, 'month');
}

function handleYearListWheel(e: WheelEvent) {
  scrollContainerByWheel(e, yearListRef.value);
  updateCenterSelectionFromScroll(yearListRef.value, 'year');
}

function handleDayColumnScroll() {
  updateCenterSelectionFromScroll(dayListRef.value, 'day');
}

function handleMonthColumnScroll() {
  updateCenterSelectionFromScroll(monthListRef.value, 'month');
}

function handleYearColumnScroll() {
  updateCenterSelectionFromScroll(yearListRef.value, 'year');
}

function updateCenterSelectionFromScroll(
  container: HTMLElement | null,
  activeType: 'day' | 'month' | 'year'
) {
  if (!container || isProgrammaticScrolling.value) return;
  const scrollY = container.scrollTop;
  // 40px item step (36px height + 4px gap)
  const itemIndex = Math.max(0, Math.round(scrollY / 40));

  if (activeType === 'day') {
    const day = daysList.value[itemIndex];
    if (day && selectedDay.value !== day) {
      selectedDay.value = day;
    }
  } else if (activeType === 'month') {
    const month = monthsList[itemIndex];
    if (month && selectedMonth.value !== month.value) {
      selectedMonth.value = month.value;
    }
  } else if (activeType === 'year') {
    const year = yearsList.value[itemIndex];
    if (year && selectedYear.value !== year) {
      selectedYear.value = year;
    }
  }
}

function centerDayInColumn(day: number, behavior: ScrollBehavior = 'smooth') {
  if (!dayListRef.value) return;
  const target = dayListRef.value.querySelector(`[data-day="${day}"]`) as HTMLElement | null;
  if (!target) return;
  const scrollToY = target.offsetTop - dayListRef.value.offsetTop - DATE_LIST_EDGE_PAD;
  dayListRef.value.scrollTo({ top: Math.max(0, scrollToY), behavior });
}

function centerMonthInColumn(month: number, behavior: ScrollBehavior = 'smooth') {
  if (!monthListRef.value) return;
  const target = monthListRef.value.querySelector(`[data-month="${month}"]`) as HTMLElement | null;
  if (!target) return;
  const scrollToY = target.offsetTop - monthListRef.value.offsetTop - DATE_LIST_EDGE_PAD;
  monthListRef.value.scrollTo({ top: Math.max(0, scrollToY), behavior });
}

function centerYearInColumn(year: number, behavior: ScrollBehavior = 'smooth') {
  if (!yearListRef.value) return;
  const target = yearListRef.value.querySelector(`[data-year="${year}"]`) as HTMLElement | null;
  if (!target) return;
  const scrollToY = target.offsetTop - yearListRef.value.offsetTop - DATE_LIST_EDGE_PAD;
  yearListRef.value.scrollTo({ top: Math.max(0, scrollToY), behavior });
}

function scrollToSelectedDateElements(behavior: ScrollBehavior = 'auto') {
  centerDayInColumn(selectedDay.value, behavior);
  centerMonthInColumn(selectedMonth.value, behavior);
  centerYearInColumn(selectedYear.value, behavior);
}

function selectDay(d: number) {
  if (wasDraggingRecently.value) return;
  selectedDay.value = d;
  isProgrammaticScrolling.value = true;
  centerDayInColumn(d, 'smooth');
  setTimeout(() => {
    isProgrammaticScrolling.value = false;
  }, 250);
}

function selectMonth(m: number) {
  if (wasDraggingRecently.value) return;
  selectedMonth.value = m;
  isProgrammaticScrolling.value = true;
  centerMonthInColumn(m, 'smooth');
  setTimeout(() => {
    isProgrammaticScrolling.value = false;
  }, 250);
}

function selectYear(y: number) {
  if (wasDraggingRecently.value) return;
  selectedYear.value = y;
  isProgrammaticScrolling.value = true;
  centerYearInColumn(y, 'smooth');
  setTimeout(() => {
    isProgrammaticScrolling.value = false;
  }, 250);
}

function handleDateSheetTouchStart(e: TouchEvent) {
  if (!e.touches.length) return;
  dateSheetTouchStartY = e.touches[0].clientY;
  const isInsideColumn = (el: HTMLElement | null) => Boolean(el && e.target instanceof Node && el.contains(e.target));
  const touchedInColumns = isInsideColumn(dayListRef.value) || isInsideColumn(monthListRef.value) || isInsideColumn(yearListRef.value);
  // Allow dismiss from header or from non-column sheet areas
  dateSheetCanDismiss = !touchedInColumns;
}

function handleDateSheetTouchMove(e: TouchEvent) {
  if (!e.touches.length || !dateSheetCanDismiss) return;
  const deltaY = e.touches[0].clientY - dateSheetTouchStartY;
  if (deltaY > 6) {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    isDateSheetDragging.value = true;
    dateSheetDragY.value = deltaY;
  } else if (deltaY < 0 && isDateSheetDragging.value) {
    dateSheetDragY.value = 0;
  }
}

function handleDateSheetTouchEnd() {
  if (isDateSheetDragging.value && dateSheetDragY.value > 56) {
    isDateSheetDragging.value = false;
    closeDateSelectorSheet();
    return;
  }
  isDateSheetDragging.value = false;
  dateSheetDragY.value = 0;
  dateSheetCanDismiss = false;
}

function handleDateHeaderMouseDown(e: MouseEvent) {
  if (e.button !== 0) return;
  const startY = e.clientY;

  function onMouseMove(moveEvent: MouseEvent) {
    const deltaY = moveEvent.clientY - startY;
    if (deltaY > 3) {
      isDateSheetDragging.value = true;
      dateSheetDragY.value = deltaY;
      moveEvent.preventDefault();
    } else if (isDateSheetDragging.value) {
      dateSheetDragY.value = 0;
    }
  }

  function onMouseUp() {
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    if (isDateSheetDragging.value && dateSheetDragY.value > 56) {
      isDateSheetDragging.value = false;
      closeDateSelectorSheet();
      return;
    }
    isDateSheetDragging.value = false;
    dateSheetDragY.value = 0;
  }

  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
}

const monthsList = [
  { value: 1, label: 'JAN', name: 'January' },
  { value: 2, label: 'FEB', name: 'February' },
  { value: 3, label: 'MAR', name: 'March' },
  { value: 4, label: 'APR', name: 'April' },
  { value: 5, label: 'MAY', name: 'May' },
  { value: 6, label: 'JUN', name: 'June' },
  { value: 7, label: 'JUL', name: 'July' },
  { value: 8, label: 'AUG', name: 'August' },
  { value: 9, label: 'SEP', name: 'September' },
  { value: 10, label: 'OCT', name: 'October' },
  { value: 11, label: 'NOV', name: 'November' },
  { value: 12, label: 'DEC', name: 'December' },
];

const currentSystemYear = new Date().getFullYear();
const yearsList = computed(() => {
  const yrs: number[] = [];
  const maxYear = currentSystemYear - 5;
  for (let y = maxYear; y >= 1940; y--) {
    yrs.push(y);
  }
  return yrs;
});

const maxDaysInSelectedMonth = computed(() => {
  return new Date(selectedYear.value, selectedMonth.value, 0).getDate();
});

const daysList = computed(() => {
  const count = maxDaysInSelectedMonth.value;
  return Array.from({ length: count }, (_, i) => i + 1);
});

watch(maxDaysInSelectedMonth, (max) => {
  if (selectedDay.value > max) {
    selectedDay.value = max;
  }
});

const formattedDatePreview = computed(() => {
  const d = String(selectedDay.value).padStart(2, '0');
  const m = monthsList.find(x => x.value === selectedMonth.value)?.name.toUpperCase() || 'JANUARY';
  return `${d} ${m} ${selectedYear.value}`;
});

const calculatedAge = computed(() => {
  const now = new Date();
  let age = now.getFullYear() - selectedYear.value;
  const m = (now.getMonth() + 1) - selectedMonth.value;
  if (m < 0 || (m === 0 && now.getDate() < selectedDay.value)) {
    age--;
  }
  return age > 0 ? age : null;
});

function openDateSelectorSheet(widget?: any, field?: any) {
  if (wasDraggingRecently.value) return;
  (document.activeElement as HTMLElement | null)?.blur?.();
  targetDateContext.value = {
    widgetId: widget?.id,
    fieldId: field?.id,
    field,
    widget
  };

  const label = field?.name || widget?.props?.label || 'DATE OF BIRTH';
  dateSheetTitle.value = label.toUpperCase();

  const currentValue = field ? field.value : widget?.props?.value;
  if (currentValue && typeof currentValue === 'string') {
    const slashMatch = currentValue.match(/(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{4})/);
    const isoMatch = currentValue.match(/(\d{4})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})/);
    if (slashMatch) {
      selectedDay.value = Math.min(31, Math.max(1, parseInt(slashMatch[1], 10) || 1));
      selectedMonth.value = Math.min(12, Math.max(1, parseInt(slashMatch[2], 10) || 1));
      selectedYear.value = parseInt(slashMatch[3], 10) || 2000;
    } else if (isoMatch) {
      selectedYear.value = parseInt(isoMatch[1], 10) || 2000;
      selectedMonth.value = Math.min(12, Math.max(1, parseInt(isoMatch[2], 10) || 1));
      selectedDay.value = Math.min(31, Math.max(1, parseInt(isoMatch[3], 10) || 1));
    } else {
      selectedDay.value = 1;
      selectedMonth.value = 1;
      selectedYear.value = 2000;
    }
  } else {
    selectedDay.value = 1;
    selectedMonth.value = 1;
    selectedYear.value = 2000;
  }

  showDateSelectorSheet.value = true;
  dateSheetDragY.value = 0;
  isDateSheetDragging.value = false;
  isProgrammaticScrolling.value = true;
  nextTick(() => {
    scrollToSelectedDateElements('auto');
    setTimeout(() => {
      isProgrammaticScrolling.value = false;
    }, 250);
  });
}

function closeDateSelectorSheet() {
  showDateSelectorSheet.value = false;
  targetDateContext.value = null;
  dateSheetDragY.value = 0;
  isDateSheetDragging.value = false;
  isProgrammaticScrolling.value = false;
}

function confirmDateSelection() {
  const d = String(selectedDay.value).padStart(2, '0');
  const m = String(selectedMonth.value).padStart(2, '0');
  const formatted = `${d} / ${m} / ${selectedYear.value}`;

  const ctx = targetDateContext.value;
  if (ctx) {
    if (ctx.field) {
      ctx.field.value = formatted;
      ctx.field.errorMessage = '';
    }
    if (ctx.widget && !ctx.field) {
      if (!ctx.widget.props) ctx.widget.props = {};
      ctx.widget.props.value = formatted;
      ctx.widget.props.errorMessage = '';
      ctx.widget.props.showError = false;
    }
    if (ctx.widgetId && ctx.fieldId) {
      const w = activePage.value?.widget_tree?.find(x => x.id === ctx.widgetId);
      if (w && Array.isArray(w.props?.fields)) {
        const f = w.props.fields.find((x: any) => x.id === ctx.fieldId);
        if (f) {
          f.value = formatted;
          f.errorMessage = '';
          if (!props.isLivePage) {
            editorStore.updateWidgetProps(w.id, { fields: [...w.props.fields] });
          }
        }
      }
    } else if (ctx.widgetId) {
      const w = activePage.value?.widget_tree?.find(x => x.id === ctx.widgetId);
      if (w) {
        w.props = { ...w.props, value: formatted, errorMessage: '', showError: false };
        if (!props.isLivePage) {
          editorStore.updateWidgetProps(w.id, { value: formatted, errorMessage: '', showError: false });
        }
      }
    }
  }

  closeDateSelectorSheet();
}

const countryCodes = ['+62', '+65', '+60', '+1', '+44', '+61', '+81', '+971'];

// WhatsApp / Phone Country Code Bottom Sheet State (Figma Node 276:4722 Token Harmonization)
const showCountryCodeSheet = ref(false);
const countrySearchQuery = ref('');
const targetCountryCodeContext = ref<{
  widgetId?: string;
  fieldId?: string;
  field?: any;
  widget?: any;
  isModal?: boolean;
} | null>(null);

const filteredCountries = computed(() => {
  const q = countrySearchQuery.value.trim().toLowerCase();
  if (!q) return COUNTRY_CODES;
  return COUNTRY_CODES.filter(c => 
    c.name.toLowerCase().includes(q) || 
    c.code.toLowerCase().includes(q)
  );
});

function openCountryCodeSheet(widget?: any, field?: any, isModal = false) {
  if (wasDraggingRecently.value) return;
  targetCountryCodeContext.value = {
    widgetId: widget?.id,
    fieldId: field?.id,
    field,
    widget,
    isModal
  };
  countrySearchQuery.value = '';
  showCountryCodeSheet.value = true;
}

function closeCountryCodeSheet() {
  showCountryCodeSheet.value = false;
  targetCountryCodeContext.value = null;
  countrySearchQuery.value = '';
}

function getCurrentCountryCode(): string {
  const ctx = targetCountryCodeContext.value;
  if (!ctx) return '+62';
  if (ctx.isModal) return modalCountryCode.value || '+62';
  if (ctx.field?.countryCode) return ctx.field.countryCode;
  if (ctx.widget?.props?.countryCode) return ctx.widget.props.countryCode;
  if (ctx.widgetId && ctx.fieldId) {
    const w = activePage.value?.widget_tree?.find(x => x.id === ctx.widgetId);
    const f = w?.props?.fields?.find((x: any) => x.id === ctx.fieldId);
    return f?.countryCode || '+62';
  }
  if (ctx.widgetId) {
    const w = activePage.value?.widget_tree?.find(x => x.id === ctx.widgetId);
    return w?.props?.countryCode || '+62';
  }
  return '+62';
}

function isSelectedCountry(code: string): boolean {
  return getCurrentCountryCode() === code;
}

function selectCountryCode(code: string) {
  const ctx = targetCountryCodeContext.value;
  if (!ctx) {
    closeCountryCodeSheet();
    return;
  }
  if (ctx.isModal) {
    modalCountryCode.value = code;
  } else {
    // 1. Direct mutation for guaranteed instant reactivity across all views
    if (ctx.field) {
      ctx.field.countryCode = code;
    }
    if (ctx.widget && !ctx.field) {
      if (!ctx.widget.props) ctx.widget.props = {};
      ctx.widget.props.countryCode = code;
    }

    // 2. Sync to active page widget tree if present
    const widgetId = ctx.widgetId || ctx.widget?.id;
    const fieldId = ctx.fieldId || ctx.field?.id;
    if (widgetId) {
      const w = activePage.value?.widget_tree?.find(x => x.id === widgetId);
      if (w) {
        if (fieldId && Array.isArray(w.props?.fields)) {
          const f = w.props.fields.find((x: any) => x.id === fieldId);
          if (f) {
            f.countryCode = code;
          }
          if (!props.isLivePage) {
            editorStore.updateWidgetProps(w.id, { fields: [...w.props.fields] });
          }
        } else {
          w.props = { ...w.props, countryCode: code };
          if (!props.isLivePage) {
            editorStore.updateWidgetProps(w.id, { countryCode: code });
          }
        }
      }
      
      // 3. Also sync across all pages in editorStore
      if (!props.isLivePage) {
        for (const p of editorStore.pages) {
          const pageW = p.widget_tree.find(x => x.id === widgetId);
          if (pageW) {
            if (fieldId && Array.isArray(pageW.props?.fields)) {
              const f = pageW.props.fields.find((x: any) => x.id === fieldId);
              if (f) f.countryCode = code;
              pageW.props = { ...pageW.props, fields: [...pageW.props.fields] };
            } else {
              pageW.props = { ...pageW.props, countryCode: code };
            }
            break;
          }
        }
      }
    }
  }
  closeCountryCodeSheet();
}

function toggleCountryCode(widget: any) {
  openCountryCodeSheet(widget);
}

const modalCountryCode = ref('+62');
function toggleModalCountryCode() {
  openCountryCodeSheet(null, null, true);
}

function validateField(widget: any, triggerShake = true): boolean {
  if (widget.type !== 'FieldInput') return true;
  const label = (widget.props.label || '').toLowerCase();
  const isEmail = widget.props.inputType === 'email' || label.includes('email');
  const isWa = isPhoneField(widget);
  const val = (widget.props.value || '').trim();

  // 1. Required Check
  if (widget.props.required && !val) {
    widget.props.showError = true;
    widget.props.stateVariant = 'Wrong';
    widget.props.errorMessage = `${widget.props.label || 'This field'} is required.`;
    if (triggerShake) triggerFieldShake(widget.id);
    return false;
  }

  // 2. Email Mandatory @domain Validation
  if (isEmail && val) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(val)) {
      widget.props.showError = true;
      widget.props.stateVariant = 'Wrong';
      widget.props.errorMessage = 'Please enter a valid email address with @domain (e.g. name@domain.com).';
      if (triggerShake) triggerFieldShake(widget.id);
      return false;
    }
  }

  // 3. WhatsApp / Phone Validation (8-15 digits)
  if (isWa && val) {
    const digits = val.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      widget.props.showError = true;
      widget.props.stateVariant = 'Wrong';
      widget.props.errorMessage = 'Please enter a valid WhatsApp number (min 8 digits).';
      if (triggerShake) triggerFieldShake(widget.id);
      return false;
    }
  }

  // 4. Clear errors when input is valid
  if (val) {
    widget.props.showError = false;
    if (widget.props.stateVariant === 'Wrong' || widget.props.stateVariant === 'Wrong alert') {
      widget.props.stateVariant = 'Input';
    }
  } else {
    widget.props.showError = false;
    widget.props.stateVariant = 'Default';
  }
  return true;
}

function handleFieldFocus(widget: any) {
  focusedFieldId.value = widget.id;
  widget.props.isFocused = true;
}

function handleFieldBlur(widget: any) {
  if (focusedFieldId.value === widget.id) {
    focusedFieldId.value = null;
  }
  widget.props.isFocused = false;

  // Validate on blur if user entered value or if required field
  if (widget.props.value || widget.props.required) {
    validateField(widget, true);
  }
}

function isFieldUnderlineActive(widget: any): boolean {
  if (shakingFieldIds.value.has(widget.id)) return true;
  if (focusedFieldId.value === widget.id || !!widget.props.isFocused) return true;
  return false;
}

function isFieldErrorMessageVisible(widget: any): boolean {
  if (!isFieldError(widget)) return false;
  // Error message helper text and alert icon are shown only during on-going input / focus or during error trigger shake
  return focusedFieldId.value === widget.id || !!widget.props.isFocused || shakingFieldIds.value.has(widget.id);
}

function isFieldLabelFloating(widget: any): boolean {
  if (focusedFieldId.value === widget.id || !!widget.props.isFocused) return true;
  if (widget.props.value && String(widget.props.value).trim().length > 0) return true;
  return !!widget.props.alwaysShowLabel;
}

function isFieldError(widget: any): boolean {
  return widget.props.stateVariant === 'Wrong alert' || widget.props.stateVariant === 'Wrong' || !!widget.props.showError;
}

function toggleFieldVariant(widget: any) {
  const variants = ['Default', 'Input', 'Wrong alert', 'Wrong'];
  const currentIndex = variants.indexOf(widget.props.stateVariant || 'Default');
  const nextVariant = variants[(currentIndex + 1) % variants.length];
  widget.props.stateVariant = nextVariant;
  const isWa = isPhoneField(widget);
  
  if (nextVariant === 'Default') {
    widget.props.value = '';
    widget.props.showError = false;
  } else if (nextVariant === 'Input') {
    if (isWa) {
      widget.props.value = '81234567890';
    } else {
      if (!widget.props.value || !widget.props.value.includes('@')) widget.props.value = 'lioviani@gmail.com';
    }
    widget.props.showError = false;
  } else if (nextVariant === 'Wrong alert') {
    if (isWa) {
      widget.props.value = '812';
      widget.props.errorMessage = 'Please enter a valid WhatsApp number (min 8 digits).';
    } else {
      widget.props.value = 'lioviani@gmail';
      widget.props.errorMessage = 'Please enter a valid email address with @domain (e.g. name@domain.com).';
    }
    widget.props.showError = true;
    triggerFieldShake(widget.id);
  } else if (nextVariant === 'Wrong') {
    if (isWa) {
      widget.props.value = '812';
      widget.props.errorMessage = 'Please enter a valid WhatsApp number (min 8 digits).';
    } else {
      widget.props.value = 'lioviani@gmail';
      widget.props.errorMessage = 'Please enter a valid email address with @domain (e.g. name@domain.com).';
    }
    widget.props.showError = true;
    triggerFieldShake(widget.id);
  }
}

function handleFieldInputChange(e: Event, widget: any) {
  const target = e.target as HTMLInputElement;
  let val = target.value;
  const isWa = isPhoneField(widget);

  if (isWa) {
    // Only allow digits, and automatically strip any leading zeros (e.g. 0812 -> 812)
    val = val.replace(/\D/g, '').replace(/^0+/, '');
    target.value = val;
  }

  widget.props.value = val;
  const trimmedVal = val.trim();
  const label = (widget.props.label || '').toLowerCase();
  const isEmail = widget.props.inputType === 'email' || label.includes('email');

  if (widget.props.showError || widget.props.stateVariant === 'Wrong alert' || widget.props.stateVariant === 'Wrong') {
    if (isEmail) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailPattern.test(trimmedVal)) {
        widget.props.showError = false;
        widget.props.stateVariant = 'Input';
      } else {
        widget.props.stateVariant = 'Wrong';
      }
    } else if (isWa) {
      if (trimmedVal.length >= 8) {
        widget.props.showError = false;
        widget.props.stateVariant = 'Input';
      } else {
        widget.props.stateVariant = 'Wrong';
      }
    } else if (trimmedVal) {
      widget.props.showError = false;
      widget.props.stateVariant = 'Input';
    }
  } else {
    if (trimmedVal && widget.props.stateVariant === 'Default') {
      widget.props.stateVariant = 'Input';
    } else if (!trimmedVal && widget.props.stateVariant === 'Input') {
      widget.props.stateVariant = 'Default';
    }
  }
}

// --- RegistrationForm & RaffleForm Section Field Helpers ---
const focusedFormItemKey = ref<string | null>(null);

function raffleSizesFor(widget: any): string[] {
  const list = Array.isArray(widget?.props?.sizes) ? widget.props.sizes : [];
  return list.map((s: any) => String(s || '').trim()).filter(Boolean);
}

function raffleSizeGridColsClass(widget: any): string {
  const list = raffleSizesFor(widget);
  const hasLongOption = list.some(s => s.length > 5);
  if (hasLongOption) return list.length === 1 ? 'grid-cols-1' : 'grid-cols-2';
  if (list.length <= 3) return 'grid-cols-3';
  return 'grid-cols-4';
}

function selectRaffleSize(widget: any, size: string) {
  if (!widget?.props) return;
  widget.props.selectedSize = widget.props.selectedSize === size ? '' : size;
  if (widget.props.sizeError) {
    delete widget.props.sizeError;
  }
}

function handleRegistrationFormContainerClick(widget: any) {
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  handleAdjustWidget(widget);
}

function focusRegistrationFormField(widgetId: string, fieldId: string) {
  if (props.isMiniPreview) return;
  const inputEl = inputFieldRefs.get(`${widgetId}_${fieldId}`);
  if (inputEl && inputEl !== document.activeElement) {
    inputEl.focus();
  }
}

function isFormItemFloating(widgetId: string, field: any): boolean {
  if (focusedFormItemKey.value === `${widgetId}_${field.id}`) return true;
  if (field.value && String(field.value).trim().length > 0) return true;
  return false;
}

function isFormItemUnderlineActive(widgetId: string, field: any): boolean {
  if (shakingFieldIds.value.has(`${widgetId}_${field.id}`)) return true;
  if (focusedFormItemKey.value === `${widgetId}_${field.id}`) return true;
  return false;
}

function isPhoneItem(field: any): boolean {
  if (!field) return false;
  const name = (field.name || '').toLowerCase();
  const label = (field.label || '').toLowerCase();
  const placeholder = (field.placeholder || '').toLowerCase();
  return (
    field.type === 'tel' || 
    field.type === 'phone' || 
    name.includes('whatsapp') || 
    name.includes('wa') || 
    name.includes('phone') || 
    label.includes('whatsapp') || 
    label.includes('wa') || 
    label.includes('phone') || 
    placeholder.includes('whatsapp') || 
    placeholder.includes('phone') || 
    !!field.countryCode
  );
}

function isDateItem(field: any): boolean {
  if (!field) return false;
  const name = (field.name || '').toLowerCase();
  const placeholder = (field.placeholder || '').toLowerCase();
  return field.type === 'date' || name.includes('birth') || name.includes('dob') || name.includes('date') || name.includes('lahir') || placeholder.includes('dd / mm / yyyy');
}

function toggleFormItemCountryCode(widget: any, field: any) {
  openCountryCodeSheet(widget, field);
}

function handleRegistrationFormFieldFocus(widgetId: string, fieldId: string) {
  focusedFormItemKey.value = `${widgetId}_${fieldId}`;
}

function handleRegistrationFormFieldBlur(widgetId: string, fieldId: string) {
  if (focusedFormItemKey.value === `${widgetId}_${fieldId}`) {
    focusedFormItemKey.value = null;
  }
}

function handleRegistrationFormItemInput(e: Event, widget: any, field: any) {
  const target = e.target as HTMLInputElement;
  let val = target.value;
  const isWa = isPhoneItem(field);
  if (isWa) {
    val = val.replace(/\D/g, '').replace(/^0+/, '');
    target.value = val;
  }
  field.value = val;

  // Validate on the fly
  const name = (field.name || '').toLowerCase();
  const isEmail = field.type === 'email' || name.includes('email');
  const trimmed = val.trim();

  if (field.required !== false && !trimmed) {
    field.errorMessage = `${field.name || 'This field'} is required.`;
  } else if (isEmail && trimmed) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      field.errorMessage = 'Please enter a valid email address with @domain (e.g. name@domain.com).';
    } else {
      field.errorMessage = '';
    }
  } else if (isWa && trimmed) {
    const digits = trimmed.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      field.errorMessage = 'Please enter a valid WhatsApp number (min 8 digits).';
    } else {
      field.errorMessage = '';
    }
  } else {
    field.errorMessage = '';
  }

  editorStore.updateWidgetProps(widget.id, { fields: [...widget.props.fields] });
}

/* ---------- Document Upload Handlers & State ---------- */
const uploadingWidgetIds = ref<Set<string>>(new Set());
const documentFileInputs = ref<Record<string, HTMLInputElement | null>>({});

function registerDocumentInput(id: string, el: any) {
  if (el) documentFileInputs.value[id] = el as HTMLInputElement;
}

function triggerDocumentPicker(id: string) {
  const input = documentFileInputs.value[id];
  if (input) input.click();
}

function formatFileSize(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function handleDocumentWidgetClick(widget: any) {
  if (wasDraggingRecently.value) return;
  if (props.isLivePage || props.isPreviewModal) {
    triggerDocumentPicker(widget.id);
    return;
  }
  if (props.isMiniPreview) return;
  handleSelectThisPage();
  editorStore.selectWidget(widget.id);
  handleAdjustWidget(widget);
}

async function handleDocumentUploadChange(e: Event, widget: any) {
  const input = e.target as HTMLInputElement;
  const files = input.files;
  if (!files || !files.length) return;

  const allowedExts = widget.props?.allowedExtensions || ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
  const maxMb = widget.props?.maxSizeMb || 10;
  const maxBytes = maxMb * 1024 * 1024;
  const isMultiple = widget.props?.allowMultiple === true;
  const maxFiles = widget.props?.maxFiles || 3;

  const currentUploaded = [...(widget.props?.uploadedFiles || [])];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ext = `.${file.name.split('.').pop()?.toLowerCase()}`;
    if (allowedExts.length && !allowedExts.includes(ext)) {
      editorStore.showToast(`File "${file.name}" format not allowed.`);
      triggerFieldShake(widget.id);
      continue;
    }
    if (file.size > maxBytes) {
      editorStore.showToast(`File "${file.name}" exceeds ${maxMb}MB limit.`);
      triggerFieldShake(widget.id);
      continue;
    }

    try {
      uploadingWidgetIds.value.add(widget.id);
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/api/submissions/upload-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, dataUrl })
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || 'Upload failed');
      }

      if (isMultiple) {
        if (currentUploaded.length < maxFiles) {
          currentUploaded.push(json.file);
        } else {
          editorStore.showToast(`Maximum ${maxFiles} files allowed.`);
        }
      } else {
        currentUploaded.splice(0, currentUploaded.length, json.file);
      }
    } catch (err: any) {
      editorStore.showToast(err.message || 'Failed to upload document.');
      triggerFieldShake(widget.id);
    } finally {
      uploadingWidgetIds.value.delete(widget.id);
    }
  }

  setWidgetProps(widget, {
    uploadedFiles: currentUploaded,
    errorMessage: '',
    value: currentUploaded.length ? (isMultiple ? currentUploaded : currentUploaded[0].url) : ''
  });
  input.value = '';
}

function removeUploadedDocument(widget: any, index: number) {
  const current = [...(widget.props?.uploadedFiles || [])];
  current.splice(index, 1);
  const isMultiple = widget.props?.allowMultiple === true;
  setWidgetProps(widget, {
    uploadedFiles: current,
    value: current.length ? (isMultiple ? current : current[0]?.url || '') : ''
  });
}

function getFieldUploadedFiles(field: any): any[] {
  if (Array.isArray(field?.uploadedFiles) && field.uploadedFiles.length > 0) {
    return field.uploadedFiles;
  }
  if (field?.fileData) return [field.fileData];
  if (field?.value) return [{ name: field.name || 'Document', url: field.value, size: 0, type: '' }];
  return [];
}

async function handleRegistrationFormFileChange(e: Event, widget: any, field: any) {
  const input = e.target as HTMLInputElement;
  const files = input.files;
  if (!files || !files.length) return;

  const allowedExts = resolveUploadExtensions(field).map(ext => ext.toLowerCase());
  const maxMb = field.maxSizeMb || 10;
  const maxBytes = maxMb * 1024 * 1024;
  const isMultiple = field.allowMultiple === true;
  const maxFiles = field.maxFiles || 3;
  const currentUploaded = [...getFieldUploadedFiles(field)];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ext = `.${file.name.split('.').pop()?.toLowerCase()}`;
    if (allowedExts.length && !allowedExts.includes(ext)) {
      field.errorMessage = `File "${file.name}" format not allowed.`;
      editorStore.showToast(`File "${file.name}" format not allowed.`);
      triggerFieldShake(`${widget.id}_${field.id}`);
      continue;
    }
    if (file.size > maxBytes) {
      field.errorMessage = `File "${file.name}" exceeds ${maxMb}MB limit.`;
      editorStore.showToast(`File "${file.name}" exceeds ${maxMb}MB limit.`);
      triggerFieldShake(`${widget.id}_${field.id}`);
      continue;
    }

    try {
      uploadingWidgetIds.value.add(`${widget.id}_${field.id}`);
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/api/submissions/upload-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, dataUrl })
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || 'Upload failed');
      }

      if (isMultiple) {
        if (currentUploaded.length < maxFiles) {
          currentUploaded.push(json.file);
        } else {
          editorStore.showToast(`Maximum ${maxFiles} files allowed.`);
        }
      } else {
        currentUploaded.splice(0, currentUploaded.length, json.file);
      }
      field.errorMessage = '';
    } catch (err: any) {
      field.errorMessage = err.message || 'Failed to upload.';
      triggerFieldShake(`${widget.id}_${field.id}`);
    } finally {
      uploadingWidgetIds.value.delete(`${widget.id}_${field.id}`);
    }
  }

  field.uploadedFiles = currentUploaded;
  field.fileData = currentUploaded[0];
  field.value = currentUploaded.length
    ? (isMultiple ? currentUploaded.map(f => f.url) : currentUploaded[0].url)
    : '';
  editorStore.updateWidgetProps(widget.id, { fields: [...widget.props.fields] });
  input.value = '';
}

function removeRegistrationFormFile(widget: any, field: any, index = 0) {
  const current = [...getFieldUploadedFiles(field)];
  current.splice(index, 1);
  const isMultiple = field.allowMultiple === true;
  field.uploadedFiles = current;
  field.fileData = current[0];
  field.value = current.length ? (isMultiple ? current.map(f => f.url) : current[0].url) : '';
  field.errorMessage = '';
  editorStore.updateWidgetProps(widget.id, { fields: [...widget.props.fields] });
}

const inFlowWidgets = computed(() => {
  return activePage.value.widget_tree.filter(
    w => !w.isHidden &&
      w.type !== 'ModalOverlay' &&
      w.type !== 'StickyCtaDrawer' &&
      w.type !== 'PassCTA' &&
      !(w.type === 'ActionButton' && (w.props?.positionMode === 'sticky-bottom' || w.props?.ctaPositionMode === 'sticky-bottom'))
  );
});

// Pop Up Modal State & Interactions (Figma Node 276:4722)
const activeTriggeredModal = ref<any>(null);
const modalInputValue = ref('');
const isFollowGateChecked = ref(false);
const isFollowGateVisited = ref(false);
let followGateVisitedAt = 0;
let followGateFallbackTimer: ReturnType<typeof setTimeout> | null = null;

// Pass Booked Arrivals Bottom Sheet Modal (for campaigns using TimeSlotPicker)
const showPassBookedArrivalsModal = ref(false);
const passBookedArrivalsGroups = ref<Array<{ dateIso: string; fullDate: string; slots: Array<{ optionId: string; label: string; startMin: number }> }>>([]);
const passBookedArrivalsTotalCount = computed(() =>
  passBookedArrivalsGroups.value.reduce((acc, g) => acc + g.slots.length, 0)
);

const campaignHasTimeSlotPicker = computed(() => {
  const pagesToScan = Array.isArray(props.campaignPages) && props.campaignPages.length > 0
    ? props.campaignPages
    : editorStore.pages;
  return pagesToScan.some(p => (p?.widget_tree || []).some(w => w.type === 'TimeSlotPicker' && !w.isHidden));
});

function getBookedTimeSlotGroups(widget: any) {
  const primary = getValidForSessions(widget);
  const fallbackLive = Array.isArray(livePass?.sessions) ? livePass.sessions : [];
  const sessions = primary.some((s: any) => Boolean(parseTimeSlotOptionId(String(s?.id || ''))))
    ? primary
    : [...primary, ...fallbackLive];
  const byDate = new Map<string, Array<{ optionId: string; label: string; startMin: number }>>();
  const seen = new Set<string>();
  for (const s of sessions) {
    const parsed = parseTimeSlotOptionId(String(s?.id || ''));
    if (!parsed || seen.has(parsed.optionId)) continue;
    seen.add(parsed.optionId);
    const arr = byDate.get(parsed.dateIso) || [];
    arr.push({ optionId: parsed.optionId, label: parsed.label, startMin: parsed.startMin });
    byDate.set(parsed.dateIso, arr);
  }
  // In Studio canvas preview (when no real slots picked yet), show a clean sample preview if campaign uses TimeSlotPicker
  if (byDate.size === 0 && !props.isLivePage && campaignHasTimeSlotPicker.value) {
    const evCfg = props.campaignPages?.[0]?.page_settings?.eventConfig || editorStore.pages[0]?.page_settings?.eventConfig;
    const sampleDate = evCfg?.startDate || evCfg?.eventDate || '2026-12-23';
    byDate.set(sampleDate, [
      { optionId: `ts_${sampleDate}_1000_1100`, label: '10:00 – 11:00', startMin: 600 },
      { optionId: `ts_${sampleDate}_1400_1500`, label: '14:00 – 15:00', startMin: 840 }
    ]);
  }
  return Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([dateIso, slots]) => ({
      dateIso,
      fullDate: formatIsoDateShort(dateIso, activeGuestLocale.value),
      slots: [...slots].sort((a, b) => a.startMin - b.startMin)
    }));
}

function hasBookedTimeSlots(widget: any): boolean {
  return getBookedTimeSlotGroups(widget).length > 0;
}

function getBookedTimeSlotCount(widget: any): number {
  return getBookedTimeSlotGroups(widget).reduce((acc, g) => acc + g.slots.length, 0);
}

function openPassBookedArrivalsModal(widget: any) {
  passBookedArrivalsGroups.value = getBookedTimeSlotGroups(widget);
  if (passBookedArrivalsGroups.value.length > 0) {
    showPassBookedArrivalsModal.value = true;
  }
}

// Live Queue Tracking Notice Bottom Sheet (Figma Node 276:4722 Token Harmonization)
const showTrackNoticeSheet = ref(false);
const trackNoticeResolve = ref<((value: boolean) => void) | null>(null);
const trackNoticeData = ref({
  title: '',
  message: '',
  confirmLabel: '',
  cancelLabel: ''
});

function resolveTrackNotice(confirmed: boolean) {
  showTrackNoticeSheet.value = false;
  if (trackNoticeResolve.value) {
    trackNoticeResolve.value(confirmed);
    trackNoticeResolve.value = null;
  }
}

const isModalOverlayVisible = computed(() => {
  if (activeTriggeredModal.value) return true;
  if (!props.isMiniPreview && props.isSelected && editorStore.isModalSidebarOpen) {
    return true;
  }
  return false;
});

const isAnyBottomSheetOpen = computed(() => {
  return (
    isModalOverlayVisible.value ||
    Boolean(displayedVerificationConfirm.value) ||
    Boolean(displayedVerificationFallback.value) ||
    Boolean(engraverOpenConfirmWidget.value) ||
    Boolean(engraverOrderModalWidget.value) ||
    engraverCloseConfirmOpen.value ||
    showGenderSelectorSheet.value ||
    showDateSelectorSheet.value ||
    showCountryCodeSheet.value ||
    showTrackNoticeSheet.value
  );
});

const modalDisplayProps = computed(() => {
  if (activeTriggeredModal.value) {
    return activeTriggeredModal.value;
  }
  const selected = editorStore.selectedWidget;
  if (selected?.type === 'MultipleChoice' && editorStore.activeChoiceModalOptionId) {
    const opts = (selected.props?.options || []) as any[];
    const opt = opts.find((o: any) => o.id === editorStore.activeChoiceModalOptionId);
    if (opt) {
      return {
        ...DEFAULT_CHOICE_ROUTE_MODAL_PROPS,
        ...(opt.routeModalProps || {})
      };
    }
  }
  const isSecondary = editorStore.activeModalKey === 'secondaryModalProps';
  if (isSecondary && selected?.props?.secondaryModalProps) {
    return selected.props.secondaryModalProps;
  }
  if (selected?.props?.modalProps) {
    return selected.props.modalProps;
  }
  if (selected?.type === 'ModalOverlay') {
    return selected.props;
  }
  const btnWithModal = activePage.value.widget_tree.find(w => (w.type === 'ActionButton' || w.type === 'HeroDrop') && (w.props?.actionType === 'modal' || w.props?.modalProps || w.props?.secondaryActionType === 'modal' || w.props?.secondaryModalProps));
  if (isSecondary && btnWithModal?.props?.secondaryModalProps) {
    return btnWithModal.props.secondaryModalProps;
  }
  if (btnWithModal?.props?.modalProps) {
    return btnWithModal.props.modalProps;
  }
  return {
    variant: 'message-alert',
    title: isSecondary ? 'Action Cancelled' : 'Your Pass Has Been Sent',
    subtitle: isSecondary ? 'You clicked decline / cancel.' : 'Please provide a valid email address. We will resend your E-Pass immediately.',
    buttonText: isSecondary ? 'Close' : 'Done',
    buttonVariant: 'black',
    dismissible: true
  };
});

function isModalOptionSelected(opt: any): boolean {
  return !!opt.selected;
}

function isModalSlotSelected(slot: any): boolean {
  return !!slot.selected;
}

/** Modal options are not counted by the server, so they carry no places badge. */
function getModalOptionSlotsBadge(_opt: any): string | null {
  return null;
}

function handleModalAddOption() {
  if (wasDraggingRecently.value) return;
  const mProps = modalDisplayProps.value;
  if (!mProps.options) mProps.options = [];
  const current = mProps.options;
  const newIdx = current.length + 1;
  const isDetailed = mProps.variant === 'choice-detailed';
  current.push({
    id: `opt_${Date.now()}`,
    label: isDetailed ? `Pass Option ${newIdx}` : `Option ${newIdx}`,
    sublabel: isDetailed ? `${String(newIdx + 23).padStart(2, '0')} Oct 2026` : undefined,
    description: isDetailed ? 'Access to activation area and special event lounge' : undefined,
    selected: false
  });
  
  // Persist update back to editor store if applicable
  const selected = editorStore.selectedWidget;
  if (selected) {
    if (selected.props?.modalProps) {
      editorStore.updateWidgetProps(selected.id, {
        modalProps: { ...selected.props.modalProps, options: current }
      });
    } else if (selected.type === 'ModalOverlay') {
      editorStore.updateWidgetProps(selected.id, { options: current });
    }
  }
}

function toggleModalOption(optIdOrIdx: any) {
  if (wasDraggingRecently.value || isDesignCanvas.value) return;
  const mProps = modalDisplayProps.value;
  if (!mProps.options) return;
  const isMulti = mProps.allowMultiple ?? (mProps.variant === 'choice-detailed');
  
  if (isMulti) {
    mProps.options.forEach((o: any, idx: number) => {
      if (o.id === optIdOrIdx || idx === optIdOrIdx) {
        o.selected = !o.selected;
      }
    });
  } else {
    mProps.options.forEach((o: any, idx: number) => {
      if (o.id === optIdOrIdx || idx === optIdOrIdx) {
        o.selected = !o.selected;
      } else {
        o.selected = false;
      }
    });
  }
}

function toggleModalSlot(slotIdOrIdx: any) {
  if (wasDraggingRecently.value || isDesignCanvas.value) return;
  const mProps = modalDisplayProps.value;
  if (!mProps.imageSlots) return;
  mProps.imageSlots.forEach((s: any, idx: number) => {
    if (s.id === slotIdOrIdx || idx === slotIdOrIdx) {
      s.selected = !s.selected;
    } else {
      s.selected = false;
    }
  });
}

function handleBackdropClick() {
  if (modalDisplayProps.value.dismissible ?? true) {
    if (activeTriggeredModal.value) {
      activeTriggeredModal.value = null;
    } else if (editorStore.isModalSidebarOpen) {
      editorStore.closeModalSidebar();
    }
  }
}

const isModalButtonInactive = computed(() => {
  const mProps = modalDisplayProps.value;
  if (!mProps) return false;

  // 1. If variant is message-field (Email / WhatsApp / Text)
  if (mProps.variant === 'message-field') {
    const val = (modalInputValue.value || '').trim();
    if (!val) return true;
    if (mProps.fieldType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(val)) return true;
    }
    return false;
  }

  // 2. If variant is choice-detailed or choice-simple
  if (mProps.variant === 'choice-detailed' || mProps.variant === 'choice-simple') {
    const opts = (mProps.options || []) as any[];
    const hasSelected = opts.some((o: any) => o.selected);
    if (!hasSelected) return true;
    return false;
  }

  // 3. If variant is image-matrix
  if (mProps.variant === 'image-matrix') {
    const slots = (mProps.imageSlots || []) as any[];
    const hasSelected = slots.some((s: any) => s.selected);
    if (!hasSelected) return true;
    return false;
  }

  // 4. If variant is social-follow-gate
  if (mProps.variant === 'social-follow-gate') {
    return !isFollowGateChecked.value;
  }

  return false;
});

const followGateButtonStyle = computed(() => {
  const bg = normalizeHex(modalDisplayProps.value?.followButtonColor, '#111111');
  return {
    backgroundColor: bg,
    color: isLightHex(bg) ? '#111111' : '#FFFFFF'
  };
});

watch(
  [isModalOverlayVisible, () => modalDisplayProps.value?.variant],
  ([visible, variant]) => {
    if (!visible || variant !== 'social-follow-gate') {
      isFollowGateChecked.value = false;
      isFollowGateVisited.value = false;
      followGateVisitedAt = 0;
      if (followGateFallbackTimer) {
        clearTimeout(followGateFallbackTimer);
        followGateFallbackTimer = null;
      }
    }
  }
);

function toggleFollowGateCheckbox() {
  if (wasDraggingRecently.value || isDesignCanvas.value) return;
  const requireVisitFirst = modalDisplayProps.value?.autoCheckOnReturn ?? true;
  if (requireVisitFirst && !isFollowGateVisited.value) return;
  isFollowGateChecked.value = !isFollowGateChecked.value;
}

function handleFollowGateReturn() {
  if (followGateVisitedAt <= 0) return;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
  const autoCheck = modalDisplayProps.value?.autoCheckOnReturn ?? true;
  if (!autoCheck) return;
  if (Date.now() - followGateVisitedAt >= 700) {
    isFollowGateChecked.value = true;
    followGateVisitedAt = 0;
    if (followGateFallbackTimer) {
      clearTimeout(followGateFallbackTimer);
      followGateFallbackTimer = null;
    }
  }
}

function handleFollowGateVisit() {
  if (wasDraggingRecently.value || isDesignCanvas.value) return;
  isFollowGateVisited.value = true;
  const mProps = modalDisplayProps.value;
  const destination = normalizeExternalUrl(mProps?.followUrl || 'https://www.instagram.com/');
  if (destination) {
    window.open(destination, '_blank', 'noopener,noreferrer');
  }
  const autoCheck = mProps?.autoCheckOnReturn ?? true;
  if (autoCheck) {
    followGateVisitedAt = Date.now();
    if (followGateFallbackTimer) clearTimeout(followGateFallbackTimer);
    followGateFallbackTimer = setTimeout(() => {
      if (followGateVisitedAt > 0) {
        isFollowGateChecked.value = true;
        followGateVisitedAt = 0;
      }
    }, 2800);
  }
}

const isPageRequiredFieldsComplete = computed(() => {
  for (const w of activePage.value.widget_tree) {
    if (w.type === 'FieldInput') {
      const isReq = w.props?.required ?? w.props?.isRequired ?? false;
      if (isReq) {
        const val = (w.props?.value || '').trim();
        if (!val) return false;
        if (w.props?.inputType === 'email' || /e-?mail/i.test(w.props?.label || '')) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(val)) return false;
        }
      }
    } else if (w.type === 'RegistrationForm' || w.type === 'RaffleForm') {
      if (
        w.type === 'RaffleForm' &&
        w.props?.showSizePicker !== false &&
        w.props?.sizeRequired !== false &&
        raffleSizesFor(w).length > 0 &&
        !String(w.props?.selectedSize || '').trim()
      ) {
        return false;
      }
      const fields = (w.props?.fields || []) as any[];
      for (const f of fields) {
        if (f.required !== false) {
          if (f.type === 'file') {
            const uploaded = Array.isArray(f.uploadedFiles) ? f.uploadedFiles.length : 0;
            if (!uploaded && !f.value && !f.fileData) return false;
          } else {
            const val = (f.value || '').trim();
            if (!val) return false;
            if (f.type === 'email' || /e-?mail/i.test(f.name || '')) {
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              if (!emailRegex.test(val)) return false;
            }
          }
        }
      }
    } else if (w.type === 'DocumentUpload') {
      if (w.props?.required && (!w.props?.uploadedFiles || !w.props?.uploadedFiles.length)) {
        return false;
      }
    } else if (w.type === 'TimeSlotPicker') {
      const isReq = w.props?.required !== false;
      const minSel = Math.max(1, Number(w.props?.minSelections) || 1);
      const selected = Array.isArray(w.props?.selectedValues) ? w.props.selectedValues : [];
      if (isReq && selected.length < minSel) return false;
    } else if (w.type === 'MultipleChoice') {
      const isReq = w.props?.required !== false;
      if (isReq) {
        const selectedValues = (w.props?.selectedValues || []) as string[];
        const options = (w.props?.options || []) as any[];
        const selectedSet = new Set(selectedValues);
        const isDisclaimer = w.props?.variant === 'disclaimer-checklist' || w.props?.variant === 'disclaimer-agree';
        const requireAllBoxes = isDisclaimer && w.props?.requireAll !== false;
        const ok = requireAllBoxes
          ? (options.length > 0 && options.every((o: any) => selectedSet.has(o.id) || Boolean(o.selected)))
          : (selectedValues.length > 0 || options.some((o: any) => o.selected));
        if (!ok) return false;
      }
    }
  }
  return true;
});

function modalRequiresFormValidation(widget: any, target: 'primary' | 'secondary' = 'primary'): boolean {
  const modalCfg = target === 'secondary'
    ? widget?.props?.secondaryModalProps
    : widget?.props?.modalProps;

  const primaryAdvances = modalCfg?.buttonAction === 'next_page';
  const secondaryAdvances =
    (modalCfg?.variant || 'message-alert') === 'message-alert' &&
    modalCfg?.buttonLayout === 'dual' &&
    modalCfg?.secondaryButtonAction === 'next_page';

  if (primaryAdvances || secondaryAdvances) {
    return true;
  }

  // If this is the primary CTA on a page with form/choice fields and no other submit button exists,
  // it acts as the page's submit gate and must respect required form fields.
  if (target === 'primary') {
    const hasOtherSubmitCta = activePage.value.widget_tree.some((w: any) => {
      if (!w || w.id === widget?.id) return false;
      if (w.type !== 'ActionButton' && w.type !== 'HeroDrop') return false;
      const primaryAct = normalizeCtaAction(w.props?.actionType || w.props?.ctaActionType || 'submit') || 'submit';
      const secondaryAct = w.props?.layoutMode === 'dual'
        ? (normalizeCtaAction(w.props?.secondaryActionType || 'link') || 'link')
        : '';
      return primaryAct === 'submit' || secondaryAct === 'submit';
    });
    if (!hasOtherSubmitCta) {
      return true;
    }
  }

  return false;
}

function isButtonInactive(widget: any, target: 'primary' | 'secondary' = 'primary'): boolean {
  if (!widget) return false;
  if (widget.type === 'EngravingOrder') return false;
  if (widget.props?.disabled) return true;
  const fallbackPrimary = (widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass') ? 'download-pass' : 'submit';
  const rawAction = target === 'secondary'
    ? (widget.props?.secondaryActionType || 'link')
    : (widget.props?.actionType || widget.props?.ctaActionType || fallbackPrimary);
  const action = normalizeCtaAction(rawAction) || (target === 'secondary' ? 'link' : fallbackPrimary);
  if (action === 'link' || action === 'download-pass') {
    return false;
  }
  if (props.isLivePage && pausedAlert?.value?.active && widget.type !== 'GuestEPass' && widget.type !== 'LiveQueuePass') {
    return true;
  }
  if (action === 'modal' && !modalRequiresFormValidation(widget, target)) {
    return false;
  }
  if (!isPageRequiredFieldsComplete.value) {
    return true;
  }
  return false;
}

function heroSlideshowImages(widget: any): Array<{ id: string; url: string; alt?: string }> {
  const raw = widget?.props?.slideshowImages;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s: any) => s && typeof s.url === 'string' && s.url.trim().length > 0)
    .map((s: any, idx: number) => ({
      id: String(s.id || `slide_${idx}`),
      url: String(s.url),
      alt: typeof s.alt === 'string' ? s.alt : ''
    }));
}

function isHeroSlideshow(widget: any): boolean {
  return widget?.props?.backgroundMode === 'slideshow' && heroSlideshowImages(widget).length > 0;
}

function isHeroSolidColor(widget: any): boolean {
  return widget?.props?.backgroundMode === 'solid' && isValidHex(widget?.props?.solidBackgroundColor);
}

function isHeroDarkSurface(widget: any): boolean {
  if (!widget) return false;
  if (isHeroSolidColor(widget)) {
    return !isLightHex(widget.props.solidBackgroundColor);
  }
  if (isHeroSlideshow(widget)) return true;
  return !!widget.props?.imageUrl && !widget.props?.isSolidSpace;
}

function getButtonCustomStyle(
  widget: any,
  target: 'primary' | 'secondary' = 'primary',
  baseStyle?: Record<string, any>
): Record<string, any> | undefined {
  const variant = target === 'secondary'
    ? widget?.props?.secondaryVariant
    : (widget?.props?.variant || widget?.props?.buttonVariant || (widget?.type === 'EngravingOrder' ? widget?.props?.primaryButtonVariant : undefined));
  if (variant !== 'custom' || isButtonInactive(widget, target)) {
    return baseStyle;
  }
  const rawHex = target === 'secondary'
    ? widget?.props?.secondaryCustomColor
    : (widget?.props?.customColor || (widget?.type === 'EngravingOrder' ? widget?.props?.primaryButtonColor : undefined));
  const hex = normalizeHex(rawHex, target === 'secondary' ? '#111111' : '#0D72CB');
  return {
    ...(baseStyle || {}),
    backgroundColor: hex,
    color: isLightHex(hex) ? '#111111' : '#FFFFFF'
  };
}

function getSingleButtonClass(widget: any, onDarkBg = false): string {
  const variant = widget?.props?.variant || widget?.props?.buttonVariant;
  if (isButtonInactive(widget, 'primary')) {
    return variant === 'white'
      ? '!bg-[#e5e5e5] !text-[#8e8e93] border-0 border-none cursor-not-allowed pointer-events-none'
      : '!bg-[#262626] !text-[#737373] border-0 border-none cursor-not-allowed pointer-events-none';
  }
  if (variant === 'custom') {
    return 'apple-cta-btn border-0 border-none';
  }
  if (variant === 'ghost') {
    return onDarkBg
      ? 'bg-transparent text-white border-[0.5px] border-solid border-white hover:bg-white/10'
      : 'bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5';
  }
  if (variant === 'white' || (!variant && onDarkBg)) {
    return 'bg-white text-black shadow-none apple-cta-btn-white apple-cta-btn border-0 border-none';
  }
  return 'bg-black text-white apple-cta-btn-dark apple-cta-btn border-0 border-none';
}

function getDualPrimaryButtonClass(widget: any, fallbackOnDark = false): string {
  const variant = widget?.props?.variant || widget?.props?.buttonVariant;
  const isWhite = variant === 'white' || (!variant && fallbackOnDark);
  if (isButtonInactive(widget, 'primary')) {
    return isWhite
      ? '!bg-[#e5e5e5] !text-[#8e8e93] border-0 border-none cursor-not-allowed pointer-events-none'
      : '!bg-[#262626] !text-[#737373] border-0 border-none cursor-not-allowed pointer-events-none';
  }
  if (variant === 'custom') {
    return 'apple-cta-btn border-0 border-none';
  }
  if (variant === 'ghost') {
    return fallbackOnDark
      ? 'bg-transparent text-white border-[0.5px] border-solid border-white hover:bg-white/10'
      : 'bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5';
  }
  return isWhite
    ? 'bg-white text-black apple-cta-btn-white border-[0.5px] border-solid border-black/15'
    : 'bg-black text-white apple-cta-btn-dark border-0 border-none';
}

function getDualSecondaryButtonClass(widget: any, onDarkBg = false): string {
  if (isButtonInactive(widget, 'secondary')) {
    return '!bg-[#e5e5e5] !text-[#8e8e93] border-0 border-none cursor-not-allowed pointer-events-none';
  }
  const sec = widget?.props?.secondaryVariant;
  if (sec === 'custom') return 'apple-cta-btn border-0 border-none';
  if (sec === 'black') return 'bg-black text-white apple-cta-btn-dark border-0 border-none';
  if (sec === 'ghost') {
    return onDarkBg
      ? 'bg-transparent text-white border-[0.5px] border-solid border-white hover:bg-white/10'
      : 'bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5';
  }
  return 'bg-white text-black apple-cta-btn-white border-[0.5px] border-solid border-black/15 hover:bg-neutral-50';
}

const isModalDualButtons = computed(() => {
  const mProps = modalDisplayProps.value;
  const variant = mProps?.variant || 'message-alert';
  return variant === 'message-alert' && mProps?.buttonLayout === 'dual';
});

function getModalButtonClass(style?: string): string {
  if (style === 'white') {
    return 'apple-cta-btn-white bg-white text-black hover:bg-neutral-50 active:bg-neutral-100 border-[0.5px] border-black/20';
  }
  if (style === 'ghost') {
    return 'bg-transparent text-black border-[0.5px] border-solid border-black hover:bg-black/5 active:bg-black/10';
  }
  return 'apple-cta-btn apple-cta-btn-dark bg-black text-white hover:bg-neutral-900 active:bg-neutral-800 border-0 border-none';
}

function handleModalButtonClick(target: 'primary' | 'secondary' = 'primary') {
  if (wasDraggingRecently.value) return;
  if (target === 'primary' && isModalButtonInactive.value) return;
  const mProps = modalDisplayProps.value;

  if (target === 'primary') {
    // 1. Persist modal input value if filled
    if (modalInputValue.value) {
      const val = modalInputValue.value.trim();
      if (val) {
        const selected = editorStore.selectedWidget;
        if (selected && selected.props?.modalProps) {
          editorStore.updateWidgetProps(selected.id, {
            modalProps: { ...selected.props.modalProps, fieldValue: val }
          });
        }
      }
    }

    // 2. Persist choice selections if applicable
    if (mProps.options && mProps.options.length > 0) {
      const selected = editorStore.selectedWidget;
      if (selected && selected.props?.modalProps) {
        editorStore.updateWidgetProps(selected.id, {
          modalProps: { ...selected.props.modalProps, options: [...mProps.options] }
        });
      }
    }

    // 3. Persist image matrix slots if applicable
    if (mProps.imageSlots && mProps.imageSlots.length > 0) {
      const selected = editorStore.selectedWidget;
      if (selected && selected.props?.modalProps) {
        editorStore.updateWidgetProps(selected.id, {
          modalProps: { ...selected.props.modalProps, imageSlots: [...mProps.imageSlots] }
        });
      }
    }
  }

  const isSecondary = target === 'secondary';
  const btnAction = isSecondary
    ? (mProps.secondaryButtonAction || 'submit-close')
    : (mProps.buttonAction || 'submit-close');
  const btnTargetPageId = isSecondary
    ? mProps.secondaryButtonTargetPageId
    : mProps.buttonTargetPageId;
  const btnUrl = isSecondary
    ? mProps.secondaryButtonUrl
    : mProps.buttonUrl;
  const openInNewTab = isSecondary
    ? (mProps.secondaryButtonOpenInNewTab ?? true)
    : (mProps.buttonOpenInNewTab ?? true);

  // Close the modal bottom sheet
  if (activeTriggeredModal.value) {
    activeTriggeredModal.value = null;
  } else if (editorStore.isModalSidebarOpen) {
    editorStore.closeModalSidebar();
  }

  // 4. Handle independent navigation or external URL per button
  if (btnAction === 'next_page') {
    if (!validateActivePageRequiredFields()) {
      return;
    }
    goToNextPage(props.isLivePage ? collectPageAnswers() : undefined, btnTargetPageId);
  } else if (btnAction === 'link' && btnUrl) {
    const destination = normalizeExternalUrl(btnUrl);
    if (!destination) {
      if (!props.isLivePage) {
        editorStore.showToast('Please configure a valid destination URL.');
      }
      return;
    }
    if (openInNewTab) {
      window.open(destination, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = destination;
    }
  }
}

function handleModalDoneClick() {
  handleModalButtonClick('primary');
}

const isHeroWithButtonOnly = computed(() => {
  const tree = inFlowWidgets.value;
  if (tree.length === 0) return false;
  // The Ticket has no screen to fill: its blocks always stack at their own height.
  if (isTicketPage.value) return false;
  
  // 1. Solo HeroDrop with 'Full screen landing page' or 'Dynamic Fit' (or default ratio)
  if (tree.length === 1 && tree[0].type === 'HeroDrop' && (tree[0].props.ratio === 'Full screen landing page' || tree[0].props.ratio === 'Dynamic Fit' || !tree[0].props.ratio)) {
    return true;
  }
  
  // 2. HeroDrop with 'Full screen landing page' followed ONLY by ActionButton(s) in-flow
  if (
    tree[0].type === 'HeroDrop' && 
    (tree[0].props.ratio === 'Full screen landing page' || !tree[0].props.ratio) &&
    tree.length > 1 &&
    tree.slice(1).every(w => w.type === 'ActionButton')
  ) {
    return true;
  }

  // 3. 'Dynamic Fit' preset: HeroDrop + optional 1 TextBanner + optional 1 ActionButton
  if (
    tree[0].type === 'HeroDrop' &&
    tree[0].props.ratio === 'Dynamic Fit' &&
    tree.length <= 3 &&
    tree.slice(1).every(w => w.type === 'TextBanner' || w.type === 'ActionButton')
  ) {
    return true;
  }
  
  return false;
});

const isSingleFullScreenHero = computed(() => {
  return isHeroWithButtonOnly.value;
});

const isLastWidgetHero = computed(() => {
  const tree = inFlowWidgets.value;
  if (tree.length === 0) return false;
  return tree[tree.length - 1]?.type === 'HeroDrop';
});

const isLastWidgetText = computed(() => {
  const tree = inFlowWidgets.value;
  if (tree.length === 0) return false;
  return tree[tree.length - 1]?.type === 'TextBanner';
});

const isLastWidgetButton = computed(() => {
  const tree = inFlowWidgets.value;
  if (tree.length === 0) return false;
  const last = tree[tree.length - 1];
  return last?.type === 'ActionButton' && (last.props?.positionMode === 'in-flow' || !last.props?.positionMode);
});

function handleRemoveStickyButton(widget: any) {
  if (!widget) return;
  if (widget.type === 'HeroDrop') {
    editorStore.updateWidgetProps(widget.id, {
      isCtaEnabled: false,
      showButton: false,
      positionMode: 'in-flow',
      ctaPositionMode: 'in-flow'
    });
  } else if (widget.type === 'GuestEPass' || widget.type === 'LiveQueuePass' || widget.type === 'MenuCatalog') {
    editorStore.updateWidgetProps(widget.id, {
      isCtaEnabled: false,
      showButton: false,
      showStickyButton: false
    });
  } else {
    editorStore.removeWidget(widget.id);
  }
}

const stickyButtonForThisPage = computed(() => {
  // 1. Check if active page has a visible HeroDrop with sticky CTA (part of Hero banner)
  const heroWithStickyCta = activePage.value.widget_tree.find(w => 
    !w.isHidden &&
    w.type === 'HeroDrop' && 
    (w.props?.isCtaEnabled ?? (!!w.props?.buttonText || !!w.props?.ctaLabel || !!w.props?.showButton)) && 
    (w.props?.layoutMode === 'dual' || w.props?.buttonText || w.props?.ctaLabel || w.props?.showButton) &&
    (w.props?.ctaPositionMode === 'sticky-bottom' || w.props?.positionMode === 'sticky-bottom')
  );
  if (heroWithStickyCta) return heroWithStickyCta;

  // 1b. Check if active page has a visible GuestEPass or LiveQueuePass with sticky CTA (part of E-Pass setup)
  // Suppress outer sticky CTA while Pass Details Sheet or Full-Screen Menu Overlay is open.
  // When a campaign includes a MenuCatalog widget, LiveQueuePass always displays its primary Menu/Wishlist CTA.
  if (
    queueStatusInfoWidget.value ||
    queueRejoinConfirmWidget.value ||
    queuePassDetailsWidget.value ||
    queueWishlistModalOpen.value ||
    queuePassMenuOverlayOpen.value ||
    engraverOpenConfirmWidget.value ||
    engraverOrderModalWidget.value ||
    engraverCloseConfirmOpen.value
  ) {
    return null;
  }
  const epassWithStickyCta = activePage.value.widget_tree.find(w => {
    if (w.isHidden || (w.type !== 'GuestEPass' && w.type !== 'LiveQueuePass')) return false;
    if (w.type === 'LiveQueuePass' || w.props?.passMode === 'queue') {
      if (isLivePass.value && livePass?.waitlisted) return false;
      return true;
    }
    return Boolean(
      (w.props?.isCtaEnabled ?? (!!w.props?.buttonText || !!w.props?.ctaLabel || !!w.props?.showButton || !!w.props?.showStickyButton)) &&
      (w.props?.buttonText || w.props?.ctaLabel || w.props?.showButton || w.props?.showStickyButton)
    );
  });
  if (epassWithStickyCta) return epassWithStickyCta;

  // 1c. Check if active page has a visible AccessVerification (always uses its built-in sticky-bottom CTA)
  const verificationWithStickyCta = activePage.value.widget_tree.find(w =>
    !w.isHidden && w.type === 'AccessVerification'
  );
  if (verificationWithStickyCta) return verificationWithStickyCta;

  // 1d. Check if active page has a visible MenuCatalog
  // Suppress outer sticky CTA while any MenuCatalog bottom sheet is open so modals sit flush to the bottom.
  // Turntable mode: Option A split sticky bar (+ ADD / − qty + left, MY WISHLIST (N) or JOIN QUEUE right).
  // Tile Grid mode: full-width sticky CTA (MY WISHLIST (N) when items picked, JOIN QUEUE / CONTINUE at 0 items).
  const menuCatalogWithStickyCta = activePage.value.widget_tree.find(w => {
    if (
      w.isHidden ||
      w.type !== 'MenuCatalog' ||
      w.props?.isCtaEnabled === false ||
      w.props?.showButton === false ||
      w.props?.showStickyButton === false
    ) {
      return false;
    }
    if (menuCatalogHasOpenModal[w.id]) {
      return false;
    }
    return true;
  });
  if (menuCatalogWithStickyCta) return menuCatalogWithStickyCta;

  // 1e. Check if active page has a visible EngravingOrder with sticky-bottom (default)
  // Suppress outer sticky CTA while its internal Order List & Confirm Sheet is open
  const engravingWithStickyCta = activePage.value.widget_tree.find(w =>
    !w.isHidden &&
    w.type === 'EngravingOrder' &&
    w.props?.positionMode !== 'in-flow' &&
    !engravingUiStates[w.id]?.sheetOpen
  );
  if (engravingWithStickyCta) return engravingWithStickyCta;

  // 2. Check if active page has an independent visible ActionButton with sticky-bottom
  const localBtn = activePage.value.widget_tree.find(w => !w.isHidden && w.type === 'ActionButton' && w.props?.positionMode === 'sticky-bottom');
  if (localBtn) return localBtn;

  // 3. Check other pages for global/shared visible ActionButton sticky (scope === 'all' or custom)
  for (const p of editorStore.pages) {
    if (p.id === activePage.value.id) continue;
    const btn = p.widget_tree.find(w => !w.isHidden && w.type === 'ActionButton' && w.props?.positionMode === 'sticky-bottom');
    if (btn) {
      const scope = btn.props?.stickyScope || 'current';
      if (scope === 'all') return btn;
      if (scope === 'custom' && (btn.props?.stickyPageIds || []).includes(activePage.value.id)) return btn;
    }
  }
  return null;
});

const isStickyButtonOverHero = computed(() => {
  if (!stickyButtonForThisPage.value) return false;
  if (stickyButtonForThisPage.value.type === 'HeroDrop') return true;
  const tree = inFlowWidgets.value;
  return tree.length > 0 && tree[tree.length - 1]?.type === 'HeroDrop';
});

const isStickyButtonOnDarkBackground = computed(() => {
  if (!stickyButtonForThisPage.value) return false;

  // 1. If sticky button is defined on a HeroDrop widget directly:
  if (stickyButtonForThisPage.value.type === 'HeroDrop') {
    return isHeroDarkSurface(stickyButtonForThisPage.value);
  }

  // 2. If it's an ActionButton, check if it sits directly over a Hero banner at the bottom of the page
  const tree = inFlowWidgets.value;
  const bottomHero = tree.length > 0 && tree[tree.length - 1]?.type === 'HeroDrop' ? tree[tree.length - 1] : null;
  if (bottomHero) {
    return isHeroDarkSurface(bottomHero);
  }

  // 3. Fallback to ActionButton variant
  return stickyButtonForThisPage.value.props?.variant === 'white';
});

const isStickyBarTransparent = computed(() => {
  const btn = stickyButtonForThisPage.value;
  if (!btn) return false;
  if (btn.props?.layoutMode === 'dual') {
    if (btn.props?.dualBarBackground === 'transparent') return true;
    if (btn.props?.dualBarBackground === 'solid') return false;
    // Default: automatically stay transparent when sitting in front of a Hero Banner (photo, video, or solid color)
    return isStickyButtonOverHero.value || isStickyButtonOnDarkBackground.value;
  }
  if (btn.props?.variant === 'ghost' || btn.props?.buttonVariant === 'ghost') {
    return isStickyButtonOverHero.value || isStickyButtonOnDarkBackground.value;
  }
  return isStickyButtonOnDarkBackground.value;
});

/**
 * Flush sticky bottom CTA bar anchored directly to the bottom edge of the screen
 * (zero floating gap underneath; button extends cleanly through any home-indicator safe area).
 */
const stickyBarOuterStyle = computed<Record<string, string>>(() => ({
  paddingBottom: '0px'
}));

/**
 * Sticky bottom CTA height scaled cleanly to mobile screen ratio (56px–64px):
 * - Live mobile viewports: min-height 56px–64px + safe-area-inset-bottom so the button sits flush to the bottom edge
 * - Fixed 393×852 editor / preview frame: 60px (~7.0% of 852px screen height)
 */
const stickyButtonStyle = computed(() => {
  const customH = Number(stickyButtonForThisPage.value?.props?.height);
  const baseHeight = Number.isFinite(customH) && customH > 48
    ? `${customH}px`
    : (props.isLivePage ? 'clamp(56px, 7.2dvh, 64px)' : '60px');
  if (props.isLivePage) {
    return {
      minHeight: `calc(${baseHeight} + env(safe-area-inset-bottom, 0px))`,
      paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))'
    };
  }
  return { height: baseHeight };
});

const stickyDualButtonStyle = computed(() => {
  const customH = Number(stickyButtonForThisPage.value?.props?.height);
  const baseHeight = Number.isFinite(customH) && customH > 48
    ? `${customH}px`
    : (props.isLivePage ? 'clamp(56px, 7.2dvh, 64px)' : '56px');
  if (props.isLivePage) {
    return {
      minHeight: `calc(${baseHeight} + env(safe-area-inset-bottom, 0px))`,
      paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))'
    };
  }
  return { height: baseHeight };
});

// Live measured height of the sticky bottom CTA bar so Hero Banner text always sits
// cleanly 24px above the button's visual top edge (including stacked dual buttons & transparent mode).
const stickyButtonBarRef = ref<HTMLElement | null>(null);
const stickyButtonMeasuredHeight = ref<number>(0);
let stickyBarResizeObserver: ResizeObserver | null = null;

function detachStickyBarObserver() {
  if (stickyBarResizeObserver) {
    stickyBarResizeObserver.disconnect();
    stickyBarResizeObserver = null;
  }
}

watch(stickyButtonBarRef, (el) => {
  detachStickyBarObserver();
  if (!el) {
    stickyButtonMeasuredHeight.value = 0;
    return;
  }
  const updateHeight = () => {
    // IMPORTANT: use offsetHeight (unscaled CSS layout pixels), NEVER getBoundingClientRect().height
    // which shrinks with the Editor canvas zoom transform and under-reports button height!
    stickyButtonMeasuredHeight.value = Math.round(el.offsetHeight || 0);
  };
  updateHeight();
  if (typeof ResizeObserver !== 'undefined') {
    stickyBarResizeObserver = new ResizeObserver(updateHeight);
    stickyBarResizeObserver.observe(el);
  }
}, { flush: 'post' });

onUnmounted(() => {
  detachStickyBarObserver();
});

const heroBottomClearancePx = computed(() => {
  const btn = stickyButtonForThisPage.value;
  if (!btn) return 64;
  const isDual = btn.props?.layoutMode === 'dual';
  const customH = Number(btn.props?.height);
  const measured = stickyButtonMeasuredHeight.value;
  let visualButtonTopFromBottom: number;

  if (measured > 0) {
    // Dual container has pt-2.5 (10px top padding above the top button's visual edge)
    visualButtonTopFromBottom = isDual ? Math.max(0, measured - 10) : measured;
  } else if (isDual) {
    const eachBtnH = Number.isFinite(customH) && customH > 48 ? customH : 56;
    visualButtonTopFromBottom = (btn.props?.dualOrientation === 'vertical'
      ? (10 + eachBtnH + 8 + eachBtnH)
      : (10 + eachBtnH)) + 16;
  } else {
    visualButtonTopFromBottom = (Number.isFinite(customH) && customH > 48 ? customH : 60) + 16;
  }

  // Keep a crisp 64px breathing gap between the bottom of the hero text and the top edge of the action button
  return visualButtonTopFromBottom + 64;
});

function getHeroTextOverlayStyle(widget: any, index: number): Record<string, string> | undefined {
  const pos = widget?.props?.textPosition || 'bottom';
  if (pos === 'top' && index === 0 && (widget?.props?.isBrandLogoEnabled || widget?.props?.brandLogoUrl)) {
    return { paddingTop: `${logoVerticalPositionOf(widget) + logoHeightOf(widget) + 4}px` };
  }
  if (pos !== 'top' && pos !== 'center' && stickyButtonForThisPage.value) {
    return { paddingBottom: `${heroBottomClearancePx.value}px` };
  }
  return undefined;
}

const containerBottomPaddingClass = computed(() => {
  const tree = inFlowWidgets.value;
  if (tree.length === 0) return 'pb-0';
  if (isLastWidgetHero.value) return 'pb-0';
  if (isMenuCatalogFocusedPage.value) return 'pb-0';
  if (isRulesBriefingFocusedPage.value) return 'pb-0';
  if (isTimeSlotFocusedPage.value) return 'pb-0';
  if (stickyButtonForThisPage.value) return 'pb-0';
  if (isHeroWithButtonOnly.value) return 'pb-[16px]';
  if (isLastWidgetButton.value) return 'pb-[24px]';
  if (isLastWidgetText.value) return 'pb-0';
  return 'pb-[16px]';
});

function handleDragEnter() {
  if (props.draggingPageIndex !== null) return;
  handleSelectThisPage();
  isDragOver.value = true;
  editorStore.isDraggingOverCanvas = true;
}

function handleDragOver(e: DragEvent, index?: number) {
  if (props.draggingPageIndex !== null) return;
  e.preventDefault();
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'copy';
  }
  isDragOver.value = true;
  dropTargetIndex.value = typeof index === 'number' ? index : null;
}

function handleDragLeave(e: DragEvent) {
  if (props.draggingPageIndex !== null) return;
  const relatedTarget = e.relatedTarget as HTMLElement;
  const currentTarget = e.currentTarget as HTMLElement;
  if (!currentTarget || !currentTarget.contains(relatedTarget)) {
    isDragOver.value = false;
    dropTargetIndex.value = null;
    editorStore.isDraggingOverCanvas = false;
  }
}

function handleDrop(e: DragEvent, targetIndex?: number) {
  if (props.draggingPageIndex !== null) return;
  e.preventDefault();
  handleSelectThisPage();
  isDragOver.value = false;
  dropTargetIndex.value = null;
  editorStore.isDraggingOverCanvas = false;

  // Check if physical image file dropped from OS desktop/finder
  const files = e.dataTransfer?.files;
  if (files && files.length > 0 && files[0].type.startsWith('image/')) {
    const file = files[0];
    const reader = new FileReader();
    reader.onload = async (uploadEvent) => {
      const dataUrl = uploadEvent.target?.result as string;
      if (dataUrl) {
        // If dropped directly onto an existing HeroDrop, replace its image
        const isDroppedOnExistingHero = typeof targetIndex === 'number' && activePage.value.widget_tree[targetIndex]?.type === 'HeroDrop';
        let targetId: string;

        if (isDroppedOnExistingHero) {
          const existingHero = activePage.value.widget_tree[targetIndex!];
          editorStore.updateWidgetProps(existingHero.id, {
            imageUrl: dataUrl,
            backgroundMode: 'media',
            isSolidSpace: false
          });
          editorStore.selectWidget(existingHero.id);
          targetId = existingHero.id;
        } else {
          // Otherwise, insert a NEW HeroDrop widget at the drop location!
          const newWidget = editorStore.addWidget('HeroDrop', typeof targetIndex === 'number' ? targetIndex : undefined, {
            imageUrl: dataUrl,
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
          targetId = newWidget.id;
          editorStore.selectWidget(newWidget.id);
        }

        // Upload to server directly in background and replace with persistent URL
        try {
          const savedMedia = await uploadMediaDirectly({
            dataUrl,
            title: file.name.replace(/\.[^/.]+$/, ''),
            category: 'Photos',
            filename: file.name
          });

          if (savedMedia?.url && targetId) {
            editorStore.updateWidgetProps(targetId, {
              imageUrl: savedMedia.url,
              backgroundMode: 'media',
              isSolidSpace: false
            });
          }
        } catch (err) {
          console.warn('Server upload background failed, retaining local preview:', err);
        }
      }
    };
    reader.readAsDataURL(file);
    return;
  }

  let dragData = editorStore.draggedWidget;
  if (!dragData && e.dataTransfer) {
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (raw) {
        dragData = JSON.parse(raw);
      }
    } catch {
      const rawType = e.dataTransfer.getData('text/plain');
      if (rawType) {
        dragData = { type: rawType as any };
      }
    }
  }

  if (dragData) {
    if (dragData.customProps?.isEmailCompanion) {
      editorStore.draggedWidget = null;
      editorStore.addEmailPage();
      return;
    }
    if (dragData.customProps?.isTicketCompanion) {
      editorStore.draggedWidget = null;
      editorStore.addTicketPage();
      return;
    }

    const insertIdx = typeof targetIndex === 'number' ? targetIndex : undefined;

    if (dragData.type === 'HeroDrop') {
      const check = editorStore.canAddWidget('HeroDrop', activePage.value);
      if (!check.allowed) {
        if (check.reason) editorStore.showToast(check.reason);
        return;
      }
      // Always insert new hero banner widget at the drop location (never default to Dynamic Fit on content pages)
      const pageHasContentWidgets = (activePage.value?.widget_tree || []).some(
        w => !w.isHidden && w.type !== 'TextBanner' && w.type !== 'ActionButton' && w.type !== 'ModalOverlay'
      );
      const newWidget = editorStore.addWidget('HeroDrop', insertIdx, {
        ratio: pageHasContentWidgets ? '16:9' : 'Full screen landing page',
        isSolidSpace: !dragData.customProps?.imageUrl,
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
        brandLogoUrl: '',
        ...(dragData.customProps || {})
      });
      if (newWidget) {
        editorStore.selectWidget(newWidget.id);
        if (!editorStore.isWidgetSidebarOpen) {
          editorStore.openMediaSidebar(newWidget.props.ratio);
        }
      }
    } else {
      const check = editorStore.canAddWidget(dragData.type, activePage.value);
      if (!check.allowed) {
        if (check.reason) editorStore.showToast(check.reason);
        return;
      }
      editorStore.addWidget(dragData.type, insertIdx, dragData.customProps);
    }
  }
}

const isDragOverLogoSlot = ref<string | null>(null);

function handleOpenLogoPicker(widgetId: string) {
  editorStore.selectWidget(widgetId);
  editorStore.updateWidgetProps(widgetId, { isBrandLogoEnabled: true });
  editorStore.openMediaSidebar();
}

function handleLogoDropOnBanner(e: DragEvent, widgetId: string) {
  isDragOverLogoSlot.value = null;
  // Check if image from Media Gallery or JSON payload
  const jsonStr = e.dataTransfer?.getData('application/json');
  if (jsonStr) {
    try {
      const data = JSON.parse(jsonStr);
      if (data?.customProps?.imageUrl) {
        editorStore.updateWidgetProps(widgetId, {
          brandLogoUrl: data.customProps.imageUrl,
          isBrandLogoEnabled: true
        });
        editorStore.selectWidget(widgetId);
        return;
      }
    } catch (_) {}
  }

  // Check if physical file dropped
  const files = e.dataTransfer?.files;
  if (files && files.length > 0 && files[0].type.startsWith('image/')) {
    const file = files[0];
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) {
        // Upload to server directly
        const savedMedia = await uploadMediaDirectly({
          dataUrl,
          title: file.name.replace(/\.[^/.]+$/, ''),
          category: 'Logo',
          filename: file.name
        });

        editorStore.updateWidgetProps(widgetId, {
          brandLogoUrl: savedMedia.url,
          isBrandLogoEnabled: true
        });
        editorStore.selectWidget(widgetId);
      }
    };
    reader.readAsDataURL(file);
  }
}

const dragOverChoiceOptionId = ref<string | null>(null);

async function handleChoiceImageDrop(e: DragEvent, widget: any, optId: string) {
  dragOverChoiceOptionId.value = null;
  editorStore.selectWidget(widget.id);

  // Check if image from Media Gallery or JSON payload
  const jsonStr = e.dataTransfer?.getData('application/json');
  if (jsonStr) {
    try {
      const data = JSON.parse(jsonStr);
      if (data?.customProps?.imageUrl) {
        const options = [...(widget.props.options || [])];
        const optIdx = options.findIndex((o: any) => o.id === optId);
        if (optIdx !== -1) {
          options[optIdx] = { ...options[optIdx], imageUrl: data.customProps.imageUrl };
          editorStore.updateWidgetProps(widget.id, { options });
        }
        return;
      }
    } catch (_) {}
  }

  // Check if physical file dropped
  const files = e.dataTransfer?.files;
  if (files && files.length > 0 && files[0].type.startsWith('image/')) {
    const file = files[0];
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) {
        const options = [...(widget.props.options || [])];
        const optIdx = options.findIndex((o: any) => o.id === optId);
        if (optIdx !== -1) {
          options[optIdx] = { ...options[optIdx], imageUrl: dataUrl };
          editorStore.updateWidgetProps(widget.id, { options });
        }

        try {
          const savedMedia = await uploadMediaDirectly({
            dataUrl,
            title: file.name.replace(/\.[^/.]+$/, ''),
            category: 'Product Catalog',
            filename: file.name
          });

          if (savedMedia?.url) {
            const currentOpts = [...(widget.props.options || [])];
            const currentIdx = currentOpts.findIndex((o: any) => o.id === optId);
            if (currentIdx !== -1) {
              currentOpts[currentIdx] = { ...currentOpts[currentIdx], imageUrl: savedMedia.url };
              editorStore.updateWidgetProps(widget.id, { options: currentOpts });
            }
          }
        } catch (err) {
          console.warn('Background upload failed, retaining preview:', err);
        }
      }
    };
    reader.readAsDataURL(file);
  }
}

/* ---------- Live Queue Pass Polling & Status Progression System ---------- */
// Starts at 1 (the queue's first number) — never a demo value, or a fresh guest would look skipped
const liveQueueNowServing = ref<number>(1);
const liveDoorFlowMode = ref<string>('separate');
const liveGuestQueueStatus = ref<string>(String(livePass?.queueStatus || 'waiting'));
const liveGuestQueueNumber = ref<number>(Number(livePass?.queueNumber) || 0);
const liveGuestCheckedInAt = ref<string | null>(livePass?.checkedInAt || null);
const liveGuestCheckedOutAt = ref<string | null>(livePass?.checkedOutAt || null);
const liveServiceNowServing = ref<number>(0);
const liveServiceAheadCount = ref<number>(0);
let queuePollingTimer: ReturnType<typeof setInterval> | null = null;

watch(
  () => [livePass?.queueStatus, livePass?.queueNumber, livePass?.checkedInAt, livePass?.checkedOutAt] as const,
  ([qs, qn, ci, co]) => {
    if (qs) liveGuestQueueStatus.value = String(qs);
    if (qn !== undefined && Number(qn) > 0) liveGuestQueueNumber.value = Number(qn);
    if (ci !== undefined) liveGuestCheckedInAt.value = ci || null;
    if (co !== undefined) liveGuestCheckedOutAt.value = co || null;
  },
  { immediate: true }
);

let queuePollInFlight = false;

async function pollQueueStatus() {
  if (queuePollInFlight) return;
  const pageId = livePass?.pageId || activePage.value?.id;
  if (!pageId) return;
  queuePollInFlight = true;
  try {
    const s = await fetchPublicQueueNow(pageId, livePass?.code || undefined);
    if (s && typeof s.currentCalledNumber === 'number') {
      liveQueueNowServing.value = s.currentCalledNumber;
    }
    if (s?.doorFlowMode) {
      liveDoorFlowMode.value = s.doorFlowMode;
    }
    if (s?.guestStatus) {
      liveGuestQueueStatus.value = String(s.guestStatus.queue_status || 'waiting');
      liveGuestCheckedInAt.value = s.guestStatus.checked_in_at || null;
      liveGuestCheckedOutAt.value = s.guestStatus.checked_out_at || null;
      if (typeof s.guestStatus.queue_number === 'number' && s.guestStatus.queue_number > 0) {
        liveGuestQueueNumber.value = s.guestStatus.queue_number;
      }
      if (typeof s.guestStatus.serviceNowServing === 'number') {
        liveServiceNowServing.value = s.guestStatus.serviceNowServing;
      }
      if (typeof s.guestStatus.serviceAheadCount === 'number') {
        liveServiceAheadCount.value = s.guestStatus.serviceAheadCount;
      }
      if (livePass) {
        livePass.queueStatus = liveGuestQueueStatus.value;
        if (liveGuestQueueNumber.value > 0) livePass.queueNumber = liveGuestQueueNumber.value;
        livePass.checkedInAt = liveGuestCheckedInAt.value;
        livePass.checkedOutAt = liveGuestCheckedOutAt.value;
      }
    }
  } catch { /* ignore network glitch in background polling */ } finally {
    queuePollInFlight = false;
  }
}

function handleQueueVisibilityOrFocus() {
  if (!isLivePass.value) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  void pollQueueStatus();
}

function stopLiveQueuePolling() {
  if (queuePollingTimer) {
    clearInterval(queuePollingTimer);
    queuePollingTimer = null;
  }
}

function startLiveQueuePolling() {
  stopLiveQueuePolling();
  if (!isLivePass.value) return;
  void pollQueueStatus();
  queuePollingTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void pollQueueStatus();
  }, 2000);
}

watch(
  () => [isLivePass.value, livePass?.code, livePass?.pageId] as const,
  ([live]) => {
    if (live) startLiveQueuePolling();
    else stopLiveQueuePolling();
  },
  { immediate: true }
);

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('focus', handleQueueVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleQueueVisibilityOrFocus);
  }
});

onUnmounted(() => {
  stopLiveQueuePolling();
  if (typeof window !== 'undefined') {
    window.removeEventListener('focus', handleQueueVisibilityOrFocus);
    document.removeEventListener('visibilitychange', handleQueueVisibilityOrFocus);
  }
  clearDownloadTimers();
});

const showEPassDetail = ref(false);

function getPassHeadline(widget: any): string {
  if (isLivePass.value && livePass?.waitlisted) {
    return 'YOU ARE ON\nTHE WAITLIST.';
  }
  if (widget.type === 'LiveQueuePass' || widget.props?.passMode === 'queue') {
    return widget.props?.heading || 'SUCCESS.\nYOU ARE IN QUEUE.';
  }
  return widget.props?.heading || 'SUCCESS.\nYOUR PASS HAS\nBEEN SENT.';
}

function isServicePassCampaign(): boolean {
  if (liveDoorFlowMode.value === 'service_dropoff' || liveDoorFlowMode.value === 'service_line') return true;
  if ((livePass?.engravingOrder?.length || 0) > 0) return true;
  const pagesToScan = Array.isArray(props.campaignPages) && props.campaignPages.length > 0
    ? props.campaignPages
    : editorStore.pages;
  return pagesToScan.some(p => (p?.widget_tree || []).some(w => w.type === 'EngravingOrder' && !w.isHidden));
}

function isSelfLineServiceFlow(widget?: any): boolean {
  if (liveDoorFlowMode.value === 'service_line') return true;
  if (liveDoorFlowMode.value === 'service_dropoff') return false;
  if (widget?.props?.engravingFlowMode === 'self_line') return true;
  const pagesToScan = Array.isArray(props.campaignPages) && props.campaignPages.length > 0
    ? props.campaignPages
    : editorStore.pages;
  return pagesToScan.some(p =>
    (p?.widget_tree || []).some((w: any) =>
      !w.isHidden &&
      (w.type === 'LiveQueuePass' || w.props?.passMode === 'queue') &&
      w.props?.engravingFlowMode === 'self_line'
    )
  );
}

function getQueueStatus(widget: any): {
  kind: 'dropoff' | 'green' | 'yellow' | 'calling' | 'ready_pickup' | 'completed' | 'red' | 'black';
  myNumber: number;
  serving: number;
  partySize: number;
  ahead: number;
  accentColor: string;
  vibingText: string;
  aheadDisplay: string;
  progressPercent: number;
  isEngravingNow?: boolean;
  isServiceQueue?: boolean;
  isSelfLine?: boolean;
} {
  let myNumber = isLivePass.value
    ? (liveGuestQueueNumber.value || Number(livePass?.queueNumber) || 0)
    : (Number(widget.props?.sampleQueueNumber) || 42);
  let serving = isLivePass.value 
    ? liveQueueNowServing.value 
    : (Number(widget.props?.sampleCalledNumber) || 23);
  let pSize = isLivePass.value && livePass?.partySize 
    ? Number(livePass.partySize) 
    : (Number(widget.props?.samplePartySize) || 2);

  const serviceMode = isServicePassCampaign();
  const selfLineMode = serviceMode && isSelfLineServiceFlow(widget);

  // Studio Preview overrides
  if (!isLivePass.value) {
    const st = widget.props?.previewState;
    if (selfLineMode) {
      if (!st || st === 'dropoff' || st === 'red' || st === 'black') {
        return {
          kind: 'dropoff',
          isSelfLine: true,
          myNumber,
          serving,
          partySize: pSize,
          ahead: 0,
          accentColor: '#0d72cb',
          vibingText: 'Show this QR to the line host.',
          aheadDisplay: 'Line QR',
          progressPercent: 100
        };
      }
      if (st === 'yellow' || st === 'engraving' || st === 'in_progress') {
        return {
          kind: 'yellow',
          isEngravingNow: true,
          isSelfLine: true,
          myNumber,
          serving: myNumber,
          partySize: pSize,
          ahead: 0,
          accentColor: '#8f7c50',
          vibingText: 'Now engraving.',
          aheadDisplay: 'In Process',
          progressPercent: 85
        };
      }
      if (st === 'completed' || st === 'ready_pickup' || st === 'calling') {
        return {
          kind: 'completed',
          isSelfLine: true,
          myNumber,
          serving: myNumber,
          partySize: pSize,
          ahead: 0,
          accentColor: '#16a34a',
          vibingText: 'Engraving complete.',
          aheadDisplay: 'Done',
          progressPercent: 100
        };
      }
      myNumber = 42;
      serving = 23;
      return {
        kind: 'green',
        isServiceQueue: true,
        isSelfLine: true,
        myNumber,
        serving,
        partySize: pSize,
        ahead: 19,
        accentColor: '#5b84a8',
        vibingText: 'You’re in the line.',
        aheadDisplay: '19',
        progressPercent: 55
      };
    }
    if (serviceMode) {
      // Phase 1: Drop-Off QR (default initial view — clean page color, centered QR layout, no download needed)
      if (!st || st === 'dropoff' || st === 'red' || st === 'black') {
        return {
          kind: 'dropoff',
          myNumber,
          serving,
          partySize: pSize,
          ahead: 0,
          accentColor: '#0d72cb',
          vibingText: 'Show this QR to start your queue.',
          aheadDisplay: 'Drop-Off QR',
          progressPercent: 100
        };
      }
      // Phase 3: Now Engraving (uses Almost Your Turn Bronze/Amber layout)
      if (st === 'yellow' || st === 'engraving' || st === 'in_progress') {
        return {
          kind: 'yellow',
          isEngravingNow: true,
          myNumber,
          serving: myNumber,
          partySize: pSize,
          ahead: 0,
          accentColor: '#8f7c50',
          vibingText: 'Now engraving.',
          aheadDisplay: 'In Process',
          progressPercent: 82
        };
      }
      // Phase 4 (Latest State): Ready for Pickup (It's Your Turn centered QR layout -> Scan #2 completes!)
      if (st === 'ready_pickup' || st === 'calling' || st === 'completed') {
        return {
          kind: 'ready_pickup',
          myNumber,
          serving: myNumber,
          partySize: pSize,
          ahead: 0,
          accentColor: '#0d72cb',
          vibingText: 'Ready for pickup.',
          aheadDisplay: 'Ready for Pickup',
          progressPercent: 100
        };
      }
      // Phase 2: In Queue after Scan #1 (green — "You're in queue" layout)
      myNumber = 42;
      serving = 23;
      return {
        kind: 'green',
        isServiceQueue: true,
        myNumber,
        serving,
        partySize: pSize,
        ahead: 19,
        accentColor: '#5b84a8',
        vibingText: 'You’re in queue.',
        aheadDisplay: '19',
        progressPercent: 55
      };
    }

    if (st) {
      if (st === 'green') {
        myNumber = 42;
        serving = 23;
      } else if (st === 'yellow') {
        myNumber = 42;
        serving = 36;
      } else if (st === 'calling') {
        myNumber = 42;
        serving = 42;
      } else if (st === 'red') {
        myNumber = 42;
        serving = 45;
      } else if (st === 'black') {
        myNumber = 42;
        serving = 52;
      }
    }
  }

  // Live Guest Engraving Line (1-Host + Self-Complete) Lifecycle:
  // Line QR -> Host Scans (#001 In Line) -> Customer opens Order Modal (Now Engraving) -> Customer slides Done (Completed)
  if (isLivePass.value && selfLineMode) {
    const gs = liveGuestQueueStatus.value || 'waiting';
    if (
      gs === 'completed' ||
      (liveGuestCheckedOutAt.value && (!liveGuestCheckedInAt.value || new Date(liveGuestCheckedOutAt.value) >= new Date(liveGuestCheckedInAt.value)))
    ) {
      return {
        kind: 'completed',
        isSelfLine: true,
        myNumber,
        serving: myNumber,
        partySize: pSize,
        ahead: 0,
        accentColor: '#16a34a',
        vibingText: 'Engraving complete.',
        aheadDisplay: 'Done',
        progressPercent: 100
      };
    }
    if (gs === 'engraving') {
      return {
        kind: 'yellow',
        isEngravingNow: true,
        isSelfLine: true,
        myNumber,
        serving: myNumber,
        partySize: pSize,
        ahead: 0,
        accentColor: '#8f7c50',
        vibingText: 'Now engraving.',
        aheadDisplay: 'In Process',
        progressPercent: 85
      };
    }
    if (gs === 'admitted' || (liveGuestCheckedInAt.value && !liveGuestCheckedOutAt.value)) {
      const svcServing = liveServiceNowServing.value || serving || 1;
      const svcAhead = liveServiceAheadCount.value || 0;
      const span = Math.max(svcAhead + 4, 10);
      const progressPercent = Math.min(92, Math.max(24, Math.round(((span - svcAhead) / span) * 100)));
      return {
        kind: 'green',
        isServiceQueue: true,
        isSelfLine: true,
        myNumber,
        serving: svcServing,
        partySize: pSize,
        ahead: svcAhead,
        accentColor: '#5b84a8',
        vibingText: 'You’re in the line.',
        aheadDisplay: String(svcAhead),
        progressPercent
      };
    }
    return {
      kind: 'dropoff',
      isSelfLine: true,
      myNumber,
      serving,
      partySize: pSize,
      ahead: 0,
      accentColor: '#0d72cb',
      vibingText: 'Show this QR to the line host.',
      aheadDisplay: 'Line QR',
      progressPercent: 100
    };
  }

  // Live Guest Service Lifecycle: Drop-Off QR -> Scan #1 ("You're in queue") -> Now Engraving ("Almost your turn") -> Pickup QR (Latest customer state; Scan #2 completes in backend!)
  if (isLivePass.value && serviceMode) {
    const gs = liveGuestQueueStatus.value || 'waiting';
    if (
      gs === 'ready_pickup' ||
      gs === 'completed' ||
      (liveGuestCheckedOutAt.value && (!liveGuestCheckedInAt.value || new Date(liveGuestCheckedOutAt.value) >= new Date(liveGuestCheckedInAt.value)))
    ) {
      return {
        kind: 'ready_pickup',
        myNumber,
        serving: myNumber,
        partySize: pSize,
        ahead: 0,
        accentColor: '#0d72cb',
        vibingText: 'Ready for pickup.',
        aheadDisplay: 'Ready for Pickup',
        progressPercent: 100
      };
    }
    if (gs === 'engraving') {
      return {
        kind: 'yellow',
        isEngravingNow: true,
        myNumber,
        serving: myNumber,
        partySize: pSize,
        ahead: 0,
        accentColor: '#8f7c50',
        vibingText: 'Now engraving.',
        aheadDisplay: 'In Process',
        progressPercent: 82
      };
    }
    if (gs === 'admitted' || (liveGuestCheckedInAt.value && !liveGuestCheckedOutAt.value)) {
      const svcServing = liveServiceNowServing.value || serving || 1;
      const svcAhead = liveServiceAheadCount.value || 0;
      const span = Math.max(svcAhead + 4, 10);
      const progressPercent = Math.min(92, Math.max(24, Math.round(((span - svcAhead) / span) * 100)));
      return {
        kind: 'green',
        isServiceQueue: true,
        myNumber,
        serving: svcServing,
        partySize: pSize,
        ahead: svcAhead,
        accentColor: '#5b84a8',
        vibingText: 'You’re in queue.',
        aheadDisplay: String(svcAhead),
        progressPercent
      };
    }
    // Pre-Scan #1: Show Drop-Off QR layout directly (never show Skipped / Expired phase!)
    return {
      kind: 'dropoff',
      myNumber,
      serving,
      partySize: pSize,
      ahead: 0,
      accentColor: '#0d72cb',
      vibingText: 'Show this QR to start your queue.',
      aheadDisplay: 'Drop-Off QR',
      progressPercent: 100
    };
  }

  const ahead = myNumber - serving;

  // 1. Calm Steel Blue (> 10 ahead) — Relax and explore
  if (ahead > 10) {
    const span = Math.max(myNumber, 42);
    const progressPercent = Math.min(95, Math.max(12, Math.round(((span - ahead) / span) * 100)));
    return {
      kind: 'green',
      myNumber,
      serving,
      partySize: pSize,
      ahead,
      accentColor: '#5b84a8', // Calm 707 Steel Blue
      vibingText: 'Relax and explore.',
      aheadDisplay: String(ahead),
      progressPercent
    };
  }

  // 2. Yellow (1 to 10 ahead) - Stay close
  if (ahead > 0 && ahead <= 10) {
    const span = Math.max(myNumber, 42);
    const progressPercent = Math.min(96, Math.max(75, Math.round(((span - ahead) / span) * 100)));
    return {
      kind: 'yellow',
      myNumber,
      serving,
      partySize: pSize,
      ahead,
      accentColor: '#8f7c50', // 707 Bronze / Amber
      vibingText: 'Please stay close to the gate.',
      aheadDisplay: String(ahead),
      progressPercent
    };
  }

  // 3. Earthy Moss Solid / Pulse (ahead === 0) - Active Turn
  if (ahead === 0) {
    return {
      kind: 'calling',
      myNumber,
      serving,
      partySize: pSize,
      ahead,
      accentColor: '#0d72cb', // 707 Studio Blue (Active Turn)
      vibingText: "It's your turn! Proceed to gate.",
      aheadDisplay: 'Now Calling',
      progressPercent: 100
    };
  }

  // 4. Red (Missed within 1 to 5 turns grace margin)
  if (ahead < 0 && Math.abs(ahead) <= 5) {
    const skipped = Math.abs(ahead);
    return {
      kind: 'red',
      myNumber,
      serving,
      partySize: pSize,
      ahead,
      accentColor: '#7e2c32', // 707 Oxblood
      vibingText: 'Number missed. Report to marshal.',
      aheadDisplay: `${skipped} past`,
      progressPercent: 100
    };
  }

  // 5. Black (Missed past tolerance > 5 - Expired)
  return {
    kind: 'black',
    myNumber,
    serving,
    partySize: pSize,
    ahead,
    accentColor: '#000000', // Pure Black
    vibingText: 'Number expired. Re-queue needed.',
    aheadDisplay: 'Expired',
    progressPercent: 100
  };
}

// Placed after getQueueStatus & live queue refs to avoid TDZ ReferenceError on mount
watch(
  () => activeLiveQueuePassStatus.value?.kind,
  (nextKind, prevKind) => {
    if (nextKind === 'completed' && prevKind !== 'completed') {
      startEngravingCompleteOrbitSequence();
    } else if (nextKind !== 'completed') {
      clearEngravingCompleteTimers();
      engravingCompleteOrbState.value = 'idle';
      engravingCompleteCheckVisible.value = true;
    }
  },
  { immediate: true }
);

function getGuestName(widget: any) {
  if (isLivePass.value) return (livePass!.guestName || 'GUEST').toUpperCase();
  // In Studio preview, if the campaign uses Invite Check and we synced a sample guest from the imported database, reflect it live
  const hasInviteCheck = editorStore.pages.some(p => (p.widget_tree || []).some(w => w.type === 'AccessVerification' && !w.isHidden));
  if (hasInviteCheck && editorStore.verificationDatabaseSample?.full_name) {
    return editorStore.verificationDatabaseSample.full_name.trim().toUpperCase();
  }
  // 1. Check if any RegistrationForm / RaffleForm has a filled name field
  const regWidgets = editorStore.pages.flatMap(p => p.widget_tree).filter(w => w.type === 'RegistrationForm' || w.type === 'RaffleForm');
  for (const rw of regWidgets) {
    const fields = (rw.props?.fields || []) as any[];
    const fn = fields.find((f: any) => f.name?.toLowerCase().includes('first') || f.name?.toLowerCase().includes('given'))?.value?.trim();
    const ln = fields.find((f: any) => f.name?.toLowerCase().includes('last') || f.name?.toLowerCase().includes('family') || f.name?.toLowerCase().includes('sur'))?.value?.trim();
    if (fn || ln) {
      return [fn, ln].filter(Boolean).join(' ').toUpperCase();
    }
    const fullNameField = fields.find((f: any) => f.name?.toLowerCase().includes('name') && f.value?.trim());
    if (fullNameField) {
      return fullNameField.value.trim().toUpperCase();
    }
  }

  // 2. Check if any FieldInput with 'name' has a filled value
  const nameWidget = editorStore.pages.flatMap(p => p.widget_tree).find(w => 
    w.type === 'FieldInput' && 
    (w.props?.label?.toLowerCase().includes('name') || w.props?.placeholder?.toLowerCase().includes('name')) &&
    w.props?.value && w.props.value.trim()
  );
  if (nameWidget && nameWidget.props?.value?.trim()) {
    return nameWidget.props.value.trim().toUpperCase();
  }

  // 3. Check if any Pop Up Modal collected a name value
  if (modalInputValue.value && (modalDisplayProps.value.fieldType === 'text' || modalDisplayProps.value.fieldPlaceholder?.toLowerCase().includes('name'))) {
    return modalInputValue.value.trim().toUpperCase();
  }
  const allWidgets = editorStore.pages.flatMap(p => p.widget_tree);
  for (const w of allWidgets) {
    const mProps = w.props?.modalProps || (w.type === 'ModalOverlay' ? w.props : null);
    if (mProps?.fieldValue && (mProps.fieldType === 'text' || mProps.fieldPlaceholder?.toLowerCase().includes('name'))) {
      return mProps.fieldValue.trim().toUpperCase();
    }
  }

  return widget.props?.guestNameFallback || 'SARAH JENKINS';
}

function getVenue(widget: any) {
  return widget.props?.venue || '707 EVENT SPACE';
}

const copiedAccessId = ref(false);
let copiedAccessIdTimer: ReturnType<typeof setTimeout> | null = null;

const copiedPassLink = ref(false);
let copiedPassLinkTimer: ReturnType<typeof setTimeout> | null = null;
const isOpeningGoogleWallet = ref(false);

const isAppleEcosystemDevice = computed(() => {
  if (typeof navigator === 'undefined') return false;
  if (isIosBrowser()) return true;
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  return /Macintosh|MacIntel|MacPPC|Mac68K/i.test(platform) || /Mac OS X/i.test(ua);
});

const showAppleWalletButton = computed(() => {
  if (!isAppleEcosystemDevice.value) return false;
  if (isLivePass.value) {
    return livePass?.status === 'ready' && Boolean(livePass?.code) && Boolean(livePass?.walletCapabilities?.apple);
  }
  return true;
});

const showGoogleWalletButton = computed(() => {
  if (isAppleEcosystemDevice.value) return false;
  if (isLivePass.value) {
    return livePass?.status === 'ready' && Boolean(livePass?.code) && Boolean(livePass?.walletCapabilities?.google);
  }
  return true;
});

async function handleWalletLinkClick(provider: 'apple' | 'google') {
  if (!isLivePass.value) {
    editorStore.showToast(
      provider === 'apple'
        ? 'Live guests on iPhone tap this to add their pass directly to Apple Wallet.'
        : 'Live guests on Android tap this to save their pass directly to Google Wallet.'
    );
    return;
  }
  if (provider === 'apple') {
    livePass?.openAppleWallet?.();
    return;
  }
  if (!livePass?.openGoogleWallet || isOpeningGoogleWallet.value) return;
  isOpeningGoogleWallet.value = true;
  try {
    await livePass.openGoogleWallet();
  } finally {
    isOpeningGoogleWallet.value = false;
  }
}

function copyLivePassLink(url: string) {
  if (!url) return;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  } catch { /* ignore clipboard errors */ }
  copiedPassLink.value = true;
  if (copiedPassLinkTimer) clearTimeout(copiedPassLinkTimer);
  copiedPassLinkTimer = setTimeout(() => {
    copiedPassLink.value = false;
  }, 2200);
}

function copyAccessId(code: string) {
  if (!code) return;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
  } catch { /* ignore clipboard errors */ }
  copiedAccessId.value = true;
  if (copiedAccessIdTimer) clearTimeout(copiedAccessIdTimer);
  copiedAccessIdTimer = setTimeout(() => {
    copiedAccessId.value = false;
  }, 1800);
}

/** The options a guest picked in these widgets (choice blocks first, then choice pop-ups). */
function selectedSessionsIn(widgets: any[]): PassSession[] {
  const toSession = (opt: any, idx: number): PassSession => ({
    label: opt.label || `Pass Option ${idx + 1}`,
    sublabel: opt.sublabel || '',
    description: opt.description || ''
  });
  for (const tw of widgets.filter(w => w.type === 'TimeSlotPicker')) {
    const selected = Array.isArray(tw.props?.selectedValues) ? (tw.props.selectedValues as string[]) : [];
    if (selected.length) {
      return [...selected].sort().map((id: string) => {
        const parsed = parseTimeSlotOptionId(id);
        return {
          id,
          label: parsed ? parsed.label : id,
          sublabel: parsed ? formatIsoDateShort(parsed.dateIso) : '',
          description: ''
        } as PassSession;
      });
    }
  }
  for (const cw of widgets.filter(w => w.type === 'MultipleChoice' && !isDisclaimerChoiceWidget(w))) {
    const selected = (cw.props?.selectedValues || []) as string[];
    const picked = (cw.props?.options || []).filter((opt: any) => selected.includes(opt.id));
    if (picked.length) return picked.map(toSession);
  }
  for (const w of widgets) {
    const mProps = w.props?.modalProps || (w.type === 'ModalOverlay' ? w.props : null);
    const picked = (mProps?.options || []).filter((opt: any) => opt.selected);
    if (picked.length) return picked.map(toSession);
  }
  return [];
}

function getValidForSessions(widget: any) {
  // Live: what this guest picked (as recorded by the server), reconciled against the
  // campaign's configured Event Date so legacy placeholder defaults never leak through.
  if (isLivePass.value) {
    const cfg = activePage.value?.page_settings?.eventConfig
      || ticketSource?.context?.eventConfig
      || editorStore.currentPage?.page_settings?.eventConfig
      || editorStore.currentProject?.event_config;
    const resolvedSession = resolveEventSession({
      eventConfig: cfg,
      passWidget: widget,
      isLiveSubmission: true
    });
    return reconcileLivePassSessions(livePass!.sessions, resolvedSession, false);
  }

  // 1. Check if user selected any options in MultipleChoice widgets across pages (excluding Legal Disclaimers)
  const choiceWidgets = editorStore.pages.flatMap(p => p.widget_tree).filter(w => w.type === 'MultipleChoice' && !isDisclaimerChoiceWidget(w));
  
  for (const cw of choiceWidgets) {
    if (cw.props?.selectedValues && cw.props.selectedValues.length > 0) {
      const selectedOptions = (cw.props.options || []).filter((opt: any) => 
        cw.props.selectedValues.includes(opt.id)
      );
      if (selectedOptions.length > 0) {
        return selectedOptions.map((opt: any, idx: number) => ({
          id: opt.id,
          label: opt.label || `Pass Option ${idx + 1}`,
          sublabel: opt.sublabel || '',
          description: opt.description || ''
        }));
      }
    }
  }

  // 1b. Check if user selected any options in Pop Up Modals across pages
  const allWidgets = editorStore.pages.flatMap(p => p.widget_tree);
  for (const w of allWidgets) {
    const mProps = w.props?.modalProps || (w.type === 'ModalOverlay' ? w.props : null);
    if (mProps && (mProps.variant === 'choice-detailed' || mProps.variant === 'choice-simple' || mProps.variant === 'image-matrix' || mProps.options?.length > 0)) {
      const selectedModalOpts = (mProps.options || []).filter((opt: any) => opt.selected);
      if (selectedModalOpts.length > 0) {
        return selectedModalOpts.map((opt: any, idx: number) => ({
          id: opt.id || `m_opt_${idx}`,
          label: opt.label || `Pass Option ${idx + 1}`,
          sublabel: opt.sublabel || '',
          description: opt.description || ''
        }));
      }
    }
  }

  // 2. If a MultipleChoice exists in the project and has options, use them as preview options
  for (const cw of choiceWidgets) {
    if (cw.props?.options && cw.props.options.length > 0) {
      return cw.props.options.slice(0, 2).map((opt: any, idx: number) => ({
        id: opt.id,
        label: opt.label || `Pass Option ${idx + 1}`,
        sublabel: opt.sublabel || '',
        description: opt.description || ''
      }));
    }
  }

  // 2b. Check if any Pop Up Modal with choice options exists in the project and use its options
  for (const w of allWidgets) {
    const mProps = w.props?.modalProps || (w.type === 'ModalOverlay' ? w.props : null);
    if (mProps && mProps.options && mProps.options.length > 0 && 
        (mProps.variant === 'choice-detailed' || mProps.variant === 'choice-simple' || mProps.variant === 'image-matrix' || mProps.options?.length > 0)) {
      return mProps.options.slice(0, 2).map((opt: any, idx: number) => ({
        id: opt.id || `m_opt_${idx}`,
        label: opt.label || `Pass Option ${idx + 1}`,
        sublabel: opt.sublabel || '',
        description: opt.description || ''
      }));
    }
  }

  // 3. No MultipleChoice widget or selection: Resolve date from Campaign Settings & E-Pass Setup
  const cfg = resolveCampaignEventConfig(
    editorStore.pages,
    activePage.value,
    editorStore.currentProject?.event_config
  );
  return [
    resolveEventSession({
      eventConfig: cfg,
      passWidget: widget,
      isLiveSubmission: false
    })
  ];
}

function shouldShowBrandLogo(widget: any): boolean {
  return widget?.props?.showBrandLogo !== false;
}

function getLogoColorMode(widget: any): 'normal' | 'black' {
  return widget?.props?.logoColorMode === 'normal' ? 'normal' : 'black';
}

function getPassBannerUrl(widget: any): string {
  const explicit = String(widget?.props?.bannerUrl || '').trim();
  if (explicit) return explicit;
  const pagesList = props.campaignPages?.length ? props.campaignPages : editorStore.pages;
  for (const page of pagesList) {
    if (!page || page.kind === 'ticket' || page.kind === 'email') continue;
    const hero = (page.widget_tree || []).find((w: any) => w?.type === 'HeroDrop' && !w.isHidden);
    const url = String(hero?.props?.imageUrl || hero?.props?.mediaUrl || '').trim();
    if (url && !/\.(mp4|webm|mov)(\?|$)/i.test(url)) return url;
  }
  return '';
}

function getCompactPassDownloadLabel(widget: any, _isDual = false): string {
  const raw = String(
    widget?.props?.buttonLabel ||
    widget?.props?.label ||
    widget?.props?.buttonText ||
    widget?.props?.ctaLabel ||
    ''
  ).trim();
  if (!raw) {
    return 'SAVE E-PASS';
  }
  return raw;
}

function getEPassPrimaryButtonClass(widget: any): string {
  const variant = widget?.props?.variant || widget?.props?.buttonVariant || 'black';
  if (variant === 'custom') {
    return 'apple-cta-btn border-0';
  }
  if (variant === 'ghost') {
    return 'bg-white hover:bg-black/5 text-black border-[0.5px] border-solid border-black';
  }
  if (variant === 'white') {
    return 'bg-white hover:bg-[#f7f7f7] text-black border-t-[0.5px] border-solid border-black/15';
  }
  return 'bg-black hover:bg-[#1f1f1f] text-white apple-cta-btn-dark apple-cta-btn border-0';
}

function getBrandLogo(widget: any) {
  if (widget?.props?.brandLogoUrl) return widget.props.brandLogoUrl;
  const heroHere = activePage.value.widget_tree.find((w: any) => w.type === 'HeroDrop' && w.props?.brandLogoUrl);
  if (heroHere) return heroHere.props.brandLogoUrl;
  // editorStore.pages is the project open in the editor — on a live page it is
  // someone else's (or nothing), so never borrow a logo from it there; the
  // campaign's own logo comes from the page (PublicDropView) instead.
  if (props.isLivePage) return ticketSource?.context.logoUrl || '';
  // Inherit brand logo from any HeroDrop banner in the project
  for (const page of editorStore.pages) {
    for (const w of page.widget_tree) {
      if (w.type === 'HeroDrop' && w.props?.brandLogoUrl) {
        return w.props.brandLogoUrl;
      }
    }
  }
  return '';
}

/** Height of the logo on a banner: its own setting, 48px by default. */
function logoHeightOf(widget: any): number {
  return clampLogoHeight(widget?.props?.brandLogoHeight);
}

/** Vertical spacing of the logo on a banner from the top: 16px by default. */
function logoVerticalPositionOf(widget: any): number {
  return clampLogoVerticalPosition(widget?.props?.brandLogoVerticalPosition ?? widget?.props?.brandLogoTop);
}

/** The e-pass inherits the logo — and its height — globally from the Cover Hero Banner. */
function getBrandLogoHeight(widget: any): number {
  if (globalHeroLogoWidget.value?.props?.brandLogoHeight) {
    return logoHeightOf(globalHeroLogoWidget.value);
  }
  if (props.isLivePage && typeof ticketSource?.context.logoHeight === 'number') {
    return clampLogoHeight(ticketSource.context.logoHeight);
  }
  if (widget?.props?.brandLogoHeight) return clampLogoHeight(widget.props.brandLogoHeight);
  return clampLogoHeight(undefined);
}

function ticketLogoHeight(widget: any): number {
  return clampLogoHeight(widget?.props?.logoHeight, TICKET_LOGO_HEIGHT);
}

function getBrandLogoAlign(widget: any) {
  if (globalHeroLogoWidget.value?.props?.brandLogoAlign) {
    return globalHeroLogoWidget.value.props.brandLogoAlign;
  }
  if (props.isLivePage && ticketSource?.context.logoAlign) {
    return ticketSource.context.logoAlign;
  }
  if (widget?.props?.brandLogoAlign) return widget.props.brandLogoAlign;
  return 'left';
}

function getEmail(widget: any) {
  if (isLivePass.value) return (livePass!.email || '').toLowerCase();
  const hasInviteCheck = editorStore.pages.some(p => (p.widget_tree || []).some(w => w.type === 'AccessVerification' && !w.isHidden));
  if (hasInviteCheck && Object.keys(editorStore.verificationDatabaseSample || {}).length > 0) {
    if (editorStore.verificationDatabaseSample.email) {
      return editorStore.verificationDatabaseSample.email.trim().toLowerCase();
    }
    return '';
  }
  const regWidgets = editorStore.pages.flatMap(p => p.widget_tree).filter(w => w.type === 'RegistrationForm' || w.type === 'RaffleForm');
  for (const rw of regWidgets) {
    const fields = (rw.props?.fields || []) as any[];
    const emailField = fields.find((f: any) => (f.name?.toLowerCase().includes('email') || f.type === 'email') && f.value?.trim());
    if (emailField) {
      return emailField.value.trim().toLowerCase();
    }
  }
  const emailWidget = editorStore.pages.flatMap(p => p.widget_tree).find(w => 
    w.type === 'FieldInput' && 
    (w.props?.inputType === 'email' || w.props?.label?.toLowerCase().includes('email') || w.props?.placeholder?.toLowerCase().includes('email')) &&
    w.props?.value && w.props.value.trim()
  );
  if (emailWidget && emailWidget.props?.value?.trim()) {
    return emailWidget.props.value.trim().toLowerCase();
  }

  // Check if Pop Up Modal collected an email
  if (modalInputValue.value && (modalDisplayProps.value.fieldType === 'email' || modalInputValue.value.includes('@'))) {
    return modalInputValue.value.trim().toLowerCase();
  }
  const allWidgets = editorStore.pages.flatMap(p => p.widget_tree);
  for (const w of allWidgets) {
    const mProps = w.props?.modalProps || (w.type === 'ModalOverlay' ? w.props : null);
    if (mProps?.fieldValue && (mProps.fieldType === 'email' || mProps.fieldValue.includes('@'))) {
      return mProps.fieldValue.trim().toLowerCase();
    }
  }

  return 'sarah.jenkins@icloud.com';
}

function getPassContactField(widget: any): { label: string; value: string; lowercase?: boolean } | null {
  const emailVal = getEmail(widget);
  if (emailVal && emailVal !== 'guest@activation.internal') {
    return { label: 'EMAIL', value: emailVal, lowercase: true };
  }
  if (isLivePass.value && livePass?.phone) {
    return { label: 'WHATSAPP', value: livePass.phone, lowercase: false };
  }
  if (!isLivePass.value && editorStore.verificationDatabaseSample?.phone) {
    return { label: 'WHATSAPP', value: editorStore.verificationDatabaseSample.phone, lowercase: false };
  }
  return null;
}

function getPassVerifiedDetails(_widget: any): Array<{ label: string; value: string }> {
  if (isLivePass.value) {
    return Array.isArray(livePass?.extraDetails) ? livePass!.extraDetails : [];
  }
  // Studio live preview: mirror the enabled Confirmation Modal database columns right on Page 3's Pass Summary
  const verifyWidget = editorStore.pages
    .flatMap(p => p.widget_tree || [])
    .find(w => w.type === 'AccessVerification' && !w.isHidden);
  if (!verifyWidget?.props?.confirmationEnabled) return [];
  const configured = Array.isArray(verifyWidget.props.confirmationFields)
    ? verifyWidget.props.confirmationFields.filter((f: any) => f && f.key && f.enabled !== false)
    : [];
  const sample = editorStore.verificationDatabaseSample || {};
  const details: Array<{ label: string; value: string }> = [];
  const contactShownAsPhone = !sample.email && Boolean(sample.phone);
  for (const f of configured) {
    const k = String(f.key);
    const lower = k.toLowerCase();
    if (lower === 'full_name' || lower === 'email') continue;
    if (lower === 'phone' && contactShownAsPhone) continue;
    const val = sample[k];
    if (val) {
      details.push({ label: String(f.label || k).toUpperCase(), value: val });
    }
  }
  return details;
}

type PassManifestField = {
  key: string;
  label: string;
  value: string;
  lowercase?: boolean;
  spanFull?: boolean;
};

const showPassExtraDetails = ref(false);

function balanceTwoColGrid(list: PassManifestField[]): PassManifestField[] {
  const items = list.map(item => ({ ...item }));
  let colCursor = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.spanFull) {
      colCursor = 0;
    } else {
      const isLast = i === items.length - 1;
      const nextIsFull = !isLast && items[i + 1].spanFull;
      if (colCursor === 0 && (isLast || nextIsFull)) {
        item.spanFull = true;
        colCursor = 0;
      } else {
        colCursor = (colCursor + 1) % 2;
      }
    }
  }
  return items;
}

function shouldShowEmailNotice(widget: any): boolean {
  if (widget.props?.showFooterNotice === false) return false;
  const contact = getPassContactField(widget);
  return contact?.label === 'EMAIL';
}

function getPassManifestSplit(widget: any): {
  primary: PassManifestField[];
  extra: PassManifestField[];
} {
  const primary: PassManifestField[] = [];
  const extra: PassManifestField[] = [];

  const qrStripHidden =
    widget.props?.showQrCode === false ||
    widget.type === 'LiveQueuePass' ||
    widget.props?.passMode === 'queue' ||
    (isLivePass.value && livePass?.waitlisted);

  if (qrStripHidden) {
    primary.push({
      key: 'access_id',
      label: 'ACCESS ID',
      value: getAccessId(widget)
    });
  }

  const venueVal = String(getVenue(widget) || '').trim();
  if (venueVal) {
    primary.push({
      key: 'venue',
      label: 'VENUE',
      value: venueVal
    });
  }

  const verifiedDetails = getPassVerifiedDetails(widget).map(d => {
    const lower = d.label.toLowerCase();
    const isPhone = /\b(phone|whatsapp|wa|telp|mobile|hp)\b/.test(lower);
    const val = isPhone ? formatConfirmPhoneValue(d.value) : d.value;
    return {
      key: `detail_${d.label}`,
      label: d.label,
      value: val,
      spanFull: val.length > 26
    } as PassManifestField;
  });

  const contact = getPassContactField(widget);
  const contactField: PassManifestField | null = contact?.value
    ? (() => {
        const isPhone = contact.label === 'WHATSAPP';
        const formatted = isPhone ? formatConfirmPhoneValue(contact.value) : contact.value;
        return {
          key: `contact_${contact.label.toLowerCase()}`,
          label: contact.label,
          value: formatted,
          lowercase: Boolean(contact.lowercase),
          spanFull: !isPhone && formatted.length > 22
        };
      })()
    : null;

  if (verifiedDetails.length > 0) {
    // Keep only top 2 gate essentials beside Venue on the pass screen (ID + Organization/Role),
    // and tuck the remaining database columns under the clean collapsible toggle.
    const used = new Set<string>();
    const pickFirst = (re: RegExp) => {
      const found = verifiedDetails.find(f => !used.has(f.key) && re.test(f.label.toLowerCase()));
      if (found) {
        used.add(found.key);
        primary.push(found);
      }
    };
    pickFirst(/\b(id|nik|nip|code|kode|employee|badge|member)\b/);
    pickFirst(/\b(organization|organisation|company|brand|branch|store|outlet|job\s*position|position|role|department)\b/);
    // If neither pattern matched, still show up to 2 verified details so the pass stays informative
    for (const f of verifiedDetails) {
      if (used.size >= 2) break;
      if (!used.has(f.key)) {
        used.add(f.key);
        primary.push(f);
      }
    }
    if (contactField) extra.push(contactField);
    for (const f of verifiedDetails) {
      if (!used.has(f.key)) extra.push(f);
    }
  } else if (contactField) {
    primary.push(contactField);
  }

  return {
    primary: balanceTwoColGrid(primary),
    extra: balanceTwoColGrid(extra)
  };
}

function getAccessId(widget: any) {
  // On a live page only the server-issued code is real; the widget's own value
  // is the editor placeholder and must never be shown to a guest as theirs.
  if (isLivePass.value) {
    if (livePass!.status === 'ready') return formatAccessCode(livePass!.code) || livePass!.code;
    return livePass!.status === 'error' ? '—' : 'ISSUING…';
  }
  // Editor: the system issues a fresh ID per guest at submission. Show one in
  // the same format so the design reads like a real pass, never a fixed code.
  return formatAccessCode(sampleAccessId);
}

function getGuestType(widget: any) {
  if (isLivePass.value && livePass!.guestType) return livePass!.guestType.toUpperCase();
  if (widget.props?.vipAccessEnabled) {
    const preview = String(widget.props?.vipPreviewTier || 'Public').trim();
    if (preview.toLowerCase() === 'vip') {
      return (String(widget.props?.vipLabel || '').trim() || 'VIP').toUpperCase();
    }
    return preview.toUpperCase();
  }
  return String(widget.props?.guestType || 'Public').toUpperCase();
}

interface NoticeToken {
  type: 'text' | 'link';
  text: string;
  url?: string;
}

function parseNoticeTokens(widget: any): NoticeToken[] {
  const rawText = widget?.props?.footerNoticeText || 'Check your spam folder or contact support';
  const customLinkWords = widget?.props?.footerNoticeLinkWords?.trim();
  const customLinkUrl = widget?.props?.footerNoticeLinkUrl?.trim() || '';

  // 1. Check for markdown-style link [word](url)
  const mdRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  if (mdRegex.test(rawText)) {
    mdRegex.lastIndex = 0;
    const tokens: NoticeToken[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = mdRegex.exec(rawText)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ type: 'text', text: rawText.substring(lastIndex, match.index) });
      }
      tokens.push({ type: 'link', text: match[1], url: match[2] });
      lastIndex = mdRegex.lastIndex;
    }
    if (lastIndex < rawText.length) {
      tokens.push({ type: 'text', text: rawText.substring(lastIndex) });
    }
    return tokens;
  }

  // 2. Check if customLinkWords is specified and matches rawText
  if (customLinkWords && rawText.toLowerCase().includes(customLinkWords.toLowerCase())) {
    const idx = rawText.toLowerCase().indexOf(customLinkWords.toLowerCase());
    const before = rawText.substring(0, idx);
    const linkText = rawText.substring(idx, idx + customLinkWords.length);
    const after = rawText.substring(idx + customLinkWords.length);
    const tokens: NoticeToken[] = [];
    if (before) tokens.push({ type: 'text', text: before });
    tokens.push({ type: 'link', text: linkText, url: customLinkUrl });
    if (after) tokens.push({ type: 'text', text: after });
    return tokens;
  }

  // 3. Fallback: check if 'contact support' appears
  if (rawText.toLowerCase().includes('contact support')) {
    const idx = rawText.toLowerCase().indexOf('contact support');
    const before = rawText.substring(0, idx);
    const linkText = rawText.substring(idx, idx + 'contact support'.length);
    const after = rawText.substring(idx + 'contact support'.length);
    const tokens: NoticeToken[] = [];
    if (before) tokens.push({ type: 'text', text: before });
    tokens.push({ type: 'link', text: linkText, url: customLinkUrl });
    if (after) tokens.push({ type: 'text', text: after });
    return tokens;
  }

  return [{ type: 'text', text: rawText }];
}

function openFormWhySheet(widget: any) {
  if (!props.isLivePage && !props.isPreviewModal) return;
  const title = String(widget?.props?.whyWeNeedThisLabel || '').trim() || 'Why we need this';
  const body = String(widget?.props?.whyWeNeedThisBody || '').trim()
    || 'We only use your contact details to deliver your e-pass and send live event updates. Your information stays private and will never be shared.';
  activeTriggeredModal.value = {
    variant: 'message-alert',
    title,
    subtitle: body,
    buttonText: 'GOT IT',
    buttonVariant: 'black',
    buttonAction: 'submit-close',
    dismissOnBackdrop: true
  };
}

function handleNoticeLinkClick(token: any, widget?: any) {
  const actionType = widget?.props?.footerNoticeActionType || (token?.url === 'modal' ? 'modal' : 'link');
  if (actionType === 'modal' || token?.url === 'modal') {
    activeTriggeredModal.value = widget?.props?.noticeModalProps || widget?.props?.modalProps || {
      variant: 'message-alert',
      title: "Didn't Receive Your Pass?",
      subtitle: 'Please check your spam or junk folder. If you still have not received it, our team is ready to assist you.',
      buttonText: 'Done',
      buttonVariant: 'black'
    };
    return;
  }
  if (token?.url && token.url !== '#' && token.url !== 'modal') {
    window.open(token.url, '_blank', 'noopener,noreferrer');
  } else {
    editorStore.showToast('Connecting to support...');
  }
}
</script>

<style scoped>
.copy-focus-spotlight {
  border: 2px solid #0D72CB;
  box-shadow:
    0 0 0 2px rgba(96, 165, 250, 0.35),
    0 0 34px rgba(13, 114, 203, 0.52),
    0 0 14px rgba(59, 155, 240, 0.42),
    inset 0 0 22px rgba(13, 114, 203, 0.16);
}

.copy-ambience-glow {
  background: radial-gradient(
    ellipse at 50% 50%,
    rgba(59, 155, 240, 0.2) 0%,
    rgba(13, 114, 203, 0.06) 55%,
    transparent 100%
  );
  animation: copyAmbiencePulse 1.8s ease-in-out infinite;
}

.copy-ambience-bar {
  position: absolute;
  left: -40%;
  width: 68%;
  height: 3.5px;
  border-radius: 9999px;
  background: linear-gradient(
    90deg,
    rgba(13, 114, 203, 0) 0%,
    rgba(13, 114, 203, 0.95) 30%,
    rgba(219, 234, 254, 1) 50%,
    rgba(13, 114, 203, 0.95) 70%,
    rgba(13, 114, 203, 0) 100%
  );
  filter: drop-shadow(0 0 10px rgba(96, 165, 250, 1));
  animation: copyAmbienceSweep 1.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.copy-ambience-bar-top {
  top: 0;
}

.copy-ambience-bar-bottom {
  bottom: 0;
  animation-delay: 0.85s;
}

@keyframes copyAmbienceSweep {
  0% {
    transform: translateX(0%);
    opacity: 0.25;
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: translateX(220%);
    opacity: 0.25;
  }
}

@keyframes copyAmbiencePulse {
  0%, 100% {
    opacity: 0.72;
  }
  50% {
    opacity: 1;
  }
}

/* ── Live Queue Pass: Whisper-Soft Silk Blue Ambient Orbital Backdrop on #F2F2F2 ── */
.queue-ambient-wash {
  position: absolute;
  inset: -12%;
  background: radial-gradient(
    ellipse 110% 80% at 50% 22%,
    rgba(13, 114, 203, 0.042) 0%,
    rgba(59, 155, 240, 0.022) 48%,
    rgba(13, 114, 203, 0.005) 80%,
    rgba(13, 114, 203, 0) 100%
  );
  animation: queueAmbientWashBreathe 12s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
  will-change: opacity, transform;
}

.queue-ambient-orb {
  position: absolute;
  border-radius: 9999px;
  will-change: transform, opacity;
  filter: blur(76px);
}

.queue-ambient-orb-a {
  width: 390px;
  height: 390px;
  left: -110px;
  top: -80px;
  background: radial-gradient(
    circle at center,
    rgba(13, 114, 203, 0.07) 0%,
    rgba(59, 155, 240, 0.032) 46%,
    rgba(13, 114, 203, 0) 76%
  );
  animation: queueAmbientDriftA 14.5s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

.queue-ambient-orb-b {
  width: 370px;
  height: 380px;
  right: -120px;
  top: 22%;
  background: radial-gradient(
    circle at center,
    rgba(59, 155, 240, 0.065) 0%,
    rgba(13, 114, 203, 0.028) 50%,
    rgba(13, 114, 203, 0) 78%
  );
  animation: queueAmbientDriftB 18.5s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

.queue-ambient-orb-c {
  width: 420px;
  height: 340px;
  left: 50%;
  margin-left: -210px;
  bottom: -110px;
  background: radial-gradient(
    ellipse at center,
    rgba(13, 114, 203, 0.055) 0%,
    rgba(59, 155, 240, 0.025) 50%,
    rgba(13, 114, 203, 0) 78%
  );
  animation: queueAmbientDriftC 16s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

.queue-ambient-page.is-calling .queue-ambient-wash {
  background: radial-gradient(
    ellipse 115% 85% at 50% 24%,
    rgba(13, 114, 203, 0.07) 0%,
    rgba(59, 155, 240, 0.038) 50%,
    rgba(13, 114, 203, 0.008) 84%,
    rgba(13, 114, 203, 0) 100%
  );
  animation-duration: 7s;
}

.queue-ambient-page.is-calling .queue-ambient-orb-a {
  animation-duration: 8.5s;
}
.queue-ambient-page.is-calling .queue-ambient-orb-b {
  animation-duration: 10.5s;
}
.queue-ambient-page.is-calling .queue-ambient-orb-c {
  animation-duration: 9.2s;
}

.queue-ambient-page.is-almost .queue-ambient-wash {
  background: radial-gradient(
    ellipse 110% 80% at 50% 24%,
    rgba(217, 119, 6, 0.09) 0%,
    rgba(245, 158, 11, 0.045) 48%,
    rgba(217, 119, 6, 0) 82%
  );
  animation-duration: 9.5s;
}

.queue-ambient-page.is-almost .queue-ambient-orb-a {
  background: radial-gradient(
    circle at center,
    rgba(217, 119, 6, 0.13) 0%,
    rgba(245, 158, 11, 0.05) 50%,
    rgba(217, 119, 6, 0) 78%
  );
  animation-duration: 10.5s;
}

.queue-ambient-page.is-almost .queue-ambient-orb-b,
.queue-ambient-page.is-almost .queue-ambient-orb-c {
  background: radial-gradient(
    circle at center,
    rgba(13, 114, 203, 0.09) 0%,
    rgba(217, 119, 6, 0.04) 52%,
    rgba(13, 114, 203, 0) 78%
  );
  animation-duration: 12.5s;
}

.queue-ambient-page.is-expired .queue-ambient-wash {
  background: radial-gradient(
    ellipse 110% 75% at 50% 22%,
    rgba(155, 7, 7, 0.075) 0%,
    rgba(155, 7, 7, 0) 76%
  );
  animation: none;
}

.queue-ambient-page.is-expired .queue-ambient-orb-a,
.queue-ambient-page.is-expired .queue-ambient-orb-b,
.queue-ambient-page.is-expired .queue-ambient-orb-c {
  background: radial-gradient(
    circle at center,
    rgba(155, 7, 7, 0.075) 0%,
    rgba(155, 7, 7, 0) 72%
  );
  animation: none;
  opacity: 0.6;
}

@keyframes queueAmbientWashBreathe {
  0%, 100% {
    opacity: 0.68;
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    opacity: 1;
    transform: translate3d(0, 12px, 0) scale(1.05);
  }
}

@keyframes queueAmbientDriftA {
  0%, 100% {
    transform: translate3d(0px, 0px, 0) scale(1);
    opacity: 0.65;
  }
  33% {
    transform: translate3d(88px, 36px, 0) scale(1.12);
    opacity: 0.95;
  }
  66% {
    transform: translate3d(42px, 96px, 0) scale(0.98);
    opacity: 0.78;
  }
}

@keyframes queueAmbientDriftB {
  0%, 100% {
    transform: translate3d(0px, 0px, 0) scale(1.04);
    opacity: 0.8;
  }
  35% {
    transform: translate3d(-76px, -42px, 0) scale(0.94);
    opacity: 0.56;
  }
  70% {
    transform: translate3d(-34px, 68px, 0) scale(1.1);
    opacity: 0.92;
  }
}

@keyframes queueAmbientDriftC {
  0%, 100% {
    transform: translate3d(0px, 0px, 0) scale(0.96);
    opacity: 0.58;
  }
  40% {
    transform: translate3d(54px, -62px, 0) scale(1.1);
    opacity: 0.9;
  }
  75% {
    transform: translate3d(-44px, -28px, 0) scale(1.02);
    opacity: 0.72;
  }
}

.queue-bar-shimmer {
  left: -45%;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.72) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  animation: queueBarShimmer 2.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

@keyframes queueBarShimmer {
  0% {
    transform: translateX(0%);
  }
  100% {
    transform: translateX(340%);
  }
}

.menu-overlay-slide-enter-active {
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}
.menu-overlay-slide-leave-active {
  transition: transform 0.3s cubic-bezier(0.32, 0, 0.67, 0);
  will-change: transform;
}
.menu-overlay-slide-enter-from,
.menu-overlay-slide-leave-to {
  transform: translate3d(0, 100%, 0);
}

/* Premium Bare SVG Stroke-Draw + Spring Alert Icon Animation (No Container Box) */
.engraver-alert-icon {
  animation: engraverIconSpring 0.56s cubic-bezier(0.22, 1.28, 0.36, 1) both;
}
.engraver-ring-draw {
  stroke-dasharray: 96;
  stroke-dashoffset: 96;
  transform-origin: 18px 18px;
  transform: rotate(-90deg);
  animation: engraverRingDraw 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.08s forwards;
}
.engraver-ring-echo {
  transform-origin: 18px 18px;
  opacity: 0;
  animation: engraverRingEcho 1.15s cubic-bezier(0.16, 1, 0.3, 1) 0.32s forwards;
}
.engraver-stem-drop {
  stroke-dasharray: 12;
  stroke-dashoffset: 12;
  animation: engraverStemDraw 0.34s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards;
}
.engraver-dot-pop {
  transform-origin: 18px 24.5px;
  opacity: 0;
  transform: scale(0);
  animation: engraverDotPop 0.36s cubic-bezier(0.34, 1.56, 0.64, 1) 0.42s forwards;
}
@keyframes engraverIconSpring {
  0% { opacity: 0; transform: scale(0.76) translateY(6px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes engraverRingDraw {
  0% { stroke-dashoffset: 96; }
  100% { stroke-dashoffset: 0; }
}
@keyframes engraverRingEcho {
  0% { opacity: 0.36; transform: scale(1); }
  100% { opacity: 0; transform: scale(1.42); }
}
@keyframes engraverStemDraw {
  0% { stroke-dashoffset: 12; }
  100% { stroke-dashoffset: 0; }
}
@keyframes engraverDotPop {
  0% { opacity: 0; transform: scale(0); }
  100% { opacity: 1; transform: scale(1); }
}

/* Luxury Black -> 707 Studio Blue (#0D72CB) Liquid Bloom & Stroke-Draw Checkmark for Slide Buttons */
.slide-pill-track {
  transition:
    border-color 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.6s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}
.slide-pill-track.is-confirmed {
  box-shadow: 0 10px 28px -6px rgba(13, 114, 203, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.24);
  animation: slidePillSettle 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.slide-blue-bloom {
  background: linear-gradient(100deg, #0a5ea8 0%, #0D72CB 48%, #2189e5 100%);
  opacity: 0;
  transform: scaleX(0.18);
  transform-origin: left center;
  filter: blur(8px);
  transition:
    opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.56s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.52s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform, opacity, filter;
}
.slide-blue-bloom.is-active {
  opacity: 1;
  transform: scaleX(1);
  filter: blur(0px);
}
.slide-blue-sheen {
  left: -60%;
  background: linear-gradient(
    105deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.34) 48%,
    rgba(255, 255, 255, 0) 100%
  );
  opacity: 0;
}
.slide-blue-bloom.is-active .slide-blue-sheen {
  animation: slideBlueSheen 0.72s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards;
}
.slide-check-wrap {
  opacity: 0;
  transform: scale(0.72);
  transition:
    opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1) 0.14s,
    transform 0.48s cubic-bezier(0.34, 1.56, 0.64, 1) 0.14s;
}
.slide-check-wrap.is-active {
  opacity: 1;
  transform: scale(1);
}
.slide-check-path {
  stroke-dasharray: 28;
  stroke-dashoffset: 28;
}
.slide-check-wrap.is-active .slide-check-path {
  animation: slideCheckDraw 0.44s cubic-bezier(0.22, 1, 0.36, 1) 0.18s forwards;
}
@keyframes slidePillSettle {
  0% { transform: scale(1); }
  45% { transform: scale(1.015); }
  100% { transform: scale(1); }
}
@keyframes slideBlueSheen {
  0% { transform: translateX(0%); opacity: 0; }
  25% { opacity: 1; }
  100% { transform: translateX(340%); opacity: 0; }
}
@keyframes slideCheckDraw {
  0% { stroke-dashoffset: 28; }
  100% { stroke-dashoffset: 0; }
}

/* Bare Animated 707 Check-Circle on ENGRAVING COMPLETE Hero (Seamless Reveal + Living Glow & Glint) */
.engraving-complete-aura {
  background: radial-gradient(circle at center, rgba(13, 114, 203, 0.16) 0%, rgba(13, 114, 203, 0.04) 48%, rgba(13, 114, 203, 0) 74%);
  animation: engravingCompleteAuraBreathe 4.2s ease-in-out 0.15s infinite both;
}
.engraving-complete-svg {
  animation:
    engravingCompletePop 0.78s cubic-bezier(0.22, 1.22, 0.36, 1) both,
    engravingCompleteFloat 4.2s ease-in-out 0.9s infinite;
}
.engraving-complete-ring {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: engravingCompleteStroke 0.72s cubic-bezier(0.65, 0, 0.35, 1) 0.06s forwards;
}
.engraving-complete-tick {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: engravingCompleteStroke 0.46s cubic-bezier(0.22, 1, 0.36, 1) 0.52s forwards;
}
.engraving-complete-glint {
  stroke-dasharray: 18 82;
  stroke-dashoffset: 100;
  opacity: 0;
  animation: engravingCompleteGlint 3.6s cubic-bezier(0.45, 0.05, 0.55, 0.95) 1.05s infinite;
}
.engraving-complete-halo {
  transform-origin: 38px 38px;
  opacity: 0;
  animation: engravingCompleteHalo 3.2s cubic-bezier(0.16, 1, 0.3, 1) 0.72s infinite;
}
.engraving-complete-halo.is-delayed {
  animation-delay: 2.32s;
}
@keyframes engravingCompletePop {
  0% { opacity: 0; transform: scale(0.84); }
  55% { opacity: 1; transform: scale(1.035); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes engravingCompleteFloat {
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-2.5px) scale(1.015); }
}
@keyframes engravingCompleteAuraBreathe {
  0%, 100% { opacity: 0.65; transform: scale(0.95); }
  50% { opacity: 1; transform: scale(1.1); }
}
@keyframes engravingCompleteStroke {
  0% { stroke-dashoffset: 100; }
  100% { stroke-dashoffset: 0; }
}
@keyframes engravingCompleteGlint {
  0% { stroke-dashoffset: 100; opacity: 0; }
  12% { opacity: 0.95; }
  55% { stroke-dashoffset: -100; opacity: 0.9; }
  68%, 100% { stroke-dashoffset: -100; opacity: 0; }
}
@keyframes engravingCompleteHalo {
  0% { opacity: 0.3; transform: scale(1); }
  72%, 100% { opacity: 0; transform: scale(1.36); }
}
</style>
