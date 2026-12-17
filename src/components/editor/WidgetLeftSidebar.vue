<template>
  <!-- Pixelmator Pro Floating Apple Liquid Glass Widgets Panel -->
  <aside
    v-if="isOpen"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-left max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[84vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    :class="isDark ? 'is-dark' : ''"
    data-node-id="74:182"
    data-name="Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div
      class="sm:hidden w-10 h-1 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center"
      :class="isDark ? 'bg-white/25' : 'bg-black/20'"
    />

    <!-- Compact Pixelmator Single-Row Top Bar -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[10px] shrink-0 w-full">
      <span
        class="inline-flex items-center h-[22px] px-[8px] rounded-full text-[10.5px] font-medium border-[0.5px] shrink-0"
        :class="isDark
          ? 'bg-white/[0.07] border-white/[0.12] text-[#d4d4d8]'
          : 'bg-black/[0.05] border-black/[0.08] text-[#525252]'"
      >
        {{ pick('Add', 'Tambah') }}
      </span>

      <p
        class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] whitespace-nowrap"
        :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
      >
        {{ pick('Add Block', 'Tambah Blok') }}
      </p>

      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press"
        :class="isDark ? 'is-dark' : ''"
        :title="pick('Close panel', 'Tutup panel')"
        :aria-label="pick('Close panel', 'Tutup panel')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Search + Category Chips Toolbar -->
    <div
      class="flex flex-col gap-[9px] px-[14px] pb-[11px] shrink-0 border-b-[0.5px]"
      :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'"
    >
      <!-- Inline Search Pill -->
      <div
        class="editor-drawer-search flex items-center gap-[7px] h-[32px] px-[10px] rounded-[10px] w-full"
        :class="isDark ? 'is-dark' : ''"
      >
        <Search class="w-[13px] h-[13px] shrink-0 opacity-50" />
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="pick('Search blocks, sizes, fields…', 'Cari blok, ukuran, kolom…')"
          class="flex-1 min-w-0 bg-transparent text-[12px] font-normal outline-none border-none"
          :class="isDark ? 'text-[#f5f5f5] placeholder:text-white/35' : 'text-[#111111] placeholder:text-black/35'"
        />
        <button
          v-if="searchQuery"
          type="button"
          @click="searchQuery = ''"
          class="size-[16px] rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
          :aria-label="pick('Clear search', 'Hapus pencarian')"
        >
          <X class="w-[11px] h-[11px]" />
        </button>
      </div>

      <!-- Category Filter Pills -->
      <div class="flex items-center gap-[5px] overflow-x-auto -mx-[14px] px-[14px] w-[calc(100%+28px)] no-scrollbar">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          @click="activeCategory = cat.id"
          class="editor-drawer-pill !h-[24px] !px-[10px] !text-[11px] apple-press"
          :class="[isDark ? 'is-dark' : '', activeCategory === cat.id ? 'is-active' : '']"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>

    <!-- Scrollable Modern 2-Column Widget Grid Body (Airy Section Rhythm, Zero Horizontal Scrollbars) -->
    <div class="widget-sections-stack flex-1 overflow-y-auto px-[16px] py-[18px] pb-[28px] flex flex-col gap-[28px] w-full no-scrollbar" :class="isDark ? 'is-dark' : 'is-light'">
      <!-- Dedicated Invite Check Page Notice -->
      <div
        v-if="editorStore.isCurrentPageVerificationOnly"
        class="px-[12px] py-[9px] rounded-[11px] border-[0.5px] text-[11px] leading-[15.5px] -mb-[10px]"
        :class="isDark
          ? 'bg-white/[0.06] border-white/[0.12] text-[#d4d4d8]'
          : 'bg-black/[0.04] border-black/[0.08] text-[#404040]'"
      >
        {{ pick('Invite Check uses its own dedicated page with a built-in bottom button. Add a new page for other blocks.', 'Halaman Cek Undangan bersifat khusus dan sudah punya tombol bawah bawaan. Tambah halaman baru untuk blok lainnya.') }}
      </div>

      <!-- STANDARD UNIFIED WIDGETS GRID -->
      <template v-if="true">
        <!-- Empty Search State -->
        <div
          v-if="hasSearch && !hasAnySearchMatch"
          class="flex flex-col items-center justify-center py-12 text-center px-4"
        >
          <Search class="w-5 h-5 opacity-35 mb-2" />
          <p class="text-[12.5px] font-medium" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">
            {{ pick('No blocks match "{query}"', 'Tidak ada blok yang cocok dengan "{query}"', { query: searchQuery }) }}
          </p>
          <button
            type="button"
            @click="searchQuery = ''; activeCategory = 'all'"
            class="mt-2 text-[11.5px] font-medium text-[#0D72CB] hover:underline cursor-pointer"
          >
            {{ pick('Reset search', 'Reset pencarian') }}
          </button>
        </div>

        <!-- 1. IMAGES & BANNERS (2-Col Aspect Ratio Cards) -->
        <section v-if="filteredBanners.length > 0" class="widget-section flex flex-col gap-[11px]">
          <div class="flex items-center justify-between px-[2px]">
            <span
              class="text-[10.5px] font-medium uppercase tracking-[0.06em]"
              :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
            >
              {{ pick('Images & Banners', 'Gambar & Banner') }}
            </span>
            <span class="text-[10px]" :class="isDark ? 'text-white/30' : 'text-black/35'">{{ filteredBanners.length }}</span>
          </div>

          <div class="grid grid-cols-2 gap-[9px]">
            <button
              v-for="item in filteredBanners"
              :key="item.ratio"
              type="button"
              :draggable="!isBlockLocked('HeroDrop')"
              @dragstart="handleDragStart($event, item.dragPayload)"
              @dragend="handleDragEnd"
              @click="addMediaWidget(item.ratio)"
              class="widget-card-tile p-[11px] rounded-[14px] flex flex-col items-start gap-[8px] text-left group"
              :class="[isDark ? 'is-dark' : 'is-light', isBlockLocked('HeroDrop') ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing']"
              :title="isBlockLocked('HeroDrop') ? blockLockedReason('HeroDrop') : pick('Drag or click to add {title}', 'Tarik atau klik untuk tambah {title}', { title: item.title })"
            >
              <!-- Crisp Architectural Aspect-Ratio Frame Preview -->
              <div
                class="w-full h-[48px] rounded-[9px] flex items-center justify-center border-[0.5px]"
                :class="isDark ? 'bg-white/[0.035] border-white/[0.07]' : 'bg-white/75 border-black/[0.06]'"
              >
                <div
                  class="rounded-[4px] border-[1px] flex items-center justify-center transition-transform duration-150 group-hover:scale-105"
                  :style="{ width: `${item.boxW}px`, height: `${item.boxH}px` }"
                  :class="isDark
                    ? 'bg-white/[0.09] border-white/30 text-white/75'
                    : 'bg-black/[0.06] border-black/25 text-black/65'"
                >
                  <span class="text-[8.5px] font-mono font-medium leading-none tracking-tight">{{ item.badge }}</span>
                </div>
              </div>

              <div class="flex flex-col min-w-0 w-full">
                <span class="text-[12px] font-medium leading-[15px]" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">{{ item.title }}</span>
                <span class="text-[10px] leading-[13.5px] mt-[2px]" :class="isDark ? 'text-[#8e8e93]' : 'text-[#737373]'">{{ item.subtitle }}</span>
              </div>
            </button>
          </div>
        </section>

        <!-- 2. TYPOGRAPHY & TEXT -->
        <section v-if="filteredText.length > 0" class="widget-section flex flex-col gap-[11px]">
          <div class="flex items-center justify-between px-[2px]">
            <span
              class="text-[10.5px] font-medium uppercase tracking-[0.06em]"
              :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
            >
              {{ pick('Text', 'Teks') }}
            </span>
            <span class="text-[10px]" :class="isDark ? 'text-white/30' : 'text-black/35'">{{ filteredText.length }}</span>
          </div>

          <div class="grid grid-cols-2 gap-[9px]">
            <button
              v-for="item in filteredText"
              :key="item.id"
              type="button"
              :draggable="!isBlockLocked('TextBanner')"
              @dragstart="handleDragStart($event, item.dragPayload)"
              @dragend="handleDragEnd"
              @click="item.onClick()"
              class="widget-card-tile p-[11px] rounded-[14px] flex flex-col items-start gap-[8px] text-left group"
              :class="[isDark ? 'is-dark' : 'is-light', isBlockLocked('TextBanner') ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing']"
              :title="isBlockLocked('TextBanner') ? blockLockedReason('TextBanner') : undefined"
            >
              <div
                class="w-full h-[42px] rounded-[9px] flex items-center justify-center border-[0.5px]"
                :class="isDark ? 'bg-white/[0.035] border-white/[0.07]' : 'bg-white/75 border-black/[0.06]'"
              >
                <span
                  class="font-sans tracking-[-0.02em]"
                  :class="[item.previewClass, isDark ? 'text-[#f5f5f5]' : 'text-[#111111]']"
                >
                  {{ item.previewGlyph }}
                </span>
              </div>
              <div class="flex flex-col min-w-0 w-full">
                <span class="text-[12px] font-medium leading-[15px]" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">{{ item.title }}</span>
                <span class="text-[10px] leading-[13.5px] mt-[2px]" :class="isDark ? 'text-[#8e8e93]' : 'text-[#737373]'">{{ item.subtitle }}</span>
              </div>
            </button>
          </div>
        </section>

        <!-- 3. FORMS & DOCUMENT UPLOAD -->
        <section v-if="filteredForms.length > 0 || filteredQuickFields.length > 0" class="widget-section flex flex-col gap-[11px]">
          <div class="flex items-center justify-between px-[2px]">
            <span
              class="text-[10.5px] font-medium uppercase tracking-[0.06em]"
              :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
            >
              {{ pick('Forms & Uploads', 'Formulir & Unggahan') }}
            </span>
          </div>

          <div v-if="filteredForms.length > 0" class="grid grid-cols-2 gap-[9px]">
            <button
              v-for="item in filteredForms"
              :key="item.id"
              type="button"
              :draggable="!isBlockLocked(item.dragPayload.type)"
              @dragstart="handleDragStart($event, item.dragPayload)"
              @dragend="handleDragEnd"
              @click="item.onClick()"
              class="widget-card-tile p-[11px] rounded-[14px] flex flex-col items-start gap-[9px] text-left group"
              :class="[isDark ? 'is-dark' : 'is-light', isBlockLocked(item.dragPayload.type) ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing']"
              :title="isBlockLocked(item.dragPayload.type) ? blockLockedReason(item.dragPayload.type) : undefined"
            >
              <div
                class="size-[32px] rounded-[10px] flex items-center justify-center border-[0.5px]"
                :class="isDark ? 'bg-white/[0.07] border-white/[0.10] text-[#e5e5e5]' : 'bg-white border-black/[0.08] text-[#111111]'"
              >
                <component :is="item.icon" class="w-[15px] h-[15px] stroke-[1.7]" />
              </div>
              <div class="flex flex-col min-w-0 w-full">
                <span class="text-[12px] font-medium leading-[15px]" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">{{ item.title }}</span>
                <span class="text-[10px] leading-[13.5px] mt-[2px]" :class="isDark ? 'text-[#8e8e93]' : 'text-[#737373]'">{{ item.subtitle }}</span>
              </div>
            </button>
          </div>

          <!-- Individual Quick Fields (Grouped Glass Sub-Card) -->
          <div
            v-if="filteredQuickFields.length > 0"
            class="editor-glass-group p-[12px] flex flex-col gap-[10px] mt-[4px]"
            :class="isDark ? 'is-dark' : ''"
          >
            <div class="flex items-center justify-between">
              <span class="text-[10.5px] font-medium" :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'">
                {{ pick('Quick Fields', 'Kolom Cepat') }}
              </span>
            </div>

            <div v-if="!hasSearch" class="flex items-center gap-[5px] overflow-x-auto no-scrollbar">
              <button
                v-for="tab in formTabs"
                :key="tab.id"
                type="button"
                @click="selectedFormTab = tab.id"
                class="editor-drawer-pill !h-[23px] !px-[9px] !text-[10.5px]"
                :class="[isDark ? 'is-dark' : '', selectedFormTab === tab.id ? 'is-active' : '']"
              >
                {{ tab.label }}
              </button>
            </div>

            <div class="grid grid-cols-2 gap-[6px]">
              <button
                v-for="field in filteredQuickFields"
                :key="field.name"
                type="button"
                :draggable="!isBlockLocked('FieldInput')"
                @dragstart="handleFieldDragStart($event, field.name)"
                @dragend="handleDragEnd"
                @click="addFormField(field.name)"
                class="h-[32px] px-[9px] rounded-[9px] border-[0.5px] flex items-center gap-[6px] text-left transition-all"
                :class="[
                  isDark
                    ? 'bg-white/[0.04] hover:bg-white/[0.11] border-white/[0.08] text-[#e5e5e5]'
                    : 'bg-white/80 hover:bg-white border-black/[0.07] text-[#111111]',
                  isBlockLocked('FieldInput') ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
                ]"
                :title="isBlockLocked('FieldInput') ? blockLockedReason('FieldInput') : pick('Drag or click to add {label}', 'Tarik atau klik untuk tambah {label}', { label: field.label })"
              >
                <component :is="field.icon" class="w-[12px] h-[12px] shrink-0 opacity-65" />
                <span class="text-[11px] font-normal truncate">{{ field.label }}</span>
              </button>
            </div>
          </div>
        </section>

        <!-- 4. CHOICES & POLLS -->
        <section v-if="filteredChoices.length > 0" class="widget-section flex flex-col gap-[11px]">
          <div class="flex items-center justify-between px-[2px]">
            <span
              class="text-[10.5px] font-medium uppercase tracking-[0.06em]"
              :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
            >
              {{ pick('Choices', 'Pilihan') }}
            </span>
            <span class="text-[10px]" :class="isDark ? 'text-white/30' : 'text-black/35'">{{ filteredChoices.length }}</span>
          </div>

          <div class="grid grid-cols-2 gap-[9px]">
            <button
              v-for="item in filteredChoices"
              :key="item.choiceName"
              type="button"
              :draggable="!isBlockLocked('MultipleChoice')"
              @dragstart="handleDragStart($event, { type: 'MultipleChoice', label: item.choiceName, customProps: getChoiceDefaultProps(item.choiceName) })"
              @dragend="handleDragEnd"
              @click="addChoiceWidget(item.choiceName)"
              class="widget-card-tile p-[11px] rounded-[14px] flex flex-col items-start gap-[9px] text-left group"
              :class="[isDark ? 'is-dark' : 'is-light', isBlockLocked('MultipleChoice') ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing']"
              :title="isBlockLocked('MultipleChoice') ? blockLockedReason('MultipleChoice') : undefined"
            >
              <div
                class="size-[32px] rounded-[10px] flex items-center justify-center border-[0.5px]"
                :class="isDark ? 'bg-white/[0.07] border-white/[0.10] text-[#e5e5e5]' : 'bg-white border-black/[0.08] text-[#111111]'"
              >
                <component :is="item.icon" class="w-[15px] h-[15px] stroke-[1.7]" />
              </div>
              <div class="flex flex-col min-w-0 w-full">
                <span class="text-[12px] font-medium leading-[15px]" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">{{ item.title }}</span>
                <span class="text-[10px] leading-[13.5px] mt-[2px]" :class="isDark ? 'text-[#8e8e93]' : 'text-[#737373]'">{{ item.subtitle }}</span>
              </div>
            </button>
          </div>
        </section>

        <!-- 4b. DISCLAIMERS & AGREEMENTS (2 Dedicated Widgets) -->
        <section v-if="filteredDisclaimers.length > 0" class="widget-section flex flex-col gap-[11px]">
          <div class="flex items-center justify-between px-[2px]">
            <span
              class="text-[10.5px] font-medium uppercase tracking-[0.06em]"
              :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
            >
              {{ pick('Disclaimers & Terms', 'Syarat & Persetujuan') }}
            </span>
            <span class="text-[10px]" :class="isDark ? 'text-white/30' : 'text-black/35'">{{ filteredDisclaimers.length }}</span>
          </div>

          <div class="grid grid-cols-2 gap-[9px]">
            <button
              v-for="item in filteredDisclaimers"
              :key="item.choiceName"
              type="button"
              :draggable="!isBlockLocked('MultipleChoice')"
              @dragstart="handleDragStart($event, { type: 'MultipleChoice', label: item.choiceName, customProps: getChoiceDefaultProps(item.choiceName) })"
              @dragend="handleDragEnd"
              @click="addChoiceWidget(item.choiceName)"
              class="widget-card-tile p-[11px] rounded-[14px] flex flex-col items-start gap-[9px] text-left group"
              :class="[isDark ? 'is-dark' : 'is-light', isBlockLocked('MultipleChoice') ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing']"
              :title="isBlockLocked('MultipleChoice') ? blockLockedReason('MultipleChoice') : undefined"
            >
              <div
                class="size-[32px] rounded-[10px] flex items-center justify-center border-[0.5px]"
                :class="isDark ? 'bg-white/[0.07] border-white/[0.10] text-[#e5e5e5]' : 'bg-white border-black/[0.08] text-[#111111]'"
              >
                <component :is="item.icon" class="w-[15px] h-[15px] stroke-[1.7]" />
              </div>
              <div class="flex flex-col min-w-0 w-full">
                <span class="text-[12px] font-medium leading-[15px]" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">{{ item.title }}</span>
                <span class="text-[10px] leading-[13.5px] mt-[2px]" :class="isDark ? 'text-[#8e8e93]' : 'text-[#737373]'">{{ item.subtitle }}</span>
              </div>
            </button>
          </div>
        </section>

        <!-- 5. ACTION BUTTONS -->
        <section v-if="filteredButtons.length > 0" class="widget-section flex flex-col gap-[11px]">
          <div class="flex items-center justify-between px-[2px]">
            <span
              class="text-[10.5px] font-medium uppercase tracking-[0.06em]"
              :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
            >
              {{ pick('Buttons', 'Tombol') }}
            </span>
            <span class="text-[10px]" :class="isDark ? 'text-white/30' : 'text-black/35'">{{ filteredButtons.length }}</span>
          </div>

          <div class="grid grid-cols-2 gap-[9px]">
            <button
              v-for="item in filteredButtons"
              :key="item.id"
              type="button"
              :draggable="!isBlockLocked('ActionButton')"
              @dragstart="handleDragStart($event, item.dragPayload)"
              @dragend="handleDragEnd"
              @click="item.onClick()"
              class="widget-card-tile p-[11px] rounded-[14px] flex flex-col items-start gap-[8px] text-left group"
              :class="[isDark ? 'is-dark' : 'is-light', isBlockLocked('ActionButton') ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing']"
              :title="isBlockLocked('ActionButton') ? blockLockedReason('ActionButton') : undefined"
            >
              <!-- Crisp Miniature Button Preview -->
              <div
                class="w-full h-[38px] rounded-[9px] px-2 flex items-center justify-center gap-1 border-[0.5px]"
                :class="isDark ? 'bg-white/[0.035] border-white/[0.07]' : 'bg-white/75 border-black/[0.06]'"
              >
                <template v-if="item.id === 'solid'">
                  <span class="w-full h-[21px] rounded-[4px] bg-[#111111] text-white text-[8.5px] font-medium tracking-wider flex items-center justify-center uppercase">
                    {{ pick('BUTTON', 'TOMBOL') }}
                  </span>
                </template>
                <template v-else-if="item.id === 'soft'">
                  <span class="w-full h-[21px] rounded-[4px] bg-[#ececee] text-[#111111] border border-black/10 text-[8.5px] font-medium tracking-wider flex items-center justify-center uppercase">
                    {{ pick('BUTTON', 'TOMBOL') }}
                  </span>
                </template>
                <template v-else>
                  <span class="flex-1 h-[21px] rounded-[4px] bg-[#111111] text-white text-[8px] font-medium flex items-center justify-center uppercase">{{ pick('YES', 'YA') }}</span>
                  <span class="flex-1 h-[21px] rounded-[4px] bg-[#ececee] text-[#111111] border border-black/10 text-[8px] font-medium flex items-center justify-center uppercase">{{ pick('NO', 'TIDAK') }}</span>
                </template>
              </div>
              <div class="flex flex-col min-w-0 w-full">
                <span class="text-[12px] font-medium leading-[15px]" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">{{ item.title }}</span>
                <span class="text-[10px] leading-[13.5px] mt-[2px]" :class="isDark ? 'text-[#8e8e93]' : 'text-[#737373]'">{{ item.subtitle }}</span>
              </div>
            </button>
          </div>
        </section>

        <!-- 6. PASS, QUEUE & EMAIL DELIVERY -->
        <section v-if="filteredInteractive.length > 0" class="widget-section flex flex-col gap-[11px]">
          <div class="flex items-center justify-between px-[2px]">
            <span
              class="text-[10.5px] font-medium uppercase tracking-[0.06em]"
              :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
            >
              {{ pick('Passes & Email', 'Tiket & Email') }}
            </span>
            <span class="text-[10px]" :class="isDark ? 'text-white/30' : 'text-black/35'">{{ filteredInteractive.length }}</span>
          </div>

          <div class="grid grid-cols-2 gap-[9px]">
            <button
              v-for="item in filteredInteractive"
              :key="item.id"
              type="button"
              :draggable="!isBlockLocked(item.dragPayload.type, item.id === 'ticket-pdf' || item.id === 'guest-email')"
              @dragstart="handleDragStart($event, item.dragPayload)"
              @dragend="handleDragEnd"
              @click="item.onClick()"
              class="widget-card-tile p-[11px] rounded-[14px] flex flex-col items-start gap-[9px] text-left group"
              :class="[
                isDark ? 'is-dark' : 'is-light',
                isBlockLocked(item.dragPayload.type, item.id === 'ticket-pdf' || item.id === 'guest-email') ? 'opacity-40 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
              ]"
              :title="isBlockLocked(item.dragPayload.type, item.id === 'ticket-pdf' || item.id === 'guest-email') ? blockLockedReason(item.dragPayload.type) : undefined"
            >
              <div
                class="size-[32px] rounded-[10px] flex items-center justify-center border-[0.5px]"
                :class="isDark ? 'bg-white/[0.07] border-white/[0.10] text-[#e5e5e5]' : 'bg-white border-black/[0.08] text-[#111111]'"
              >
                <component :is="item.icon" class="w-[15px] h-[15px] stroke-[1.7]" />
              </div>
              <div class="flex flex-col min-w-0 w-full">
                <span class="text-[12px] font-medium leading-[15px]" :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'">{{ item.title }}</span>
                <span class="text-[10px] leading-[13.5px] mt-[2px]" :class="isDark ? 'text-[#8e8e93]' : 'text-[#737373]'">{{ item.subtitle }}</span>
              </div>
            </button>
          </div>
        </section>
      </template>
    </div>

    <!-- Subtle Anchored Footer: Request Custom Block -->
    <div
      class="px-[14px] py-[10px] shrink-0 border-t-[0.5px] flex items-center justify-between"
      :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'"
    >
      <button
        type="button"
        @click="openRequestWidget"
        class="w-full h-[32px] px-[10px] rounded-[10px] flex items-center justify-center gap-[6px] text-[11.5px] font-medium transition-colors cursor-pointer apple-press"
        :class="isDark
          ? 'text-[#a3a3a3] hover:text-white hover:bg-white/[0.07]'
          : 'text-[#525252] hover:text-[#111111] hover:bg-black/[0.05]'"
      >
        <Sparkles class="w-[13px] h-[13px] stroke-[1.75]" />
        <span>{{ pick('Request a custom block', 'Minta blok kustom') }}</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import type { WidgetType } from '../../types/editor.ts';
import {
  X,
  Search,
  Sparkles,
  User,
  Mail,
  Phone,
  Cake,
  UserCheck,
  Instagram,
  Type,
  Hash,
  AlignLeft,
  MapPin,
  ChevronDown,
  CheckSquare,
  ListChecks,
  Calendar,
  Clock,
  Ticket,
  CalendarCheck,
  LayoutGrid,
  FileUp,
  ClipboardList,
  QrCode,
  Rows3,
  Columns2,
  ShieldCheck,
  UtensilsCrossed
} from 'lucide-vue-next';

defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick } = useI18n();
const isDark = computed(() => themeStore.isDark);

const searchQuery = ref('');
const activeCategory = ref<'all' | 'banners' | 'text' | 'forms' | 'choices' | 'actions' | 'interactive'>('all');
const categories = computed(() => [
  { id: 'all' as const, label: pick('All', 'Semua') },
  { id: 'banners' as const, label: pick('Images', 'Gambar') },
  { id: 'text' as const, label: pick('Text', 'Teks') },
  { id: 'forms' as const, label: pick('Forms', 'Formulir') },
  { id: 'choices' as const, label: pick('Choices', 'Pilihan') },
  { id: 'actions' as const, label: pick('Buttons', 'Tombol') },
  { id: 'interactive' as const, label: pick('Passes', 'Tiket') }
]);

type FormTabId = 'Contacts' | 'General' | 'Dates' | 'Scheduling';
const formTabs = computed<{ id: FormTabId; label: string }[]>(() => [
  { id: 'Contacts', label: pick('Contacts', 'Kontak') },
  { id: 'General', label: pick('General', 'Umum') },
  { id: 'Dates', label: pick('Dates', 'Tanggal') },
  { id: 'Scheduling', label: pick('Scheduling', 'Jadwal') }
]);
const selectedFormTab = ref<FormTabId>('Contacts');

const allQuickFieldsByTab = computed(() => ({
  Contacts: [
    { name: 'First Name', label: pick('First Name', 'Nama Depan'), icon: User },
    { name: 'Last Name', label: pick('Last Name', 'Nama Belakang'), icon: User },
    { name: 'Email', label: pick('Email', 'Email'), icon: Mail },
    { name: 'WhatsApp Number', label: pick('WhatsApp Number', 'Nomor WhatsApp'), icon: Phone },
    { name: 'Gender', label: pick('Gender', 'Jenis Kelamin'), icon: User },
    { name: 'National ID / KTP', label: pick('National ID / KTP', 'NIK / KTP'), icon: UserCheck },
    { name: 'Instagram Handle', label: pick('Instagram', 'Instagram'), icon: Instagram }
  ],
  General: [
    { name: 'Text Input', label: pick('Short Text', 'Teks Singkat'), icon: Type },
    { name: 'Number', label: pick('Number', 'Angka'), icon: Hash },
    { name: 'Long Text', label: pick('Long Text', 'Teks Panjang'), icon: AlignLeft },
    { name: 'Address', label: pick('Address', 'Alamat'), icon: MapPin },
    { name: 'Document Upload', label: pick('File Upload', 'Unggah Dokumen'), icon: FileUp },
    { name: 'Dropdown', label: pick('Dropdown', 'Pilihan Dropdown'), icon: ChevronDown }
  ],
  Dates: [
    { name: 'Birthday', label: pick('Birthday', 'Tanggal Lahir'), icon: Cake },
    { name: 'Event Date', label: pick('Event Date', 'Tanggal Acara'), icon: Calendar },
    { name: 'Countdown', label: pick('Countdown', 'Hitung Mundur'), icon: Clock }
  ],
  Scheduling: [
    { name: 'Session Slot', label: pick('Session Slot', 'Slot Sesi'), icon: CalendarCheck },
    { name: 'RSVP Pass', label: pick('Guest Pass', 'Tiket QR'), icon: Ticket },
    { name: 'Time Window', label: pick('Time Window', 'Rentang Waktu'), icon: Clock }
  ]
}));

const normalizedQuery = computed(() => searchQuery.value.trim().toLowerCase());
const hasSearch = computed(() => normalizedQuery.value.length > 0);

function matchesQuery(...terms: string[]): boolean {
  if (!hasSearch.value) return true;
  const q = normalizedQuery.value;
  return terms.some((t) => t.toLowerCase().includes(q));
}

const bannerWidgets = computed(() => [
  {
    ratio: 'Full screen landing page',
    title: pick('Full Screen', 'Layar Penuh'),
    subtitle: pick('Scrollable cover', 'Sampul penuh bisa digulir'),
    badge: 'FULL',
    boxW: 24,
    boxH: 36,
    dragPayload: {
      type: 'HeroDrop' as WidgetType,
      label: 'Full Screen (Scrollable)',
      customProps: { ratio: 'Full screen landing page', isSolidSpace: true, subtitle: 'FULL SCREEN (SCROLLABLE)' }
    }
  },
  {
    ratio: 'Dynamic Fit',
    title: pick('Dynamic Fit', 'Pas Layar'),
    subtitle: pick('Fits one screen', 'Pas satu layar'),
    badge: 'FIT',
    boxW: 24,
    boxH: 36,
    dragPayload: {
      type: 'HeroDrop' as WidgetType,
      label: 'Dynamic Fit (1-Screen)',
      customProps: { ratio: 'Dynamic Fit', isSolidSpace: true, subtitle: 'DYNAMIC FIT (1-SCREEN)' }
    }
  },
  {
    ratio: '3:4',
    title: pick('Portrait 3:4', 'Potret 3:4'),
    subtitle: pick('Editorial card', 'Kartu editorial'),
    badge: '3:4',
    boxW: 26,
    boxH: 34,
    dragPayload: {
      type: 'HeroDrop' as WidgetType,
      label: '3:4 Banner',
      customProps: { ratio: '3:4', isSolidSpace: true, subtitle: '3:4 ASPECT RATIO' }
    }
  },
  {
    ratio: '4:5',
    title: pick('Social 4:5', 'Sosial 4:5'),
    subtitle: pick('Instagram portrait', 'Potret Instagram'),
    badge: '4:5',
    boxW: 28,
    boxH: 34,
    dragPayload: {
      type: 'HeroDrop' as WidgetType,
      label: '4:5 Banner',
      customProps: { ratio: '4:5', isSolidSpace: true, subtitle: '4:5 ASPECT RATIO' }
    }
  },
  {
    ratio: '4:3',
    title: pick('Classic 4:3', 'Klasik 4:3'),
    subtitle: pick('Wide editorial', 'Editorial lebar'),
    badge: '4:3',
    boxW: 36,
    boxH: 27,
    dragPayload: {
      type: 'HeroDrop' as WidgetType,
      label: '4:3 Banner',
      customProps: { ratio: '4:3', isSolidSpace: true, subtitle: '4:3 ASPECT RATIO' }
    }
  },
  {
    ratio: '16:9',
    title: pick('Widescreen 16:9', 'Layar Lebar 16:9'),
    subtitle: pick('Cinema header', 'Banner lebar'),
    badge: '16:9',
    boxW: 44,
    boxH: 25,
    dragPayload: {
      type: 'HeroDrop' as WidgetType,
      label: '16:9 Banner',
      customProps: { ratio: '16:9', isSolidSpace: true, subtitle: '16:9 ASPECT RATIO' }
    }
  },
  {
    ratio: '9:16',
    title: pick('Story 9:16', 'Story 9:16'),
    subtitle: pick('Vertical reel', 'Format vertikal'),
    badge: '9:16',
    boxW: 21,
    boxH: 36,
    dragPayload: {
      type: 'HeroDrop' as WidgetType,
      label: '9:16 Banner',
      customProps: { ratio: '9:16', isSolidSpace: true, subtitle: '9:16 ASPECT RATIO' }
    }
  },
  {
    ratio: '1:1',
    title: pick('Square 1:1', 'Persegi 1:1'),
    subtitle: pick('Balanced tile', 'Kotak seimbang'),
    badge: '1:1',
    boxW: 32,
    boxH: 32,
    dragPayload: {
      type: 'HeroDrop' as WidgetType,
      label: '1:1 Banner',
      customProps: { ratio: '1:1', isSolidSpace: true, subtitle: '1:1 ASPECT RATIO' }
    }
  }
]);

const textWidgets = computed(() => [
  {
    id: 'headline',
    title: pick('Headline', 'Judul Utama'),
    subtitle: pick('Bold display header', 'Judul besar & tegas'),
    previewGlyph: 'H1',
    previewClass: 'text-[16px] font-medium',
    dragPayload: { type: 'TextBanner' as WidgetType, label: 'Headline Text', customProps: { typographyStyle: 'headline-1', textAlign: 'left', variant: 'editorial' } },
    onClick: () => addTextWidget('headline')
  },
  {
    id: 'title-body',
    title: pick('Title + Body', 'Judul + Paragraf'),
    subtitle: pick('Section with copy', 'Bagian dengan teks'),
    previewGlyph: 'Aa',
    previewClass: 'text-[15px] font-medium',
    dragPayload: { type: 'TextBanner' as WidgetType, label: 'Title + Body', customProps: { typographyStyle: 'heading-3', hasBody: true, variant: 'title-body' } },
    onClick: () => addTextWidget('title-body')
  },
  {
    id: 'title',
    title: pick('Centered Title', 'Judul Tengah'),
    subtitle: pick('Hero announcement', 'Pengumuman utama'),
    previewGlyph: pick('TITLE', 'JUDUL'),
    previewClass: 'text-[11px] font-medium tracking-[0.08em]',
    dragPayload: { type: 'TextBanner' as WidgetType, label: 'Centered Title', customProps: { typographyStyle: 'headline-1', textAlign: 'center', variant: 'editorial' } },
    onClick: () => addTextWidget('title')
  },
  {
    id: 'body',
    title: pick('Body Text', 'Paragraf'),
    subtitle: pick('Details & terms', 'Detail & ketentuan'),
    previewGlyph: '¶',
    previewClass: 'text-[15px] font-normal',
    dragPayload: { type: 'TextBanner' as WidgetType, label: 'Body Text', customProps: { typographyStyle: 'body-text', textAlign: 'left', variant: 'editorial' } },
    onClick: () => addTextWidget('body')
  }
]);

const formWidgets = computed(() => [
  {
    id: 'registration',
    title: pick('Registration', 'Registrasi'),
    subtitle: pick('Full RSVP fields', 'Kolom RSVP lengkap'),
    icon: ClipboardList,
    dragPayload: { type: 'RegistrationForm' as WidgetType, label: 'Registration Form' },
    onClick: () => addRegistrationFormWidget('registration')
  },
  {
    id: 'contact',
    title: pick('RSVP & Contact', 'RSVP & Kontak'),
    subtitle: pick('Name, email & WhatsApp', 'Nama, email & WhatsApp'),
    icon: User,
    dragPayload: { type: 'RegistrationForm' as WidgetType, label: 'RSVP & Contact' },
    onClick: () => addRegistrationFormWidget('contact')
  },
  {
    id: 'waitlist',
    title: pick('Waitlist', 'Daftar Tunggu'),
    subtitle: pick('Quick 3-field form', 'Ringkas 3 kolom'),
    icon: Clock,
    dragPayload: { type: 'RegistrationForm' as WidgetType, label: 'Waitlist Form' },
    onClick: () => addRegistrationFormWidget('waitlist')
  },
  {
    id: 'raffle',
    title: pick('Raffle Entry', 'Formulir Undian'),
    subtitle: pick('Size picker & guest fields', 'Pilihan ukuran & data peserta'),
    icon: Ticket,
    dragPayload: { type: 'RaffleForm' as WidgetType, label: 'Raffle Entry' },
    onClick: () => editorStore.addWidget('RaffleForm')
  },
  {
    id: 'document',
    title: pick('File Upload', 'Unggah Dokumen'),
    subtitle: pick('Receipt or ID proof', 'Bukti bayar atau KTP'),
    icon: FileUp,
    dragPayload: { type: 'DocumentUpload' as WidgetType, label: 'Document Upload' },
    onClick: () => addDocumentUploadWidget()
  },
  {
    id: 'verification',
    title: pick('Invite Check', 'Cek Undangan'),
    subtitle: pick('Verify guest list', 'Verifikasi daftar tamu'),
    icon: ShieldCheck,
    dragPayload: { type: 'AccessVerification' as WidgetType, label: 'Guest Verification' },
    onClick: () => editorStore.addWidget('AccessVerification')
  }
]);

const choiceWidgets = computed(() => [
  { choiceName: 'Detailed Cards', title: pick('Detailed Cards', 'Kartu Detail'), subtitle: pick('Dates & quota info', 'Info tanggal & kuota'), icon: CheckSquare },
  { choiceName: 'Simple Rows', title: pick('Simple List', 'Daftar Simpel'), subtitle: pick('Sizes & clean list', 'Ukuran & pilihan rapi'), icon: Rows3 },
  { choiceName: 'Horizontal Blocks', title: pick('Side-by-Side', 'Berdampingan'), subtitle: pick('Session pills', 'Pilihan sesi'), icon: Columns2 },
  { choiceName: 'Image Matrix', title: pick('Image Grid', 'Grid Gambar'), subtitle: pick('Visual selection', 'Pilihan visual'), icon: LayoutGrid }
]);

const disclaimerWidgets = computed(() => [
  { choiceName: 'Disclaimer Checklist', title: pick('Checklist', 'Daftar Cek Wajib'), subtitle: pick('Check all rules to continue', 'Centang semua poin wajib'), icon: ListChecks },
  { choiceName: 'Terms Agreement', title: pick('Terms Agreement', 'Ketentuan & Setuju'), subtitle: pick('Terms text + I agree box', 'Teks syarat + kotak setuju'), icon: ShieldCheck }
]);

const buttonWidgets = computed(() => [
  {
    id: 'solid',
    title: pick('Solid Button', 'Tombol Utama'),
    subtitle: pick('Primary dark button', 'Tombol gelap utama'),
    dragPayload: { type: 'ActionButton' as WidgetType, label: 'Solid Button', customProps: { label: 'BUTTON CTA', variant: 'black', actionType: 'submit', height: 48 } },
    onClick: () => addActionButton('black')
  },
  {
    id: 'soft',
    title: pick('Soft Button', 'Tombol Sekunder'),
    subtitle: pick('Secondary light button', 'Tombol terang sekunder'),
    dragPayload: { type: 'ActionButton' as WidgetType, label: 'Soft Button', customProps: { label: 'BUTTON CTA', variant: 'white', actionType: 'submit', height: 48 } },
    onClick: () => addActionButton('white')
  },
  {
    id: 'dual',
    title: pick('Dual Buttons', 'Tombol Ganda'),
    subtitle: pick('Side-by-side actions', 'Dua aksi berdampingan'),
    dragPayload: { type: 'ActionButton' as WidgetType, label: 'Dual Buttons', customProps: { layoutMode: 'dual', label: 'AGREE', variant: 'black', secondaryLabel: 'DISAGREE', secondaryVariant: 'white', height: 48 } },
    onClick: () => addDualActionButton()
  }
]);

const interactiveWidgets = computed(() => [
  {
    id: 'epass',
    title: pick('Guest Pass', 'Tiket QR'),
    subtitle: pick('QR check-in summary', 'Ringkasan check-in QR'),
    icon: QrCode,
    dragPayload: { type: 'GuestEPass' as WidgetType, label: 'Guest E-Pass', customProps: getEPassDefaultProps() },
    onClick: () => addEPassWidget()
  },
  {
    id: 'queue',
    title: pick('Live Queue', 'Antrean Live'),
    subtitle: pick('Live #042 ticket', 'Nomor antrean #042'),
    icon: ListChecks,
    dragPayload: { type: 'LiveQueuePass' as WidgetType, label: 'Live Queue Pass', customProps: getLiveQueuePassDefaultProps() },
    onClick: () => addLiveQueuePassWidget()
  },
  {
    id: 'menu-catalog',
    title: pick('Menu Catalog', 'Katalog Menu'),
    subtitle: pick('F&B turntable & grid', 'Turntable & grid F&B'),
    icon: UtensilsCrossed,
    dragPayload: { type: 'MenuCatalog' as WidgetType, label: 'Menu Catalog' },
    onClick: () => editorStore.addWidget('MenuCatalog')
  },
  {
    id: 'engraving-order',
    title: pick('Custom Engraving', 'Ukir Kustom'),
    subtitle: pick('Live fonts & multi-item', 'Font live & multi-item'),
    icon: Type,
    dragPayload: { type: 'EngravingOrder' as WidgetType, label: 'Custom Engraving' },
    onClick: () => editorStore.addWidget('EngravingOrder')
  },
  {
    id: 'time-slot-picker',
    title: pick('Time Slot Picker', 'Jadwal Kunjungan'),
    subtitle: pick('Date & hourly sessions', 'Tanggal & sesi per jam'),
    icon: Clock,
    dragPayload: { type: 'TimeSlotPicker' as WidgetType, label: 'Time Slot Picker' },
    onClick: () => editorStore.addWidget('TimeSlotPicker')
  },
  {
    id: 'rules-briefing',
    title: pick('Rules Briefing', 'Panduan Acara'),
    subtitle: pick('Interactive 2.0 slides', 'Slide aturan 2.0 interaktif'),
    icon: ShieldCheck,
    dragPayload: { type: 'RulesBriefing' as WidgetType, label: 'Rules Briefing' },
    onClick: () => editorStore.addWidget('RulesBriefing')
  },
  {
    id: 'ticket-pdf',
    title: pick('Ticket (PDF)', 'Tiket (PDF)'),
    subtitle: pick('Downloadable pass', 'Tiket siap unduh'),
    icon: Ticket,
    dragPayload: { type: 'GuestEPass' as WidgetType, label: 'Ticket (PDF)', customProps: { isTicketCompanion: true } },
    onClick: () => {
      editorStore.addTicketPage();
    }
  },
  {
    id: 'guest-email',
    title: pick('Guest Email', 'Email Tamu'),
    subtitle: pick('Confirmation email', 'Email konfirmasi'),
    icon: Mail,
    dragPayload: { type: 'GuestEPass' as WidgetType, label: 'Guest Email', customProps: { isEmailCompanion: true } },
    onClick: () => {
      editorStore.addEmailPage();
    }
  }
]);

const filteredBanners = computed(() => {
  if (!hasSearch.value && activeCategory.value !== 'all' && activeCategory.value !== 'banners') return [];
  return bannerWidgets.value.filter((b) => matchesQuery(b.title, b.subtitle, b.ratio, 'banner', 'image', 'gambar', 'foto', 'photo', 'hero'));
});

const filteredText = computed(() => {
  if (!hasSearch.value && activeCategory.value !== 'all' && activeCategory.value !== 'text') return [];
  return textWidgets.value.filter((t) => matchesQuery(t.title, t.subtitle, 'text', 'teks', 'judul', 'paragraf', 'typography', 'heading', 'copy'));
});

const filteredForms = computed(() => {
  if (!hasSearch.value && activeCategory.value !== 'all' && activeCategory.value !== 'forms') return [];
  return formWidgets.value.filter((f) => matchesQuery(f.title, f.subtitle, 'form', 'formulir', 'rsvp', 'upload', 'unggah', 'dokumen', 'document', 'invite', 'undangan'));
});

const filteredQuickFields = computed(() => {
  if (!hasSearch.value && activeCategory.value !== 'all' && activeCategory.value !== 'forms') return [];
  if (hasSearch.value) {
    const all = Object.values(allQuickFieldsByTab.value).flat();
    return all.filter((f) => matchesQuery(f.name, f.label, 'field', 'kolom', 'input'));
  }
  return allQuickFieldsByTab.value[selectedFormTab.value] || [];
});

const filteredChoices = computed(() => {
  if (!hasSearch.value && activeCategory.value !== 'all' && activeCategory.value !== 'choices') return [];
  return choiceWidgets.value.filter((c) => matchesQuery(c.title, c.subtitle, c.choiceName, 'choice', 'pilihan', 'option', 'opsi', 'poll', 'select'));
});

const filteredDisclaimers = computed(() => {
  if (!hasSearch.value && activeCategory.value !== 'all' && activeCategory.value !== 'choices' && activeCategory.value !== 'forms') return [];
  return disclaimerWidgets.value.filter((d) => matchesQuery(d.title, d.subtitle, d.choiceName, 'disclaimer', 'terms', 'agree', 'agreement', 'consent', 'policy', 'checklist', 'checkbox', 'syarat', 'ketentuan', 'persetujuan', 'setuju', 'wajib'));
});

const filteredButtons = computed(() => {
  if (!hasSearch.value && activeCategory.value !== 'all' && activeCategory.value !== 'actions') return [];
  return buttonWidgets.value.filter((b) => matchesQuery(b.title, b.subtitle, 'button', 'tombol', 'cta', 'action', 'link'));
});

const filteredInteractive = computed(() => {
  if (!hasSearch.value && activeCategory.value !== 'all' && activeCategory.value !== 'interactive') return [];
  return interactiveWidgets.value.filter((i) => matchesQuery(i.title, i.subtitle, 'pass', 'epass', 'qr', 'queue', 'antrean', 'menu', 'fnb', 'food', 'catalog', 'katalog', 'turntable', 'engraving', 'engrave', 'ukir', 'stanley', 'font', 'monogram', 'custom', 'ticket', 'tiket', 'pdf', 'email', 'mail', 'inbox', 'confirmation', 'konfirmasi'));
});

const hasAnySearchMatch = computed(() => {
  return (
    filteredBanners.value.length > 0 ||
    filteredText.value.length > 0 ||
    filteredForms.value.length > 0 ||
    filteredQuickFields.value.length > 0 ||
    filteredChoices.value.length > 0 ||
    filteredDisclaimers.value.length > 0 ||
    filteredButtons.value.length > 0 ||
    filteredInteractive.value.length > 0
  );
});

function isBlockLocked(type: WidgetType, isCompanionPageAction = false): boolean {
  if (isCompanionPageAction) return false;
  if (!editorStore.isCurrentPageVerificationOnly && type !== 'AccessVerification') return false;
  return !editorStore.canAddWidget(type).allowed;
}

function blockLockedReason(type: WidgetType): string {
  return editorStore.canAddWidget(type).reason || '';
}

function openRequestWidget() {
  emit('close');
  editorStore.isRequestWidgetModalOpen = true;
}

function handleDragStart(event: DragEvent, item: { type: WidgetType; label?: string; customProps?: Record<string, any> }) {
  const isCompanion = Boolean(item.customProps?.isTicketCompanion || item.customProps?.isEmailCompanion);
  if (!isCompanion && isBlockLocked(item.type)) {
    event.preventDefault();
    const reason = blockLockedReason(item.type);
    if (reason) editorStore.showToast(reason);
    return;
  }
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copyMove';
    event.dataTransfer.setData('application/json', JSON.stringify(item));
    event.dataTransfer.setData('text/plain', item.type);
  }
  editorStore.draggedWidget = item;
}

function handleDragEnd() {
  editorStore.draggedWidget = null;
  editorStore.isDraggingOverCanvas = false;
}

function addMediaWidget(ratio: string) {
  editorStore.addMediaBannerWidget(ratio);
}

function addTextWidget(variant: 'headline' | 'body' | 'title' | 'title-body' = 'headline') {
  let props: Record<string, any> = {
    text: 'EXCLUSIVE ACCESS DROP\nReserve your spot for the community run and raffle pass.',
    placeholder: 'EXCLUSIVE ACCESS DROP',
    typographyStyle: 'headline-1',
    variant: 'editorial',
    textAlign: 'left'
  };
  if (variant === 'title-body') {
    props = {
      text: 'SECTION HEADING',
      placeholder: 'HEAD TITLE',
      bodyText: 'Write supporting body text, instructions, or event details here.',
      bodyPlaceholder: 'Write body text here...',
      hasBody: true,
      typographyStyle: 'heading-3',
      bodyTypographyStyle: 'body-text',
      variant: 'title-body',
      textAlign: 'left'
    };
  } else if (variant === 'title') {
    props = {
      text: 'LIMITED ACCESS DROP',
      placeholder: 'LIMITED ACCESS DROP',
      typographyStyle: 'headline-1',
      variant: 'editorial',
      textAlign: 'center'
    };
  } else if (variant === 'body') {
    props = {
      text: 'Entries close 24 hours prior to launch. Winners will be contacted via WhatsApp with a personalized QR e-pass for priority venue entry.',
      placeholder: 'Write your story or instructions here...',
      typographyStyle: 'body-text',
      variant: 'editorial',
      textAlign: 'left'
    };
  }
  const widget = editorStore.addWidget('TextBanner', undefined, props);
  if (widget) {
    editorStore.openTextSidebar();
  }
  editorStore.showToast(pick('Text block added to page', 'Blok teks ditambahkan ke halaman'));
}

function addRegistrationFormWidget(templateType: 'registration' | 'contact' | 'waitlist' = 'registration') {
  if (templateType === 'contact') {
    editorStore.addWidget('RegistrationForm', undefined, {
      title: 'RSVP & CONTACT',
      subtitle: 'Please confirm your contact details.',
      titleTypographyStyle: 'heading-3',
      typographyStyle: 'heading-3',
      fields: [
        { id: 'f_fn', name: 'First Name', placeholder: 'First Name*', type: 'text', required: true, value: '' },
        { id: 'f_ln', name: 'Last Name', placeholder: 'Last Name*', type: 'text', required: true, value: '' },
        { id: 'f_em', name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
        { id: 'f_wa', name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
      ]
    });
  } else if (templateType === 'waitlist') {
    editorStore.addWidget('RegistrationForm', undefined, {
      title: 'JOIN THE WAITLIST',
      subtitle: 'Be the first to know when tickets go live.',
      titleTypographyStyle: 'heading-3',
      typographyStyle: 'heading-3',
      fields: [
        { id: 'f_fn', name: 'First Name', placeholder: 'First Name*', type: 'text', required: true, value: '' },
        { id: 'f_em', name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
        { id: 'f_wa', name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' }
      ]
    });
  } else {
    editorStore.addWidget('RegistrationForm', undefined, {
      title: 'REGISTRATION FORM',
      subtitle: 'Fill in your details below to register.',
      titleTypographyStyle: 'heading-3',
      typographyStyle: 'heading-3',
      fields: [
        { id: 'f_fn', name: 'First Name', placeholder: 'First Name*', type: 'text', required: true, value: '' },
        { id: 'f_ln', name: 'Last Name', placeholder: 'Last Name*', type: 'text', required: true, value: '' },
        { id: 'f_em', name: 'Email Address', placeholder: 'Email Address*', type: 'email', required: true, value: '' },
        { id: 'f_wa', name: 'WhatsApp Number', placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62', required: true, value: '' },
        { id: 'f_ig', name: 'Instagram Handle', placeholder: 'Instagram Handle*', type: 'text', required: true, value: '' }
      ]
    });
  }
}

function addChoiceWidget(choiceName: string) {
  editorStore.addWidget('MultipleChoice', undefined, getChoiceDefaultProps(choiceName));
}

function getChoiceDefaultProps(choiceName: string) {
  switch (choiceName) {
    case 'Detailed Cards':
    case 'Detailed Card':
    case 'Checkbox':
      return {
        title: 'SELECT ARRIVALS',
        subtitle: 'Choose your preferred attendance day below.',
        variant: 'detailed-card',
        allowMultiple: true,
        required: false,
        showSlotsCapacity: true,
        globalSlotsCapacity: '',
        selectedValues: [],
        options: [
          {
            id: 'opt_1',
            label: 'Pass Option 1',
            sublabel: '24 Oct 2026',
            description: 'Access to activation area and special event lounge'
          },
          {
            id: 'opt_2',
            label: 'Pass Option 2',
            sublabel: '25 Oct 2026',
            description: 'Access to activation area and special event lounge'
          }
        ]
      };
    case 'Simple Rows':
    case 'Simple Row':
    case 'Radio Group':
      return {
        title: 'SELECT APPAREL SIZE',
        subtitle: 'Choose your preferred size below.',
        variant: 'simple-row',
        allowMultiple: true,
        required: false,
        showSlotsCapacity: true,
        globalSlotsCapacity: '',
        selectedValues: [],
        options: [
          { id: 'opt_1', label: 'S' },
          { id: 'opt_2', label: 'M' },
          { id: 'opt_3', label: 'L' }
        ]
      };
    case 'Horizontal Blocks':
    case 'Horizontal Block':
    case 'Sneaker Size':
      return {
        title: 'SELECT YOUR SESSIONS',
        subtitle: 'Choose your preferred sessions below.',
        variant: 'horizontal-block',
        allowMultiple: true,
        required: false,
        selectedValues: [],
        options: [
          { id: 'opt_1', label: 'Morning' },
          { id: 'opt_2', label: 'Afternoon' }
        ]
      };
    case 'Disclaimer Checklist':
      return {
        title: 'BEFORE YOU CONTINUE',
        subtitle: 'Please confirm every point below to proceed.',
        variant: 'disclaimer-checklist',
        allowMultiple: true,
        required: true,
        requireAll: true,
        showSlotsCapacity: false,
        limitPlaces: false,
        selectedValues: [],
        options: [
          { id: 'opt_1', label: 'My registration details are accurate and match my valid ID.' },
          { id: 'opt_2', label: 'Queue number is valid for single entry only and is non-transferable.' },
          { id: 'opt_3', label: 'I understand event schedule and quota are subject to availability.' }
        ]
      };
    case 'Terms Agreement':
      return {
        title: 'TERMS & DISCLAIMER',
        subtitle: 'Please review the conditions below before continuing.',
        disclaimerBody: 'Your registration details must match your government-issued ID.\nQueue numbers and e-passes are non-transferable and valid for single entry only.\nOrganizer reserves the right to manage venue capacity at any time.',
        variant: 'disclaimer-agree',
        allowMultiple: true,
        required: true,
        requireAll: true,
        showSlotsCapacity: false,
        limitPlaces: false,
        selectedValues: [],
        options: [
          { id: 'opt_1', label: 'I have read and agree to all the terms & disclaimer above.' }
        ]
      };
    case 'Image Matrix':
    case 'Image Grid':
    case 'Multi Choice':
    default:
      return {
        title: 'SELECT YOUR MODEL',
        subtitle: 'Choose your preferred model below.',
        variant: 'image-grid',
        gridColumns: 4,
        allowMultiple: true,
        required: false,
        selectedValues: [],
        options: [
          { id: 'opt_1', label: 'Model 01', imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=300&q=80' },
          { id: 'opt_2', label: 'Model 02', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&q=80' },
          { id: 'opt_3', label: 'Model 03', imageUrl: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=300&q=80' }
        ]
      };
  }
}

function handleFieldDragStart(event: DragEvent, fieldName: string) {
  if (fieldName === 'RSVP Pass') {
    handleDragStart(event, {
      type: 'GuestEPass',
      label: 'Guest E-Pass',
      customProps: getEPassDefaultProps()
    });
  } else if (fieldName === 'Document Upload') {
    handleDragStart(event, {
      type: 'DocumentUpload',
      label: 'Document Upload'
    });
  } else {
    handleDragStart(event, {
      type: 'FieldInput',
      label: fieldName,
      customProps: getFieldDefaultProps(fieldName)
    });
  }
}

function getEPassDefaultProps() {
  return {
    venue: '',
    guestNameFallback: '',
    validForFallback: [
      { id: 'opt_1', label: '[PASS OPTION 1]', sublabel: '[DATE FORMAT]', description: '[EVENT DESCRIPTION OR SESSION DETAILS]' },
      { id: 'opt_2', label: '[PASS OPTION 2]', sublabel: '[DATE FORMAT]', description: '[EVENT DESCRIPTION OR SESSION DETAILS]' }
    ]
  };
}

function getFieldDefaultProps(fieldName: string) {
  const isEmail = fieldName.toLowerCase().includes('email');
  const isWa = fieldName.toLowerCase().includes('whatsapp') || fieldName.toLowerCase().includes('phone');
  const isGender = fieldName.toLowerCase().includes('gender');
  if (isGender) {
    return {
      label: 'Gender',
      placeholder: 'Select Gender*',
      value: '',
      required: true,
      inputType: 'gender',
      stateVariant: 'Default',
      errorMessage: 'Please select your gender.',
      showError: false
    };
  }
  const label = fieldName;
  const placeholder = `${fieldName}*`;
  return {
    label,
    placeholder,
    value: '',
    required: true,
    countryCode: isWa ? '+62' : undefined,
    inputType: isEmail ? 'email' : (isWa ? 'tel' : 'text'),
    stateVariant: 'Default',
    errorMessage: isEmail
      ? 'Please enter a valid email address with @domain (e.g. name@domain.com).'
      : (isWa ? 'Please enter a valid WhatsApp number.' : `Please enter your ${fieldName.toLowerCase()}.`),
    showError: false
  };
}

function addDocumentUploadWidget() {
  editorStore.addWidget('DocumentUpload');
}

function addFormField(fieldName: string) {
  if (fieldName === 'RSVP Pass') {
    addEPassWidget();
  } else if (fieldName === 'Document Upload') {
    addDocumentUploadWidget();
  } else {
    editorStore.addWidget('FieldInput', undefined, getFieldDefaultProps(fieldName));
  }
}

function addActionButton(variant: 'black' | 'white' = 'black') {
  const isVerificationPage = editorStore.isCurrentPageVerificationOnly;
  editorStore.addWidget('ActionButton', undefined, {
    label: isVerificationPage ? 'VERIFY & CONTINUE' : 'BUTTON CTA',
    variant,
    actionType: 'submit',
    positionMode: isVerificationPage ? 'sticky-bottom' : 'in-flow',
    url: '',
    height: 48
  });
}

function addDualActionButton() {
  editorStore.addWidget('ActionButton', undefined, {
    layoutMode: 'dual',
    label: 'AGREE',
    variant: 'black',
    actionType: 'submit',
    secondaryLabel: 'DISAGREE',
    secondaryVariant: 'white',
    secondaryActionType: 'link',
    secondaryUrl: '',
    height: 48
  });
}

function addEPassWidget() {
  const check = editorStore.canAddWidget('GuestEPass');
  if (!check.allowed) {
    if (check.reason) editorStore.showToast(check.reason);
    return;
  }
  const widget = editorStore.addWidget('GuestEPass', undefined, getEPassDefaultProps());
  if (widget) {
    editorStore.openEPassSidebar();
  }
}

function getLiveQueuePassDefaultProps() {
  return {
    passMode: 'queue',
    heading: 'SUCCESS.\nYOU ARE IN QUEUE.',
    sampleQueueNumber: 42,
    sampleCalledNumber: 23,
    samplePartySize: 2,
    previewState: 'green',
    venue: '',
    guestNameFallback: '',
    validForFallback: [
      { id: 'opt_1', label: '[PASS OPTION 1]', sublabel: '[DATE FORMAT]', description: '[EVENT DESCRIPTION OR SESSION DETAILS]' },
      { id: 'opt_2', label: '[PASS OPTION 2]', sublabel: '[DATE FORMAT]', description: '[EVENT DESCRIPTION OR SESSION DETAILS]' }
    ]
  };
}

function addLiveQueuePassWidget() {
  const check = editorStore.canAddWidget('LiveQueuePass');
  if (!check.allowed) {
    if (check.reason) editorStore.showToast(check.reason);
    return;
  }
  const widget = editorStore.addWidget('LiveQueuePass', undefined, getLiveQueuePassDefaultProps());
  if (widget) {
    editorStore.openEPassSidebar();
  }
}
</script>

<style scoped>
.widget-card-tile {
  border-width: 0.5px;
  border-style: solid;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.14s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.15s ease;
}

.widget-card-tile.is-light {
  background: rgba(255, 255, 255, 0.62);
  border-color: rgba(17, 17, 17, 0.08);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.widget-card-tile.is-light:hover {
  background: rgba(255, 255, 255, 0.96);
  border-color: rgba(17, 17, 17, 0.24);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.widget-card-tile.is-dark {
  background: rgba(255, 255, 255, 0.045);
  border-color: rgba(255, 255, 255, 0.09);
}

.widget-card-tile.is-dark:hover {
  background: rgba(255, 255, 255, 0.10);
  border-color: rgba(255, 255, 255, 0.24);
}

.widget-card-tile:active {
  transform: scale(0.975);
}
</style>
