<template>
  <div class="flex flex-col gap-5 pt-1 pb-20 w-full font-sans font-normal tracking-normal" @keydown.esc="handleEscape">
    <!-- Single Frameless Header Row (Exact Parity with Rules & Notifications) -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div class="min-w-0">
        <h2
          class="text-[20px] font-medium tracking-[-0.02em] leading-tight"
          :class="isDark ? 'text-white' : 'text-[#111111]'"
        >
          {{ pick('Guest List', 'Daftar Tamu') }}
        </h2>
        <p class="text-[12px] mt-1 truncate" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
          {{ guestLedgerSummary }}
        </p>
      </div>

      <div class="flex items-center gap-2 shrink-0 flex-wrap">
        <!-- Calendar Day Picker Popover (Multi-day, Daily Rolling, & Per-Day Filtering) -->
        <div v-if="primaryView !== 'invited'" class="relative" ref="calendarMenuRef">
          <button
            type="button"
            @click="toggleCalendarPopover"
            class="editor-glass-btn h-[32px] px-3 rounded-full flex items-center gap-1.5 text-[12px] font-medium cursor-pointer apple-press"
            :class="[
              isDark ? 'is-dark' : '',
              dateFilter !== 'all'
                ? (isDark ? '!border-[#0D72CB]/60 !bg-[#0D72CB]/15 !text-[#7CC0F7]' : '!border-[#0D72CB]/40 !bg-[#0D72CB]/[0.07] !text-[#0D72CB]')
                : ''
            ]"
            :title="pick('Filter guests by day', 'Filter tamu berdasarkan tanggal')"
          >
            <Calendar class="w-3.5 h-3.5 shrink-0" />
            <span class="whitespace-nowrap">{{ activeDateButtonLabel }}</span>
            <span
              v-if="dateFilter !== 'all'"
              class="px-1.5 py-[0.5px] rounded-full text-[10px] font-semibold tabular-nums"
              :class="isDark ? 'bg-[#0D72CB]/30 text-white' : 'bg-[#0D72CB]/15 text-[#0D72CB]'"
            >
              {{ dayScopedRows.length }}
            </span>
            <span
              v-if="dateFilter !== 'all'"
              role="button"
              tabindex="0"
              @click.stop="selectCalendarDay('all')"
              @keydown.enter.prevent.stop="selectCalendarDay('all')"
              class="ml-0.5 size-4 rounded-full inline-flex items-center justify-center transition-colors"
              :class="isDark ? 'hover:bg-white/15' : 'hover:bg-black/10'"
              :aria-label="pick('Clear date filter', 'Hapus filter tanggal')"
            >
              <X class="w-3 h-3" />
            </span>
          </button>

          <Transition name="hub-pop">
            <div
              v-if="isCalendarOpen"
              class="editor-glass-popover absolute right-0 top-[calc(100%+6px)] z-40 w-[296px] rounded-[18px] p-3 font-sans font-normal tracking-normal select-none"
              :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
            >
              <!-- Top Quick Pills: All Days + Today -->
              <div class="flex items-center gap-1.5 pb-2.5 mb-2.5 border-b-[0.5px]" :class="isDark ? 'border-white/10' : 'border-black/[0.06]'">
                <button
                  type="button"
                  @click="selectCalendarDay('all')"
                  class="flex-1 h-[28px] px-2.5 rounded-[9px] text-[11.5px] font-medium cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                  :class="dateFilter === 'all'
                    ? 'bg-[#0D72CB] text-white'
                    : (isDark ? 'bg-white/[0.07] hover:bg-white/[0.12] text-white/80' : 'bg-black/[0.05] hover:bg-black/[0.09] text-[#111111]')"
                >
                  <span>{{ pick('All Days', 'Semua Hari') }}</span>
                  <span class="text-[10px] opacity-75 tabular-nums">({{ props.rows.length }})</span>
                </button>
                <button
                  type="button"
                  @click="selectCalendarDay(todayIsoKey)"
                  class="h-[28px] px-2.5 rounded-[9px] text-[11.5px] font-medium cursor-pointer transition-colors flex items-center justify-center gap-1"
                  :class="dateFilter === todayIsoKey
                    ? 'bg-[#0D72CB] text-white'
                    : (isDark ? 'bg-white/[0.07] hover:bg-white/[0.12] text-white/80' : 'bg-black/[0.05] hover:bg-black/[0.09] text-[#111111]')"
                >
                  <span>{{ pick('Today', 'Hari Ini') }}</span>
                  <span v-if="dayCountsMap[todayIsoKey]" class="text-[10px] opacity-75 tabular-nums">({{ dayCountsMap[todayIsoKey] }})</span>
                </button>
              </div>

              <!-- Month Navigation Header -->
              <div class="flex items-center justify-between px-1 mb-2">
                <button
                  type="button"
                  @click="stepCalendarMonth(-1)"
                  class="size-7 rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                  :class="isDark ? 'hover:bg-white/10 text-white/75' : 'hover:bg-black/[0.06] text-[#52525b]'"
                  :aria-label="pick('Previous month', 'Bulan sebelumnya')"
                >
                  <ChevronLeft class="w-4 h-4" />
                </button>
                <span class="text-[12.5px] font-semibold tracking-[-0.01em]">
                  {{ calendarMonthHeading }}
                </span>
                <button
                  type="button"
                  @click="stepCalendarMonth(1)"
                  class="size-7 rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                  :class="isDark ? 'hover:bg-white/10 text-white/75' : 'hover:bg-black/[0.06] text-[#52525b]'"
                  :aria-label="pick('Next month', 'Bulan berikutnya')"
                >
                  <ChevronRight class="w-4 h-4" />
                </button>
              </div>

              <!-- Weekday Labels (Mon–Sun) -->
              <div class="grid grid-cols-7 gap-1 mb-1">
                <span
                  v-for="wk in calendarWeekdayLabels"
                  :key="wk"
                  class="h-6 flex items-center justify-center text-[10px] font-medium uppercase tracking-[0.04em] opacity-45"
                >
                  {{ wk }}
                </span>
              </div>

              <!-- Interactive Calendar Grid -->
              <div class="grid grid-cols-7 gap-1">
                <button
                  v-for="cell in calendarGridCells"
                  :key="cell.iso"
                  type="button"
                  @click="selectCalendarDay(cell.iso)"
                  :title="cell.count > 0 ? `${formatIsoDateShort(cell.iso)} · ${cell.count} ${pick(cell.count === 1 ? 'guest' : 'guests', 'tamu')}` : formatIsoDateShort(cell.iso)"
                  class="relative h-[34px] rounded-[9px] flex flex-col items-center justify-center text-[12px] tabular-nums cursor-pointer transition-all"
                  :class="[
                    dateFilter === cell.iso
                      ? 'bg-[#0D72CB] text-white font-semibold shadow-xs'
                      : cell.inCampaignRange
                        ? (isDark ? 'bg-[#0D72CB]/15 text-white hover:bg-[#0D72CB]/25' : 'bg-[#0D72CB]/[0.08] text-[#111111] hover:bg-[#0D72CB]/[0.15]')
                        : (isDark ? 'hover:bg-white/10 text-white/90' : 'hover:bg-black/[0.06] text-[#111111]'),
                    !cell.inCurrentMonth && dateFilter !== cell.iso ? 'opacity-30' : '',
                    cell.isToday && dateFilter !== cell.iso
                      ? (isDark ? 'ring-1 ring-inset ring-white/35 font-semibold' : 'ring-1 ring-inset ring-black/25 font-semibold')
                      : ''
                  ]"
                >
                  <span class="leading-none">{{ cell.dayNum }}</span>
                  <span
                    v-if="cell.count > 0"
                    class="mt-[3px] size-[4px] rounded-full"
                    :class="dateFilter === cell.iso ? 'bg-white' : 'bg-[#0D72CB]'"
                  />
                </button>
              </div>

              <!-- Footer Summary & Quick Active Days Strip -->
              <div class="mt-2.5 pt-2.5 border-t-[0.5px] flex items-center justify-between gap-2 text-[11px]" :class="isDark ? 'border-white/10 text-white/55' : 'border-black/[0.06] text-[#6e6e73]'">
                <span v-if="dateFilter !== 'all'" class="truncate">
                  {{ formatIsoDateShort(dateFilter) }} · <strong :class="isDark ? 'text-white' : 'text-[#111111]'">{{ dayScopedRows.length }}</strong> {{ pick(dayScopedRows.length === 1 ? 'guest' : 'guests', 'tamu') }}
                </span>
                <span v-else class="inline-flex items-center gap-1.5 truncate">
                  <span class="size-[5px] rounded-full bg-[#0D72CB] shrink-0" />
                  <span>{{ pick('Blue dot = days with guests', 'Titik biru = hari dengan tamu') }}</span>
                </span>
                <button
                  v-if="dateFilter !== 'all'"
                  type="button"
                  @click="selectCalendarDay('all')"
                  class="shrink-0 font-medium cursor-pointer"
                  :class="isDark ? 'text-[#7CC0F7] hover:text-white' : 'text-[#0D72CB] hover:text-black'"
                >
                  {{ pick('Reset', 'Reset') }}
                </button>
              </div>
            </div>
          </Transition>
        </div>

        <!-- Columns & Display Popover -->
        <div class="relative" ref="columnsMenuRef">
          <button
            type="button"
            @click="isColumnsOpen = !isColumnsOpen"
            class="editor-glass-btn h-[32px] px-3 rounded-full flex items-center gap-1.5 text-[12px] font-medium cursor-pointer apple-press"
            :class="[
              isDark ? 'is-dark' : '',
              hasSecondaryFilters ? (isDark ? '!border-[#0D72CB]/60 !text-[#4FA3EB]' : '!border-[#0D72CB]/40 !text-[#0D72CB]') : ''
            ]"
            :title="pick('Display options & columns', 'Pengaturan tampilan & kolom')"
          >
            <SlidersHorizontal class="w-3.5 h-3.5" />
            <span>{{ pick('Columns', 'Kolom') }}</span>
          </button>

          <Transition name="hub-pop">
            <div
              v-if="isColumnsOpen"
              class="editor-glass-popover absolute right-0 top-[calc(100%+6px)] z-40 w-[248px] rounded-[18px] p-2 font-sans font-normal tracking-normal"
              :class="isDark ? 'is-dark' : ''"
            >
              <div class="pb-2 mb-2 border-b-[0.5px] flex items-center justify-between px-2" :class="isDark ? 'border-white/10' : 'border-black/[0.06]'">
                <span class="text-[10px] uppercase tracking-[0.08em] font-medium opacity-55">{{ pick('Display & Columns', 'Tampilan & Kolom') }}</span>
                <button
                  type="button"
                  @click="resetColumnPrefs"
                  class="text-[10.5px] font-medium cursor-pointer"
                  :class="isDark ? 'text-[#4FA3EB] hover:text-white' : 'text-[#0D72CB] hover:text-black'"
                >
                  {{ pick('Reset', 'Reset') }}
                </button>
              </div>

              <div v-if="duplicateCount > 0" class="pb-2 mb-2 border-b-[0.5px]" :class="isDark ? 'border-white/10' : 'border-black/[0.06]'">
                <label class="flex items-center justify-between px-2 py-1 text-[12px] cursor-pointer rounded-[6px]" :class="isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'">
                  <span>{{ pick('Duplicates only ({count})', 'Hanya duplikat ({count})', { count: duplicateCount }) }}</span>
                  <input type="checkbox" v-model="duplicatesOnly" class="accent-[#0D72CB] rounded" />
                </label>
              </div>

              <div class="max-h-[260px] overflow-y-auto no-scrollbar">
                <template v-if="formToggleColumns.length">
                  <p class="px-2 pt-0.5 pb-1 text-[10px] uppercase tracking-[0.08em] opacity-55">{{ pick('Form Fields ({count})', 'Kolom Formulir ({count})', { count: formToggleColumns.length }) }}</p>
                  <label
                    v-for="col in formToggleColumns"
                    :key="col.key"
                    class="flex items-center justify-between gap-2 px-2 py-1.5 rounded-[7px] cursor-pointer text-[12px]"
                    :class="isDark ? 'hover:bg-white/10 text-white/85' : 'hover:bg-black/5 text-neutral-700'"
                  >
                    <span class="flex items-center gap-2 min-w-0">
                      <input type="checkbox" class="accent-[#0D72CB] rounded shrink-0" :checked="!hiddenColumns.has(col.key)" @change="toggleColumn(col.key)" />
                      <span class="truncate">{{ col.label }}</span>
                    </span>
                    <span v-if="col.kind" class="text-[9.5px] uppercase px-1.5 py-0.5 rounded-[4px] shrink-0" :class="isDark ? 'bg-white/10 text-white/55' : 'bg-black/[0.05] text-neutral-500'">
                      {{ fieldKindLabel(col.kind) }}
                    </span>
                  </label>
                </template>

                <p class="px-2 pt-2 pb-1 text-[10px] uppercase tracking-[0.08em] opacity-55">{{ pick('Guest Info', 'Info Tamu') }}</p>
                <label
                  v-for="col in systemToggleColumns"
                  :key="col.key"
                  class="flex items-center gap-2 px-2 py-1.5 rounded-[7px] cursor-pointer text-[12px]"
                  :class="isDark ? 'hover:bg-white/10 text-white/85' : 'hover:bg-black/5 text-neutral-700'"
                >
                  <input type="checkbox" class="accent-[#0D72CB] rounded shrink-0" :checked="!hiddenColumns.has(col.key)" @change="toggleColumn(col.key)" />
                  <span class="truncate">{{ col.label }}</span>
                </label>

                <template v-if="archivedToggleColumns.length">
                  <p class="px-2 pt-2 pb-1 text-[10px] uppercase tracking-[0.08em] opacity-55 flex items-center gap-1">
                    <span>{{ pick('Older Form Fields', 'Kolom Formulir Lama') }}</span>
                    <InfoHint :text="pick('Answers from questions that were previously removed or renamed in your form.', 'Jawaban dari pertanyaan yang dulu pernah ada lalu dihapus atau diubah di formulir.')" />
                  </p>
                  <label
                    v-for="col in archivedToggleColumns"
                    :key="col.key"
                    class="flex items-center gap-2 px-2 py-1.5 rounded-[7px] cursor-pointer text-[12px]"
                    :class="isDark ? 'hover:bg-white/10 text-white/85' : 'hover:bg-black/5 text-neutral-700'"
                  >
                    <input type="checkbox" class="accent-[#0D72CB] rounded shrink-0" :checked="!hiddenColumns.has(col.key)" @change="toggleColumn(col.key)" />
                    <span class="truncate">{{ col.label }}</span>
                  </label>
                </template>
              </div>

              <div class="h-px my-1.5" :class="isDark ? 'bg-white/10' : 'bg-black/[0.06]'" />
              <div class="flex items-center justify-between px-2 py-1 text-[12px]">
                <span>{{ pick('Compact rows', 'Tampilan ringkas') }}</span>
                <button type="button" @click="compact = !compact" class="hub-switch" :class="compact ? 'is-on' : ''" role="switch"><span /></button>
              </div>
            </div>
          </Transition>
        </div>

        <!-- Print Engraving Orders (Selected guests only — single or multi-select) -->
        <button
          v-if="isEngravingOrderProject && primaryView !== 'invited'"
          type="button"
          :disabled="selected.size === 0"
          @click="selected.size && printEngravingOrders(selectedRows)"
          class="editor-glass-btn h-[32px] px-3 rounded-full flex items-center gap-1.5 text-[12px] font-medium transition-opacity"
          :class="[
            isDark ? 'is-dark' : '',
            selected.size === 0 ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer apple-press'
          ]"
          :title="selected.size ? pick('Print engraving orders for {count} selected {unit}', 'Cetak pesanan ukir untuk {count} tamu terpilih', { count: selected.size, unit: selected.size === 1 ? 'guest' : 'guests' }) : pick('Select one or more guests to print engraving orders', 'Pilih satu atau lebih tamu untuk cetak pesanan ukir')"
        >
          <Printer class="w-3.5 h-3.5" />
          <span>{{ pick('Print Orders', 'Cetak Pesanan') }}<template v-if="selected.size > 0"> ({{ selected.size }})</template></span>
        </button>

        <!-- Export CSV -->
        <button
          id="guest-export-csv"
          type="button"
          @click="primaryView === 'invited' ? exportInvitedCsv() : exportCsv(selected.size ? selectedRows : sortedRows)"
          class="editor-glass-btn h-[32px] px-3 rounded-full flex items-center gap-1.5 text-[12px] font-medium cursor-pointer apple-press"
          :class="isDark ? 'is-dark' : ''"
          :title="primaryView === 'invited' ? pick('Download invited list as CSV', 'Unduh daftar undangan (CSV)') : (selected.size ? pick('Download selected guests as CSV', 'Unduh tamu terpilih (CSV)') : pick('Download filtered guests as CSV', 'Unduh daftar tamu (CSV)'))"
        >
          <Download class="w-3.5 h-3.5" />
          <span>{{ pick('Export CSV', 'Unduh CSV') }}</span>
        </button>

        <!-- Version History & Rollback (Invited List tab) -->
        <button
          v-if="pageId && !readOnly && primaryView === 'invited' && allowlistRevisions.length > 0"
          type="button"
          @click="isHistoryOpen = true"
          class="editor-glass-btn h-[32px] px-3 rounded-full flex items-center gap-1.5 text-[12px] font-medium cursor-pointer apple-press"
          :class="isDark ? 'is-dark' : ''"
          :title="pick('View previous database versions and roll back', 'Lihat versi database sebelumnya dan rollback')"
        >
          <History class="w-3.5 h-3.5" />
          <span>{{ pick('History', 'Riwayat') }}</span>
          <span
            class="px-1.5 py-[1px] rounded-full text-[10px] font-semibold tabular-nums"
            :class="isDark ? 'bg-white/10 text-white/80' : 'bg-black/[0.06] text-[#1d1d1f]'"
          >
            v{{ allowlistRevisions[0]?.version_number || 1 }}
          </span>
        </button>

        <!-- Primary CTA: Import / Update Invited List (when on Invited List tab) or Add Guest -->
        <button
          v-if="pageId && !readOnly && primaryView === 'invited'"
          type="button"
          @click="isImportAllowlistOpen = true"
          class="editor-primary-btn h-[32px] px-4 rounded-full flex items-center gap-1.5 text-[12px] font-medium cursor-pointer apple-press"
          :class="isDark ? 'is-dark' : ''"
          :title="allowlistEntries.length ? pick('Upload a newer Excel/CSV to update the database with diff preview', 'Unggah Excel/CSV baru untuk memperbarui database dengan pratinjau perubahan') : pick('Import invited guests from Excel or CSV', 'Impor daftar undangan dari Excel atau CSV')"
        >
          <Upload class="w-3.5 h-3.5" />
          <span>{{ allowlistEntries.length ? pick('Update Excel / CSV', 'Perbarui Excel / CSV') : pick('Import Excel / CSV', 'Impor Excel / CSV') }}</span>
        </button>

        <button
          v-else-if="pageId && !readOnly"
          id="guest-add-walkin"
          type="button"
          @click="openAddGuestModal"
          class="editor-primary-btn h-[32px] px-4 rounded-full flex items-center gap-1.5 text-[12px] font-medium cursor-pointer apple-press"
          :class="isDark ? 'is-dark' : ''"
          :title="pick('Add a walk-in guest or VIP', 'Tambahkan tamu walk-in atau VIP')"
        >
          <UserPlus class="w-3.5 h-3.5" />
          <span>{{ pick('Add Guest', 'Tambah Tamu') }}</span>
        </button>
      </div>
    </div>

    <!-- Unified Studio v2.5 Guest Ledger Card (Clean Search + Status Filter Toolbar + Table) -->
    <div
      ref="tableContainerRef"
      class="studio-glass-card w-full overflow-hidden"
      :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
    >
      <!-- Single Consolidated Filter Toolbar -->
      <div
        class="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b-[0.5px] select-none"
        :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
      >
        <!-- Left: Pill Search + Pill Segmented Status Filter + Compact Dynamic Facets -->
        <div class="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          <!-- Pill Search (Exact AllProjectsModal Token) -->
          <div class="relative w-full sm:w-[248px]">
            <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 opacity-45 pointer-events-none" />
            <input
              id="guest-search-input"
              ref="searchRef"
              v-model="search"
              type="text"
              :placeholder="pick('Search name, email, WhatsApp, or pass ID…', 'Cari nama, email, atau nomor WA…')"
              class="studio-search-pill w-full h-[34px] pl-9 pr-8 text-[12.5px] font-sans font-normal outline-none"
              :class="isDark ? 'is-dark' : ''"
            />
            <button
              v-if="search"
              type="button"
              @click="search = ''"
              class="absolute right-2 top-1/2 -translate-y-1/2 size-5 rounded-full flex items-center justify-center cursor-pointer transition-colors"
              :class="isDark ? 'hover:bg-white/10 text-white/50 hover:text-white' : 'hover:bg-black/10 text-neutral-500'"
            >
              <X class="w-3 h-3" />
            </button>
          </div>

          <!-- Compact Apple Liquid Glass Pill Segmented Status Tabs -->
          <div
            class="studio-segmented-track overflow-x-auto no-scrollbar"
            :class="isDark ? 'is-dark' : ''"
          >
            <button
              v-for="t in primaryTabs"
              :key="t.id"
              type="button"
              @click="setPrimaryView(t.id)"
              class="studio-segmented-tab h-[28px] px-3 cursor-pointer whitespace-nowrap text-[11.5px] inline-flex items-center gap-1.5"
              :class="[isDark ? 'is-dark' : '', primaryView === t.id ? 'is-active' : '']"
            >
              <span>{{ t.label }}</span>
              <span
                class="tabular-nums text-[10.5px]"
                :class="primaryView === t.id ? 'text-[#0D72CB] font-semibold' : 'opacity-50'"
              >
                {{ t.count }}
              </span>
            </button>
          </div>

          <!-- VIP / Public Line Filter Pills (Auto-shown when VIP is configured or VIP guests exist) -->
          <!-- Dual-Mode Flow Switcher: All · Live Queue · E-Pass (Auto-shown only on dual-branch campaigns) -->
          <div
            v-if="isDualModeProject && primaryView !== 'invited'"
            class="studio-segmented-track shrink-0"
            :class="isDark ? 'is-dark' : ''"
            :aria-label="pick('Filter by flow type', 'Filter tipe alur')"
          >
            <button
              type="button"
              @click="flowFilter = 'all'"
              class="studio-segmented-tab h-[28px] px-2.5 cursor-pointer whitespace-nowrap text-[11.5px] inline-flex items-center gap-1"
              :class="[isDark ? 'is-dark' : '', flowFilter === 'all' ? 'is-active' : '']"
            >
              <span>{{ pick('All', 'Semua') }}</span>
            </button>
            <button
              type="button"
              @click="flowFilter = 'queue'"
              class="studio-segmented-tab h-[28px] px-2.5 cursor-pointer whitespace-nowrap text-[11.5px] inline-flex items-center gap-1.5"
              :class="[isDark ? 'is-dark' : '', flowFilter === 'queue' ? 'is-active' : '']"
            >
              <span>{{ pick('Live Queue', 'Antrean Live') }}</span>
              <span
                class="tabular-nums text-[10.5px]"
                :class="flowFilter === 'queue' ? 'text-[#0D72CB] font-semibold' : 'opacity-50'"
              >
                {{ queueBranchDayCount }}
              </span>
            </button>
            <button
              type="button"
              @click="flowFilter = 'pass'"
              class="studio-segmented-tab h-[28px] px-2.5 cursor-pointer whitespace-nowrap text-[11.5px] inline-flex items-center gap-1.5"
              :class="[isDark ? 'is-dark' : '', flowFilter === 'pass' ? 'is-active' : '']"
            >
              <span>{{ pick('E-Pass', 'E-Pass') }}</span>
              <span
                class="tabular-nums text-[10.5px]"
                :class="flowFilter === 'pass' ? 'text-[#0D72CB] font-semibold' : 'opacity-50'"
              >
                {{ passBranchDayCount }}
              </span>
            </button>
          </div>

          <div
            v-if="hasVipLine && primaryView !== 'invited'"
            class="studio-segmented-track shrink-0"
            :class="isDark ? 'is-dark' : ''"
            :aria-label="pick('Filter by guest line', 'Filter jalur tamu')"
          >
            <button
              type="button"
              @click="lineFilter = 'all'"
              class="studio-segmented-tab h-[28px] px-2.5 cursor-pointer whitespace-nowrap text-[11.5px] inline-flex items-center gap-1"
              :class="[isDark ? 'is-dark' : '', lineFilter === 'all' ? 'is-active' : '']"
            >
              <span>{{ pick('All Lines', 'Semua Jalur') }}</span>
            </button>
            <button
              type="button"
              @click="lineFilter = 'vip'"
              class="studio-segmented-tab h-[28px] px-2.5 cursor-pointer whitespace-nowrap text-[11.5px] inline-flex items-center gap-1.5"
              :class="[isDark ? 'is-dark' : '', lineFilter === 'vip' ? 'is-active' : '']"
            >
              <span>{{ customVipLabel }}</span>
              <span
                class="tabular-nums text-[10.5px]"
                :class="lineFilter === 'vip' ? 'text-[#0D72CB] font-semibold' : 'opacity-50'"
              >
                {{ vipDayCount }}
              </span>
            </button>
            <button
              type="button"
              @click="lineFilter = 'public'"
              class="studio-segmented-tab h-[28px] px-2.5 cursor-pointer whitespace-nowrap text-[11.5px] inline-flex items-center gap-1.5"
              :class="[isDark ? 'is-dark' : '', lineFilter === 'public' ? 'is-active' : '']"
            >
              <span>{{ pick('Public', 'Reguler') }}</span>
              <span
                class="tabular-nums text-[10.5px]"
                :class="lineFilter === 'public' ? 'text-[#0D72CB] font-semibold' : 'opacity-50'"
              >
                {{ publicDayCount }}
              </span>
            </button>
          </div>

          <!-- Inline Time-Slot Filter Pill (Auto-enabled for TimeSlotPicker campaigns, exact glass pill design) -->
          <div
            v-if="isTimeSlotProject"
            class="editor-glass-btn inline-flex items-center h-[32px] rounded-full px-3 text-[11.5px]"
            :class="[
              isDark ? 'is-dark' : '',
              slotFilter !== 'all' ? (isDark ? '!border-[#0D72CB]/60 !text-[#76B8F1]' : '!border-[#0D72CB]/40 !text-[#0D72CB]') : ''
            ]"
          >
            <span class="mr-1.5 opacity-60 text-[10.5px] font-medium">{{ pick('Slot:', 'Sesi:') }}</span>
            <select
              v-model="slotFilter"
              class="bg-transparent text-[11.5px] font-medium outline-none cursor-pointer pr-0.5 max-w-[165px] tabular-nums"
            >
              <option value="all" class="text-black bg-white">{{ pick('All Slots', 'Semua Sesi') }}</option>
              <option
                v-for="opt in availableTimeSlotOptions"
                :key="opt.key"
                :value="opt.key"
                class="text-black bg-white"
              >
                {{ opt.label }} ({{ opt.count }}{{ opt.capacity ? `/${opt.capacity}` : '' }})
              </option>
            </select>
          </div>

          <!-- Inline Dynamic Facet Dropdown Pills (Only when form choices or uploads exist) -->
          <div
            v-for="f in facetFilterFields"
            :key="f.key"
            class="editor-glass-btn inline-flex items-center h-[32px] rounded-full px-3 text-[11.5px]"
            :class="[
              isDark ? 'is-dark' : '',
              fieldFilters[f.key] ? (isDark ? '!border-[#0D72CB]/60 !text-[#76B8F1]' : '!border-[#0D72CB]/40 !text-[#0D72CB]') : ''
            ]"
          >
            <span class="mr-1.5 opacity-60 text-[10.5px] font-medium truncate max-w-[96px]">{{ f.label }}:</span>
            <select
              :value="fieldFilters[f.key] || ''"
              @change="setFieldFilter(f.key, ($event.target as HTMLSelectElement).value)"
              class="bg-transparent text-[11.5px] font-medium outline-none cursor-pointer pr-0.5 max-w-[120px]"
            >
              <option value="" class="text-black bg-white">{{ pick('All', 'Semua') }}</option>
              <option v-for="opt in fieldFilterOptions(f, rows)" :key="opt" :value="opt" class="text-black bg-white">
                {{ opt }}
              </option>
            </select>
          </div>

          <div
            v-if="hasFileSchemaFields"
            class="editor-glass-btn inline-flex items-center h-[32px] rounded-full px-3 text-[11.5px]"
            :class="[
              isDark ? 'is-dark' : '',
              uploadFilter !== 'all' ? (isDark ? '!border-[#0D72CB]/60 !text-[#76B8F1]' : '!border-[#0D72CB]/40 !text-[#0D72CB]') : ''
            ]"
          >
            <span class="mr-1.5 opacity-60 text-[10.5px] font-medium">{{ pick('Files:', 'File:') }}</span>
            <select
              v-model="uploadFilter"
              class="bg-transparent text-[11.5px] font-medium outline-none cursor-pointer pr-0.5"
            >
              <option value="all" class="text-black bg-white">{{ pick('All', 'Semua') }}</option>
              <option value="has" class="text-black bg-white">{{ pick('Uploaded ({count})', 'Sudah unggah ({count})', { count: fileUploadedRowCount }) }}</option>
              <option value="missing" class="text-black bg-white">{{ pick('Missing ({count})', 'Belum unggah ({count})', { count: Math.max(0, rows.length - fileUploadedRowCount) }) }}</option>
            </select>
          </div>

          <button
            v-if="hasActiveFilters"
            type="button"
            @click="clearFilters"
            class="h-[28px] px-2.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors"
            :class="isDark ? 'text-[#4FA3EB] hover:bg-white/[0.06]' : 'text-[#0D72CB] hover:bg-[#0D72CB]/[0.07]'"
          >
            {{ pick('Reset', 'Reset') }}
          </button>
        </div>
      </div>

      <!-- INVITED GUEST ALLOWLIST TABLE VIEW (When Invited List tab is selected) -->
      <div v-if="primaryView === 'invited'" class="w-full overflow-x-auto">
        <div
          v-if="filteredAllowlist.length"
          class="w-full"
        >
          <table class="w-full text-left border-collapse min-w-[680px]">
            <thead class="border-b-[0.5px]" :class="isDark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-[#F8F8FA] border-black/[0.07]'">
              <tr class="text-[10.5px] uppercase tracking-[0.05em] text-neutral-400 select-none">
                <th class="px-4 py-2.5 font-medium">{{ pick('Invited Guest', 'Tamu Undangan') }}</th>
                <th v-if="showAllowlistPhoneCol" class="px-3.5 py-2.5 font-medium">WhatsApp</th>
                <th v-if="showAllowlistEmailCol" class="px-3.5 py-2.5 font-medium">Email</th>
                <th
                  v-for="col in allowlistExtraColumns"
                  :key="col"
                  class="px-3.5 py-2.5 font-medium whitespace-nowrap"
                >
                  {{ col }}
                </th>
                <th v-if="showAllowlistNoteCol" class="px-3.5 py-2.5 font-medium">{{ pick('Note / Tier', 'Catatan / Kategori') }}</th>
                <th class="px-3.5 py-2.5 font-medium">Status</th>
                <th v-if="!readOnly" class="px-4 py-2.5 font-medium text-right w-[64px]"></th>
              </tr>
            </thead>
            <tbody class="divide-y-[0.5px] text-[12.5px]" :class="isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'">
              <tr
                v-for="entry in filteredAllowlist"
                :key="entry.id"
                class="transition-colors"
                :class="isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-black/[0.015]'"
              >
                <td class="px-4 py-3 font-medium whitespace-nowrap">{{ entry.full_name || '—' }}</td>
                <td v-if="showAllowlistPhoneCol" class="px-3.5 py-3 font-mono text-[12px] tabular-nums whitespace-nowrap" :class="isDark ? 'text-white/75' : 'text-[#3a3a3c]'">
                  {{ entry.phone || '—' }}
                </td>
                <td v-if="showAllowlistEmailCol" class="px-3.5 py-3 whitespace-nowrap" :class="isDark ? 'text-white/70' : 'text-[#525252]'">
                  {{ entry.email || '—' }}
                </td>
                <td
                  v-for="col in allowlistExtraColumns"
                  :key="col"
                  class="px-3.5 py-3 whitespace-nowrap"
                  :class="isDark ? 'text-white/75' : 'text-[#3a3a3c]'"
                >
                  {{ entry.extra_fields?.[col] || '—' }}
                </td>
                <td v-if="showAllowlistNoteCol" class="px-3.5 py-3 whitespace-nowrap" :class="isDark ? 'text-white/55' : 'text-[#6e6e73]'">
                  {{ entry.note || '—' }}
                </td>
                <td class="px-3.5 py-3">
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                    :class="entry.claimed_at
                      ? (isDark ? 'bg-[#0D72CB]/20 text-[#76B8F1]' : 'bg-[#0D72CB]/10 text-[#0D72CB]')
                      : (isDark ? 'bg-white/[0.07] text-white/55' : 'bg-black/[0.05] text-[#6e6e73]')"
                  >
                    <span class="size-1.5 rounded-full" :class="entry.claimed_at ? 'bg-[#0D72CB]' : 'bg-neutral-400'" />
                    <span>{{ entry.claimed_at ? pick('Registered', 'Sudah Daftar') : pick('Not registered', 'Belum Daftar') }}</span>
                  </span>
                </td>
                <td v-if="!readOnly" class="px-4 py-3 text-right">
                  <button
                    type="button"
                    @click="removeAllowlistRow(entry.id)"
                    class="size-7 rounded-full inline-flex items-center justify-center opacity-45 hover:opacity-100 hover:text-rose-500 transition-all cursor-pointer"
                    :title="pick('Remove from invited list', 'Hapus dari daftar undangan')"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Invited List Empty State -->
        <div v-else class="flex flex-col items-center justify-center py-16 px-6 text-center select-none">
          <div
            class="size-12 rounded-[14px] border-[0.5px] flex items-center justify-center mb-3.5"
            :class="isDark ? 'bg-white/[0.05] border-white/[0.10] text-[#76B8F1]' : 'bg-[#0D72CB]/[0.08] border-[#0D72CB]/20 text-[#0D72CB]'"
          >
            <FileSpreadsheet class="w-5 h-5 stroke-[1.7]" />
          </div>
          <h3 class="font-medium text-[15px] mb-1" :class="isDark ? 'text-white' : 'text-[#111111]'">
            {{ allowlistEntries.length ? pick('No matching invited guests', 'Tamu undangan tidak ditemukan') : pick('Build your Invited List', 'Buat Daftar Undangan') }}
          </h3>
          <p class="text-[12.5px] max-w-[400px] leading-[1.5] mb-4" :class="isDark ? 'text-white/50' : 'text-neutral-500'">
            {{ allowlistEntries.length
              ? pick('Try another search for name, WhatsApp number, or email.', 'Coba kata kunci lain seperti nama, nomor WhatsApp, atau email.')
              : pick('Upload an Excel (.xlsx / .xls) or CSV file of invited guests. When Invited List access is turned on in Rules, only guests on this list can register.', 'Unggah file Excel (.xlsx / .xls) atau CSV berisi tamu undangan. Jika akses khusus Daftar Undangan aktif di Aturan, hanya tamu di daftar ini yang bisa mendaftar.') }}
          </p>
          <button
            v-if="pageId && !readOnly && !allowlistEntries.length"
            type="button"
            @click="isImportAllowlistOpen = true"
            class="editor-primary-btn h-[34px] px-4 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
            :class="isDark ? 'is-dark' : ''"
          >
            <Upload class="w-3.5 h-3.5" />
            <span>{{ pick('Upload Excel / CSV', 'Unggah Excel / CSV') }}</span>
          </button>
        </div>
      </div>

      <!-- Smart Sticky Header: Appears on Scroll-Up, Disappears on Scroll-Down -->
      <template v-else>
      <div
        class="fixed z-20 transition-all duration-200 ease-out"
        :style="{
          top: `${navBottom}px`,
          left: `${tableContainerRect.left}px`,
          width: `${tableContainerRect.width}px`
        }"
        :class="showStickyHeader ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-3 pointer-events-none'"
      >
        <div class="w-full border-[0.5px] rounded-[12px] backdrop-blur-xl overflow-hidden pointer-events-auto" :class="isDark ? 'border-white/[0.12] bg-[#202023]/95 text-white shadow-[0_8px_28px_rgba(0,0,0,0.55)]' : 'border-black/[0.09] bg-white/95 text-[#111111] shadow-[0_8px_24px_rgba(0,0,0,0.08)]'">
          <div ref="floatingScrollRef" class="overflow-x-auto w-full no-scrollbar" @scroll="onFloatingScroll">
            <table class="w-full text-left border-collapse min-w-[760px]" :style="{ width: tableWidth ? `${tableWidth}px` : '100%' }">
              <thead class="border-b-[0.5px]" :class="isDark ? 'bg-[#1c1c1f]/90 border-white/[0.08]' : 'bg-[#F8F8FA]/90 border-black/[0.07]'">
                <tr class="text-[10.5px] uppercase tracking-[0.05em] text-neutral-400 select-none">
                  <th class="w-[40px] pl-4 pr-1 py-2.5" :style="getColStyle(0)">
                    <input
                      type="checkbox"
                      class="accent-[#0D72CB] rounded cursor-pointer"
                      :checked="allVisibleSelected"
                      :indeterminate.prop="someVisibleSelected && !allVisibleSelected"
                      @change="toggleSelectAll"
                      :aria-label="pick('Select all', 'Pilih semua')"
                    />
                  </th>
                  <th
                    v-for="(col, idx) in visibleColumns"
                    :key="col.key"
                    class="px-3.5 py-2.5 font-medium whitespace-nowrap"
                    :class="col.thClass"
                    :style="getColStyle(idx + 1)"
                  >
                    <button
                      v-if="col.sortable"
                      type="button"
                      @click="toggleSort(col.key)"
                      class="inline-flex items-center gap-1 uppercase tracking-[0.05em] cursor-pointer font-medium"
                      :class="[
                        sortKey === col.key ? (isDark ? 'text-white' : 'text-[#111111]') : (isDark ? 'text-white/45 hover:text-white' : 'text-neutral-500 hover:text-black')
                      ]"
                    >
                      {{ col.label }}
                      <ArrowUpDown v-if="sortKey !== col.key" class="w-3 h-3 opacity-35" />
                      <ArrowUp v-else-if="sortDir === 'asc'" class="w-3 h-3 text-[#0D72CB]" />
                      <ArrowDown v-else class="w-3 h-3 text-[#0D72CB]" />
                    </button>
                    <span v-else>{{ col.label }}</span>
                  </th>
                </tr>
              </thead>
            </table>
          </div>
        </div>
      </div>

      <!-- Integrated Ledger Table -->
      <div class="overflow-x-auto w-full" ref="tableScrollRef" @scroll="onMainTableScroll">
        <table class="w-full text-left border-collapse min-w-[760px]" ref="tableRef">
          <thead class="border-b-[0.5px]" :class="isDark ? 'bg-white/[0.025] border-white/[0.07]' : 'bg-[#FAFAFB] border-black/[0.06]'">
            <tr class="text-[10.5px] uppercase tracking-[0.05em] select-none" :class="isDark ? 'text-white/45' : 'text-neutral-500'">
              <th class="w-[40px] pl-4 pr-1 py-2.5">
                <input
                  type="checkbox"
                  class="accent-[#0D72CB] rounded cursor-pointer"
                  :checked="allVisibleSelected"
                  :indeterminate.prop="someVisibleSelected && !allVisibleSelected"
                  @change="toggleSelectAll"
                  :aria-label="pick('Select all', 'Pilih semua')"
                />
              </th>
              <th v-for="col in visibleColumns" :key="col.key" class="px-3.5 py-2.5 font-medium whitespace-nowrap" :class="col.thClass">
                <button
                  v-if="col.sortable"
                  type="button"
                  @click="toggleSort(col.key)"
                  class="inline-flex items-center gap-1 uppercase tracking-[0.05em] cursor-pointer font-medium"
                  :class="[
                    sortKey === col.key ? (isDark ? 'text-white' : 'text-[#111111]') : (isDark ? 'text-white/45 hover:text-white' : 'text-neutral-500 hover:text-black')
                  ]"
                >
                  {{ col.label }}
                  <ArrowUpDown v-if="sortKey !== col.key" class="w-3 h-3 opacity-35" />
                  <ArrowUp v-else-if="sortDir === 'asc'" class="w-3 h-3 text-[#0D72CB]" />
                  <ArrowDown v-else class="w-3 h-3 text-[#0D72CB]" />
                </button>
                <span v-else>{{ col.label }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(s, idx) in pagedRows"
              :key="s.id"
              class="group last:border-b-0 transition-colors cursor-pointer animate-apple-slide-up"
              :style="{ animationDelay: `${Math.min(idx, 12) * 20}ms` }"
              :class="[
                isDark ? 'border-b border-white/[0.06]' : 'border-b border-black/[0.04]',
                selected.has(s.id) 
                  ? (isDark ? 'bg-white/[0.08]' : 'bg-black/[0.025]') 
                  : (isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-neutral-50/70'),
                drawerId === s.id ? (isDark ? 'bg-white/[0.06]' : 'bg-black/[0.035]') : ''
              ]"
              @click="openDrawer(s.id)"
            >
              <td class="pl-4 pr-1" :class="rowPad" @click.stop="toggleRow(s.id, idx, $event)">
                <input type="checkbox" class="accent-black rounded pointer-events-none" :checked="selected.has(s.id)" :aria-label="pick('Select {name}', 'Pilih {name}', { name: guestName(s) })" />
              </td>

              <template v-for="col in visibleColumns" :key="col.key">
                <!-- 1. Guest Name & Contact (Clean, no avatar circle noise) -->
                <td v-if="col.key === 'guest'" class="px-3.5" :class="rowPad">
                  <div class="flex flex-col min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="text-[13px] font-medium truncate max-w-[260px]" :class="isDark ? 'text-white' : 'text-black'">{{ guestName(s) }}</span>
                      <span
                        v-if="isVipGuest(s)"
                        class="shrink-0 px-1.5 py-[1px] rounded-[4px] text-[9.5px] font-semibold tracking-wide"
                        :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                      >{{ guestLineLabel(s, customVipLabel) }}</span>
                      <span
                        v-if="s.duplicate_of"
                        class="shrink-0 px-1.5 py-0.2 rounded-[4px] bg-bronze-50 border border-bronze-200 text-bronze-800 text-[9.5px] font-medium tracking-wide"
                        :title="pick('Duplicate registration', 'Pendaftaran duplikat')"
                      >{{ pick('Duplicate', 'Duplikat') }}</span>
                    </div>
                    <span v-if="!compact" class="text-[11.5px] text-neutral-400 font-normal truncate max-w-[260px] mt-0.5">
                      {{ guestEmail(s) || (guestPhone(s) ? guestPhone(s) : '—') }}
                    </span>
                  </div>
                </td>

                <td v-else-if="col.key === 'email'" class="px-3.5 text-[12px] whitespace-nowrap" :class="[rowPad, isDark ? 'text-neutral-400' : 'text-neutral-600']">
                  <a v-if="guestEmail(s)" :href="`mailto:${guestEmail(s)}`" @click.stop class="hover:underline underline-offset-2">{{ guestEmail(s) }}</a>
                  <span v-else class="text-neutral-400">—</span>
                </td>

                <!-- 2. Queue Number (Quiet monospaced text, no solid black block) -->
                <td v-else-if="col.key === 'queue_number'" class="px-3.5 whitespace-nowrap" :class="rowPad">
                  <span
                    v-if="s.queue_number"
                    class="font-mono text-[12px] font-medium tabular-nums"
                    :class="isDark ? 'text-neutral-300' : 'text-neutral-600'"
                  >
                    #{{ String(s.queue_number).padStart(3, '0') }}
                  </span>
                  <span v-else class="text-neutral-400 font-mono text-[12px]">—</span>
                </td>

                <td v-else-if="col.key === 'phone'" class="px-3.5 text-[12px] font-mono whitespace-nowrap" :class="[rowPad, isDark ? 'text-neutral-300' : 'text-neutral-600']">
                  <a v-if="guestPhone(s)" :href="whatsappLink(guestPhone(s))" target="_blank" rel="noopener" @click.stop class="hover:underline underline-offset-2">{{ guestPhone(s) }}</a>
                  <span v-else class="text-neutral-400">—</span>
                </td>

                <!-- 3. Access Pass ID (Quiet monospace) -->
                <td v-else-if="col.key === 'access'" class="px-3.5 whitespace-nowrap" :class="rowPad">
                  <span class="font-mono text-[11px] tracking-wider" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ accessId(s) }}</span>
                </td>

                <!-- Line / Tier Column (VIP / Custom VIP Label vs Public) -->
                <td v-else-if="col.key === 'guest_type'" class="px-3.5 whitespace-nowrap" :class="rowPad">
                  <span
                    v-if="isVipGuest(s)"
                    class="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[10.5px] font-semibold tracking-wide"
                    :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                  >
                    {{ guestLineLabel(s, customVipLabel) }}
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[10.5px] font-medium border"
                    :class="isDark ? 'border-white/10 text-neutral-400 bg-white/[0.03]' : 'border-black/[0.08] text-neutral-500 bg-black/[0.02]'"
                  >
                    {{ pick('Public', 'Reguler') }}
                  </span>
                </td>

                <td v-else-if="col.key === 'campaign'" class="px-3.5 text-[12px] whitespace-nowrap max-w-[180px] truncate" :class="[rowPad, isDark ? 'text-neutral-400' : 'text-neutral-600']">{{ campaignTitle(s.page_id) }}</td>

                <td v-else-if="col.key === 'party_size'" class="px-3.5 text-[12px] font-mono whitespace-nowrap" :class="rowPad">
                  <span v-if="(Number(s.party_size) || 1) > 1" class="px-1.5 py-0.5 rounded-[4px] text-[11px] font-medium" :class="isDark ? 'bg-white/10 text-neutral-300' : 'bg-black/5 text-neutral-700'">
                    {{ pick('{count} pax', '{count} orang', { count: s.party_size || 1 }) }}
                  </span>
                  <span v-else class="text-neutral-400 text-[11px]">1</span>
                </td>

                <!-- Auto-Activated Menu Wishlist Column (F&B Campaigns) -->
                <td
                  v-else-if="col.key === 'menu_wishlist'"
                  class="px-3.5 text-[12px] whitespace-nowrap max-w-[240px]"
                  :class="rowPad"
                  :title="formatGuestWishlistSummary(s)"
                >
                  <div v-if="parseGuestWishlist(s).length" class="flex items-center gap-1.5 min-w-0">
                    <span
                      class="inline-flex items-center px-1.5 py-[1px] rounded-[5px] text-[10.5px] font-semibold tabular-nums shrink-0"
                      :class="isDark ? 'bg-[#0D72CB]/20 text-[#76B8F1]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                    >
                      {{ guestWishlistTotalQty(s) }}×
                    </span>
                    <span class="truncate text-[12px]" :class="isDark ? 'text-neutral-200' : 'text-neutral-800'">
                      {{ formatGuestWishlistCompact(s) }}
                    </span>
                  </div>
                  <span v-else class="text-neutral-400 text-[11.5px]">—</span>
                </td>

                <!-- Auto-Activated Booked Arrivals Column (TimeSlotPicker campaigns — exact table typography) -->
                <td
                  v-else-if="col.key === 'booked_arrivals'"
                  class="px-3.5 text-[12px] min-w-[190px] max-w-[270px]"
                  :class="rowPad"
                  :title="formatGuestTimeSlotsExport(s)"
                >
                  <div v-if="visibleTimeSlotGroupsForRow(s).length" class="flex flex-col gap-1.5 min-w-0">
                    <div
                      v-for="grp in visibleTimeSlotGroupsForRow(s).slice(0, 2)"
                      :key="`ts-${s.id}-${grp.dateIso}`"
                      class="flex flex-col gap-1 min-w-0"
                    >
                      <span
                        v-if="dateFilter === 'all'"
                        class="text-[11px] font-medium leading-tight tabular-nums"
                        :class="isDark ? 'text-white/85' : 'text-[#111111]'"
                      >
                        {{ grp.shortDate }}
                      </span>
                      <div class="flex flex-wrap gap-1">
                        <span
                          v-for="sl in grp.slots"
                          :key="sl.optionId"
                          class="inline-flex items-center gap-1 px-1.5 py-[1.5px] rounded-[5px] text-[10.5px] font-normal tabular-nums border"
                          :class="sl.checkedIn
                            ? (isDark ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700')
                            : (isDark ? 'bg-white/[0.06] border-white/10 text-white/80' : 'bg-black/[0.04] border-black/[0.07] text-neutral-700')"
                        >
                          <Check v-if="sl.checkedIn" class="w-2.5 h-2.5 shrink-0" />
                          <span>{{ dateFilter !== 'all' ? sl.label : sl.startStr }}</span>
                        </span>
                      </div>
                    </div>
                    <span
                      v-if="visibleTimeSlotGroupsForRow(s).length > 2"
                      class="text-[10.5px] font-medium"
                      :class="isDark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]'"
                    >
                      +{{ visibleTimeSlotGroupsForRow(s).length - 2 }} {{ pick('more dates', 'hari lagi') }}
                    </span>
                  </div>
                  <span v-else class="text-neutral-400 text-[11.5px]">—</span>
                </td>

                <!-- Auto-Activated Engraving Order Column: Clean 3-Line Stack (Text · Font Selected · Note) -->
                <td
                  v-else-if="col.key === 'engraving_order'"
                  class="px-3.5 text-[12px] min-w-[200px] max-w-[280px]"
                  :class="rowPad"
                  :title="formatGuestEngravingSummary(s)"
                >
                  <div v-if="parseGuestEngraving(s).length" class="flex flex-col gap-2.5 min-w-0">
                    <div
                      v-for="(eItem, ei) in parseGuestEngraving(s)"
                      :key="`eo-${s.id}-${ei}`"
                      class="flex items-start gap-1.5 min-w-0"
                    >
                      <span
                        v-if="parseGuestEngraving(s).length > 1"
                        class="text-[10.5px] font-mono tabular-nums opacity-45 shrink-0 pt-[2px]"
                      >{{ ei + 1 }}.</span>
                      <div class="flex flex-col min-w-0 leading-[1.35]">
                        <!-- Line 1: Engraving Text -->
                        <span class="text-[12.5px] font-medium break-words" :class="isDark ? 'text-white' : 'text-black'">
                          {{ eItem.text }}
                        </span>
                        <!-- Line 2: Selected Font -->
                        <span class="text-[11px] font-normal mt-[1px]" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">
                          {{ eItem.fontName }}
                        </span>
                        <!-- Line 3: Product / Note -->
                        <span
                          v-if="eItem.note"
                          class="text-[11px] mt-[1px] break-words"
                          :class="isDark ? 'text-neutral-400' : 'text-neutral-500'"
                        >
                          {{ eItem.note }}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span v-else class="text-neutral-400 text-[11.5px]">—</span>
                </td>

                <!-- 4. Status (Quiet earth-green/neutral badge, no dropdown arrows on every row) -->
                <td v-else-if="col.key === 'status'" class="px-3.5 whitespace-nowrap" :class="rowPad" @click.stop>
                  <button
                    type="button"
                    @click="openStatusMenu(s.id, $event)"
                    class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border cursor-pointer hover:shadow-2xs transition-shadow"
                    :class="statusBadgeClass(s.status)"
                  >
                    <span class="size-1.5 rounded-full" :class="statusDotClass(s.status)" />
                    {{ localizedStatusLabel(s.status) }}
                  </button>
                </td>

                <!-- 5. Check-In Time (Quiet Earth Green indicator when checked in; text button when not in) -->
                <td v-else-if="col.key === 'checked_in_at'" class="px-3.5 whitespace-nowrap" :class="rowPad" @click.stop>
                  <button
                    type="button"
                    @click="toggleCheckIn(s)"
                    class="inline-flex flex-col items-start text-left px-2 py-0.5 rounded-[6px] cursor-pointer transition-colors"
                    :class="s.checked_in_at
                      ? (isDark ? 'text-moss-300 hover:bg-moss-950/40' : 'text-moss-700 hover:bg-moss-50')
                      : (isDark ? 'text-neutral-400 hover:text-white hover:bg-white/10' : 'text-neutral-400 hover:text-black hover:bg-black/5')"
                    :title="s.checked_in_at
                      ? `${formatDateTime(s.checked_in_at)}${s.checked_in_by ? ` · ${s.checked_in_by}` : ''} — ${pick('Click to undo check-in', 'Klik untuk batalkan check-in')}`
                      : pick('Mark as checked in', 'Tandai sudah check-in')"
                  >
                    <span class="inline-flex items-center gap-1.5 text-[11.5px]">
                      <span
                        v-if="s.checked_in_at"
                        class="size-1.5 rounded-full shrink-0"
                        :class="isGuestInside(s) ? 'bg-moss-600' : 'bg-neutral-400'"
                      />
                      <span class="tabular-nums font-mono">{{ s.checked_in_at ? formatTime(s.checked_in_at) : pick('Check in', 'Check-in') }}</span>
                    </span>
                    <span
                      v-if="!compact && s.checked_in_at"
                      class="text-[10px] leading-tight pl-3 truncate max-w-[140px]"
                      :class="isDark ? 'text-white/40' : 'text-neutral-400'"
                    >
                      {{ formatShortDate(s.checked_in_at) }}<template v-if="s.checked_in_by"> · {{ s.checked_in_by }}</template>
                    </span>
                  </button>
                </td>

                <!-- 6. Check-Out Time (Interactive 1-click check-out when inside, timestamp + stay duration when out) -->
                <td v-else-if="col.key === 'checked_out_at'" class="px-3.5 whitespace-nowrap text-[11.5px]" :class="rowPad" @click.stop>
                  <button
                    v-if="isGuestCheckedOut(s)"
                    type="button"
                    @click="toggleCheckOut(s)"
                    class="inline-flex flex-col items-start text-left px-2 py-0.5 rounded-[6px] cursor-pointer transition-colors"
                    :class="isDark ? 'text-neutral-300 hover:bg-white/10' : 'text-neutral-700 hover:bg-black/5'"
                    :title="`${formatDateTime(s.checked_out_at)} — ${pick('Click to undo check-out', 'Klik untuk batalkan check-out')}`"
                  >
                    <span class="inline-flex items-center gap-1.5 text-[11.5px]">
                      <span class="size-1.5 rounded-full shrink-0 bg-neutral-400" />
                      <span class="font-mono tabular-nums">{{ formatTime(s.checked_out_at) }}</span>
                    </span>
                    <span
                      v-if="!compact"
                      class="text-[10px] leading-tight pl-3"
                      :class="isDark ? 'text-white/40' : 'text-neutral-400'"
                    >
                      {{ formatShortDate(s.checked_out_at) }}<template v-if="formatStayDuration(s.checked_in_at, s.checked_out_at)"> · {{ formatStayDuration(s.checked_in_at, s.checked_out_at) }}</template>
                    </span>
                  </button>
                  <div v-else-if="isGuestInside(s)" class="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      @click="isEngravingOrderProject
                        ? (s.queue_status === 'admitted' ? setServiceStage(s, 'engraving') : (s.queue_status === 'engraving' ? markReadyForPickup(s) : toggleCheckOut(s)))
                        : toggleCheckOut(s)"
                      class="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full border cursor-pointer transition-colors"
                      :class="s.queue_status === 'ready_pickup'
                        ? (isDark ? 'text-[#93C5FD] bg-[#0D72CB]/20 border-[#0D72CB]/45 hover:bg-[#0D72CB]/30' : 'text-[#0D72CB] bg-[#0D72CB]/10 border-[#0D72CB]/30 hover:bg-[#0D72CB]/20')
                        : (s.queue_status === 'engraving'
                          ? (isDark ? 'text-amber-300 bg-amber-500/20 border-amber-500/40 hover:bg-amber-500/30' : 'text-amber-700 bg-amber-50 border-amber-300 hover:bg-amber-100')
                          : (isDark
                            ? 'text-moss-300 bg-moss-500/15 border-moss-500/30 hover:bg-moss-500/25'
                            : 'text-moss-700 bg-moss-50 border-moss-200 hover:bg-moss-100'))"
                      :title="s.queue_status === 'ready_pickup'
                        ? pick('Pickup QR active — click to complete pickup', 'QR siap ambil aktif — klik untuk selesaikan')
                        : (s.queue_status === 'engraving'
                          ? pick('Now engraving — click to mark Ready for Pickup', 'Sedang diukir — klik untuk tandai Siap Diambil')
                          : (isEngravingOrderProject
                            ? pick('In engraving queue — click to start engraving', 'Dalam antrean ukir — klik untuk mulai ukir')
                            : pick('Currently inside — click to record check-out time', 'Sedang di dalam — klik untuk catat waktu check-out')))"
                    >
                      <span
                        class="size-1 rounded-full"
                        :class="s.queue_status === 'ready_pickup' ? 'bg-[#0D72CB]' : (s.queue_status === 'engraving' ? 'bg-amber-500' : 'bg-moss-600')"
                      />
                      {{
                        s.queue_status === 'ready_pickup'
                          ? pick('Pickup Ready', 'Siap Ambil')
                          : (s.queue_status === 'engraving'
                            ? pick('Now Engraving', 'Sedang Ukir')
                            : (isEngravingOrderProject ? pick('Engrave', 'Mulai Ukir') : pick('Inside', 'Di dalam')))
                      }}
                    </button>
                    <button
                      v-if="isEngravingOrderProject && s.queue_status !== 'ready_pickup'"
                      type="button"
                      @click="markReadyForPickup(s)"
                      class="inline-flex items-center text-[10.5px] font-medium px-2 py-0.5 rounded-full border cursor-pointer transition-colors"
                      :class="isDark ? 'border-[#0D72CB]/40 text-[#93C5FD] hover:bg-[#0D72CB]/20' : 'border-[#0D72CB]/30 text-[#0D72CB] hover:bg-[#0D72CB]/10'"
                      :title="pick('Mark Ready for Pickup & notify guest', 'Tandai Siap Diambil & kirim notifikasi')"
                    >
                      {{ pick('Ready', 'Siap') }}
                    </button>
                    <button
                      v-else-if="isEngravingOrderProject"
                      type="button"
                      @click="toggleCheckOut(s)"
                      class="inline-flex items-center text-[10.5px] font-medium px-2 py-0.5 rounded-full border cursor-pointer transition-colors"
                      :class="isDark ? 'border-white/15 text-white/75 hover:bg-white/10' : 'border-black/10 text-[#111111]/75 hover:bg-black/5'"
                      :title="pick('Complete pickup & end queue', 'Selesaikan pengambilan & akhiri antrean')"
                    >
                      {{ pick('Pick Up', 'Ambil') }}
                    </button>
                  </div>
                  <span v-else class="text-neutral-400 px-2">—</span>
                </td>

                <td v-else-if="col.key === 'created_at'" class="px-3.5 text-[11.5px] text-neutral-400 whitespace-nowrap tabular-nums" :class="rowPad">{{ formatDateTime(s.created_at) }}</td>

                <!-- Dynamic Form Schema & Archived Custom Columns -->
                <td
                  v-else
                  class="px-3.5 text-[12px] whitespace-nowrap max-w-[230px]"
                  :class="[rowPad, isDark ? 'text-neutral-300' : 'text-neutral-700']"
                  :title="formatColumnCellText(s, col)"
                >
                  <!-- 1. File / Image Upload Cells -->
                  <template v-if="getColDocuments(s, col).length">
                    <div class="flex items-center gap-1.5" @click.stop>
                      <button
                        type="button"
                        @click="openDocPreview(getColDocuments(s, col), 0, `${guestName(s)} — ${col.label}`)"
                        class="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-[6px] border text-[11px] font-medium cursor-pointer transition-colors max-w-[175px]"
                        :class="isDark ? 'border-white/15 bg-white/10 hover:bg-white/20 text-white' : 'border-black/[0.12] bg-neutral-100 hover:bg-black hover:text-white text-black'"
                      >
                        <img
                          v-if="isImageDocument(getColDocuments(s, col)[0])"
                          :src="getColDocuments(s, col)[0].url"
                          alt=""
                          class="size-4 rounded-[3px] object-cover shrink-0 bg-neutral-200"
                        />
                        <FileText v-else class="w-3.5 h-3.5 shrink-0 opacity-75" />
                        <span class="truncate">{{ getColDocuments(s, col)[0].name }}</span>
                      </button>
                      <span
                        v-if="getColDocuments(s, col).length > 1"
                        class="text-[10px] font-mono px-1.5 py-0.5 rounded-[4px]"
                        :class="isDark ? 'bg-white/10 text-neutral-300' : 'bg-black/5 text-neutral-600'"
                      >
                        +{{ getColDocuments(s, col).length - 1 }}
                      </span>
                    </div>
                  </template>

                  <!-- 2. Choice / Select Option Pills -->
                  <template v-else-if="(col.kind === 'choice' || col.kind === 'select') && getColChoiceChips(s, col).length">
                    <div class="flex items-center gap-1 overflow-hidden">
                      <span
                        v-for="chip in getColChoiceChips(s, col).slice(0, 2)"
                        :key="chip"
                        class="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-normal border truncate max-w-[155px]"
                        :class="isDark ? 'border-white/15 bg-white/[0.07] text-neutral-200' : 'border-black/10 bg-neutral-100 text-neutral-800'"
                      >
                        {{ chip }}
                      </span>
                      <span
                        v-if="getColChoiceChips(s, col).length > 2"
                        class="text-[10px] font-mono text-neutral-400 shrink-0"
                      >
                        +{{ getColChoiceChips(s, col).length - 2 }}
                      </span>
                    </div>
                  </template>

                  <!-- 3. Phone / Email / URL smart links -->
                  <template v-else-if="col.kind === 'phone' && formatColumnCellText(s, col)">
                    <a
                      :href="whatsappLink(formatColumnCellText(s, col))"
                      target="_blank"
                      rel="noopener"
                      @click.stop
                      class="font-mono hover:underline underline-offset-2"
                    >
                      {{ formatColumnCellText(s, col) }}
                    </a>
                  </template>
                  <template v-else-if="col.kind === 'email' && formatColumnCellText(s, col)">
                    <a
                      :href="`mailto:${formatColumnCellText(s, col)}`"
                      @click.stop
                      class="hover:underline underline-offset-2 truncate block"
                    >
                      {{ formatColumnCellText(s, col) }}
                    </a>
                  </template>
                  <template v-else-if="/^https?:\/\//i.test(formatColumnCellText(s, col))">
                    <a
                      :href="formatColumnCellText(s, col)"
                      target="_blank"
                      rel="noopener noreferrer"
                      @click.stop
                      class="inline-flex items-center gap-1 hover:underline underline-offset-2 truncate max-w-[200px]"
                    >
                      <span class="truncate">{{ formatColumnCellText(s, col) }}</span>
                      <ExternalLink class="w-3 h-3 shrink-0 opacity-60" />
                    </a>
                  </template>

                  <!-- 4. Standard text / date -->
                  <span v-else-if="formatColumnCellText(s, col)" class="block truncate">{{ formatColumnCellText(s, col) }}</span>
                  <span v-else class="text-neutral-400">—</span>
                </td>
              </template>
            </tr>
          </tbody>
        </table>

        <!-- Load more -->
        <div v-if="sortedRows.length > renderLimit" class="flex justify-center py-4 border-t" :class="isDark ? 'border-white/10' : 'border-[#efefef]'">
          <button type="button" @click="renderLimit += 150" class="px-4 py-1.5 rounded-[8px] border text-[12px] font-medium transition-colors cursor-pointer" :class="isDark ? 'border-white/15 text-white hover:bg-white hover:text-black' : 'border-black/15 text-black hover:bg-black hover:text-white'">
            {{ pick('Show {count} more', 'Tampilkan {count} lagi', { count: Math.min(150, sortedRows.length - renderLimit) }) }}
          </button>
        </div>

        <!-- Actionable Studio 2.0 Empty State -->
        <div v-if="!sortedRows.length" class="flex flex-col items-center justify-center py-16 px-6 text-center select-none">
          <div
            class="size-12 rounded-[14px] border-[0.5px] flex items-center justify-center mb-3.5"
            :class="isDark ? 'bg-white/[0.05] border-white/[0.10] text-white/55' : 'bg-[#F5F5F7] border-black/[0.07] text-neutral-500'"
          >
            <Users class="w-5 h-5 stroke-[1.6]" />
          </div>
          <h3 class="font-medium text-[15px] mb-1" :class="isDark ? 'text-white' : 'text-[#111111]'">
            {{ rows.length ? pick('No matching guests', 'Tamu tidak ditemukan') : pick('No guests yet', 'Belum ada tamu') }}
          </h3>
          <p class="text-[12.5px] max-w-[380px] leading-[1.5]" :class="isDark ? 'text-white/50' : 'text-neutral-500'">
            {{
              rows.length
                ? pick('Try a different search or clear your active filters.', 'Coba kata kunci lain atau reset filter yang aktif.')
                : (formToggleColumns.length
                    ? pick(
                        '{count} form {unit} from your form design {verb} ready for incoming guests.',
                        '{count} kolom dari desain formulir sudah siap menerima data tamu.',
                        {
                          count: formToggleColumns.length,
                          unit: formToggleColumns.length === 1 ? 'field' : 'fields',
                          verb: formToggleColumns.length === 1 ? 'is' : 'are'
                        }
                      )
                    : pick(
                        'Guests will show up here as soon as someone registers on your published page.',
                        'Daftar tamu akan langsung muncul di sini begitu ada yang mendaftar di halaman acaramu.'
                      ))
            }}
          </p>
          <div class="mt-4 flex items-center gap-2">
            <button
              v-if="rows.length && hasActiveFilters"
              type="button"
              @click="clearFilters"
              class="h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer transition-all apple-press"
              :class="isDark ? 'bg-white text-[#111111] hover:bg-white/90' : 'bg-[#111111] text-white hover:bg-black/85'"
            >
              {{ pick('Reset Filters', 'Reset Filter') }}
            </button>
            <button
              v-else-if="pageId && !readOnly"
              type="button"
              @click="openAddGuestModal"
              class="editor-glass-btn h-[36px] px-5 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press"
              :class="isDark ? 'is-dark' : ''"
            >
              <UserPlus class="w-3.5 h-3.5 text-[#0D72CB]" />
              <span>{{ pick('Add First Guest', 'Tambah Tamu Pertama') }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Subtle Ledger Footer Meta Bar -->
      <div
        v-if="rows.length > 0"
        class="px-4 py-2.5 border-t-[0.5px] flex items-center justify-between text-[11px] select-none"
        :class="isDark ? 'border-white/[0.07] text-white/45 bg-white/[0.015]' : 'border-black/[0.06] text-neutral-500 bg-[#FAFAFB]'"
      >
        <span class="tabular-nums">
          <template v-if="isId">
            Menampilkan <strong class="font-medium" :class="isDark ? 'text-white/85' : 'text-[#111111]'">{{ sortedRows.length }}</strong> dari {{ rows.length }} tamu
            <template v-if="formToggleColumns.length"> · {{ formToggleColumns.length }} kolom formulir tersinkron</template>
          </template>
          <template v-else>
            Showing <strong class="font-medium" :class="isDark ? 'text-white/85' : 'text-[#111111]'">{{ sortedRows.length }}</strong> of {{ rows.length }} {{ rows.length === 1 ? 'guest' : 'guests' }}
            <template v-if="formToggleColumns.length"> · {{ formToggleColumns.length }} form {{ formToggleColumns.length === 1 ? 'field' : 'fields' }} synced</template>
          </template>
        </span>
        <span class="hidden sm:inline">{{ pick('Click any guest to view pass & check-in', 'Klik nama tamu untuk lihat tiket & check-in') }}</span>
      </div>
      </template>
    </div>

    <!-- Floating inline status menu -->
    <Teleport to="body">
      <Transition name="hub-pop">
        <div
          v-if="statusMenu"
          ref="statusMenuRef"
          class="editor-glass-popover fixed z-[80] w-[190px] rounded-[16px] p-1.5 font-sans font-normal tracking-normal"
          :class="isDark ? 'is-dark' : ''"
          :style="{ top: `${statusMenu.y}px`, left: `${statusMenu.x}px` }"
        >
          <button
            v-for="o in localizedStatusOptions"
            :key="o.value"
            type="button"
            @click="applyStatus([statusMenu.id], o.value)"
            class="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[7px] cursor-pointer text-[12px] text-left transition-colors"
            :class="isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-black/5 text-black'"
          >
            <span class="size-2 rounded-full border" :class="o.value === 'winner' ? 'bg-black border-black' : [statusDotClass(o.value), 'border-transparent']" />
            <span class="flex-1">{{ o.label }}</span>
            <Check v-if="statusMenuRowStatus === o.value" class="w-3.5 h-3.5" />
          </button>
        </div>
      </Transition>
    </Teleport>

    <!-- Ticket email progress -->
    <Teleport to="body">
      <div v-if="ticketSender.progress.value" class="fixed top-[16px] inset-x-0 z-[80] flex justify-center pointer-events-none px-4 font-sans font-light tracking-normal">
        <div class="pointer-events-auto flex flex-col gap-1.5 px-4 py-3 rounded-[14px] bg-[#0c0d0e]/[0.92] backdrop-blur-2xl border border-white/10 text-white shadow-[0_24px_60px_rgba(0,0,0,0.35)] w-full max-w-[420px]">
          <div class="flex items-center justify-between gap-3">
            <span class="text-[12px] font-medium tabular-nums">
              {{ ticketSender.progress.value.finished ? pick('Passes sent', 'Pengiriman tiket selesai') : pick('Sending passes', 'Mengirim tiket') }} · {{ ticketSender.progress.value.done }} / {{ ticketSender.progress.value.total }}
            </span>
            <button v-if="!ticketSender.progress.value.finished" type="button" @click="ticketSender.cancel()" class="px-2.5 h-[26px] rounded-[8px] text-[11.5px] hover:bg-white/10 cursor-pointer">{{ pick('Stop', 'Hentikan') }}</button>
            <button v-else type="button" @click="ticketSender.dismiss()" class="px-2.5 h-[26px] rounded-[8px] text-[11.5px] hover:bg-white/10 cursor-pointer">{{ pick('Close', 'Tutup') }}</button>
          </div>
          <div class="h-1 rounded-full bg-white/15 overflow-hidden">
            <div class="h-full bg-white transition-all" :style="{ width: `${ticketSender.progress.value.total ? (ticketSender.progress.value.done / ticketSender.progress.value.total) * 100 : 0}%` }" />
          </div>
          <p class="text-[11px] text-white/70 tabular-nums">
            {{ pick('{sent} sent · {skipped} skipped · {failed} failed', '{sent} terkirim · {skipped} dilewati · {failed} gagal', {
              sent: ticketSender.progress.value.sent,
              skipped: ticketSender.progress.value.skipped,
              failed: ticketSender.progress.value.failed
            }) }}
            <span v-if="ticketSender.progress.value.current"> · {{ ticketSender.progress.value.current }}</span>
          </p>
          <p v-if="!ticketSender.progress.value.finished" class="text-[11px] text-white/60">{{ pick('Keep this tab open until it finishes.', 'Biarkan tab ini tetap terbuka sampai selesai.') }}</p>
          <p v-if="ticketSender.progress.value.stopReason" class="text-[11px] text-bronze-300">{{ ticketSender.progress.value.stopReason }}</p>
        </div>
      </div>
    </Teleport>

    <!-- Floating bulk action bar (editor-style dark glass) -->
    <Teleport to="body">
      <Transition name="hub-bar">
        <div v-if="selected.size" class="fixed bottom-[24px] inset-x-0 z-[70] flex justify-center pointer-events-none px-3 sm:px-4 font-sans font-light tracking-normal">
          <div class="pointer-events-auto flex items-center gap-1 pl-3.5 sm:pl-4 pr-1.5 py-1.5 rounded-[14px] bg-[#0c0d0e]/[0.94] backdrop-blur-2xl border border-white/10 text-white shadow-[0_24px_60px_rgba(0,0,0,0.4)] max-w-[calc(100vw-24px)] sm:max-w-[calc(100vw-32px)] overflow-x-auto no-scrollbar scroll-smooth">
            <span class="text-[12px] font-medium whitespace-nowrap tabular-nums pr-1.5 sm:pr-2 shrink-0">{{ selected.size }} <span class="hidden xs:inline">{{ pick('selected', 'dipilih') }}</span></span>
            <div class="w-px h-5 bg-white/15 mx-0.5 sm:mx-1 shrink-0" />
            <button
              v-for="o in localizedStatusOptions"
              :key="o.value"
              type="button"
              @click="applyStatus([...selected], o.value)"
              class="px-2 sm:px-2.5 h-[30px] rounded-[8px] text-[11px] sm:text-[11.5px] hover:bg-white/10 cursor-pointer whitespace-nowrap transition-colors shrink-0 font-light"
            >
              {{ o.label }}
            </button>
            <div class="w-px h-5 bg-white/15 mx-0.5 sm:mx-1 shrink-0" />
            <button type="button" @click="sendTickets(selectedRows)" :disabled="!!ticketSender.progress.value && !ticketSender.progress.value.finished" class="px-2 sm:px-2.5 h-[30px] rounded-[8px] text-[11px] sm:text-[11.5px] hover:bg-white/10 cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed font-light" :title="pick('Email each selected guest their QR pass PDF', 'Kirim tiket PDF ke email setiap tamu terpilih')">
              <Mail class="w-3.5 h-3.5" /> <span class="hidden sm:inline">{{ pick('Send pass', 'Kirim tiket') }}</span><span class="sm:hidden">{{ pick('Send', 'Kirim') }}</span>
            </button>
            <button type="button" @click="sendTickets(selectedRows, true)" :disabled="!!ticketSender.progress.value && !ticketSender.progress.value.finished" class="px-2 sm:px-2.5 h-[30px] rounded-[8px] text-[11px] sm:text-[11.5px] hover:bg-white/10 cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed font-light" :title="pick('Send the pass again, including guests who already received it', 'Kirim ulang tiket, termasuk ke tamu yang sudah menerimanya')">
              <RotateCw class="w-3.5 h-3.5" /> <span class="hidden sm:inline">{{ pick('Resend pass', 'Kirim ulang') }}</span><span class="sm:hidden">{{ pick('Resend', 'Ulang') }}</span>
            </button>
            <button
              v-if="isEngravingOrderProject"
              type="button"
              @click="printEngravingOrders(selectedRows)"
              class="px-2 sm:px-2.5 h-[30px] rounded-[8px] text-[11px] sm:text-[11.5px] hover:bg-white/10 cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 font-light"
              :title="pick('Print engraving orders for selected guests', 'Cetak pesanan ukir tamu terpilih')"
            >
              <Printer class="w-3.5 h-3.5" /> <span class="hidden xs:inline">{{ pick('Print Order', 'Cetak Ukir') }}</span>
            </button>
            <button type="button" @click="exportCsv(selectedRows)" class="px-2 sm:px-2.5 h-[30px] rounded-[8px] text-[11px] sm:text-[11.5px] hover:bg-white/10 cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 font-light">
              <Download class="w-3.5 h-3.5" /> <span class="hidden xs:inline">{{ pick('Export CSV', 'Unduh CSV') }}</span>
            </button>
            <button type="button" @click="deleteRows([...selected])" class="px-2 sm:px-2.5 h-[30px] rounded-[8px] text-[11px] sm:text-[11.5px] text-oxblood-200 hover:bg-oxblood-600/20 hover:text-oxblood-200 cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 font-light">
              <Trash2 class="w-3.5 h-3.5" /> <span>{{ pick('Delete', 'Hapus') }}</span>
            </button>
            <button type="button" @click="selected = new Set()" class="size-[30px] rounded-[8px] hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0 ml-1" :title="pick('Clear selection (Esc)', 'Batalkan pilihan (Esc)')">
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Guest detail drawer -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div v-if="drawerRow" class="fixed inset-0 z-[75] studio-glass-scrim" @click="drawerId = null" />
      </Transition>
      <Transition name="hub-drawer">
        <aside
          v-if="drawerRow"
          class="editor-glass-popover fixed top-0 sm:top-[12px] right-0 sm:right-[12px] bottom-0 sm:bottom-[12px] z-[76] w-full sm:w-[430px] sm:rounded-[24px] flex flex-col font-sans font-normal tracking-normal overflow-hidden"
          :class="isDark ? 'is-dark' : ''"
          role="dialog"
          :aria-label="pick('Guest details', 'Detail tamu')"
        >
          <div class="flex items-center justify-between px-5 h-[54px] border-b-[0.5px] shrink-0" :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.07]'">
            <div class="flex items-center gap-1">
              <button type="button" @click="stepDrawer(-1)" class="size-7 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-30 transition-colors" :class="isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-black/5 text-black'" :disabled="drawerIndex <= 0" :title="pick('Previous guest', 'Tamu sebelumnya')">
                <ChevronUp class="w-4 h-4" />
              </button>
              <button type="button" @click="stepDrawer(1)" class="size-7 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-30 transition-colors" :class="isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-black/5 text-black'" :disabled="drawerIndex >= sortedRows.length - 1" :title="pick('Next guest', 'Tamu berikutnya')">
                <ChevronDown class="w-4 h-4" />
              </button>
              <span class="text-[11px] text-neutral-400 ml-1 tabular-nums">{{ drawerIndex + 1 }} / {{ sortedRows.length }}</span>
            </div>
            <button type="button" @click="drawerId = null" class="editor-drawer-close apple-press" :class="isDark ? 'is-dark' : ''" :title="pick('Close', 'Tutup')">
              <X class="w-3.5 h-3.5 stroke-[2]" />
            </button>
          </div>

          <div class="flex-1 min-h-0 overflow-y-auto px-5 py-5 flex flex-col gap-5">
            <!-- Identity & Direct Contact -->
            <div class="flex items-start gap-3.5">
              <div class="size-12 rounded-full flex items-center justify-center text-[15px] font-medium shrink-0 mt-0.5" :class="normalizeStatus(drawerRow.status) === 'winner' ? (isDark ? 'bg-white text-black' : 'bg-black text-white') : (isDark ? 'bg-white/10 text-white border border-white/10' : 'bg-neutral-100 text-neutral-700 border border-black/5')">
                {{ initials(guestName(drawerRow)) }}
              </div>
              <div class="min-w-0 flex-1 flex flex-col gap-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <h3 class="text-[18px] leading-[22px] font-medium truncate" :class="isDark ? 'text-white' : 'text-black'">{{ guestName(drawerRow) }}</h3>
                  <span
                    v-if="isVipGuest(drawerRow)"
                    class="inline-flex items-center px-1.5 py-[1px] rounded-[5px] text-[10px] font-semibold tracking-wide"
                    :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                  >{{ guestLineLabel(drawerRow, customVipLabel) }}</span>
                  <span
                    v-if="drawerRow.queue_number"
                    class="inline-flex items-center px-1.5 py-[1px] rounded-[5px] text-[10px] font-mono font-semibold tabular-nums border"
                    :class="isDark ? 'border-white/15 bg-white/10 text-white' : 'border-black/10 bg-black/[0.04] text-black'"
                  >#{{ String(drawerRow.queue_number).padStart(3, '0') }}</span>
                </div>
                <div class="flex flex-col gap-0.5 text-[12px]" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                  <a v-if="guestEmail(drawerRow)" :href="`mailto:${guestEmail(drawerRow)}`" class="truncate hover:underline underline-offset-2 w-fit" :class="isDark ? 'text-neutral-300' : 'text-neutral-700'">{{ guestEmail(drawerRow) }}</a>
                  <span v-else>{{ pick('No email provided', 'Email tidak diisi') }}</span>
                  <a v-if="guestPhone(drawerRow)" :href="whatsappLink(guestPhone(drawerRow))" target="_blank" rel="noopener" class="font-mono text-[11.5px] hover:underline underline-offset-2 w-fit" :class="isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'">
                    WA {{ guestPhone(drawerRow) }}
                  </a>
                </div>
                <p v-if="drawerRow.duplicate_of" class="text-[11px] text-bronze-800 bg-bronze-50 border border-bronze-200 rounded-[6px] px-2 py-1 mt-1 w-fit">
                  {{ pick('Registered more than once — this is an extra entry, and the pass still works at the door.', 'Tamu ini mendaftar lebih dari sekali — ini pendaftaran tambahan, dan tiketnya tetap bisa dipakai di pintu masuk.') }}
                </p>
              </div>
            </div>

            <!-- Pass & Gate Card -->
            <div class="w-full shrink-0 rounded-[14px] bg-[#0c0d0e] text-white p-4 relative overflow-hidden flex flex-col justify-between gap-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.12)] border border-white/10">
              <div class="absolute inset-0 opacity-[0.07] hub-grid pointer-events-none" />
              <div class="flex items-center justify-between gap-3 relative z-10">
                <div class="flex flex-col gap-0.5 min-w-0">
                  <p class="text-[10px] uppercase tracking-normal text-white/50 font-medium">{{ pick('Pass ID', 'ID Tiket') }}</p>
                  <span class="font-mono text-[20px] leading-none tracking-normal select-all font-medium">{{ accessId(drawerRow) || '—' }}</span>
                </div>
                <button
                  type="button"
                  @click="copy(accessId(drawerRow))"
                  class="h-[28px] px-2.5 rounded-[7px] bg-white/10 hover:bg-white/20 active:bg-white/25 text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                >
                  <Copy class="w-3.5 h-3.5" /> {{ pick('Copy', 'Salin') }}
                </button>
              </div>
              <div class="relative z-10 border-t border-white/10 pt-3 flex flex-col gap-2">
                <div class="flex items-center gap-2 text-[11px]" :class="drawerRow.checked_in_at ? 'text-moss-300' : 'text-white/55'">
                  <span class="size-1.5 rounded-full shrink-0" :class="drawerRow.checked_in_at ? 'bg-moss-300' : 'bg-white/30'" />
                  <span class="truncate">{{
                    drawerRow.checked_in_at
                      ? (drawerRow.checked_in_by
                          ? pick('Checked in {time} · by {by}', 'Check-in {time} · oleh {by}', { time: formatDateTime(drawerRow.checked_in_at), by: drawerRow.checked_in_by })
                          : pick('Checked in {time}', 'Check-in {time}', { time: formatDateTime(drawerRow.checked_in_at) }))
                      : pick('Not checked in yet', 'Belum check-in')
                  }}</span>
                </div>
                <div v-if="isGuestCheckedOut(drawerRow)" class="flex items-center gap-2 text-[11px] text-white/70">
                  <span class="size-1.5 rounded-full shrink-0 bg-neutral-400" />
                  <span class="truncate">
                    {{ pick('Checked out {time}', 'Check-out {time}', { time: formatDateTime(drawerRow.checked_out_at) }) }}<template v-if="formatStayDuration(drawerRow.checked_in_at, drawerRow.checked_out_at)"> · {{ formatStayDuration(drawerRow.checked_in_at, drawerRow.checked_out_at) }}</template>
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2 text-[11px] text-white/55">
                  <span class="truncate">{{ drawerRow.ticket_emailed_at ? pick('Pass emailed {time}', 'Tiket terkirim {time}', { time: formatDateTime(drawerRow.ticket_emailed_at) }) : pick('Pass not sent yet', 'Tiket belum dikirim') }}</span>
                  <button
                    type="button"
                    @click="sendTickets([drawerRow], true)"
                    :disabled="!!ticketSender.progress.value && !ticketSender.progress.value.finished"
                    class="h-[26px] px-2.5 rounded-[7px] bg-white/10 hover:bg-white/20 active:bg-white/25 text-white text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Mail class="w-3 h-3" /> {{ drawerRow.ticket_emailed_at ? pick('Resend pass', 'Kirim ulang') : pick('Send pass', 'Kirim tiket') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Status -->
            <div class="flex flex-col gap-2">
              <p class="text-[10.5px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Status', 'Status') }}</p>
              <div class="grid grid-cols-3 gap-1 p-1 rounded-[10px] border" :class="isDark ? 'bg-white/5 border-white/10' : 'bg-black/[0.04] border-black/5'">
                <button
                  v-for="o in localizedStatusOptions"
                  :key="o.value"
                  type="button"
                  @click="applyStatus([drawerRow.id], o.value)"
                  class="h-[30px] rounded-[7px] text-[11.5px] cursor-pointer transition-all"
                  :class="normalizeStatus(drawerRow.status) === o.value ? (o.value === 'winner' ? (isDark ? 'bg-white text-black font-medium' : 'bg-black text-white font-medium') : (isDark ? 'bg-white/20 text-white font-medium' : 'bg-white text-black font-medium shadow-[0_1px_2px_rgba(0,0,0,0.08)]')) : (isDark ? 'text-neutral-400 hover:text-white font-light' : 'text-neutral-500 hover:text-black font-light')"
                >
                  {{ o.label }}
                </button>
              </div>
            </div>

            <!-- Booked Arrivals Breakdown (TimeSlotPicker campaigns — matches existing drawer card design) -->
            <div v-if="drawerBookedArrivals.length" class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2">
                <p class="text-[10.5px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                  {{ pick('Booked Arrivals', 'Jadwal Kunjungan') }}
                </p>
                <span class="text-[11px] font-medium tabular-nums" :class="isDark ? 'text-white' : 'text-black'">
                  {{ drawerBookedArrivalsTotal }} {{ pick(drawerBookedArrivalsTotal === 1 ? 'slot' : 'slots', 'sesi') }}
                </span>
              </div>
              <div class="rounded-[12px] border divide-y" :class="isDark ? 'border-white/10 bg-white/[0.04] divide-white/10 text-white' : 'border-black/[0.08] bg-white divide-black/5 text-black'">
                <div
                  v-for="(grp, gi) in drawerBookedArrivals"
                  :key="`dr-ts-${grp.dateIso}-${gi}`"
                  class="flex flex-col gap-2 px-3.5 py-2.5"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[12px] font-medium tabular-nums" :class="isDark ? 'text-white' : 'text-black'">
                      {{ grp.shortDate }}
                    </span>
                    <span class="text-[10.5px] tabular-nums" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                      {{ grp.slots.length }} {{ pick(grp.slots.length === 1 ? 'slot' : 'slots', 'sesi') }}
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <span
                      v-for="sl in grp.slots"
                      :key="sl.optionId"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px] font-normal tabular-nums border"
                      :class="sl.checkedIn
                        ? (isDark ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-700')
                        : (isDark ? 'bg-white/[0.06] border-white/10 text-neutral-200' : 'bg-black/[0.03] border-black/[0.08] text-neutral-800')"
                    >
                      <Check v-if="sl.checkedIn" class="w-3 h-3 shrink-0" />
                      <span>{{ sl.label }} WIB</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Engraving Order Breakdown (Prioritized when present — with Print + 1-click copy) -->
            <div v-if="drawerEngravingItems.length" class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2">
                <p class="text-[10.5px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                  {{ pick('Engraving Order', 'Pesanan Ukir') }}
                </p>
                <div class="flex items-center gap-2.5">
                  <span class="text-[11px] font-medium tabular-nums" :class="isDark ? 'text-white' : 'text-black'">
                    {{ drawerEngravingItems.length }} {{ drawerEngravingItems.length === 1 ? 'item' : 'items' }}
                  </span>
                  <button
                    type="button"
                    @click.stop="drawerRow && printEngravingOrders([drawerRow])"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px] font-medium border cursor-pointer transition-colors"
                    :class="isDark ? 'border-white/15 text-neutral-200 hover:bg-white/10' : 'border-black/15 text-neutral-800 hover:bg-black/5'"
                    :title="pick('Print engraving order slip', 'Cetak slip pesanan ukir')"
                  >
                    <Printer class="w-3 h-3" />
                    <span>{{ pick('Print', 'Cetak') }}</span>
                  </button>
                </div>
              </div>
              <div class="rounded-[12px] border divide-y" :class="isDark ? 'border-white/10 bg-white/[0.04] divide-white/10 text-white' : 'border-black/[0.08] bg-white divide-black/5 text-black'">
                <div
                  v-for="(eItem, ei) in drawerEngravingItems"
                  :key="`${eItem.id}-${ei}`"
                  class="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div class="flex items-baseline gap-2.5 min-w-0">
                    <span class="text-[11px] font-mono tabular-nums opacity-45 shrink-0">{{ ei + 1 }}.</span>
                    <div class="min-w-0 overflow-visible">
                      <p
                        class="leading-[1.45] py-[3px] px-[8px] -mx-[8px] -my-[3px] inline-block break-words max-w-full"
                        :class="isDark ? 'text-white' : 'text-black'"
                        :style="drawerEngravingTextStyle(eItem)"
                      >
                        {{ eItem.text }}
                      </p>
                      <p class="text-[11px] font-medium mt-1" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">
                        {{ eItem.fontName }}
                      </p>
                      <p v-if="eItem.note" class="text-[11px] mt-0.5 break-words" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                        {{ eItem.note }}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    @click.stop="copyEngravingText(eItem.text)"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] text-[11px] font-medium border cursor-pointer shrink-0 transition-colors"
                    :class="isDark ? 'border-white/15 text-neutral-200 hover:bg-white/10' : 'border-black/15 text-neutral-700 hover:bg-black/5'"
                    :title="pick('Copy exact text for engraver', 'Salin teks untuk mesin ukir')"
                  >
                    <Copy class="w-3 h-3" />
                    <span>{{ pick('Copy', 'Salin') }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Menu Wishlist Breakdown (Auto-shown when guest has F&B wishlist items) -->
            <div v-if="drawerWishlistItems.length" class="flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <p class="text-[10.5px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">
                  {{ pick('Menu Wishlist', 'Wishlist Menu') }}
                </p>
                <span class="text-[11px] font-medium tabular-nums text-[#0D72CB]">
                  {{ guestWishlistTotalQty(drawerRow) }} {{ guestWishlistTotalQty(drawerRow) === 1 ? pick('item', 'item') : pick('items', 'item') }}
                </span>
              </div>
              <div class="rounded-[12px] border divide-y text-[12px]" :class="isDark ? 'border-white/10 bg-white/[0.04] divide-white/10 text-neutral-300' : 'border-black/[0.08] bg-white divide-black/5 text-black'">
                <div
                  v-for="(wItem, wi) in drawerWishlistItems"
                  :key="`${wItem.name}-${wItem.variant || ''}-${wi}`"
                  class="flex items-baseline justify-between gap-3 px-3.5 py-2.5"
                >
                  <div class="flex items-baseline gap-2 min-w-0">
                    <span class="font-semibold tabular-nums text-[#0D72CB] shrink-0">{{ wItem.qty }}×</span>
                    <div class="min-w-0">
                      <p class="font-medium truncate" :class="isDark ? 'text-white' : 'text-black'">{{ wItem.name }}</p>
                      <p v-if="wItem.variant" class="text-[11px] truncate" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ wItem.variant }}</p>
                    </div>
                  </div>
                  <span v-if="wItem.price" class="font-mono text-[11.5px] shrink-0 tabular-nums" :class="isDark ? 'text-neutral-300' : 'text-neutral-600'">
                    {{ wItem.price }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Custom Form Answers (Deduplicated & auto-filtered to answered branch items only) -->
            <div v-if="drawerFieldItems.length" class="flex flex-col gap-2">
              <p class="text-[10.5px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Additional details', 'Detail tambahan') }}</p>
              <div class="rounded-[12px] border divide-y" :class="isDark ? 'border-white/10 bg-white/[0.04] divide-white/10 text-neutral-300' : 'border-black/[0.08] bg-white divide-black/5 text-black'">
                <div v-for="item in drawerFieldItems" :key="item.key" class="flex items-start justify-between gap-4 px-3.5 py-2.5">
                  <span class="text-[12px] font-light shrink-0 max-w-[45%]" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ item.label }}</span>
                  <div v-if="item.docs.length" class="flex flex-col items-end gap-1.5">
                    <div v-for="(doc, dIdx) in item.docs" :key="doc.url || dIdx" class="flex items-center gap-1.5">
                      <button
                        type="button"
                        @click="openDocPreview(item.docs, dIdx, `${guestName(drawerRow)} — ${item.label}`)"
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[11.5px] font-707 font-medium cursor-pointer transition-all"
                        :class="isDark ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-black text-white hover:bg-neutral-800 shadow-xs'"
                      >
                        <img v-if="isImageDocument(doc)" :src="doc.url" alt="" class="size-4 rounded-[3px] object-cover bg-white/20" />
                        <FileText v-else class="size-3.5" />
                        <span class="truncate max-w-[150px]">{{ doc.name || pick('Preview File', 'Lihat File') }}</span>
                      </button>
                      <a
                        :href="doc.url"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="size-7 rounded-[6px] border flex items-center justify-center transition-colors"
                        :class="isDark ? 'border-white/15 text-neutral-300 hover:bg-white/10' : 'border-black/15 text-neutral-700 hover:bg-black/5'"
                        :title="pick('Open in new tab', 'Buka di tab baru')"
                      >
                        <ExternalLink class="size-3.5" />
                      </a>
                    </div>
                  </div>
                  <div v-else-if="item.chips.length" class="flex flex-wrap justify-end gap-1 max-w-[55%]">
                    <span
                      v-for="chip in item.chips"
                      :key="chip"
                      class="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-normal border"
                      :class="isDark ? 'border-white/15 bg-white/10 text-white' : 'border-black/10 bg-neutral-100 text-neutral-800'"
                    >
                      {{ chip }}
                    </span>
                  </div>
                  <span v-else class="text-[12px] text-right break-words min-w-0 font-light" :class="item.text ? (isDark ? 'text-white' : 'text-black') : 'text-neutral-400'">{{ item.text || '—' }}</span>
                </div>
              </div>
            </div>

            <!-- Meta -->
            <div class="flex flex-col gap-2">
              <p class="text-[10.5px] uppercase tracking-normal font-medium" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Activity', 'Aktivitas') }}</p>
              <div class="rounded-[12px] border divide-y text-[12px]" :class="isDark ? 'border-white/10 bg-white/[0.04] divide-white/10 text-neutral-300' : 'border-black/[0.08] bg-white divide-black/5 text-black'">
                <div v-if="hasVipLine || isVipGuest(drawerRow)" class="flex justify-between items-center px-3.5 py-2.5">
                  <span class="font-light" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Line / Tier', 'Jalur / Tier') }}</span>
                  <span
                    v-if="isVipGuest(drawerRow)"
                    class="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[10.5px] font-semibold tracking-wide"
                    :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                  >{{ guestLineLabel(drawerRow, customVipLabel) }}</span>
                  <span v-else class="font-medium" :class="isDark ? 'text-neutral-300' : 'text-neutral-700'">{{ pick('Public', 'Reguler') }}</span>
                </div>
                <div v-if="drawerRow.queue_number" class="flex justify-between px-3.5 py-2.5">
                  <span class="font-light" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Queue Number', 'Nomor Antrean') }}</span>
                  <span class="font-mono font-medium" :class="isDark ? 'text-white' : 'text-black'">#{{ drawerRow.queue_number }}</span>
                </div>
                <div v-if="(Number(drawerRow.party_size) || 1) > 1" class="flex justify-between px-3.5 py-2.5">
                  <span class="font-light" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Party Size', 'Jumlah Tamu') }}</span>
                  <span class="font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ pick('{count} pax', '{count} orang', { count: drawerRow.party_size || 1 }) }}</span>
                </div>
                <div class="flex justify-between px-3.5 py-2.5">
                  <span class="font-light" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Check-In', 'Check-In') }}</span>
                  <span class="tabular-nums font-mono font-medium" :class="drawerRow.checked_in_at ? (isDark ? 'text-white' : 'text-black') : 'text-neutral-400'">{{ drawerRow.checked_in_at ? formatDateTime(drawerRow.checked_in_at) : '—' }}</span>
                </div>
                <div v-if="isGuestCheckedOut(drawerRow) || isGuestInside(drawerRow)" class="flex justify-between items-center px-3.5 py-2.5">
                  <span class="font-light" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Check-Out', 'Check-Out') }}</span>
                  <span v-if="isGuestCheckedOut(drawerRow)" class="tabular-nums font-mono font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ formatDateTime(drawerRow.checked_out_at) }}</span>
                  <span
                    v-else-if="isGuestInside(drawerRow)"
                    class="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full border"
                    :class="drawerRow.queue_status === 'ready_pickup'
                      ? (isDark ? 'text-[#93C5FD] bg-[#0D72CB]/20 border-[#0D72CB]/45' : 'text-[#0D72CB] bg-[#0D72CB]/10 border-[#0D72CB]/30')
                      : (drawerRow.queue_status === 'engraving'
                        ? (isDark ? 'text-amber-300 bg-amber-500/20 border-amber-500/40' : 'text-amber-700 bg-amber-50 border-amber-300')
                        : (isDark ? 'text-moss-300 bg-moss-500/15 border-moss-500/30' : 'text-moss-700 bg-moss-50 border-moss-200'))"
                  >
                    <span class="size-1 rounded-full" :class="drawerRow.queue_status === 'ready_pickup' ? 'bg-[#0D72CB]' : (drawerRow.queue_status === 'engraving' ? 'bg-amber-500' : 'bg-moss-600')" />
                    {{
                      drawerRow.queue_status === 'ready_pickup'
                        ? pick('Ready for Pickup', 'Siap Diambil')
                        : (drawerRow.queue_status === 'engraving'
                          ? pick('Now Engraving', 'Sedang Ukir')
                          : (isEngravingOrderProject ? pick('In Engraving Queue', 'Dalam Antrean Ukir') : pick('Inside', 'Di dalam')))
                    }}
                  </span>
                </div>
                <div v-if="formatStayDuration(drawerRow.checked_in_at, drawerRow.checked_out_at)" class="flex justify-between px-3.5 py-2.5">
                  <span class="font-light" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Duration', 'Durasi') }}</span>
                  <span class="tabular-nums font-mono font-medium" :class="isDark ? 'text-white' : 'text-black'">{{ formatStayDuration(drawerRow.checked_in_at, drawerRow.checked_out_at) }}</span>
                </div>
                <div class="flex justify-between px-3.5 py-2.5"><span class="font-light" :class="isDark ? 'text-neutral-400' : 'text-neutral-500'">{{ pick('Registered', 'Terdaftar') }}</span><span class="tabular-nums font-light" :class="isDark ? 'text-white' : 'text-black'">{{ formatDateTime(drawerRow.created_at) }}</span></div>
              </div>
            </div>
          </div>

          <!-- Drawer footer -->
          <div class="flex items-center gap-2 px-5 py-4 border-t-[0.5px] shrink-0" :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.07]'">
            <template v-if="drawerRow.checked_in_at && (!drawerRow.checked_out_at || new Date(drawerRow.checked_out_at) < new Date(drawerRow.checked_in_at))">
              <button
                v-if="isEngravingOrderProject && drawerRow.queue_status === 'admitted'"
                type="button"
                @click="setServiceStage(drawerRow, 'engraving')"
                class="h-[38px] px-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer apple-press shrink-0"
                :title="pick('Start engraving item', 'Mulai proses ukir')"
              >
                {{ pick('Engrave', 'Ukir') }}
              </button>
              <button
                v-if="isEngravingOrderProject && drawerRow.queue_status !== 'ready_pickup'"
                type="button"
                @click="markReadyForPickup(drawerRow)"
                class="h-[38px] px-3.5 rounded-full bg-[#0D72CB] hover:bg-[#0B62B0] text-white text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer apple-press shrink-0"
                :title="pick('Mark item ready & notify customer for pickup', 'Tandai selesai & kirim notif siap diambil')"
              >
                <BellRing class="w-3.5 h-3.5" />
                {{ pick('Ready', 'Siap') }}
              </button>
              <button
                type="button"
                @click="toggleCheckOut(drawerRow)"
                class="editor-primary-btn flex-1 h-[38px] rounded-full text-[12.5px] font-medium flex items-center justify-center gap-2 cursor-pointer apple-press"
                :class="isDark ? 'is-dark' : ''"
                :title="isEngravingOrderProject ? pick('Complete pickup & end queue', 'Selesaikan pengambilan & akhiri antrean') : pick('Mark guest as checked out', 'Tandai tamu sudah check-out')"
              >
                <LogOut class="w-4 h-4 text-moss-400" />
                {{ isEngravingOrderProject ? pick('Complete Pickup', 'Selesaikan Ambil') : pick('Check out guest', 'Check-out tamu') }}
              </button>
              <button
                type="button"
                @click="toggleCheckIn(drawerRow)"
                class="editor-glass-btn h-[38px] px-3.5 rounded-full text-[11.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer apple-press"
                :class="isDark ? 'is-dark' : ''"
                :title="pick('Undo check-in', 'Batalkan check-in')"
              >
                <RotateCw class="w-3.5 h-3.5" />
                {{ pick('Undo check-in', 'Batal masuk') }}
              </button>
            </template>
            <template v-else-if="drawerRow.checked_out_at">
              <button
                type="button"
                @click="toggleCheckOut(drawerRow)"
                class="editor-glass-btn flex-1 h-[38px] rounded-full text-[12.5px] font-medium flex items-center justify-center gap-2 cursor-pointer apple-press"
                :class="isDark ? 'is-dark' : ''"
                :title="pick('Guest returned or check-out was accidental', 'Tamu kembali atau check-out tidak sengaja')"
              >
                <RotateCw class="w-4 h-4" />
                {{ pick('Undo check-out', 'Batalkan check-out') }}
              </button>
            </template>
            <template v-else>
              <button
                type="button"
                @click="toggleCheckIn(drawerRow)"
                class="editor-primary-btn flex-1 h-[38px] rounded-full text-[12.5px] font-medium flex items-center justify-center gap-2 cursor-pointer apple-press"
                :class="isDark ? 'is-dark' : ''"
              >
                <LogIn class="w-4 h-4" />
                {{ pick('Check in guest', 'Check-in tamu') }}
              </button>
            </template>
            <button type="button" @click="deleteRows([drawerRow.id])" class="size-[38px] rounded-full border-[0.5px] border-oxblood-200 text-oxblood-600 hover:bg-oxblood-600 hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0 apple-press" :title="pick('Delete guest', 'Hapus tamu')">
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </aside>
      </Transition>
    </Teleport>

    <!-- Add Walk-In Guest Modal -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div v-if="isAddGuestOpen" class="fixed inset-0 z-[80] studio-glass-scrim flex items-center justify-center p-4 select-none font-sans tracking-normal" @click.self="isAddGuestOpen = false">
          <div class="studio-glass-modal relative w-full max-w-[420px] p-6 flex flex-col gap-4 animate-apple-pop" :class="isDark ? 'is-dark text-white' : 'text-[#111111]'">
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="text-[18px] font-medium tracking-[-0.015em]">{{ pick('Add Guest', 'Tambah Tamu') }}</h3>
                <p class="text-[12px] mt-0.5 font-normal" :class="isDark ? 'text-neutral-400' : 'text-[#6e6e73]'">{{ pick('Add a walk-in guest or VIP right from the desk.', 'Tambahkan tamu walk-in atau VIP langsung dari meja registrasi.') }}</p>
              </div>
              <button type="button" @click="isAddGuestOpen = false" class="editor-drawer-close apple-press" :class="isDark ? 'is-dark' : ''">
                <X class="w-3.5 h-3.5 stroke-[2]" />
              </button>
            </div>

            <form @submit.prevent="handleAddGuestSubmit" class="flex flex-col gap-3.5 mt-1">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-[0.04em] font-medium" :class="isDark ? 'text-neutral-400' : 'text-[#6e6e73]'">{{ pick('Guest Name *', 'Nama Tamu *') }}</label>
                <input
                  v-model="newGuest.name"
                  type="text"
                  required
                  :placeholder="pick('Full name', 'Nama lengkap')"
                  class="h-[38px] px-3.5 rounded-[12px] border-[0.5px] text-[13px] outline-none font-normal transition-all"
                  :class="isDark ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-neutral-500 focus:border-white/55 focus:bg-white/[0.09]' : 'bg-white/90 border-black/[0.12] text-[#111111] placeholder:text-neutral-400 focus:border-black focus:bg-white'"
                />
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-[0.04em] font-medium" :class="isDark ? 'text-neutral-400' : 'text-[#6e6e73]'">Email</label>
                  <input
                    v-model="newGuest.email"
                    type="email"
                    :placeholder="pick('guest@example.com', 'tamu@contoh.com')"
                    class="h-[38px] px-3.5 rounded-[12px] border-[0.5px] text-[13px] outline-none font-normal transition-all"
                    :class="isDark ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-neutral-500 focus:border-white/55 focus:bg-white/[0.09]' : 'bg-white/90 border-black/[0.12] text-[#111111] placeholder:text-neutral-400 focus:border-black focus:bg-white'"
                  />
                </div>
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] uppercase tracking-[0.04em] font-medium" :class="isDark ? 'text-neutral-400' : 'text-[#6e6e73]'">{{ pick('WhatsApp / Phone', 'WhatsApp / No. HP') }}</label>
                  <input
                    v-model="newGuest.phone"
                    type="tel"
                    placeholder="+62 8..."
                    class="h-[38px] px-3.5 rounded-[12px] border-[0.5px] text-[13px] outline-none font-normal transition-all"
                    :class="isDark ? 'bg-white/[0.06] border-white/15 text-white placeholder:text-neutral-500 focus:border-white/55 focus:bg-white/[0.09]' : 'bg-white/90 border-black/[0.12] text-[#111111] placeholder:text-neutral-400 focus:border-black focus:bg-white'"
                  />
                </div>
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[11px] uppercase tracking-[0.04em] font-medium" :class="isDark ? 'text-neutral-400' : 'text-[#6e6e73]'">{{ pick('Guest Line / Tier', 'Jalur Tamu') }}</label>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    @click="newGuest.guestType = 'Public'"
                    class="h-[36px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-medium cursor-pointer transition-all"
                    :class="newGuest.guestType !== customVipLabel
                      ? (isDark ? 'bg-white text-[#111111] border-white' : 'bg-[#111111] text-white border-[#111111]')
                      : (isDark ? 'bg-white/[0.05] text-neutral-300 border-white/15 hover:bg-white/[0.09]' : 'bg-white/90 text-[#111111] border-black/[0.12] hover:bg-black/[0.03]')"
                  >
                    {{ pick('Public', 'Reguler') }}
                  </button>
                  <button
                    type="button"
                    @click="newGuest.guestType = customVipLabel"
                    class="h-[36px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] font-medium cursor-pointer transition-all"
                    :class="newGuest.guestType === customVipLabel
                      ? (isDark ? 'bg-white text-[#111111] border-white' : 'bg-[#111111] text-white border-[#111111]')
                      : (isDark ? 'bg-white/[0.05] text-neutral-300 border-white/15 hover:bg-white/[0.09]' : 'bg-white/90 text-[#111111] border-black/[0.12] hover:bg-black/[0.03]')"
                  >
                    {{ customVipLabel }}
                  </button>
                </div>
              </div>

              <div class="flex items-center justify-between p-3.5 rounded-[14px] border-[0.5px]" :class="isDark ? 'bg-white/[0.04] border-white/10 text-white' : 'bg-black/[0.03] border-black/[0.07] text-[#111111]'">
                <div class="flex flex-col">
                  <span class="text-[12.5px] font-medium">{{ pick('Check in right away', 'Langsung check-in') }}</span>
                  <span class="text-[11px]" :class="isDark ? 'text-neutral-400' : 'text-[#6e6e73]'">{{ pick('Mark this guest as already at the venue', 'Tandai tamu ini sudah hadir di lokasi') }}</span>
                </div>
                <input type="checkbox" v-model="newGuest.checkInNow" class="size-4 accent-[#0D72CB] rounded cursor-pointer" />
              </div>

              <div class="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  @click="isAddGuestOpen = false"
                  class="editor-glass-btn h-[36px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer apple-press"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button
                  type="submit"
                  :disabled="isAddingGuest || !newGuest.name.trim()"
                  class="editor-primary-btn h-[36px] px-5 rounded-full text-[12.5px] font-medium disabled:opacity-40 cursor-pointer apple-press flex items-center gap-1.5"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <span>{{ isAddingGuest ? pick('Adding…', 'Menambahkan…') : pick('Add Guest', 'Tambah Tamu') }}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Document / Image Lightbox Preview Modal -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div
          v-if="docPreview"
          class="fixed inset-0 z-[95] bg-black/75 flex items-center justify-center p-4 font-sans font-light"
          @click.self="docPreview = null"
        >
          <div class="relative w-full max-w-[760px] max-h-[88vh] bg-[#111111] border border-white/15 text-white rounded-[16px] overflow-hidden shadow-2xl flex flex-col animate-apple-pop">
            <div class="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 shrink-0">
              <div class="flex items-center gap-2 min-w-0">
                <FileText class="w-4 h-4 text-neutral-400 shrink-0" />
                <div class="min-w-0">
                  <p class="text-[12.5px] font-medium truncate">{{ docPreview.title }}</p>
                  <p class="text-[11px] text-neutral-400 truncate">
                    {{ docPreview.docs[docPreview.index]?.name || pick('Document', 'Dokumen') }}
                    <span v-if="docPreview.docs.length > 1"> ({{ docPreview.index + 1 }} / {{ docPreview.docs.length }})</span>
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <template v-if="docPreview.docs.length > 1">
                  <button
                    type="button"
                    @click="docPreview.index = (docPreview.index - 1 + docPreview.docs.length) % docPreview.docs.length"
                    class="h-[30px] px-2.5 rounded-[7px] border border-white/15 text-[11.5px] hover:bg-white/10 cursor-pointer"
                  >
                    {{ pick('Prev', 'Sebelumnya') }}
                  </button>
                  <button
                    type="button"
                    @click="docPreview.index = (docPreview.index + 1) % docPreview.docs.length"
                    class="h-[30px] px-2.5 rounded-[7px] border border-white/15 text-[11.5px] hover:bg-white/10 cursor-pointer"
                  >
                    {{ pick('Next', 'Berikutnya') }}
                  </button>
                </template>
                <a
                  v-if="docPreview.docs[docPreview.index]?.url"
                  :href="docPreview.docs[docPreview.index].url"
                  :download="docPreview.docs[docPreview.index].name || true"
                  class="h-[30px] px-3 rounded-[7px] bg-white text-black text-[11.5px] font-medium inline-flex items-center gap-1.5 hover:bg-neutral-200"
                >
                  <Download class="w-3.5 h-3.5" />
                  <span>{{ pick('Download', 'Unduh') }}</span>
                </a>
                <a
                  v-if="docPreview.docs[docPreview.index]?.url"
                  :href="docPreview.docs[docPreview.index].url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="size-[30px] rounded-[7px] border border-white/15 flex items-center justify-center hover:bg-white/10"
                  :title="pick('Open in new tab', 'Buka di tab baru')"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  @click="docPreview = null"
                  class="size-[30px] rounded-[7px] border border-white/15 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                >
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div class="flex-1 min-h-[300px] max-h-[75vh] bg-black/60 flex items-center justify-center p-4 overflow-auto">
              <img
                v-if="docPreview.docs[docPreview.index] && isImageDocument(docPreview.docs[docPreview.index])"
                :src="docPreview.docs[docPreview.index].url"
                :alt="docPreview.docs[docPreview.index].name"
                class="max-w-full max-h-[68vh] object-contain rounded-[6px]"
              />
              <iframe
                v-else-if="docPreview.docs[docPreview.index]?.url"
                :src="docPreview.docs[docPreview.index].url"
                class="w-full h-[68vh] bg-white rounded-[6px] border-0"
                :title="pick('Document preview', 'Pratinjau dokumen')"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Shared Invited Guest Database Import & Smart Update Modal -->
    <AllowlistImportModal
      v-if="pageId"
      :is-open="isImportAllowlistOpen"
      :page-id="pageId"
      :existing-count="allowlistEntries.length"
      :existing-columns="existingAllowlistColumns"
      :dark="isDark"
      @close="isImportAllowlistOpen = false"
      @imported="(res) => { allowlistEntries = res.entries; if (res.revisions) allowlistRevisions = res.revisions; }"
      @toast="(msg) => emit('toast', msg)"
    />

    <!-- Database Version History & 1-Click Rollback Modal -->
    <Teleport to="body">
      <Transition name="hub-fade">
        <div
          v-if="isHistoryOpen"
          class="fixed inset-0 z-[95] studio-glass-scrim flex items-center justify-center p-4 font-sans font-normal tracking-normal"
          @click.self="isHistoryOpen = false"
        >
          <div
            class="studio-glass-modal w-full max-w-[540px] max-h-[82vh] overflow-hidden flex flex-col animate-apple-pop"
            :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
          >
            <div
              class="px-5 py-4 border-b-[0.5px] flex items-center justify-between gap-3 shrink-0"
              :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
            >
              <div>
                <h3 class="text-[15.5px] font-medium tracking-[-0.015em]">
                  {{ pick('Database Version History', 'Riwayat Versi Database') }}
                </h3>
                <p class="text-[11.5px] mt-0.5" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                  {{ pick('Roll back to any previous upload safely. Active QR passes stay preserved.', 'Kembalikan ke unggahan sebelumnya dengan aman. Tiket QR aktif tetap terlindungi.') }}
                </p>
              </div>
              <button
                type="button"
                @click="isHistoryOpen = false"
                class="size-7 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/[0.06] text-[#525252]'"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <div class="p-4 flex-1 min-h-0 overflow-y-auto flex flex-col gap-2.5">
              <div
                v-for="(rev, idx) in allowlistRevisions"
                :key="rev.id"
                class="rounded-[12px] border-[0.5px] p-3.5 flex flex-col gap-2"
                :class="idx === 0
                  ? (isDark ? 'bg-[#0D72CB]/12 border-[#0D72CB]/40' : 'bg-[#0D72CB]/[0.04] border-[#0D72CB]/30')
                  : (isDark ? 'bg-white/[0.03] border-white/10' : 'bg-white border-black/[0.08]')"
              >
                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0 flex flex-col gap-0.5">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span
                        class="px-2 py-0.5 rounded-full text-[10.5px] font-semibold tabular-nums"
                        :class="idx === 0
                          ? 'bg-[#0D72CB] text-white'
                          : (isDark ? 'bg-white/10 text-white/80' : 'bg-black/[0.07] text-[#111111]')"
                      >
                        v{{ rev.version_number }}
                      </span>
                      <span class="text-[12.5px] font-medium truncate">
                        {{ rev.file_name || pick('Spreadsheet Upload', 'Unggahan Spreadsheet') }}
                      </span>
                      <span
                        v-if="idx === 0"
                        class="text-[10px] font-medium uppercase tracking-wider text-[#0D72CB]"
                      >
                        {{ pick('Current', 'Aktif') }}
                      </span>
                      <span
                        v-else-if="rev.action === 'rollback'"
                        class="text-[10px] font-medium uppercase tracking-wider opacity-60"
                      >
                        {{ pick('Rollback', 'Rollback') }}
                      </span>
                    </div>
                    <p class="text-[11px]" :class="isDark ? 'text-white/45' : 'text-[#6e6e73]'">
                      {{ formatDateTime(rev.created_at) }}
                      <span v-if="rev.created_by"> · {{ rev.created_by }}</span>
                      <span> · {{ pick('{n} guests', '{n} tamu', { n: rev.row_count }) }}</span>
                    </p>
                  </div>

                  <button
                    v-if="idx > 0"
                    type="button"
                    :disabled="rollingBackId !== null"
                    @click="handleRollbackRevision(rev)"
                    class="editor-glass-btn h-[28px] px-3 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 apple-press"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    <RotateCcw class="w-3 h-3" />
                    <span>{{ rollingBackId === rev.id ? pick('Restoring…', 'Memulihkan…') : pick('Rollback', 'Pulihkan') }}</span>
                  </button>
                </div>

                <!-- Diff Summary Pills -->
                <div class="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                  <span
                    v-if="rev.summary?.addedCount"
                    class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-medium tabular-nums"
                  >
                    +{{ rev.summary.addedCount }} {{ pick('added', 'baru') }}
                  </span>
                  <span
                    v-if="rev.summary?.updatedCount"
                    class="px-2 py-0.5 rounded-full bg-[#0D72CB]/10 text-[#0D72CB] font-medium tabular-nums"
                  >
                    ~{{ rev.summary.updatedCount }} {{ pick('updated', 'diubah') }}
                  </span>
                  <span
                    v-if="rev.summary?.removedCount"
                    class="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 font-medium tabular-nums"
                  >
                    −{{ rev.summary.removedCount }} {{ pick('removed', 'dihapus') }}
                  </span>
                  <span
                    v-for="col in (rev.summary?.addedColumns || [])"
                    :key="rev.id + '-col-' + col"
                    class="px-2 py-0.5 rounded-full border font-medium"
                    :class="isDark ? 'bg-[#0D72CB]/20 text-[#7CC0F7] border-[#0D72CB]/40' : 'bg-[#0D72CB]/[0.07] text-[#0D72CB] border-[#0D72CB]/25'"
                  >
                    + {{ col }}
                  </span>
                  <span
                    v-if="rev.summary?.rolledBackToVersion"
                    class="px-2 py-0.5 rounded-full font-medium"
                    :class="isDark ? 'bg-white/10 text-white/70' : 'bg-black/[0.06] text-[#525252]'"
                  >
                    {{ pick('Restored v{v}', 'Dipulihkan ke v{v}', { v: rev.summary.rolledBackToVersion }) }}
                  </span>
                </div>
              </div>

              <p v-if="!allowlistRevisions.length" class="text-[12px] text-center py-8 opacity-55">
                {{ pick('No saved versions yet. Upload or update a spreadsheet to start tracking history.', 'Belum ada versi tersimpan. Unggah atau perbarui spreadsheet untuk mulai melacak riwayat.') }}
              </p>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { glassConfirm } from '../../services/glassDialog.ts';
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import {
  Search, X, Download, ArrowUpDown, ArrowUp, ArrowDown, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Calendar,
  Check, Users, Trash2, Copy, LogIn, LogOut, Mail, RotateCw, RotateCcw, History, UserPlus, SlidersHorizontal,
  FileText, ExternalLink, FileSpreadsheet, Upload, Printer, BellRing
} from 'lucide-vue-next';
import { useI18n } from '../../i18n/index.ts';
import InfoHint from '../common/InfoHint.vue';
import { useTicketSender } from './useTicketSender.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { apiJson } from '../../services/apiClient.ts';
import type { ActivationPage, EventConfig, EngravingOrderItem } from '../../types/editor.ts';
import { parseEngravingOrder, formatEngravingOrderExport, resolveEngravingFont } from '../../utils/engravingDefaults.ts';
import { printEngravingOrderSlips } from './engravingPrint.ts';
import { extractCampaignVipConfig } from '../../utils/vipAccess.ts';
import { parseTimeSlotOptionId, type ParsedTimeSlot } from '../../../server/src/timeSlotHelpers.ts';
import AllowlistImportModal from './AllowlistImportModal.vue';
import {
  type Submission, type GuestStatus, type AllowlistEntry, type AllowlistRevisionMeta, STATUS_OPTIONS, normalizeStatus, statusBadgeClass, statusDotClass,
  guestName, guestEmail, guestPhone, guestType, isVipGuest, guestLineLabel, normalizeWhatsAppNumber, customFieldKeys, formatValue, initials, accessId, formatDateTime, formatTime, formatShortDate, formatStayDuration, isGuestInside, isGuestCheckedOut,
  buildCsv, downloadText, patchSubmission, bulkSetStatus, bulkDelete,
  fetchAllowlistApi, deleteAllowlistEntriesApi, rollbackAllowlistRevisionApi
} from './hubUtils.ts';
import {
  type FormFieldDef, type SchemaFieldKind, type DocumentAttachment,
  extractProjectFormSchema, resolveFieldValue, formatSchemaAnswer, archivedAnswerKeys,
  extractDocuments, isImageDocument, extractChoiceChips, fieldFilterOptions, normalizeFieldKey
} from './formSchema.ts';

const props = withDefaults(defineProps<{
  rows: Submission[];
  pages?: ActivationPage[];
  campaignTitle: (pageId: string) => string;
  showCampaignColumn: boolean;
  exportName: string;
  hasLiveQueue?: boolean;
  hasMenuCatalog?: boolean;
  eventConfig?: EventConfig;
  pageId?: string;
  dark?: boolean;
  readOnly?: boolean;
  externalView?: 'all' | 'checked_in' | 'checked_out' | 'pending' | 'waitlist' | 'invited';
  approvalDispatchMode?: 'confirm' | 'auto';
}>(), {
  hasLiveQueue: false,
  hasMenuCatalog: false,
  readOnly: false,
  pages: () => [],
  approvalDispatchMode: 'confirm'
});

const { pick, isId } = useI18n();
const authStore = useAuthStore();
const isDark = computed(() => props.dark ?? authStore.isSuperAdmin);

const localizedStatusOptions = computed<{ value: GuestStatus; label: string }[]>(() => [
  { value: 'pending', label: pick('Pending Approval', 'Menunggu Persetujuan') },
  { value: 'registered', label: pick('Registered', 'Terdaftar') },
  { value: 'confirmed', label: pick('Confirmed', 'Terkonfirmasi') },
  { value: 'waitlisted', label: pick('Waitlist', 'Daftar Tunggu') },
  { value: 'winner', label: pick('Winner', 'Pemenang') },
  { value: 'declined', label: pick('Declined', 'Ditolak') }
]);

function localizedStatusLabel(status?: string): string {
  const s = normalizeStatus(status);
  return localizedStatusOptions.value.find(o => o.value === s)?.label || pick('Registered', 'Terdaftar');
}

function fieldKindLabel(kind: SchemaFieldKind): string {
  switch (kind) {
    case 'text': return pick('Text', 'Teks');
    case 'email': return 'Email';
    case 'phone': return pick('Phone', 'No. HP');
    case 'date': return pick('Date', 'Tanggal');
    case 'select': return pick('Dropdown', 'Pilihan');
    case 'choice': return pick('Choice', 'Pilihan');
    case 'file': return 'File';
    default: return kind;
  }
}

const emit = defineEmits<{
  (e: 'updated', rows: Submission[]): void;
  (e: 'removed', ids: string[]): void;
  (e: 'toast', msg: string): void;
  (e: 'view-change', view: 'all' | 'checked_in' | 'checked_out' | 'pending' | 'waitlist' | 'invited'): void;
}>();

/* ---------- Walk-In Guest Modal ---------- */
const isAddGuestOpen = ref(false);
const isAddingGuest = ref(false);
const newGuest = ref({
  name: '',
  email: '',
  phone: '',
  partySize: 1,
  guestType: 'Public',
  status: 'confirmed',
  checkInNow: true
});

function openAddGuestModal() {
  newGuest.value = {
    name: '',
    email: '',
    phone: '',
    partySize: 1,
    guestType: lineFilter.value === 'vip' ? customVipLabel.value : 'Public',
    status: 'confirmed',
    checkInNow: true
  };
  isAddGuestOpen.value = true;
}

async function handleAddGuestSubmit() {
  if (!newGuest.value.name.trim() || !props.pageId) return;
  isAddingGuest.value = true;
  try {
    const resolvedTier = newGuest.value.guestType === customVipLabel.value ? customVipLabel.value : 'Public';
    const payload = {
      page_id: props.pageId,
      submission_type: 'raffle',
      status: newGuest.value.status,
      checked_in_at: newGuest.value.checkInNow ? new Date().toISOString() : null,
      party_size: Number(newGuest.value.partySize) || 1,
      form_data: {
        name: newGuest.value.name.trim(),
        full_name: newGuest.value.name.trim(),
        email: newGuest.value.email.trim(),
        phone: newGuest.value.phone.trim(),
        party_size: Number(newGuest.value.partySize) || 1,
        'Guest Type': resolvedTier
      }
    };
    const res = await apiJson<{ success: boolean; data: Submission }>('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res?.data) {
      emit('updated', [res.data]);
      emit(
        'toast',
        newGuest.value.checkInNow
          ? pick('{name} added and checked in.', '{name} berhasil ditambahkan dan langsung check-in.', { name: newGuest.value.name.trim() })
          : pick('{name} added to the guest list.', '{name} berhasil ditambahkan ke daftar tamu.', { name: newGuest.value.name.trim() })
      );
      isAddGuestOpen.value = false;
    } else {
      emit('toast', pick('Guest added.', 'Tamu berhasil ditambahkan.'));
      isAddGuestOpen.value = false;
    }
  } catch (err: any) {
    emit('toast', pick('Could not add guest: {reason}', 'Gagal menambahkan tamu: {reason}', { reason: err?.message || pick('network error', 'gangguan jaringan') }));
  } finally {
    isAddingGuest.value = false;
  }
}

/* ---------- Filters ---------- */
const search = ref('');
const statusFilter = ref<'all' | GuestStatus>('all');
const checkFilter = ref<'any' | 'in' | 'inside' | 'checked_out' | 'out'>('any');
const lineFilter = ref<'all' | 'vip' | 'public'>('all');
const dateFilter = ref<string>('all');

const vipConfig = computed(() => extractCampaignVipConfig(props.pages));
const customVipLabel = computed(() => vipConfig.value.vipLabel || 'VIP');
const hasVipLine = computed(() => vipConfig.value.enabled || props.rows.some(r => isVipGuest(r)));
const vipDayCount = computed(() => dayScopedRows.value.filter(r => isVipGuest(r)).length);
const publicDayCount = computed(() => Math.max(0, dayScopedRows.value.length - vipDayCount.value));
const duplicatesOnly = ref(false);
const fieldFilters = ref<Record<string, string>>({});
const uploadFilter = ref<'all' | 'has' | 'missing'>('all');
const duplicateCount = computed(() => props.rows.filter(r => r.duplicate_of).length);
const searchRef = ref<HTMLInputElement | null>(null);

const schemaFields = computed<FormFieldDef[]>(() => extractProjectFormSchema(props.pages));

const facetFilterFields = computed<FormFieldDef[]>(() => {
  return schemaFields.value.filter(
    f => !f.isDisclaimer && (f.kind === 'select' || f.kind === 'choice') && fieldFilterOptions(f, props.rows).length > 0
  );
});

const hasFileSchemaFields = computed(() => {
  return schemaFields.value.some(f => f.kind === 'file');
});

const fileUploadedRowCount = computed(() => {
  const fileFields = schemaFields.value.filter(f => f.kind === 'file');
  if (!fileFields.length) return 0;
  return props.rows.filter(s => fileFields.some(f => extractDocuments(resolveFieldValue(s, f)).length > 0)).length;
});

function setFieldFilter(fieldKey: string, val: string) {
  const next = { ...fieldFilters.value };
  if (val) next[fieldKey] = val;
  else delete next[fieldKey];
  fieldFilters.value = next;
}

function toLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoDayKey(raw?: unknown): string {
  if (typeof raw !== 'string') return '';
  const s = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const parsed = new Date(s);
    if (!isNaN(parsed.getTime())) return toLocalIsoDate(parsed);
    return s.slice(0, 10);
  }
  return '';
}

function extractGuestIsoDay(r: Submission): string {
  const explicitIso = parseIsoDayKey(r.form_data?.event_iso_date);
  if (explicitIso) return explicitIso;
  if (r.created_at) {
    const created = new Date(r.created_at);
    if (!isNaN(created.getTime())) return toLocalIsoDate(created);
  }
  const rawDate = String(r.form_data?.event_date || r.form_data?.eventDate || '').trim();
  if (rawDate && !rawDate.includes('–') && !rawDate.includes(' - ')) {
    const parsed = new Date(rawDate);
    if (!isNaN(parsed.getTime())) return toLocalIsoDate(parsed);
  }
  return '';
}

function formatIsoDateShort(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split('-').map(Number);
  const enShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idShort = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const months = isId.value ? idShort : enShort;
  return `${d} ${months[(m || 1) - 1]} ${y}`;
}

function extractGuestTimeSlots(r: Submission | null | undefined): ParsedTimeSlot[] {
  if (!r) return [];
  const rawIds: string[] = [];
  const fd = r.form_data || {};
  if (Array.isArray(fd.__time_slots__)) {
    for (const id of fd.__time_slots__) {
      if (typeof id === 'string') rawIds.push(id);
    }
  }
  const accessValidFor = fd['Access Valid For'];
  if (Array.isArray(accessValidFor)) {
    for (const item of accessValidFor) {
      if (item && typeof item === 'object' && typeof item.id === 'string') {
        rawIds.push(item.id);
      } else if (typeof item === 'string') {
        rawIds.push(item);
      }
    }
  }
  const slotPicks = (r as any).slot_picks;
  if (Array.isArray(slotPicks)) {
    for (const pickItem of slotPicks) {
      if (pickItem && typeof pickItem.option === 'string') {
        rawIds.push(pickItem.option);
      }
    }
  }
  const seen = new Set<string>();
  const parsedList: ParsedTimeSlot[] = [];
  for (const id of rawIds) {
    const parsed = parseTimeSlotOptionId(id);
    if (!parsed || seen.has(parsed.optionId)) continue;
    seen.add(parsed.optionId);
    parsedList.push(parsed);
  }
  return parsedList.sort((a, b) => a.dateIso.localeCompare(b.dateIso) || a.startMin - b.startMin);
}

function extractGuestCheckedInSlotIds(r: Submission | null | undefined): Set<string> {
  const out = new Set<string>();
  const fd = r?.form_data || {};
  const list = Array.isArray(fd._checked_in_slots)
    ? fd._checked_in_slots
    : (Array.isArray((r as any)?.checked_in_slots) ? (r as any).checked_in_slots : []);
  for (const id of list) {
    if (typeof id === 'string' && id.trim()) out.add(id.trim());
  }
  return out;
}

interface GuestTimeSlotGroup {
  dateIso: string;
  shortDate: string;
  slots: Array<{ optionId: string; label: string; startStr: string; startMin: number; checkedIn: boolean }>;
}

function groupGuestTimeSlots(r: Submission | null | undefined): GuestTimeSlotGroup[] {
  const slots = extractGuestTimeSlots(r);
  if (!slots.length) return [];
  const checkedSet = extractGuestCheckedInSlotIds(r);
  const byDate = new Map<string, GuestTimeSlotGroup['slots']>();
  for (const s of slots) {
    const startH = String(Math.floor(s.startMin / 60)).padStart(2, '0');
    const startM = String(s.startMin % 60).padStart(2, '0');
    const arr = byDate.get(s.dateIso) || [];
    arr.push({
      optionId: s.optionId,
      label: s.label,
      startStr: `${startH}:${startM}`,
      startMin: s.startMin,
      checkedIn: checkedSet.has(s.optionId)
    });
    byDate.set(s.dateIso, arr);
  }
  return Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([dateIso, list]) => ({
      dateIso,
      shortDate: formatIsoDateShort(dateIso),
      slots: [...list].sort((a, b) => a.startMin - b.startMin)
    }));
}

function visibleTimeSlotGroupsForRow(r: Submission): GuestTimeSlotGroup[] {
  const groups = groupGuestTimeSlots(r);
  if (dateFilter.value !== 'all' && /^\d{4}-\d{2}-\d{2}$/.test(dateFilter.value)) {
    const matched = groups.filter(g => g.dateIso === dateFilter.value);
    if (matched.length) return matched;
  }
  return groups;
}

function formatGuestTimeSlotsExport(r: Submission): string {
  const groups = visibleTimeSlotGroupsForRow(r);
  if (!groups.length) return '';
  return groups
    .map(g => `${g.shortDate}: ${g.slots.map(sl => sl.label).join(', ')}`)
    .join(' | ');
}

function extractGuestBookedIsoDays(r: Submission): string[] {
  const slots = extractGuestTimeSlots(r);
  if (slots.length > 0) {
    return Array.from(new Set(slots.map(s => s.dateIso)));
  }
  const fallback = extractGuestIsoDay(r);
  return fallback ? [fallback] : [];
}

function matchesDate(r: Submission, targetDate: string): boolean {
  if (!targetDate || targetDate === 'all') return true;
  if (/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
    return extractGuestBookedIsoDays(r).includes(targetDate);
  }
  const d = String(r.form_data?.event_date || r.form_data?.eventDate || r.form_data?.['Access Valid For'] || '');
  return d.toLowerCase().includes(targetDate.toLowerCase());
}

const todayIsoKey = computed(() => toLocalIsoDate(new Date()));

const dayCountsMap = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = {};
  for (const r of props.rows) {
    if (primaryView.value !== 'pending' && !isConfirmedInMainLedger(r)) continue;
    const days = extractGuestBookedIsoDays(r);
    for (const iso of days) {
      counts[iso] = (counts[iso] || 0) + 1;
    }
  }
  return counts;
});

const dayScopedRows = computed(() => {
  const base = primaryView.value === 'pending'
    ? props.rows
    : props.rows.filter(r => isConfirmedInMainLedger(r));
  if (dateFilter.value === 'all') return base;
  return base.filter(r => matchesDate(r, dateFilter.value));
});

const isCalendarOpen = ref(false);
const calendarMenuRef = ref<HTMLElement | null>(null);
const calendarCursorYear = ref<number>(new Date().getFullYear());
const calendarCursorMonth = ref<number>(new Date().getMonth());

function syncCalendarCursorTo(iso: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m] = iso.split('-').map(Number);
    if (y && m) {
      calendarCursorYear.value = y;
      calendarCursorMonth.value = m - 1;
    }
  }
}

function toggleCalendarPopover() {
  isCalendarOpen.value = !isCalendarOpen.value;
  if (isCalendarOpen.value) {
    isColumnsOpen.value = false;
    if (dateFilter.value !== 'all') {
      syncCalendarCursorTo(dateFilter.value);
    } else {
      const startIso = parseIsoDayKey(props.eventConfig?.startDate);
      const guestDays = Object.keys(dayCountsMap.value).sort();
      const latestGuestDay = guestDays.length ? guestDays[guestDays.length - 1] : '';
      syncCalendarCursorTo(latestGuestDay || startIso || todayIsoKey.value);
    }
  }
}

const slotFilter = ref<string>('all');
const flowFilter = ref<'all' | 'queue' | 'pass'>('all');

function classifySubmissionBranch(s: Submission): 'queue' | 'pass' {
  const fd = (s.form_data || {}) as Record<string, any>;
  const explicitMode = String(fd._pass_mode || '').trim().toLowerCase();
  const subType = String(s.submission_type || '').trim().toLowerCase();
  if (explicitMode === 'queue' || subType === 'queue') return 'queue';
  if (explicitMode === 'ticket' || explicitMode === 'pass' || subType === 'pass' || subType === 'ticket') return 'pass';
  if (parseGuestEngraving(s).length > 0) return 'queue';
  if (Number(s.queue_number) > 0) return 'queue';
  const qs = String(s.queue_status || '').toLowerCase();
  if (qs === 'calling' || qs === 'engraving' || qs === 'ready_pickup' || qs === 'admitted') return 'queue';
  return 'pass';
}

const isDualModeProject = computed(() => {
  const pages = (props.pages || []).filter(p => p?.kind !== 'ticket');
  const hasQueuePage = pages.some(p =>
    (p.widget_tree || []).some(w => !w.isHidden && (w.type === 'LiveQueuePass' || (w.type === 'GuestEPass' && w.props?.passMode === 'queue')))
  );
  const hasStandardPassPage = pages.some(p =>
    (p.widget_tree || []).some(w => !w.isHidden && w.type === 'GuestEPass' && w.props?.passMode !== 'queue')
  );
  if (hasQueuePage && hasStandardPassPage) return true;
  let sawQueue = false;
  let sawPass = false;
  for (const r of props.rows) {
    if (classifySubmissionBranch(r) === 'queue') sawQueue = true;
    else sawPass = true;
    if (sawQueue && sawPass) return true;
  }
  return false;
});

function isConfirmedInMainLedger(s: Submission): boolean {
  if (isEngravingOrderProject.value && classifySubmissionBranch(s) === 'queue') {
    return Boolean(s.checked_in_at) || Number(s.queue_number) > 0;
  }
  return true;
}

const queueBranchDayCount = computed(() =>
  dayScopedRows.value.filter(r =>
    classifySubmissionBranch(r) === 'queue' &&
    (primaryView.value === 'pending' ? !r.checked_in_at : isConfirmedInMainLedger(r))
  ).length
);
const passBranchDayCount = computed(() =>
  dayScopedRows.value.filter(r => classifySubmissionBranch(r) === 'pass').length
);

function selectCalendarDay(iso: string) {
  dateFilter.value = iso;
  slotFilter.value = 'all';
  if (iso !== 'all') syncCalendarCursorTo(iso);
  isCalendarOpen.value = false;
}

function stepCalendarMonth(delta: number) {
  const next = new Date(calendarCursorYear.value, calendarCursorMonth.value + delta, 1);
  calendarCursorYear.value = next.getFullYear();
  calendarCursorMonth.value = next.getMonth();
}

const activeDateButtonLabel = computed(() => {
  if (dateFilter.value === 'all') return pick('All Days', 'Semua Hari');
  if (dateFilter.value === todayIsoKey.value) return pick('Today', 'Hari Ini');
  return formatIsoDateShort(dateFilter.value);
});

const calendarMonthHeading = computed(() => {
  const enMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const idMonths = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const months = isId.value ? idMonths : enMonths;
  return `${months[calendarCursorMonth.value]} ${calendarCursorYear.value}`;
});

const calendarWeekdayLabels = computed(() =>
  isId.value
    ? ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg']
    : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
);

const campaignRangeBounds = computed<{ start: string; end: string }>(() => {
  const s = parseIsoDayKey(props.eventConfig?.startDate);
  const e = parseIsoDayKey(props.eventConfig?.endDate) || s;
  if (!s) return { start: '', end: '' };
  return s <= e ? { start: s, end: e } : { start: e, end: s };
});

const calendarGridCells = computed(() => {
  const year = calendarCursorYear.value;
  const month = calendarCursorMonth.value;
  const firstOfMonth = new Date(year, month, 1);
  const startDow = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
  const gridStart = new Date(year, month, 1 - startDow);
  const today = todayIsoKey.value;
  const { start, end } = campaignRangeBounds.value;
  const cells: Array<{
    iso: string;
    dayNum: number;
    inCurrentMonth: boolean;
    isToday: boolean;
    inCampaignRange: boolean;
    count: number;
  }> = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    const iso = toLocalIsoDate(d);
    cells.push({
      iso,
      dayNum: d.getDate(),
      inCurrentMonth: d.getMonth() === month,
      isToday: iso === today,
      inCampaignRange: Boolean(start && end && iso >= start && iso <= end),
      count: dayCountsMap.value[iso] || 0
    });
  }
  return cells;
});

const isLiveQueueProject = computed(() => props.hasLiveQueue || props.rows.some(r => Number(r.queue_number) > 0));

type PrimaryView = 'all' | 'checked_in' | 'checked_out' | 'pending' | 'waitlist' | 'invited';
const primaryView = ref<PrimaryView>(props.externalView || 'all');

const allowlistEntries = ref<AllowlistEntry[]>([]);
const allowlistRevisions = ref<AllowlistRevisionMeta[]>([]);
const isImportAllowlistOpen = ref(false);
const isHistoryOpen = ref(false);
const rollingBackId = ref<string | null>(null);

async function loadAllowlist() {
  if (!props.pageId) {
    allowlistEntries.value = [];
    allowlistRevisions.value = [];
    return;
  }
  try {
    const res = await fetchAllowlistApi(props.pageId);
    allowlistEntries.value = res.entries;
    allowlistRevisions.value = res.revisions;
  } catch {
    allowlistEntries.value = [];
    allowlistRevisions.value = [];
  }
}

async function handleRollbackRevision(rev: AllowlistRevisionMeta) {
  if (!props.pageId || props.readOnly || rollingBackId.value) return;
  const ok = await glassConfirm({
    title: pick('Roll back to v{v}?', 'Pulihkan ke v{v}?', { v: rev.version_number }),
    message: pick(
      'This will restore the Invited List to "{name}" ({n} guests). Any guests who already claimed QR passes will stay protected, and the current version remains in History so you can undo anytime.',
      'Daftar Undangan akan dikembalikan ke "{name}" ({n} tamu). Tamu yang sudah punya tiket QR tetap terlindungi, dan versi saat ini tetap tersimpan di Riwayat.',
      { name: rev.file_name || `v${rev.version_number}`, n: rev.row_count }
    ),
    confirmLabel: pick('Rollback to v{v}', 'Pulihkan ke v{v}', { v: rev.version_number }),
    cancelLabel: pick('Cancel', 'Batal')
  });
  if (!ok) return;
  rollingBackId.value = rev.id;
  try {
    const res = await rollbackAllowlistRevisionApi(props.pageId, rev.id);
    allowlistEntries.value = res.entries;
    allowlistRevisions.value = res.revisions;
    isHistoryOpen.value = false;
    emit('toast', pick('Database rolled back to v{v}.', 'Database dikembalikan ke v{v}.', { v: res.restoredVersion }));
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not roll back database.', 'Gagal memulihkan database.'));
  } finally {
    rollingBackId.value = null;
  }
}

watch(() => props.pageId, () => {
  void loadAllowlist();
}, { immediate: true });

const allowlistExtraColumns = computed<string[]>(() => {
  const seen = new Set<string>();
  const cols: string[] = [];
  for (const e of allowlistEntries.value) {
    const extras = e.extra_fields;
    if (!extras || typeof extras !== 'object') continue;
    for (const k of Object.keys(extras)) {
      const clean = String(k || '').trim();
      if (!clean) continue;
      const lower = clean.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        cols.push(clean);
      }
    }
  }
  return cols;
});

const showAllowlistPhoneCol = computed(() =>
  allowlistExtraColumns.value.length === 0 || allowlistEntries.value.some(e => Boolean(e.phone))
);
const showAllowlistEmailCol = computed(() =>
  allowlistExtraColumns.value.length === 0 || allowlistEntries.value.some(e => Boolean(e.email))
);
const showAllowlistNoteCol = computed(() =>
  allowlistExtraColumns.value.length === 0 || allowlistEntries.value.some(e => Boolean(e.note))
);

const existingAllowlistColumns = computed<string[]>(() => {
  if (!allowlistEntries.value.length) return [];
  const cols: string[] = [];
  if (allowlistEntries.value.some(e => Boolean(e.full_name?.trim()))) cols.push('Full Name');
  if (allowlistEntries.value.some(e => Boolean(e.phone?.trim()))) cols.push('WhatsApp');
  if (allowlistEntries.value.some(e => Boolean(e.email?.trim()))) cols.push('Email');
  if (allowlistEntries.value.some(e => Boolean(e.note?.trim()))) cols.push('Note');
  for (const col of allowlistExtraColumns.value) cols.push(col);
  return cols;
});

const filteredAllowlist = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return allowlistEntries.value;
  return allowlistEntries.value.filter(e =>
    (e.full_name || '').toLowerCase().includes(q) ||
    (e.phone || '').toLowerCase().includes(q) ||
    (e.phone_key || '').toLowerCase().includes(q) ||
    (e.email || '').toLowerCase().includes(q) ||
    (e.note || '').toLowerCase().includes(q) ||
    Object.values(e.extra_fields || {}).some(v => String(v || '').toLowerCase().includes(q))
  );
});

async function removeAllowlistRow(id: string) {
  if (!props.pageId || props.readOnly) return;
  try {
    const res = await deleteAllowlistEntriesApi(props.pageId, [id]);
    allowlistEntries.value = res.entries;
    emit('toast', pick('Removed from Invited List.', 'Dihapus dari Daftar Undangan.'));
  } catch (err: any) {
    emit('toast', err?.message || pick('Could not remove guest from list.', 'Gagal menghapus dari daftar undangan.'));
  }
}

function exportInvitedCsv() {
  if (!filteredAllowlist.value.length) {
    emit('toast', pick('No invited guests to export.', 'Belum ada tamu undangan untuk diunduh.'));
    return;
  }
  const header = [
    pick('Full Name', 'Nama Lengkap'),
    'WhatsApp',
    'Email',
    pick('Note / Tier', 'Catatan / Kategori'),
    'Status',
    pick('Registered At', 'Waktu Daftar')
  ];
  const esc = (v: string) => `"${String(v || '').replace(/"/g, '""')}"`;
  const lines = [
    header.join(','),
    ...filteredAllowlist.value.map(e => [
      esc(e.full_name),
      esc(e.phone),
      esc(e.email),
      esc(e.note || ''),
      esc(e.claimed_at ? pick('Registered', 'Sudah Daftar') : pick('Not Registered', 'Belum Daftar')),
      esc(e.claimed_at || '')
    ].join(','))
  ];
  const stamp = dateFilter.value !== 'all' ? dateFilter.value : new Date().toISOString().slice(0, 10);
  downloadText(`707-invited-${props.exportName}-${stamp}.csv`, lines.join('\n'));
  emit('toast', pick('Exported {count} invited {unit} to CSV.', '{count} tamu undangan berhasil diunduh ke CSV.', {
    count: filteredAllowlist.value.length,
    unit: filteredAllowlist.value.length === 1 ? 'guest' : 'guests'
  }));
}

const checkedInCount = computed(() => props.rows.filter(r => r.checked_in_at).length);
const checkedOutCount = computed(() => props.rows.filter(r => isGuestCheckedOut(r)).length);
const pendingCount = computed(() => Math.max(0, props.rows.length - checkedInCount.value));
const waitlistCount = computed(() => props.rows.filter(r => normalizeStatus(r.status) === 'waitlisted').length);

const confirmedMainLedgerCount = computed(() => props.rows.filter(r => isConfirmedInMainLedger(r)).length);

const primaryTabs = computed(() => {
  const list = [
    { id: 'all' as PrimaryView, label: pick('All', 'Semua'), count: confirmedMainLedgerCount.value },
    { id: 'checked_in' as PrimaryView, label: pick('Checked In', 'Sudah Check-In'), count: checkedInCount.value },
    ...(checkedOutCount.value > 0
      ? [{ id: 'checked_out' as PrimaryView, label: pick('Checked Out', 'Sudah Check-Out'), count: checkedOutCount.value }]
      : []),
    { id: 'pending' as PrimaryView, label: pick('Not Checked In', 'Belum Check-In'), count: pendingCount.value }
  ];
  if (waitlistCount.value > 0) {
    list.push({ id: 'waitlist' as PrimaryView, label: pick('Waitlist', 'Daftar Tunggu'), count: waitlistCount.value });
  }
  if (props.pageId) {
    list.push({ id: 'invited' as PrimaryView, label: pick('Invited List', 'Daftar Undangan'), count: allowlistEntries.value.length });
  }
  return list;
});

function setPrimaryView(v: PrimaryView, silent = false) {
  primaryView.value = v;
  if (v === 'all') {
    statusFilter.value = 'all';
    checkFilter.value = 'any';
  } else if (v === 'checked_in') {
    statusFilter.value = 'all';
    checkFilter.value = 'in';
  } else if (v === 'checked_out') {
    statusFilter.value = 'all';
    checkFilter.value = 'checked_out';
  } else if (v === 'pending') {
    statusFilter.value = 'all';
    checkFilter.value = 'out';
  } else if (v === 'waitlist') {
    statusFilter.value = 'waitlisted';
    checkFilter.value = 'any';
  }
  if (!silent) emit('view-change', v);
}

watch(
  () => props.externalView,
  (next) => {
    if (next && next !== primaryView.value) {
      setPrimaryView(next, true);
    }
  }
);

const hasFieldFilter = computed(() => Object.keys(fieldFilters.value).length > 0 || uploadFilter.value !== 'all');
const hasSecondaryFilters = computed(() => duplicatesOnly.value || lineFilter.value !== 'all');
const hasActiveFilters = computed(() => !!search.value.trim() || primaryView.value !== 'all' || dateFilter.value !== 'all' || slotFilter.value !== 'all' || flowFilter.value !== 'all' || hasSecondaryFilters.value || hasFieldFilter.value);

const guestLedgerSummary = computed(() => {
  const source = dayScopedRows.value;
  const total = source.length;
  if (!total) {
    if (dateFilter.value !== 'all') {
      return pick(
        'No guests recorded on {date}.',
        'Belum ada tamu tercatat pada {date}.',
        { date: formatIsoDateShort(dateFilter.value) }
      );
    }
    return pick(
      'No guests yet — new sign-ups and walk-ins will appear here.',
      'Belum ada tamu — pendaftar baru dan tamu walk-in akan muncul di sini.'
    );
  }
  const checkedIn = source.filter(r => Boolean(r.checked_in_at)).length;
  const checkedOut = source.filter(r => isGuestCheckedOut(r)).length;
  const pendingReview = source.filter(r => normalizeStatus(r.status) === 'pending').length;
  const waitlisted = source.filter(r => normalizeStatus(r.status) === 'waitlisted').length;
  const vipTotal = source.filter(r => isVipGuest(r)).length;
  const publicTotal = Math.max(0, total - vipTotal);
  const parts: string[] = [];
  if (dateFilter.value !== 'all') parts.push(formatIsoDateShort(dateFilter.value));
  parts.push(
    pick('{count} {unit} registered', '{count} tamu terdaftar', { count: total, unit: total === 1 ? 'guest' : 'guests' }),
    pick('{count} checked in', '{count} sudah check-in', { count: checkedIn })
  );
  if (hasVipLine.value && (vipTotal > 0 || vipConfig.value.enabled)) {
    parts.push(
      pick('{vip} {vipLabel} · {pub} Public', '{vip} {vipLabel} · {pub} Reguler', {
        vip: vipTotal,
        vipLabel: customVipLabel.value,
        pub: publicTotal
      })
    );
  }
  if (checkedOut > 0) parts.push(pick('{count} checked out', '{count} sudah check-out', { count: checkedOut }));
  if (pendingReview > 0) parts.push(pick('{count} pending approval', '{count} menunggu persetujuan', { count: pendingReview }));
  if (waitlisted > 0) parts.push(pick('{count} on waitlist', '{count} di daftar tunggu', { count: waitlisted }));
  return parts.join(' · ');
});

function clearFilters() {
  search.value = '';
  setPrimaryView('all');
  lineFilter.value = 'all';
  flowFilter.value = 'all';
  dateFilter.value = 'all';
  slotFilter.value = 'all';
  duplicatesOnly.value = false;
  fieldFilters.value = {};
  uploadFilter.value = 'all';
}

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase();
  const activeFieldEntries = Object.entries(fieldFilters.value)
    .map(([key, wanted]) => ({
      field: schemaFields.value.find(f => f.key === key),
      wanted: wanted.toLowerCase()
    }))
    .filter((entry): entry is { field: FormFieldDef; wanted: string } => Boolean(entry.field && entry.wanted));
  const fileFields = schemaFields.value.filter(f => f.kind === 'file');

  return props.rows.filter(s => {
    if (primaryView.value === 'all' && !isConfirmedInMainLedger(s)) return false;
    if (dateFilter.value !== 'all' && !matchesDate(s, dateFilter.value)) return false;
    if (isDualModeProject.value && flowFilter.value !== 'all' && classifySubmissionBranch(s) !== flowFilter.value) return false;
    if (slotFilter.value !== 'all') {
      const slots = extractGuestTimeSlots(s);
      const matchesSlot = slots.some(sl => {
        if (dateFilter.value !== 'all' && sl.dateIso !== dateFilter.value) return false;
        return sl.label === slotFilter.value;
      });
      if (!matchesSlot) return false;
    }
    if (lineFilter.value === 'vip' && !isVipGuest(s)) return false;
    if (lineFilter.value === 'public' && isVipGuest(s)) return false;
    if (statusFilter.value !== 'all' && normalizeStatus(s.status) !== statusFilter.value) return false;
    if (checkFilter.value === 'in' && !s.checked_in_at) return false;
    if (checkFilter.value === 'inside' && (!s.checked_in_at || (s.checked_out_at && new Date(s.checked_out_at) >= new Date(s.checked_in_at)))) return false;
    if (checkFilter.value === 'checked_out' && (!s.checked_out_at || (s.checked_in_at && new Date(s.checked_out_at) < new Date(s.checked_in_at)))) return false;
    if (checkFilter.value === 'out' && s.checked_in_at) return false;
    if (duplicatesOnly.value && !s.duplicate_of) return false;

    for (const { field, wanted } of activeFieldEntries) {
      const chips = extractChoiceChips(resolveFieldValue(s, field)).map(c => c.toLowerCase());
      if (!chips.includes(wanted)) return false;
    }

    if (uploadFilter.value !== 'all' && fileFields.length) {
      const hasDoc = fileFields.some(f => extractDocuments(resolveFieldValue(s, f)).length > 0);
      if (uploadFilter.value === 'has' && !hasDoc) return false;
      if (uploadFilter.value === 'missing' && hasDoc) return false;
    }

    if (!q) return true;
    const hay = [
      guestName(s),
      guestEmail(s),
      guestPhone(s),
      accessId(s),
      guestLineLabel(s, customVipLabel.value),
      formatGuestWishlistSummary(s),
      formatGuestEngravingSummary(s),
      formatGuestTimeSlotsExport(s),
      ...schemaFields.value.map(f => formatSchemaAnswer(s, f)),
      ...Object.values(s.form_data || {}).map(formatValue)
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
});

/* ---------- Columns ---------- */
interface Col {
  key: string;
  label: string;
  sortable?: boolean;
  thClass?: string;
  custom?: boolean;
  group?: 'system' | 'form' | 'archived';
  kind?: SchemaFieldKind;
  fieldDef?: FormFieldDef;
}

interface ParsedWishlistRow {
  name: string;
  variant?: string;
  price?: string;
  qty: number;
}

function parseGuestWishlist(s: Submission | null): ParsedWishlistRow[] {
  if (!s) return [];
  const raw = (s.form_data as any)?.['Menu Wishlist'];
  let list: any[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string' && raw.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch { /* ignore */ }
  }
  const out: ParsedWishlistRow[] = [];
  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue;
    const name = String(entry.name || entry.title || '').trim();
    if (!name) continue;
    const variant = String(entry.variantLabel || entry.variant || '').trim() || undefined;
    const price = String(entry.price || '').trim() || undefined;
    const qty = Math.max(1, Math.floor(Number(entry.qty || entry.quantity || 1) || 1));
    out.push({ name, variant, price, qty });
  }
  return out;
}

function guestWishlistTotalQty(s: Submission | null): number {
  return parseGuestWishlist(s).reduce((sum, item) => sum + item.qty, 0);
}

function formatGuestWishlistSummary(s: Submission | null): string {
  const items = parseGuestWishlist(s);
  if (!items.length) return '';
  return items
    .map(it => `${it.qty}× ${it.name}${it.variant ? ` (${it.variant})` : ''}`)
    .join(' · ');
}

function formatGuestWishlistCompact(s: Submission | null): string {
  const items = parseGuestWishlist(s);
  if (!items.length) return '';
  const first = `${items[0].name}${items[0].variant ? ` (${items[0].variant})` : ''}`;
  return items.length > 1 ? `${first} +${items.length - 1}` : first;
}

const isMenuCatalogProject = computed(() => {
  if (props.hasMenuCatalog) return true;
  if (props.pages?.some(pg => pg.widget_tree?.some(w => w.type === 'MenuCatalog' && !w.isHidden))) {
    return true;
  }
  return props.rows.some(r => parseGuestWishlist(r).length > 0);
});

function parseGuestEngraving(s: Submission | null): EngravingOrderItem[] {
  if (!s) return [];
  return parseEngravingOrder((s.form_data as any)?.['Engraving Order']);
}

function formatGuestEngravingTextCell(s: Submission | null): string {
  const items = parseGuestEngraving(s);
  if (!items.length) return '';
  if (items.length === 1) return items[0].text;
  return items.map((it, idx) => `${idx + 1}. ${it.text}`).join(' | ');
}

function formatGuestEngravingFontCell(s: Submission | null): string {
  const items = parseGuestEngraving(s);
  if (!items.length) return '';
  if (items.length === 1) return items[0].fontName;
  return items.map((it, idx) => `${idx + 1}. ${it.fontName}`).join(' | ');
}

function formatGuestEngravingSummary(s: Submission | null): string {
  return formatEngravingOrderExport(parseGuestEngraving(s));
}

function printEngravingOrders(candidates: Submission[]) {
  const result = printEngravingOrderSlips(candidates, {
    campaignTitle: props.campaignTitle
  });
  if (result.emptyCandidates) {
    emit('toast', pick('Select at least one guest to print engraving orders.', 'Pilih minimal satu tamu untuk mencetak pesanan ukir.'));
  } else if (result.printed === 0) {
    emit('toast', pick('No engraving orders to print for the selected guests.', 'Belum ada pesanan ukir untuk dicetak pada pilihan tamu ini.'));
  }
}

function drawerEngravingTextStyle(item: EngravingOrderItem) {
  const font = resolveEngravingFont(item.fontId);
  return {
    fontFamily: item.fontFamily || font.fontFamily,
    fontWeight: font.fontWeight ?? 400,
    fontStyle: font.fontStyle ?? 'normal',
    letterSpacing: font.letterSpacing ?? '0.02em',
    fontSize: `${Math.round(18 * (font.summaryScale ?? 1))}px`
  };
}

async function copyEngravingText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    emit('toast', pick(`Copied "${text}"`, `"${text}" disalin`));
  } catch {
    emit('toast', pick('Copy failed.', 'Gagal menyalin.'));
  }
}

const isTimeSlotProject = computed(() => {
  if (props.pages?.some(pg => pg.widget_tree?.some(w => w.type === 'TimeSlotPicker' && !w.isHidden))) {
    return true;
  }
  return props.rows.some(r => extractGuestTimeSlots(r).length > 0);
});

const timeSlotWidgetCapacity = computed<number | null>(() => {
  for (const pg of props.pages || []) {
    const w = pg.widget_tree?.find(item => item.type === 'TimeSlotPicker' && !item.isHidden);
    if (w?.props?.limitCapacity && Number(w.props.slotsCapacity) > 0) {
      return Number(w.props.slotsCapacity);
    }
  }
  return null;
});

const availableTimeSlotOptions = computed(() => {
  const byLabel = new Map<string, { key: string; label: string; startMin: number; count: number; capacity: number | null }>();
  const source = dayScopedRows.value;
  for (const r of source) {
    const slots = extractGuestTimeSlots(r);
    const seenForGuest = new Set<string>();
    for (const sl of slots) {
      if (dateFilter.value !== 'all' && sl.dateIso !== dateFilter.value) continue;
      if (seenForGuest.has(sl.label)) continue;
      seenForGuest.add(sl.label);
      const prev = byLabel.get(sl.label);
      if (prev) {
        prev.count += 1;
      } else {
        byLabel.set(sl.label, {
          key: sl.label,
          label: sl.label,
          startMin: sl.startMin,
          count: 1,
          capacity: dateFilter.value !== 'all' ? timeSlotWidgetCapacity.value : null
        });
      }
    }
  }
  return Array.from(byLabel.values()).sort((a, b) => a.startMin - b.startMin);
});

const isEngravingOrderProject = computed(() => {
  if (props.pages?.some(pg => pg.widget_tree?.some(w => w.type === 'EngravingOrder' && !w.isHidden))) {
    return true;
  }
  return props.rows.some(r => parseGuestEngraving(r).length > 0);
});

const archivedKeys = computed(() =>
  archivedAnswerKeys(props.rows, schemaFields.value).filter(
    k => k !== 'Menu Wishlist' && k !== 'Engraving Order' && (!isTimeSlotProject.value || (k !== '__time_slots__' && k !== 'Access Valid For'))
  )
);

const dynamicFormFields = computed(() =>
  schemaFields.value.filter(
    f => f.identityRole !== 'name' && f.identityRole !== 'phone' && f.identityRole !== 'email'
  )
);

const allColumns = computed<Col[]>(() => {
  const cols: Col[] = [];

  // When live queue is active on project or submissions have queue numbers, show Queue No first (hidden on E-Pass-only tab)
  if (isLiveQueueProject.value && flowFilter.value !== 'pass') {
    cols.push({ key: 'queue_number', label: pick('Queue No', 'No. Antrean'), sortable: true, group: 'system' });
  }

  cols.push(
    { key: 'guest', label: pick('Guest', 'Tamu'), sortable: true, group: 'system' },
    { key: 'email', label: 'Email', sortable: true, group: 'system' },
    { key: 'phone', label: 'WhatsApp', group: 'system' },
    { key: 'access', label: pick('Pass ID', 'ID Tiket'), group: 'system' }
  );

  if (hasVipLine.value) {
    cols.push({ key: 'guest_type', label: pick('Line / Tier', 'Jalur / Tier'), sortable: true, group: 'system' });
  }

  if (props.showCampaignColumn) cols.push({ key: 'campaign', label: pick('Event', 'Acara'), sortable: true, group: 'system' });

  if (isLiveQueueProject.value && flowFilter.value !== 'pass' && props.rows.some(r => (Number(r.party_size) || 1) > 1)) {
    cols.push({ key: 'party_size', label: pick('Party Size', 'Jumlah Tamu'), sortable: true, group: 'system' });
  }

  // Editor-driven Form Field columns (always shown in exact design order, even at 0 rows)
  dynamicFormFields.value.forEach(f => {
    cols.push({
      key: f.key,
      label: f.label,
      sortable: true,
      custom: true,
      group: 'form',
      kind: f.kind,
      fieldDef: f
    });
  });

  // Archived/legacy form keys from older submissions not in current Editor schema
  archivedKeys.value.forEach(k => {
    cols.push({
      key: k,
      label: formatColumnLabel(k),
      sortable: true,
      custom: true,
      group: 'archived'
    });
  });

  // Auto-activated Booked Arrivals column whenever the campaign has a TimeSlotPicker widget or time-slot data
  if (isTimeSlotProject.value) {
    cols.push({ key: 'booked_arrivals', label: pick('Booked Arrivals', 'Jadwal Kunjungan'), sortable: true, group: 'system' });
  }

  // Auto-activated Menu Wishlist column whenever the campaign has a MenuCatalog widget or wishlist data
  if (isMenuCatalogProject.value) {
    cols.push({ key: 'menu_wishlist', label: pick('Menu Wishlist', 'Wishlist Menu'), sortable: true, group: 'system' });
  }

  // Auto-activated Engraving Order column whenever the campaign has an EngravingOrder widget or order data (hidden on E-Pass-only tab)
  if (isEngravingOrderProject.value && flowFilter.value !== 'pass') {
    cols.push({ key: 'engraving_order', label: pick('Engraving Order', 'Pesanan Ukir'), sortable: true, group: 'system' });
  }

  // Status and attendance timestamps
  cols.push(
    { key: 'status', label: 'Status', sortable: true, group: 'system' },
    { key: 'checked_in_at', label: pick('Check-In Time', 'Waktu Check-In'), sortable: true, group: 'system' },
    { key: 'checked_out_at', label: pick('Check-Out Time', 'Waktu Check-Out'), sortable: true, group: 'system' },
    { key: 'created_at', label: pick('Registered', 'Terdaftar'), sortable: true, group: 'system' }
  );
  return cols;
});

function formatColumnLabel(k: string): string {
  if (/^multiplechoice_/i.test(k) || /^(spot|session|spot\s*\/\s*session)$/i.test(k.trim())) return pick('Spot / Session', 'Sesi / Pilihan');
  if (/^fieldinput_/i.test(k)) return pick('Custom Field', 'Kolom Tambahan');
  return k.replace(/\*+$/g, '').trim() || k;
}

function getColDocuments(s: Submission, col: Col): DocumentAttachment[] {
  if (col.fieldDef) {
    return extractDocuments(resolveFieldValue(s, col.fieldDef));
  }
  return extractDocuments(s.form_data?.[col.key]);
}

function getColChoiceChips(s: Submission, col: Col): string[] {
  if (col.fieldDef) {
    return extractChoiceChips(resolveFieldValue(s, col.fieldDef));
  }
  return extractChoiceChips(s.form_data?.[col.key]);
}

function formatColumnCellText(s: Submission | null, col: Col): string {
  if (!s) return '';
  if (col.fieldDef) {
    return formatSchemaAnswer(s, col.fieldDef);
  }
  return formatCustomAnswer(s, col.key);
}

function formatCustomAnswer(s: Submission | null, key: string): string {
  if (!s) return '';
  const val = s.form_data?.[key];
  if (val !== undefined && val !== null && String(val).trim()) {
    const formatted = formatValue(val);
    if (formatted && formatted.trim() && formatted.trim() !== '—' && !formatted.includes('Single Day Admission')) {
      return formatted;
    }
  }
  const isLegacyAtmos = s.page_id === 'proj-1792652006255' || String(s.brand_slug || '').toLowerCase() === 'atmos';
  if (isLegacyAtmos) {
    const isSpotOrSession =
      /multiplechoice|book\s*your\s*spot|spot|session/i.test(key) ||
      /spot\s*\/\s*session/i.test(formatColumnLabel(key));

    if (isSpotOrSession) {
      const fallback =
        s.form_data?.['BOOK YOUR SPOT'] ||
        s.form_data?.['multiplechoice_1793178196321'] ||
        s.form_data?.['Access Valid For'] ||
        s.form_data?.['selected_sessions'] ||
        s.form_data?.['sessions'] ||
        s.form_data?.['Spot / Session'] ||
        s.form_data?.['SPOT / SESSION'] ||
        s.form_data?.['spot / session'];
      if (fallback) {
        const formatted = formatValue(fallback);
        if (formatted && formatted.trim() && formatted.trim() !== '—' && !formatted.includes('Single Day Admission')) {
          return formatted;
        }
      }
      return '5K RUN + RAFFLE ENTRIES';
    }
  }
  return '';
}

const DEFAULT_HIDDEN = ['email', 'party_size', 'created_at'];
function computedDefaultHidden(fields: FormFieldDef[] = schemaFields.value): string[] {
  const keys = [...DEFAULT_HIDDEN];
  for (const f of fields) {
    if (f.identityRole === 'first_name' || f.identityRole === 'last_name' || f.isDisclaimer) {
      keys.push(f.key);
    }
  }
  return keys;
}
function prefsStorageKey(pageId?: string): string {
  return pageId ? `hub_guest_table_prefs:${pageId}` : 'hub_guest_table_prefs';
}
function loadTablePrefs(pageId?: string) {
  try {
    const raw = localStorage.getItem(prefsStorageKey(pageId)) || localStorage.getItem('hub_guest_table_prefs') || '{}';
    const parsed = JSON.parse(raw);
    if (!parsed.v || parsed.v < 5) {
      return { hidden: computedDefaultHidden(), compact: !!parsed.compact, v: 5 };
    }
    return parsed;
  } catch {
    return { hidden: computedDefaultHidden(), compact: false, v: 5 };
  }
}

const initialPrefs = loadTablePrefs(props.pageId);
const hiddenColumns = ref<Set<string>>(new Set(initialPrefs.hidden ?? computedDefaultHidden()));
const explicitlyShownColumns = ref<Set<string>>(new Set(Array.isArray(initialPrefs.shown) ? initialPrefs.shown : []));
const compact = ref<boolean>(!!initialPrefs.compact);
const isColumnsOpen = ref(false);
const columnsMenuRef = ref<HTMLElement | null>(null);

watch(() => props.pageId, (nextId) => {
  const prefs = loadTablePrefs(nextId);
  hiddenColumns.value = new Set(prefs.hidden ?? computedDefaultHidden());
  explicitlyShownColumns.value = new Set(Array.isArray(prefs.shown) ? prefs.shown : []);
  compact.value = !!prefs.compact;
  dateFilter.value = 'all';
  lineFilter.value = 'all';
  isCalendarOpen.value = false;
  fieldFilters.value = {};
  uploadFilter.value = 'all';
});

watch(
  schemaFields,
  (fields) => {
    const next = new Set(hiddenColumns.value);
    let changed = false;
    for (const f of fields) {
      if ((f.identityRole === 'first_name' || f.identityRole === 'last_name' || f.isDisclaimer) && !explicitlyShownColumns.value.has(f.key)) {
        if (!next.has(f.key)) {
          next.add(f.key);
          changed = true;
        }
      }
    }
    if (changed) hiddenColumns.value = next;
  },
  { immediate: true }
);

watch([hiddenColumns, explicitlyShownColumns, compact], () => {
  try {
    localStorage.setItem(prefsStorageKey(props.pageId), JSON.stringify({
      hidden: [...hiddenColumns.value],
      shown: [...explicitlyShownColumns.value],
      compact: compact.value,
      v: 5
    }));
  } catch { /* ignore */ }
}, { deep: true });

function resetColumnPrefs() {
  explicitlyShownColumns.value = new Set();
  hiddenColumns.value = new Set(computedDefaultHidden());
}

const toggleableColumns = computed(() => allColumns.value.filter(c => c.key !== 'guest'));
const formToggleColumns = computed(() => toggleableColumns.value.filter(c => c.group === 'form'));
const systemToggleColumns = computed(() => toggleableColumns.value.filter(c => c.group === 'system'));
const archivedToggleColumns = computed(() => toggleableColumns.value.filter(c => c.group === 'archived'));
const visibleColumns = computed(() => allColumns.value.filter(c => !hiddenColumns.value.has(c.key)));

function toggleColumn(key: string) {
  const nextHidden = new Set(hiddenColumns.value);
  const nextShown = new Set(explicitlyShownColumns.value);
  if (nextHidden.has(key)) {
    nextHidden.delete(key);
    nextShown.add(key);
  } else {
    nextHidden.add(key);
    nextShown.delete(key);
  }
  hiddenColumns.value = nextHidden;
  explicitlyShownColumns.value = nextShown;
}

const rowPad = computed(() => (compact.value ? 'py-1.5' : 'py-2.5'));

/* ---------- Sorting ---------- */
const sortKey = ref<string>('created_at');
const sortDir = ref<'asc' | 'desc'>('desc');

function toggleSort(key: string) {
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortKey.value = key;
    sortDir.value = key === 'created_at' || key === 'checked_in_at' || key === 'checked_out_at' ? 'desc' : 'asc';
  }
}

function sortValue(s: Submission, key: string): string | number {
  switch (key) {
    case 'queue_number': return Number(s.queue_number) || 999999;
    case 'party_size': return Number(s.party_size) || 1;
    case 'booked_arrivals': {
      const slots = extractGuestTimeSlots(s);
      return slots.length ? slots[0].optionId : '';
    }
    case 'menu_wishlist': return guestWishlistTotalQty(s);
    case 'engraving_order': return formatGuestEngravingTextCell(s).toLowerCase();
    case 'engraving_text': return formatGuestEngravingTextCell(s).toLowerCase();
    case 'engraving_font': return formatGuestEngravingFontCell(s).toLowerCase();
    case 'guest': return guestName(s).toLowerCase();
    case 'guest_type': return isVipGuest(s) ? `0_${guestLineLabel(s, customVipLabel.value).toLowerCase()}` : '1_public';
    case 'campaign': return props.campaignTitle(s.page_id).toLowerCase();
    case 'status': return STATUS_OPTIONS.findIndex(o => o.value === normalizeStatus(s.status));
    case 'checked_in_at': return s.checked_in_at ? new Date(s.checked_in_at).getTime() : 0;
    case 'checked_out_at': return s.checked_out_at ? new Date(s.checked_out_at).getTime() : 0;
    case 'created_at': return new Date(s.created_at).getTime();
    case 'email': return guestEmail(s).toLowerCase();
    default: {
      const col = allColumns.value.find(c => c.key === key);
      const v = col ? formatColumnCellText(s, col) : (formatCustomAnswer(s, key) || formatValue(s.form_data?.[key]));
      const n = Number(v);
      return v !== '' && !isNaN(n) ? n : v.toLowerCase();
    }
  }
}

const sortedRows = computed(() => {
  const dir = sortDir.value === 'asc' ? 1 : -1;
  const key = sortKey.value;
  return [...filteredRows.value].sort((a, b) => {
    const va = sortValue(a, key);
    const vb = sortValue(b, key);
    if (va < vb) return -1 * dir;
    if (va > vb) return 1 * dir;
    return 0;
  });
});

const renderLimit = ref(150);
const pagedRows = computed(() => sortedRows.value.slice(0, renderLimit.value));
watch([search, statusFilter, checkFilter, lineFilter, duplicatesOnly, dateFilter, fieldFilters, uploadFilter], () => (renderLimit.value = 150));

/* ---------- Selection ---------- */
const selected = ref<Set<string>>(new Set());
let lastClickedIndex = -1;

const selectedRows = computed(() => props.rows.filter(r => selected.value.has(r.id)));
const allVisibleSelected = computed(() => sortedRows.value.length > 0 && sortedRows.value.every(r => selected.value.has(r.id)));
const someVisibleSelected = computed(() => sortedRows.value.some(r => selected.value.has(r.id)));

function toggleSelectAll() {
  const next = new Set(selected.value);
  if (allVisibleSelected.value) sortedRows.value.forEach(r => next.delete(r.id));
  else sortedRows.value.forEach(r => next.add(r.id));
  selected.value = next;
}

function toggleRow(id: string, idx: number, e: MouseEvent) {
  const next = new Set(selected.value);
  if (e.shiftKey && lastClickedIndex >= 0) {
    const [a, b] = [Math.min(lastClickedIndex, idx), Math.max(lastClickedIndex, idx)];
    const shouldSelect = !next.has(id);
    pagedRows.value.slice(a, b + 1).forEach(r => (shouldSelect ? next.add(r.id) : next.delete(r.id)));
  } else {
    next.has(id) ? next.delete(id) : next.add(id);
  }
  lastClickedIndex = idx;
  selected.value = next;
}

// Drop selections that no longer exist (deleted / campaign switched)
watch(() => props.rows, rows => {
  const ids = new Set(rows.map(r => r.id));
  const next = new Set([...selected.value].filter(id => ids.has(id)));
  if (next.size !== selected.value.size) selected.value = next;
});

/* ---------- Inline status menu ---------- */
const statusMenu = ref<{ id: string; x: number; y: number } | null>(null);
const statusMenuRef = ref<HTMLElement | null>(null);
const statusMenuRowStatus = computed(() => {
  const r = props.rows.find(x => x.id === statusMenu.value?.id);
  return r ? normalizeStatus(r.status) : null;
});

function openStatusMenu(id: string, e: MouseEvent) {
  if (props.readOnly) {
    emit('toast', pick('View-only access: ask the owner for Editor access to update guests.', 'Akses hanya lihat: minta akses Editor ke pemilik acara untuk mengubah data tamu.'));
    return;
  }
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const menuH = 200;
  const y = rect.bottom + menuH > window.innerHeight ? rect.top - menuH - 6 : rect.bottom + 6;
  statusMenu.value = { id, x: Math.min(rect.left, window.innerWidth - 200), y };
}

/* ---------- Mutations ---------- */
async function applyStatus(ids: string[], status: GuestStatus) {
  statusMenu.value = null;
  if (props.readOnly) {
    emit('toast', pick('View-only access: cannot change guest status.', 'Akses hanya lihat: status tamu tidak bisa diubah.'));
    return;
  }
  if (!ids.length) return;
  // Optimistic: reflect instantly, roll back on failure
  const previous = props.rows.filter(r => ids.includes(r.id));
  const approvalEmailIds = new Set(
    previous
      .filter(r => normalizeStatus(r.status) === 'pending' || (!r.ticket_emailed_at && (status === 'winner' || status === 'confirmed')))
      .map(r => r.id)
  );
  emit('updated', previous.map(r => ({ ...r, status })));
  try {
    let updated: Submission[];
    try {
      updated = ids.length === 1
        ? [await patchSubmission(ids[0], { status })].filter(Boolean) as Submission[]
        : await bulkSetStatus(ids, status);
    } catch (capErr: any) {
      if (capErr?.code === 'capacity_exceeded' && capErr?.data?.canForce) {
        emit('updated', previous);
        const override = await glassConfirm({
          title: pick('Spot Limit Reached', 'Kuota Sudah Penuh'),
          message: pick(
            '{reason} Approve anyway even though spots are full?',
            '{reason} Tetap setujui tamu ini meski kuota sudah penuh?',
            { reason: capErr.message }
          ),
          confirmLabel: pick('Approve Anyway', 'Tetap Setujui'),
          cancelLabel: pick('Cancel', 'Batal')
        });
        if (!override) return;
        emit('updated', previous.map(r => ({ ...r, status })));
        updated = ids.length === 1
          ? [await patchSubmission(ids[0], { status, force: true })].filter(Boolean) as Submission[]
          : await bulkSetStatus(ids, status, true);
      } else {
        throw capErr;
      }
    }
    if (updated.length) emit('updated', updated);
    emit(
      'toast',
      ids.length === 1
        ? pick('Marked as {status}.', 'Status diubah ke {status}.', { status: localizedStatusLabel(status) })
        : pick('{count} guests marked as {status}.', '{count} tamu diubah ke {status}.', { count: ids.length, status: localizedStatusLabel(status) })
    );
    if (ids.length > 1) selected.value = new Set();

    // When approving pending applicants or selecting winners who haven't received their QR pass yet,
    // offer one-click Pass Email + QR PDF send right away
    if ((status === 'confirmed' || status === 'winner') && approvalEmailIds.size > 0) {
      const approvedRows = (updated.length ? updated : previous.map(r => ({ ...r, status })))
        .filter(r => approvalEmailIds.has(r.id) && ticketSender.eligibility(r, false).ok);
      if (approvedRows.length > 0) {
        const who = status === 'winner'
          ? pick('{count} selected {unit}', '{count} tamu terpilih', { count: approvedRows.length, unit: approvedRows.length === 1 ? 'guest' : 'guests' })
          : pick('{count} approved {unit}', '{count} tamu yang disetujui', { count: approvedRows.length, unit: approvedRows.length === 1 ? 'guest' : 'guests' });
        const sendNow = props.approvalDispatchMode === 'auto'
          ? true
          : await glassConfirm({
              title: pick('Send pass email to {who}?', 'Kirim email tiket ke {who}?', { who }),
              message: pick(
                'Their status is now {status}. Send their QR pass PDF via email now?',
                'Status mereka sekarang {status}. Kirim email berisi tiket PDF & kode QR sekarang?',
                { status: localizedStatusLabel(status) }
              ),
              confirmLabel: pick('Send Pass Now', 'Kirim Tiket Sekarang'),
              cancelLabel: pick('Later', 'Nanti Saja')
            });
        if (sendNow) {
          if (props.approvalDispatchMode === 'auto') {
            emit('toast', pick('Sending QR pass to {who}…', 'Mengirim tiket QR ke {who}…', { who }));
          }
          const stamp = new Date().toISOString();
          const result = await ticketSender.run(approvedRows, id => {
            const row = props.rows.find(r => r.id === id);
            if (row) emit('updated', [{ ...row, status, ticket_emailed_at: stamp }]);
          }, { force: false });
          const parts = [pick('{sent} sent', '{sent} terkirim', { sent: result.sent })];
          if (result.failed) parts.push(pick('{failed} failed', '{failed} gagal', { failed: result.failed }));
          if (result.skipped) parts.push(pick('{skipped} skipped', '{skipped} dilewati', { skipped: result.skipped }));
          emit('toast', `${pick('Passes', 'Tiket')}: ${parts.join(', ')}.`);
        }
      }
    }
  } catch (err: any) {
    emit('updated', previous);
    emit('toast', pick('Could not update status: {reason}', 'Gagal mengubah status: {reason}', { reason: err?.message || pick('network error', 'gangguan jaringan') }));
  }
}

/* ---------- Ticket emails ---------- */
const ticketSender = useTicketSender();

async function sendTickets(rows: Submission[], resend = false) {
  if (props.readOnly) {
    emit('toast', pick('View-only access: cannot send passes.', 'Akses hanya lihat: tidak bisa mengirim tiket.'));
    return;
  }
  if (!rows.length) return;
  // Resend: the guest asked for it again (lost it, never saw it), so "already sent" no longer skips them.
  const checks = rows.map(r => ticketSender.eligibility(r, resend));
  const eligible = rows.filter((_, i) => checks[i].ok);
  const count = (why: string) => checks.filter(c => !c.ok && (c as any).why === why).length;
  if (!eligible.length) {
    emit('toast', pick(
      'No guests eligible to send: {sent} already got their pass, {status} are not confirmed, {email} have no email.',
      'Tidak ada tamu yang bisa dikirimi tiket: {sent} sudah menerima tiket, {status} belum terkonfirmasi, {email} belum punya email.',
      { sent: count('sent'), status: count('status'), email: count('email') }
    ));
    return;
  }
  const again = resend ? eligible.filter(r => r.ticket_emailed_at).length : 0;
  const notes = [
    again ? pick('{count} of them already received it and will get a fresh copy.', '{count} di antaranya sudah pernah menerima tiket dan akan dikirimi ulang.', { count: again }) : '',
    count('sent') ? pick('{count} already received their pass and will be skipped.', '{count} sudah menerima tiket dan akan dilewati.', { count: count('sent') }) : '',
    count('status') ? pick('{count} are on the waitlist or declined and will be skipped.', '{count} masuk daftar tunggu atau ditolak dan akan dilewati.', { count: count('status') }) : '',
    count('email') ? pick('{count} have no email and will be skipped.', '{count} belum memiliki email dan akan dilewati.', { count: count('email') }) : '',
    count('design') ? pick('{count} belong to an event without a Ticket page and will be skipped.', '{count} berasal dari acara tanpa halaman Tiket dan akan dilewati.', { count: count('design') }) : ''
  ].filter(Boolean).join(' ');
  const who = pick('{count} {unit}', '{count} tamu', { count: eligible.length, unit: eligible.length === 1 ? 'guest' : 'guests' });
  const ok = await glassConfirm({
    title: resend
      ? pick('Resend pass to {who}?', 'Kirim ulang tiket ke {who}?', { who })
      : pick('Send pass to {who}?', 'Kirim tiket ke {who}?', { who }),
    message: `${pick(
      'Each guest will receive an email with their QR pass PDF. Files are generated one by one in this browser, so please keep this tab open until it finishes.',
      'Setiap tamu akan menerima email berisi tiket PDF & kode QR mereka. File dibuat satu per satu di browser ini, jadi biarkan tab tetap terbuka sampai selesai.'
    )} ${notes}`.trim(),
    confirmLabel: resend ? pick('Resend Passes', 'Kirim Ulang Tiket') : pick('Send Passes', 'Kirim Tiket'),
    cancelLabel: pick('Cancel', 'Batal')
  });
  if (!ok) return;
  selected.value = new Set();
  const stamp = new Date().toISOString();
  const result = await ticketSender.run(eligible, id => {
    const row = props.rows.find(r => r.id === id);
    if (row) emit('updated', [{ ...row, ticket_emailed_at: stamp }]);
  }, { force: resend });
  const parts = [pick('{sent} sent', '{sent} terkirim', { sent: result.sent })];
  if (result.failed) parts.push(pick('{failed} failed', '{failed} gagal', { failed: result.failed }));
  if (result.skipped) parts.push(pick('{skipped} skipped', '{skipped} dilewati', { skipped: result.skipped }));
  emit('toast', `${pick('Passes', 'Tiket')}: ${parts.join(', ')}.`);
}

async function toggleCheckIn(s: Submission) {
  if (props.readOnly) {
    emit('toast', pick('View-only access: cannot update check-in.', 'Akses hanya lihat: status check-in tidak bisa diubah.'));
    return;
  }
  const checkIn = !s.checked_in_at;
  emit('updated', [{ ...s, checked_in_at: checkIn ? new Date().toISOString() : null, checked_out_at: null }]);
  try {
    const updated = await patchSubmission(s.id, { checked_in: checkIn, operator: 'Studio' });
    if (updated) emit('updated', [updated]);
    emit('toast', checkIn
      ? pick('{name} checked in.', '{name} sudah check-in.', { name: guestName(s) })
      : pick('Check-in undone for {name}.', 'Check-in {name} dibatalkan.', { name: guestName(s) })
    );
  } catch (err: any) {
    emit('updated', [s]);
    emit('toast', pick('Could not update check-in: {reason}', 'Gagal memperbarui check-in: {reason}', { reason: err?.message || pick('network error', 'gangguan jaringan') }));
  }
}

async function toggleCheckOut(s: Submission) {
  if (props.readOnly) {
    emit('toast', pick('View-only access: cannot update check-out.', 'Akses hanya lihat: status check-out tidak bisa diubah.'));
    return;
  }
  const isCheckedOut = !!(s.checked_out_at && (!s.checked_in_at || new Date(s.checked_out_at) >= new Date(s.checked_in_at)));
  const newOut = !isCheckedOut;
  emit('updated', [{ ...s, checked_out_at: newOut ? new Date().toISOString() : null }]);
  try {
    const updated = await patchSubmission(s.id, { checked_out: newOut, operator: 'Studio' });
    if (updated) emit('updated', [updated]);
    emit('toast', newOut
      ? pick('{name} checked out.', '{name} sudah check-out.', { name: guestName(s) })
      : pick('Check-out undone for {name}.', 'Check-out {name} dibatalkan.', { name: guestName(s) })
    );
  } catch (err: any) {
    emit('updated', [s]);
    emit('toast', pick('Could not update check-out: {reason}', 'Gagal memperbarui check-out: {reason}', { reason: err?.message || pick('network error', 'gangguan jaringan') }));
  }
}

async function setServiceStage(s: Submission, stage: 'engraving' | 'ready_pickup') {
  if (props.readOnly) {
    emit('toast', pick('View-only access: cannot update pickup status.', 'Akses hanya lihat: status pengambilan tidak bisa diubah.'));
    return;
  }
  emit('updated', [{ ...s, checked_in_at: s.checked_in_at || new Date().toISOString(), checked_out_at: null, queue_status: stage }]);
  try {
    const updated = await patchSubmission(s.id, { queue_status: stage, operator: 'Studio' });
    if (updated) emit('updated', [updated]);
    emit('toast', stage === 'ready_pickup'
      ? pick('{name} marked Ready for Pickup — notification sent.', '{name} ditandai Siap Diambil — notifikasi terkirim.', { name: guestName(s) })
      : pick('{name} moved to Now Engraving.', '{name} dipindahkan ke Sedang Diukir.', { name: guestName(s) })
    );
  } catch (err: any) {
    emit('updated', [s]);
    emit('toast', pick('Could not update status: {reason}', 'Gagal memperbarui status: {reason}', { reason: err?.message || pick('network error', 'gangguan jaringan') }));
  }
}

async function markReadyForPickup(s: Submission) {
  return setServiceStage(s, 'ready_pickup');
}

async function deleteRows(ids: string[]) {
  if (props.readOnly) {
    emit('toast', pick('View-only access: cannot delete guests.', 'Akses hanya lihat: tamu tidak bisa dihapus.'));
    return;
  }
  if (!ids.length) return;
  const label = ids.length === 1
    ? guestName(props.rows.find(r => r.id === ids[0])!)
    : pick('{count} guests', '{count} tamu', { count: ids.length });
  if (!(await glassConfirm({
    title: pick('Delete {label}?', 'Hapus {label}?', { label }),
    message: pick(
      'This permanently removes them from your guest list and cannot be undone.',
      'Data tamu ini akan dihapus permanen dari daftar tamu dan tidak bisa dikembalikan.'
    ),
    confirmLabel: pick('Delete', 'Hapus'),
    cancelLabel: pick('Cancel', 'Batal'),
    danger: true
  }))) return;
  try {
    const removed = await bulkDelete(ids);
    emit('removed', removed);
    if (drawerId.value && removed.includes(drawerId.value)) drawerId.value = null;
    selected.value = new Set([...selected.value].filter(id => !removed.includes(id)));
    emit(
      'toast',
      removed.length === ids.length
        ? pick('Deleted {label}.', '{label} berhasil dihapus.', { label })
        : pick('Deleted {done} of {total} — the rest could not be removed.', 'Terhapus {done} dari {total} — sisanya gagal dihapus.', { done: removed.length, total: ids.length })
    );
  } catch (err: any) {
    emit('toast', pick('Could not delete: {reason}', 'Gagal menghapus: {reason}', { reason: err?.message || pick('network error', 'gangguan jaringan') }));
  }
}

function exportCsv(rows: Submission[]) {
  if (!rows.length) {
    emit('toast', pick('Nothing to export.', 'Tidak ada data untuk diunduh.'));
    return;
  }
  const flowSlug = flowFilter.value === 'queue' ? '-live-queue' : (flowFilter.value === 'pass' ? '-epass' : '');
  const slotSlug = slotFilter.value !== 'all' ? `-${slotFilter.value.replace(/[^0-9]+/g, '-')}` : '';
  const stamp = (dateFilter.value !== 'all' ? dateFilter.value : new Date().toISOString().slice(0, 10)) + flowSlug + slotSlug;
  const exportCols = allColumns.value
    .filter(c => c.group === 'form' || c.group === 'archived' || c.key === 'booked_arrivals' || c.key === 'menu_wishlist' || c.key === 'engraving_order')
    .flatMap(c => {
      if (c.key === 'booked_arrivals') {
        return [{
          key: 'booked_arrivals',
          label: pick('Booked Arrivals', 'Jadwal Kunjungan'),
          getValue: (s: Submission) => formatGuestTimeSlotsExport(s)
        }];
      }
      if (c.key === 'engraving_order') {
        return [
          { key: 'engraving_text', label: pick('Engraving Text', 'Teks Ukir'), getValue: (s: Submission) => formatGuestEngravingTextCell(s) },
          { key: 'engraving_font', label: pick('Engraving Font', 'Font Ukir'), getValue: (s: Submission) => formatGuestEngravingFontCell(s) }
        ];
      }
      return [{
        key: c.key,
        label: c.label,
        getValue: (s: Submission) => c.key === 'menu_wishlist'
          ? formatGuestWishlistSummary(s)
          : formatColumnCellText(s, c)
      }];
    });
  downloadText(`707-guests-${props.exportName}-${stamp}.csv`, buildCsv(rows, exportCols, props.campaignTitle));
  emit('toast', pick('Exported {count} {unit} to CSV.', '{count} tamu berhasil diunduh ke CSV.', {
    count: rows.length,
    unit: rows.length === 1 ? 'guest' : 'guests'
  }));
}

/* ---------- Drawer & Document Preview Lightbox ---------- */
const docPreview = ref<{ docs: DocumentAttachment[]; index: number; title: string } | null>(null);
function openDocPreview(docs: DocumentAttachment[], index = 0, title = pick('Document Preview', 'Pratinjau Dokumen')) {
  if (!docs.length) return;
  docPreview.value = { docs, index, title };
}

const drawerId = ref<string | null>(null);
const drawerRow = computed(() => props.rows.find(r => r.id === drawerId.value) || null);
const drawerIndex = computed(() => sortedRows.value.findIndex(r => r.id === drawerId.value));
const drawerWishlistItems = computed(() => parseGuestWishlist(drawerRow.value));
const drawerEngravingItems = computed(() => parseGuestEngraving(drawerRow.value));
const drawerBookedArrivals = computed(() => groupGuestTimeSlots(drawerRow.value));
const drawerBookedArrivalsTotal = computed(() =>
  drawerBookedArrivals.value.reduce((acc, g) => acc + g.slots.length, 0)
);

const drawerFieldItems = computed(() => {
  const row = drawerRow.value;
  if (!row) return [];

  const items: Array<{ key: string; label: string; docs: DocumentAttachment[]; chips: string[]; text: string }> = [];
  const seenLabels = new Set<string>();

  // 1. Non-identity custom fields from the Editor schema that this guest actually answered
  for (const f of schemaFields.value) {
    if (
      f.identityRole === 'name' ||
      f.identityRole === 'email' ||
      f.identityRole === 'phone' ||
      f.identityRole === 'first_name' ||
      f.identityRole === 'last_name'
    ) {
      continue;
    }
    const raw = resolveFieldValue(row, f);
    const docs = extractDocuments(raw);
    const chips = !docs.length && (f.kind === 'choice' || f.kind === 'select') ? extractChoiceChips(raw) : [];
    const text = formatSchemaAnswer(row, f).trim();
    if (!docs.length && !chips.length && (!text || text === '—')) continue;
    const normLabel = normalizeFieldKey(f.label);
    if (seenLabels.has(normLabel)) continue;
    seenLabels.add(normLabel);
    items.push({ key: f.key, label: f.label, docs, chips, text });
  }

  // 2. Any non-empty archived / legacy form_data keys present on this row
  const own = Object.keys(row.form_data || {});
  const archivedForRow = customFieldKeys([row]).filter(k => own.includes(k) && archivedKeys.value.includes(k));
  for (const k of archivedForRow) {
    const raw = row.form_data?.[k];
    const docs = extractDocuments(raw);
    const text = formatCustomAnswer(row, k).trim();
    if (!docs.length && (!text || text === '—')) continue;
    const label = formatColumnLabel(k);
    const normLabel = normalizeFieldKey(label);
    if (seenLabels.has(normLabel)) continue;
    seenLabels.add(normLabel);
    items.push({
      key: `arch:${k}`,
      label,
      docs,
      chips: [],
      text
    });
  }

  return items;
});

function openDrawer(id: string) {
  statusMenu.value = null;
  drawerId.value = id;
}

function stepDrawer(delta: number) {
  const next = sortedRows.value[drawerIndex.value + delta];
  if (next) drawerId.value = next.id;
}

/* ---------- Misc ---------- */
function whatsappLink(phone: string): string {
  const norm = normalizeWhatsAppNumber(phone);
  return `https://wa.me/${norm}`;
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    emit('toast', pick('Pass ID copied.', 'ID tiket disalin.'));
  } catch {
    emit('toast', text);
  }
}

function handleEscape() {
  if (docPreview.value) docPreview.value = null;
  else if (isCalendarOpen.value) isCalendarOpen.value = false;
  else if (isColumnsOpen.value) isColumnsOpen.value = false;
  else if (statusMenu.value) statusMenu.value = null;
  else if (drawerId.value) drawerId.value = null;
  else if (selected.value.size) selected.value = new Set();
}

function handleKeydown(e: KeyboardEvent) {
  const target = e.target as HTMLElement;
  const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
  if (e.key === '/' && !typing) {
    e.preventDefault();
    searchRef.value?.focus();
  } else if (e.key === 'Escape') {
    if (typing) (target as HTMLInputElement).blur();
    handleEscape();
  } else if (drawerId.value && !typing && (e.key === 'ArrowDown' || e.key === 'j')) {
    e.preventDefault();
    stepDrawer(1);
  } else if (drawerId.value && !typing && (e.key === 'ArrowUp' || e.key === 'k')) {
    e.preventDefault();
    stepDrawer(-1);
  }
}

function handleDocClick(e: MouseEvent) {
  const t = e.target as Node;
  if (statusMenu.value && statusMenuRef.value && !statusMenuRef.value.contains(t)) statusMenu.value = null;
  if (isColumnsOpen.value && columnsMenuRef.value && !columnsMenuRef.value.contains(t)) isColumnsOpen.value = false;
  if (isCalendarOpen.value && calendarMenuRef.value && !calendarMenuRef.value.contains(t)) isCalendarOpen.value = false;
}

function closeFloating() {
  statusMenu.value = null;
}

/* ---------- Smart Scroll-Up Sticky Table Header ---------- */
const tableRef = ref<HTMLTableElement | null>(null);
const tableContainerRef = ref<HTMLElement | null>(null);
const tableScrollRef = ref<HTMLElement | null>(null);
const floatingScrollRef = ref<HTMLElement | null>(null);
const showStickyHeader = ref(false);
const colWidths = ref<number[]>([]);
const tableWidth = ref<number>(0);
const navBottom = ref<number>(92);
const tableContainerRect = ref<{ left: number; width: number }>({ left: 24, width: 1000 });

function updateNavBottom() {
  const nav = document.getElementById('hub-workspace-nav');
  if (nav) {
    const r = nav.getBoundingClientRect();
    if (r.bottom > 0) {
      navBottom.value = Math.round(r.bottom);
      return;
    }
  }
  navBottom.value = 92;
}

function updateTableContainerRect() {
  if (tableContainerRef.value) {
    const r = tableContainerRef.value.getBoundingClientRect();
    tableContainerRect.value = {
      left: Math.round(r.left),
      width: Math.round(r.width)
    };
  }
}

function getColStyle(idx: number) {
  const w = colWidths.value[idx];
  if (!w) return undefined;
  return {
    width: `${w}px`,
    minWidth: `${w}px`,
    maxWidth: `${w}px`,
    boxSizing: 'border-box' as const
  };
}

function measureColumns() {
  if (!tableRef.value) return;
  const ths = tableRef.value.querySelectorAll('thead tr th');
  if (!ths || !ths.length) return;
  const widths: number[] = [];
  ths.forEach(th => {
    widths.push((th as HTMLElement).getBoundingClientRect().width);
  });
  colWidths.value = widths;
  tableWidth.value = tableRef.value.getBoundingClientRect().width;
  updateTableContainerRect();
}

let isSyncingScroll = false;
function onMainTableScroll() {
  if (isSyncingScroll) return;
  if (tableScrollRef.value && floatingScrollRef.value) {
    isSyncingScroll = true;
    floatingScrollRef.value.scrollLeft = tableScrollRef.value.scrollLeft;
    requestAnimationFrame(() => {
      isSyncingScroll = false;
    });
  }
}

function onFloatingScroll() {
  if (isSyncingScroll) return;
  if (tableScrollRef.value && floatingScrollRef.value) {
    isSyncingScroll = true;
    tableScrollRef.value.scrollLeft = floatingScrollRef.value.scrollLeft;
    requestAnimationFrame(() => {
      isSyncingScroll = false;
    });
  }
}

function getScrollTop(): number {
  const hubRoot = document.querySelector('.hub-root') as HTMLElement | null;
  if (hubRoot) return hubRoot.scrollTop;
  return window.scrollY || document.documentElement.scrollTop || 0;
}

let resizeObserver: ResizeObserver | null = null;
let lastScrollTop = 0;
const SCROLL_THRESHOLD = 4;

function handleScroll(e?: Event) {
  closeFloating();

  // Ignore horizontal scroll events from the table itself
  if (e && (e.target === tableScrollRef.value || e.target === floatingScrollRef.value)) {
    return;
  }

  if (!tableRef.value) return;

  updateNavBottom();
  updateTableContainerRect();

  const currentScrollTop = getScrollTop();
  const tableRect = tableRef.value.getBoundingClientRect();

  // Boundary 1: If table's natural header is still visible below the sticky nav bar
  if (tableRect.top >= navBottom.value - 6) {
    showStickyHeader.value = false;
    lastScrollTop = currentScrollTop;
    return;
  }

  // Boundary 2: If user scrolled completely past the table
  if (tableRect.bottom <= navBottom.value + 40) {
    showStickyHeader.value = false;
    lastScrollTop = currentScrollTop;
    return;
  }

  // Custom behavior: Reveal header when scrolling UP, hide when scrolling DOWN
  const delta = currentScrollTop - lastScrollTop;
  if (Math.abs(delta) >= SCROLL_THRESHOLD) {
    if (delta < 0) {
      // User is scrolling UP -> reveal sticky header!
      if (!showStickyHeader.value) {
        measureColumns();
        if (tableScrollRef.value && floatingScrollRef.value) {
          floatingScrollRef.value.scrollLeft = tableScrollRef.value.scrollLeft;
        }
      }
      showStickyHeader.value = true;
    } else {
      // User is scrolling DOWN -> hide sticky header!
      showStickyHeader.value = false;
    }
    lastScrollTop = currentScrollTop;
  }
}

function onWindowResize() {
  updateNavBottom();
  updateTableContainerRect();
  measureColumns();
}

watch(visibleColumns, () => {
  nextTick(() => {
    measureColumns();
  });
});

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  document.addEventListener('mousedown', handleDocClick);
  window.addEventListener('resize', onWindowResize);

  // Capture phase listener guarantees catching scroll on .hub-root or window
  window.addEventListener('scroll', handleScroll, { capture: true, passive: true });

  const hubRoot = document.querySelector('.hub-root');
  if (hubRoot) {
    hubRoot.addEventListener('scroll', handleScroll, { passive: true });
  }

  nextTick(() => {
    updateNavBottom();
    updateTableContainerRect();
    measureColumns();
    lastScrollTop = getScrollTop();

    if (typeof ResizeObserver !== 'undefined' && tableRef.value) {
      resizeObserver = new ResizeObserver(() => {
        measureColumns();
      });
      resizeObserver.observe(tableRef.value);
    }
  });
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  document.removeEventListener('mousedown', handleDocClick);
  window.removeEventListener('resize', onWindowResize);
  window.removeEventListener('scroll', handleScroll, { capture: true } as any);

  const hubRoot = document.querySelector('.hub-root');
  if (hubRoot) {
    hubRoot.removeEventListener('scroll', handleScroll);
  }

  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
});
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { scrollbar-width: none; }

.hub-check {
  appearance: none;
  width: 15px;
  height: 15px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.25);
  background: #fff;
  display: inline-grid;
  place-content: center;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease;
  vertical-align: middle;
}
.hub-check:checked,
.hub-check:indeterminate {
  background: #000;
  border-color: #000;
}
.hub-check:checked::after {
  content: '';
  width: 8px;
  height: 4.5px;
  border-left: 1.6px solid #fff;
  border-bottom: 1.6px solid #fff;
  transform: rotate(-45deg) translate(0.5px, -1px);
}
.hub-check:indeterminate::after {
  content: '';
  width: 7px;
  height: 1.6px;
  background: #fff;
  border-radius: 1px;
}

.hub-switch {
  width: 30px;
  height: 18px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.15);
  position: relative;
  cursor: pointer;
  transition: background 0.18s ease;
}
.hub-switch span {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.hub-switch.is-on { background: #0D72CB; }
.hub-switch.is-on span { transform: translateX(12px); }

.hub-table-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
.hub-table-scroll::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.12); border-radius: 8px; }

.hub-grid {
  background-image: linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px);
  background-size: 14px 14px;
}

.hub-pop-enter-active, .hub-pop-leave-active { transition: opacity 0.16s ease, transform 0.2s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
.hub-pop-enter-from, .hub-pop-leave-to { opacity: 0; transform: translateY(4px) scale(0.98); }

.hub-bar-enter-active, .hub-bar-leave-active { transition: opacity 0.2s ease, transform 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.15); }
.hub-bar-enter-from, .hub-bar-leave-to { opacity: 0; transform: translateY(24px); }

.hub-fade-enter-active, .hub-fade-leave-active { transition: opacity 0.2s ease; }
.hub-fade-enter-from, .hub-fade-leave-to { opacity: 0; }

.hub-drawer-enter-active, .hub-drawer-leave-active { transition: transform 0.34s cubic-bezier(0.2, 0.9, 0.25, 1); }
.hub-drawer-enter-from, .hub-drawer-leave-to { transform: translateX(100%); }
</style>
