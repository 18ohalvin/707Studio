<template>
  <Transition name="apple-modal-fade" :duration="{ enter: 350, leave: 200 }">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/45 select-none"
      @click.self="handleBackdropClick"
    >
      <!-- Unified 3-Tab Apple System Settings Shell (1:1 Parity with Door & Queue and Delivery) -->
      <section
        class="relative w-full max-w-[1120px] h-[min(740px,calc(100vh-36px))] rounded-[24px] border-[0.5px] overflow-hidden flex flex-col shadow-[0_28px_80px_rgba(0,0,0,0.32)] animate-apple-pop font-sans"
        :class="isDark
          ? 'bg-[#181818] border-white/[0.12] text-[#F5F5F5]'
          : 'bg-[#F2F2F2] border-black/[0.08] text-[#111111]'"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-settings-title"
      >
        <!-- Unified Top Bar (Pixel-identical across all 3 Settings tabs) -->
        <header
          class="px-5 sm:px-6 py-3.5 border-b-[0.5px] flex flex-wrap items-center justify-between gap-3 shrink-0 select-none"
          :class="isDark ? 'border-white/[0.09] bg-[#181818]' : 'border-black/[0.08] bg-[#F2F2F2]'"
        >
          <div class="flex flex-col gap-[2px] min-w-0">
            <h2
              id="project-settings-title"
              class="text-[17px] font-medium leading-[22px] tracking-[-0.015em] truncate"
              :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
            >
              {{ pick('Campaign Settings', 'Pengaturan Campaign') }}
              <span v-if="title" class="font-normal opacity-50 ml-1">· {{ title }}</span>
            </h2>
            <p
              class="text-[11.5px] font-normal leading-snug truncate"
              :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'"
            >
              {{ pick('Manage campaign name, link, event schedule, registration availability, and share preview.', 'Atur nama campaign, tautan, jadwal acara, status pendaftaran, dan pratinjau bagikan.') }}
            </p>
          </div>

          <div class="flex items-center gap-3 shrink-0">
            <!-- Unified 3-Tab Settings Switcher: Campaign Info | Door & Queue | Delivery -->
            <div
              v-if="canSwitchToRules"
              class="studio-segmented-track w-fit"
              :class="isDark ? 'is-dark' : ''"
            >
              <button
                type="button"
                class="studio-segmented-tab h-[28px] px-3.5 text-[12px] cursor-default is-active"
                :class="isDark ? 'is-dark' : ''"
              >
                {{ pick('Campaign Info', 'Info Campaign') }}
              </button>
              <button
                type="button"
                @click="emit('switch-to-rules', 'door')"
                class="studio-segmented-tab h-[28px] px-3.5 text-[12px] cursor-pointer"
                :class="isDark ? 'is-dark' : ''"
              >
                {{ pick('Door & Queue', 'Pintu & Antrean') }}
              </button>
              <button
                type="button"
                @click="emit('switch-to-rules', 'notifications')"
                class="studio-segmented-tab h-[28px] px-3.5 text-[12px] cursor-pointer"
                :class="isDark ? 'is-dark' : ''"
              >
                {{ pick('Delivery', 'Pengiriman') }}
              </button>
            </div>

            <button
              type="button"
              @click="emit('close')"
              class="size-[30px] rounded-full flex items-center justify-center cursor-pointer transition-colors apple-press"
              :class="isDark ? 'bg-white/[0.08] text-white/75 hover:text-white hover:bg-white/[0.14]' : 'bg-black/[0.06] text-[#525252] hover:text-[#111111] hover:bg-black/[0.10]'"
              :title="pick('Close (Esc)', 'Tutup (Esc)')"
              :aria-label="pick('Close', 'Tutup')"
            >
              <X class="w-[14px] h-[14px] stroke-[2]" />
            </button>
          </div>
        </header>

        <!-- Scrollable 2-Column Apple Grouped Cards Body -->
        <form @submit.prevent="handleSave" class="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div class="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-5">
            <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-5 w-full items-start">
              <!-- LEFT COLUMN: Identity & Link + Schedule & Flow -->
              <div class="flex flex-col gap-5 w-full min-w-0">
                <!-- Card 1: Identity & Link -->
                <div class="flex flex-col gap-2">
                  <div class="h-[24px] px-1 flex items-center justify-between gap-2">
                    <span class="text-[12.5px] font-medium tracking-[-0.01em]" :class="isDark ? 'text-white/90' : 'text-[#111111]'">
                      {{ pick('Identity & Link', 'Identitas & Tautan') }}
                    </span>
                  </div>
                  <div
                    class="rounded-[16px] border-[0.5px] p-4 flex flex-col gap-[13px] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    :class="isDark ? 'bg-[#232323] border-white/[0.09]' : 'bg-white border-black/[0.08]'"
                  >
              <!-- 1. Project Name -->
              <div class="flex flex-col gap-[6px] w-full">
                <label
                  for="settings-project-name"
                  class="text-[12px] font-medium leading-[16px]"
                  :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                >
                  {{ pick('Campaign name', 'Nama campaign') }}
                </label>
                <input
                  id="settings-project-name"
                  v-model="title"
                  type="text"
                  required
                  :placeholder="pick('e.g. atmos Exclusive RSVP Event', 'Contoh: atmos Exclusive RSVP Event')"
                  class="setup-input w-full h-[40px] px-[13px] rounded-[12px] text-[13px] font-normal outline-none transition-all"
                  :class="isDark ? 'is-dark' : 'is-light'"
                />
              </div>

              <!-- 2. Brand Workspace Selector (Multi-brand / Superadmin) -->
              <div v-if="canChangeBrand" class="flex flex-col gap-[6px] w-full">
                <label
                  for="settings-brand-select"
                  class="text-[12px] font-medium leading-[16px]"
                  :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                >
                  {{ pick('Brand', 'Brand') }}
                </label>
                <div class="relative w-full">
                  <select
                    id="settings-brand-select"
                    v-model="selectedBrandSlug"
                    class="setup-input w-full h-[40px] pl-[13px] pr-[34px] rounded-[12px] text-[13px] font-normal outline-none appearance-none cursor-pointer transition-all"
                    :class="isDark ? 'is-dark' : 'is-light'"
                  >
                    <option
                      v-for="b in availableBrandOptions"
                      :key="b.slug"
                      :value="b.slug"
                      :class="isDark ? 'bg-[#1a1a1c] text-white' : 'bg-white text-black'"
                    >
                      {{ b.name }} (/{{ b.slug }})
                    </option>
                  </select>
                  <ChevronDown
                    class="w-[14px] h-[14px] pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2"
                    :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                  />
                </div>
                <p
                  v-if="projectIsLive && selectedBrandSlug !== initialBrandSlug"
                  class="text-[11px] rounded-[10px] px-3 py-2 leading-snug border-[0.5px]"
                  :class="isDark
                    ? 'text-amber-200 bg-amber-500/15 border-amber-400/30'
                    : 'text-amber-900 bg-amber-50/90 border-amber-300/70'"
                >
                  {{ pick('Moving a live campaign changes its public URL from', 'Memindahkan campaign yang sudah live akan mengubah URL publiknya dari') }}
                  <strong>/{{ initialBrandSlug }}/{{ slug }}</strong>
                  {{ pick('to', 'ke') }}
                  <strong>/{{ selectedBrandSlug }}/{{ slug }}</strong>.
                  {{ pick('Existing guest responses will move with it, but links you already shared will need to be updated.', 'Data tamu yang sudah masuk akan ikut berpindah, tapi tautan yang sudah terlanjur dibagikan perlu diperbarui.') }}
                </p>
              </div>

              <!-- 3. Campaign URL (Separated Prefix + Slug Input + Copyable Live Link) -->
              <div class="flex flex-col gap-[7px] w-full">
                <label
                  for="settings-project-slug"
                  class="text-[12px] font-medium leading-[16px]"
                  :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                >
                  {{ pick('Campaign link', 'Link kampanye') }}
                </label>

                <div
                  class="setup-input-wrap h-[40px] rounded-[12px] flex items-center overflow-hidden transition-all w-full"
                  :class="isDark ? 'is-dark' : 'is-light'"
                >
                  <span
                    class="h-full inline-flex items-center px-[11px] text-[11.5px] font-mono shrink-0 select-none border-r-[0.5px]"
                    :class="isDark
                      ? 'bg-white/[0.04] border-white/[0.09] text-[#9ca3af]'
                      : 'bg-[#111111]/[0.035] border-[#1b1b1b]/[0.08] text-[#737373]'"
                  >
                    /{{ brandSlug }}/
                  </span>
                  <input
                    id="settings-project-slug"
                    v-model="slug"
                    type="text"
                    required
                    :placeholder="pick('campaign-link', 'tautan-campaign')"
                    class="flex-1 min-w-0 h-full px-[10px] bg-transparent text-[12.5px] font-mono font-normal focus:outline-none border-none"
                    :class="isDark ? 'text-[#f5f5f5] placeholder:text-[#71717a]' : 'text-[#111111] placeholder:text-[#a3a3a3]'"
                    @input="handleSlugInput"
                  />
                </div>

                <!-- Live Public Link Copy Bar -->
                <div
                  class="flex items-center gap-2 w-full rounded-[12px] px-3 py-2 border-[0.5px]"
                  :class="isDark
                    ? 'bg-white/[0.04] border-white/[0.10]'
                    : 'bg-[#111111]/[0.03] border-[#1b1b1b]/[0.08]'"
                >
                  <div class="flex flex-col min-w-0 flex-1 gap-[1px]">
                    <span
                      class="text-[9.5px] font-medium uppercase tracking-[0.06em]"
                      :class="projectIsLive ? 'text-moss-500' : (isDark ? 'text-[#71717a]' : 'text-[#737373]')"
                    >
                      {{ projectIsLive ? pick('Live link', 'Tautan aktif') : pick('Ready once published', 'Aktif setelah dipublikasikan') }}
                    </span>
                    <span
                      class="text-[11.5px] truncate font-mono"
                      :class="isDark ? 'text-[#e5e5e5]' : 'text-[#111111]'"
                      :title="publicLink"
                    >
                      {{ publicLink }}
                    </span>
                  </div>
                  <button
                    type="button"
                    :disabled="!projectIsLive"
                    @click="copy('settings', publicLink)"
                    class="shrink-0 h-[28px] px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-all apple-press"
                    :class="projectIsLive
                      ? (isDark ? 'bg-white text-black hover:bg-neutral-200' : 'bg-[#111111] text-white hover:bg-[#262626]')
                      : (isDark ? 'bg-white/[0.06] text-white/35' : 'bg-black/[0.05] text-black/35')"
                    :title="projectIsLive ? pick('Copy public link', 'Salin tautan publik') : pick('Available once this campaign is published', 'Tersedia setelah campaign dipublikasikan')"
                  >
                    <Check v-if="copiedKey === 'settings'" class="w-3 h-3" />
                    <LinkIcon v-else class="w-3 h-3" />
                    {{ copiedKey === 'settings' ? pick('Copied', 'Tersalin') : pick('Copy', 'Salin') }}
                  </button>
                </div>
              </div>

              <!-- 4. Campaign Goal (Non-destructive Smart Review ruleset selector) -->
              <div class="flex flex-col gap-[6px] w-full">
                <label
                  for="settings-campaign-goal"
                  class="text-[12px] font-medium leading-[16px]"
                  :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                >
                  {{ pick('Campaign goal', 'Tujuan campaign') }}
                </label>
                <div class="relative w-full">
                  <select
                    id="settings-campaign-goal"
                    v-model="campaignGoal"
                    @change="userTouchedGoal = true"
                    class="setup-input w-full h-[40px] pl-[13px] pr-[34px] rounded-[12px] text-[13px] font-normal outline-none appearance-none cursor-pointer transition-all"
                    :class="isDark ? 'is-dark' : 'is-light'"
                  >
                    <option
                      v-for="preset in CAMPAIGN_GOAL_PRESETS"
                      :key="preset.id"
                      :value="preset.id"
                      :class="isDark ? 'bg-[#1a1a1c] text-white' : 'bg-white text-black'"
                    >
                      {{ goalOptionLabel(preset.id, preset.label) }}
                    </option>
                  </select>
                  <ChevronDown
                    class="w-[14px] h-[14px] pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2"
                    :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                  />
                </div>
                <p
                  class="text-[11px] leading-[15px]"
                  :class="isDark ? 'text-[#9ca3af]' : 'text-[#6e6e73]'"
                >
                  {{ goalPreviewHint }}
                </p>
              </div>
                  </div>
                </div>

                <!-- Card 2: Schedule & Availability -->
                <div class="flex flex-col gap-2">
                  <span class="text-[12.5px] font-medium tracking-[-0.01em] px-1" :class="isDark ? 'text-white/90' : 'text-[#111111]'">
                    {{ pick('Schedule & Flow', 'Jadwal & Alur') }}
                  </span>
                  <div
                    class="rounded-[16px] border-[0.5px] p-4 flex flex-col gap-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    :class="isDark ? 'bg-[#232323] border-white/[0.09]' : 'bg-white border-black/[0.08]'"
                  >
              <!-- 4. Event Format (Sliding Apple 3-Item Segmented Glass Track + AppleGlassDatePicker) -->
              <div class="flex flex-col gap-[7px] w-full">
                <div class="flex items-center justify-between">
                  <span
                    class="text-[12px] font-medium leading-[16px]"
                    :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                  >
                    {{ pick('Event schedule', 'Jadwal acara') }}
                  </span>
                  <span
                    class="text-[11px] font-normal"
                    :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
                  >
                    {{ pick('Controls pass dates', 'Mengatur tanggal berlaku pass') }}
                  </span>
                </div>

                <div
                  class="setup-seg-track relative grid grid-cols-3 p-[4px] rounded-[14px] w-full"
                  :class="isDark ? 'is-dark' : 'is-light'"
                  role="radiogroup"
                  :aria-label="pick('Event schedule', 'Jadwal acara')"
                >
                  <div
                    class="setup-seg-slider"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :style="{ transform: `translateX(${activeFormatIndex * 100}%)` }"
                    aria-hidden="true"
                  />

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="eventType === 'daily_rolling'"
                    @click="eventType = 'daily_rolling'"
                    class="setup-seg-option apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', eventType === 'daily_rolling' ? 'is-active' : '']"
                  >
                    <span class="inline-flex items-center gap-[5px] text-[11.5px] leading-none">
                      <Repeat class="w-[12.5px] h-[12.5px] shrink-0" />
                      <span>{{ pick('Daily Rolling', 'Harian Berulang') }}</span>
                    </span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Resets daily', 'Reset tiap hari') }}</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="eventType === 'single'"
                    @click="eventType = 'single'"
                    class="setup-seg-option apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', eventType === 'single' ? 'is-active' : '']"
                  >
                    <span class="inline-flex items-center gap-[5px] text-[11.5px] leading-none">
                      <Calendar class="w-[12.5px] h-[12.5px] shrink-0" />
                      <span>{{ pick('Single Day', 'Satu Hari') }}</span>
                    </span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('1 fixed date', '1 tanggal pasti') }}</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="eventType === 'multiday'"
                    @click="eventType = 'multiday'"
                    class="setup-seg-option apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', eventType === 'multiday' ? 'is-active' : '']"
                  >
                    <span class="inline-flex items-center gap-[5px] text-[11.5px] leading-none">
                      <CalendarRange class="w-[12.5px] h-[12.5px] shrink-0" />
                      <span>{{ pick('Multi-Day', 'Beberapa Hari') }}</span>
                    </span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Guest picks date', 'Tamu pilih tanggal') }}</span>
                  </button>
                </div>

                <!-- Smooth Height-Interpolated Format Body with AppleGlassDatePicker -->
                <div ref="formatShellRef" class="format-panel-shell relative w-full">
                  <Transition
                    name="format-swap"
                    @before-leave="onFormatBeforeLeave"
                    @enter="onFormatEnter"
                    @after-enter="onFormatAfterEnter"
                  >
                    <!-- Daily Rolling Date Range -->
                    <div
                      v-if="eventType === 'daily_rolling'"
                      key="daily_rolling"
                      class="flex flex-col gap-[6px] w-full pt-[2px]"
                    >
                      <div class="grid grid-cols-2 gap-[8px] w-full">
                        <AppleGlassDatePicker
                          v-model="startDate"
                          :dark="isDark"
                          :placeholder="pick('Start date', 'Tanggal mulai')"
                          :label="pick('Campaign start date', 'Tanggal mulai campaign')"
                          :range-start="startDate"
                          :range-end="endDate"
                          @open-change="handlePickerOpenChange"
                        />
                        <AppleGlassDatePicker
                          v-model="endDate"
                          :dark="isDark"
                          :placeholder="pick('End date', 'Tanggal selesai')"
                          :label="pick('Campaign end date', 'Tanggal selesai campaign')"
                          :range-start="startDate"
                          :range-end="endDate"
                          @open-change="handlePickerOpenChange"
                        />
                      </div>
                      <p
                        class="text-[11px] leading-[15px] px-[2px]"
                        :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                      >
                        {{ pick("Campaign stays open during these dates. Passes automatically show today's date and the queue resets each day.", 'Campaign berjalan selama periode ini. Pass otomatis menampilkan tanggal hari ini dan antrean di-reset setiap hari.') }}
                      </p>
                    </div>

                    <!-- Single-Day Date -->
                    <div
                      v-else-if="eventType === 'single'"
                      key="single"
                      class="flex flex-col gap-[6px] w-full pt-[2px]"
                    >
                      <AppleGlassDatePicker
                        v-model="eventDate"
                        :dark="isDark"
                        :placeholder="pick('Select event date', 'Pilih tanggal acara')"
                        :label="pick('Event date', 'Tanggal acara')"
                        @open-change="handlePickerOpenChange"
                      />
                      <p
                        class="text-[11px] leading-[15px] px-[2px]"
                        :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                      >
                        {{ pick('Automatically fills in the event date on guest passes and PDF tickets, so guests do not have to pick one.', 'Otomatis mengisi tanggal acara di pass tamu dan tiket PDF, jadi tamu tidak perlu pilih tanggal lagi.') }}
                      </p>
                    </div>

                    <!-- Multi-Day Helper -->
                    <div
                      v-else
                      key="multiday"
                      class="w-full pt-[2px]"
                    >
                      <p
                        class="text-[11px] leading-[15px] px-[2px]"
                        :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                      >
                        {{ pick('Guests choose their own session or arrival date using the date options you add to the form.', 'Tamu memilih sendiri sesi atau tanggal kedatangan lewat pilihan tanggal yang kamu pasang di formulir.') }}
                      </p>
                    </div>
                  </Transition>
                </div>
              </div>

              <!-- 5. Back Navigation Guard (Matching Sliding Apple 3-Item Segmented Track) -->
              <div class="flex flex-col gap-[7px] w-full">
                <div class="flex items-center justify-between">
                  <span
                    class="text-[12px] font-medium leading-[16px] inline-flex items-center gap-1.5"
                    :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                  >
                    <span>{{ pick('Back button rule', 'Aturan tombol kembali') }}</span>
                    <InfoHint
                      :text="pick('Controls what happens if guests tap Back before submitting. Going back is always locked after submitting.', 'Mengatur aksi saat tamu menekan tombol kembali sebelum kirim formulir. Setelah terkirim, tombol kembali selalu terkunci.')"
                    />
                  </span>
                </div>

                <div
                  class="setup-seg-track relative grid grid-cols-3 p-[4px] rounded-[14px] w-full"
                  :class="isDark ? 'is-dark' : 'is-light'"
                  role="radiogroup"
                  :aria-label="pick('Back button rule', 'Aturan tombol kembali')"
                >
                  <div
                    class="setup-seg-slider"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :style="{ transform: `translateX(${activeBackIndex * 100}%)` }"
                    aria-hidden="true"
                  />

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="backNavigationMode === 'allow'"
                    @click="backNavigationMode = 'allow'"
                    class="setup-seg-option is-compact apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', backNavigationMode === 'allow' ? 'is-active' : '']"
                  >
                    <span class="text-[11.5px] leading-none">{{ pick('Allow Back', 'Boleh Kembali') }}</span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Normal flow', 'Alur normal') }}</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="backNavigationMode === 'block'"
                    @click="backNavigationMode = 'block'"
                    class="setup-seg-option is-compact apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', backNavigationMode === 'block' ? 'is-active' : '']"
                  >
                    <span class="text-[11.5px] leading-none">{{ pick('Block Back', 'Kunci Kembali') }}</span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Forward only', 'Hanya maju') }}</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="backNavigationMode === 'restart'"
                    @click="backNavigationMode = 'restart'"
                    class="setup-seg-option is-compact apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', backNavigationMode === 'restart' ? 'is-active' : '']"
                  >
                    <span class="text-[11.5px] leading-none">{{ pick('Start Over', 'Ulang dari Awal') }}</span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Back to Page 1', 'Ke Halaman 1') }}</span>
                  </button>
                </div>

                <p
                  class="text-[11px] leading-[15px] px-[2px]"
                  :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                >
                  <template v-if="backNavigationMode === 'block'">
                    {{ pick('Stops guests from going back to earlier steps.', 'Mencegah tamu kembali ke langkah sebelumnya.') }}
                  </template>
                  <template v-else-if="backNavigationMode === 'restart'">
                    {{ pick('Clears entered answers and sends guests back to Page 1.', 'Menghapus isian dan mengarahkan tamu kembali ke Halaman 1.') }}
                  </template>
                  <template v-else>
                    {{ pick('Guests can go back and edit answers before submitting.', 'Tamu bisa kembali untuk mengubah isian sebelum mengirim.') }}
                  </template>
                </p>
              </div>

              <!-- Bilingual Campaign Switcher (EN | ID) -->
              <div
                class="flex items-center justify-between gap-3 px-[14px] py-[12px] rounded-[12px] border-[0.5px] mt-[4px]"
                :class="isDark ? 'bg-white/[0.03] border-white/[0.10]' : 'bg-black/[0.02] border-black/[0.08]'"
              >
                <div class="flex flex-col gap-[2px] min-w-0">
                  <span class="text-[12.5px] font-medium leading-tight" :class="isDark ? 'text-white' : 'text-black'">
                    {{ pick('Bilingual Guest Switcher (EN / ID)', 'Tombol Bahasa Tamu (EN / ID)') }}
                  </span>
                  <span class="text-[11px] leading-[15px]" :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'">
                    {{ pick('Shows an EN | ID toggle on every guest page so visitors can read T&Cs, slots, and forms in English or Indonesian.', 'Menampilkan tombol EN | ID di setiap halaman tamu untuk membaca S&K, jadwal, dan formulir dalam Bahasa Inggris atau Indonesia.') }}
                  </span>
                </div>
                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    v-model="bilingualEnabled"
                    class="sr-only peer"
                  />
                  <div class="w-[38px] h-[22px] rounded-full bg-black/15 peer-checked:bg-[#0D72CB] transition-colors relative after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:w-[18px] after:h-[18px] after:rounded-full after:bg-white after:shadow-xs after:transition-transform peer-checked:after:translate-x-[16px]" />
                </label>
              </div>

              <!-- 6. Registration Availability (Open Now | Schedule | Pause — Eliminated from separate Rules tab!) -->
              <div v-if="canSwitchToRules" class="flex flex-col gap-[7px] w-full pt-[2px]">
                <div class="flex items-center justify-between">
                  <span
                    class="text-[12px] font-medium leading-[16px] inline-flex items-center gap-1.5"
                    :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                  >
                    <span>{{ pick('Registration availability', 'Status pendaftaran') }}</span>
                    <InfoHint
                      :text="pick('Control whether sign-ups are open right now, scheduled for a specific window, or temporarily paused.', 'Atur apakah pendaftaran terbuka sekarang, terjadwal pada tanggal tertentu, atau dijeda sementara.')"
                    />
                  </span>
                </div>

                <div
                  class="setup-seg-track relative grid grid-cols-3 p-[4px] rounded-[14px] w-full"
                  :class="isDark ? 'is-dark' : 'is-light'"
                  role="radiogroup"
                  :aria-label="pick('Registration availability', 'Status pendaftaran')"
                >
                  <div
                    class="setup-seg-slider"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :style="{ transform: `translateX(${activeAvailabilityIndex * 100}%)` }"
                    aria-hidden="true"
                  />

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="availabilityMode === 'open'"
                    @click="availabilityMode = 'open'"
                    class="setup-seg-option is-compact apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', availabilityMode === 'open' ? 'is-active' : '']"
                  >
                    <span class="text-[11.5px] leading-none">{{ pick('Open Now', 'Terbuka') }}</span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Always open', 'Langsung buka') }}</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="availabilityMode === 'schedule'"
                    @click="availabilityMode = 'schedule'"
                    class="setup-seg-option is-compact apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', availabilityMode === 'schedule' ? 'is-active' : '']"
                  >
                    <span class="text-[11.5px] leading-none">{{ pick('Schedule', 'Jadwalkan') }}</span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Open & close', 'Buka & tutup') }}</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    :aria-checked="availabilityMode === 'paused'"
                    @click="availabilityMode = 'paused'"
                    class="setup-seg-option is-compact apple-press"
                    :class="[isDark ? 'is-dark' : 'is-light', availabilityMode === 'paused' ? 'is-active' : '']"
                  >
                    <span class="text-[11.5px] leading-none">{{ pick('Paused', 'Dijeda') }}</span>
                    <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Hold sign-ups', 'Tahan daftar') }}</span>
                  </button>
                </div>

                <!-- Schedule Open/Close Date-Time Inputs -->
                <div v-if="availabilityMode === 'schedule'" class="grid grid-cols-1 sm:grid-cols-2 gap-[8px] pt-[2px]">
                  <div class="flex flex-col gap-[4px]">
                    <span class="text-[10.5px] font-medium" :class="isDark ? 'text-[#9ca3af]' : 'text-[#6e6e73]'">{{ pick('Opens at', 'Buka pada') }}</span>
                    <input
                      v-model="regOpenAt"
                      type="datetime-local"
                      class="setup-input w-full h-[34px] px-[10px] rounded-[10px] text-[11.5px] outline-none"
                      :class="isDark ? 'is-dark' : 'is-light'"
                    />
                  </div>
                  <div class="flex flex-col gap-[4px]">
                    <span class="text-[10.5px] font-medium" :class="isDark ? 'text-[#9ca3af]' : 'text-[#6e6e73]'">{{ pick('Closes at', 'Tutup pada') }}</span>
                    <input
                      v-model="regCloseAt"
                      type="datetime-local"
                      class="setup-input w-full h-[34px] px-[10px] rounded-[10px] text-[11.5px] outline-none"
                      :class="isDark ? 'is-dark' : 'is-light'"
                    />
                  </div>
                </div>

                <!-- Paused Message Input -->
                <div v-else-if="availabilityMode === 'paused'" class="flex flex-col gap-[5px] pt-[2px]">
                  <input
                    v-model="regPausedMessage"
                    type="text"
                    :placeholder="pick('Registration is temporarily paused. Existing passes remain active.', 'Pendaftaran sedang dijeda sementara. Tiket yang sudah terbit tetap berlaku.')"
                    class="setup-input w-full h-[34px] px-[11px] rounded-[10px] text-[11.5px] outline-none"
                    :class="isDark ? 'is-dark' : 'is-light'"
                  />
                </div>
                  </div>
                </div>
              </div>
              </div>

              <!-- RIGHT COLUMN: Link Share Preview Card -->
              <div class="flex flex-col gap-2 w-full min-w-0 lg:sticky lg:top-0">
                <div class="h-[24px] px-1 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="text-[12.5px] font-medium tracking-[-0.01em]" :class="isDark ? 'text-white/90' : 'text-[#111111]'">
                      {{ pick('Link Share Preview', 'Pratinjau Tautan') }}
                    </span>
                    <InfoHint :text="pick('Controls the card shown when this live link is shared on WhatsApp, iMessage, Slack, or Telegram. Leave blank to auto-fill from your campaign.', 'Mengatur tampilan kartu saat tautan live dibagikan ke WhatsApp, iMessage, Slack, atau Telegram. Biarkan kosong untuk otomatis dari campaign.')" />
                  </div>
                  <span class="text-[10.5px] font-normal shrink-0" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                    WhatsApp · iMessage
                  </span>
                </div>
                <div
                  class="rounded-[16px] border-[0.5px] p-4 flex flex-col gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  :class="isDark ? 'bg-[#232323] border-white/[0.09]' : 'bg-white border-black/[0.08]'"
                >
                  <div class="flex flex-col gap-3 w-full">
                <!-- Live Link Card Preview -->
                <div class="md:col-span-5 lg:col-span-1 flex flex-col gap-[6px] w-full min-w-0">
                  <div
                    class="w-full rounded-[13px] overflow-hidden border-[0.5px] flex flex-col"
                    :class="isDark ? 'bg-[#171719] border-white/[0.12]' : 'bg-[#f7f7f8] border-[#1b1b1b]/[0.10]'"
                  >
                    <div class="w-full aspect-[1200/630] relative overflow-hidden bg-[#0E0E10] flex items-center justify-center">
                      <img
                        :src="resolvedSharePreviewImage"
                        alt=""
                        class="size-full object-cover"
                      />
                      <span
                        v-if="isUploadingOgImage"
                        class="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-[11px] font-medium gap-1.5"
                      >
                        <Loader2 class="w-3.5 h-3.5 animate-spin" />
                        <span>{{ pick('Uploading…', 'Mengunggah…') }}</span>
                      </span>
                    </div>
                    <div class="px-2.5 py-2 flex flex-col gap-[2px] min-w-0">
                      <span
                        class="text-[12px] font-medium leading-[15px] line-clamp-1"
                        :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                      >
                        {{ previewShareTitle }}
                      </span>
                      <span
                        class="text-[10.5px] leading-[14px] line-clamp-2"
                        :class="isDark ? 'text-[#a1a1aa]' : 'text-[#52525b]'"
                      >
                        {{ previewShareDescription }}
                      </span>
                      <span
                        class="text-[9.5px] font-mono truncate pt-[1px]"
                        :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
                      >
                        {{ sharePreviewHost }}
                      </span>
                    </div>
                  </div>

                  <p
                    v-if="hasVideoHeroWithoutCustomOg"
                    class="text-[10px] leading-[14px] px-[2px]"
                    :class="isDark ? 'text-amber-300/90' : 'text-amber-700'"
                  >
                    {{ pick('Cover banner is a video — upload a thumbnail image for WhatsApp previews.', 'Banner sampul berupa video — unggah thumbnail gambar untuk pratinjau WhatsApp.') }}
                  </p>
                </div>

                <!-- Share Metadata Inputs -->
                <div class="md:col-span-7 lg:col-span-1 flex flex-col gap-[8px] w-full min-w-0">
                  <div class="flex flex-col gap-[4px] w-full">
                    <label
                      for="settings-seo-title"
                      class="text-[11px] font-medium leading-[14px]"
                      :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                    >
                      {{ pick('Share title (optional)', 'Judul pratinjau (opsional)') }}
                    </label>
                    <input
                      id="settings-seo-title"
                      v-model="seoTitle"
                      type="text"
                      maxlength="110"
                      :placeholder="autoShareTitle"
                      class="setup-input w-full h-[34px] px-[11px] rounded-[10px] text-[12px] font-normal outline-none transition-all"
                      :class="isDark ? 'is-dark' : 'is-light'"
                    />
                  </div>

                  <div class="flex flex-col gap-[4px] w-full">
                    <label
                      for="settings-seo-description"
                      class="text-[11px] font-medium leading-[14px]"
                      :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                    >
                      {{ pick('Share description (optional)', 'Deskripsi pratinjau (opsional)') }}
                    </label>
                    <textarea
                      id="settings-seo-description"
                      v-model="seoDescription"
                      rows="2"
                      maxlength="200"
                      :placeholder="autoShareDescription"
                      class="setup-input w-full px-[11px] py-[6px] rounded-[10px] text-[11.5px] leading-[15.5px] font-normal outline-none resize-none transition-all"
                      :class="isDark ? 'is-dark' : 'is-light'"
                    />
                  </div>

                  <div class="flex items-center justify-between gap-2 pt-[2px]">
                    <input
                      ref="ogFileInputRef"
                      type="file"
                      accept="image/*"
                      class="hidden"
                      @change="handleOgImageFileChange"
                    />
                    <div class="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        :disabled="isUploadingOgImage"
                        @click="ogFileInputRef?.click()"
                        class="h-[30px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all apple-press border-[0.5px] disabled:opacity-50"
                        :class="isDark
                          ? 'bg-white/[0.08] hover:bg-white/[0.14] text-[#f5f5f5] border-white/[0.14]'
                          : 'bg-white hover:bg-neutral-50 text-[#111111] border-black/[0.12]'"
                      >
                        <ImagePlus class="w-3.5 h-3.5" />
                        <span>{{ ogImage ? pick('Replace thumbnail', 'Ganti thumbnail') : pick('Upload thumbnail', 'Upload thumbnail') }}</span>
                      </button>
                      <button
                        v-if="ogImage"
                        type="button"
                        @click="ogImage = ''"
                        class="h-[30px] px-2 rounded-full text-[11px] font-medium cursor-pointer transition-colors"
                        :class="isDark ? 'text-white/60 hover:text-white hover:bg-white/[0.08]' : 'text-neutral-500 hover:text-black hover:bg-black/[0.05]'"
                      >
                        {{ pick('Reset', 'Reset') }}
                      </button>
                    </div>
                    <span
                      class="text-[10px] shrink-0 hidden sm:inline"
                      :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
                    >
                      1200 × 630
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
            </div>
          </div>

          <!-- Unified Sticky Footer (Pixel-identical across all 3 Settings tabs) -->
          <footer
            class="px-5 sm:px-6 py-3.5 border-t-[0.5px] flex items-center justify-between gap-3 shrink-0 select-none"
            :class="isDark ? 'border-white/[0.09] bg-[#181818]' : 'border-black/[0.08] bg-[#F2F2F2]'"
          >
            <div class="text-[11.5px] truncate min-w-0" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
              {{ projectIsLive ? pick('Live', 'Aktif') : pick('Draft', 'Draft') }} · /{{ brandSlug }}/{{ slug || 'drop' }}
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                @click="emit('close')"
                class="editor-glass-btn h-[32px] px-3.5 rounded-full text-[12px] font-medium cursor-pointer apple-press"
                :class="isDark ? 'is-dark' : ''"
              >
                {{ pick('Cancel', 'Batal') }}
              </button>
              <button
                type="submit"
                :disabled="!title.trim()"
                class="editor-primary-btn h-[32px] px-4 rounded-full text-[12px] font-medium cursor-pointer apple-press disabled:opacity-40"
                :class="isDark ? 'is-dark' : ''"
              >
                <span>{{ pick('Save Changes', 'Simpan Perubahan') }}</span>
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { X, Check, Link as LinkIcon, Repeat, Calendar, CalendarRange, ChevronDown, ImagePlus, Loader2 } from 'lucide-vue-next';
import AppleGlassDatePicker from '../../common/AppleGlassDatePicker.vue';
import { isProjectLive, liveLinkFor, absoluteLink, campaignPath, useCopiedFlag } from '../../../services/campaignLink.ts';
import { sizedUrl, isVideoUrl } from '../../../services/responsiveImage.ts';
import { uploadMediaDirectly } from '../../../services/mediaService.ts';
import { useEditorStore } from '../../../stores/editorStore.ts';
import { useBrandStore } from '../../../stores/brandStore.ts';
import { useAuthStore } from '../../../stores/authStore.ts';
import { useThemeStore } from '../../../stores/themeStore.ts';
import { useI18n } from '../../../i18n/index.ts';
import InfoHint from '../../common/InfoHint.vue';
import type { BackNavigationMode, CampaignGoal, EventConfig, EventType } from '../../../types/editor.ts';
import { CAMPAIGN_GOAL_PRESETS } from '../../../utils/campaignGoals.ts';
import { auditCampaign } from '../../../utils/campaignAudit.ts';
import {
  resolveCampaignEventConfig,
  formatEventConfigDateLabel,
  isStaleEventDatePlaceholder
} from '../../../utils/eventDate.ts';
import { useCampaignRules } from '../../../composables/useCampaignRules.ts';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  canSwitchToRules?: boolean;
}>(), {
  canSwitchToRules: false
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'switch-to-rules', section?: 'door' | 'notifications'): void;
}>();

const editorStore = useEditorStore();
const brandStore = useBrandStore();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const { pick, isId } = useI18n();
const isDark = computed(() => themeStore.isDark);

let router: ReturnType<typeof useRouter> | null = null;
let route: ReturnType<typeof useRoute> | null = null;
try {
  router = useRouter();
  route = useRoute();
} catch {
  // Mounted outside a router in unit tests
}

const title = ref('');
const slug = ref('');
const selectedBrandSlug = ref('');
const initialBrandSlug = ref('');
const eventType = ref<EventType>('single');
const eventDate = ref('');
const startDate = ref('');
const endDate = ref('');
const backNavigationMode = ref<BackNavigationMode>('allow');
const bilingualEnabled = ref<boolean>(false);
const campaignGoal = ref<CampaignGoal>('auto');
const userTouchedGoal = ref(false);
const seoTitle = ref('');
const seoDescription = ref('');
const ogImage = ref('');
const ogFileInputRef = ref<HTMLInputElement | null>(null);
const isUploadingOgImage = ref(false);

const { rules: campaignRules, load: loadCampaignRules, patch: patchCampaignRules } = useCampaignRules(
  () => (editorStore.isTemplateMode ? null : editorStore.currentProjectId)
);
const availabilityMode = ref<'open' | 'schedule' | 'paused'>('open');
const regOpenAt = ref('');
const regCloseAt = ref('');
const regPausedMessage = ref('');
const activeAvailabilityIndex = computed(() =>
  availabilityMode.value === 'schedule' ? 1 : availabilityMode.value === 'paused' ? 2 : 0
);

function hydrateAvailabilityFromRules() {
  const w = campaignRules.value.window;
  if (w.paused) {
    availabilityMode.value = 'paused';
  } else if (w.enabled) {
    availabilityMode.value = 'schedule';
  } else {
    availabilityMode.value = 'open';
  }
  regOpenAt.value = w.openAt || '';
  regCloseAt.value = w.closeAt || '';
  regPausedMessage.value = w.pausedMessage || '';
}

const firstHeroWidget = computed(() =>
  editorStore.pages
    .filter(p => p.kind !== 'ticket' && p.kind !== 'email')
    .flatMap(p => p.widget_tree || [])
    .find(w => w && !w.isHidden && w.type === 'HeroDrop') || null
);

const firstPassWidget = computed(() =>
  editorStore.pages
    .flatMap(p => p.widget_tree || [])
    .find(w => w && !w.isHidden && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass')) || null
);

const autoShareTitle = computed(() => {
  const cleanTitle = title.value.trim();
  const heroHeadline = String(firstHeroWidget.value?.props?.headline || firstHeroWidget.value?.props?.title || '')
    .replace(/\r?\n+/g, ' ')
    .trim();
  return cleanTitle || heroHeadline || '707 Event';
});

const autoShareDescription = computed(() => {
  const heroSub = String(firstHeroWidget.value?.props?.subtitle || firstHeroWidget.value?.props?.subheadline || '')
    .replace(/\r?\n+/g, ' · ')
    .trim();
  if (heroSub) return heroSub;
  const datePart = eventType.value === 'single'
    ? eventDate.value.trim()
    : (startDate.value.trim() && endDate.value.trim() && endDate.value.trim() !== startDate.value.trim()
        ? `${startDate.value.trim()} – ${endDate.value.trim()}`
        : startDate.value.trim());
  const venuePart = String(firstPassWidget.value?.props?.venue || '').trim();
  const details = [datePart, venuePart].filter(Boolean).join(' · ');
  const bName = availableBrandOptions.value.find(b => b.slug === brandSlug.value)?.name || brandSlug.value || '707';
  return details
    ? `${details} — Register and claim your official digital access pass by ${bName}.`
    : `Official event registration & digital access pass by ${bName}.`;
});

const previewShareTitle = computed(() => seoTitle.value.trim() || autoShareTitle.value);
const previewShareDescription = computed(() => seoDescription.value.trim() || autoShareDescription.value);

const heroCoverUrl = computed(() => {
  const hero = firstHeroWidget.value;
  if (!hero || hero.props?.isSolidSpace) return '';
  return String(hero.props?.imageUrl || '').trim();
});

const hasVideoHeroWithoutCustomOg = computed(() =>
  !ogImage.value && Boolean(heroCoverUrl.value) && isVideoUrl(heroCoverUrl.value)
);

const resolvedSharePreviewImage = computed(() => {
  if (ogImage.value) return sizedUrl(ogImage.value, 640);
  if (heroCoverUrl.value && !isVideoUrl(heroCoverUrl.value)) return sizedUrl(heroCoverUrl.value, 640);
  const ticketBanner = editorStore.pages.find(p => p.kind === 'ticket')?.page_settings?.ticketDesign?.bannerUrl;
  if (ticketBanner && !isVideoUrl(ticketBanner)) return sizedUrl(ticketBanner, 640);
  return '/icons/og-default.jpg';
});

const sharePreviewHost = computed(() => {
  try {
    return new URL(publicLink.value).host;
  } catch {
    return typeof window !== 'undefined' ? window.location.host : 'events.707.co.id';
  }
});

async function handleOgImageFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file || isUploadingOgImage.value) return;
  isUploadingOgImage.value = true;
  try {
    const saved = await uploadMediaDirectly({
      file,
      title: `${title.value.trim() || 'Campaign'} Share Thumbnail`,
      category: 'Photos',
      filename: file.name
    });
    if (saved?.url) {
      ogImage.value = saved.url;
    }
  } catch {
    editorStore.showToast(pick('Could not upload thumbnail. Please try again.', 'Gagal mengunggah thumbnail. Coba lagi.'));
  } finally {
    isUploadingOgImage.value = false;
  }
}

function goalOptionLabel(id: CampaignGoal, fallbackLabel: string): string {
  switch (id) {
    case 'ticketing':
      return pick('Event Ticketing / RSVP', 'Tiket Acara / RSVP');
    case 'invite_only':
      return pick('VIP / Invite-Only', 'VIP / Khusus Undangan');
    case 'queue':
      return pick('Live Queue / Store Drop', 'Antrean Live / Store Drop');
    case 'fnb_popup':
      return pick('F&B Pop-Up Queue + Menu', 'Pop-Up F&B + Katalog Menu');
    case 'raffle':
      return pick('Raffle / Product Drop', 'Raffle / Rilis Produk');
    case 'form':
      return pick('Form / Survey / Lead', 'Formulir / Survei / Registrasi');
    case 'announcement':
      return pick('Announcement / Link', 'Pengumuman / Tautan');
    case 'auto':
      return pick('Blank Canvas (Auto-Detect)', 'Kanvas Kosong (Deteksi Otomatis)');
    default:
      return fallbackLabel;
  }
}

const goalPreviewHint = computed(() => {
  const preview = auditCampaign(editorStore.pages, [], {
    goal: campaignGoal.value,
    lang: isId.value ? 'id' : 'en'
  });
  const goalBlockers = preview.blockers.filter(b =>
    [
      'goal_missing_epass',
      'goal_missing_queue_pass',
      'goal_missing_form',
      'goal_pass_mismatch',
      'goal_step_order',
      'goal_missing_contact',
      'missing_confirmation_ending'
    ].includes(b.code)
  );
  if (campaignGoal.value === editorStore.campaignGoal) {
    if (goalBlockers.length > 0) {
      const labels = goalBlockers.map(b => b.fixLabel).slice(0, 2).join(' & ');
      return pick(
        'Your current flow needs a quick update ({labels}). Re-select or switch the goal to adjust it automatically (⌘Z to undo).',
        'Alur saat ini perlu sedikit penyesuaian ({labels}). Pilih ulang atau ganti tujuan biar disesuaikan otomatis (⌘Z untuk batal).',
        { labels }
      );
    }
    return pick(
      'Switching goals updates your pass and confirmation steps automatically while keeping your artwork (⌘Z to undo).',
      'Mengganti tujuan akan menyesuaikan langkah pass dan konfirmasi secara otomatis tanpa mengubah desainmu (⌘Z untuk batal).'
    );
  }
  if (goalBlockers.length === 0) {
    return pick(
      'Your current pages already fit this goal — saving updates the goal without changing your pages.',
      'Halamanmu sudah cocok dengan tujuan ini — simpan untuk memperbarui tujuan tanpa mengubah halaman.'
    );
  }
  const labels = goalBlockers.map(b => b.fixLabel).slice(0, 2).join(' & ');
  return pick(
    'Saving will adjust your flow ({labels}) automatically while keeping your artwork intact.',
    'Menyimpan akan menyesuaikan alurmu ({labels}) secara otomatis tanpa mengubah desain.',
    { labels }
  );
});

const formatShellRef = ref<HTMLElement | null>(null);
let formatHeightTimer: number | null = null;
let lastPickerClosedAt = 0;

const activeFormatIndex = computed(() => {
  if (eventType.value === 'single') return 1;
  if (eventType.value === 'multiday') return 2;
  return 0;
});

const activeBackIndex = computed(() => {
  if (backNavigationMode.value === 'block') return 1;
  if (backNavigationMode.value === 'restart') return 2;
  return 0;
});

function parseDateStamp(raw: string): number | null {
  const d = new Date(raw.trim());
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

watch(startDate, (nextStart) => {
  const s = parseDateStamp(nextStart);
  const e = parseDateStamp(endDate.value);
  if (s !== null && e !== null && e < s) {
    endDate.value = nextStart;
  }
});

watch(endDate, (nextEnd) => {
  const s = parseDateStamp(startDate.value);
  const e = parseDateStamp(nextEnd);
  if (s !== null && e !== null && s > e) {
    startDate.value = nextEnd;
  }
});

function handlePickerOpenChange(open: boolean) {
  if (!open) {
    lastPickerClosedAt = Date.now();
  }
}

function handleBackdropClick() {
  if (Date.now() - lastPickerClosedAt < 240) return;
  emit('close');
}

function onFormatBeforeLeave() {
  const shell = formatShellRef.value;
  if (!shell) return;
  if (formatHeightTimer) {
    window.clearTimeout(formatHeightTimer);
    formatHeightTimer = null;
  }
  const currentHeight = shell.getBoundingClientRect().height;
  shell.style.height = `${currentHeight}px`;
}

function onFormatEnter(el: Element) {
  const shell = formatShellRef.value;
  if (!shell) return;
  const targetHeight = (el as HTMLElement).offsetHeight;
  void shell.offsetHeight;
  shell.style.height = `${targetHeight}px`;
  formatHeightTimer = window.setTimeout(() => {
    shell.style.height = '';
    formatHeightTimer = null;
  }, 380);
}

function onFormatAfterEnter() {
  const shell = formatShellRef.value;
  if (!shell) return;
  if (formatHeightTimer) {
    window.clearTimeout(formatHeightTimer);
    formatHeightTimer = null;
  }
  shell.style.height = '';
}

const currentProject = computed(() => editorStore.projects.find(p => p.id === editorStore.currentProjectId) || null);
const projectIsLive = computed(() => isProjectLive(currentProject.value));

const cleanSlugStr = (raw: string) => String(raw || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');

const availableBrandOptions = computed(() => {
  const assigned = (authStore.currentUser?.assignedBrands || []).map(cleanSlugStr).filter(Boolean);
  const unrestricted = authStore.isSuperAdmin || assigned.includes('all');
  const map = new Map<string, { id?: string; name: string; slug: string }>();

  for (const b of brandStore.brands || []) {
    const s = cleanSlugStr(b.slug || b.name);
    if (!s) continue;
    if (!unrestricted && !assigned.includes(s)) continue;
    if (!map.has(s)) map.set(s, { id: b.id, name: b.name || s, slug: s });
  }

  for (const s of assigned) {
    if (s !== 'all' && !map.has(s)) {
      map.set(s, { name: s.toUpperCase(), slug: s });
    }
  }

  const currentSlug = cleanSlugStr(
    currentProject.value?.brand_slug || editorStore.pages[0]?.brand_slug || editorStore.currentPage?.brand_slug || ''
  );
  if (currentSlug && !map.has(currentSlug)) {
    map.set(currentSlug, { name: currentSlug === 'general' ? 'General' : currentSlug, slug: currentSlug });
  }

  return Array.from(map.values());
});

const canChangeBrand = computed(() => availableBrandOptions.value.length > 1);

const brandSlug = computed(() => {
  if (selectedBrandSlug.value) return cleanSlugStr(selectedBrandSlug.value) || 'events';
  const userBrand = authStore.currentUser?.assignedBrands?.[0];
  let raw = '';
  if (!authStore.isSuperAdmin && userBrand && userBrand !== 'all') {
    raw = userBrand;
  } else if (currentProject.value?.brand_slug) {
    raw = currentProject.value.brand_slug;
  } else if (editorStore.currentPage?.brand_slug) {
    raw = editorStore.currentPage.brand_slug;
  } else if (brandStore.activeBrand?.slug) {
    raw = brandStore.activeBrand.slug;
  } else {
    raw = userBrand || 'events';
  }
  return cleanSlugStr(raw) || 'events';
});

const publicLink = computed(() => {
  const activeBrandSlug = brandSlug.value;
  const activePageSlug = slug.value || currentProject.value?.slug || 'your-slug';
  if (projectIsLive.value && currentProject.value && activeBrandSlug === cleanSlugStr(currentProject.value.brand_slug) && activePageSlug === currentProject.value.slug) {
    return liveLinkFor(currentProject.value);
  }
  return absoluteLink(campaignPath(activeBrandSlug, activePageSlug));
});
const { copiedKey, copy } = useCopiedFlag();

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      hydrateAvailabilityFromRules();
      if (props.canSwitchToRules && editorStore.currentProjectId && !editorStore.isTemplateMode) {
        void loadCampaignRules().then(hydrateAvailabilityFromRules);
      }
      title.value = editorStore.projectTitle;
      const proj = editorStore.projects.find(p => p.id === editorStore.currentProjectId);
      slug.value = proj?.slug || editorStore.pages[0]?.slug || editorStore.currentPage?.slug || '';
      const resolvedCurrentBrand = cleanSlugStr(
        proj?.brand_slug || editorStore.pages[0]?.brand_slug || editorStore.currentPage?.brand_slug || brandStore.activeBrand?.slug || 'general'
      ) || 'general';
      selectedBrandSlug.value = resolvedCurrentBrand;
      initialBrandSlug.value = resolvedCurrentBrand;

      const cfg: EventConfig | undefined = resolveCampaignEventConfig(
        editorStore.pages,
        editorStore.currentPage,
        proj?.event_config
      );
      const passWidgetDate = String(firstPassWidget.value?.props?.eventDate || '').trim();
      const rawCfgEventDate = String(cfg?.eventDate || '').trim();
      const rawCfgStartDate = String(cfg?.startDate || '').trim();
      const rawCfgEndDate = String(cfg?.endDate || '').trim();

      eventType.value = cfg?.eventType || 'single';
      eventDate.value =
        (rawCfgEventDate && !isStaleEventDatePlaceholder(rawCfgEventDate) ? rawCfgEventDate : '') ||
        (passWidgetDate && !isStaleEventDatePlaceholder(passWidgetDate) ? passWidgetDate : '') ||
        (rawCfgStartDate && !isStaleEventDatePlaceholder(rawCfgStartDate) ? rawCfgStartDate : '');
      startDate.value =
        (rawCfgStartDate && !isStaleEventDatePlaceholder(rawCfgStartDate) ? rawCfgStartDate : '') ||
        eventDate.value;
      endDate.value =
        rawCfgEndDate && !isStaleEventDatePlaceholder(rawCfgEndDate) ? rawCfgEndDate : '';
      backNavigationMode.value =
        editorStore.pages[0]?.page_settings?.backNavigationMode ||
        editorStore.currentPage?.page_settings?.backNavigationMode ||
        proj?.page_settings?.backNavigationMode ||
        'allow';
      bilingualEnabled.value = Boolean(
        editorStore.pages[0]?.page_settings?.bilingualEnabled ||
        editorStore.currentPage?.page_settings?.bilingualEnabled ||
        proj?.page_settings?.bilingualEnabled
      );
      campaignGoal.value = editorStore.campaignGoal || 'auto';
      userTouchedGoal.value = false;
      const rootPageSettings = editorStore.pages[0]?.page_settings || proj?.page_settings;
      const storedSeoTitle = String(rootPageSettings?.seoTitle || '').trim();
      const isGenericSeoTitle = !storedSeoTitle
        || storedSeoTitle.toLowerCase() === '707 activation page'
        || storedSeoTitle === title.value.trim();
      seoTitle.value = isGenericSeoTitle ? '' : storedSeoTitle;
      const storedSeoDesc = String(rootPageSettings?.seoDescription || '').trim();
      seoDescription.value = storedSeoDesc.toLowerCase() === 'enter the official 707 activation.' ? '' : storedSeoDesc;
      ogImage.value = String(rootPageSettings?.ogImage || '').trim();
    }
  },
  { immediate: true }
);

function handleSlugInput(e: Event) {
  const target = e.target as HTMLInputElement;
  slug.value = target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '');
}

function handleSave() {
  if (!title.value.trim()) return;

  const cleanSlug = slug.value.trim() || 'drop';
  const cleanBrand = cleanSlugStr(selectedBrandSlug.value || brandSlug.value) || 'atmos';
  const matchedBrand = availableBrandOptions.value.find(b => b.slug === cleanBrand);
  const brandChanged = Boolean(initialBrandSlug.value && cleanBrand !== initialBrandSlug.value);
  editorStore.projectTitle = title.value.trim();

  const eventConfig: EventConfig = {
    eventType: eventType.value,
    eventDate: eventType.value === 'single' ? eventDate.value.trim() : (eventType.value === 'daily_rolling' ? startDate.value.trim() : ''),
    startDate: startDate.value.trim(),
    endDate: endDate.value.trim(),
    dailyQueueReset: eventType.value === 'daily_rolling'
  };

  const shouldAdaptGoal = campaignGoal.value !== editorStore.campaignGoal || userTouchedGoal.value;
  if (editorStore.pages[0]) {
    editorStore.pages[0].slug = cleanSlug;
    editorStore.pages[0].brand_slug = cleanBrand;
    if (matchedBrand?.id) editorStore.pages[0].brand_id = matchedBrand.id;
    if (editorStore.pages[0].page_settings) {
      editorStore.pages[0].page_settings.seoTitle = seoTitle.value.trim() || title.value.trim();
      editorStore.pages[0].page_settings.seoDescription = seoDescription.value.trim();
      editorStore.pages[0].page_settings.ogImage = ogImage.value.trim();
      editorStore.pages[0].page_settings.eventConfig = eventConfig;
      editorStore.pages[0].page_settings.backNavigationMode = backNavigationMode.value;
      editorStore.pages[0].page_settings.bilingualEnabled = bilingualEnabled.value;
    }
  }

  const syncedPassDate = formatEventConfigDateLabel(eventConfig);
  editorStore.pages.forEach(p => {
    p.brand_slug = cleanBrand;
    if (matchedBrand?.id) p.brand_id = matchedBrand.id;
    if (p.page_settings) {
      p.page_settings.eventConfig = { ...eventConfig };
      p.page_settings.backNavigationMode = backNavigationMode.value;
      p.page_settings.bilingualEnabled = bilingualEnabled.value;
    }
    if (Array.isArray(p.widget_tree)) {
      p.widget_tree.forEach(w => {
        if ((w.type === 'GuestEPass' || w.type === 'LiveQueuePass') && w.props) {
          w.props.eventDate = syncedPassDate;
        }
      });
    }
  });

  if (shouldAdaptGoal) {
    editorStore.setCampaignGoal(campaignGoal.value, { autoAdapt: true });
  } else if (editorStore.pages[0]?.page_settings) {
    editorStore.pages[0].page_settings.campaignGoal = campaignGoal.value;
  }

  const proj = editorStore.projects.find(p => p.id === editorStore.currentProjectId);
  if (proj) {
    proj.title = title.value.trim();
    proj.slug = cleanSlug;
    proj.brand_slug = cleanBrand;
    if (matchedBrand?.id) proj.brand_id = matchedBrand.id;
    proj.event_config = eventConfig;
    if (proj.page_settings) {
      proj.page_settings.seoTitle = seoTitle.value.trim() || title.value.trim();
      proj.page_settings.seoDescription = seoDescription.value.trim();
      proj.page_settings.ogImage = ogImage.value.trim();
      proj.page_settings.backNavigationMode = backNavigationMode.value;
      proj.page_settings.bilingualEnabled = bilingualEnabled.value;
    }
    proj.updated_at = new Date().toISOString();
  }

  editorStore.saveCurrentProject();
  if (props.canSwitchToRules && editorStore.currentProjectId && !editorStore.isTemplateMode) {
    patchCampaignRules((draft) => {
      draft.window.paused = availabilityMode.value === 'paused';
      draft.window.enabled = availabilityMode.value === 'schedule';
      draft.window.openAt = regOpenAt.value.trim();
      draft.window.closeAt = regCloseAt.value.trim();
      if (regPausedMessage.value.trim()) {
        draft.window.pausedMessage = regPausedMessage.value.trim();
      }
    }, { debounceMs: 0 });
  }
  if (brandChanged && router && route?.name === 'EditorProject' && editorStore.currentProjectId) {
    router.replace(`/editor/${encodeURIComponent(cleanBrand)}/${encodeURIComponent(editorStore.currentProjectId)}`);
  }
  if (brandChanged) {
    editorStore.showToast(
      pick('Campaign moved to /{brand}/{slug} and saved.', 'Campaign dipindahkan ke /{brand}/{slug} dan disimpan.', {
        brand: cleanBrand,
        slug: cleanSlug
      })
    );
  } else if (!shouldAdaptGoal) {
    editorStore.showToast(pick('Campaign settings saved.', 'Pengaturan campaign disimpan.'));
  }
  emit('close');
}

function handleKeydown(e: KeyboardEvent) {
  if (props.isOpen && e.key === 'Escape') {
    emit('close');
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  if (formatHeightTimer) {
    window.clearTimeout(formatHeightTimer);
  }
});
</script>

<style scoped>
/* =========================================================================
   PROJECT SETTINGS MODAL — 100% SYNCED WITH SetupProjectModal v2.5 SPEC
   Strictly class-scoped (.is-dark / .is-light) — NO backdrop gaussian blur
   ========================================================================= */
.setup-backdrop.is-light {
  background: rgba(0, 0, 0, 0.08);
}

.setup-backdrop.is-dark {
  background: rgba(0, 0, 0, 0.34);
}

.setup-modal {
  -webkit-backdrop-filter: blur(48px) saturate(195%);
  backdrop-filter: blur(48px) saturate(195%);
}

.setup-modal-light {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.94) 0%,
    rgba(248, 248, 250, 0.90) 55%,
    rgba(244, 244, 247, 0.93) 100%
  );
  border: 0.5px solid rgba(255, 255, 255, 0.88);
  box-shadow:
    0 0 0 0.5px rgba(27, 27, 27, 0.10),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.98),
    inset 0 -1px 0 rgba(27, 27, 27, 0.04),
    0 32px 84px -18px rgba(0, 0, 0, 0.22),
    0 8px 24px -6px rgba(0, 0, 0, 0.08);
}

.setup-modal-dark {
  background: linear-gradient(
    180deg,
    rgba(36, 36, 36, 0.94) 0%,
    rgba(25, 25, 25, 0.92) 55%,
    rgba(29, 29, 29, 0.94) 100%
  );
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    inset 0 -1px 0 rgba(255, 255, 255, 0.04),
    0 34px 90px -16px rgba(0, 0, 0, 0.74),
    0 8px 24px -6px rgba(0, 0, 0, 0.45);
}

.setup-close-btn {
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.setup-close-btn.is-light {
  border: 0.5px solid rgba(27, 27, 27, 0.10);
  background: rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 #ffffff, 0 1px 3px rgba(27, 27, 27, 0.05);
  color: #404040;
}
.setup-close-btn.is-light:hover {
  background: #ffffff;
  color: #000000;
}

.setup-close-btn.is-dark {
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #d4d4d8;
}
.setup-close-btn.is-dark:hover {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}

.setup-input.is-light,
.setup-input-wrap.is-light {
  background: rgba(17, 17, 17, 0.035);
  border: 0.5px solid rgba(15, 23, 42, 0.14);
  color: #111111;
}
.setup-input.is-light::placeholder {
  color: #a3a3a3;
}
.setup-input.is-light:focus,
.setup-input-wrap.is-light:focus-within {
  background: #ffffff;
  border: 0.75px solid #000000;
}

.setup-input.is-dark,
.setup-input-wrap.is-dark {
  background: rgba(255, 255, 255, 0.06);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  color: #f5f5f5;
}
.setup-input.is-dark::placeholder {
  color: #71717a;
}
.setup-input.is-dark:focus,
.setup-input-wrap.is-dark:focus-within {
  background: rgba(255, 255, 255, 0.09);
  border: 0.75px solid rgba(255, 255, 255, 0.58);
}

/* Sliding 3-Item Segmented Glass Track */
.setup-seg-track.is-light {
  background: rgba(17, 17, 17, 0.05);
  border: 0.5px solid rgba(17, 17, 17, 0.08);
}

.setup-seg-track.is-dark {
  background: rgba(255, 255, 255, 0.06);
  border: 0.5px solid rgba(255, 255, 255, 0.10);
}

.setup-seg-slider {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  width: calc((100% - 8px) / 3);
  border-radius: 10px;
  pointer-events: none;
  z-index: 0;
  will-change: transform;
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

.setup-seg-slider.is-light {
  background: rgba(255, 255, 255, 0.96);
  border: 0.5px solid rgba(27, 27, 27, 0.09);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 10px rgba(0, 0, 0, 0.08);
}

.setup-seg-slider.is-dark {
  background: rgba(54, 54, 54, 0.90);
  border: 0.5px solid rgba(255, 255, 255, 0.15);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.13), 0 4px 14px rgba(0, 0, 0, 0.42);
}

.setup-seg-option {
  position: relative;
  z-index: 1;
  height: 46px;
  padding: 0 6px;
  border-radius: 10px;
  border: 0.5px solid transparent;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-weight: 400;
  transition: color 0.22s ease, opacity 0.22s ease;
}

.setup-seg-option.is-compact {
  height: 42px;
}

.setup-seg-option.is-light {
  color: #525252;
}
.setup-seg-option.is-light:hover:not(.is-active) {
  color: #111111;
}
.setup-seg-option.is-light.is-active {
  color: #000000;
  font-weight: 500;
}

.setup-seg-option.is-dark {
  color: #a3a3a3;
}
.setup-seg-option.is-dark:hover:not(.is-active) {
  color: #ffffff;
}
.setup-seg-option.is-dark.is-active {
  color: #ffffff;
  font-weight: 500;
}

/* Smooth Height Interpolation for Event Format Body */
.format-panel-shell {
  overflow: hidden;
  transition: height 0.34s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: height;
}

.format-swap-enter-active {
  transition:
    opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1) 0.05s,
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1) 0.03s;
}
.format-swap-leave-active {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  pointer-events: none;
  transition:
    opacity 0.16s cubic-bezier(0.4, 0, 1, 1),
    transform 0.2s cubic-bezier(0.4, 0, 1, 1);
}
.format-swap-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.format-swap-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Pill Buttons */
.setup-secondary-pill {
  height: 42px;
  padding: 0 18px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.setup-secondary-pill.is-light {
  background: transparent;
  color: #525252;
  border: 0.5px solid rgba(15, 23, 42, 0.16);
}
.setup-secondary-pill.is-light:hover {
  background: rgba(17, 17, 17, 0.05);
  color: #111111;
}

.setup-secondary-pill.is-dark {
  background: transparent;
  color: #d4d4d8;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
}
.setup-secondary-pill.is-dark:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.setup-primary-pill {
  height: 42px;
  padding: 0 22px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    box-shadow 0.16s ease,
    opacity 0.15s ease,
    transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);
}

.setup-primary-pill.is-light {
  background: #111111;
  color: #ffffff;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 18px rgba(17, 17, 17, 0.14);
}
.setup-primary-pill.is-light:hover:not(:disabled) {
  background: #262626;
}

.setup-primary-pill.is-dark {
  background: #ffffff;
  color: #000000;
  border: 0.5px solid rgba(255, 255, 255, 0.28);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 8px 22px rgba(0, 0, 0, 0.45);
}
.setup-primary-pill.is-dark:hover:not(:disabled) {
  background: #e5e5e5;
}

.setup-primary-pill:active:not(:disabled) {
  transform: scale(0.975);
}

.setup-primary-pill:disabled {
  opacity: 0.36;
  cursor: not-allowed;
}

/* Spring Open/Close Motion */
.apple-modal-fade-enter-active {
  transition: opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.apple-modal-fade-leave-active {
  transition: opacity 0.18s cubic-bezier(0.4, 0, 1, 1);
}
.apple-modal-fade-enter-from,
.apple-modal-fade-leave-to {
  opacity: 0;
}

.apple-modal-fade-enter-active .setup-modal {
  transition:
    transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.apple-modal-fade-leave-active .setup-modal {
  transition:
    transform 0.18s cubic-bezier(0.4, 0, 1, 1),
    opacity 0.16s ease;
}
.apple-modal-fade-enter-from .setup-modal {
  opacity: 0;
  transform: translateY(12px) scale(0.965);
}
.apple-modal-fade-leave-to .setup-modal {
  opacity: 0;
  transform: translateY(6px) scale(0.975);
}
</style>
