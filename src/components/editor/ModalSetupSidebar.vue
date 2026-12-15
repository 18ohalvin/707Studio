<template>
  <!-- Pop Up Modal Setup Sidebar Drawer (Figma Node 276:4722) -->
  <aside 
    v-if="isOpen && currentWidget"
    ref="sidebarRef"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-node-id="276:4722"
    data-name="Pop Up Modal Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <div class="flex items-center gap-2 min-w-0">
        <button
          type="button"
          @click="handleBackToCaller"
          class="editor-drawer-close apple-press"
          :title="pick('Back', 'Kembali')"
          :aria-label="pick('Back', 'Kembali')"
        >
          <ArrowLeft class="w-[13.5px] h-[13.5px] stroke-[2]" />
        </button>
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('Pop-up Sheet', 'Pop-up') }}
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

    <!-- Single Scrollable Apple Disclosure Body (Zero Tabs) -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">
      <!-- 1. Content (Open by default) -->
      <InspectorSection :title="pick('Content', 'Konten')" :default-open="true">
      <!-- Header Copywriting (Title & Subtitle) -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <!-- Title Textarea -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Heading', 'Judul') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] h-auto items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-all">
            <textarea 
              v-model="modalTitle"
              rows="1"
              @input="handleTitleInput"
              :placeholder="pick('e.g. Select Arrival Date', 'mis. Pilih Tanggal Kedatangan')"
              class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 tracking-tight resize-none bg-transparent leading-[20px] overflow-hidden p-0 m-0"
            />
            <AiRefineButton
              :text="modalTitle"
              field-role="modal heading"
              widget-type="ModalOverlay"
              :sibling-context="modalSubtitle"
              :multiline="true"
              @apply="modalTitle = $event"
            />
          </div>
        </div>

        <!-- Subtitle Textarea -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Message', 'Isi Pesan') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] h-auto items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-all">
            <textarea 
              v-model="modalSubtitle"
              rows="2"
              @input="handleSubtitleInput"
              :placeholder="pick('e.g. Enter your email so we can resend your pass.', 'mis. Masukkan email agar kami kirim ulang tiket kamu.')"
              class="w-full pr-[30px] text-[12px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-none bg-transparent leading-[18px] overflow-hidden p-0 m-0"
            />
            <AiRefineButton
              :text="modalSubtitle"
              field-role="modal message"
              widget-type="ModalOverlay"
              :sibling-context="modalTitle"
              :multiline="true"
              @apply="modalSubtitle = $event"
            />
          </div>
        </div>
      </div>

      <!-- Variant-Specific Content Items -->
      <!-- Message + Field Configuration -->
      <div 
        v-if="currentVariant === 'message-field'" 
        class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full"
      >
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Input Field', 'Kolom Isian') }}
        </p>

        <!-- Field Input Type -->
        <div class="flex flex-col gap-[6px] w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 text-[12px] text-neutral-600">
              {{ pick('Input Type', 'Jenis Isian') }}
            </p>
            <InfoHint :text="pick('Choose how the pop-up checks the guest answer (Email, WhatsApp, or plain Text).', 'Pilih format pengecekan jawaban tamu (Email, WhatsApp, atau Teks biasa).')" />
          </div>
          <div class="flex gap-2">
            <button 
              type="button"
              v-for="fType in (['email', 'tel', 'text'] as const)"
              :key="fType"
              @click="setFieldType(fType)"
              :class="(fieldType === fType || (fType === 'tel' && (fieldType === 'whatsapp' || fieldType === 'phone'))) ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="flex-1 h-[34px] rounded-[8px] text-[12px] font-707 uppercase cursor-pointer"
            >
              {{ fType === 'tel' ? 'WhatsApp' : (fType === 'text' ? pick('Text', 'Teks') : 'Email') }}
            </button>
          </div>
        </div>

        <!-- Input Placeholder -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600">
            {{ pick('Placeholder Text', 'Teks Contoh') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="fieldPlaceholder"
              :placeholder="fieldType === 'tel' || fieldType === 'whatsapp' ? '81234567890' : (fieldType === 'text' ? pick('Your answer*', 'Jawaban kamu*') : 'Email*')"
              class="w-full pr-[28px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
            />
            <AiRefineButton
              :text="fieldPlaceholder"
              field-role="input placeholder"
              widget-type="Modal"
              :sibling-context="modalTitle"
              @apply="fieldPlaceholder = $event"
            />
          </div>
        </div>
      </div>

      <!-- Social Follow Gate Configuration -->
      <div
        v-if="currentVariant === 'social-follow-gate'"
        class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full"
      >
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Follow Gate Setup', 'Pengaturan Follow Gate') }}
        </p>

        <!-- Instagram / Social URL -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Social Profile URL', 'Link Profil Sosial Media') }}
          </p>
          <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input
              v-model="followUrl"
              placeholder="https://www.instagram.com/stanley.indonesia/"
              class="w-full text-[12px] font-mono text-black focus:outline-none placeholder:text-neutral-400"
            />
          </div>
        </div>

        <!-- Follow CTA Button Label -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Follow Button Text', 'Teks Tombol Follow') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input
              v-model="followButtonText"
              placeholder="FOLLOW @STANLEY.INDONESIA"
              class="w-full pr-[30px] text-[12.5px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase tracking-tight"
            />
            <AiRefineButton
              :text="followButtonText"
              field-role="follow button"
              widget-type="Modal"
              :sibling-context="modalTitle"
              @apply="followButtonText = $event"
            />
          </div>
        </div>

        <!-- Follow CTA Color -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Follow Button Color', 'Warna Tombol Follow') }}
          </p>
          <StudioColorPicker
            v-model="followButtonColor"
            default-color="#111111"
            :default-open="false"
          />
        </div>

        <!-- Checkbox Confirmation Label -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Confirmation Checkbox Label', 'Teks Kotak Centang Konfirmasi') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input
              v-model="followCheckboxLabel"
              placeholder="I followed Stanley Indonesia"
              class="w-full pr-[30px] text-[12.5px] font-707 text-black focus:outline-none placeholder:text-neutral-400"
            />
            <AiRefineButton
              :text="followCheckboxLabel"
              field-role="checkbox confirmation"
              widget-type="Modal"
              :sibling-context="followButtonText"
              @apply="followCheckboxLabel = $event"
            />
          </div>
        </div>

        <!-- Auto-Check On Return Switch -->
        <div class="flex items-center justify-between gap-3 w-full pt-1">
          <div class="flex flex-col min-w-0">
            <span class="font-707 text-[12px] font-medium text-black">
              {{ pick('Auto-check when returning', 'Centang otomatis saat kembali') }}
            </span>
            <span class="font-707 text-[10.5px] text-neutral-500 leading-[14px]">
              {{ pick('Ticks the box once the guest returns from Instagram.', 'Centang kotak otomatis setelah tamu balik dari Instagram.') }}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="autoCheckOnReturn"
            @click="autoCheckOnReturn = !autoCheckOnReturn"
            class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none"
            :class="{ 'is-on': autoCheckOnReturn }"
          >
            <span
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="autoCheckOnReturn ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <!-- Choice Options Configuration -->
      <div 
        v-if="currentVariant === 'choice-detailed' || currentVariant === 'choice-simple'" 
        class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full"
      >
        <!-- Selection Mode: Multiple vs Single -->
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Allow Picking', 'Mode Pilihan') }}
            </p>
            <InfoHint :text="pick('Let guests pick multiple options or just one.', 'Izinkan tamu memilih lebih dari satu opsi atau hanya satu.')" />
          </div>
          <div class="flex gap-[6px] items-center">
            <button 
              type="button"
              @click="allowMultiple = true"
              :class="allowMultiple ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="px-3 h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer"
            >
              {{ pick('Multiple', 'Banyak') }}
            </button>
            <button 
              type="button"
              @click="allowMultiple = false"
              :class="!allowMultiple ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="px-3 h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer"
            >
              {{ pick('Single', 'Satu') }}
            </button>
          </div>
        </div>

        <!-- Options Manager Section Header -->
        <div class="flex items-center justify-between w-full pt-1 border-t border-neutral-100">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Options ({count})', 'Pilihan ({count})', { count: options.length }) }}
          </p>
          <button 
            type="button"
            @click="addOption"
            class="apple-glass-btn px-2.5 h-[28px] rounded-[6px] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
          >
            <Plus class="size-3.5" />
            <span>{{ pick('Add Option', 'Tambah Pilihan') }}</span>
          </button>
        </div>

        <!-- Options List Items -->
        <div class="flex flex-col gap-3 w-full">
          <div 
            v-for="(opt, idx) in options" 
            :key="opt.id"
            class="p-3 bg-white border-[0.5px] border-[#d9d9d9] rounded-[8px] flex flex-col gap-2.5 shadow-sm relative group"
          >
            <div class="flex items-center gap-2 w-full">
              <span class="size-5 rounded-full bg-neutral-100 flex items-center justify-center font-mono text-[10px] text-neutral-500 font-bold shrink-0">
                {{ idx + 1 }}
              </span>

              <div class="relative border-[0.5px] border-[#ccc] focus-within:border-black rounded-[6px] px-2.5 h-[32px] flex items-center flex-1 bg-white transition-colors">
                <input 
                  v-model="opt.label" 
                  @input="handleOptionsUpdate"
                  :placeholder="currentVariant === 'choice-detailed' ? pick('Pass Option {n}', 'Pilihan Tiket {n}', { n: idx + 1 }) : pick('Option {n}', 'Pilihan {n}', { n: idx + 1 })"
                  class="w-full pr-[28px] font-707 text-[12px] font-medium text-black focus:outline-none placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="opt.label"
                  field-role="option label"
                  widget-type="Modal"
                  :sibling-context="modalTitle"
                  @apply="opt.label = $event; handleOptionsUpdate()"
                />
              </div>

              <!-- Pre-selected Toggle -->
              <button 
                type="button"
                @click="toggleOptionSelected(idx)"
                :class="opt.selected ? 'apple-glass-btn-dark' : 'apple-glass-btn opacity-75 hover:opacity-100'"
                class="size-[32px] rounded-[8px] flex items-center justify-center cursor-pointer transition-all shrink-0"
                :title="pick('Pre-selected by default', 'Pilih otomatis dari awal')"
              >
                <Check class="w-3.5 h-3.5 stroke-[2.5]" />
              </button>

              <!-- Delete Option -->
              <button 
                type="button" 
                @click="removeOption(idx)"
                :disabled="options.length <= 1"
                :class="options.length <= 1 ? 'opacity-30 cursor-not-allowed' : 'hover:text-red-600 hover:bg-red-50 text-neutral-400 cursor-pointer'"
                class="size-[32px] rounded-[6px] flex items-center justify-center transition-colors shrink-0"
                :title="pick('Remove option', 'Hapus pilihan')"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Detailed Choice: Date Picker Components -->
            <div v-if="currentVariant === 'choice-detailed'" class="flex flex-col gap-1.5 pl-7">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-707 font-medium text-neutral-600 flex items-center gap-1">
                  <Calendar class="w-3 h-3 text-neutral-400" />
                  <span>{{ pick('Date', 'Tanggal') }}</span>
                </span>
                <span class="text-[10px] font-mono text-neutral-400 font-medium">
                  {{ parseDateComponents(opt.sublabel).day }} {{ parseDateComponents(opt.sublabel).month }} {{ parseDateComponents(opt.sublabel).year }}
                </span>
              </div>
              
              <div class="grid grid-cols-3 gap-1.5 w-full">
                <div class="relative">
                  <select 
                    :value="parseDateComponents(opt.sublabel).day"
                    @change="updateOptionDate(idx, 'day', ($event.target as HTMLSelectElement).value)"
                    class="w-full h-[30px] px-2 appearance-none bg-white border-[0.5px] border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] font-medium text-black focus:outline-none cursor-pointer pr-5"
                  >
                    <option v-for="d in DAYS" :key="d" :value="d">{{ d }}</option>
                  </select>
                  <ChevronDown class="w-3 h-3 text-neutral-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div class="relative">
                  <select 
                    :value="parseDateComponents(opt.sublabel).month"
                    @change="updateOptionDate(idx, 'month', ($event.target as HTMLSelectElement).value)"
                    class="w-full h-[30px] px-2 appearance-none bg-white border-[0.5px] border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] font-medium text-black focus:outline-none cursor-pointer pr-5"
                  >
                    <option v-for="m in MONTHS" :key="m" :value="m">{{ m }}</option>
                  </select>
                  <ChevronDown class="w-3 h-3 text-neutral-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div class="relative">
                  <select 
                    :value="parseDateComponents(opt.sublabel).year"
                    @change="updateOptionDate(idx, 'year', ($event.target as HTMLSelectElement).value)"
                    class="w-full h-[30px] px-2 appearance-none bg-white border-[0.5px] border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] font-medium text-black focus:outline-none cursor-pointer pr-5"
                  >
                    <option v-for="y in YEARS" :key="y" :value="y">{{ y }}</option>
                  </select>
                  <ChevronDown class="w-3 h-3 text-neutral-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <!-- Detailed Choice: Description Textarea -->
            <div v-if="currentVariant === 'choice-detailed'" class="pl-7">
              <div class="relative">
                <textarea 
                  v-model="opt.description"
                  rows="2"
                  @input="handleOptionsUpdate"
                  :placeholder="pick('Event details...', 'Detail acara...')"
                  class="w-full pr-[28px] font-707 text-[11px] text-neutral-700 focus:outline-none border-[0.5px] border-[#ccc] focus:border-black rounded-[6px] p-1.5 resize-none leading-relaxed bg-white"
                />
                <AiRefineButton
                  :text="opt.description"
                  field-role="option description"
                  widget-type="Modal"
                  :sibling-context="opt.label"
                  :multiline="true"
                  @apply="opt.description = $event; handleOptionsUpdate()"
                />
              </div>
            </div>

            <!-- Simple Choice: Right Sublabel -->
            <div v-if="currentVariant === 'choice-simple'" class="pl-7">
              <div class="flex items-center justify-between mb-1">
                <span class="text-[11px] font-707 text-neutral-500 inline-flex items-center gap-1">
                  <span>{{ pick('Side Note', 'Catatan Samping') }}</span>
                  <InfoHint :text="pick('Short detail shown on the right side of this row (e.g. location or date).', 'Info singkat yang muncul di sisi kanan baris ini (mis. lokasi atau tanggal).')" />
                </span>
              </div>
              <div class="relative border-[0.5px] border-[#ccc] focus-within:border-black rounded-[6px] px-2.5 h-[30px] flex items-center bg-white">
                <input 
                  v-model="opt.sublabel" 
                  @input="handleOptionsUpdate"
                  :placeholder="pick('e.g. Jakarta / 2 Sept', 'mis. Jakarta / 2 Sept')"
                  class="w-full pr-[28px] font-707 text-[11px] font-medium text-black focus:outline-none placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="opt.sublabel"
                  field-role="side note"
                  widget-type="Modal"
                  :sibling-context="opt.label"
                  @apply="opt.sublabel = $event; handleOptionsUpdate()"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Add Option Button -->
        <button 
          type="button"
          @click="addOption"
          class="w-full h-[36px] rounded-[8px] border-[0.5px] border-dashed border-[#aaa] hover:border-black text-neutral-600 hover:text-black font-707 text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer bg-white/50 mt-1"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>{{ pick('Add Option', 'Tambah Pilihan') }}</span>
        </button>
      </div>

      <!-- Image Matrix Configuration -->
      <div 
        v-if="currentVariant === 'image-matrix'" 
        class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full"
      >
        <div class="flex items-center justify-between w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Photo Grid', 'Grid Foto') }}
          </p>
          <span class="text-[11px] text-neutral-400 font-mono">{{ pick('4 Slots', '4 Slot') }}</span>
        </div>

        <div class="grid grid-cols-2 gap-3 w-full">
          <div 
            v-for="(slot, sIdx) in imageSlots" 
            :key="slot.id"
            class="flex flex-col gap-1.5 p-2 bg-white border-[0.5px] border-neutral-200 rounded-[8px]"
          >
            <div class="aspect-[3/4] bg-[#ededed] rounded-[6px] overflow-hidden relative group flex items-center justify-center border-[0.5px] border-black/5">
              <img 
                v-if="slot.url" 
                :src="sizedUrl(slot.url, 320)" 
                class="w-full h-full object-cover" 
                :alt="pick('Slot {n}', 'Slot {n}', { n: sIdx + 1 })" 
              />
              <div v-else class="size-6 text-neutral-400">
                <svg viewBox="0 0 94 94" fill="none" class="size-full stroke-current">
                  <path d="M70.0242 83.1312H20.0926C18.868 83.1338 17.655 82.8946 16.5232 82.4273C15.3913 81.96 14.3628 81.2738 13.4968 80.4081C12.6307 79.5424 11.9441 78.5143 11.4763 77.3826C11.0086 76.2509 10.7688 75.038 10.7709 73.8135V23.9602" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M77.1348 10.8668H32.947C29.5812 10.8668 26.8527 13.5953 26.8527 16.9611V61.149C26.8527 64.5148 29.5812 67.2433 32.947 67.2433H77.1348C80.5006 67.2433 83.2292 64.5148 83.2292 61.149V16.9611C83.2292 13.5953 80.5006 10.8668 77.1348 10.8668Z" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M34.6312 55.2544H74.8554L61.0061 37.7802L51.939 49.4029L45.594 42.0669L34.6312 55.2544Z" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              
              <button 
                type="button"
                @click="openGalleryForSlot(slot.id)"
                class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[11px] font-medium transition-opacity cursor-pointer"
              >
                {{ pick('Change', 'Ganti') }}
              </button>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-[10px] font-mono text-neutral-500">{{ pick('Slot {n}', 'Slot {n}', { n: sIdx + 1 }) }}</span>
              <label class="flex items-center gap-1 text-[10px] text-neutral-600 cursor-pointer">
                <input 
                  type="checkbox" 
                  :checked="slot.selected" 
                  @change="toggleSlotSelected(sIdx)"
                  class="accent-black rounded scale-90"
                />
                {{ pick('Selected', 'Dipilih') }}
              </label>
            </div>
          </div>
        </div>
      </div>
      </InspectorSection>

      <!-- 2. Modal Variant Presets -->
      <InspectorSection :title="pick('Pop-up Style', 'Tipe Pop-up')" :summary="currentVariantLabel">
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
        <div class="flex items-center justify-between w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Choose Style', 'Pilih Gaya') }}
          </p>
          <span class="font-707 text-[11px] text-neutral-400">
            {{ pick('6 Styles', '6 Gaya') }}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-2 w-full">
          <button 
            type="button"
            v-for="v in modalVariants" 
            :key="v.id"
            @click="selectVariant(v.id)"
            :class="currentVariant === v.id ? 'apple-glass-btn-dark font-medium shadow-sm border-black' : 'apple-glass-btn'"
            class="flex items-center justify-start gap-2.5 px-3 py-2.5 rounded-[8px] text-left transition-all cursor-pointer"
          >
            <component :is="v.icon" class="size-4 shrink-0" />
            <div class="flex flex-col min-w-0 gap-0.5">
              <span class="font-707 text-[12px] leading-[15px]">{{ v.label }}</span>
              <span class="text-[10px] opacity-70 leading-[13px]">{{ v.desc }}</span>
            </div>
          </button>
        </div>
      </div>
      </InspectorSection>

      <!-- 3. Action CTA & Rules -->
      <InspectorSection :title="pick('Buttons & Behavior', 'Tombol & Perilaku')">
      <!-- Button Layout Mode (Single vs Dual — Message / Alert variant) -->
      <div
        v-if="currentVariant === 'message-alert'"
        class="content-stretch flex flex-col gap-[12px] items-start p-[24px] pb-[18px] shrink-0 w-full border-b border-[#f0f0f0]"
      >
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Buttons', 'Jumlah Tombol') }}
            </p>
            <InfoHint :text="pick('Show one button or two separate buttons (like Confirm / Cancel).', 'Tampilkan satu tombol atau dua tombol terpisah (mis. Lanjut / Batal).')" />
          </div>
          <div class="flex gap-[6px] items-center">
            <button
              type="button"
              @click="buttonLayout = 'single'"
              :class="buttonLayout === 'single' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="px-3 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer transition-all"
            >
              {{ pick('One', 'Satu') }}
            </button>
            <button
              type="button"
              @click="buttonLayout = 'dual'"
              :class="buttonLayout === 'dual' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="px-3 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer transition-all"
            >
              {{ pick('Two', 'Dua') }}
            </button>
          </div>
        </div>

        <!-- Dual Button Orientation (Side by Side vs Stacked) -->
        <div v-if="isDualMessageAlert" class="flex items-center justify-between w-full pt-2 border-t border-black/5">
          <p class="font-707 font-medium text-[12px] text-neutral-800">
            {{ pick('Layout', 'Susunan') }}
          </p>
          <div class="flex gap-[6px] items-center">
            <button
              type="button"
              @click="dualOrientation = 'horizontal'"
              :class="dualOrientation === 'horizontal' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] cursor-pointer transition-all"
            >
              {{ pick('Side by Side', 'Berdampingan') }}
            </button>
            <button
              type="button"
              @click="dualOrientation = 'vertical'"
              :class="dualOrientation === 'vertical' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] cursor-pointer transition-all"
            >
              {{ pick('Stacked', 'Bertumpuk') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Action Button 1 CTA Setup -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{
            currentVariant === 'social-follow-gate'
              ? pick('Continue Button (Unlocked After Follow)', 'Tombol Lanjut (Aktif Setelah Follow)')
              : (isDualMessageAlert ? pick('Primary Button', 'Tombol Utama') : pick('Button', 'Tombol'))
          }}
        </p>

        <!-- Button 1 Label -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Button Label', 'Label Tombol') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="buttonText"
              :placeholder="isDualMessageAlert ? pick('e.g. Confirm', 'mis. Lanjut') : pick('e.g. Done', 'mis. Selesai')"
              class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 tracking-tight"
            />
            <AiRefineButton
              :text="buttonText"
              field-role="primary button"
              widget-type="Modal"
              :sibling-context="modalTitle"
              @apply="buttonText = $event"
            />
          </div>
        </div>

        <!-- Button 1 Style (Dual Message/Alert Mode) -->
        <div v-if="isDualMessageAlert" class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Style', 'Warna') }}
          </p>
          <div class="grid grid-cols-3 gap-1.5 w-full">
            <button
              type="button"
              v-for="st in primaryStyleOptions"
              :key="'p_' + st.value"
              @click="buttonVariant = st.value"
              :class="buttonVariant === st.value ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="h-[32px] rounded-[8px] text-[11px] font-707 flex items-center justify-center cursor-pointer transition-all"
            >
              {{ st.label }}
            </button>
          </div>
        </div>

        <!-- Button 1 Action -->
        <div class="flex flex-col gap-[6px] w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 text-[12px] text-neutral-600 font-medium">
              {{ pick('When Tapped', 'Saat Ditekan') }}
            </p>
            <InfoHint :text="pick('What happens when a guest taps this button.', 'Aksi yang terjadi saat tamu menekan tombol ini.')" />
          </div>
          <div class="grid grid-cols-3 gap-1.5 w-full">
            <button 
              type="button"
              v-for="act in primaryActionOptions"
              :key="act.value"
              @click="buttonAction = act.value"
              :class="buttonAction === act.value ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="h-[34px] rounded-[8px] text-[11px] font-707 flex items-center justify-center text-center px-1 cursor-pointer transition-all"
            >
              {{ act.label }}
            </button>
          </div>
        </div>

        <!-- Target Page selector if Go to Page is selected -->
        <div v-if="buttonAction === 'next_page'" class="flex flex-col gap-[6px] w-full animate-in fade-in duration-150">
          <div class="flex items-center gap-1.5">
            <p class="font-707 text-[12px] text-neutral-600 font-medium">
              {{ pick('Destination Page', 'Halaman Tujuan') }}
            </p>
            <InfoHint :text="pick('Choose which page opens after this button is tapped.', 'Pilih halaman yang dibuka setelah tombol ini ditekan.')" />
          </div>
          <div class="relative" ref="modalTargetPageBtnRef">
            <button
              type="button"
              @click="isModalTargetPageDropdownOpen = !isModalTargetPageDropdownOpen"
              class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer text-left"
            >
              <span class="font-707 text-[12.5px] text-black truncate">{{ selectedModalTargetPageLabel }}</span>
              <ChevronDown 
                class="size-[14px] text-black transition-transform duration-200 shrink-0 ml-1.5" 
                :class="isModalTargetPageDropdownOpen ? 'rotate-180' : ''"
              />
            </button>
            <Teleport to="body">
              <div 
                v-if="isModalTargetPageDropdownOpen" 
                ref="modalTargetPageMenuRef"
                :style="modalTargetPagePopoverStyle"
                class="editor-glass-popover rounded-[12px] py-1 z-50 flex flex-col overflow-y-auto animate-in fade-in duration-150 select-none"
              >
                <button
                  type="button"
                  @click="selectModalTargetPage('')"
                  class="flex items-center justify-between px-[14px] py-[8px] text-left hover:bg-black/5 transition-colors cursor-pointer"
                  :class="!buttonTargetPageId ? 'font-medium text-black bg-black/5' : 'text-neutral-700'"
                >
                  <span class="font-707 text-[12.5px]">{{ pick('Next Page (Default)', 'Halaman Berikutnya (Otomatis)') }}</span>
                  <Check v-if="!buttonTargetPageId" class="size-[14px] text-black" />
                </button>
                <button
                  v-for="p in funnelTargetPages"
                  :key="p.id"
                  type="button"
                  :disabled="p.isCurrent"
                  @click="selectModalTargetPage(p.id)"
                  class="flex items-center justify-between px-[14px] py-[8px] text-left transition-colors"
                  :class="[
                    p.isCurrent ? 'opacity-40 cursor-not-allowed text-neutral-400' : 'hover:bg-black/5 cursor-pointer',
                    buttonTargetPageId === p.id ? 'font-medium text-black bg-black/5' : 'text-neutral-700'
                  ]"
                >
                  <span class="font-707 text-[12.5px] truncate pr-2">{{ p.label }}<span v-if="p.isCurrent">{{ pick(' (Current)', ' (Saat ini)') }}</span></span>
                  <Check v-if="buttonTargetPageId === p.id" class="size-[14px] text-black shrink-0" />
                </button>
              </div>
            </Teleport>
          </div>
        </div>

        <!-- External URL input if Link is active -->
        <div v-if="buttonAction === 'link'" class="flex flex-col gap-[6px] w-full animate-in fade-in duration-150">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Link URL', 'Alamat Link') }}
          </p>
          <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="buttonUrl" 
              placeholder="https://..." 
              class="w-full text-[12px] font-707 text-black focus:outline-none placeholder:text-neutral-400 font-mono"
            />
          </div>
          <label class="flex items-center gap-2 text-[11px] font-707 text-neutral-600 cursor-pointer pt-1">
            <input 
              type="checkbox" 
              v-model="buttonOpenInNewTab" 
              class="rounded accent-black scale-95"
            />
            <span>{{ pick('Open in new tab', 'Buka di tab baru') }}</span>
          </label>
        </div>
      </div>

      <!-- Action Button 2 CTA Setup (Dual Message/Alert Mode Only) -->
      <div
        v-if="isDualMessageAlert"
        class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0] animate-in fade-in duration-150"
      >
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Secondary Button', 'Tombol Kedua') }}
        </p>

        <!-- Button 2 Label -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Button Label', 'Label Tombol') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="secondaryButtonText"
              :placeholder="pick('e.g. Cancel', 'mis. Batal')"
              class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 tracking-tight"
            />
            <AiRefineButton
              :text="secondaryButtonText"
              field-role="secondary button"
              widget-type="Modal"
              :sibling-context="buttonText || modalTitle"
              @apply="secondaryButtonText = $event"
            />
          </div>
        </div>

        <!-- Button 2 Style -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Style', 'Warna') }}
          </p>
          <div class="grid grid-cols-3 gap-1.5 w-full">
            <button
              type="button"
              v-for="st in secondaryStyleOptions"
              :key="'s_' + st.value"
              @click="secondaryButtonVariant = st.value"
              :class="secondaryButtonVariant === st.value ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="h-[32px] rounded-[8px] text-[11px] font-707 flex items-center justify-center cursor-pointer transition-all"
            >
              {{ st.label }}
            </button>
          </div>
        </div>

        <!-- Button 2 Action -->
        <div class="flex flex-col gap-[6px] w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 text-[12px] text-neutral-600 font-medium">
              {{ pick('When Tapped', 'Saat Ditekan') }}
            </p>
            <InfoHint :text="pick('Separate action when a guest taps the second button.', 'Aksi terpisah saat tamu menekan tombol kedua.')" />
          </div>
          <div class="grid grid-cols-3 gap-1.5 w-full">
            <button 
              type="button"
              v-for="act in secondaryActionOptions"
              :key="'sec_' + act.value"
              @click="secondaryButtonAction = act.value"
              :class="secondaryButtonAction === act.value ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="h-[34px] rounded-[8px] text-[11px] font-707 flex items-center justify-center text-center px-1 cursor-pointer transition-all"
            >
              {{ act.label }}
            </button>
          </div>
        </div>

        <!-- Target Page selector if Button 2 Go to Page is selected -->
        <div v-if="secondaryButtonAction === 'next_page'" class="flex flex-col gap-[6px] w-full animate-in fade-in duration-150">
          <div class="flex items-center gap-1.5">
            <p class="font-707 text-[12px] text-neutral-600 font-medium">
              {{ pick('Destination Page', 'Halaman Tujuan') }}
            </p>
            <InfoHint :text="pick('Choose which page opens when the second button is tapped.', 'Pilih halaman yang dibuka saat tombol kedua ditekan.')" />
          </div>
          <div class="relative" ref="secondaryTargetPageBtnRef">
            <button
              type="button"
              @click="isSecondaryTargetPageDropdownOpen = !isSecondaryTargetPageDropdownOpen"
              class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer text-left"
            >
              <span class="font-707 text-[12.5px] text-black truncate">{{ selectedSecondaryTargetPageLabel }}</span>
              <ChevronDown 
                class="size-[14px] text-black transition-transform duration-200 shrink-0 ml-1.5" 
                :class="isSecondaryTargetPageDropdownOpen ? 'rotate-180' : ''"
              />
            </button>
            <Teleport to="body">
              <div 
                v-if="isSecondaryTargetPageDropdownOpen" 
                ref="secondaryTargetPageMenuRef"
                :style="secondaryTargetPagePopoverStyle"
                class="editor-glass-popover rounded-[12px] py-1 z-50 flex flex-col overflow-y-auto animate-in fade-in duration-150 select-none"
              >
                <button
                  type="button"
                  @click="selectSecondaryTargetPage('')"
                  class="flex items-center justify-between px-[14px] py-[8px] text-left hover:bg-black/5 transition-colors cursor-pointer"
                  :class="!secondaryButtonTargetPageId ? 'font-medium text-black bg-black/5' : 'text-neutral-700'"
                >
                  <span class="font-707 text-[12.5px]">{{ pick('Next Page (Default)', 'Halaman Berikutnya (Otomatis)') }}</span>
                  <Check v-if="!secondaryButtonTargetPageId" class="size-[14px] text-black" />
                </button>
                <button
                  v-for="p in funnelTargetPages"
                  :key="'sec_p_' + p.id"
                  type="button"
                  :disabled="p.isCurrent"
                  @click="selectSecondaryTargetPage(p.id)"
                  class="flex items-center justify-between px-[14px] py-[8px] text-left transition-colors"
                  :class="[
                    p.isCurrent ? 'opacity-40 cursor-not-allowed text-neutral-400' : 'hover:bg-black/5 cursor-pointer',
                    secondaryButtonTargetPageId === p.id ? 'font-medium text-black bg-black/5' : 'text-neutral-700'
                  ]"
                >
                  <span class="font-707 text-[12.5px] truncate pr-2">{{ p.label }}<span v-if="p.isCurrent">{{ pick(' (Current)', ' (Saat ini)') }}</span></span>
                  <Check v-if="secondaryButtonTargetPageId === p.id" class="size-[14px] text-black shrink-0" />
                </button>
              </div>
            </Teleport>
          </div>
        </div>

        <!-- External URL input if Button 2 Link is active -->
        <div v-if="secondaryButtonAction === 'link'" class="flex flex-col gap-[6px] w-full animate-in fade-in duration-150">
          <p class="font-707 text-[12px] text-neutral-600 font-medium">
            {{ pick('Link URL', 'Alamat Link') }}
          </p>
          <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="secondaryButtonUrl" 
              placeholder="https://..." 
              class="w-full text-[12px] font-707 text-black focus:outline-none placeholder:text-neutral-400 font-mono"
            />
          </div>
          <label class="flex items-center gap-2 text-[11px] font-707 text-neutral-600 cursor-pointer pt-1">
            <input 
              type="checkbox" 
              v-model="secondaryButtonOpenInNewTab" 
              class="rounded accent-black scale-95"
            />
            <span>{{ pick('Open in new tab', 'Buka di tab baru') }}</span>
          </label>
        </div>
      </div>

      <!-- Modal Dismiss Behavior -->
      <div class="content-stretch flex items-center justify-between p-[24px] shrink-0 w-full">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Close When Tapping Outside', 'Tutup Saat Tap di Luar') }}
          </p>
          <InfoHint :text="pick('Close the pop-up when guests tap the dim area outside it.', 'Tutup pop-up saat tamu mengetuk area luar pop-up.')" />
        </div>
        <button 
          type="button"
          role="switch"
          :aria-checked="dismissible"
          @click="dismissible = !dismissible"
          class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
          :class="{ 'is-on': dismissible }"
          :title="pick('Toggle close on outside tap', 'Aktifkan/matikan tutup saat tap di luar')"
        >
          <span 
            class="apple-glass-switch-thumb h-[17px] w-[17px]"
            :class="dismissible ? 'translate-x-[18px]' : 'translate-x-0'"
          />
        </button>
      </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { sizedUrl } from '../../services/responsiveImage.ts';
import { ref, computed } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import type { ModalVariant, ModalOption, ModalImageSlot, ModalButtonAction, ModalButtonLayout, ModalButtonStyle } from '../../types/editor.ts';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import StudioColorPicker from '../common/StudioColorPicker.vue';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import { getFunnelTargetPages, DEFAULT_CHOICE_ROUTE_MODAL_PROPS } from './ctaActions.ts';
import { 
  X,
  Bell, 
  TextCursorInput, 
  ListOrdered, 
  ListFilter, 
  LayoutGrid, 
  AtSign,
  Plus, 
  Trash2,
  ArrowLeft,
  Check,
  Calendar,
  ChevronDown
} from 'lucide-vue-next';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const YEARS = ['2026', '2027', '2028', '2029', '2030'];

function parseDateComponents(dateStr?: string) {
  const parts = (dateStr || '24 Oct 2026').trim().split(/\s+/);
  const day = parts[0] ? parts[0].padStart(2, '0') : '24';
  const month = parts[1] || 'Oct';
  const year = parts[2] || '2026';
  return {
    day: DAYS.includes(day) ? day : '24',
    month: MONTHS.includes(month) ? month : 'Oct',
    year: YEARS.includes(year) ? year : '2026'
  };
}

function updateOptionDate(index: number, part: 'day' | 'month' | 'year', val: string) {
  const currentOptions = [...(options.value || [])];
  if (!currentOptions[index]) return;
  const parsed = parseDateComponents(currentOptions[index].sublabel);
  parsed[part] = val;
  currentOptions[index] = {
    ...currentOptions[index],
    sublabel: `${parsed.day} ${parsed.month} ${parsed.year}`
  };
  updateModalData({ options: currentOptions });
}

const editorStore = useEditorStore();
const { pick } = useI18n();
const sidebarRef = ref<HTMLElement | null>(null);

const currentWidget = computed(() => {
  const selected = editorStore.currentPage.widget_tree.find(w => w.id === editorStore.selectedWidgetId);
  if (selected && selected.type === 'MultipleChoice' && editorStore.activeChoiceModalOptionId) {
    return selected;
  }
  if (selected && (selected.type === 'ActionButton' || selected.type === 'HeroDrop' || selected.type === 'ModalOverlay' || selected.type === 'GuestEPass' || selected.type === 'LiveQueuePass')) {
    return selected;
  }
  return editorStore.currentPage.widget_tree.find(w => w.type === 'ActionButton' && w.props?.actionType === 'modal') || selected || null;
});

const targetModalData = computed(() => {
  if (!currentWidget.value) return {};
  if (currentWidget.value.type === 'MultipleChoice' && editorStore.activeChoiceModalOptionId) {
    const opts = (currentWidget.value.props?.options || []) as any[];
    const opt = opts.find((o: any) => o.id === editorStore.activeChoiceModalOptionId);
    return {
      ...DEFAULT_CHOICE_ROUTE_MODAL_PROPS,
      ...(opt?.routeModalProps || {})
    };
  }
  if (currentWidget.value.props.noticeModalProps) {
    return currentWidget.value.props.noticeModalProps;
  }
  const modalKey = editorStore.activeModalKey === 'secondaryModalProps' ? 'secondaryModalProps' : 'modalProps';
  if (currentWidget.value.props[modalKey]) {
    return currentWidget.value.props[modalKey];
  }
  if (currentWidget.value.props.modalProps) {
    return currentWidget.value.props.modalProps;
  }
  return currentWidget.value.props;
});

function updateModalData(propsToUpdate: Record<string, any>) {
  if (!currentWidget.value) return;
  if (currentWidget.value.type === 'MultipleChoice' && editorStore.activeChoiceModalOptionId) {
    const opts = [...((currentWidget.value.props?.options || []) as any[])];
    const idx = opts.findIndex((o: any) => o.id === editorStore.activeChoiceModalOptionId);
    if (idx >= 0) {
      const existing = opts[idx].routeModalProps || { ...DEFAULT_CHOICE_ROUTE_MODAL_PROPS };
      opts[idx] = {
        ...opts[idx],
        routeAction: 'modal',
        routeModalProps: { ...existing, ...propsToUpdate }
      };
      editorStore.updateWidgetProps(currentWidget.value.id, { options: opts });
    }
    return;
  }
  if (currentWidget.value.type === 'ActionButton' || currentWidget.value.type === 'HeroDrop') {
    const modalKey = editorStore.activeModalKey === 'secondaryModalProps' ? 'secondaryModalProps' : 'modalProps';
    const existing = currentWidget.value.props[modalKey] || {};
    editorStore.updateWidgetProps(currentWidget.value.id, {
      [modalKey]: { ...existing, ...propsToUpdate }
    });
  } else if (currentWidget.value.type === 'GuestEPass' || currentWidget.value.type === 'LiveQueuePass') {
    if (currentWidget.value.props.noticeModalProps) {
      const existing = currentWidget.value.props.noticeModalProps || {};
      editorStore.updateWidgetProps(currentWidget.value.id, {
        noticeModalProps: { ...existing, ...propsToUpdate }
      });
    } else {
      const existing = currentWidget.value.props.modalProps || {};
      editorStore.updateWidgetProps(currentWidget.value.id, {
        modalProps: { ...existing, ...propsToUpdate }
      });
    }
  } else {
    editorStore.updateWidgetProps(currentWidget.value.id, propsToUpdate);
  }
}

const modalVariants = computed(() => [
  { id: 'message-alert' as ModalVariant, label: pick('Notice / Alert', 'Pesan / Info'), desc: pick('Simple message', 'Pesan singkat'), icon: Bell },
  { id: 'message-field' as ModalVariant, label: pick('Message + Input', 'Pesan + Isian'), desc: pick('Ask for an answer', 'Minta jawaban tamu'), icon: TextCursorInput },
  { id: 'social-follow-gate' as ModalVariant, label: pick('Follow Gate', 'Follow Gate'), desc: pick('Follow to continue', 'Wajib follow sosmed'), icon: AtSign },
  { id: 'choice-detailed' as ModalVariant, label: pick('Detailed List', 'Pilihan Lengkap'), desc: pick('With date & notes', 'Dengan tanggal & info'), icon: ListOrdered },
  { id: 'choice-simple' as ModalVariant, label: pick('Simple List', 'Pilihan Ringkas'), desc: pick('Title & side note', 'Judul & catatan singkat'), icon: ListFilter },
  { id: 'image-matrix' as ModalVariant, label: pick('Photo Grid', 'Grid Foto'), desc: pick('4-photo picker', 'Pilihan 4 foto'), icon: LayoutGrid }
]);

const currentVariant = computed<ModalVariant>({
  get: () => targetModalData.value.variant || 'message-alert',
  set: (val) => {
    updateModalData({ variant: val });
  }
});

const currentVariantLabel = computed(() => {
  const match = modalVariants.value.find(v => v.id === currentVariant.value);
  return match ? match.label : currentVariant.value;
});

const primaryStyleOptions = computed(() => [
  { label: pick('Black', 'Hitam'), value: 'black' as const },
  { label: pick('White', 'Putih'), value: 'white' as const },
  { label: pick('Outline', 'Garis'), value: 'ghost' as const }
]);

const secondaryStyleOptions = computed(() => [
  { label: pick('Outline', 'Garis'), value: 'ghost' as const },
  { label: pick('White', 'Putih'), value: 'white' as const },
  { label: pick('Black', 'Hitam'), value: 'black' as const }
]);

const primaryActionOptions = computed(() => [
  { label: currentVariant.value === 'message-alert' ? pick('Close', 'Tutup') : pick('Submit', 'Kirim'), value: 'submit-close' as const },
  { label: pick('Go to Page', 'Ke Halaman'), value: 'next_page' as const },
  { label: pick('Open Link', 'Buka Link'), value: 'link' as const }
]);

const secondaryActionOptions = computed(() => [
  { label: pick('Close', 'Tutup'), value: 'submit-close' as const },
  { label: pick('Go to Page', 'Ke Halaman'), value: 'next_page' as const },
  { label: pick('Open Link', 'Buka Link'), value: 'link' as const }
]);

const followUrl = computed({
  get: () => targetModalData.value.followUrl || 'https://www.instagram.com/',
  set: (val: string) => {
    updateModalData({ followUrl: val });
  }
});

const followButtonText = computed({
  get: () => targetModalData.value.followButtonText || 'FOLLOW @BRAND',
  set: (val: string) => {
    updateModalData({ followButtonText: val });
  }
});

const followButtonColor = computed({
  get: () => targetModalData.value.followButtonColor || '#111111',
  set: (val: string) => {
    updateModalData({ followButtonColor: val });
  }
});

const followCheckboxLabel = computed({
  get: () => targetModalData.value.followCheckboxLabel || 'I have followed on Instagram',
  set: (val: string) => {
    updateModalData({ followCheckboxLabel: val });
  }
});

const autoCheckOnReturn = computed({
  get: () => targetModalData.value.autoCheckOnReturn ?? true,
  set: (val: boolean) => {
    updateModalData({ autoCheckOnReturn: val });
  }
});

const modalTitle = computed({
  get: () => targetModalData.value.title || '',
  set: (val: string) => {
    updateModalData({ title: val });
  }
});

const modalSubtitle = computed({
  get: () => targetModalData.value.subtitle || '',
  set: (val: string) => {
    updateModalData({ subtitle: val });
  }
});

const allowMultiple = computed({
  get: () => targetModalData.value.allowMultiple ?? true,
  set: (val: boolean) => {
    updateModalData({ allowMultiple: val });
  }
});

const fieldPlaceholder = computed({
  get: () => targetModalData.value.fieldPlaceholder || 'Email*',
  set: (val: string) => {
    updateModalData({ fieldPlaceholder: val });
  }
});

const fieldType = computed({
  get: () => targetModalData.value.fieldType || 'email',
  set: (val: string) => {
    updateModalData({ fieldType: val });
  }
});

function setFieldType(val: 'email' | 'tel' | 'text') {
  fieldType.value = val;
  const currentPlaceholder = (fieldPlaceholder.value || '').trim();
  if (
    !currentPlaceholder || 
    currentPlaceholder.toLowerCase().includes('email') || 
    currentPlaceholder.toLowerCase().includes('whatsapp') || 
    currentPlaceholder.toLowerCase().includes('text') || 
    currentPlaceholder === '81234567890' ||
    currentPlaceholder === 'Email*' ||
    currentPlaceholder === 'Text*'
  ) {
    if (val === 'tel') {
      fieldPlaceholder.value = '81234567890';
    } else if (val === 'text') {
      fieldPlaceholder.value = 'Text*';
    } else {
      fieldPlaceholder.value = 'Email*';
    }
  }
}

const buttonLayout = computed<ModalButtonLayout>({
  get: () => (targetModalData.value.buttonLayout === 'dual' ? 'dual' : 'single'),
  set: (val: ModalButtonLayout) => {
    if (val === 'dual') {
      updateModalData({
        buttonLayout: 'dual',
        dualOrientation: targetModalData.value.dualOrientation || 'horizontal',
        buttonVariant: targetModalData.value.buttonVariant || 'black',
        secondaryButtonText: targetModalData.value.secondaryButtonText || 'Cancel',
        secondaryButtonVariant: targetModalData.value.secondaryButtonVariant || 'ghost',
        secondaryButtonAction: targetModalData.value.secondaryButtonAction || 'submit-close',
        secondaryButtonOpenInNewTab: targetModalData.value.secondaryButtonOpenInNewTab ?? true
      });
    } else {
      updateModalData({ buttonLayout: 'single' });
    }
  }
});

const isDualMessageAlert = computed(() => {
  return currentVariant.value === 'message-alert' && buttonLayout.value === 'dual';
});

const dualOrientation = computed<'horizontal' | 'vertical'>({
  get: () => (targetModalData.value.dualOrientation === 'vertical' ? 'vertical' : 'horizontal'),
  set: (val) => {
    updateModalData({ dualOrientation: val });
  }
});

const buttonText = computed({
  get: () => targetModalData.value.buttonText || 'DONE',
  set: (val: string) => {
    updateModalData({ buttonText: val });
  }
});

const buttonVariant = computed<ModalButtonStyle>({
  get: () => (targetModalData.value.buttonVariant as ModalButtonStyle) || 'black',
  set: (val) => {
    updateModalData({ buttonVariant: val });
  }
});

const buttonAction = computed<ModalButtonAction>({
  get: () => targetModalData.value.buttonAction || 'submit-close',
  set: (val) => {
    updateModalData({ buttonAction: val });
  }
});

const buttonUrl = computed({
  get: () => targetModalData.value.buttonUrl || '',
  set: (val: string) => {
    updateModalData({ buttonUrl: val });
  }
});

const buttonOpenInNewTab = computed({
  get: () => targetModalData.value.buttonOpenInNewTab ?? true,
  set: (val: boolean) => {
    updateModalData({ buttonOpenInNewTab: val });
  }
});

const isModalTargetPageDropdownOpen = ref(false);
const modalTargetPageBtnRef = ref<HTMLElement | null>(null);
const { style: modalTargetPagePopoverStyle, menuRef: modalTargetPageMenuRef } = useModalPopover(modalTargetPageBtnRef, isModalTargetPageDropdownOpen, { matchWidth: true });

const funnelTargetPages = computed(() => {
  return getFunnelTargetPages(editorStore.pages, editorStore.currentPage?.id);
});

const buttonTargetPageId = computed({
  get: () => targetModalData.value.buttonTargetPageId || '',
  set: (val: string) => {
    updateModalData({ buttonTargetPageId: val });
  }
});

const selectedModalTargetPageLabel = computed(() => {
  if (!buttonTargetPageId.value) return pick('Next Page (Default)', 'Halaman Berikutnya (Otomatis)');
  const match = funnelTargetPages.value.find(p => p.id === buttonTargetPageId.value);
  return match ? match.label : pick('Next Page (Default)', 'Halaman Berikutnya (Otomatis)');
});

function selectModalTargetPage(id: string) {
  buttonTargetPageId.value = id;
  isModalTargetPageDropdownOpen.value = false;
}

// Button 2 (Secondary) — independent label, style, and action for Message/Alert dual mode
const secondaryButtonText = computed({
  get: () => targetModalData.value.secondaryButtonText ?? 'Cancel',
  set: (val: string) => {
    updateModalData({ secondaryButtonText: val });
  }
});

const secondaryButtonVariant = computed<ModalButtonStyle>({
  get: () => (targetModalData.value.secondaryButtonVariant as ModalButtonStyle) || 'ghost',
  set: (val) => {
    updateModalData({ secondaryButtonVariant: val });
  }
});

const secondaryButtonAction = computed<ModalButtonAction>({
  get: () => targetModalData.value.secondaryButtonAction || 'submit-close',
  set: (val) => {
    updateModalData({ secondaryButtonAction: val });
  }
});

const secondaryButtonUrl = computed({
  get: () => targetModalData.value.secondaryButtonUrl || '',
  set: (val: string) => {
    updateModalData({ secondaryButtonUrl: val });
  }
});

const secondaryButtonOpenInNewTab = computed({
  get: () => targetModalData.value.secondaryButtonOpenInNewTab ?? true,
  set: (val: boolean) => {
    updateModalData({ secondaryButtonOpenInNewTab: val });
  }
});

const isSecondaryTargetPageDropdownOpen = ref(false);
const secondaryTargetPageBtnRef = ref<HTMLElement | null>(null);
const { style: secondaryTargetPagePopoverStyle, menuRef: secondaryTargetPageMenuRef } = useModalPopover(secondaryTargetPageBtnRef, isSecondaryTargetPageDropdownOpen, { matchWidth: true });

const secondaryButtonTargetPageId = computed({
  get: () => targetModalData.value.secondaryButtonTargetPageId || '',
  set: (val: string) => {
    updateModalData({ secondaryButtonTargetPageId: val });
  }
});

const selectedSecondaryTargetPageLabel = computed(() => {
  if (!secondaryButtonTargetPageId.value) return pick('Next Page (Default)', 'Halaman Berikutnya (Otomatis)');
  const match = funnelTargetPages.value.find(p => p.id === secondaryButtonTargetPageId.value);
  return match ? match.label : pick('Next Page (Default)', 'Halaman Berikutnya (Otomatis)');
});

function selectSecondaryTargetPage(id: string) {
  secondaryButtonTargetPageId.value = id;
  isSecondaryTargetPageDropdownOpen.value = false;
}

const dismissible = computed({
  get: () => targetModalData.value.dismissible ?? true,
  set: (val: boolean) => {
    updateModalData({ dismissible: val });
  }
});

const options = computed<ModalOption[]>({
  get: () => targetModalData.value.options || [],
  set: (val: ModalOption[]) => {
    updateModalData({ options: val });
  }
});

const imageSlots = computed<ModalImageSlot[]>({
  get: () => targetModalData.value.imageSlots || [],
  set: (val: ModalImageSlot[]) => {
    updateModalData({ imageSlots: val });
  }
});

function selectVariant(v: ModalVariant) {
  if (!currentWidget.value) return;
  
  let defaultProps: Record<string, any> = { 
    variant: v,
    titleTypographyStyle: targetModalData.value.titleTypographyStyle || 'heading-3'
  };
  
  if (v === 'message-alert') {
    defaultProps.title = 'Your Pass Has Been Sent';
    defaultProps.subtitle = 'Please provide a valid email address. We will resend your E-Pass immediately.';
    defaultProps.buttonText = 'Done';
    defaultProps.buttonVariant = 'black';
  } else if (v === 'message-field') {
    defaultProps.title = 'Update Your Email';
    defaultProps.subtitle = 'Please provide a valid email address. We will resend your E-Pass immediately.';
    defaultProps.fieldPlaceholder = 'Email*';
    defaultProps.fieldType = 'email';
    defaultProps.buttonText = 'Done';
    defaultProps.buttonVariant = 'black';
  } else if (v === 'choice-detailed') {
    defaultProps.title = 'Select Arrival Date';
    defaultProps.subtitle = 'Please provide a valid email address. We will resend your E-Pass immediately.';
    defaultProps.buttonText = 'Done';
    defaultProps.buttonVariant = 'black';
    defaultProps.allowMultiple = true;
    defaultProps.options = [
      { id: 'opt_1', label: 'Pass Option 1', sublabel: '24 Oct 2026', description: 'Access to activation area and special event lounge', selected: true },
      { id: 'opt_2', label: 'Pass Option 2', sublabel: '25 Oct 2026', description: 'Access to activation area and special event lounge', selected: false }
    ];
  } else if (v === 'choice-simple') {
    defaultProps.title = 'Select Arrival Date';
    defaultProps.subtitle = 'Please provide a valid email address. We will resend your E-Pass immediately.';
    defaultProps.buttonText = 'Done';
    defaultProps.buttonVariant = 'black';
    defaultProps.allowMultiple = false;
    defaultProps.options = [
      { id: 'opt_1', label: 'Day 1', sublabel: '2 Sept', selected: true },
      { id: 'opt_2', label: 'Day 2', sublabel: '3 Sept', selected: false }
    ];
  } else if (v === 'social-follow-gate') {
    defaultProps.title = 'Follow on Instagram';
    defaultProps.subtitle = 'Follow our official Instagram account, then return here to continue.';
    defaultProps.followUrl = 'https://www.instagram.com/';
    defaultProps.followButtonText = 'FOLLOW ON INSTAGRAM';
    defaultProps.followButtonColor = '#111111';
    defaultProps.followCheckboxLabel = 'I have followed on Instagram';
    defaultProps.autoCheckOnReturn = true;
    defaultProps.buttonText = 'Continue';
    defaultProps.buttonVariant = 'black';
    defaultProps.buttonAction = 'next_page';
  } else if (v === 'image-matrix') {
    defaultProps.title = 'Select Arrival Date';
    defaultProps.subtitle = 'Please provide a valid email address. We will resend your E-Pass immediately.';
    defaultProps.buttonText = 'Done';
    defaultProps.buttonVariant = 'black';
    defaultProps.imageSlots = [
      { id: 'slot_1', url: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=400&q=80', label: 'Model 01', selected: true },
      { id: 'slot_2', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80', label: 'Model 02', selected: false },
      { id: 'slot_3', url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&q=80', label: 'Model 03', selected: false },
      { id: 'slot_4', url: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=400&q=80', label: 'Model 04', selected: false }
    ];
  }

  updateModalData(defaultProps);
}

function addOption() {
  if (!currentWidget.value) return;
  const current = [...(targetModalData.value.options || [])];
  const newIdx = current.length + 1;
  const isDetailed = currentVariant.value === 'choice-detailed';
  current.push({
    id: `opt_${Date.now()}`,
    label: isDetailed ? `Pass Option ${newIdx}` : `Option ${newIdx}`,
    sublabel: isDetailed ? `${String(newIdx + 23).padStart(2, '0')} Oct 2026` : undefined,
    description: isDetailed ? 'Access to activation area and special event lounge' : undefined,
    selected: false
  });
  updateModalData({ options: current });
}

function removeOption(index: number) {
  if (!currentWidget.value) return;
  const current = [...(targetModalData.value.options || [])];
  current.splice(index, 1);
  updateModalData({ options: current });
}

function toggleOptionSelected(index: number) {
  if (!currentWidget.value) return;
  const current = [...(targetModalData.value.options || [])];
  if (current[index]) {
    const isMulti = allowMultiple.value;
    if (isMulti) {
      current[index] = { ...current[index], selected: !current[index].selected };
    } else {
      const willBeSelected = !current[index].selected;
      current.forEach((o, i) => {
        o.selected = i === index ? willBeSelected : false;
      });
    }
    updateModalData({ options: current });
  }
}

function toggleSlotSelected(index: number) {
  if (!currentWidget.value) return;
  const current = [...(targetModalData.value.imageSlots || [])];
  if (current[index]) {
    current[index] = { ...current[index], selected: !current[index].selected };
    updateModalData({ imageSlots: current });
  }
}

function openGalleryForSlot(slotId: string) {
  editorStore.openMediaGalleryForChoiceOption(slotId);
}

function handleOptionsUpdate() {
  if (!currentWidget.value) return;
  updateModalData({ options: [...options.value] });
}

function autoResize(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

function handleTitleInput(e: Event) {
  autoResize(e.target as HTMLTextAreaElement);
}

function handleSubtitleInput(e: Event) {
  autoResize(e.target as HTMLTextAreaElement);
}

function handleBackToCaller() {
  if (currentWidget.value?.type === 'MultipleChoice') {
    editorStore.closeModalSidebar();
    editorStore.openChoiceSidebar();
  } else if (currentWidget.value?.type === 'HeroDrop') {
    editorStore.openMediaSidebar(currentWidget.value.props?.ratio);
  } else {
    editorStore.openButtonSidebar();
  }
}
</script>
