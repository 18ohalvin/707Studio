<template>
  <!-- Choice Setup Sidebar Menu (Figma Node 276:4224) -->
  <aside 
    v-if="isOpen && currentWidget"
    ref="sidebarRef"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-node-id="276:4224"
    data-name="Choice Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <div class="flex items-center gap-2 min-w-0">
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('Choices', 'Pengaturan Pilihan') }}
        </p>
        <div v-if="isBilingualCampaign" class="inline-flex rounded-[7px] bg-black/[0.05] p-[2px]">
          <button
            type="button"
            @click="editorStore.previewGuestLocale = 'en'"
            class="px-[8px] py-[2px] text-[10.5px] font-medium rounded-[5px] cursor-pointer transition-colors"
            :class="editorStore.previewGuestLocale !== 'id' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
          >EN</button>
          <button
            type="button"
            @click="editorStore.previewGuestLocale = 'id'"
            class="px-[8px] py-[2px] text-[10.5px] font-medium rounded-[5px] cursor-pointer transition-colors"
            :class="editorStore.previewGuestLocale === 'id' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
          >ID</button>
        </div>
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
      <!-- 1. Layout & Options (Open by default) -->
      <InspectorSection :title="pick('Layout & Options', 'Tampilan & Opsi')" :default-open="true">
      <!-- 1. Choice Style Variant (4 Variants with Minimal Icons) -->
      <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Choice Style', 'Tampilan Pilihan') }}
            </p>
            <InfoHint :text="pick('Pick how choices look on the page.', 'Pilih tampilan opsi pilihan di halaman.')" />
          </div>
          <span class="text-[10px] uppercase font-mono text-neutral-400">
            {{ variantLabel }}
          </span>
        </div>
        <div class="grid grid-cols-3 gap-[8px] w-full pt-1">
          <button 
            v-for="v in variants" 
            :key="v.id"
            type="button"
            @click="setVariant(v.id)"
            class="flex flex-col gap-[6px] items-center p-2 rounded-[11px] transition-all cursor-pointer group"
            :class="variant === v.id ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
          >
            <div 
              class="size-[34px] rounded-full flex items-center justify-center transition-all duration-150 shrink-0 border border-current/15"
              :class="variant === v.id ? 'bg-current/15' : 'bg-current/[0.05]'"
            >
              <component :is="v.icon" class="size-4 stroke-[1.75]" />
            </div>
            <span 
              class="font-707 text-[10px] leading-tight text-center truncate w-full"
              :class="variant === v.id ? 'font-medium' : 'font-normal'"
            >
              {{ v.label }}
            </span>
          </button>
        </div>

        <!-- Grid Columns Option for Image Matrix (Directly under layout) -->
        <div v-if="variant === 'image-grid'" class="flex flex-col gap-[10px] w-full pt-3 border-t border-[#f0f0f0]">
          <div class="flex items-center justify-between w-full">
            <span class="font-707 text-[12px] font-medium text-neutral-700">{{ pick('Columns', 'Jumlah Kolom') }}</span>
            <span class="font-707 text-[11px] font-medium text-black px-2 py-0.5 bg-neutral-100 rounded-full">
              {{ gridColumns === 1 ? pick('1 Col', '1 Kolom') : pick('{n} Cols', '{n} Kolom', { n: gridColumns }) }}
            </span>
          </div>

          <!-- Block Table Selector (1, 2, 3, 4 Columns) -->
          <div class="grid grid-cols-4 gap-[8px] w-full">
            <button 
              v-for="col in [1, 2, 3, 4]" 
              :key="col"
              type="button"
              @click="setGridColumns(col)"
              :class="gridColumns === col ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
              class="h-[40px] rounded-[10px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all font-707"
            >
              <div class="flex gap-[2px] items-center h-[10px]">
                <div 
                  v-for="b in col" 
                  :key="b" 
                  class="w-[4px] h-[9px] rounded-[1px] bg-current" 
                  :class="gridColumns === col ? 'opacity-90' : 'opacity-45'"
                />
              </div>
              <span class="text-[10px] font-medium">{{ pick('{n} Col', '{n} Kol', { n: col }) }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 2. Title & Subtitle Input -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Heading', 'Judul') }}
          </p>
          <div class="relative border border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
            <AutoGrowTextarea
              v-model="title"
              :placeholder="pick('e.g. SELECT ARRIVALS', 'cth. PILIH HARI KEHADIRAN')"
              input-class="pr-[30px] text-[13px] leading-[20px] font-707 text-black placeholder:text-neutral-400 uppercase tracking-tight"
            />
            <AiRefineButton
              :text="title"
              field-role="heading"
              widget-type="MultipleChoice"
              :sibling-context="subtitle"
              :multiline="true"
              @apply="title = $event"
            />
          </div>
        </div>

        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Subtitle', 'Subjudul') }}
          </p>
          <div class="relative border border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
            <AutoGrowTextarea
              v-model="subtitle"
              :placeholder="pick('e.g. Choose your preferred attendance day below.', 'cth. Pilih jadwal yang kamu inginkan di bawah.')"
              input-class="pr-[30px] text-[13px] leading-[20px] font-707 text-black placeholder:text-neutral-400"
            />
            <AiRefineButton
              :text="subtitle"
              field-role="subtitle"
              widget-type="MultipleChoice"
              :sibling-context="title"
              :multiline="true"
              @apply="subtitle = $event"
            />
          </div>
        </div>

        <!-- Terms / Rules Body Copy (Terms Agreement variant) -->
        <div v-if="variant === 'disclaimer-agree'" class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Disclaimer / Terms Copy', 'Isi Syarat & Ketentuan') }}
          </p>
          <div class="relative border border-[#aaa] focus-within:border-black border-solid flex min-h-[76px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
            <AutoGrowTextarea
              v-model="disclaimerBody"
              :placeholder="pick('Statement 1...\nStatement 2...', 'Ketentuan 1...\nKetentuan 2...')"
              input-class="pr-[30px] text-[12.5px] leading-[19px] font-707 text-black placeholder:text-neutral-400"
            />
            <AiRefineButton
              :text="disclaimerBody"
              field-role="disclaimer terms"
              widget-type="MultipleChoice"
              :sibling-context="title"
              :multiline="true"
              @apply="disclaimerBody = $event"
            />
          </div>
        </div>
      </div>

      <!-- Options Manager -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pt-[20px] shrink-0 w-full">
        <!-- Option Source Switcher (Custom vs Project Event Dates) -->
        <div v-if="!isDisclaimerVariant" class="flex flex-col gap-[10px] w-full">
          <div class="flex items-center justify-between w-full gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black truncate">
                {{ pick('Option Type', 'Tipe Pilihan') }}
              </p>
              <InfoHint :text="pick('Type custom options manually or auto-fill directly from Project Settings event dates.', 'Ketik pilihan manual atau isi otomatis dari tanggal acara di Pengaturan Proyek.')" />
            </div>
            <div class="flex gap-[6px] items-center shrink-0">
              <button
                type="button"
                @click="setOptionsSource('custom')"
                :class="optionsSource === 'custom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-2.5 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] whitespace-nowrap cursor-pointer"
              >
                {{ pick('Custom', 'Manual') }}
              </button>
              <button
                type="button"
                @click="setOptionsSource('event_dates')"
                :class="optionsSource === 'event_dates' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-2.5 h-[30px] rounded-[6px] flex items-center justify-center gap-1 font-707 text-[11.5px] whitespace-nowrap cursor-pointer"
              >
                <Calendar class="w-3 h-3" />
                <span>{{ pick('Event Dates', 'Tanggal Acara') }}</span>
              </button>
            </div>
          </div>

          <!-- Project Settings Event Dates Sync Card -->
          <div
            v-if="optionsSource === 'event_dates'"
            class="flex flex-col gap-[8px] p-[12px] rounded-[10px] bg-black/[0.03] border border-black/[0.08] w-full"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-707 font-medium text-[10.5px] uppercase tracking-[0.05em] text-black/55">
                {{ pick('Project Settings Dates', 'Tanggal di Pengaturan Proyek') }}
              </span>
              <span v-if="syncedCampaignDates" class="font-707 text-[10px] font-medium text-[#0D72CB]">
                {{ pick('{n} days', '{n} hari', { n: syncedCampaignDateList.length }) }}
              </span>
            </div>
            <p class="font-707 font-medium text-[12px] text-black leading-[16px]">
              {{ syncedCampaignDateLabel }}
            </p>
            <div class="flex flex-wrap items-center gap-[8px] pt-[2px]">
              <button
                v-if="syncedCampaignDates"
                type="button"
                @click="syncOptionsFromProjectDates(false)"
                class="apple-glass-btn-dark px-2.5 h-[26px] rounded-[6px] font-707 text-[11px] font-medium cursor-pointer"
              >
                {{ pick('Sync All Dates', 'Sinkron Semua') }}
              </button>
              <button
                v-if="syncedCampaignDates && upcomingCampaignDateList.length > 0 && upcomingCampaignDateList.length < syncedCampaignDateList.length"
                type="button"
                @click="syncOptionsFromProjectDates(true)"
                class="apple-glass-btn px-2.5 h-[26px] rounded-[6px] font-707 text-[11px] font-medium cursor-pointer"
              >
                {{ pick('From Today Only ({n})', 'Mulai Hari Ini ({n})', { n: upcomingCampaignDateList.length }) }}
              </button>
              <button
                type="button"
                @click="openProjectSettingsDates"
                class="font-707 text-[11px] font-medium text-black/65 hover:text-black underline underline-offset-2 bg-transparent border-0 p-0 cursor-pointer"
              >
                {{ pick('Edit dates', 'Ubah tanggal') }}
              </button>
            </div>
            <label class="flex items-center justify-between gap-2 pt-[6px] border-t border-black/[0.06] cursor-pointer">
              <span class="font-707 text-[11.5px] text-black">{{ pick('Auto-disable past dates (WIB)', 'Nonaktifkan tanggal lewat (WIB)') }}</span>
              <input
                type="checkbox"
                :checked="hidePastDateOptions"
                @change="setHidePastDateOptions(($event.target as HTMLInputElement).checked)"
                class="size-[14px] accent-black cursor-pointer shrink-0"
              />
            </label>
          </div>
        </div>

        <div class="flex items-center justify-between w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{
              variant === 'disclaimer-agree'
                ? pick('Agreement Checkbox', 'Kotak Persetujuan')
                : (variant === 'disclaimer-checklist'
                  ? pick('Checklist Points ({count})', 'Poin Pernyataan ({count})', { count: options.length })
                  : pick('Options ({count})', 'Daftar Pilihan ({count})', { count: options.length }))
            }}
          </p>
          <button 
            v-if="variant !== 'disclaimer-agree'"
            type="button"
            @click="addOption"
            class="apple-glass-btn px-2.5 h-[28px] rounded-[6px] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
          >
            <Plus class="w-3 h-3" />
            <span>{{ variant === 'disclaimer-checklist' ? pick('Add Point', 'Tambah Poin') : pick('Add Option', 'Tambah Pilihan') }}</span>
          </button>
        </div>

        <!-- Options items list -->
        <div class="flex flex-col gap-[10px] w-full">
          <div 
            v-for="(opt, idx) in options" 
            :key="opt.id"
            class="flex flex-col gap-2 p-3 bg-white rounded-[8px] border border-[#d9d9d9] shadow-sm transition-all group"
          >
            <!-- Top Row: Order Index, Custom Option Title Input, Default Selected Checkbox, and Delete -->
            <div class="flex items-start gap-2 w-full">
              <span class="size-5 mt-1.5 rounded-full bg-neutral-100 flex items-center justify-center font-mono text-[10px] text-neutral-500 font-bold shrink-0">
                {{ idx + 1 }}
              </span>

              <!-- Editable Custom Option Title Input (Multi-line auto-grow for Disclaimers, clean single-line for Choices) -->
              <div v-if="isDisclaimerVariant" class="relative border border-[#ccc] focus-within:border-black rounded-[6px] px-2.5 py-1.5 min-h-[34px] flex items-start flex-1 bg-white transition-colors">
                <AutoGrowTextarea
                  :model-value="opt.label"
                  @update:model-value="updateOptionLabel(idx, $event)"
                  :placeholder="getAutomaticOptionLabel(variant, idx)"
                  input-class="pr-[28px] font-707 text-[12px] leading-[17px] font-medium text-black placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="opt.label"
                  field-role="disclaimer statement"
                  widget-type="MultipleChoice"
                  :sibling-context="title"
                  :multiline="true"
                  @apply="updateOptionLabel(idx, $event)"
                />
              </div>
              <div v-else class="relative border border-[#ccc] focus-within:border-black rounded-[6px] px-2.5 h-[32px] flex items-center flex-1 bg-white transition-colors">
                <input 
                  :value="opt.label"
                  @input="updateOptionLabel(idx, ($event.target as HTMLInputElement).value)"
                  :placeholder="getAutomaticOptionLabel(variant, idx)"
                  class="w-full pr-[28px] font-707 text-[12px] font-medium text-black focus:outline-none placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="opt.label"
                  field-role="choice option"
                  widget-type="MultipleChoice"
                  :sibling-context="title"
                  @apply="updateOptionLabel(idx, $event)"
                />
              </div>

              <!-- Default Selected Toggle Button -->
              <button 
                type="button"
                @click="toggleOptionSelected(opt.id)"
                :class="isOptionSelected(opt.id) ? 'apple-glass-btn-dark' : 'apple-glass-btn opacity-75 hover:opacity-100'"
                class="size-[32px] rounded-[8px] flex items-center justify-center cursor-pointer transition-all shrink-0"
                :title="pick('Pre-select by default', 'Tandai terpilih otomatis')"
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

            <!-- Places for this option (when limitPlaces active) -->
            <div v-if="limitPlaces" class="flex items-center gap-2 pl-7">
              <template v-if="capacityMode !== 'overall'">
                <span class="font-707 text-[11px] font-medium text-neutral-600 shrink-0">{{ pick('Quota', 'Kuota') }}</span>
                <div
                  v-if="!opt.unlimited"
                  class="border border-[#ccc] focus-within:border-black rounded-[6px] px-2.5 h-[28px] flex items-center flex-1 bg-white transition-colors"
                >
                  <input 
                    :value="opt.slotsCapacity ?? ''"
                    @input="updateOptionField(idx, { slotsCapacity: ($event.target as HTMLInputElement).value.replace(/[^\d]/g, ''), unlimited: false })"
                    inputmode="numeric"
                    :placeholder="globalSlotsCapacity ? pick('{n} (default)', '{n} (bawaan)', { n: globalSlotsCapacity }) : pick('Unlimited', 'Tanpa batas')"
                    class="w-full font-707 text-[11px] font-medium text-black focus:outline-none placeholder:text-neutral-400"
                  />
                </div>
                <span v-else class="font-707 text-[11px] text-neutral-400 flex-1">{{ pick('Unlimited', 'Tanpa batas') }}</span>
                <button
                  type="button"
                  @click="toggleOptionCapacityEnabled(idx)"
                  :class="isOptionCapacityActive(opt) ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
                  class="h-[28px] px-2.5 rounded-full font-707 text-[10.5px] font-medium cursor-pointer transition-all shrink-0"
                  :title="isOptionCapacityActive(opt) ? pick('Remove limit for this option', 'Jadikan pilihan ini tanpa batas') : pick('Set a limit for this option', 'Atur batas kuota pilihan ini')"
                >
                  {{ isOptionCapacityActive(opt) ? pick('Limited', 'Terbatas') : pick('Unlimited', 'Tanpa batas') }}
                </button>
              </template>
              <span v-else class="font-707 text-[11px] text-neutral-500 flex-1 truncate">
                {{ globalSlotsCapacity ? pick('Uses shared quota ({n})', 'Ikut kuota bersama ({n})', { n: globalSlotsCapacity }) : pick('Uses shared quota', 'Ikut kuota bersama') }}
              </span>
              <button 
                type="button"
                @click="updateOptionField(idx, { disabled: !opt.disabled })"
                :class="opt.disabled ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
                class="h-[28px] px-2.5 rounded-full font-707 text-[11px] font-medium cursor-pointer transition-all shrink-0"
                :title="pick('Close this option to new guests', 'Tutup pilihan ini untuk pendaftar baru')"
              >
                {{ opt.disabled ? pick('Closed', 'Ditutup') : pick('Close', 'Tutup') }}
              </button>
            </div>

            <!-- Optional Conditional Branching (One routing question per page) -->
            <div v-if="!otherRoutingQuestion" class="flex flex-col gap-1.5 pl-7 w-full">
              <div class="flex items-center gap-2">
                <span class="font-707 text-[10.5px] font-medium text-neutral-500 shrink-0">{{ pick('When Picked', 'Saat Dipilih') }}</span>
                <select
                  :value="opt.routeAction || 'default'"
                  @change="handleRouteActionChange(idx, ($event.target as HTMLSelectElement).value as any)"
                  class="flex-1 h-[28px] px-2 bg-white border border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] text-black focus:outline-none cursor-pointer"
                >
                  <option value="default">{{ pick('Normal Flow', 'Alur Biasa') }}</option>
                  <option value="page">{{ pick('Go to Page', 'Pindah Halaman') }}</option>
                  <option value="link">{{ pick('Open Link', 'Buka Tautan') }}</option>
                  <option value="modal">{{ pick('Show Pop-up', 'Tampilkan Pop-up') }}</option>
                </select>
              </div>
              <select
                v-if="opt.routeAction === 'page'"
                :value="opt.routeTargetPageId || ''"
                @change="updateOptionField(idx, { routeTargetPageId: ($event.target as HTMLSelectElement).value })"
                class="w-full h-[28px] px-2 bg-white border border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] text-black focus:outline-none cursor-pointer"
              >
                <option value="">{{ pick('Choose destination page...', 'Pilih halaman tujuan...') }}</option>
                <option v-for="pg in funnelTargetPages" :key="pg.id" :value="pg.id" :disabled="pg.isCurrent">
                  {{ formatFunnelPageLabel(pg.label) }}{{ pg.isCurrent ? pick(' (Current)', ' (Saat ini)') : '' }}
                </option>
              </select>
              <input
                v-if="opt.routeAction === 'link'"
                :value="opt.routeUrl || ''"
                @input="updateOptionField(idx, { routeUrl: ($event.target as HTMLInputElement).value })"
                :placeholder="pick('e.g. https://yoursite.com', 'cth. https://websitekamu.com')"
                class="w-full h-[28px] px-2.5 bg-white border border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] text-black focus:outline-none placeholder:text-neutral-400"
              />
              <button
                v-if="opt.routeAction === 'modal'"
                type="button"
                @click="openOptionModalSetup(idx)"
                class="apple-glass-btn w-full h-[30px] px-2.5 rounded-[6px] font-707 text-[11px] font-medium text-black flex items-center justify-between gap-2 cursor-pointer transition-all"
              >
                <span class="truncate">{{ pick('Edit Pop-up: {title}', 'Atur Pop-up: {title}', { title: opt.routeModalProps?.title || pick('Before You Continue', 'Sebelum Lanjut') }) }}</span>
                <Sliders class="size-3 shrink-0 text-neutral-600" />
              </button>
            </div>
            <div v-else-if="idx === 0" class="pl-7 w-full">
              <div class="px-2.5 py-2 rounded-[6px] bg-neutral-50 border border-black/8 flex items-center justify-between gap-2">
                <p class="font-707 text-[10.5px] leading-[15px] text-neutral-500">
                  {{ pick('Page routing is set by', 'Aturan pindah halaman diatur di') }} <span class="text-black font-medium">{{ otherRoutingQuestionTitle }}</span> {{ pick('(1 question per page).', '(maks. 1 pertanyaan per halaman).') }}
                </p>
                <button
                  type="button"
                  @click="selectOtherRoutingQuestion"
                  class="shrink-0 font-707 text-[10.5px] font-medium text-black underline underline-offset-2 cursor-pointer"
                >
                  {{ pick('Edit', 'Ubah') }}
                </button>
              </div>
            </div>

            <!-- Variant Specific Fields: Detailed Card Date Field -->
            <div v-if="variant === 'detailed-card'" class="flex flex-col gap-1.5 pl-7">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-707 font-medium text-neutral-600 flex items-center gap-1">
                  <Calendar class="w-3 h-3 text-neutral-400" />
                  <span>{{ pick('Date', 'Tanggal') }}</span>
                </span>
                <span class="text-[10px] font-mono text-neutral-400 font-medium">
                  {{ parseDateComponents(opt.sublabel).day }} {{ getMonthLabel(parseDateComponents(opt.sublabel).month) }} {{ parseDateComponents(opt.sublabel).year }}
                </span>
              </div>
              
              <div class="grid grid-cols-3 gap-1.5 w-full">
                <!-- Day Select -->
                <div class="relative">
                  <select 
                    :value="parseDateComponents(opt.sublabel).day"
                    @change="updateOptionDate(idx, 'day', ($event.target as HTMLSelectElement).value)"
                    class="w-full h-[30px] px-2 appearance-none bg-white border border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] font-medium text-black focus:outline-none cursor-pointer pr-5"
                  >
                    <option v-for="d in DAYS" :key="d" :value="d">{{ d }}</option>
                  </select>
                  <ChevronDown class="w-3 h-3 text-neutral-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <!-- Month Select -->
                <div class="relative">
                  <select 
                    :value="parseDateComponents(opt.sublabel).month"
                    @change="updateOptionDate(idx, 'month', ($event.target as HTMLSelectElement).value)"
                    class="w-full h-[30px] px-2 appearance-none bg-white border border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] font-medium text-black focus:outline-none cursor-pointer pr-5"
                  >
                    <option v-for="m in MONTHS" :key="m" :value="m">{{ getMonthLabel(m) }}</option>
                  </select>
                  <ChevronDown class="w-3 h-3 text-neutral-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <!-- Year Select -->
                <div class="relative">
                  <select 
                    :value="parseDateComponents(opt.sublabel).year"
                    @change="updateOptionDate(idx, 'year', ($event.target as HTMLSelectElement).value)"
                    class="w-full h-[30px] px-2 appearance-none bg-white border border-[#ccc] focus:border-black rounded-[6px] font-707 text-[11px] font-medium text-black focus:outline-none cursor-pointer pr-5"
                  >
                    <option v-for="y in YEARS" :key="y" :value="y">{{ y }}</option>
                  </select>
                  <ChevronDown class="w-3 h-3 text-neutral-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <!-- Description field (for detailed-card) -->
            <div v-if="variant === 'detailed-card'" class="pl-7">
              <div class="relative">
                <textarea 
                  v-model="opt.description"
                  rows="2"
                  :placeholder="pick('Short details for this option...', 'Deskripsi singkat pilihan ini...')"
                  class="w-full pr-[28px] font-707 text-[11px] text-neutral-700 focus:outline-none border border-[#ccc] focus:border-black rounded-[6px] p-1.5 resize-none leading-relaxed bg-white"
                />
                <AiRefineButton
                  :text="opt.description"
                  field-role="option description"
                  widget-type="MultipleChoice"
                  :sibling-context="opt.label"
                  :multiline="true"
                  @apply="updateOptionField(idx, { description: $event })"
                />
              </div>
            </div>

            <!-- Image Selector & Dropzone (for image-grid) -->
            <div v-if="variant === 'image-grid'" class="pl-7 w-full flex flex-col gap-2">
              <div 
                v-if="opt.imageUrl" 
                class="relative border border-[#d9d9d9] rounded-[8px] p-2 flex items-center justify-between bg-white hover:border-black transition-colors"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="size-[44px] rounded bg-neutral-50 overflow-hidden border border-neutral-200 shrink-0">
                    <img :src="sizedUrl(opt.imageUrl, 320)" :alt="opt.label" class="size-full object-cover" />
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span class="text-[11px] font-707 font-medium text-black truncate">{{ opt.label || pick('Option Image', 'Gambar Pilihan') }}</span>
                    <span class="text-[9px] font-707 text-neutral-400">{{ pick('3:4 ratio', 'Rasio 3:4') }}</span>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button 
                    type="button"
                    @click="openMediaGalleryForOption(opt.id)"
                    class="apple-glass-btn text-[10px] font-707 px-2 py-1 rounded-[6px] cursor-pointer"
                    :title="pick('Pick from Media Gallery', 'Pilih dari Galeri Media')"
                  >
                    {{ pick('Gallery', 'Galeri') }}
                  </button>
                  <button 
                    type="button"
                    @click="triggerOptionFileUpload(idx)"
                    class="apple-glass-btn text-[10px] font-707 px-2 py-1 rounded-[6px] cursor-pointer"
                    :title="pick('Upload from device', 'Unggah dari perangkat')"
                  >
                    {{ pick('Upload', 'Unggah') }}
                  </button>
                  <button 
                    type="button"
                    @click="removeOptionImage(idx)"
                    class="apple-glass-icon-btn size-6 rounded-[6px] flex items-center justify-center text-neutral-500 hover:text-red-600 cursor-pointer"
                    :title="pick('Remove image', 'Hapus gambar')"
                  >
                    <Trash2 class="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div 
                v-else
                @click="triggerOptionFileUpload(idx)"
                @dragover.prevent="activeDragOptionIdx = idx"
                @dragleave="activeDragOptionIdx = null"
                @drop.prevent="handleOptionImageDrop($event, idx)"
                :class="[
                  activeDragOptionIdx === idx ? 'border-black bg-neutral-100' : 'bg-[#f5f5f5] hover:bg-[#efefef] border-[#d9d9d9]',
                  'border border-dashed flex flex-col gap-1 py-3 px-3 items-center justify-center rounded-[8px] w-full cursor-pointer transition-all'
                ]"
              >
                <p class="font-707 text-[11px] text-neutral-700 text-center">
                  <button 
                    type="button" 
                    @click.stop="openMediaGalleryForOption(opt.id)"
                    class="font-medium text-black underline hover:text-neutral-700 cursor-pointer"
                  >
                    {{ pick('Choose from Gallery', 'Pilih dari Galeri') }}
                  </button>
                  <span>{{ pick(' or drop photo here', ' atau tarik foto ke sini') }}</span>
                </p>
                <span class="text-[9px] font-707 text-neutral-400">{{ pick('3:4 vertical frame', 'Bingkai vertikal 3:4') }}</span>
              </div>

              <!-- Hidden File Input for this option -->
              <input 
                type="file" 
                :ref="(el) => setFileInputRef(el, idx)" 
                accept="image/*" 
                @change="handleOptionFileChange($event, idx)" 
                class="hidden" 
              />
            </div>
          </div>
        </div>

        <!-- Quick Add Option Button -->
        <button 
          type="button"
          @click="addOption"
          class="w-full h-[36px] rounded-[8px] border border-dashed border-[#aaa] hover:border-black text-neutral-600 hover:text-black font-707 text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer bg-white/50"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>{{ pick('Add Option', 'Tambah Pilihan') }}</span>
        </button>
      </div>
      </InspectorSection>

      <!-- 2. Typography -->
      <InspectorSection :title="pick('Text Style', 'Gaya Teks')" :summary="currentTitleTypographyLabel">
      <!-- Title Typography Preset Dropdown -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Heading Style', 'Gaya Judul') }}
          </p>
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

        <!-- Option Tile Font Style Dropdown -->
        <div class="flex flex-col gap-[6px] w-full pt-1">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Option Label Style', 'Gaya Teks Pilihan') }}
          </p>
          <div class="relative w-full" ref="optionDropdownRef">
            <button 
              type="button"
              @click="isOptionDropdownOpen = !isOptionDropdownOpen"
              class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer bg-white"
            >
              <span class="font-707 font-normal text-[12px] leading-[18px] text-black whitespace-nowrap truncate">
                {{ currentOptionTypographyLabel }}
              </span>
              <ChevronDown 
                class="w-4 h-4 text-black transition-transform duration-150 shrink-0 ml-2" 
                :class="isOptionDropdownOpen ? 'rotate-180' : ''" 
              />
            </button>

            <!-- Dropdown Options Menu (Teleported to body to eliminate frame bleeding) -->
            <Teleport to="body">
              <div 
                v-if="isOptionDropdownOpen"
                ref="optionMenuRef"
                :style="optionPopoverStyle"
                class="editor-glass-popover rounded-[12px] overflow-y-auto py-1 animate-in fade-in duration-150 select-none"
              >
                <button 
                  v-for="opt in typographyOptions"
                  :key="opt.id"
                  type="button"
                  @click="selectOptionTypography(opt.id)"
                  :class="currentOptionTypographyId === opt.id ? 'bg-black/5 font-medium text-black' : 'text-neutral-700 hover:bg-black/5'"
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
      </div>
      </InspectorSection>

      <!-- 3. Rules & Capacity -->
      <InspectorSection :title="isDisclaimerVariant ? pick('Agreement Rules', 'Aturan Persetujuan') : pick('Rules & Quota', 'Aturan & Kuota')" :summary="isDisclaimerVariant ? (required ? pick('Must Agree', 'Wajib Setuju') : pick('Optional', 'Opsional')) : (allowMultiple ? pick('Pick Multiple', 'Pilih Banyak') : pick('Pick One', 'Pilih Satu'))">
      <!-- Selection Mode & Required Rules -->
      <div class="content-stretch flex flex-col gap-[16px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div v-if="!isDisclaimerVariant" class="flex items-center justify-between w-full gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black truncate">
              {{ pick('Selection Mode', 'Mode Pilihan') }}
            </p>
            <InfoHint :text="pick('Let guests pick just one option or multiple options.', 'Atur apakah tamu hanya bisa pilih satu atau boleh pilih banyak.')" />
          </div>
          <div class="flex gap-[6px] items-center shrink-0">
            <button 
              type="button"
              @click="setAllowMultiple(true)"
              :class="allowMultiple ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="px-2.5 h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] whitespace-nowrap cursor-pointer"
            >
              {{ pick('Pick Multiple', 'Pilih Banyak') }}
            </button>
            <button 
              type="button"
              @click="setAllowMultiple(false)"
              :class="!allowMultiple ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
              class="px-2.5 h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] whitespace-nowrap cursor-pointer"
            >
              {{ pick('Pick One', 'Pilih Satu') }}
            </button>
          </div>
        </div>

        <div v-if="!isDisclaimerVariant && allowMultiple" class="flex items-center justify-between w-full gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black truncate">
              {{ pick('Max Selections', 'Maks. Pilihan') }}
            </p>
            <InfoHint :text="pick('Limit how many options a guest can select (e.g. 2 days). Leave blank for unlimited.', 'Batasi jumlah opsi yang bisa dipilih tamu (mis. 2 hari). Kosongkan jika tanpa batas.')" />
          </div>
          <input
            type="number"
            min="1"
            max="50"
            :value="maxSelections"
            @input="onMaxSelectionsInput(($event.target as HTMLInputElement).value)"
            :placeholder="pick('No limit', 'Bebas')"
            class="w-[96px] h-[32px] px-[10px] rounded-[6px] border-[0.5px] border-[#aaa] focus:border-black bg-white text-[12px] font-707 text-black outline-none tabular-nums text-right"
          />
        </div>

        <div class="flex flex-col gap-1 w-full">
          <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Required', 'Wajib diisi') }}
              </p>
              <InfoHint :text="pick('Guests must pick at least one option before continuing.', 'Tamu harus memilih minimal satu opsi sebelum lanjut.')" />
            </div>
            <div class="flex gap-[6px] items-center">
              <button 
                type="button"
                @click="setRequired(false)"
                :disabled="limitPlaces"
                :class="[!required ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn', limitPlaces ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer']"
                class="w-[76px] h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[12px]"
              >
                {{ pick('Optional', 'Opsional') }}
              </button>
              <button 
                type="button"
                @click="setRequired(true)"
                :class="required ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="w-[76px] h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer"
              >
                {{ pick('Required', 'Wajib') }}
              </button>
            </div>
          </div>
          <p v-if="limitPlaces" class="font-707 text-[10.5px] text-amber-700 bg-amber-50/80 px-2 py-1 rounded-[5px] border border-amber-200/60 leading-normal mt-1">
            {{ pick('Always required while quota limit is on.', 'Otomatis wajib diisi saat batas kuota aktif.') }}
          </p>
        </div>

        <!-- Require All Checked Switch (Disclaimer Checklist) -->
        <div v-if="variant === 'disclaimer-checklist' && required" class="flex items-center justify-between w-full pt-1">
          <div class="flex flex-col min-w-0 pr-2">
            <p class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
              {{ pick('Require every box checked', 'Wajib centang semua kotak') }}
            </p>
            <p class="font-707 text-[10.5px] text-neutral-500 leading-[14px]">
              {{ pick('Guests must check every point to unlock Continue.', 'Tamu harus mencentang semua poin untuk lanjut.') }}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="requireAll"
            @click="requireAll = !requireAll"
            :class="{ 'is-on': requireAll }"
            class="apple-glass-switch h-[22px] w-[40px] shrink-0 focus:outline-none"
          >
            <span
              :class="requireAll ? 'translate-x-[18px]' : 'translate-x-0'"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
            />
          </button>
        </div>
      </div>

      <!-- Places (limit how many guests can take an option — hidden on Legal Disclaimer modes) -->
      <div v-if="!isDisclaimerVariant" class="content-stretch flex flex-col gap-[16px] items-start p-[24px] shrink-0 w-full">
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Quota Limit', 'Batas Kuota') }}
            </p>
            <InfoHint :text="pick('Limit how many guests can pick each option. Full options close automatically.', 'Batasi jumlah tamu untuk tiap pilihan. Pilihan yang penuh otomatis ditutup.')" />
          </div>
          <!-- Apple Liquid Glass Switch Toggle -->
          <button 
            type="button"
            role="switch"
            :aria-checked="limitPlaces"
            @click="limitPlaces = !limitPlaces"
            :class="{ 'is-on': limitPlaces }"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
          >
            <span 
              :class="limitPlaces ? 'translate-x-[18px]' : 'translate-x-0'"
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
            />
          </button>
        </div>

        <div v-if="limitPlaces" class="flex flex-col gap-[14px] w-full pt-1 animate-in fade-in slide-in-from-top-1 duration-150">
          <!-- Limit Mode: Per Option vs Overall Shared Pool -->
          <div class="flex items-center justify-between w-full gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="font-707 text-[12px] font-medium text-neutral-700 truncate">{{ pick('Quota Mode', 'Mode Kuota') }}</span>
              <InfoHint :text="pick('Per Option gives each choice its own quota. Shared Pool splits one total quota across all choices.', 'Per Pilihan memberi kuota masing-masing. Kuota Bersama membagi satu total kuota untuk semua pilihan.')" />
            </div>
            <div class="flex gap-[6px] items-center shrink-0">
              <button
                type="button"
                @click="capacityMode = 'per-option'"
                :class="capacityMode === 'per-option' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-2.5 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] whitespace-nowrap cursor-pointer transition-all"
              >
                {{ pick('Per Option', 'Per Pilihan') }}
              </button>
              <button
                type="button"
                @click="capacityMode = 'overall'"
                :class="capacityMode === 'overall' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-2.5 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[11.5px] whitespace-nowrap cursor-pointer transition-all"
              >
                {{ pick('Shared Pool', 'Kuota Bersama') }}
              </button>
            </div>
          </div>

          <!-- Overall Shared Pool Input -->
          <div v-if="capacityMode === 'overall'" class="flex flex-col gap-[6px]">
            <span class="font-707 text-[12px] font-medium text-neutral-700">{{ pick('Total Shared Quota', 'Total Kuota Bersama') }}</span>
            <div class="border border-[#aaa] focus-within:border-black rounded-[8px] px-3.5 h-[38px] flex items-center w-full bg-white transition-colors">
              <input 
                v-model="globalSlotsCapacity"
                inputmode="numeric"
                :placeholder="pick('e.g. 50', 'cth. 50')"
                class="w-full font-707 text-[13px] font-medium text-black focus:outline-none placeholder:text-neutral-400"
              />
            </div>
            <p class="font-707 text-[10.5px] text-neutral-500 leading-normal">
              {{ pick('One total quota shared by all choices here. Once reached, all options close.', 'Satu total kuota untuk semua pilihan di sini. Jika penuh, semua pilihan otomatis ditutup.') }}
            </p>
          </div>

          <!-- Per-Option Limits Inline Manager -->
          <div v-else class="flex flex-col gap-[10px]">
            <div class="flex flex-col gap-[6px]">
              <span class="font-707 text-[12px] font-medium text-neutral-700">{{ pick('Quota per Option', 'Kuota per Pilihan') }}</span>
              <div class="flex flex-col gap-1.5 w-full">
                <div
                  v-for="(opt, oIdx) in options"
                  :key="'cap_' + opt.id"
                  class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[7px] bg-neutral-50/80 border border-black/8"
                >
                  <span class="font-707 text-[11.5px] text-black truncate flex-1">{{ opt.label || pick('Option {n}', 'Pilihan {n}', { n: oIdx + 1 }) }}</span>
                  <div
                    v-if="isOptionCapacityActive(opt)"
                    class="border border-[#ccc] focus-within:border-black rounded-[6px] px-2 h-[28px] w-[88px] flex items-center bg-white transition-colors shrink-0"
                  >
                    <input
                      :value="opt.slotsCapacity ?? ''"
                      @input="updateOptionField(oIdx, { slotsCapacity: ($event.target as HTMLInputElement).value.replace(/[^\d]/g, ''), unlimited: false })"
                      inputmode="numeric"
                      :placeholder="globalSlotsCapacity ? `${globalSlotsCapacity}` : '50'"
                      class="w-full font-707 text-[11.5px] font-medium text-black text-right focus:outline-none placeholder:text-neutral-400"
                    />
                  </div>
                  <span v-else class="font-707 text-[11px] text-neutral-400 pr-1 shrink-0">{{ pick('Unlimited', 'Tanpa batas') }}</span>
                  <button
                    type="button"
                    role="switch"
                    :aria-checked="isOptionCapacityActive(opt)"
                    @click="toggleOptionCapacityEnabled(oIdx)"
                    :class="{ 'is-on': isOptionCapacityActive(opt) }"
                    class="apple-glass-switch h-[20px] w-[34px] focus:outline-none"
                    :title="isOptionCapacityActive(opt) ? pick('Turn off for unlimited', 'Matikan agar tanpa batas') : pick('Turn on to set a limit', 'Aktifkan untuk atur batas kuota')"
                  >
                    <span
                      :class="isOptionCapacityActive(opt) ? 'translate-x-[14px]' : 'translate-x-0'"
                      class="apple-glass-switch-thumb h-[15px] w-[15px]"
                    />
                  </button>
                </div>
              </div>
              <p class="font-707 text-[10.5px] text-neutral-500 leading-normal">
                {{ pick('Turn an option on to limit spots, or leave it off for unlimited.', 'Aktifkan opsi untuk membatasi kuota, atau biarkan nonaktif agar tanpa batas.') }}
              </p>
            </div>

            <div class="flex flex-col gap-[6px] pt-1 border-t border-black/5">
              <div class="flex items-center justify-between">
                <span class="font-707 text-[11.5px] font-medium text-neutral-600">{{ pick('Default Quota (Optional)', 'Kuota Bawaan (Opsional)') }}</span>
                <button
                  v-if="globalSlotsCapacity"
                  type="button"
                  @click="globalSlotsCapacity = ''"
                  class="font-707 text-[10.5px] text-neutral-500 hover:text-black underline underline-offset-2 cursor-pointer"
                >
                  {{ pick('Clear', 'Hapus') }}
                </button>
              </div>
              <div class="border border-[#aaa] focus-within:border-black rounded-[8px] px-3 h-[34px] flex items-center w-full bg-white transition-colors">
                <input 
                  v-model="globalSlotsCapacity"
                  inputmode="numeric"
                  :placeholder="pick('Leave blank for unlimited', 'Kosongkan untuk tanpa batas')"
                  class="w-full font-707 text-[12px] font-medium text-black focus:outline-none placeholder:text-neutral-400"
                />
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-1.5 w-full pt-1 border-t border-black/5">
            <div class="flex items-center justify-between w-full">
              <span class="font-707 text-[12px] font-medium text-neutral-700 inline-flex items-center gap-1.5">
                <span>{{ pick('Waitlist when full', 'Daftar tunggu jika penuh') }}</span>
                <InfoHint
                  :text="pick('Default for this choice block. If Spot Limit is turned on in Campaign Hub Rules, that setting takes priority.', 'Pengaturan bawaan pilihan ini. Jika Batas Kuota aktif di Aturan Campaign Hub, aturan tersebut yang diprioritaskan.')"
                />
              </span>
              <button 
                type="button"
                role="switch"
                :aria-checked="waitlistEnabled"
                @click="waitlistEnabled = !waitlistEnabled"
                :class="{ 'is-on': waitlistEnabled }"
                class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
              >
                <span 
                  :class="waitlistEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
                  class="apple-glass-switch-thumb h-[17px] w-[17px]"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { sizedUrl } from '../../services/responsiveImage.ts';
import { computed, ref } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { uploadMediaDirectly } from '../../services/mediaService.ts';
import type { ChoiceVariant, ChoiceOption } from '../../types/editor.ts';
import { getFunnelTargetPages, findRoutingChoiceWidget, DEFAULT_CHOICE_ROUTE_MODAL_PROPS } from './ctaActions.ts';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import AutoGrowTextarea from '../common/AutoGrowTextarea.vue';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import {
  resolveCampaignDatesFromEventConfig,
  generateDatesInRange,
  formatIsoDateShort,
  getTodayIsoInTz
} from '../../../server/src/timeSlotHelpers.ts';
import { 
  X,
  Plus, 
  Trash2, 
  Check, 
  ChevronDown, 
  Calendar, 
  Ticket, 
  ListChecks, 
  LayoutGrid, 
  Image as ImageIcon,
  ShieldCheck,
  CheckSquare,
  Sliders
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

const MONTH_LABELS_ID: Record<string, string> = {
  Jan: 'Jan',
  Feb: 'Feb',
  Mar: 'Mar',
  Apr: 'Apr',
  May: 'Mei',
  Jun: 'Jun',
  Jul: 'Jul',
  Aug: 'Agu',
  Sep: 'Sep',
  Oct: 'Okt',
  Nov: 'Nov',
  Dec: 'Des'
};

function getAutomaticOptionLabel(v: ChoiceVariant, index: number): string {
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
  if (v === 'disclaimer-checklist') return `Agreement statement ${index + 1}`;
  if (v === 'disclaimer-agree') return 'I have read and agree to the terms above.';
  return `Option ${index + 1}`;
}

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

function updateOptionLabel(index: number, val: string) {
  if (!currentWidget.value) return;
  const currentOptions = [...(currentWidget.value.props.options || [])];
  if (!currentOptions[index]) return;
  currentOptions[index] = {
    ...currentOptions[index],
    label: val
  };
  editorStore.updateWidgetProps(currentWidget.value.id, { options: currentOptions });
}

function updateOptionDate(index: number, part: 'day' | 'month' | 'year', val: string) {
  if (!currentWidget.value) return;
  const currentOptions = [...(currentWidget.value.props.options || [])];
  if (!currentOptions[index]) return;
  const parsed = parseDateComponents(currentOptions[index].sublabel);
  parsed[part] = val;
  currentOptions[index].sublabel = `${parsed.day} ${parsed.month} ${parsed.year}`;
  editorStore.updateWidgetProps(currentWidget.value.id, { options: currentOptions });
}

const editorStore = useEditorStore();
const { pick } = useI18n();

const campaignEventConfig = computed(() =>
  editorStore.pages[0]?.page_settings?.eventConfig || editorStore.currentPage?.page_settings?.eventConfig || null
);

const syncedCampaignDates = computed(() =>
  resolveCampaignDatesFromEventConfig(campaignEventConfig.value)
);

const syncedCampaignDateList = computed<string[]>(() => {
  const range = syncedCampaignDates.value;
  if (!range) return [];
  return generateDatesInRange(range.startDate, range.endDate);
});

const upcomingCampaignDateList = computed<string[]>(() => {
  const todayIso = getTodayIsoInTz(new Date(), 'Asia/Jakarta');
  return syncedCampaignDateList.value.filter(d => d >= todayIso);
});

const syncedCampaignDateLabel = computed(() => {
  const dates = syncedCampaignDates.value;
  if (!dates) {
    return pick('Not set in Project Settings yet', 'Belum diatur di Pengaturan Proyek');
  }
  if (dates.startDate === dates.endDate) {
    return formatIsoDateShort(dates.startDate, 'en');
  }
  return `${formatIsoDateShort(dates.startDate, 'en')} – ${formatIsoDateShort(dates.endDate, 'en')}`;
});

const optionsSource = computed<'custom' | 'event_dates'>(() =>
  currentWidget.value?.props?.optionsSource === 'event_dates' ? 'event_dates' : 'custom'
);

const hidePastDateOptions = computed<boolean>(() =>
  currentWidget.value?.props?.hidePastDateOptions !== false
);

function openProjectSettingsDates() {
  editorStore.isProjectSettingsOpen = true;
}

function setHidePastDateOptions(val: boolean) {
  if (!currentWidget.value) return;
  editorStore.updateWidgetProps(currentWidget.value.id, { hidePastDateOptions: val });
}

function syncOptionsFromProjectDates(fromTodayOnly = false) {
  if (!currentWidget.value) return;
  const dateList = fromTodayOnly && upcomingCampaignDateList.value.length > 0
    ? upcomingCampaignDateList.value
    : syncedCampaignDateList.value;
  if (dateList.length === 0) {
    editorStore.updateWidgetProps(currentWidget.value.id, { optionsSource: 'event_dates' });
    return;
  }

  const existing = (currentWidget.value.props.options || []) as ChoiceOption[];
  const existingByIso = new Map<string, ChoiceOption>();
  for (const opt of existing) {
    if (opt.dateIso) existingByIso.set(opt.dateIso, opt);
  }

  const isDetailed = variant.value === 'detailed-card';
  const nextOptions: ChoiceOption[] = dateList.map((dateIso) => {
    const prev = existingByIso.get(dateIso);
    const fullLabel = formatIsoDateShort(dateIso, 'en'); // e.g. "Thu, 24 Dec 2026"
    const dateOnlySublabel = fullLabel.replace(/^[A-Za-z]+,\s*/, ''); // e.g. "24 Dec 2026"
    return {
      ...(prev || {}),
      id: prev?.id || `opt_date_${dateIso}`,
      dateIso,
      label: prev?.label || fullLabel,
      ...(isDetailed ? { sublabel: prev?.sublabel || dateOnlySublabel } : {})
    };
  });

  const validIds = new Set(nextOptions.map(o => o.id));
  const nextSelected = ((currentWidget.value.props.selectedValues || []) as string[]).filter(id => validIds.has(id));

  editorStore.updateWidgetProps(currentWidget.value.id, {
    optionsSource: 'event_dates',
    hidePastDateOptions: currentWidget.value.props.hidePastDateOptions ?? true,
    options: nextOptions,
    selectedValues: nextSelected
  });
}

function setOptionsSource(source: 'custom' | 'event_dates') {
  if (!currentWidget.value) return;
  if (source === 'event_dates') {
    const hasUpcomingSubset = upcomingCampaignDateList.value.length > 0 && upcomingCampaignDateList.value.length < syncedCampaignDateList.value.length;
    syncOptionsFromProjectDates(hasUpcomingSubset);
    return;
  }
  editorStore.updateWidgetProps(currentWidget.value.id, { optionsSource: 'custom' });
}
const sidebarRef = ref<HTMLElement | null>(null);
const titleDropdownRef = ref<HTMLElement | null>(null);
const optionDropdownRef = ref<HTMLElement | null>(null);
const isTitleDropdownOpen = ref(false);
const isOptionDropdownOpen = ref(false);

const { style: titlePopoverStyle, menuRef: titleMenuRef } = useModalPopover(titleDropdownRef, isTitleDropdownOpen, { matchWidth: true });
const { style: optionPopoverStyle, menuRef: optionMenuRef } = useModalPopover(optionDropdownRef, isOptionDropdownOpen, { matchWidth: true });

function getMonthLabel(monthEn: string): string {
  return pick(monthEn, MONTH_LABELS_ID[monthEn] || monthEn);
}

function formatFunnelPageLabel(label: string): string {
  return label.replace(/^Page (\d+):/, (_, n) => pick('Page {n}:', 'Halaman {n}:', { n }));
}

const typographyOptions = computed(() => [
  { id: 'headline-1', label: pick('Headline 1', 'Judul Besar 1'), size: '32px', desc: pick('Big main title', 'Judul utama paling besar'), previewClass: 'font-medium text-[15px]' },
  { id: 'heading-2', label: pick('Heading 2', 'Judul 2'), size: '22px', desc: pick('Section heading', 'Judul bagian'), previewClass: 'font-medium text-[14px]' },
  { id: 'heading-3', label: pick('Heading 3', 'Judul 3'), size: '18px', desc: pick('Sub-section heading', 'Subjudul bagian'), previewClass: 'font-medium text-[13px]' },
  { id: 'subtext-lead', label: pick('Lead Text', 'Teks Pengantar'), size: '16px', desc: pick('Intro text or bold subheading', 'Teks pengantar atau subjudul tegas'), previewClass: 'font-medium text-[13px]' },
  { id: 'body-text', label: pick('Body Text', 'Teks Isi'), size: '12px', desc: pick('Regular readable paragraph', 'Paragraf biasa yang mudah dibaca'), previewClass: 'font-normal text-[12px]' },
  { id: 'body-text-medium', label: pick('Body Medium', 'Teks Isi Tebal'), size: '12px', desc: pick('Slightly bold option labels', 'Teks pilihan dengan sedikit penekanan'), previewClass: 'font-medium text-[12px]' },
  { id: 'caption', label: pick('Caption', 'Keterangan'), size: '11px', desc: pick('Short notes and instructions', 'Catatan singkat dan instruksi'), previewClass: 'font-normal text-[11px]' },
  { id: 'legal-micro', label: pick('Fine Print', 'Catatan Kecil'), size: '11px', desc: pick('Footnotes, terms, and small details', 'Catatan kaki, syarat, dan detail kecil'), previewClass: 'font-normal text-[11px] text-neutral-500' }
]);

const variants = computed<{ id: ChoiceVariant; label: string; icon: any }[]>(() => [
  { id: 'detailed-card', label: pick('Cards', 'Kartu Detail'), icon: Ticket },
  { id: 'simple-row', label: pick('List', 'Daftar Simpel'), icon: ListChecks },
  { id: 'horizontal-block', label: pick('Tiles', 'Blok Sejajar'), icon: LayoutGrid },
  { id: 'image-grid', label: pick('Photo Grid', 'Grid Gambar'), icon: ImageIcon },
  { id: 'disclaimer-checklist', label: pick('Checklist', 'Daftar Cek'), icon: CheckSquare },
  { id: 'disclaimer-agree', label: pick('Terms', 'Ketentuan'), icon: ShieldCheck }
]);

const currentWidget = computed(() => {
  if (editorStore.selectedWidget && editorStore.selectedWidget.type === 'MultipleChoice') {
    return editorStore.selectedWidget;
  }
  return editorStore.currentPage.widget_tree.find(w => w.type === 'MultipleChoice') || null;
});

const funnelTargetPages = computed(() =>
  getFunnelTargetPages(editorStore.pages || [], editorStore.currentPage?.id)
);

/**
 * Only one MultipleChoice question per page can own conditional On Next routing.
 * If another question on this page already has a non-default routeAction, return it so
 * this widget's On Next dropdown stays locked to prevent conflicting rules.
 */
const otherRoutingQuestion = computed(() => {
  const owner = findRoutingChoiceWidget(editorStore.currentPage?.widget_tree);
  if (!owner || !currentWidget.value || owner.id === currentWidget.value.id) return null;
  return owner;
});

const otherRoutingQuestionTitle = computed(() => {
  const w = otherRoutingQuestion.value;
  if (!w) return '';
  return String(w.props?.title || w.props?.heading || w.props?.question || pick('another question', 'pertanyaan lain')).trim();
});

function selectOtherRoutingQuestion() {
  if (!otherRoutingQuestion.value) return;
  editorStore.selectWidget(otherRoutingQuestion.value.id);
}

function handleRouteActionChange(index: number, action: 'default' | 'page' | 'link' | 'modal') {
  if (!currentWidget.value || otherRoutingQuestion.value) return;
  const currentOptions = [...(currentWidget.value.props.options || [])];
  const opt = currentOptions[index];
  if (!opt) return;

  if (action === 'modal') {
    const existingModal = opt.routeModalProps || {};
    currentOptions[index] = {
      ...opt,
      routeAction: 'modal',
      routeModalProps: {
        ...DEFAULT_CHOICE_ROUTE_MODAL_PROPS,
        ...existingModal
      }
    };
  } else {
    currentOptions[index] = {
      ...opt,
      routeAction: action
    };
  }
  editorStore.updateWidgetProps(currentWidget.value.id, { options: currentOptions });
}

function openOptionModalSetup(index: number) {
  if (!currentWidget.value) return;
  const opt = (currentWidget.value.props.options || [])[index];
  if (!opt?.id) return;
  if (!opt.routeModalProps) {
    handleRouteActionChange(index, 'modal');
  }
  editorStore.selectWidget(currentWidget.value.id);
  editorStore.openChoiceOptionModalSidebar(opt.id);
}

const variantLabel = computed(() => {
  const match = variants.value.find(v => v.id === variant.value);
  return match ? match.label : pick('Choice Block', 'Blok Pilihan');
});

const isBilingualCampaign = computed(() =>
  Boolean((editorStore.currentPage?.page_settings as any)?.bilingualEnabled || (editorStore.pages[0]?.page_settings as any)?.bilingualEnabled)
);
const isEditingId = computed(() => isBilingualCampaign.value && editorStore.previewGuestLocale === 'id');

const title = computed({
  get: () => isEditingId.value
    ? (currentWidget.value?.props?.i18n?.id?.title ?? '')
    : (currentWidget.value?.props.title || ''),
  set: (val: string) => {
    if (!currentWidget.value) return;
    if (isEditingId.value) {
      const prev = currentWidget.value.props.i18n || {};
      editorStore.updateWidgetProps(currentWidget.value.id, {
        i18n: { ...prev, id: { ...(prev.id || {}), title: val } }
      });
    } else {
      editorStore.updateWidgetProps(currentWidget.value.id, { title: val });
    }
  }
});

const currentTitleTypographyId = computed(() => {
  return currentWidget.value?.props.titleTypographyStyle || currentWidget.value?.props.typographyStyle || 'heading-3';
});

const currentTitleTypographyLabel = computed(() => {
  const opt = typographyOptions.value.find(o => o.id === currentTitleTypographyId.value);
  return opt ? opt.label : `${pick('Heading 3', 'Judul 3')} (18px)`;
});

function selectTitleTypography(id: string) {
  if (currentWidget.value) {
    editorStore.updateWidgetProps(currentWidget.value.id, { 
      titleTypographyStyle: id,
      typographyStyle: id 
    });
  }
  isTitleDropdownOpen.value = false;
}

const currentOptionTypographyId = computed(() => {
  return currentWidget.value?.props.optionTypographyStyle || 'body-text-medium';
});

const currentOptionTypographyLabel = computed(() => {
  const opt = typographyOptions.value.find(o => o.id === currentOptionTypographyId.value);
  return opt ? opt.label : `${pick('Body Medium', 'Teks Isi Tebal')} (12px)`;
});

function selectOptionTypography(id: string) {
  if (currentWidget.value) {
    editorStore.updateWidgetProps(currentWidget.value.id, { optionTypographyStyle: id });
  }
  isOptionDropdownOpen.value = false;
}

const subtitle = computed({
  get: () => isEditingId.value
    ? (currentWidget.value?.props?.i18n?.id?.subtitle ?? '')
    : (currentWidget.value?.props.subtitle || ''),
  set: (val: string) => {
    if (!currentWidget.value) return;
    if (isEditingId.value) {
      const prev = currentWidget.value.props.i18n || {};
      editorStore.updateWidgetProps(currentWidget.value.id, {
        i18n: { ...prev, id: { ...(prev.id || {}), subtitle: val } }
      });
    } else {
      editorStore.updateWidgetProps(currentWidget.value.id, { subtitle: val });
    }
  }
});

const variant = computed<ChoiceVariant>({
  get: () => (currentWidget.value?.props.variant as ChoiceVariant) || 'detailed-card',
  set: (val: ChoiceVariant) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { variant: val });
    }
  }
});

const isDisclaimerVariant = computed(() =>
  variant.value === 'disclaimer-checklist' || variant.value === 'disclaimer-agree'
);

const disclaimerBody = computed({
  get: () => isEditingId.value
    ? (currentWidget.value?.props?.i18n?.id?.disclaimerBody ?? '')
    : (currentWidget.value?.props.disclaimerBody || ''),
  set: (val: string) => {
    if (!currentWidget.value) return;
    if (isEditingId.value) {
      const prev = currentWidget.value.props.i18n || {};
      editorStore.updateWidgetProps(currentWidget.value.id, {
        i18n: { ...prev, id: { ...(prev.id || {}), disclaimerBody: val } }
      });
    } else {
      editorStore.updateWidgetProps(currentWidget.value.id, { disclaimerBody: val });
    }
  }
});

const requireAll = computed({
  get: () => currentWidget.value?.props.requireAll !== false,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { requireAll: val });
    }
  }
});

const allowMultiple = computed({
  get: () => currentWidget.value?.props.allowMultiple ?? true,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { allowMultiple: val });
    }
  }
});

const maxSelections = computed<string>(() => {
  const raw = currentWidget.value?.props.maxSelections;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? String(Math.floor(n)) : '';
});

function onMaxSelectionsInput(raw: string) {
  if (!currentWidget.value) return;
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    editorStore.updateWidgetProps(currentWidget.value.id, { maxSelections: null });
    return;
  }
  const n = Math.max(1, Math.min(50, Math.floor(Number(trimmed) || 1)));
  editorStore.updateWidgetProps(currentWidget.value.id, { maxSelections: n });
}

const required = computed({
  get: () => (currentWidget.value?.props.required ?? false) || currentWidget.value?.props.limitPlaces === true,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { required: val });
    }
  }
});

const gridColumns = computed<number>({
  get: () => Number(currentWidget.value?.props.gridColumns) || 4,
  set: (val: number) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { gridColumns: val });
    }
  }
});

function setGridColumns(col: number) {
  gridColumns.value = col;
}

const limitPlaces = computed({
  get: () => currentWidget.value?.props.limitPlaces === true,
  set: (val: boolean) => {
    if (currentWidget.value) {
      const updates: Record<string, any> = { limitPlaces: val };
      if (val) {
        updates.required = true;
      }
      editorStore.updateWidgetProps(currentWidget.value.id, updates);
    }
  }
});

const capacityMode = computed<'per-option' | 'overall'>({
  get: () => (currentWidget.value?.props.capacityMode === 'overall' ? 'overall' : 'per-option'),
  set: (val: 'per-option' | 'overall') => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { capacityMode: val });
    }
  }
});

const waitlistEnabled = computed({
  get: () => currentWidget.value?.props.waitlistEnabled !== false,
  set: (val: boolean) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { waitlistEnabled: val });
    }
  }
});

/** The shared limit; blank means "no number yet" — never a made-up default. */
const globalSlotsCapacity = computed({
  get: () => currentWidget.value?.props.globalSlotsCapacity ?? '',
  set: (val: string | number) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { globalSlotsCapacity: String(val).replace(/[^\d]/g, '') });
    }
  }
});

function updateOptionField(index: number, patch: Partial<ChoiceOption>) {
  if (!currentWidget.value) return;
  const currentOptions = [...(currentWidget.value.props.options || [])];
  if (!currentOptions[index]) return;
  currentOptions[index] = { ...currentOptions[index], ...patch };
  editorStore.updateWidgetProps(currentWidget.value.id, { options: currentOptions });
}

function isOptionCapacityActive(opt: ChoiceOption): boolean {
  if (opt.unlimited === true) return false;
  const hasOwn = String(opt.slotsCapacity ?? '').trim().length > 0;
  const hasDefault = String(globalSlotsCapacity.value ?? '').trim().length > 0;
  return hasOwn || hasDefault;
}

function toggleOptionCapacityEnabled(index: number) {
  if (!currentWidget.value) return;
  const opt = (currentWidget.value.props.options || [])[index];
  if (!opt) return;
  if (isOptionCapacityActive(opt)) {
    updateOptionField(index, { unlimited: true, slotsCapacity: '' });
  } else {
    const fallback = String(globalSlotsCapacity.value ?? '').trim() || '50';
    updateOptionField(index, { unlimited: false, slotsCapacity: fallback });
  }
}

const options = computed<ChoiceOption[]>({
  get: () => currentWidget.value?.props.options || [],
  set: (val: ChoiceOption[]) => {
    if (currentWidget.value) {
      editorStore.updateWidgetProps(currentWidget.value.id, { options: val });
    }
  }
});

function setVariant(v: ChoiceVariant) {
  variant.value = v;
  if (!currentWidget.value) return;

  // Preset matching defaults if switching to standard Figma styles
  if (v === 'detailed-card' && (!currentWidget.value.props.title || currentWidget.value.props.title === 'SELECT APPAREL SIZE' || currentWidget.value.props.title === 'SELECT YOUR SESSIONS' || currentWidget.value.props.title === 'SELECT YOUR MODEL')) {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      title: 'SELECT ARRIVALS',
      subtitle: 'Choose your preferred attendance day below.',
      options: [
        { id: 'opt_1', label: 'Pass Option 1', sublabel: '24 Oct 2026', description: 'Access to activation area and special event lounge' },
        { id: 'opt_2', label: 'Pass Option 2', sublabel: '25 Oct 2026', description: 'Access to activation area and special event lounge' }
      ]
    });
  } else if (v === 'simple-row' && (!currentWidget.value.props.title || currentWidget.value.props.title === 'SELECT ARRIVALS')) {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      title: 'SELECT APPAREL SIZE',
      subtitle: 'Choose your preferred size below.',
      options: [
        { id: 'opt_1', label: 'S' },
        { id: 'opt_2', label: 'M' },
        { id: 'opt_3', label: 'L' }
      ]
    });
  } else if (v === 'horizontal-block' && (!currentWidget.value.props.title || currentWidget.value.props.title === 'SELECT ARRIVALS' || currentWidget.value.props.title === 'SELECT APPAREL SIZE')) {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      title: 'SELECT YOUR SESSIONS',
      subtitle: 'Choose your preferred sessions below.',
      options: [
        { id: 'opt_1', label: 'Morning' },
        { id: 'opt_2', label: 'Afternoon' }
      ]
    });
  } else if (v === 'image-grid' && (!currentWidget.value.props.title || currentWidget.value.props.title === 'SELECT ARRIVALS' || currentWidget.value.props.title === 'SELECT APPAREL SIZE' || currentWidget.value.props.title === 'SELECT YOUR SESSIONS')) {
    const defaultImages = [
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=300&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=300&q=80'
    ];
    editorStore.updateWidgetProps(currentWidget.value.id, {
      title: 'SELECT YOUR MODEL',
      subtitle: 'Choose your preferred model below.',
      options: [
        { id: 'opt_1', label: 'Model 01', imageUrl: defaultImages[0] },
        { id: 'opt_2', label: 'Model 02', imageUrl: defaultImages[1] },
        { id: 'opt_3', label: 'Model 03', imageUrl: defaultImages[2] }
      ]
    });
  } else if (v === 'disclaimer-checklist') {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      allowMultiple: true,
      required: true,
      requireAll: true,
      limitPlaces: false,
      showSlotsCapacity: false,
      ...((!currentWidget.value.props.title || /^(SELECT |BEFORE YOU CONTINUE|TERMS )/i.test(currentWidget.value.props.title))
        ? {
            title: 'BEFORE YOU CONTINUE',
            subtitle: 'Please confirm every point below to proceed.',
            options: [
              { id: 'opt_1', label: 'My registration details are accurate and match my valid ID.' },
              { id: 'opt_2', label: 'Queue number is valid for single entry only and is non-transferable.' },
              { id: 'opt_3', label: 'I understand event schedule and quota are subject to availability.' }
            ]
          }
        : {})
    });
  } else if (v === 'disclaimer-agree') {
    editorStore.updateWidgetProps(currentWidget.value.id, {
      allowMultiple: true,
      required: true,
      requireAll: true,
      limitPlaces: false,
      showSlotsCapacity: false,
      disclaimerBody: currentWidget.value.props.disclaimerBody || 'Your registration details must match your government-issued ID.\nQueue numbers and e-passes are non-transferable and valid for single entry only.\nOrganizer reserves the right to manage venue capacity at any time.',
      ...((!currentWidget.value.props.title || /^(SELECT |BEFORE YOU CONTINUE|TERMS )/i.test(currentWidget.value.props.title))
        ? {
            title: 'TERMS & DISCLAIMER',
            subtitle: 'Please review the conditions below before continuing.',
            options: [
              { id: 'opt_1', label: 'I have read and agree to all the terms & disclaimer above.' }
            ]
          }
        : {
            options: [
              currentWidget.value.props.options?.[0] || { id: 'opt_1', label: 'I have read and agree to all the terms & disclaimer above.' }
            ]
          })
    });
  }
}

function setAllowMultiple(val: boolean) {
  allowMultiple.value = val;
  if (!val && currentWidget.value) {
    const selected = (currentWidget.value.props.selectedValues || []) as string[];
    if (selected.length > 1) {
      editorStore.updateWidgetProps(currentWidget.value.id, { selectedValues: [selected[0]] });
    }
  }
}

function setRequired(val: boolean) {
  if (!val && limitPlaces.value) {
    editorStore.showToast(pick('Required stays on while quota limit is active.', 'Wajib diisi tetap aktif selama batas kuota dinyalakan.'));
    return;
  }
  required.value = val;
}

function isOptionDisabled(opt: ChoiceOption): boolean {
  return opt.disabled === true;
}

function isOptionSelected(id: string): boolean {
  if (!currentWidget.value) return false;
  const selected = (currentWidget.value.props.selectedValues || []) as string[];
  return selected.includes(id);
}

function toggleOptionSelected(id: string) {
  if (!currentWidget.value) return;
  const opt = (currentWidget.value.props.options || []).find((o: any) => o.id === id);
  if (opt && isOptionDisabled(opt)) return;

  let selected = [...((currentWidget.value.props.selectedValues || []) as string[])];
  
  if (selected.includes(id)) {
    selected = selected.filter(x => x !== id);
  } else {
    if (allowMultiple.value) {
      selected.push(id);
    } else {
      selected = [id];
    }
  }
  editorStore.updateWidgetProps(currentWidget.value.id, { selectedValues: selected });
}

function addOption() {
  if (!currentWidget.value) return;
  const currentOptions = [...(currentWidget.value.props.options || [])];
  const nextIdx = currentOptions.length;
  const v = variant.value;
  const autoLabel = getAutomaticOptionLabel(v, nextIdx);
  
  let newOption: ChoiceOption = {
    id: `opt_${Date.now()}`,
    label: autoLabel
  };

  if (v === 'detailed-card') {
    const defaultDay = String(Math.min(24 + nextIdx, 31)).padStart(2, '0');
    newOption = {
      id: `opt_${Date.now()}`,
      label: autoLabel,
      sublabel: `${defaultDay} Oct 2026`,
      description: 'Access to activation area and special event lounge'
    };
  } else if (v === 'image-grid') {
    const defaultImages = [
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=300&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=300&q=80'
    ];
    newOption = {
      id: `opt_${Date.now()}`,
      label: autoLabel,
      imageUrl: defaultImages[nextIdx % defaultImages.length]
    };
  }

  currentOptions.push(newOption);
  editorStore.updateWidgetProps(currentWidget.value.id, { options: currentOptions });
}

function removeOption(index: number) {
  if (!currentWidget.value) return;
  const currentOptions = [...(currentWidget.value.props.options || [])];
  if (currentOptions.length <= 1) return;
  
  const removed = currentOptions.splice(index, 1)[0];
  let selected = ((currentWidget.value.props.selectedValues || []) as string[]).filter(id => id !== removed.id);

  editorStore.updateWidgetProps(currentWidget.value.id, { 
    options: currentOptions,
    selectedValues: selected
  });
}

const activeDragOptionIdx = ref<number | null>(null);
const fileInputRefs = ref<Record<number, HTMLInputElement | null>>({});

function setFileInputRef(el: any, idx: number) {
  if (el) {
    fileInputRefs.value[idx] = el as HTMLInputElement;
  }
}

function triggerOptionFileUpload(idx: number) {
  const input = fileInputRefs.value[idx];
  if (input) {
    input.value = '';
    input.click();
  }
}

function openMediaGalleryForOption(optId: string) {
  editorStore.openMediaGalleryForChoiceOption(optId);
}

function removeOptionImage(idx: number) {
  if (!currentWidget.value) return;
  const options = [...(currentWidget.value.props.options || [])];
  if (options[idx]) {
    options[idx] = { ...options[idx], imageUrl: '' };
    editorStore.updateWidgetProps(currentWidget.value.id, { options });
  }
}

async function handleOptionFileChange(event: Event, idx: number) {
  const input = event.target as HTMLInputElement;
  const files = input.files;
  if (!files || files.length === 0) return;
  const file = files[0];
  await processOptionImageFile(file, idx);
}

async function handleOptionImageDrop(event: DragEvent, idx: number) {
  activeDragOptionIdx.value = null;
  // Check if dropped from Media Gallery (JSON)
  const jsonStr = event.dataTransfer?.getData('application/json');
  if (jsonStr) {
    try {
      const data = JSON.parse(jsonStr);
      if (data?.customProps?.imageUrl && currentWidget.value) {
        const options = [...(currentWidget.value.props.options || [])];
        if (options[idx]) {
          options[idx] = { ...options[idx], imageUrl: data.customProps.imageUrl };
          editorStore.updateWidgetProps(currentWidget.value.id, { options });
        }
        return;
      }
    } catch (_) {}
  }

  // Check if physical file dropped
  const files = event.dataTransfer?.files;
  if (files && files.length > 0 && files[0].type.startsWith('image/')) {
    await processOptionImageFile(files[0], idx);
  }
}

async function processOptionImageFile(file: File, idx: number) {
  if (!currentWidget.value) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    const dataUrl = e.target?.result as string;
    if (dataUrl && currentWidget.value) {
      const options = [...(currentWidget.value.props.options || [])];
      if (options[idx]) {
        options[idx] = { ...options[idx], imageUrl: dataUrl };
        editorStore.updateWidgetProps(currentWidget.value.id, { options });
      }

      try {
        const saved = await uploadMediaDirectly({
          dataUrl,
          title: file.name.replace(/\.[^/.]+$/, ''),
          category: 'Product Catalog',
          filename: file.name
        });
        if (saved?.url && currentWidget.value) {
          const currentOpts = [...(currentWidget.value.props.options || [])];
          if (currentOpts[idx]) {
            currentOpts[idx] = { ...currentOpts[idx], imageUrl: saved.url };
            editorStore.updateWidgetProps(currentWidget.value.id, { options: currentOpts });
          }
        }
      } catch (err) {
        console.warn('Background upload failed, retaining dataUrl:', err);
      }
    }
  };
  reader.readAsDataURL(file);
}
</script>
