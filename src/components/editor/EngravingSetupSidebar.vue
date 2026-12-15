<template>
  <!-- Custom Engraving Setup Sidebar (Unified 707 Studio Inspector Rail Tokens) -->
  <aside
    v-if="isOpen && widget"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Engraving Order Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header (Matches AccessVerification / MenuCatalog / FormSetup) -->
    <div class="flex items-center justify-between gap-2 px-[24px] pt-[18px] pb-[14px] shrink-0 w-full">
      <div class="flex items-center gap-2 min-w-0">
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('Custom Engraving', 'Ukir Kustom') }}
        </p>
        <span class="text-[10.5px] font-medium px-1.5 py-0.5 rounded-full bg-black/5 text-neutral-600 shrink-0 whitespace-nowrap">
          {{ pick('5 Fonts · Max {n}', '5 Font · Maks {n}', { n: widget.props.maxChars ?? 7 }) }}
        </span>
      </div>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press shrink-0"
        :title="pick('Close', 'Tutup')"
        :aria-label="pick('Close', 'Tutup')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Single Scrollable Apple Disclosure Body (Personalize → Rules) -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">
      <!-- Personalize Group Label -->
      <div class="inspector-group-header mx-[24px] pt-[18px] pb-[10px] mb-[6px] flex items-center justify-between">
        <span class="font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-black">
          {{ pick('Personalize', 'Personalisasi') }}
        </span>
      </div>

      <!-- 1. Headline & Subtitle (Exact AccessVerification / TextSetupSidebar Pattern) -->
      <InspectorSection
        :title="pick('Headline & Subtitle', 'Judul & Subjudul')"
        :default-open="true"
        :summary="activeHeadingStyleLabel"
      >
        <div class="flex flex-col gap-[16px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Heading -->
          <div class="flex flex-col gap-[5px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Heading', 'Judul') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[36px] items-start px-[12px] py-[7px] rounded-[8px] w-full bg-white transition-colors">
              <AutoGrowTextarea
                :model-value="currentTitle"
                @update:model-value="updateTitle($event)"
                placeholder="ADD YOUR OWN TWIST. CUSTOM ENGRAVING STARTS HERE."
                input-class="pr-[28px] text-[12.5px] leading-[19px] font-707 text-black placeholder:text-neutral-400 uppercase tracking-tight"
              />
              <AiRefineButton
                :text="currentTitle"
                field-role="heading"
                widget-type="EngravingOrder"
                :sibling-context="widget.props.subtitle"
                :multiline="true"
                @apply="updateTitle($event)"
              />
            </div>
          </div>

          <!-- Heading Style Dropdown (Exact Studio Glass Popover) -->
          <div class="flex flex-col gap-[5px] w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                {{ pick('Heading Style', 'Gaya Judul') }}
              </p>
              <InfoHint :text="pick('Pick a preset heading size and weight.', 'Pilih ukuran dan ketebalan judul bawaan.')" />
            </div>
            <div class="relative w-full" ref="headingStyleDropdownRef">
              <button
                type="button"
                @click="isHeadingStyleDropdownOpen = !isHeadingStyleDropdownOpen"
                class="apple-glass-btn flex h-[36px] items-center justify-between px-[12px] py-[6px] rounded-[8px] w-full cursor-pointer bg-white"
              >
                <span class="font-707 font-normal text-[12px] leading-[18px] text-black whitespace-nowrap truncate">
                  {{ activeHeadingStyleLabel }}
                </span>
                <ChevronDown
                  class="w-3.5 h-3.5 text-black transition-transform duration-150 shrink-0 ml-2"
                  :class="isHeadingStyleDropdownOpen ? 'rotate-180' : ''"
                />
              </button>

              <Teleport to="body">
                <div
                  v-if="isHeadingStyleDropdownOpen"
                  ref="headingStyleMenuRef"
                  :style="headingStylePopoverStyle"
                  class="editor-glass-popover rounded-[12px] overflow-y-auto py-1 animate-in fade-in duration-150 select-none"
                >
                  <button
                    v-for="opt in headingStyleOptions"
                    :key="opt.id"
                    type="button"
                    @click="selectHeadingStyle(opt.id)"
                    :class="activeTitleTypographyId === opt.id ? 'bg-black/[0.06] font-medium text-[#111111]' : 'text-[#111111]/80 hover:bg-black/[0.04]'"
                    class="w-full text-left px-3.5 py-2 text-[12.5px] font-sans flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div class="flex flex-col">
                      <span class="font-medium">{{ opt.label }}</span>
                      <span class="text-[10px] opacity-55 font-normal">{{ opt.desc }}</span>
                    </div>
                    <span class="text-[11px] opacity-55 font-mono shrink-0 ml-2">{{ opt.size }}</span>
                  </button>
                </div>
              </Teleport>
            </div>
          </div>

          <!-- Subtitle -->
          <div class="flex flex-col gap-[5px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Subtitle', 'Subjudul') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[56px] items-start px-[12px] py-[7px] rounded-[8px] w-full bg-white transition-colors">
              <textarea
                :value="widget.props.subtitle || ''"
                @input="updateProp('subtitle', ($event.target as HTMLTextAreaElement).value)"
                rows="2"
                :placeholder="pick('Optional helper copy below the headline…', 'Teks tambahan opsional di bawah judul…')"
                class="w-full pr-[28px] text-[12px] font-707 text-black bg-transparent outline-none resize-y placeholder:text-neutral-400 leading-[17px]"
              />
              <AiRefineButton
                :text="widget.props.subtitle"
                field-role="subtitle"
                widget-type="EngravingOrder"
                :sibling-context="currentTitle"
                :multiline="true"
                @apply="updateProp('subtitle', $event)"
              />
            </div>
          </div>

          <!-- Header Alignment -->
          <div class="flex items-center justify-between w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Alignment', 'Perataan') }}
            </p>
            <div class="flex gap-[6px] items-center">
              <button
                type="button"
                @click="updateProp('headerAlign', 'center')"
                :class="(widget.props.headerAlign || 'center') === 'center' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-3 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] cursor-pointer transition-all"
              >
                {{ pick('Center', 'Tengah') }}
              </button>
              <button
                type="button"
                @click="updateProp('headerAlign', 'left')"
                :class="widget.props.headerAlign === 'left' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-3 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] cursor-pointer transition-all"
              >
                {{ pick('Left', 'Kiri') }}
              </button>
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 2. Engraving Input & Canvas View -->
      <InspectorSection
        :title="pick('Engraving Input & View', 'Input Ukir & Tampilan')"
        :default-open="false"
        :summary="(widget.props.editorPreviewStep || 'configure') === 'summary' ? pick('Order Sheet', 'Daftar Pesanan') : pick('Editor', 'Editor')"
      >
        <div class="flex flex-col gap-[16px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Canvas Preview Step Segmented Control -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Canvas Preview View', 'Pratinjau Kanvas') }}
            </p>
            <div class="grid grid-cols-2 gap-1.5 p-1 rounded-[10px] bg-black/[0.045]">
              <button
                type="button"
                @click="updateProp('editorPreviewStep', 'configure')"
                class="h-[32px] rounded-[7px] text-[12px] font-medium transition-all cursor-pointer border-0"
                :class="(widget.props.editorPreviewStep || 'configure') === 'configure'
                  ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                  : 'bg-transparent text-neutral-500 hover:text-black'"
              >
                {{ pick('1. Editor', '1. Editor') }}
              </button>
              <button
                type="button"
                @click="updateProp('editorPreviewStep', 'summary')"
                class="h-[32px] rounded-[7px] text-[12px] font-medium transition-all cursor-pointer border-0"
                :class="widget.props.editorPreviewStep === 'summary'
                  ? 'bg-white text-black shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                  : 'bg-transparent text-neutral-500 hover:text-black'"
              >
                {{ pick('2. Order Sheet', '2. Daftar Pesanan') }}
              </button>
            </div>
          </div>

          <!-- Default Preview Text -->
          <div class="flex flex-col gap-[5px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Default Preview Text', 'Teks Pratinjau Awal') }}
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="widget.props.previewPlaceholder || ''"
                @input="updateProp('previewPlaceholder', ($event.target as HTMLInputElement).value)"
                placeholder="STANLEY"
                class="w-full text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>

          <!-- Input Placeholder -->
          <div class="flex flex-col gap-[5px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Input Placeholder', 'Contoh Isian') }}
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="resolvedPlaceholderInputValue"
                @input="updateProp('inputPlaceholder', ($event.target as HTMLInputElement).value)"
                :placeholder="`Your Text (Max ${widget.props.maxChars ?? 7} Characters)`"
                class="w-full text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>

          <!-- Product / Note to Engraver Box -->
          <div class="flex flex-col gap-[8px] w-full pt-1 border-t border-black/[0.06]">
            <div class="flex items-center justify-between gap-2 pt-1">
              <div class="flex flex-col min-w-0">
                <span class="font-707 font-medium text-[12px] leading-[16px] text-black">
                  {{ pick('Note / Product Box', 'Kolom Catatan / Produk') }}
                </span>
                <span class="font-707 text-[10.5px] leading-[14px] text-neutral-500">
                  {{ pick('Lets guests specify which bottle or item each text is for.', 'Memudahkan tim mengetahui produk mana yang akan diukir.') }}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="widget.props.showNoteInput !== false"
                @click="updateProp('showNoteInput', widget.props.showNoteInput === false)"
                class="apple-glass-switch h-[22px] w-[38px] shrink-0"
                :class="{ 'is-on': widget.props.showNoteInput !== false }"
              >
                <span
                  aria-hidden="true"
                  class="apple-glass-switch-thumb size-[18px]"
                  :class="widget.props.showNoteInput !== false ? 'translate-x-[16px]' : 'translate-x-0'"
                />
              </button>
            </div>

            <div
              v-if="widget.props.showNoteInput !== false"
              class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors"
            >
              <input
                type="text"
                :value="widget.props.notePlaceholder ?? ''"
                @input="updateProp('notePlaceholder', ($event.target as HTMLInputElement).value)"
                placeholder="Product / Note for Engraver (e.g. Black Tumbler)"
                class="w-full text-[12px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>

          <!-- Font Picker Label -->
          <div class="flex flex-col gap-[5px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Font Picker Label', 'Label Pilih Font') }}
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="widget.props.fontPickerLabel || ''"
                @input="updateProp('fontPickerLabel', ($event.target as HTMLInputElement).value)"
                placeholder="Choose your font"
                class="w-full text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>

          <!-- Order Sheet Header Title -->
          <div class="flex flex-col gap-[5px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Order Sheet Title', 'Judul Daftar Pesanan') }}
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
              <input
                type="text"
                :value="widget.props.summaryTitle || ''"
                @input="updateProp('summaryTitle', ($event.target as HTMLInputElement).value)"
                placeholder="YOUR SUMMARY"
                class="w-full text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase"
              />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 3. 5 Fixed Engraving Fonts (Matches MenuCatalog Items Card List) -->
      <InspectorSection
        :title="pick('Engraving Fonts', 'Font Ukir')"
        :default-open="false"
        :summary="pick('5 Fixed Presets', '5 Preset Tetap')"
      >
        <div class="flex flex-col gap-[10px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <div class="flex flex-col rounded-[12px] border border-black/[0.08] bg-white divide-y divide-black/[0.06] overflow-hidden">
            <div
              v-for="(font, idx) in presetFonts"
              :key="font.id"
              class="flex items-center gap-2.5 px-3 py-2.5"
            >
              <div class="size-[34px] rounded-none bg-[#F2F2F2] border-[0.5px] border-[#d4d4d4] flex items-center justify-center shrink-0">
                <span
                  class="text-black leading-none"
                  :style="{
                    fontFamily: font.fontFamily,
                    fontWeight: font.fontWeight ?? 400,
                    fontSize: `${Math.round(15 * (font.previewScale ?? 1))}px`
                  }"
                >
                  Aa
                </span>
              </div>
              <div class="flex-1 min-w-0">
                <input
                  type="text"
                  :value="font.name"
                  @input="updateFontLabel(font.id, ($event.target as HTMLInputElement).value)"
                  :placeholder="`Font ${idx + 1}`"
                  class="w-full bg-transparent border-0 p-0 text-[12.5px] font-707 font-medium text-black focus:outline-none placeholder:text-neutral-400"
                />
                <p class="text-[10.5px] text-neutral-500 truncate mt-0.5">
                  {{ pick('Preset #{n}', 'Preset #{n}', { n: idx + 1 }) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 4. Action Buttons (Exact CtaButtonConfigSections Style Presets + Labels + CtaActionControl) -->
      <InspectorSection
        :title="pick('Action Buttons', 'Tombol Aksi')"
        :default-open="false"
        :summary="actionButtonsSummary"
      >
        <div class="flex flex-col gap-[16px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Primary Button Style (Submit / Confirm) -->
          <div class="flex flex-col gap-[8px] w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Primary Button Style (Submit / Confirm)', 'Gaya Tombol Utama (Kirim / Konfirmasi)') }}
            </p>
            <div class="grid grid-cols-4 gap-[6px] items-center w-full">
              <button
                type="button"
                @click="updateProp('primaryButtonVariant', 'black')"
                :class="primaryVariant === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="whitespace-nowrap flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
              >
                {{ pick('Black', 'Hitam') }}
              </button>
              <button
                type="button"
                @click="updateProp('primaryButtonVariant', 'white')"
                :class="primaryVariant === 'white' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="whitespace-nowrap flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
              >
                {{ pick('White', 'Putih') }}
              </button>
              <button
                type="button"
                @click="updateProp('primaryButtonVariant', 'ghost')"
                :class="primaryVariant === 'ghost' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="whitespace-nowrap flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
              >
                {{ pick('Outline', 'Garis') }}
              </button>
              <button
                type="button"
                @click="updateProp('primaryButtonVariant', 'custom')"
                :class="primaryVariant === 'custom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="whitespace-nowrap flex h-[34px] items-center justify-center gap-[5px] px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
              >
                <span
                  class="size-[10px] rounded-full border border-black/20 shrink-0"
                  :style="{ backgroundColor: primaryButtonColor }"
                />
                <span>{{ pick('Color', 'Warna') }}</span>
              </button>
            </div>
            <div v-if="primaryVariant === 'custom'" class="w-full pt-[4px]">
              <StudioColorPicker
                :model-value="primaryButtonColor"
                @update:model-value="updateProp('primaryButtonColor', $event)"
                default-color="#0D72CB"
                :default-open="true"
              />
            </div>
          </div>

          <!-- Secondary Button Style (Add Another / Return) -->
          <div class="flex flex-col gap-[8px] w-full pt-1">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Secondary Button Style (Add / Return)', 'Gaya Tombol Kedua (Tambah / Kembali)') }}
            </p>
            <div class="grid grid-cols-4 gap-[6px] items-center w-full">
              <button
                type="button"
                @click="updateProp('secondaryButtonVariant', 'black')"
                :class="secondaryVariant === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="whitespace-nowrap flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
              >
                {{ pick('Black', 'Hitam') }}
              </button>
              <button
                type="button"
                @click="updateProp('secondaryButtonVariant', 'white')"
                :class="secondaryVariant === 'white' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="whitespace-nowrap flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
              >
                {{ pick('White', 'Putih') }}
              </button>
              <button
                type="button"
                @click="updateProp('secondaryButtonVariant', 'ghost')"
                :class="secondaryVariant === 'ghost' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="whitespace-nowrap flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
              >
                {{ pick('Outline', 'Garis') }}
              </button>
              <button
                type="button"
                @click="updateProp('secondaryButtonVariant', 'custom')"
                :class="secondaryVariant === 'custom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="whitespace-nowrap flex h-[34px] items-center justify-center gap-[5px] px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
              >
                <span
                  class="size-[10px] rounded-full border border-black/20 shrink-0"
                  :style="{ backgroundColor: secondaryButtonColor }"
                />
                <span>{{ pick('Color', 'Warna') }}</span>
              </button>
            </div>
            <div v-if="secondaryVariant === 'custom'" class="w-full pt-[4px]">
              <StudioColorPicker
                :model-value="secondaryButtonColor"
                @update:model-value="updateProp('secondaryButtonColor', $event)"
                default-color="#0D72CB"
                :default-open="true"
              />
            </div>
          </div>

          <!-- Primary Button Position (Pinned at Bottom vs Inline) -->
          <div class="flex items-center justify-between gap-2 w-full">
            <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
              {{ pick('Position', 'Posisi') }}
            </p>
            <div class="flex gap-[6px] items-center">
              <button
                type="button"
                @click="updateProp('positionMode', 'sticky-bottom')"
                :class="positionMode === 'sticky-bottom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-3 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] cursor-pointer transition-all"
              >
                {{ pick('Pinned at Bottom', 'Menempel di Bawah') }}
              </button>
              <button
                type="button"
                @click="updateProp('positionMode', 'in-flow')"
                :class="positionMode === 'in-flow' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-3 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] cursor-pointer transition-all"
              >
                {{ pick('Inline', 'Di Halaman') }}
              </button>
            </div>
          </div>

          <!-- Button Labels (Exact Studio Input + AiRefineButton) -->
          <div class="flex flex-col gap-[12px] w-full pt-2 border-t border-black/[0.06]">
            <div class="flex flex-col gap-[5px] w-full">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                {{ pick('Add Another Button Text', 'Teks Tombol Tambah Item') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
                <input
                  type="text"
                  :value="widget.props.addAnotherLabel || ''"
                  @input="updateProp('addAnotherLabel', ($event.target as HTMLInputElement).value)"
                  placeholder="ENGRAVE ANOTHER ITEM"
                  class="w-full pr-[28px] text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase"
                />
                <AiRefineButton
                  :text="widget.props.addAnotherLabel"
                  field-role="secondary button"
                  widget-type="EngravingOrder"
                  @apply="updateProp('addAnotherLabel', $event)"
                />
              </div>
            </div>

            <div class="flex flex-col gap-[5px] w-full">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                {{ pick('Review Button Text', 'Teks Tombol Review') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
                <input
                  type="text"
                  :value="widget.props.submitLabel || ''"
                  @input="updateProp('submitLabel', ($event.target as HTMLInputElement).value)"
                  placeholder="REVIEW"
                  class="w-full pr-[28px] text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase"
                />
                <AiRefineButton
                  :text="widget.props.submitLabel"
                  field-role="button"
                  widget-type="EngravingOrder"
                  @apply="updateProp('submitLabel', $event)"
                />
              </div>
            </div>

            <div class="flex flex-col gap-[5px] w-full">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                {{ pick('Order Sheet Confirm Text', 'Teks Konfirmasi Pesanan') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
                <input
                  type="text"
                  :value="widget.props.confirmLabel || ''"
                  @input="updateProp('confirmLabel', ($event.target as HTMLInputElement).value)"
                  placeholder="CONFIRM"
                  class="w-full pr-[28px] text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase"
                />
                <AiRefineButton
                  :text="widget.props.confirmLabel"
                  field-role="button"
                  widget-type="EngravingOrder"
                  @apply="updateProp('confirmLabel', $event)"
                />
              </div>
            </div>
          </div>

          <!-- On Confirm Action (Exact Studio CtaActionControl) -->
          <div class="w-full pt-2 border-t border-black/[0.06]">
            <CtaActionControl
              :widget="widget"
              target="primary"
              :label="pick('On Confirm Action', 'Aksi Saat Konfirmasi')"
              :hint="pick('Choose whether Confirm submits the guest registration & engraving order (recommended) or navigates to another page.', 'Pilih apakah tombol Konfirmasi langsung mengirim pendaftaran & pesanan ukir (disarankan) atau lanjut ke halaman lain.')"
              :is-modal-disallowed="true"
            />
          </div>
        </div>
      </InspectorSection>

      <!-- Rules Group Label -->
      <div class="inspector-group-header mx-[24px] mt-[24px] pt-[12px] pb-[10px] mb-[6px] flex items-center justify-between">
        <span class="font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-black">
          {{ pick('Rules', 'Aturan') }}
        </span>
      </div>

      <!-- 5. Character & Order Limits (Rules Tone — Matches FormSetup / MenuCatalog) -->
      <InspectorSection
        :title="pick('Limits & Character Rules', 'Batas & Aturan Karakter')"
        :default-open="false"
        tone="rules"
        :active="true"
        :summary="pick('Max {chars} chars · {items} items', 'Maks {chars} kar · {items} item', { chars: widget.props.maxChars ?? 7, items: widget.props.maxItems ?? 10 })"
      >
        <div class="flex flex-col gap-[16px] px-[18px] py-[16px] w-full border-b border-[#f0f0f0]">
          <div class="grid grid-cols-2 gap-[10px] w-full">
            <div class="flex flex-col gap-[5px]">
              <div class="flex items-center gap-1">
                <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                  {{ pick('Max Chars', 'Maks Karakter') }}
                </p>
                <InfoHint :text="pick('Maximum characters engraved on a single item.', 'Jumlah karakter maksimal per item yang diukir.')" />
              </div>
              <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
                <input
                  type="number"
                  min="1"
                  max="30"
                  :value="widget.props.maxChars ?? 7"
                  @input="updateNumericProp('maxChars', ($event.target as HTMLInputElement).value, 1, 30)"
                  class="w-full text-[12.5px] font-707 text-black bg-transparent outline-none tabular-nums"
                />
              </div>
            </div>

            <div class="flex flex-col gap-[5px]">
              <div class="flex items-center gap-1">
                <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                  {{ pick('Max Items', 'Maks Item') }}
                </p>
                <InfoHint :text="pick('Maximum items a guest can add in one order.', 'Jumlah item maksimal dalam satu pesanan.')" />
              </div>
              <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
                <input
                  type="number"
                  min="1"
                  max="20"
                  :value="widget.props.maxItems ?? 10"
                  @input="updateNumericProp('maxItems', ($event.target as HTMLInputElement).value, 1, 20)"
                  class="w-full text-[12.5px] font-707 text-black bg-transparent outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          <!-- Allow Spaces Switch (Exact FormSetupSidebar Switch Row) -->
          <div class="flex items-center justify-between gap-3 w-full">
            <div class="flex flex-col min-w-0">
              <span class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Allow spaces', 'Izinkan spasi') }}
              </span>
              <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                {{ pick('Let guests enter two-word names or initials.', 'Izinkan tamu memasukkan dua kata atau inisial.') }}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="widget.props.allowSpaces !== false"
              @click="updateProp('allowSpaces', widget.props.allowSpaces === false)"
              class="apple-glass-switch h-[22px] w-[38px] shrink-0"
              :class="{ 'is-on': widget.props.allowSpaces !== false }"
            >
              <span
                aria-hidden="true"
                class="apple-glass-switch-thumb size-[18px]"
                :class="widget.props.allowSpaces !== false ? 'translate-x-[16px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <!-- Allow Numbers Switch -->
          <div class="flex items-center justify-between gap-3 w-full">
            <div class="flex flex-col min-w-0">
              <span class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Allow numbers (0–9)', 'Izinkan angka (0–9)') }}
              </span>
              <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                {{ pick('Allow digits like "Sara707" or birth years.', 'Izinkan angka seperti "Sara707" atau tahun.') }}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="widget.props.allowNumbers !== false"
              @click="updateProp('allowNumbers', widget.props.allowNumbers === false)"
              class="apple-glass-switch h-[22px] w-[38px] shrink-0"
              :class="{ 'is-on': widget.props.allowNumbers !== false }"
            >
              <span
                aria-hidden="true"
                class="apple-glass-switch-thumb size-[18px]"
                :class="widget.props.allowNumbers !== false ? 'translate-x-[16px]' : 'translate-x-0'"
              />
            </button>
          </div>
        </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { X, ChevronDown } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { resolveEngravingFonts } from '../../utils/engravingDefaults.ts';
import { useModalPopover } from '../common/modalPopover.ts';
import InspectorSection from './InspectorSection.vue';
import AutoGrowTextarea from '../common/AutoGrowTextarea.vue';
import AiRefineButton from './AiRefineButton.vue';
import InfoHint from '../common/InfoHint.vue';
import StudioColorPicker from '../common/StudioColorPicker.vue';
import CtaActionControl from './CtaActionControl.vue';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick } = useI18n();

const widget = computed(() => {
  const sel = editorStore.selectedWidget;
  if (sel?.type === 'EngravingOrder') return sel;
  return null;
});

const currentTitle = computed(() => {
  if (!widget.value) return '';
  return widget.value.props.title ?? widget.value.props.headline ?? '';
});

function updateTitle(val: string) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, { title: val, headline: val });
}

const headingStyleOptions = computed(() => [
  { id: 'headline-1', label: pick('Headline 1', 'Judul Besar 1'), size: '32px', desc: pick('Big main title', 'Judul utama paling besar') },
  { id: 'heading-1', label: pick('Heading 1', 'Judul 1'), size: '24px', desc: pick('Large section title', 'Judul bagian besar') },
  { id: 'heading-2', label: pick('Heading 2', 'Judul 2'), size: '22px', desc: pick('Section heading', 'Judul bagian') },
  { id: 'heading-3', label: pick('Heading 3', 'Judul 3'), size: '18px', desc: pick('Sub-section heading', 'Subjudul bagian') },
  { id: 'heading-4', label: pick('Heading 4', 'Judul 4'), size: '14px', desc: pick('Compact title', 'Judul ringkas') }
]);

const activeTitleTypographyId = computed(() => widget.value?.props?.titleTypographyStyle || 'heading-3');
const activeHeadingStyleLabel = computed(() => {
  const found = headingStyleOptions.value.find(o => o.id === activeTitleTypographyId.value);
  return found ? found.label : pick('Heading 3', 'Judul 3');
});

const isHeadingStyleDropdownOpen = ref(false);
const headingStyleDropdownRef = ref<HTMLElement | null>(null);
const { menuRef: headingStyleMenuRef, style: headingStylePopoverStyle } = useModalPopover(
  headingStyleDropdownRef,
  isHeadingStyleDropdownOpen,
  { matchWidth: true }
);

function selectHeadingStyle(id: string) {
  updateProp('titleTypographyStyle', id);
  isHeadingStyleDropdownOpen.value = false;
}

const resolvedPlaceholderInputValue = computed(() => {
  const raw = String(widget.value?.props?.inputPlaceholder || '').trim();
  if (!raw || /^your text \(max \d+ characters\)$/i.test(raw)) return '';
  return raw;
});

const presetFonts = computed(() =>
  resolveEngravingFonts(widget.value?.props?.fontLabelOverrides)
);

const primaryVariant = computed(() => widget.value?.props?.primaryButtonVariant || 'black');
const secondaryVariant = computed(() => widget.value?.props?.secondaryButtonVariant || 'ghost');
const primaryButtonColor = computed(() => widget.value?.props?.primaryButtonColor || '#0D72CB');
const secondaryButtonColor = computed(() => widget.value?.props?.secondaryButtonColor || '#0D72CB');
const positionMode = computed<'sticky-bottom' | 'in-flow'>(() =>
  widget.value?.props?.positionMode === 'in-flow' ? 'in-flow' : 'sticky-bottom'
);

const actionButtonsSummary = computed(() => {
  const labelMap: Record<string, string> = {
    black: pick('Black', 'Hitam'),
    white: pick('White', 'Putih'),
    ghost: pick('Outline', 'Garis'),
    custom: pick('Color', 'Warna')
  };
  const posLabel = positionMode.value === 'in-flow'
    ? pick('Inline', 'Di Halaman')
    : pick('Sticky Bottom', 'Menempel');
  return `${labelMap[primaryVariant.value] || 'Black'} · ${posLabel}`;
});

function updateProp(key: string, value: any) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, { [key]: value });
}

function updateNumericProp(key: string, raw: string, min: number, max: number) {
  const num = Math.max(min, Math.min(max, parseInt(raw, 10) || min));
  updateProp(key, num);
}

function updateFontLabel(fontId: string, label: string) {
  if (!widget.value) return;
  const next = {
    ...(widget.value.props?.fontLabelOverrides || {}),
    [fontId]: label
  };
  editorStore.updateWidgetProps(widget.value.id, { fontLabelOverrides: next });
}
</script>
