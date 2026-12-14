<template>
  <!-- Form Setup Sidebar Menu (Matching 707 Global Editor UI & Apple Glass Standards) -->
  <aside 
    v-if="isOpen && currentWidget"
    ref="sidebarRef"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Form Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <div class="flex items-center gap-2 min-w-0">
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ isRaffleForm ? pick('Raffle Setup', 'Pengaturan Undian') : pick('Form Setup', 'Pengaturan Formulir') }}
        </p>
        <span class="text-[10.5px] font-medium px-1.5 py-0.5 rounded-full bg-black/5 text-neutral-600 shrink-0 whitespace-nowrap">
          <template v-if="isRaffleForm && showSizePicker">
            {{ pick('{sizes} sizes · {fields} fields', '{sizes} ukuran · {fields} kolom', { sizes: raffleSizes.length, fields: fields.length }) }}
          </template>
          <template v-else>
            {{ fields.length === 1 ? pick('1 field', '1 kolom') : pick('{count} fields', '{count} kolom', { count: fields.length }) }}
          </template>
        </span>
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

    <!-- Single Scrollable Apple Disclosure Body (Personalize → Rules) -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">
      <!-- Personalize Section Label -->
      <div class="px-[18px] pt-[12px] pb-[4px] flex items-center justify-between">
        <span class="font-sans text-[11px] font-medium tracking-normal text-black/45">
          {{ pick('Personalize', 'Personalisasi') }}
        </span>
      </div>

      <!-- 0. Raffle Size / Option Picker (Compact & Optional — RaffleForm Only) -->
      <InspectorSection
        v-if="isRaffleForm"
        :title="pick('Size / Option Picker', 'Pilihan Ukuran / Opsi')"
        :default-open="true"
        :summary="showSizePicker ? (raffleSizeSystem && raffleSizeSystem !== 'Custom' ? `${raffleSizeSystem} · ${raffleSizes.length}` : pick('{count} options', '{count} opsi', { count: raffleSizes.length })) : pick('Off', 'Nonaktif')"
      >
        <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- 1-Tap On/Off Switch -->
          <div class="flex items-center justify-between gap-3 w-full">
            <div class="flex flex-col min-w-0">
              <span class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Enable size or option picker', 'Aktifkan pilihan ukuran / opsi') }}
              </span>
              <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                {{ pick('Turn off for giveaways with no size choice.', 'Matikan jika undian tidak butuh pilihan ukuran.') }}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="showSizePicker"
              @click="toggleShowSizePicker"
              class="apple-glass-switch h-[22px] w-[38px]"
              :class="{ 'is-on': showSizePicker }"
            >
              <span
                class="apple-glass-switch-thumb size-[18px]"
                :class="showSizePicker ? 'translate-x-[16px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <template v-if="showSizePicker">
            <!-- Quick Preset Pills -->
            <div class="flex flex-col gap-[6px] w-full">
              <span class="font-707 font-medium text-[11.5px] text-neutral-600">
                {{ pick('Quick Preset', 'Preset Cepat') }}
              </span>
              <div class="flex flex-wrap gap-1.5 w-full">
                <button
                  v-for="preset in RAFFLE_SIZE_PRESETS"
                  :key="preset.id"
                  type="button"
                  @click="applyRaffleSizePreset(preset)"
                  :class="raffleSizeSystem === preset.id ? 'apple-glass-btn-dark font-medium' : 'apple-glass-btn text-neutral-700'"
                  class="h-[27px] px-2.5 rounded-[7px] font-707 text-[11px] flex items-center justify-center transition-all cursor-pointer"
                >
                  {{ preset.label }}
                </button>
              </div>
            </div>

            <!-- Compact Chips + 1-Line Add Input -->
            <div class="flex flex-col gap-[8px] w-full">
              <div class="flex items-center justify-between">
                <span class="font-707 font-medium text-[11.5px] text-neutral-600">
                  {{ pick('Available Options', 'Opsi Tersedia') }}
                </span>
                <span class="font-707 text-[10.5px] text-neutral-400">
                  {{ raffleSizes.length }}
                </span>
              </div>

              <div v-if="raffleSizes.length > 0" class="flex flex-wrap gap-1.5 w-full">
                <span
                  v-for="(sz, sIdx) in raffleSizes"
                  :key="`${sz}-${sIdx}`"
                  class="inline-flex items-center gap-1 h-[26px] pl-2.5 pr-1.5 rounded-[6px] bg-white border border-black/15 font-707 text-[11.5px] text-black"
                >
                  <span>{{ sz }}</span>
                  <button
                    type="button"
                    @click="removeRaffleSize(sIdx)"
                    class="size-[16px] rounded-full hover:bg-black/10 flex items-center justify-center text-neutral-400 hover:text-black cursor-pointer transition-colors"
                    :title="pick('Remove', 'Hapus')"
                  >
                    <X class="size-2.5 stroke-[2.2]" />
                  </button>
                </span>
              </div>

              <!-- Add Size / Option Row -->
              <div class="flex items-center gap-1.5 w-full">
                <div class="flex-1 min-w-0 border-[0.5px] border-[#ccc] focus-within:border-black rounded-[7px] px-2.5 h-[32px] flex items-center bg-white transition-colors">
                  <input
                    v-model="newRaffleSizeDraft"
                    @keydown.enter.prevent="addRaffleSizeFromDraft"
                    :placeholder="pick('Add size or option (e.g. 13 or XL)…', 'Tambah ukuran / opsi (cth. 13 atau XL)…')"
                    class="w-full font-707 text-[11.5px] text-black focus:outline-none placeholder:text-neutral-400"
                  />
                </div>
                <button
                  type="button"
                  @click="addRaffleSizeFromDraft"
                  :disabled="!newRaffleSizeDraft.trim()"
                  class="apple-glass-btn-dark h-[32px] px-2.5 rounded-[7px] font-707 text-[11px] font-medium flex items-center gap-1 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed shrink-0"
                >
                  <Plus class="size-3" />
                  <span>{{ pick('Add', 'Tambah') }}</span>
                </button>
              </div>
            </div>

            <!-- Picker Label -->
            <div class="flex flex-col gap-[5px] w-full">
              <span class="font-707 font-medium text-[11.5px] text-neutral-600">
                {{ pick('Picker Label', 'Label Pilihan') }}
              </span>
              <div class="relative border-[0.5px] border-[#ccc] focus-within:border-black rounded-[7px] px-2.5 h-[32px] flex items-center bg-white transition-colors">
                <input
                  v-model="raffleSizeLabel"
                  :placeholder="pick('Select Size', 'Pilih Ukuran')"
                  class="w-full pr-[28px] font-707 text-[12px] text-black focus:outline-none placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="raffleSizeLabel"
                  field-role="field label"
                  widget-type="RaffleForm"
                  :sibling-context="title"
                  @apply="raffleSizeLabel = $event"
                />
              </div>
            </div>
          </template>
        </div>
      </InspectorSection>

      <!-- 1. Fields Manager (Open by default) -->
      <InspectorSection :title="isRaffleForm ? pick('Guest Details', 'Data Peserta') : pick('Fields', 'Kolom Formulir')" :default-open="true" :summary="pick('{count} active', '{count} aktif', { count: fields.length })">
      <!-- Section: Form Fields Manager -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center justify-between w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Fields ({count})', 'Kolom ({count})', { count: fields.length }) }}
          </p>
        </div>

        <!-- Minimalist 2-Row Fields List (Full-width field label, zero clipping) -->
        <div class="flex flex-col gap-[8px] w-full">
          <div 
            v-for="(field, index) in fields" 
            :key="field.id"
            class="flex flex-col rounded-[10px] bg-white border border-[#e5e5e5] hover:border-black/30 transition-all shadow-xs overflow-hidden"
          >
            <div class="flex flex-col gap-2 px-3 py-2.5">
              <!-- Row 1: Grip + Full-Width Field Name + Delete -->
              <div class="flex items-center gap-2 w-full">
                <div class="text-neutral-400 hover:text-black shrink-0 cursor-grab">
                  <GripVertical class="size-3.5" />
                </div>

                <input 
                  v-model="field.name"
                  @input="updateFieldLabel(index, field.name)"
                  class="flex-1 min-w-0 font-707 font-medium text-[13px] leading-[18px] text-black bg-transparent outline-none border-b border-transparent focus:border-black py-0.5"
                  :placeholder="pick('Field name', 'Nama kolom')"
                />

                <AiRefineButton
                  :text="field.name"
                  field-role="form field label"
                  :widget-type="currentWidget?.type"
                  :sibling-context="title"
                  placement="inline"
                  @apply="field.name = $event; updateFieldLabel(index, $event)"
                />

                <!-- Delete Field Button -->
                <button 
                  type="button"
                  @click="removeField(index)"
                  :disabled="fields.length <= 1"
                  class="size-6 rounded-[6px] text-neutral-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed shrink-0"
                  :title="pick('Remove field', 'Hapus kolom')"
                >
                  <Trash2 class="size-3.5" />
                </button>
              </div>

              <!-- Row 2: Type Badge + Controls -->
              <div class="flex items-center justify-between gap-2 pl-[22px] w-full">
                <span class="font-707 text-[10px] text-neutral-500 uppercase px-2 py-0.5 rounded bg-neutral-100 shrink-0 font-medium tracking-tight">
                  {{ getFieldTypeBadge(field) }}
                </span>

                <div class="flex items-center gap-1.5 shrink-0">
                  <!-- File Upload Setup Expand Toggle (only for file fields) -->
                  <button
                    v-if="field.type === 'file'"
                    type="button"
                    @click="toggleUploadSettings(field.id)"
                    :class="isUploadSettingsOpen(field.id) ? 'apple-glass-btn-dark font-medium' : 'apple-glass-btn text-neutral-700'"
                    class="h-[26px] px-2 rounded-[6px] flex items-center justify-center gap-1 font-707 text-[10.5px] cursor-pointer shrink-0 transition-colors"
                    :title="pick('Upload settings', 'Pengaturan unggah')"
                  >
                    <SlidersHorizontal class="size-3" />
                    <span>{{ pick('Settings', 'Atur') }}</span>
                  </button>

                  <!-- Required Pill Toggle -->
                  <button 
                    type="button"
                    @click="toggleFieldRequired(index)"
                    :class="field.required !== false ? 'apple-glass-btn-dark font-medium shadow-xs' : 'apple-glass-btn'"
                    class="px-2.5 h-[26px] rounded-[6px] flex items-center justify-center font-707 text-[11px] cursor-pointer shrink-0 transition-colors"
                  >
                    {{ field.required !== false ? pick('Required', 'Wajib diisi') : pick('Optional', 'Opsional') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Inline File Upload Configuration Drawer (Size, Types, Limit, Helper Copy) -->
            <div 
              v-if="field.type === 'file' && isUploadSettingsOpen(field.id)"
              class="px-3 pb-3 pt-2.5 border-t border-[#f0f0f0] bg-neutral-50/75 flex flex-col gap-3"
            >
              <!-- Helper Text -->
              <div class="flex flex-col gap-1 w-full">
                <div class="flex items-center gap-1.5">
                  <span class="font-707 text-[11px] font-medium text-neutral-600">{{ pick('Helper Text', 'Teks Bantuan') }}</span>
                  <InfoHint :text="pick('Short note shown under the upload box. Leave blank to auto-show accepted types and size.', 'Catatan singkat di bawah kotak unggah. Kosongkan agar jenis file dan ukuran tampil otomatis.')" />
                </div>
                <div class="relative border-[0.5px] border-[#ccc] focus-within:border-black rounded-[6px] px-2.5 h-[32px] flex items-center bg-white transition-colors">
                  <input
                    :value="field.placeholder || ''"
                    @input="updateFileFieldProps(index, { placeholder: ($event.target as HTMLInputElement).value })"
                    :placeholder="getUploadHelperPlaceholder(field)"
                    class="w-full pr-[28px] font-707 text-[11.5px] text-black focus:outline-none placeholder:text-neutral-400"
                  />
                  <AiRefineButton
                    :text="field.placeholder"
                    field-role="upload helper text"
                    :widget-type="currentWidget?.type"
                    :sibling-context="field.name"
                    @apply="updateFileFieldProps(index, { placeholder: $event })"
                  />
                </div>
              </div>

              <!-- Allowed File Types -->
              <div class="flex flex-col gap-1.5 w-full">
                <div class="flex items-center gap-1.5">
                  <span class="font-707 text-[11px] font-medium text-neutral-600">{{ pick('Accepted File Types', 'Jenis File yang Diterima') }}</span>
                  <InfoHint :text="pick('Choose which file types guests can upload here.', 'Pilih jenis file yang boleh diunggah tamu di kolom ini.')" />
                </div>
                <div class="grid grid-cols-3 gap-1.5 w-full">
                  <button
                    v-for="cat in UPLOAD_FORMAT_CATEGORIES"
                    :key="cat.id"
                    type="button"
                    @click="toggleFileFieldCategory(index, cat.id)"
                    :class="getFieldCategories(field).includes(cat.id) ? 'apple-glass-btn-dark font-medium' : 'apple-glass-btn'"
                    class="h-[30px] px-1.5 rounded-[8px] text-[11px] font-707 flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Check v-if="getFieldCategories(field).includes(cat.id)" class="size-3 shrink-0 stroke-[2.5]" />
                    <span>{{ getUploadCategoryLabel(cat.id) }}</span>
                  </button>
                </div>
              </div>

              <!-- Max Size & File Limit Row -->
              <div class="grid grid-cols-2 gap-2.5 w-full">
                <!-- Max Size -->
                <div class="flex flex-col gap-1.5">
                  <div class="flex items-center gap-1">
                    <span class="font-707 text-[11px] font-medium text-neutral-600">{{ pick('Max File Size', 'Ukuran Maksimal') }}</span>
                    <InfoHint :text="pick('Largest size allowed for each uploaded file.', 'Batas ukuran maksimal untuk setiap file yang diunggah.')" />
                  </div>
                  <div class="grid grid-cols-4 gap-1">
                    <button
                      v-for="size in UPLOAD_MAX_SIZE_OPTIONS"
                      :key="size"
                      type="button"
                      @click="updateFileFieldProps(index, { maxSizeMb: size })"
                      :class="(field.maxSizeMb || 10) === size ? 'apple-glass-btn-dark font-medium' : 'apple-glass-btn'"
                      class="h-[28px] rounded-[7px] font-707 text-[10.5px] flex items-center justify-center transition-all cursor-pointer"
                    >
                      {{ size }}MB
                    </button>
                  </div>
                </div>

                <!-- File Limit -->
                <div class="flex flex-col gap-1.5">
                  <div class="flex items-center gap-1">
                    <span class="font-707 text-[11px] font-medium text-neutral-600">{{ pick('File Limit', 'Jumlah File') }}</span>
                    <InfoHint :text="pick('Let guests upload one file or up to 3 files.', 'Izinkan tamu mengunggah 1 file atau maksimal 3 file.')" />
                  </div>
                  <div class="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      @click="updateFileFieldProps(index, { allowMultiple: false, maxFiles: 1 })"
                      :class="field.allowMultiple !== true ? 'apple-glass-btn-dark font-medium' : 'apple-glass-btn'"
                      class="h-[28px] rounded-[7px] font-707 text-[10.5px] flex items-center justify-center transition-all cursor-pointer"
                    >
                      {{ pick('1 file', '1 file') }}
                    </button>
                    <button
                      type="button"
                      @click="updateFileFieldProps(index, { allowMultiple: true, maxFiles: 3 })"
                      :class="field.allowMultiple === true ? 'apple-glass-btn-dark font-medium' : 'apple-glass-btn'"
                      class="h-[28px] rounded-[7px] font-707 text-[10.5px] flex items-center justify-center transition-all cursor-pointer"
                    >
                      {{ pick('Up to 3', 'Maks. 3') }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Smart Suggestion: Dedicated Visual Choice Page (RegistrationForm only — RaffleForm already has built-in picker) -->
      <div v-if="!isRaffleForm" class="px-[24px] pt-4 pb-0 w-full">
        <div class="p-3 rounded-[12px] bg-neutral-50/90 border border-black/5 flex items-center justify-between gap-2.5">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="font-707 text-[12px] leading-[16px] font-medium text-black">{{ pick('Need size or item choices?', 'Pilihan ukuran atau item?') }}</span>
            <InfoHint class="shrink-0" :text="pick('Adds a new page with visual cards or an image grid for guests to pick from.', 'Menambahkan halaman baru berisi kartu pilihan atau grid gambar untuk dipilih tamu.')" />
          </div>
          <button 
            type="button"
            @click="handleAddChoicePage"
            class="apple-glass-btn-dark px-3 h-[28px] rounded-full text-[11px] font-707 font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 shrink-0"
          >
            <Plus class="size-3" />
            <span>{{ pick('Add Page', 'Tambah Halaman') }}</span>
          </button>
        </div>
      </div>

      <!-- Section: Add Preset Fields -->
      <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] shrink-0 w-full">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Add Field', 'Tambah Kolom') }}
        </p>
        <div class="flex flex-wrap gap-2 w-full">
          <button 
            v-for="preset in availablePresets" 
            :key="preset.name"
            @click="addFieldPreset(preset)"
            type="button"
            class="apple-glass-btn text-[12px] px-3 py-1.5 rounded-[8px] font-707 font-medium hover:border-black cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Plus class="size-3 text-neutral-500" />
            <span>{{ preset.displayLabel }}</span>
          </button>
        </div>

        <!-- Inline "Why we need this" Helper Link Toggle + Copy Editor -->
        <div class="flex flex-col gap-[8px] w-full pt-4 mt-2 border-t border-[#f0f0f0]">
          <div class="flex items-center justify-between gap-2 w-full">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="font-707 font-medium text-[12px] leading-[16px] text-black truncate">
                {{ pick('"Why we need this" link', 'Tautan "Kenapa diperlukan"') }}
              </span>
              <InfoHint :text="pick('Shows a subtle helper link below the form fields that opens a bottom sheet explaining why guest details are requested.', 'Menampilkan tautan kecil di bawah kolom formulir yang membuka pop-up penjelasan kenapa data tamu diminta.')" />
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button
                v-if="showWhyWeNeedThis"
                type="button"
                @click="showWhyHelperCopy = !showWhyHelperCopy"
                class="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#0D72CB] hover:underline bg-transparent border-0 p-0 cursor-pointer"
              >
                <span>{{ showWhyHelperCopy ? pick('Hide', 'Tutup') : pick('Edit', 'Ubah') }}</span>
              </button>
              <button
                type="button"
                role="switch"
                :aria-checked="showWhyWeNeedThis"
                @click="toggleShowWhyWeNeedThis"
                class="apple-glass-switch h-[20px] w-[36px] focus:outline-none cursor-pointer"
                :class="{ 'is-on': showWhyWeNeedThis }"
              >
                <span
                  aria-hidden="true"
                  class="apple-glass-switch-thumb size-[16px]"
                  :class="showWhyWeNeedThis ? 'translate-x-[16px]' : 'translate-x-0'"
                />
              </button>
            </div>
          </div>

          <div v-if="showWhyWeNeedThis && showWhyHelperCopy" class="flex flex-col gap-[8px] pt-1">
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black flex h-[34px] items-center px-[11px] rounded-[8px] bg-white transition-colors">
              <input
                v-model="whyWeNeedThisLabel"
                type="text"
                :placeholder="pick('Why we need this', 'Kenapa data ini diperlukan')"
                class="w-full pr-[28px] text-[12px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
              />
              <AiRefineButton
                :text="whyWeNeedThisLabel"
                field-role="notice link"
                :widget-type="currentWidget?.type || 'RegistrationForm'"
                @apply="whyWeNeedThisLabel = $event"
              />
            </div>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black flex min-h-[68px] items-start px-[11px] py-[7px] rounded-[8px] bg-white transition-colors">
              <textarea
                v-model="whyWeNeedThisBody"
                rows="3"
                :placeholder="pick('We only use your contact details to deliver your e-pass and send live event updates. Your information stays private and will never be shared.', 'Kami hanya menggunakan data kontakmu untuk mengirim tiket dan pembaruan acara. Datamu dijaga privasinya dan tidak akan dibagikan.')"
                class="w-full pr-[28px] text-[12px] font-707 text-black bg-transparent outline-none resize-y placeholder:text-neutral-400 leading-[17px]"
              />
              <AiRefineButton
                :text="whyWeNeedThisBody"
                field-role="modal body"
                :widget-type="currentWidget?.type || 'RegistrationForm'"
                :sibling-context="whyWeNeedThisLabel"
                :multiline="true"
                @apply="whyWeNeedThisBody = $event"
              />
            </div>
          </div>
        </div>
      </div>
      </InspectorSection>

      <!-- 2. Heading & Typography -->
      <InspectorSection :title="pick('Heading & Text Style', 'Judul & Gaya Teks')" :summary="title || pick('Heading', 'Judul')">
      <!-- Title & Subtitle Input -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <!-- Widget Title -->
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Heading', 'Judul') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
            <AutoGrowTextarea
              v-model="title"
              :placeholder="pick('e.g. REGISTRATION FORM', 'cth. FORMULIR REGISTRASI')"
              input-class="pr-[30px] text-[13px] leading-[20px] font-707 text-black placeholder:text-neutral-400 uppercase tracking-tight"
            />
            <AiRefineButton
              :text="title"
              field-role="heading"
              :widget-type="currentWidget?.type"
              :sibling-context="subtitle"
              :multiline="true"
              @apply="title = $event"
            />
          </div>
        </div>

        <!-- Title Typography Style Dropdown -->
        <div class="flex flex-col gap-[6px] w-full pt-1">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Heading Style', 'Gaya Judul') }}
            </p>
            <InfoHint :text="pick('Pick a text size and style for the form heading.', 'Pilih ukuran dan gaya teks untuk judul formulir.')" />
          </div>
          <div class="relative w-full" ref="titleDropdownRef">
            <button 
              type="button"
              @click="isTitleDropdownOpen = !isTitleDropdownOpen"
              class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer bg-white"
            >
              <span class="font-707 font-normal text-[12px] leading-[18px] text-black whitespace-nowrap truncate">
                {{ currentTitleTypographyLabel }}
              </span>
              <ChevronDown 
                class="w-4 h-4 text-black transition-transform duration-150 shrink-0 ml-2" 
                :class="isTitleDropdownOpen ? 'rotate-180' : ''" 
              />
            </button>

            <!-- Dropdown Options Menu (Teleported to body to eliminate frame bleeding) -->
            <Teleport to="body">
              <div 
                v-if="isTitleDropdownOpen"
                ref="titleMenuRef"
                :style="titlePopoverStyle"
                class="editor-glass-popover rounded-[12px] overflow-y-auto py-1 animate-in fade-in duration-150 select-none"
              >
                <button 
                  v-for="opt in typographyOptions" 
                  :key="opt.id"
                  type="button"
                  @click="selectTitleTypography(opt.id)"
                  :class="currentTitleTypographyId === opt.id ? 'bg-black/5 font-medium text-black' : 'text-neutral-700 hover:bg-black/5'"
                  class="w-full text-left px-4 py-2 text-[12px] font-707 flex items-center justify-between transition-colors cursor-pointer border-b border-neutral-100 last:border-b-0"
                >
                  <div class="flex flex-col">
                    <span :class="opt.previewClass">{{ opt.label }}</span>
                    <span class="text-[10px] text-neutral-400 font-normal">{{ opt.desc }}</span>
                  </div>
                  <span class="text-[11px] text-neutral-400 font-mono shrink-0 ml-2">{{ opt.size }}</span>
                </button>
              </div>
            </Teleport>
          </div>
        </div>

        <!-- Subtitle Text -->
        <div class="flex flex-col gap-[6px] w-full pt-1">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Subtitle', 'Subjudul') }}
          </p>
          <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
            <AutoGrowTextarea
              v-model="subtitle"
              :placeholder="pick('e.g. Fill in your details below to register.', 'cth. Isi data dirimu di bawah untuk mendaftar.')"
              input-class="pr-[30px] text-[13px] leading-[20px] font-707 text-black placeholder:text-neutral-400"
            />
            <AiRefineButton
              :text="subtitle"
              field-role="subtitle"
              :widget-type="currentWidget?.type"
              :sibling-context="title"
              :multiline="true"
              @apply="subtitle = $event"
            />
          </div>
        </div>
      </div>
      </InspectorSection>

      <!-- 3. Validation Summary (RegistrationForm only — keeps Raffle Setup compact to 3 calm sections) -->
      <InspectorSection v-if="!isRaffleForm" :title="pick('Field Rules', 'Ringkasan Kolom')" :summary="pick('{req}/{total} required', '{req}/{total} wajib', { req: requiredFieldsCount, total: fields.length })">
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Field Summary', 'Ringkasan Kolom') }}
        </p>

        <!-- Stats Overview Cards -->
        <div class="grid grid-cols-2 gap-2.5 w-full">
          <div class="p-3 rounded-[8px] bg-neutral-50 border border-neutral-200/80 flex flex-col gap-0.5">
            <span class="text-[11px] font-707 text-neutral-500 font-normal">{{ pick('Required', 'Wajib diisi') }}</span>
            <span class="text-[16px] font-707 font-bold text-black">{{ requiredFieldsCount }} / {{ fields.length }}</span>
          </div>
          <div class="p-3 rounded-[8px] bg-neutral-50 border border-neutral-200/80 flex flex-col gap-0.5">
            <span class="text-[11px] font-707 text-neutral-500 font-normal">{{ pick('Optional', 'Opsional') }}</span>
            <span class="text-[16px] font-707 font-bold text-neutral-600">{{ fields.length - requiredFieldsCount }}</span>
          </div>
        </div>
      </div>
      </InspectorSection>

      <!-- Distinct RULES Group (Always Last Section) -->
      <template v-if="editorStore.currentProjectId && !editorStore.isTemplateMode">
        <div class="mx-[16px] mt-[12px] mb-[6px] pt-[12px] border-t-[0.5px] border-black/[0.08] flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold tracking-normal text-[#111111]">
            <SlidersHorizontal class="size-[11.5px] text-black/65" />
            <span>{{ pick('Rules', 'Aturan') }}</span>
          </span>
          <span class="font-sans text-[10.5px] font-normal text-black/40">
            {{ rulesSaving ? pick('Saving…', 'Menyimpan…') : pick('Auto-saved', 'Tersimpan') }}
          </span>
        </div>

        <InspectorSection
          :title="pick('Spot Limit & Waitlist', 'Kuota & Daftar Tunggu')"
          :default-open="false"
          tone="rules"
          :active="campaignRules.capacity.enabled"
          :summary="campaignRules.capacity.enabled
            ? `${campaignRules.capacity.maxRegistrations} ${campaignRules.capacity.countUnit === 'pax' ? pick('guests', 'tamu') : pick('spots', 'slot')}`
            : pick('Unlimited', 'Tak terbatas')"
        >
        <div class="flex flex-col gap-[16px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Master Toggle -->
          <div class="flex items-center justify-between gap-3">
            <div class="flex flex-col gap-[2px] min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-707 font-medium text-[12px] leading-[16px] text-black">
                  {{ pick('Limit Total Spots', 'Batasi Total Kuota') }}
                </span>
                <span v-if="rulesSaving" class="text-[10px] font-medium text-[#0D72CB]">{{ pick('Saving…', 'Menyimpan…') }}</span>
              </div>
              <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                {{ campaignRules.capacity.enabled
                  ? pick('Caps sign-ups and closes or waitlists extras.', 'Batasi pendaftaran, lalu tutup atau masuk daftar tunggu.')
                  : pick('Unlimited sign-ups allowed.', 'Pendaftaran tidak dibatasi.') }}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="campaignRules.capacity.enabled"
              @click="toggleCapacityEnabled"
              class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none cursor-pointer"
              :class="{ 'is-on': campaignRules.capacity.enabled }"
            >
              <span
                aria-hidden="true"
                class="apple-glass-switch-thumb h-[17px] w-[17px]"
                :class="campaignRules.capacity.enabled ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <template v-if="campaignRules.capacity.enabled">
            <!-- Limit Mode Segmented -->
            <div class="flex flex-col gap-1.5">
              <span class="text-[11px] font-medium text-neutral-600">{{ pick('Count Spots By', 'Hitung Kuota Per') }}</span>
              <div class="grid grid-cols-3 gap-1 p-0.5 rounded-[9px] bg-black/[0.045]">
                <button
                  v-for="m in capacityModeOptions"
                  :key="m.id"
                  type="button"
                  @click="setCapacityField('limitMode', m.id)"
                  class="h-[26px] rounded-[7px] text-[11px] font-medium transition-all cursor-pointer"
                  :class="campaignRules.capacity.limitMode === m.id ? 'bg-white text-black shadow-xs' : 'text-neutral-600 hover:text-black'"
                >
                  {{ m.label }}
                </button>
              </div>
            </div>

            <!-- Total Spots Stepper + Unit Toggle -->
            <div class="flex flex-col gap-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-medium text-neutral-600">{{ pick('Total Spots', 'Jumlah Kuota') }}</span>
                <div class="inline-flex p-0.5 rounded-[7px] bg-black/[0.045]">
                  <button
                    type="button"
                    @click="setCapacityField('countUnit', 'entries')"
                    class="h-[22px] px-2 rounded-[5px] text-[10.5px] font-medium cursor-pointer transition-all"
                    :class="campaignRules.capacity.countUnit === 'entries' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
                  >{{ pick('Sign-Ups', 'Daftar') }}</button>
                  <button
                    type="button"
                    @click="setCapacityField('countUnit', 'pax')"
                    class="h-[22px] px-2 rounded-[5px] text-[10.5px] font-medium cursor-pointer transition-all"
                    :class="campaignRules.capacity.countUnit === 'pax' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
                  >{{ pick('Guests', 'Tamu') }}</button>
                </div>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  @click="stepCapacity(-10)"
                  class="apple-glass-btn size-[32px] rounded-[8px] flex items-center justify-center text-[14px] font-medium cursor-pointer shrink-0"
                >−</button>
                <input
                  type="number"
                  min="1"
                  :value="campaignRules.capacity.maxRegistrations"
                  @input="setCapacityNumber(Number(($event.target as HTMLInputElement).value))"
                  class="flex-1 min-w-0 h-[32px] px-2.5 rounded-[8px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-center font-sans text-[12.5px] font-medium text-black outline-none tabular-nums"
                />
                <button
                  type="button"
                  @click="stepCapacity(10)"
                  class="apple-glass-btn size-[32px] rounded-[8px] flex items-center justify-center text-[14px] font-medium cursor-pointer shrink-0"
                >+</button>
              </div>

              <div class="flex items-center gap-1 flex-wrap">
                <button
                  v-for="preset in [50, 100, 200, 500]"
                  :key="preset"
                  type="button"
                  @click="setCapacityNumber(preset)"
                  class="px-2 py-0.5 rounded-full text-[10.5px] font-medium transition-colors cursor-pointer"
                  :class="campaignRules.capacity.maxRegistrations === preset
                    ? 'bg-[#0D72CB] text-white'
                    : 'bg-black/[0.05] text-neutral-600 hover:bg-black/[0.09]'"
                >
                  {{ preset }}
                </button>
              </div>
            </div>

            <!-- When Full: Close vs Waitlist -->
            <div class="flex flex-col gap-1.5">
              <span class="text-[11px] font-medium text-neutral-600">{{ pick('When Spots Run Out', 'Saat Kuota Penuh') }}</span>
              <div class="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  @click="setCapacityField('whenFull', 'stop')"
                  class="h-[32px] px-2.5 rounded-[8px] text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="campaignRules.capacity.whenFull === 'stop' ? 'apple-glass-btn-dark shadow-xs' : 'apple-glass-btn text-neutral-700'"
                >
                  {{ pick('Close Form', 'Tutup Form') }}
                </button>
                <button
                  type="button"
                  @click="setCapacityField('whenFull', 'waitlist')"
                  class="h-[32px] px-2.5 rounded-[8px] text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="campaignRules.capacity.whenFull === 'waitlist' ? 'apple-glass-btn-dark shadow-xs' : 'apple-glass-btn text-neutral-700'"
                >
                  {{ pick('Waitlist', 'Daftar Tunggu') }}
                </button>
              </div>
            </div>

            <!-- Waitlist Promotion Mode -->
            <div v-if="campaignRules.capacity.whenFull === 'waitlist'" class="flex items-center justify-between gap-2 pt-0.5">
              <span class="text-[11px] font-medium text-neutral-600">{{ pick('When a Spot Opens', 'Saat Slot Kosong') }}</span>
              <div class="inline-flex p-0.5 rounded-[7px] bg-black/[0.045]">
                <button
                  type="button"
                  @click="setCapacityField('waitlistPromotion', 'manual')"
                  class="h-[24px] px-2.5 rounded-[5px] text-[10.5px] font-medium cursor-pointer transition-all"
                  :class="campaignRules.capacity.waitlistPromotion === 'manual' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
                >{{ pick('Manual', 'Manual') }}</button>
                <button
                  type="button"
                  @click="setCapacityField('waitlistPromotion', 'auto')"
                  class="h-[24px] px-2.5 rounded-[5px] text-[10.5px] font-medium cursor-pointer transition-all"
                  :class="campaignRules.capacity.waitlistPromotion === 'auto' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
                >{{ pick('Auto', 'Otomatis') }}</button>
              </div>
            </div>
          </template>
        </div>
      </InspectorSection>

        <!-- 5. Approval & Duplicate Guard -->
        <InspectorSection
          :title="pick('Approval & Duplicates', 'Persetujuan & Data Ganda')"
          :default-open="false"
          tone="rules"
          :active="campaignRules.approval.enabled || campaignRules.duplicateGuard.enabled"
          :summary="approvalAndDupSummary"
        >
        <div class="flex flex-col gap-[16px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- One Entry Per Guest (Duplicate Guard) -->
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between gap-3">
              <div class="flex flex-col gap-[2px] min-w-0">
                <span class="font-707 font-medium text-[12px] leading-[16px] text-black">
                  {{ pick('One Entry Per Guest', 'Satu Pendaftaran Per Tamu') }}
                </span>
                <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                  {{ pick('Checks matching phone or email.', 'Cek kesamaan nomor HP atau email.') }}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="campaignRules.duplicateGuard.enabled"
                @click="toggleDuplicateGuard"
                class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none cursor-pointer"
                :class="{ 'is-on': campaignRules.duplicateGuard.enabled }"
              >
                <span
                  aria-hidden="true"
                  class="apple-glass-switch-thumb h-[17px] w-[17px]"
                  :class="campaignRules.duplicateGuard.enabled ? 'translate-x-[18px]' : 'translate-x-0'"
                />
              </button>
            </div>

            <div v-if="campaignRules.duplicateGuard.enabled" class="grid grid-cols-2 gap-1 p-0.5 rounded-[9px] bg-black/[0.045]">
              <button
                type="button"
                @click="setDuplicateAction('return_existing')"
                class="h-[26px] rounded-[7px] text-[11px] font-medium transition-all cursor-pointer"
                :class="campaignRules.duplicateGuard.onDuplicate === 'return_existing' ? 'bg-white text-black shadow-xs' : 'text-neutral-600'"
              >
                {{ pick('Show Existing Pass', 'Tampilkan Tiket Lama') }}
              </button>
              <button
                type="button"
                @click="setDuplicateAction('block')"
                class="h-[26px] rounded-[7px] text-[11px] font-medium transition-all cursor-pointer"
                :class="campaignRules.duplicateGuard.onDuplicate === 'block' ? 'bg-white text-black shadow-xs' : 'text-neutral-600'"
              >
                {{ pick('Block Entry', 'Tolak Daftar') }}
              </button>
            </div>
          </div>

          <div class="h-[0.5px] bg-black/[0.08] w-full" />

          <!-- Approve Guests First -->
          <div class="flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-3">
              <div class="flex flex-col gap-[2px] min-w-0">
                <span class="font-707 font-medium text-[12px] leading-[16px] text-black">
                  {{ pick('Approve Guests First', 'Setujui Tamu Dulu') }}
                </span>
                <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                  {{ campaignRules.approval.enabled
                    ? pick('Hold QR pass until you approve in Hub.', 'Tahan tiket QR hingga kamu setujui di Hub.')
                    : pick('Guests get their QR pass right away.', 'Tamu langsung dapat tiket QR.') }}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="campaignRules.approval.enabled"
                @click="toggleApprovalEnabled"
                class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none cursor-pointer"
                :class="{ 'is-on': campaignRules.approval.enabled }"
              >
                <span
                  aria-hidden="true"
                  class="apple-glass-switch-thumb h-[17px] w-[17px]"
                  :class="campaignRules.approval.enabled ? 'translate-x-[18px]' : 'translate-x-0'"
                />
              </button>
            </div>

            <template v-if="campaignRules.approval.enabled">
              <div class="grid grid-cols-2 gap-1 p-0.5 rounded-[9px] bg-black/[0.045]">
                <button
                  type="button"
                  @click="setApprovalDispatch('confirm')"
                  class="h-[26px] rounded-[7px] text-[11px] font-medium transition-all cursor-pointer"
                  :class="campaignRules.approval.dispatchMode === 'confirm' ? 'bg-white text-black shadow-xs' : 'text-neutral-600'"
                >
                  {{ pick('Ask First', 'Tanya Dulu') }}
                </button>
                <button
                  type="button"
                  @click="setApprovalDispatch('auto')"
                  class="h-[26px] rounded-[7px] text-[11px] font-medium transition-all cursor-pointer"
                  :class="campaignRules.approval.dispatchMode === 'auto' ? 'bg-white text-black shadow-xs' : 'text-neutral-600'"
                >
                  {{ pick('Send Right Away', 'Langsung Kirim') }}
                </button>
              </div>

              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-medium text-neutral-600">{{ pick('Send not-selected email', 'Kirim email jika tidak terpilih') }}</span>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="campaignRules.approval.sendDeclinedEmail"
                  @click="toggleSendDeclinedEmail"
                  class="apple-glass-switch h-[20px] w-[36px] shrink-0 focus:outline-none cursor-pointer"
                  :class="{ 'is-on': campaignRules.approval.sendDeclinedEmail }"
                >
                  <span
                    aria-hidden="true"
                    class="apple-glass-switch-thumb h-[15px] w-[15px]"
                    :class="campaignRules.approval.sendDeclinedEmail ? 'translate-x-[16px]' : 'translate-x-0'"
                  />
                </button>
              </div>
            </template>
          </div>
        </div>
      </InspectorSection>
      </template>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import type { FormFieldItem } from '../../types/editor.ts';
import { X, ChevronDown, GripVertical, Trash2, Plus, SlidersHorizontal, Check } from 'lucide-vue-next';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import AutoGrowTextarea from '../common/AutoGrowTextarea.vue';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import { useCampaignRules } from '../../composables/useCampaignRules.ts';
import {
  UPLOAD_FORMAT_CATEGORIES,
  UPLOAD_MAX_SIZE_OPTIONS,
  DEFAULT_UPLOAD_CATEGORIES,
  DEFAULT_UPLOAD_EXTENSIONS,
  getExtensionsForCategories,
  resolveUploadExtensions,
  toggleUploadCategoryList,
  type UploadFormatCategoryId
} from './uploadFieldConfig.ts';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick } = useI18n();

const { rules: campaignRules, isSaving: rulesSaving, patch: patchCampaignRules } = useCampaignRules(
  () => (editorStore.isTemplateMode ? null : editorStore.currentProjectId)
);

const capacityModeOptions = computed(() => [
  { id: 'overall' as const, label: pick('Overall', 'Total') },
  { id: 'per_day' as const, label: pick('Per Day', 'Per Hari') },
  { id: 'per_option' as const, label: pick('Per Option', 'Per Opsi') }
]);

const approvalAndDupSummary = computed(() => {
  const parts: string[] = [];
  if (campaignRules.value.approval.enabled) parts.push(pick('Approval', 'Persetujuan'));
  if (campaignRules.value.duplicateGuard.enabled) parts.push(pick('1/Guest', '1/Tamu'));
  return parts.length ? parts.join(' · ') : pick('Instant', 'Langsung');
});

function toggleCapacityEnabled() {
  const next = !campaignRules.value.capacity.enabled;
  patchCampaignRules((draft) => {
    draft.capacity.enabled = next;
  }, { debounceMs: 120 });
}

function setCapacityField<K extends 'limitMode' | 'countUnit' | 'whenFull' | 'waitlistPromotion'>(
  key: K,
  value: (typeof campaignRules.value.capacity)[K]
) {
  patchCampaignRules((draft) => {
    draft.capacity[key] = value;
  }, { debounceMs: 120 });
}

function setCapacityNumber(val: number) {
  const clean = Math.max(1, Math.round(Number.isFinite(val) ? val : 1));
  patchCampaignRules((draft) => {
    draft.capacity.maxRegistrations = clean;
  }, { debounceMs: 350 });
}

function stepCapacity(delta: number) {
  setCapacityNumber((campaignRules.value.capacity.maxRegistrations || 0) + delta);
}

function toggleDuplicateGuard() {
  const next = !campaignRules.value.duplicateGuard.enabled;
  patchCampaignRules((draft) => {
    draft.duplicateGuard.enabled = next;
  }, { debounceMs: 120 });
}

function setDuplicateAction(action: 'return_existing' | 'block') {
  patchCampaignRules((draft) => {
    draft.duplicateGuard.onDuplicate = action;
  }, { debounceMs: 120 });
}

function toggleApprovalEnabled() {
  const next = !campaignRules.value.approval.enabled;
  patchCampaignRules((draft) => {
    draft.approval.enabled = next;
  }, { debounceMs: 120 });
}

function setApprovalDispatch(mode: 'confirm' | 'auto') {
  patchCampaignRules((draft) => {
    draft.approval.dispatchMode = mode;
  }, { debounceMs: 120 });
}

function toggleSendDeclinedEmail() {
  const next = !campaignRules.value.approval.sendDeclinedEmail;
  patchCampaignRules((draft) => {
    draft.approval.sendDeclinedEmail = next;
  }, { debounceMs: 120 });
}
const sidebarRef = ref<HTMLElement | null>(null);
const titleDropdownRef = ref<HTMLElement | null>(null);
const isTitleDropdownOpen = ref(false);
const { style: titlePopoverStyle, menuRef: titleMenuRef } = useModalPopover(titleDropdownRef, isTitleDropdownOpen, { matchWidth: true });

const currentWidget = computed(() => {
  if (!editorStore.selectedWidgetId) return null;
  const w = editorStore.currentPage.widget_tree.find(w => w.id === editorStore.selectedWidgetId);
  return w && (w.type === 'RegistrationForm' || w.type === 'RaffleForm') ? w : null;
});

const isRaffleForm = computed(() => currentWidget.value?.type === 'RaffleForm');

const RAFFLE_SIZE_PRESETS = computed(() => [
  { id: 'US Mens', label: pick('US Mens', 'US Pria'), sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12'] },
  { id: 'US Womens', label: pick('US Womens', 'US Wanita'), sizes: ['5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '10'] },
  { id: 'EU', label: 'EU', sizes: ['38', '39', '40', '41', '42', '43', '44', '45'] },
  { id: 'Apparel', label: pick('Apparel', 'Pakaian'), sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
  { id: 'Custom', label: pick('Custom', 'Kustom'), sizes: null as string[] | null }
]);

const newRaffleSizeDraft = ref('');

const showSizePicker = computed(() => currentWidget.value?.props?.showSizePicker !== false);

// "Why we need this" helper link & bottom-sheet explanation copy (opt-in on RegistrationForm & RaffleForm)
const showWhyHelperCopy = ref(false);
const showWhyWeNeedThis = computed(() => currentWidget.value?.props?.showWhyWeNeedThis === true);

const whyWeNeedThisLabel = computed({
  get: () => String(currentWidget.value?.props?.whyWeNeedThisLabel || ''),
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { whyWeNeedThisLabel: val });
    }
  }
});

const whyWeNeedThisBody = computed({
  get: () => String(currentWidget.value?.props?.whyWeNeedThisBody || ''),
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { whyWeNeedThisBody: val });
    }
  }
});

function toggleShowWhyWeNeedThis() {
  if (!currentWidget.value) return;
  const next = !showWhyWeNeedThis.value;
  editorStore.updateWidgetProps(currentWidget.value.id, { showWhyWeNeedThis: next });
  if (next) showWhyHelperCopy.value = true;
}

const raffleSizeSystem = computed(() => String(currentWidget.value?.props?.sizeSystem || 'US Mens'));

const raffleSizes = computed<string[]>(() => {
  const list = Array.isArray(currentWidget.value?.props?.sizes) ? currentWidget.value!.props.sizes : [];
  return list.map((s: any) => String(s || '').trim()).filter(Boolean);
});

const raffleSizeLabel = computed({
  get: () => String(currentWidget.value?.props?.sizeLabel ?? 'Select Size'),
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { sizeLabel: val });
    }
  }
});

function toggleShowSizePicker() {
  if (!currentWidget.value) return;
  editorStore.updateWidgetProps(currentWidget.value.id, { showSizePicker: !showSizePicker.value });
}

function applyRaffleSizePreset(preset: { id: string; sizes: string[] | null }) {
  if (!currentWidget.value) return;
  if (preset.sizes) {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      sizeSystem: preset.id,
      sizes: [...preset.sizes]
    });
  } else {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      sizeSystem: 'Custom'
    });
  }
}

function removeRaffleSize(index: number) {
  if (!currentWidget.value) return;
  const updated = raffleSizes.value.filter((_, i) => i !== index);
  editorStore.updateWidgetProps(currentWidget.value.id, { sizes: updated });
}

function addRaffleSizeFromDraft() {
  if (!currentWidget.value) return;
  const raw = newRaffleSizeDraft.value.trim();
  if (!raw) return;
  const incoming = raw
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (!incoming.length) return;
  const existing = new Set(raffleSizes.value.map(s => s.toLowerCase()));
  const merged = [...raffleSizes.value];
  for (const item of incoming) {
    if (!existing.has(item.toLowerCase())) {
      merged.push(item);
      existing.add(item.toLowerCase());
    }
  }
  editorStore.updateWidgetProps(currentWidget.value.id, { sizes: merged });
  newRaffleSizeDraft.value = '';
}

const title = computed({
  get: () => currentWidget.value?.props?.title ?? currentWidget.value?.props?.heading ?? (isRaffleForm.value ? 'ENTER RAFFLE' : 'REGISTRATION FORM'),
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(
        currentWidget.value.id,
        isRaffleForm.value ? { title: val, heading: val } : { title: val }
      );
    }
  }
});

const subtitle = computed({
  get: () => currentWidget.value?.props?.subtitle ?? currentWidget.value?.props?.subheading ?? (isRaffleForm.value ? 'One entry per verified guest.' : 'Fill in your details below to register.'),
  set: (val: string) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(
        currentWidget.value.id,
        isRaffleForm.value ? { subtitle: val, subheading: val } : { subtitle: val }
      );
    }
  }
});

const currentTitleTypographyId = computed(() => {
  return currentWidget.value?.props?.titleTypographyStyle || currentWidget.value?.props?.typographyStyle || 'heading-3';
});

const typographyOptions = computed(() => [
  { id: 'display-h1', label: pick('Display H1', 'Judul Besar H1'), previewClass: 'font-707 text-[16px] font-medium tracking-tight uppercase', desc: pick('Big hero heading', 'Judul utama paling besar'), size: '32px' },
  { id: 'heading-1', label: pick('Heading 1', 'Judul 1'), previewClass: 'font-707 text-[15px] font-medium tracking-tight uppercase', desc: pick('Primary title', 'Judul utama'), size: '24px' },
  { id: 'heading-2', label: pick('Heading 2', 'Judul 2'), previewClass: 'font-707 text-[14px] font-medium uppercase', desc: pick('Section heading', 'Judul bagian'), size: '20px' },
  { id: 'heading-3', label: pick('Heading 3', 'Judul 3'), previewClass: 'font-707 text-[13px] font-medium uppercase', desc: pick('Default form title', 'Judul formulir bawaan'), size: '16px' },
  { id: 'heading-4', label: pick('Heading 4', 'Judul 4'), previewClass: 'font-707 text-[12px] font-medium uppercase', desc: pick('Compact heading', 'Judul ringkas'), size: '14px' },
  { id: 'subtext-lead', label: pick('Lead Text', 'Teks Pengantar'), previewClass: 'font-707 text-[13px] font-medium text-neutral-700', desc: pick('Short intro text', 'Teks pengantar singkat'), size: '16px' },
  { id: 'body-text-medium', label: pick('Body Medium', 'Teks Isi Tebal'), previewClass: 'font-707 text-[12px] font-medium text-neutral-800', desc: pick('Slightly bold body text', 'Teks isi sedikit tebal'), size: '12px' },
  { id: 'body-text', label: pick('Body Text', 'Teks Isi'), previewClass: 'font-707 text-[12px] font-normal text-neutral-700', desc: pick('Regular paragraph text', 'Teks paragraf biasa'), size: '12px' },
  { id: 'button-cta', label: pick('Button Text', 'Teks Tombol'), previewClass: 'font-707 text-[12px] font-medium uppercase tracking-wider', desc: pick('Uppercase button label', 'Label tombol huruf kapital'), size: '12px' },
  { id: 'caption', label: pick('Caption', 'Keterangan Kecil'), previewClass: 'font-707 text-[10px] font-normal text-neutral-500 uppercase', desc: pick('Small note or footnote', 'Catatan atau keterangan kecil'), size: '10px' }
]);

const currentTitleTypographyLabel = computed(() => {
  const match = typographyOptions.value.find(o => o.id === currentTitleTypographyId.value);
  return match ? `${match.label} (${match.size})` : `${pick('Heading 3', 'Judul 3')} (16px)`;
});

function getFieldTypeBadge(field: FormFieldItem): string {
  if (field.type === 'tel') return 'WhatsApp';
  if (field.type === 'file') return pick('File', 'Dokumen');
  if (field.type === 'date' || field.name.toLowerCase().includes('birth')) return pick('Date', 'Tanggal');
  if (field.type === 'email') return 'Email';
  if (field.type === 'gender') return pick('Gender', 'Gender');
  return pick('Text', 'Teks');
}

function getUploadCategoryLabel(catId: UploadFormatCategoryId): string {
  if (catId === 'documents') return pick('Docs', 'Dokumen');
  if (catId === 'images') return pick('Images', 'Gambar');
  if (catId === 'spreadsheets') return pick('Sheets', 'Sheet');
  return catId;
}

function getUploadHelperPlaceholder(field: FormFieldItem): string {
  const exts = resolveUploadExtensions(field)
    .map(e => e.replace(/^\./, '').toUpperCase())
    .slice(0, 4);
  const maxMb = field.maxSizeMb || 10;
  const extText = exts.length ? exts.join(', ') : 'PDF, PNG, JPG';
  return pick('Tap to choose file ({exts}, up to {size}MB)', 'Ketuk untuk pilih file ({exts}, maks. {size}MB)', { exts: extText, size: maxMb });
}

function selectTitleTypography(id: string) {
  if (currentWidget.value) {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      titleTypographyStyle: id,
      typographyStyle: id
    });
  }
  isTitleDropdownOpen.value = false;
}

const fields = computed<FormFieldItem[]>(() => {
  return currentWidget.value?.props?.fields || [];
});

const requiredFieldsCount = computed(() => {
  return fields.value.filter(f => f.required !== false).length;
});

const collapsedUploadFieldIds = ref<Set<string>>(new Set());

function isUploadSettingsOpen(fieldId: string): boolean {
  return !collapsedUploadFieldIds.value.has(fieldId);
}

function toggleUploadSettings(fieldId: string) {
  const next = new Set(collapsedUploadFieldIds.value);
  if (next.has(fieldId)) {
    next.delete(fieldId);
  } else {
    next.add(fieldId);
  }
  collapsedUploadFieldIds.value = next;
}

function getFieldCategories(field: FormFieldItem): UploadFormatCategoryId[] {
  if (field.allowedCategories && field.allowedCategories.length) {
    return field.allowedCategories.filter((c): c is UploadFormatCategoryId => c !== 'all');
  }
  return [...DEFAULT_UPLOAD_CATEGORIES];
}

function updateFieldLabel(index: number, newName: string) {
  if (!currentWidget.value) return;
  const updated = [...fields.value];
  const existing = updated[index];
  updated[index] = {
    ...existing,
    name: newName,
    ...(existing.type === 'file' ? {} : { placeholder: `${newName}*` })
  };
  editorStore.updateWidgetProps(currentWidget.value.id, { fields: updated });
}

function updateFileFieldProps(index: number, patch: Partial<FormFieldItem>) {
  if (!currentWidget.value) return;
  const updated = [...fields.value];
  updated[index] = {
    ...updated[index],
    ...patch
  };
  editorStore.updateWidgetProps(currentWidget.value.id, { fields: updated });
}

function toggleFileFieldCategory(index: number, catId: UploadFormatCategoryId) {
  const field = fields.value[index];
  if (!field) return;
  const nextCats = toggleUploadCategoryList(field.allowedCategories, catId);
  const nextExts = getExtensionsForCategories(nextCats);
  updateFileFieldProps(index, {
    allowedCategories: nextCats,
    allowedExtensions: nextExts,
    allowedTypes: nextExts
  });
}

function toggleFieldRequired(index: number) {
  if (!currentWidget.value) return;
  const updated = [...fields.value];
  const currentReq = updated[index].required !== false;
  updated[index] = { ...updated[index], required: !currentReq };
  editorStore.updateWidgetProps(currentWidget.value.id, { fields: updated });
}

function removeField(index: number) {
  if (!currentWidget.value || fields.value.length <= 1) return;
  const updated = fields.value.filter((_, i) => i !== index);
  editorStore.updateWidgetProps(currentWidget.value.id, { fields: updated });
}

function handleAddChoicePage() {
  const newPage = editorStore.addPage();
  if (newPage) {
    newPage.page_name = 'Select Model';
    newPage.title = 'Select Model';
    editorStore.addWidget('MultipleChoice', undefined, {
      title: 'SELECT YOUR MODEL*',
      subtitle: 'Choose your preferred model below.',
      required: true
    });
    editorStore.addWidget('ActionButton', undefined, {
      label: 'SUBMIT',
      variant: 'black',
      buttonVariant: 'black',
      actionType: 'submit',
      positionMode: 'in-flow',
      height: 48,
      showIcon: false
    });
    editorStore.showToast(pick('Choice page added with a submit button', 'Halaman pilihan dan tombol kirim berhasil ditambahkan'));
  }
}

const availablePresets = computed(() => [
  { name: 'First Name', displayLabel: pick('First Name', 'Nama Depan'), placeholder: 'First Name*', type: 'text' },
  { name: 'Last Name', displayLabel: pick('Last Name', 'Nama Belakang'), placeholder: 'Last Name*', type: 'text' },
  { name: 'Email Address', displayLabel: pick('Email', 'Email'), placeholder: 'Email Address*', type: 'email' },
  { name: 'WhatsApp Number', displayLabel: pick('WhatsApp', 'WhatsApp'), placeholder: 'WhatsApp Number*', type: 'tel', countryCode: '+62' },
  { name: 'Gender', displayLabel: pick('Gender', 'Jenis Kelamin'), placeholder: 'Select Gender*', type: 'gender' },
  { name: 'Instagram Handle', displayLabel: pick('Instagram', 'Instagram'), placeholder: 'Instagram Handle*', type: 'text' },
  { name: 'Date of Birth', displayLabel: pick('Date of Birth', 'Tanggal Lahir'), placeholder: 'DD / MM / YYYY', type: 'date' },
  { name: 'Upload Document / ID', displayLabel: pick('Upload Document / ID', 'Unggah Dokumen / KTP'), placeholder: '', type: 'file' },
  { name: 'National ID / KTP', displayLabel: pick('National ID / KTP', 'NIK / KTP'), placeholder: 'Enter 16-digit KTP number', type: 'text' },
  { name: 'Custom Field', displayLabel: pick('Custom Field', 'Kolom Kustom'), placeholder: 'Field Details*', type: 'text' }
]);

function addFieldPreset(preset: typeof availablePresets.value[0]) {
  if (!currentWidget.value) return;
  const isFilePreset = preset.type === 'file';
  const newField: FormFieldItem = {
    id: `f_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    name: preset.name,
    placeholder: preset.placeholder,
    type: preset.type,
    countryCode: (preset as any).countryCode || undefined,
    required: true,
    value: '',
    ...(isFilePreset
      ? {
          allowedCategories: [...DEFAULT_UPLOAD_CATEGORIES],
          allowedExtensions: [...DEFAULT_UPLOAD_EXTENSIONS],
          allowedTypes: [...DEFAULT_UPLOAD_EXTENSIONS],
          maxSizeMb: 10,
          allowMultiple: false,
          maxFiles: 1
        }
      : {})
  };
  const updated = [...fields.value, newField];
  editorStore.updateWidgetProps(currentWidget.value.id, { fields: updated });
}
</script>
