<template>
  <!-- Invite Check Setup Sidebar (Unified 707 Studio Inspector Rail Tokens) -->
  <aside
    v-if="isOpen && widget"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Guest Verification Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <div class="flex items-center gap-2 min-w-0">
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('Invite Check', 'Cek Undangan') }}
        </p>
        <span class="text-[10.5px] font-medium px-1.5 py-0.5 rounded-full bg-black/5 text-neutral-600 shrink-0 whitespace-nowrap max-w-[110px] truncate">
          {{ activeMethodBadge }}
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

    <!-- Single Scrollable Apple Disclosure Body -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">
      <!-- 1. Verification Method (WhatsApp, Email, Name, or Dynamic Spreadsheet Column like ID) -->
      <InspectorSection
        :title="pick('Verify Guests By', 'Verifikasi Tamu Pakai')"
        :default-open="true"
        :summary="activeMethodBadge"
      >
        <div class="flex flex-col gap-[12px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <div class="flex items-center justify-between gap-2">
            <span class="font-707 text-[11.5px] text-neutral-500">
              {{
                allowlistLoading
                  ? pick('Checking uploaded list…', 'Memeriksa daftar tamu…')
                  : allowlistCount > 0
                    ? pick('{n} guests · {cols} database columns', '{n} tamu · {cols} kolom database', { n: allowlistCount, cols: availableDbColumns.length })
                    : pick('No guest list uploaded yet', 'Belum ada daftar tamu diunggah')
              }}
            </span>
            <button
              type="button"
              @click="loadAllowlistSchema(true)"
              class="inline-flex items-center gap-1 text-[11px] font-medium text-[#0D72CB] hover:underline bg-transparent border-0 p-0 cursor-pointer shrink-0"
              :disabled="allowlistLoading"
            >
              <RefreshCw class="size-3" :class="allowlistLoading ? 'animate-spin' : ''" />
              <span>{{ pick('Sync', 'Segarkan') }}</span>
            </button>
          </div>

          <div class="grid grid-cols-2 gap-1.5 w-full">
            <button
              v-for="mode in verifyModeOptions"
              :key="mode.id"
              type="button"
              @click="setVerifyField(mode.id)"
              :class="activeVerifyField === mode.id ? 'apple-glass-btn-dark font-medium shadow-xs' : 'apple-glass-btn text-neutral-700'"
              class="h-[32px] px-2.5 rounded-[8px] font-707 text-[11.5px] flex items-center justify-center transition-all cursor-pointer truncate"
            >
              {{ mode.label }}
            </button>
          </div>

          <!-- Custom Spreadsheet Column Picker (Strict Database Columns — No Typing Guesswork) -->
          <div v-if="activeVerifyField === 'custom'" class="flex flex-col gap-[8px] w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                {{ pick('Match Spreadsheet Column', 'Cocokkan Kolom Spreadsheet') }}
              </p>
              <InfoHint :text="pick('Pick any imported column from your Guest Database (e.g. ID, Employee ID, Member Code). Guests enter that value to verify.', 'Pilih kolom mana saja yang sudah diimpor di Database Tamu (mis. ID, NIK, Kode Member). Tamu cukup mengetik nilainya untuk verifikasi.')" />
            </div>

            <div v-if="allowlistColumns.length > 0" class="flex flex-wrap gap-1.5">
              <button
                v-for="col in allowlistColumns"
                :key="col"
                type="button"
                @click="setVerifyCustomColumn(col)"
                class="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer"
                :class="activeCustomColumn === col
                  ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                  : 'bg-white text-neutral-700 border-black/15 hover:border-black/40'"
              >
                {{ col }}
              </button>
            </div>
            <div
              v-else
              class="p-2.5 rounded-[10px] bg-neutral-50 border border-black/[0.06] text-[11px] leading-[15px] text-neutral-500"
            >
              {{ pick('No extra columns found in your Invited List yet. Import your spreadsheet in Hub → Guests → Invited List, then click Sync.', 'Belum ada kolom tambahan di Daftar Undangan. Unggah spreadsheet di Hub → Tamu → Daftar Undangan, lalu klik Segarkan.') }}
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 1b. Fallback Verification (Sticky Bottom Sheet after retry fails once) -->
      <InspectorSection
        :title="pick('Fallback Verification', 'Verifikasi Alternatif')"
        :default-open="false"
        :summary="isFallbackEnabled ? fallbackMethodBadge : pick('Off', 'Nonaktif')"
      >
        <div class="flex flex-col gap-[12px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <div class="flex items-center justify-between gap-3 w-full">
            <div class="flex flex-col min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                  {{ pick('Offer alternative after retry fails', 'Tawarkan alternatif jika coba lagi gagal') }}
                </span>
                <InfoHint :text="pick('If a guest fails verification twice (forgot their registered WhatsApp number), a bottom sheet pops up offering to verify with Email or Employee ID instead.', 'Jika tamu gagal verifikasi 2 kali (lupa nomor WhatsApp terdaftar), modal bawah muncul menawarkan verifikasi lewat Email atau Employee ID.')" />
              </div>
              <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                {{ pick('Slides up an exit sheet on the 2nd failed attempt.', 'Muncul otomatis setelah percobaan ulang gagal.') }}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="isFallbackEnabled"
              @click="toggleFallbackEnabled"
              class="apple-glass-switch h-[22px] w-[40px] focus:outline-none shrink-0"
              :class="{ 'is-on': isFallbackEnabled }"
            >
              <span
                class="apple-glass-switch-thumb size-[18px]"
                :class="isFallbackEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <template v-if="isFallbackEnabled">
            <!-- Alternative Method Picker -->
            <div class="flex flex-col gap-[6px] w-full">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                {{ pick('Alternative Method', 'Metode Alternatif') }}
              </p>
              <div class="grid grid-cols-2 gap-1.5 w-full">
                <button
                  v-for="mode in fallbackModeOptions"
                  :key="'fb-' + mode.id"
                  type="button"
                  :disabled="mode.id === activeVerifyField && mode.id !== 'custom'"
                  @click="setFallbackField(mode.id)"
                  :class="activeFallbackField === mode.id ? 'apple-glass-btn-dark font-medium shadow-xs' : 'apple-glass-btn text-neutral-700'"
                  class="h-[30px] px-2 rounded-[8px] font-707 text-[11px] flex items-center justify-center transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed truncate"
                >
                  {{ mode.label }}
                </button>
              </div>
            </div>

            <!-- Custom Column Picker for Fallback (e.g. Employee ID) -->
            <div v-if="activeFallbackField === 'custom'" class="flex flex-col gap-[6px] w-full">
              <p class="font-707 font-medium text-[11.5px] leading-[16px] text-black">
                {{ pick('Fallback Database Column', 'Kolom Database Alternatif') }}
              </p>
              <div v-if="allowlistColumns.length > 0" class="flex flex-wrap gap-1.5">
                <button
                  v-for="col in allowlistColumns"
                  :key="'fb-col-' + col"
                  type="button"
                  @click="updateProp('fallbackCustomColumn', col)"
                  class="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer"
                  :class="activeFallbackCustomColumn === col
                    ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                    : 'bg-white text-neutral-700 border-black/15 hover:border-black/40'"
                >
                  {{ col }}
                </button>
              </div>
              <p v-else class="text-[11px] text-neutral-500">
                {{ pick('Upload your database in Hub → Guests → Invited List, then click Sync above.', 'Unggah database di Hub → Tamu → Daftar Undangan, lalu klik Segarkan di atas.') }}
              </p>
            </div>

            <!-- Fallback Modal Heading -->
            <div class="flex flex-col gap-[5px] w-full">
              <p class="font-707 font-medium text-[11.5px] leading-[16px] text-black">
                {{ pick('Sheet Heading', 'Judul Modal') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black flex h-[36px] items-center px-[12px] rounded-[8px] bg-white">
                <input
                  :value="widget.props.fallbackTitle || ''"
                  @input="updateProp('fallbackTitle', ($event.target as HTMLInputElement).value)"
                  type="text"
                  :placeholder="`CAN'T FIND YOUR ${activeMethodBadge.toUpperCase()}?`"
                  class="w-full pr-[28px] text-[12px] font-707 text-black bg-transparent outline-none uppercase placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="widget.props.fallbackTitle"
                  field-role="heading"
                  widget-type="AccessVerification"
                  :sibling-context="widget.props.fallbackSubtitle"
                  @apply="updateProp('fallbackTitle', $event)"
                />
              </div>
            </div>

            <!-- Fallback Modal Subtitle -->
            <div class="flex flex-col gap-[5px] w-full">
              <p class="font-707 font-medium text-[11.5px] leading-[16px] text-black">
                {{ pick('Sheet Subtitle', 'Subjudul Modal') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black flex min-h-[54px] items-start px-[12px] py-[7px] rounded-[8px] bg-white">
                <textarea
                  :value="widget.props.fallbackSubtitle || ''"
                  @input="updateProp('fallbackSubtitle', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  :placeholder="`Try verifying with your ${fallbackMethodBadge} instead.`"
                  class="w-full pr-[28px] text-[12px] font-707 text-black bg-transparent outline-none resize-y placeholder:text-neutral-400 leading-[17px]"
                />
                <AiRefineButton
                  :text="widget.props.fallbackSubtitle"
                  field-role="subtitle"
                  widget-type="AccessVerification"
                  :sibling-context="widget.props.fallbackTitle"
                  :multiline="true"
                  @apply="updateProp('fallbackSubtitle', $event)"
                />
              </div>
            </div>

            <!-- Preview Fallback Bottom Sheet on Artboard -->
            <button
              type="button"
              @click="triggerLiveFallbackPreview"
              class="h-[34px] w-full rounded-[8px] apple-glass-btn text-[11.5px] font-medium text-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye class="size-3.5" />
              <span>{{ pick('Preview Fallback Sheet', 'Pratinjau Modal Alternatif') }}</span>
            </button>
          </template>
        </div>
      </InspectorSection>

      <!-- 2. Heading & Prompt -->
      <InspectorSection
        :title="pick('Heading & Prompt', 'Judul & Pesan')"
        :default-open="true"
        :summary="activeHeadingSizeLabel"
      >
        <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Heading + Size Segmented Pills -->
          <div class="flex flex-col gap-[6px] w-full">
            <div class="flex items-center justify-between gap-2">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Heading', 'Judul') }}
              </p>
              <div class="flex items-center gap-1">
                <button
                  v-for="sz in headingSizeOptions"
                  :key="sz.id"
                  type="button"
                  @click="setTitleTypography(sz.id)"
                  :class="activeTitleTypographyId === sz.id ? 'apple-glass-btn-dark font-medium' : 'apple-glass-btn text-neutral-700'"
                  class="h-[24px] px-2 rounded-[6px] font-707 text-[10.5px] flex items-center justify-center cursor-pointer transition-all"
                >
                  {{ sz.label }}
                </button>
              </div>
            </div>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                :value="widget.props.title || ''"
                @input="updateProp('title', ($event.target as HTMLInputElement).value)"
                type="text"
                :placeholder="defaultTitleForMethod"
                class="w-full pr-[30px] text-[13px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase tracking-tight"
              />
              <AiRefineButton
                :text="widget.props.title"
                field-role="heading"
                widget-type="AccessVerification"
                :sibling-context="widget.props.subtitle"
                @apply="updateProp('title', $event)"
              />
            </div>
          </div>

          <!-- Subtitle -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Subtitle', 'Subjudul') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[64px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
              <textarea
                :value="widget.props.subtitle || ''"
                @input="updateProp('subtitle', ($event.target as HTMLTextAreaElement).value)"
                rows="2"
                :placeholder="defaultSubtitleForMethod"
                class="w-full pr-[30px] text-[12.5px] font-707 text-black bg-transparent outline-none resize-y placeholder:text-neutral-400 leading-[18px]"
              />
              <AiRefineButton
                :text="widget.props.subtitle"
                field-role="subtitle"
                widget-type="AccessVerification"
                :sibling-context="widget.props.title"
                :multiline="true"
                @apply="updateProp('subtitle', $event)"
              />
            </div>
          </div>

          <!-- Input Placeholder -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Input Placeholder', 'Teks Contoh Kolom') }}
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                :value="widget.props.placeholder || ''"
                @input="updateProp('placeholder', ($event.target as HTMLInputElement).value)"
                type="text"
                :placeholder="defaultPlaceholderForMethod"
                class="w-full text-[13px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 3. Dynamic Confirmation Modal (Sticky Bottom Sheet Pop-Up + Strict Imported Database Columns) -->
      <InspectorSection
        :title="pick('Confirmation Modal', 'Modal Konfirmasi Data')"
        :default-open="true"
        :summary="isConfirmationEnabled ? pick('{n} fields', '{n} kolom', { n: enabledConfirmFieldCount }) : pick('Off', 'Nonaktif')"
      >
        <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Toggle Switch -->
          <div class="flex items-center justify-between gap-3 w-full">
            <div class="flex flex-col min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                  {{ pick('Confirm identity before continuing', 'Konfirmasi data sebelum lanjut') }}
                </span>
                <InfoHint :text="pick('After matching a guest in your database, slide up a bottom sheet showing the columns you pick below — and automatically populate their Ticket Summary with that data.', 'Setelah tamu cocok di database, tampilkan bottom sheet berisi kolom yang kamu pilih — sekaligus otomatis mengisi ringkasan Tiket mereka dengan data tersebut.')" />
              </div>
              <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                {{ pick('Shows selected database fields and feeds them into the Ticket Summary.', 'Menampilkan kolom database pilihan dan meneruskannya ke Ringkasan Tiket.') }}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="isConfirmationEnabled"
              @click="toggleConfirmationEnabled"
              class="apple-glass-switch h-[22px] w-[40px] focus:outline-none shrink-0"
              :class="{ 'is-on': isConfirmationEnabled }"
            >
              <span
                class="apple-glass-switch-thumb size-[18px]"
                :class="isConfirmationEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <template v-if="isConfirmationEnabled">
            <!-- Modal Heading + AI Refine -->
            <div class="flex flex-col gap-[6px] w-full">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                {{ pick('Modal Heading', 'Judul Modal') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[36px] items-center px-[12px] rounded-[8px] w-full bg-white transition-colors">
                <input
                  :value="widget.props.confirmationTitle || ''"
                  @input="updateProp('confirmationTitle', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="CONFIRM YOUR DETAILS"
                  class="w-full pr-[28px] text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase tracking-tight"
                />
                <AiRefineButton
                  :text="widget.props.confirmationTitle"
                  field-role="heading"
                  widget-type="AccessVerification"
                  :sibling-context="widget.props.confirmationSubtitle"
                  @apply="updateProp('confirmationTitle', $event)"
                />
              </div>
            </div>

            <!-- Modal Subtitle + AI Refine -->
            <div class="flex flex-col gap-[6px] w-full">
              <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                {{ pick('Modal Subtitle', 'Subjudul Modal') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[58px] items-start px-[12px] py-[7px] rounded-[8px] w-full bg-white transition-colors">
                <textarea
                  :value="widget.props.confirmationSubtitle || ''"
                  @input="updateProp('confirmationSubtitle', ($event.target as HTMLTextAreaElement).value)"
                  rows="2"
                  placeholder="Please confirm that the details below belong to you."
                  class="w-full pr-[28px] text-[12px] font-707 text-black bg-transparent outline-none resize-y placeholder:text-neutral-400 leading-[17px]"
                />
                <AiRefineButton
                  :text="widget.props.confirmationSubtitle"
                  field-role="subtitle"
                  widget-type="AccessVerification"
                  :sibling-context="widget.props.confirmationTitle"
                  :multiline="true"
                  @apply="updateProp('confirmationSubtitle', $event)"
                />
              </div>
            </div>

            <!-- Strict Database Columns Picker (Only Real Columns From Imported Guest Database) -->
            <div class="flex flex-col gap-[8px] w-full">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
                    {{ pick('Database Columns to Show', 'Kolom Database yang Ditampilkan') }}
                  </p>
                  <InfoHint :text="pick('Lists every column imported in Hub → Guests → Invited List. Checked fields appear in the Confirmation Sheet and on the guest’s Ticket Summary.', 'Menampilkan semua kolom yang diimpor di Hub → Tamu → Daftar Undangan. Kolom yang dicentang tampil di Modal Konfirmasi dan Ringkasan Tiket tamu.')" />
                </div>
                <button
                  type="button"
                  @click="loadAllowlistSchema(true)"
                  class="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#0D72CB] hover:underline bg-transparent border-0 p-0 cursor-pointer shrink-0"
                  :disabled="allowlistLoading"
                >
                  <RefreshCw class="size-2.5" :class="allowlistLoading ? 'animate-spin' : ''" />
                  <span>{{ pick('Refresh', 'Segarkan') }}</span>
                </button>
              </div>

              <!-- Empty State when no guest database uploaded yet -->
              <div
                v-if="confirmationFieldsList.length === 0"
                class="p-3 rounded-[10px] bg-neutral-50 border border-black/[0.07] text-[11.5px] leading-[16px] text-neutral-600 flex flex-col gap-1.5"
              >
                <p>
                  <template v-if="isId">
                    Belum ada kolom database tamu. Unggah spreadsheet di <strong class="text-black font-medium">Hub → Tamu → Daftar Undangan</strong> agar semua kolomnya muncul otomatis di sini.
                  </template>
                  <template v-else>
                    No guest database columns yet. Upload your spreadsheet in <strong class="text-black font-medium">Hub → Guests → Invited List</strong> and every selected column will appear here automatically.
                  </template>
                </p>
              </div>

              <!-- Real Imported Columns List -->
              <div v-else class="flex flex-col gap-[6px] w-full">
                <div
                  v-for="(item, idx) in confirmationFieldsList"
                  :key="item.key"
                  class="flex items-center gap-1.5 px-2.5 py-2 rounded-[9px] border transition-colors"
                  :class="item.enabled
                    ? 'bg-white border-black/15'
                    : 'bg-neutral-50/70 border-black/[0.06] opacity-70'"
                >
                  <button
                    type="button"
                    @click="toggleConfirmField(item.key)"
                    class="size-[16px] rounded-[4px] flex items-center justify-center shrink-0 border transition-colors cursor-pointer"
                    :class="item.enabled
                      ? 'bg-[#0D72CB] border-[#0D72CB] text-white'
                      : 'bg-white border-black/25 text-transparent'"
                    :aria-label="pick('Toggle field', 'Aktifkan kolom')"
                  >
                    <Check class="size-3 stroke-[2.6]" />
                  </button>

                  <div class="flex-1 min-w-0 flex flex-col gap-0.5">
                    <input
                      :value="item.label"
                      @input="updateConfirmFieldLabel(item.key, ($event.target as HTMLInputElement).value)"
                      type="text"
                      class="w-full text-[12px] font-medium text-black bg-transparent outline-none border-b border-transparent focus:border-black/25 py-0.5 truncate"
                      :placeholder="item.sourceColumn"
                    />
                    <span class="text-[10px] text-neutral-400 truncate">
                      {{ item.sourceColumn }}
                      <template v-if="sampleValueFor(item.key)"> · {{ sampleValueFor(item.key) }}</template>
                    </span>
                  </div>

                  <div class="flex flex-col gap-0.5 shrink-0">
                    <button
                      type="button"
                      :disabled="idx === 0"
                      @click="moveConfirmField(idx, -1)"
                      class="size-[16px] rounded flex items-center justify-center text-neutral-500 hover:text-black hover:bg-black/5 disabled:opacity-25 cursor-pointer border-0 bg-transparent p-0"
                      :title="pick('Move up', 'Geser naik')"
                    >
                      <ChevronUp class="size-3" />
                    </button>
                    <button
                      type="button"
                      :disabled="idx === confirmationFieldsList.length - 1"
                      @click="moveConfirmField(idx, 1)"
                      class="size-[16px] rounded flex items-center justify-center text-neutral-500 hover:text-black hover:bg-black/5 disabled:opacity-25 cursor-pointer border-0 bg-transparent p-0"
                      :title="pick('Move down', 'Geser turun')"
                    >
                      <ChevronDown class="size-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Confirm & Retry Button Copy + AI Refine -->
            <div class="flex flex-col gap-[10px] w-full">
              <div class="flex flex-col gap-1">
                <span class="text-[11.5px] font-medium text-black">{{ pick('Confirm Button Label', 'Tombol Konfirmasi') }}</span>
                <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black flex h-[36px] items-center px-[12px] rounded-[8px] bg-white">
                  <input
                    :value="widget.props.confirmationPrimaryLabel || ''"
                    @input="updateProp('confirmationPrimaryLabel', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="YES, THAT'S ME"
                    class="w-full pr-[28px] text-[12px] font-707 text-black bg-transparent outline-none uppercase placeholder:text-neutral-400"
                  />
                  <AiRefineButton
                    :text="widget.props.confirmationPrimaryLabel"
                    field-role="button"
                    widget-type="AccessVerification"
                    :sibling-context="widget.props.confirmationTitle"
                    @apply="updateProp('confirmationPrimaryLabel', $event)"
                  />
                </div>
              </div>

              <div class="flex flex-col gap-1">
                <span class="text-[11.5px] font-medium text-black">{{ pick('Retry Button Label', 'Tombol Ulangi') }}</span>
                <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black flex h-[36px] items-center px-[12px] rounded-[8px] bg-white">
                  <input
                    :value="widget.props.confirmationSecondaryLabel || ''"
                    @input="updateProp('confirmationSecondaryLabel', ($event.target as HTMLInputElement).value)"
                    type="text"
                    placeholder="NOT ME, TRY AGAIN"
                    class="w-full pr-[28px] text-[12px] font-707 text-black bg-transparent outline-none uppercase placeholder:text-neutral-400"
                  />
                  <AiRefineButton
                    :text="widget.props.confirmationSecondaryLabel"
                    field-role="button"
                    widget-type="AccessVerification"
                    :sibling-context="widget.props.confirmationTitle"
                    @apply="updateProp('confirmationSecondaryLabel', $event)"
                  />
                </div>
              </div>
            </div>

            <!-- Live Preview on Mobile Artboard -->
            <button
              type="button"
              @click="triggerLiveConfirmationPreview"
              class="apple-glass-btn w-full h-[34px] rounded-[8px] font-707 text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <Eye class="size-3.5 text-[#0D72CB]" />
              <span>{{ pick('Preview Confirmation Modal', 'Pratinjau Modal Konfirmasi') }}</span>
            </button>
          </template>
        </div>
      </InspectorSection>

      <!-- 4. Bottom Button & Next Step -->
      <InspectorSection
        :title="pick('Bottom Button', 'Tombol Bawah')"
        :default-open="true"
        :summary="pick('Sticky', 'Menempel')"
      >
        <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Button Label -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Button Label', 'Label Tombol') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                :value="widget.props.buttonLabel || ''"
                @input="updateButtonLabel(($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="VERIFY & CONTINUE"
                class="w-full pr-[30px] text-[13px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase tracking-tight"
              />
              <AiRefineButton
                :text="widget.props.buttonLabel"
                field-role="button"
                widget-type="AccessVerification"
                :sibling-context="widget.props.title"
                @apply="updateButtonLabel($event)"
              />
            </div>
          </div>

          <!-- Button Style (Solid Black | Clean White — Unified Apple Glass Buttons) -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Button Style', 'Gaya Tombol') }}
            </p>
            <div class="grid grid-cols-2 gap-1.5 w-full">
              <button
                type="button"
                @click="setButtonVariant('black')"
                :class="activeButtonVariant === 'black' ? 'apple-glass-btn-dark font-medium shadow-xs' : 'apple-glass-btn text-neutral-700'"
                class="h-[34px] px-3 rounded-[8px] font-707 text-[12px] flex items-center justify-center transition-all cursor-pointer"
              >
                {{ pick('Solid Black', 'Hitam Pekat') }}
              </button>
              <button
                type="button"
                @click="setButtonVariant('white')"
                :class="activeButtonVariant === 'white' ? 'apple-glass-btn-dark font-medium shadow-xs' : 'apple-glass-btn text-neutral-700'"
                class="h-[34px] px-3 rounded-[8px] font-707 text-[12px] flex items-center justify-center transition-all cursor-pointer"
              >
                {{ pick('Clean White', 'Putih Bersih') }}
              </button>
            </div>
          </div>

          <!-- Page After Verified (Unified Apple Glass Popover Dropdown) -->
          <div class="flex flex-col gap-[6px] w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Page After Verified', 'Halaman Setelah Lolos') }}
              </p>
              <InfoHint :text="pick('Where guests go automatically once their invitation is verified and confirmed.', 'Halaman tujuan otomatis setelah undangan tamu terverifikasi dan dikonfirmasi.')" />
            </div>

            <div class="relative w-full" ref="targetDropdownRef">
              <button
                type="button"
                @click="isTargetDropdownOpen = !isTargetDropdownOpen"
                class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer bg-white"
              >
                <span class="font-707 font-normal text-[12px] leading-[18px] text-black whitespace-nowrap truncate">
                  {{ selectedTargetPageLabel }}
                </span>
                <ChevronDown
                  class="w-4 h-4 text-black transition-transform duration-150 shrink-0 ml-2"
                  :class="isTargetDropdownOpen ? 'rotate-180' : ''"
                />
              </button>

              <Teleport to="body">
                <div
                  v-if="isTargetDropdownOpen"
                  ref="targetMenuRef"
                  :style="targetPopoverStyle"
                  class="editor-glass-popover rounded-[12px] overflow-y-auto py-1 animate-in fade-in duration-150 select-none"
                >
                  <button
                    type="button"
                    @click="selectTargetPage('')"
                    :class="!currentTargetPageId ? 'bg-black/5 font-medium text-black' : 'text-neutral-700 hover:bg-black/5'"
                    class="w-full text-left px-3.5 py-2 text-[12px] font-707 flex items-center justify-between gap-2 transition-colors cursor-pointer border-b border-neutral-100 last:border-b-0"
                  >
                    <span>{{ pick('Next Page (Automatic)', 'Halaman Berikutnya (Otomatis)') }}</span>
                    <Check v-if="!currentTargetPageId" class="size-3.5 shrink-0" />
                  </button>
                  <button
                    v-for="pg in funnelTargetPages"
                    :key="pg.id"
                    type="button"
                    @click="selectTargetPage(pg.id)"
                    :class="currentTargetPageId === pg.id ? 'bg-black/5 font-medium text-black' : 'text-neutral-700 hover:bg-black/5'"
                    class="w-full text-left px-3.5 py-2 text-[12px] font-707 flex items-center justify-between gap-2 transition-colors cursor-pointer border-b border-neutral-100 last:border-b-0"
                  >
                    <span class="leading-snug">{{ pg.label }}</span>
                    <Check v-if="currentTargetPageId === pg.id" class="size-3.5 shrink-0" />
                  </button>
                </div>
              </Teleport>
            </div>

            <button
              v-if="!existingPassPage"
              type="button"
              @click="setupDirectPassPage"
              class="apple-glass-btn w-full h-[34px] rounded-[8px] font-707 text-[11.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all mt-1"
            >
              <Ticket class="size-3.5 text-[#0D72CB]" />
              <span>{{ pick('Create Pass Page & Link (Skip Form)', 'Buat Halaman Tiket & Hubungkan (Lewati Form)') }}</span>
            </button>
            <button
              v-else-if="currentTargetPageId !== existingPassPage.id"
              type="button"
              @click="selectTargetPage(existingPassPage.id)"
              class="apple-glass-btn w-full h-[32px] rounded-[8px] font-707 text-[11.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all mt-1"
            >
              <Ticket class="size-3.5 text-[#0D72CB]" />
              <span>{{ pick('Skip Form → Jump Directly to Pass', 'Lewati Form → Langsung ke Tiket') }}</span>
            </button>
            <p
              v-else
              class="text-[11px] leading-[15px] text-neutral-500 mt-0.5"
            >
              {{ pick('Verified guests skip forms and receive their pass directly from their database record.', 'Tamu terverifikasi langsung melewati form dan mendapat tiket dari data database mereka.') }}
            </p>
          </div>
        </div>
      </InspectorSection>

      <!-- 5. "Why we need this" Reassurance Note -->
      <InspectorSection
        :title="pick('&quot;Why we need this&quot; Note', 'Info &quot;Kenapa ini diperlukan&quot;')"
        :default-open="false"
        :summary="isWhyWeNeedThisEnabled ? pick('On', 'Aktif') : pick('Off', 'Nonaktif')"
      >
        <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full">
          <!-- Standard Apple Liquid Glass Toggle Switch -->
          <div class="flex items-center justify-between gap-3 w-full">
            <div class="flex flex-col min-w-0">
              <span class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Show helper link & pop-up', 'Tampilkan tautan & pop-up bantuan') }}
              </span>
              <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                {{ pick('Reassures guests why their details are needed.', 'Menjelaskan kepada tamu kenapa data mereka diminta.') }}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="isWhyWeNeedThisEnabled"
              @click="updateProp('showWhyWeNeedThis', !isWhyWeNeedThisEnabled)"
              class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
              :class="{ 'is-on': isWhyWeNeedThisEnabled }"
            >
              <span
                class="apple-glass-switch-thumb size-[18px]"
                :class="isWhyWeNeedThisEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <template v-if="isWhyWeNeedThisEnabled">
            <!-- Link Label -->
            <div class="flex flex-col gap-[6px] w-full">
              <p class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Link Label', 'Label Tautan') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
                <input
                  :value="widget.props.whyWeNeedThisLabel || ''"
                  @input="updateProp('whyWeNeedThisLabel', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Why we need this"
                  class="w-full pr-[30px] text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="widget.props.whyWeNeedThisLabel"
                  field-role="notice link"
                  widget-type="AccessVerification"
                  @apply="updateProp('whyWeNeedThisLabel', $event)"
                />
              </div>
            </div>

            <!-- Bottom Sheet Explanation Copy -->
            <div class="flex flex-col gap-[6px] w-full">
              <p class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Pop-up Explanation', 'Penjelasan Pop-up') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[78px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
                <textarea
                  :value="widget.props.whyWeNeedThisBody || ''"
                  @input="updateProp('whyWeNeedThisBody', ($event.target as HTMLTextAreaElement).value)"
                  rows="3"
                  placeholder="Explain why you ask for this (shown in a bottom sheet when tapped)."
                  class="w-full pr-[30px] text-[12px] font-707 text-black bg-transparent outline-none resize-y placeholder:text-neutral-400 leading-[18px]"
                />
                <AiRefineButton
                  :text="widget.props.whyWeNeedThisBody"
                  field-role="modal body"
                  widget-type="AccessVerification"
                  :sibling-context="widget.props.whyWeNeedThisLabel"
                  :multiline="true"
                  @apply="updateProp('whyWeNeedThisBody', $event)"
                />
              </div>
            </div>
          </template>

          <!-- Invited List Setup Note -->
          <div class="p-3 rounded-[12px] bg-neutral-50/90 border border-black/5 text-[11px] leading-[16px] text-neutral-600 mt-1">
            <template v-if="isId">
              Upload daftar tamu (Excel/CSV) di <strong class="text-black font-medium">Hub → Tamu → Daftar Undangan</strong>, lalu aktifkan <strong class="text-black font-medium">Daftar Undangan</strong> di <strong class="text-black font-medium">Aturan</strong>.
            </template>
            <template v-else>
              Upload your guest Excel/CSV in <strong class="text-black font-medium">Hub → Guest Database → Invited List</strong>, then turn on <strong class="text-black font-medium">Invited List</strong> in <strong class="text-black font-medium">Rules</strong>.
            </template>
          </div>
        </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { X, ChevronDown, ChevronUp, Check, RefreshCw, Eye, Ticket } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import { getFunnelTargetPages } from './ctaActions.ts';
import { fetchAllowlistApi, type AllowlistEntry } from '../hub/hubUtils.ts';

interface ConfirmFieldConfig {
  key: string;
  label: string;
  enabled: boolean;
}

const props = defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick, isId } = useI18n();

const targetDropdownRef = ref<HTMLElement | null>(null);
const isTargetDropdownOpen = ref(false);
const { style: targetPopoverStyle, menuRef: targetMenuRef } = useModalPopover(
  targetDropdownRef,
  isTargetDropdownOpen,
  { matchWidth: true }
);

const allowlistLoading = ref(false);
const allowlistEntries = ref<AllowlistEntry[]>([]);
const allowlistColumns = ref<string[]>([]);
let loadedForProjectId = '';

const allowlistCount = computed(() => allowlistEntries.value.length);

const headingSizeOptions = [
  { id: 'heading-1', label: 'XL' },
  { id: 'heading-2', label: 'L' },
  { id: 'heading-3', label: 'M' },
  { id: 'heading-4', label: 'S' }
];

const verifyModeOptions = computed(() => [
  { id: 'phone' as const, label: 'WhatsApp' },
  { id: 'custom' as const, label: pick('Employee ID / Col', 'Employee ID / Kolom') },
  { id: 'email' as const, label: 'Email' },
  { id: 'name' as const, label: pick('Full Name', 'Nama Lengkap') }
]);

const fallbackModeOptions = computed(() => [
  { id: 'email' as const, label: 'Email' },
  { id: 'custom' as const, label: pick('Employee ID / Col', 'Employee ID / Kolom') },
  { id: 'phone' as const, label: 'WhatsApp' },
  { id: 'name' as const, label: pick('Full Name', 'Nama Lengkap') }
]);

const isFallbackEnabled = computed(() => widget.value?.props?.fallbackEnabled === true);

const activeFallbackField = computed<'phone' | 'email' | 'name' | 'custom'>(() => {
  const raw = String(widget.value?.props?.fallbackField || 'email');
  if (raw === 'phone' || raw === 'email' || raw === 'name' || raw === 'custom') return raw;
  return 'email';
});

const activeFallbackCustomColumn = computed(() => String(widget.value?.props?.fallbackCustomColumn || ''));

const fallbackMethodBadge = computed(() => {
  if (activeFallbackField.value === 'email') return 'Email';
  if (activeFallbackField.value === 'phone') return 'WhatsApp';
  if (activeFallbackField.value === 'name') return pick('Full Name', 'Nama');
  return activeFallbackCustomColumn.value.trim() || pick('Employee ID', 'Employee ID');
});

const BUILTIN_FIELD_DEFS = [
  { key: 'full_name', defaultLabel: 'Full Name', sourceColumn: 'Full Name' },
  { key: 'phone', defaultLabel: 'WhatsApp', sourceColumn: 'WhatsApp' },
  { key: 'email', defaultLabel: 'Email', sourceColumn: 'Email' },
  { key: 'note', defaultLabel: 'Note', sourceColumn: 'Note' }
];

const widget = computed(() => {
  if (editorStore.selectedWidget?.type === 'AccessVerification') {
    return editorStore.selectedWidget;
  }
  return editorStore.currentPage.widget_tree.find(w => w.type === 'AccessVerification') || null;
});

const activeVerifyField = computed<'phone' | 'email' | 'name' | 'custom'>(() => {
  const raw = String(widget.value?.props?.verifyField || 'phone');
  if (raw === 'email' || raw === 'name' || raw === 'custom') return raw;
  return 'phone';
});

const activeCustomColumn = computed(() => String(widget.value?.props?.verifyCustomColumn || ''));

const activeMethodBadge = computed(() => {
  if (activeVerifyField.value === 'email') return 'Email';
  if (activeVerifyField.value === 'name') return pick('Full Name', 'Nama');
  if (activeVerifyField.value === 'custom') {
    return activeCustomColumn.value.trim() || pick('Sheet Column', 'Kolom Sheet');
  }
  return 'WhatsApp';
});

const defaultTitleForMethod = computed(() => {
  if (activeVerifyField.value === 'email') return 'VERIFY YOUR EMAIL';
  if (activeVerifyField.value === 'name') return 'VERIFY YOUR NAME';
  if (activeVerifyField.value === 'custom') {
    const col = activeCustomColumn.value.trim();
    return col ? `ENTER YOUR ${col.toUpperCase()}` : 'VERIFY YOUR INVITATION';
  }
  return 'VERIFY YOUR WHATSAPP';
});

const defaultSubtitleForMethod = computed(() => {
  if (activeVerifyField.value === 'email') return 'Enter your registered email address to verify your invitation and continue.';
  if (activeVerifyField.value === 'name') return 'Enter your full name as registered on the guest list to continue.';
  if (activeVerifyField.value === 'custom') {
    const col = activeCustomColumn.value.trim() || 'ID';
    return `Enter your registered ${col} to verify your details and continue.`;
  }
  return 'Enter your registered WhatsApp number to verify your invitation and continue.';
});

const defaultPlaceholderForMethod = computed(() => {
  if (activeVerifyField.value === 'email') return 'name@company.com';
  if (activeVerifyField.value === 'name') return 'Andika Fadhillah Hidayat';
  if (activeVerifyField.value === 'custom') {
    const col = activeCustomColumn.value.trim();
    const sample = col ? sampleValueFor(col) : '';
    return sample || '707-011-0124';
  }
  return '812 1234 5678';
});

const isConfirmationEnabled = computed(() => widget.value?.props?.confirmationEnabled === true);

/** Exact set of valid columns currently present in the campaign's uploaded Invited List. */
const availableDbColumns = computed<Array<{ key: string; defaultLabel: string; sourceColumn: string }>>(() => {
  const cols: Array<{ key: string; defaultLabel: string; sourceColumn: string }> = [];
  if (allowlistEntries.value.length === 0) return cols;

  for (const b of BUILTIN_FIELD_DEFS) {
    const hasData = allowlistEntries.value.some(e => Boolean(String((e as any)[b.key] || '').trim()));
    if (hasData) cols.push(b);
  }
  for (const extra of allowlistColumns.value) {
    if (!cols.some(c => c.key.toLowerCase() === extra.toLowerCase())) {
      cols.push({ key: extra, defaultLabel: extra, sourceColumn: extra });
    }
  }
  return cols;
});

const confirmationFieldsList = computed<Array<ConfirmFieldConfig & { sourceColumn: string }>>(() => {
  const dbCols = availableDbColumns.value;
  if (dbCols.length === 0) return [];

  const validByLower = new Map<string, { key: string; defaultLabel: string; sourceColumn: string }>();
  for (const col of dbCols) {
    validByLower.set(col.key.toLowerCase(), col);
  }

  const saved: ConfirmFieldConfig[] = Array.isArray(widget.value?.props?.confirmationFields)
    ? widget.value!.props.confirmationFields.filter((x: any) => x && typeof x.key === 'string')
    : [];

  const ordered: Array<ConfirmFieldConfig & { sourceColumn: string }> = [];
  const added = new Set<string>();

  // 1. Preserve order & custom display labels for saved fields that STILL exist in the uploaded database
  for (const item of saved) {
    const lower = item.key.toLowerCase();
    const valid = validByLower.get(lower);
    if (!valid || added.has(lower)) continue;
    added.add(lower);
    ordered.push({
      key: valid.key,
      label: item.label || valid.defaultLabel,
      enabled: item.enabled !== false,
      sourceColumn: valid.sourceColumn
    });
  }

  // 2. Append any newly-imported columns from the Guest Database automatically
  const hasSavedValid = ordered.length > 0;
  for (const col of dbCols) {
    const lower = col.key.toLowerCase();
    if (added.has(lower)) continue;
    added.add(lower);
    ordered.push({
      key: col.key,
      label: col.defaultLabel,
      enabled: !hasSavedValid,
      sourceColumn: col.sourceColumn
    });
  }

  return ordered;
});

const enabledConfirmFieldCount = computed(() =>
  confirmationFieldsList.value.filter(f => f.enabled).length
);

function sampleValueFor(key: string): string {
  const first = allowlistEntries.value.find(e => {
    if (key === 'full_name') return Boolean(e.full_name);
    if (key === 'phone') return Boolean(e.phone);
    if (key === 'email') return Boolean(e.email);
    if (key === 'note') return Boolean(e.note);
    return Boolean(e.extra_fields?.[key]);
  });
  if (!first) return '';
  if (key === 'full_name') return first.full_name;
  if (key === 'phone') return first.phone;
  if (key === 'email') return first.email;
  if (key === 'note') return first.note || '';
  return first.extra_fields?.[key] || '';
}

async function loadAllowlistSchema(force = false) {
  const projectId = editorStore.currentProjectId || editorStore.currentPage?.id;
  if (!projectId) return;
  if (!force && loadedForProjectId === projectId && allowlistEntries.value.length > 0) return;
  allowlistLoading.value = true;
  try {
    const res = await fetchAllowlistApi(projectId);
    allowlistEntries.value = res.entries;
    allowlistColumns.value = res.columns;
    loadedForProjectId = projectId;

    // Cache a lightweight sample of the first guest's columns on the widget for live Ticket Summary preview in Studio
    if (widget.value && res.entries.length > 0) {
      const sampleRow = res.entries[0];
      const sampleMap: Record<string, string> = {};
      if (sampleRow.full_name) sampleMap.full_name = sampleRow.full_name;
      if (sampleRow.phone) sampleMap.phone = sampleRow.phone;
      if (sampleRow.email) sampleMap.email = sampleRow.email;
      if (sampleRow.note) sampleMap.note = sampleRow.note;
      if (sampleRow.extra_fields) Object.assign(sampleMap, sampleRow.extra_fields);
      editorStore.verificationDatabaseSample = sampleMap;
    }
  } catch {
    // Non-blocking: sidebar still works cleanly if allowlist hasn't been synced yet
  } finally {
    allowlistLoading.value = false;
  }
}

watch(
  () => [props.isOpen, editorStore.currentProjectId, Boolean(widget.value)],
  ([open, , hasWidget]) => {
    if (open || hasWidget) void loadAllowlistSchema(Boolean(open));
  },
  { immediate: true }
);

function commitConfirmFields(next: Array<ConfirmFieldConfig & { sourceColumn?: string }>) {
  const serialized: ConfirmFieldConfig[] = next.map(f => ({
    key: f.key,
    label: f.label,
    enabled: f.enabled
  }));
  updateProp('confirmationFields', serialized);
}

function toggleConfirmationEnabled() {
  const next = !isConfirmationEnabled.value;
  if (next && confirmationFieldsList.value.length > 0) {
    const seeded = confirmationFieldsList.value.map(f => ({
      key: f.key,
      label: f.label,
      enabled: true
    }));
    editorStore.updateWidgetProps(widget.value!.id, {
      confirmationEnabled: true,
      confirmationFields: seeded
    });
    return;
  }
  updateProp('confirmationEnabled', next);
}

function toggleConfirmField(key: string) {
  const next = confirmationFieldsList.value.map(f =>
    f.key === key ? { ...f, enabled: !f.enabled } : f
  );
  commitConfirmFields(next);
}

function updateConfirmFieldLabel(key: string, label: string) {
  const next = confirmationFieldsList.value.map(f =>
    f.key === key ? { ...f, label } : f
  );
  commitConfirmFields(next);
}

function moveConfirmField(index: number, delta: -1 | 1) {
  const list = [...confirmationFieldsList.value];
  const targetIdx = index + delta;
  if (targetIdx < 0 || targetIdx >= list.length) return;
  const [moved] = list.splice(index, 1);
  list.splice(targetIdx, 0, moved);
  commitConfirmFields(list);
}

function setVerifyField(mode: 'phone' | 'email' | 'name' | 'custom') {
  if (!widget.value) return;
  const patch: Record<string, any> = { verifyField: mode };
  if (mode === 'custom' && !activeCustomColumn.value && allowlistColumns.value.length > 0) {
    const idCol = allowlistColumns.value.find(c => /^(id|employee[\s_-]*id|nip|nik|code)$/i.test(c.trim()));
    patch.verifyCustomColumn = idCol || allowlistColumns.value[0];
  }
  editorStore.updateWidgetProps(widget.value.id, patch);
}

function setVerifyCustomColumn(col: string) {
  updateProp('verifyCustomColumn', col);
}

function toggleFallbackEnabled() {
  if (!widget.value) return;
  const next = !isFallbackEnabled.value;
  if (!next) {
    updateProp('fallbackEnabled', false);
    return;
  }
  // Smart default: pick Email if database has emails (and primary isn't Email), else Employee ID column if present
  const hasEmails = allowlistEntries.value.some(e => Boolean(e.email));
  const idCol = allowlistColumns.value.find(c => /^(id|employee[\s_-]*id|nip|nik|code)$/i.test(c.trim()));
  let fallbackField: 'email' | 'custom' | 'phone' | 'name' = activeFallbackField.value;
  let fallbackCustomColumn = activeFallbackCustomColumn.value;
  if (!widget.value.props.fallbackField) {
    if (activeVerifyField.value !== 'email' && hasEmails) {
      fallbackField = 'email';
    } else if (idCol && !(activeVerifyField.value === 'custom' && activeCustomColumn.value === idCol)) {
      fallbackField = 'custom';
      fallbackCustomColumn = idCol;
    } else {
      fallbackField = activeVerifyField.value === 'email' ? 'phone' : 'email';
    }
  }
  editorStore.updateWidgetProps(widget.value.id, {
    fallbackEnabled: true,
    fallbackField,
    ...(fallbackField === 'custom' && fallbackCustomColumn ? { fallbackCustomColumn } : {})
  });
}

function setFallbackField(mode: 'phone' | 'email' | 'name' | 'custom') {
  if (!widget.value) return;
  const patch: Record<string, any> = { fallbackField: mode };
  if (mode === 'custom' && !activeFallbackCustomColumn.value && allowlistColumns.value.length > 0) {
    const idCol = allowlistColumns.value.find(c => /^(id|employee[\s_-]*id|nip|nik|code)$/i.test(c.trim()));
    patch.fallbackCustomColumn = idCol || allowlistColumns.value[0];
  }
  editorStore.updateWidgetProps(widget.value.id, patch);
}

function triggerLiveFallbackPreview() {
  if (!widget.value) return;
  const fbLabel = fallbackMethodBadge.value;
  const primaryLabel = activeMethodBadge.value;
  editorStore.verificationConfirmPreview = null;
  editorStore.verificationFallbackPreview = {
    title: String(widget.value.props.fallbackTitle || '').trim() || `CAN'T FIND YOUR ${primaryLabel.toUpperCase()}?`,
    subtitle:
      String(widget.value.props.fallbackSubtitle || '').trim() ||
      `Your ${primaryLabel.toLowerCase()} may be listed differently in our database. Try verifying with your ${fbLabel} instead.`,
    primaryLabel: String(widget.value.props.fallbackPrimaryLabel || '').trim() || `VERIFY WITH ${fbLabel.toUpperCase()} INSTEAD`,
    secondaryLabel: String(widget.value.props.fallbackSecondaryLabel || '').trim() || `TRY ${primaryLabel.toUpperCase()} AGAIN`,
    fallbackLabel: fbLabel
  };
}

function triggerLiveConfirmationPreview() {
  if (!widget.value) return;
  const enabled = confirmationFieldsList.value.filter(f => f.enabled);
  const fields = (enabled.length ? enabled : confirmationFieldsList.value).map(f => ({
    key: f.key,
    label: f.label || f.sourceColumn,
    value: sampleValueFor(f.key) || '—'
  }));

  editorStore.verificationFallbackPreview = null;
  editorStore.verificationConfirmPreview = {
    title: String(widget.value.props.confirmationTitle || '').trim() || 'CONFIRM YOUR DETAILS',
    subtitle: String(widget.value.props.confirmationSubtitle || '').trim() || 'Please confirm that the details below belong to you.',
    primaryLabel: String(widget.value.props.confirmationPrimaryLabel || '').trim() || "YES, THAT'S ME",
    secondaryLabel: String(widget.value.props.confirmationSecondaryLabel || '').trim() || 'NOT ME, TRY AGAIN',
    fields
  };
}

const activeTitleTypographyId = computed(() =>
  String(widget.value?.props?.titleTypographyStyle || widget.value?.props?.typographyStyle || 'heading-3')
);

const activeHeadingSizeLabel = computed(() => {
  const match = headingSizeOptions.find(sz => sz.id === activeTitleTypographyId.value);
  return match ? match.label : 'H3';
});

const activeButtonVariant = computed<'black' | 'white'>(() =>
  (widget.value?.props?.buttonVariant || widget.value?.props?.variant || 'black') === 'white' ? 'white' : 'black'
);

const isWhyWeNeedThisEnabled = computed(() => widget.value?.props?.showWhyWeNeedThis !== false);

const currentTargetPageId = computed(() =>
  String(widget.value?.props?.targetPageId || widget.value?.props?.ctaTargetPageId || '')
);

const funnelTargetPages = computed(() =>
  getFunnelTargetPages(editorStore.pages || [], editorStore.currentPage?.id).filter(p => !p.isCurrent)
);

const selectedTargetPageLabel = computed(() => {
  if (!currentTargetPageId.value) {
    return pick('Next Page (Automatic)', 'Halaman Berikutnya (Otomatis)');
  }
  const found = funnelTargetPages.value.find(pg => pg.id === currentTargetPageId.value);
  return found ? found.label : pick('Next Page (Automatic)', 'Halaman Berikutnya (Otomatis)');
});

const existingPassPage = computed(() =>
  (editorStore.pages || []).find(
    p => p.kind !== 'ticket' && p.kind !== 'email' && (p.widget_tree || []).some(w => !w.isHidden && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass'))
  ) || null
);

function updateProp(key: string, value: any) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, { [key]: value });
}

function selectTargetPage(pageId: string) {
  isTargetDropdownOpen.value = false;
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    targetPageId: pageId,
    ctaTargetPageId: pageId
  });
}

function setupDirectPassPage() {
  if (!widget.value) return;
  const currentIdx = editorStore.activePageIndex;
  const verificationWidgetId = widget.value.id;

  // Reuse an immediately following blank funnel page (if one exists) rather than adding an extra empty page
  const nextPageCandidate = editorStore.pages[currentIdx + 1];
  const canReuseBlankNext = Boolean(
    nextPageCandidate &&
    nextPageCandidate.kind !== 'ticket' &&
    nextPageCandidate.kind !== 'email' &&
    (!Array.isArray(nextPageCandidate.widget_tree) || nextPageCandidate.widget_tree.length === 0)
  );

  let passPageIdx = currentIdx + 1;
  let passPageId = '';
  if (canReuseBlankNext) {
    passPageId = nextPageCandidate.id;
    editorStore.focusPage(passPageIdx);
  } else {
    const newPage = editorStore.insertPageAt(currentIdx + 1);
    if (!newPage?.id) return;
    passPageId = newPage.id;
    passPageIdx = editorStore.pages.findIndex(p => p.id === passPageId);
    if (passPageIdx >= 0) editorStore.focusPage(passPageIdx);
  }

  editorStore.addWidget('GuestEPass');
  editorStore.ensureTicketPage();

  // Wire Invite Check directly to the Pass Page and return focus to Invite Check
  editorStore.updateWidgetPropsOnPage(currentIdx, verificationWidgetId, {
    targetPageId: passPageId,
    ctaTargetPageId: passPageId
  });
  editorStore.focusPage(currentIdx);
  editorStore.selectWidget(verificationWidgetId);
  editorStore.openVerificationSidebar();
  editorStore.showToast(
    pick('Pass page ready — verified guests now skip forms and receive their pass directly.', 'Halaman tiket siap — tamu terverifikasi langsung melewati form dan menerima tiket.')
  );
}

function setTitleTypography(styleId: string) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    titleTypographyStyle: styleId,
    typographyStyle: styleId
  });
}

function updateButtonLabel(value: string) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    buttonLabel: value,
    label: value
  });
}

function setButtonVariant(variant: 'black' | 'white') {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    buttonVariant: variant,
    variant
  });
}
</script>
