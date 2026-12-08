<template>
  <Teleport to="body">
    <Transition name="hub-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[95] studio-glass-scrim flex items-center justify-center p-4 font-sans font-normal tracking-normal"
        @click.self="close"
      >
        <div
          class="studio-glass-modal w-full max-h-[88vh] overflow-hidden flex flex-col animate-apple-pop transition-[max-width] duration-200"
          :class="[
            workbook && modeTab === 'file' ? 'max-w-[780px]' : 'max-w-[540px]',
            isDark ? 'is-dark text-white' : 'text-[#111111]'
          ]"
        >
          <!-- Header -->
          <div
            class="px-5 py-4 border-b-[0.5px] flex items-center justify-between gap-3 shrink-0"
            :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
          >
            <div class="min-w-0">
              <h3 class="text-[15.5px] font-medium tracking-[-0.015em]">
                {{ isUpdateMode ? pick('Update Invited Database', 'Perbarui Database Undangan') : pick('Upload Invited List', 'Unggah Daftar Undangan') }}
              </h3>
              <p class="text-[11.5px] mt-0.5" :class="mutedClass">
                {{
                  isUpdateMode
                    ? pick('Drop your updated Excel or CSV to review exact changes before applying.', 'Unggah Excel atau CSV terbaru untuk memeriksa perubahan sebelum diterapkan.')
                    : pick('Upload a spreadsheet and choose the columns you want to import.', 'Unggah spreadsheet lalu pilih kolom data yang ingin diimpor.')
                }}
              </p>
            </div>
            <button
              type="button"
              @click="close"
              class="size-7 rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0"
              :class="isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/[0.06] text-[#525252]'"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Mode Switcher: Upload File vs Add One Guest -->
          <div class="px-5 pt-3.5 flex items-center justify-between gap-2 shrink-0">
            <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
              <button
                type="button"
                @click="modeTab = 'file'"
                class="studio-segmented-tab h-[28px] px-3 text-[11.5px] cursor-pointer"
                :class="[isDark ? 'is-dark' : '', modeTab === 'file' ? 'is-active' : '']"
              >
                {{ pick('Upload File', 'Unggah File') }}
              </button>
              <button
                type="button"
                @click="modeTab = 'single'"
                class="studio-segmented-tab h-[28px] px-3 text-[11.5px] cursor-pointer"
                :class="[isDark ? 'is-dark' : '', modeTab === 'single' ? 'is-active' : '']"
              >
                {{ pick('Add One Guest', 'Tambah Satu Tamu') }}
              </button>
            </div>

            <span v-if="isUpdateMode" class="text-[11px] tabular-nums" :class="mutedClass">
              {{ pick('{n} guests currently in database', '{n} tamu di database saat ini', { n: existingCount }) }}
            </span>
          </div>

          <!-- TAB 1: UPLOAD SPREADSHEET -->
          <template v-if="modeTab === 'file'">
            <div class="p-5 flex-1 min-h-0 overflow-y-auto flex flex-col gap-3.5">
              <!-- Dropzone (Expansive before file chosen, compact single row once loaded) -->
              <label
                class="rounded-[13px] border border-dashed flex items-center cursor-pointer transition-colors"
                :class="[
                  workbook ? 'px-3.5 py-2.5 gap-3 justify-between text-left' : 'p-6 flex-col justify-center text-center gap-2',
                  isDark
                    ? 'border-white/[0.16] bg-white/[0.025] hover:bg-white/[0.05]'
                    : 'border-black/15 bg-black/[0.015] hover:bg-black/[0.035]'
                ]"
                @dragover.prevent
                @drop.prevent="onDropFile"
              >
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv,.tsv,.txt"
                  class="sr-only"
                  @change="onFilePicked"
                />
                <div class="flex items-center gap-2.5 min-w-0" :class="workbook ? '' : 'flex-col'">
                  <div
                    class="size-8 rounded-[10px] flex items-center justify-center shrink-0"
                    :class="isDark ? 'bg-[#0D72CB]/20 text-[#76B8F1]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                  >
                    <FileSpreadsheet class="w-4 h-4" />
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span class="text-[12.5px] font-medium truncate">
                      {{ fileName ? fileName : pick('Drop an Excel or CSV file here, or click to choose', 'Tarik file Excel/CSV ke sini, atau klik untuk pilih') }}
                    </span>
                    <span class="text-[11px]" :class="mutedClass">
                      {{
                        workbook
                          ? (isRowFilterActive
                              ? pick('{kept} of {total} rows in “{sheet}” (filtered)', '{kept} dari {total} baris di “{sheet}” (difilter)', { kept: filteredRawRows.length, total: parsed?.rawRows.length ?? 0, sheet: activeSheet?.name || 'Sheet 1' })
                              : pick('{rows} rows in “{sheet}”', '{rows} baris di “{sheet}”', { rows: parsed?.rawRows.length ?? 0, sheet: activeSheet?.name || 'Sheet 1' }))
                          : pick('Supports .xlsx, .xls, and .csv — sheets & columns detected automatically', 'Mendukung .xlsx, .xls, dan .csv — sheet & kolom terdeteksi otomatis')
                      }}
                    </span>
                  </div>
                </div>
                <span
                  v-if="workbook"
                  class="text-[11px] font-medium px-2.5 py-1 rounded-full shrink-0"
                  :class="isDark ? 'bg-white/[0.08] text-white/80 hover:bg-white/[0.14]' : 'bg-black/[0.06] text-[#1d1d1f] hover:bg-black/[0.10]'"
                >
                  {{ pick('Replace', 'Ganti') }}
                </span>
              </label>

              <p v-if="parseError" class="text-[12px] text-rose-500">{{ parseError }}</p>

              <!-- Compact Source & Columns Toolbar (Replaces stacked boxes with one clean bar) -->
              <template v-if="workbook && workbook.sheets.length > 0">
                <div
                  class="rounded-[12px] border-[0.5px] px-3.5 py-2.5 flex flex-col gap-2.5"
                  :class="isDark ? 'bg-white/[0.025] border-white/10' : 'bg-black/[0.02] border-black/[0.08]'"
                >
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <div class="flex items-center gap-2 flex-wrap min-w-0">
                      <!-- Sheet Picker Dropdown (when workbook has multiple tabs) -->
                      <div v-if="workbook.sheets.length > 1" class="inline-flex items-center gap-1.5">
                        <span class="text-[11px]" :class="mutedClass">{{ pick('Sheet', 'Sheet') }}</span>
                        <select
                          :value="selectedSheetIndex"
                          @change="selectSheet(Number(($event.target as HTMLSelectElement).value))"
                          class="max-w-[200px]"
                          :class="compactSelectClass"
                        >
                          <option
                            v-for="(sheet, idx) in workbook.sheets"
                            :key="sheet.name + idx"
                            :value="idx"
                            class="text-black bg-white"
                          >
                            {{ sheet.name }} ({{ sheet.rowCount }})
                          </option>
                        </select>
                      </div>

                      <!-- Header Row Picker (compact) -->
                      <div class="inline-flex items-center gap-1.5">
                        <span class="text-[11px]" :class="mutedClass">{{ pick('Header', 'Header') }}</span>
                        <select
                          :value="selectedHeaderRowIndex"
                          @change="onHeaderRowChanged(Number(($event.target as HTMLSelectElement).value))"
                          class="max-w-[200px]"
                          :class="compactSelectClass"
                        >
                          <option
                            v-for="opt in headerRowOptions"
                            :key="opt.index"
                            :value="opt.index"
                            class="text-black bg-white"
                          >
                            {{ opt.label }}
                          </option>
                        </select>
                      </div>
                    </div>

                    <!-- Filter & Columns Toggle Buttons -->
                    <div v-if="parsed && parsed.headers.length > 0" class="flex items-center gap-1.5 shrink-0">
                      <button
                        v-if="filterableColumns.length > 0"
                        type="button"
                        @click="showRowFilter = !showRowFilter"
                        class="inline-flex items-center gap-1.5 text-[11.5px] font-medium px-2.5 py-1 rounded-full cursor-pointer transition-colors border-[0.5px]"
                        :class="isRowFilterActive
                          ? (isDark ? 'bg-[#0D72CB]/25 text-[#80C2F9] border-[#0D72CB]/45' : 'bg-[#0D72CB]/10 text-[#0D72CB] border-[#0D72CB]/30')
                          : showRowFilter
                            ? (isDark ? 'bg-white/12 text-white border-white/20' : 'bg-white text-[#111111] border-black/15 shadow-xs')
                            : (isDark ? 'bg-white/[0.04] text-white/75 border-white/10 hover:bg-white/[0.08]' : 'bg-white/80 text-[#3f3f46] border-black/[0.08] hover:bg-white')"
                      >
                        <Filter class="w-3 h-3 shrink-0" />
                        <span>
                          {{
                            isRowFilterActive
                              ? `${filterColumn}: ${filteredRawRows.length}`
                              : pick('Filter rows', 'Filter baris')
                          }}
                        </span>
                        <ChevronDown class="w-3 h-3 transition-transform" :class="showRowFilter ? 'rotate-180' : ''" />
                      </button>

                      <button
                        type="button"
                        @click="showColumnPicker = !showColumnPicker"
                        class="inline-flex items-center gap-1.5 text-[11.5px] font-medium px-2.5 py-1 rounded-full cursor-pointer transition-colors border-[0.5px]"
                        :class="showColumnPicker
                          ? (isDark ? 'bg-white/12 text-white border-white/20' : 'bg-white text-[#111111] border-black/15 shadow-xs')
                          : (isDark ? 'bg-white/[0.04] text-white/75 border-white/10 hover:bg-white/[0.08]' : 'bg-white/80 text-[#3f3f46] border-black/[0.08] hover:bg-white')"
                      >
                        <span>{{ pick('{a}/{b} columns', '{a}/{b} kolom', { a: selectedColumns.size, b: parsed.headers.length }) }}</span>
                        <ChevronDown class="w-3 h-3 transition-transform" :class="showColumnPicker ? 'rotate-180' : ''" />
                      </button>
                    </div>
                  </div>

                  <!-- Smart 1-Click Eligibility Filter Suggestion (e.g. Participant vs Non Participant) -->
                  <div
                    v-if="suggestedEligibilityFilter && !isRowFilterActive && !showRowFilter"
                    class="pt-2 border-t-[0.5px] flex items-center justify-between gap-2 flex-wrap"
                    :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
                  >
                    <span class="text-[11.5px]" :class="mutedClass">
                      {{
                        pick(
                          '“{col}” column includes {exc} {excLabel} rows.',
                          'Kolom “{col}” berisi {exc} baris {excLabel}.',
                          {
                            col: suggestedEligibilityFilter.column,
                            exc: suggestedEligibilityFilter.excludeCount,
                            excLabel: suggestedEligibilityFilter.excludeLabel
                          }
                        )
                      }}
                    </span>
                    <button
                      type="button"
                      @click="applySuggestedEligibilityFilter"
                      class="px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors border-[0.5px] shrink-0"
                      :class="isDark
                        ? 'bg-[#0D72CB]/22 text-[#80C2F9] border-[#0D72CB]/45 hover:bg-[#0D72CB]/32'
                        : 'bg-[#0D72CB]/10 text-[#0D72CB] border-[#0D72CB]/30 hover:bg-[#0D72CB]/15'"
                    >
                      {{
                        pick(
                          'Keep only {n} {label}',
                          'Hanya ambil {n} {label}',
                          {
                            n: suggestedEligibilityFilter.includeCount,
                            label: suggestedEligibilityFilter.includeLabel
                          }
                        )
                      }}
                    </button>
                  </div>

                  <!-- Expandable Row Filter Panel (Exclude Non-Participants / filter by any category column) -->
                  <div
                    v-if="showRowFilter && filterableColumns.length > 0"
                    class="pt-2 border-t-[0.5px] flex flex-col gap-2"
                    :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
                  >
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                      <div class="inline-flex items-center gap-2">
                        <span class="text-[11px]" :class="mutedClass">{{ pick('Filter by column', 'Filter berdasarkan kolom') }}</span>
                        <select
                          :value="filterColumn"
                          @change="onFilterColumnChange(($event.target as HTMLSelectElement).value)"
                          class="max-w-[200px]"
                          :class="compactSelectClass"
                        >
                          <option value="" class="text-black bg-white">
                            {{ pick('All rows (no filter)', 'Semua baris (tanpa filter)') }}
                          </option>
                          <option
                            v-for="fc in filterableColumns"
                            :key="fc.column"
                            :value="fc.column"
                            class="text-black bg-white"
                          >
                            {{ fc.column }} ({{ fc.values.length }})
                          </option>
                        </select>
                      </div>
                      <button
                        v-if="isRowFilterActive"
                        type="button"
                        @click="clearRowFilter"
                        class="text-[11px] font-medium text-[#0D72CB] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        {{ pick('Clear filter', 'Hapus filter') }}
                      </button>
                    </div>

                    <div v-if="activeFilterColumnMeta" class="flex flex-wrap gap-1.5">
                      <button
                        v-for="v in activeFilterColumnMeta.values"
                        :key="v.value"
                        type="button"
                        @click="toggleFilterValue(v.value)"
                        class="px-2.5 py-1 rounded-full text-[11.5px] font-medium cursor-pointer transition-all inline-flex items-center gap-1.5 border-[0.5px]"
                        :class="filterAllowedValues.has(v.value)
                          ? (isDark
                            ? 'bg-white text-[#111111] border-white'
                            : 'bg-[#111111] text-white border-[#111111]')
                          : (isDark
                            ? 'bg-white/[0.04] text-white/50 border-white/10 hover:text-white/85'
                            : 'bg-white text-[#737373] border-black/[0.10] hover:text-[#111111]')"
                      >
                        <Check v-if="filterAllowedValues.has(v.value)" class="w-3 h-3 stroke-[2.4] shrink-0" />
                        <span>{{ v.value }}</span>
                        <span class="text-[10.5px] opacity-65 tabular-nums">{{ v.count }}</span>
                      </button>
                    </div>
                  </div>

                  <!-- Expandable Column Picker (Open by default on initial import; collapsed by default on updates where existing columns auto-match) -->
                  <div
                    v-if="showColumnPicker && parsed && parsed.headers.length > 0"
                    class="pt-2 border-t-[0.5px] flex flex-col gap-2"
                    :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
                  >
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[11px]" :class="mutedClass">
                        {{
                          isUpdateMode
                            ? pick('Matched to your current database columns. Click any column to add or exclude it.', 'Otomatis dicocokkan dengan kolom database saat ini. Klik kolom untuk menambah atau melepas.')
                            : pick('Click any column to include or exclude it from import.', 'Klik kolom mana saja untuk memilih atau melepas dari impor.')
                        }}
                      </span>
                      <div class="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          @click="selectAllColumns"
                          class="text-[11px] font-medium text-[#0D72CB] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                        >
                          {{ pick('All', 'Semua') }}
                        </button>
                        <span class="opacity-25 text-[10px]">·</span>
                        <button
                          type="button"
                          @click="clearSelectedColumns"
                          class="text-[11px] font-medium hover:underline bg-transparent border-0 p-0 cursor-pointer"
                          :class="mutedClass"
                        >
                          {{ pick('None', 'Kosongkan') }}
                        </button>
                      </div>
                    </div>

                    <div class="flex flex-wrap gap-1.5">
                      <button
                        v-for="col in parsed.headers"
                        :key="col"
                        type="button"
                        @click="toggleColumn(col)"
                        class="px-2.5 py-1 rounded-full text-[11.5px] font-medium cursor-pointer transition-all inline-flex items-center gap-1.5 border-[0.5px]"
                        :class="selectedColumns.has(col)
                          ? (isDark
                            ? 'bg-white text-[#111111] border-white'
                            : 'bg-[#111111] text-white border-[#111111]')
                          : (isDark
                            ? 'bg-white/[0.04] text-white/50 border-white/10 hover:text-white/85'
                            : 'bg-white text-[#737373] border-black/[0.10] hover:text-[#111111]')"
                      >
                        <Check v-if="selectedColumns.has(col)" class="w-3 h-3 stroke-[2.4] shrink-0" />
                        <span>{{ col }}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </template>

              <!-- ============================================================ -->
              <!-- UPDATE MODE: CLEAN APPLE DIFF VIEW (No noisy KPI box clutter) -->
              <!-- ============================================================ -->
              <template v-if="isUpdateMode && parsed && parsed.rawRows.length > 0 && selectedHeaderList.length > 0">
                <div
                  class="rounded-[14px] border-[0.5px] overflow-hidden flex flex-col"
                  :class="isDark ? 'bg-white/[0.025] border-white/10' : 'bg-white border-black/[0.09]'"
                >
                  <!-- Clean Single-Row Summary Bar -->
                  <div
                    class="px-4 py-3 flex items-center justify-between gap-3 flex-wrap border-b-[0.5px]"
                    :class="isDark ? 'border-white/10 bg-white/[0.02]' : 'border-black/[0.06] bg-black/[0.015]'"
                  >
                    <div class="flex items-center gap-2 flex-wrap min-w-0">
                      <Loader2 v-if="isPreviewingDiff" class="w-3.5 h-3.5 animate-spin text-[#0D72CB] shrink-0" />
                      <template v-else-if="syncPreview">
                        <template v-if="hasAnyChange">
                          <span
                            v-if="syncPreview.addedCount > 0"
                            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium tabular-nums"
                            :class="isDark ? 'bg-emerald-500/18 text-emerald-300' : 'bg-emerald-50 text-emerald-700'"
                          >
                            +{{ syncPreview.addedCount }} {{ pick('new', 'baru') }}
                          </span>
                          <span
                            v-if="syncPreview.updatedCount > 0"
                            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium tabular-nums"
                            :class="isDark ? 'bg-[#0D72CB]/22 text-[#80C2F9]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                          >
                            {{ syncPreview.updatedCount }} {{ pick('updated', 'diubah') }}
                          </span>
                          <span
                            v-if="syncPreview.removedCount > 0"
                            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium tabular-nums"
                            :class="isDark ? 'bg-rose-500/18 text-rose-300' : 'bg-rose-50 text-rose-700'"
                          >
                            −{{ syncPreview.removedCount }} {{ pick('removed', 'dihapus') }}
                          </span>
                          <span class="text-[11.5px] tabular-nums" :class="mutedClass">
                            {{ pick('{n} unchanged', '{n} tetap sama', { n: syncPreview.unchangedCount }) }}
                          </span>
                        </template>
                        <div v-else class="inline-flex items-center gap-1.5 text-[12.5px] font-medium">
                          <CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0" />
                          <span>{{ pick('Already up to date', 'Data sudah paling baru') }}</span>
                          <span class="text-[11.5px] font-normal tabular-nums" :class="mutedClass">
                            · {{ pick('{n} guests matched', '{n} tamu cocok', { n: syncPreview.unchangedCount }) }}
                          </span>
                        </div>
                      </template>
                      <span v-else class="text-[12px]" :class="mutedClass">
                        {{ pick('Comparing with current database…', 'Membandingkan dengan database saat ini…') }}
                      </span>
                    </div>

                    <!-- Sync vs Merge Switch -->
                    <div class="studio-segmented-track w-fit shrink-0" :class="isDark ? 'is-dark' : ''">
                      <button
                        type="button"
                        @click="syncMode = 'sync'"
                        class="studio-segmented-tab h-[24px] px-2.5 text-[11px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', syncMode === 'sync' ? 'is-active' : '']"
                        :title="pick('Match spreadsheet exactly (adds, updates, and removes missing rows)', 'Cocokkan persis dengan spreadsheet (tambah, ubah, dan hapus baris yang tidak ada)')"
                      >
                        {{ pick('Full Sync', 'Sinkron Penuh') }}
                      </button>
                      <button
                        type="button"
                        @click="syncMode = 'merge'"
                        class="studio-segmented-tab h-[24px] px-2.5 text-[11px] cursor-pointer"
                        :class="[isDark ? 'is-dark' : '', syncMode === 'merge' ? 'is-active' : '']"
                        :title="pick('Add new rows and update existing rows without deleting anyone', 'Tambah dan perbarui data tanpa menghapus tamu yang sudah ada')"
                      >
                        {{ pick('Add & Update Only', 'Tambah & Ubah Saja') }}
                      </button>
                    </div>
                  </div>

                  <!-- Optional Schema Change Notice (only shown if admin explicitly added/removed columns) -->
                  <div
                    v-if="syncPreview && (syncPreview.addedColumns.length > 0 || syncPreview.removedColumns.length > 0)"
                    class="px-4 py-2 border-b-[0.5px] flex items-center gap-1.5 flex-wrap text-[11px]"
                    :class="isDark ? 'border-white/[0.08] bg-white/[0.015]' : 'border-black/[0.05] bg-black/[0.01]'"
                  >
                    <span :class="mutedClass">{{ pick('Column changes:', 'Perubahan kolom:') }}</span>
                    <span
                      v-for="col in syncPreview.addedColumns"
                      :key="'add-c-' + col"
                      class="px-2 py-0.5 rounded-full text-[10.5px] font-medium"
                      :class="isDark ? 'bg-[#0D72CB]/20 text-[#80C2F9]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                    >
                      + {{ col }}
                    </span>
                    <span
                      v-for="col in syncPreview.removedColumns"
                      :key="'rem-c-' + col"
                      class="px-2 py-0.5 rounded-full text-[10.5px] font-medium"
                      :class="isDark ? 'bg-rose-500/18 text-rose-300' : 'bg-rose-50 text-rose-700'"
                    >
                      − {{ col }}
                    </span>
                  </div>

                  <!-- Already-Registered Safeguard -->
                  <label
                    v-if="syncPreview && syncMode === 'sync' && syncPreview.removedClaimedCount > 0"
                    class="px-4 py-2.5 border-b-[0.5px] flex items-center gap-2 cursor-pointer text-[11.5px]"
                    :class="isDark ? 'bg-amber-500/10 border-amber-400/20 text-amber-200' : 'bg-amber-50/80 border-amber-200/70 text-amber-900'"
                  >
                    <input
                      v-model="keepClaimedOnRemove"
                      type="checkbox"
                      class="accent-[#0D72CB] rounded shrink-0"
                    />
                    <span>
                      {{
                        pick(
                          'Keep {n} already-registered guests missing from this file so their active QR passes stay valid.',
                          'Pertahankan {n} tamu yang sudah terdaftar namun tidak ada di file baru agar tiket QR aktif tetap berlaku.',
                          { n: syncPreview.removedClaimedCount }
                        )
                      }}
                    </span>
                  </label>

                  <!-- Filter Bar (only when multiple change categories exist) -->
                  <div
                    v-if="syncPreview && activeChangeCategoryCount > 1"
                    class="px-4 py-2 border-b-[0.5px] flex items-center gap-1.5"
                    :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.05]'"
                  >
                    <button
                      v-for="tab in diffFilterTabs"
                      :key="tab.id"
                      type="button"
                      @click="diffFilter = tab.id"
                      class="px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors border-0"
                      :class="diffFilter === tab.id
                        ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
                        : (isDark ? 'bg-transparent text-white/55 hover:text-white' : 'bg-transparent text-[#6e6e73] hover:text-[#111111]')"
                    >
                      {{ tab.label }} ({{ tab.count }})
                    </button>
                  </div>

                  <!-- Clean 3-Column Diff Table -->
                  <div
                    v-if="syncPreview && visibleDiffRows.length > 0"
                    class="max-h-[268px] overflow-y-auto overflow-x-auto"
                  >
                    <table class="w-full text-left border-collapse text-[12px]">
                      <thead
                        class="sticky top-0 z-10 border-b-[0.5px] text-[10.5px] uppercase tracking-[0.04em]"
                        :class="isDark ? 'bg-[#1b1b1e] border-white/10 text-white/45' : 'bg-[#fafafa] border-black/[0.06] text-[#86868b]'"
                      >
                        <tr>
                          <th class="px-4 py-2 font-medium w-[34%]">{{ pick('Guest', 'Tamu') }}</th>
                          <th class="px-3 py-2 font-medium w-[20%]">{{ pick('Field', 'Kolom') }}</th>
                          <th class="px-4 py-2 font-medium">{{ pick('Change', 'Perubahan') }}</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y-[0.5px]" :class="isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'">
                        <tr v-for="row in visibleDiffRows" :key="row.key">
                          <td class="px-4 py-2.5 align-top">
                            <div
                              class="font-medium leading-[1.35] truncate max-w-[230px]"
                              :class="row.kind === 'removed' ? 'line-through opacity-60' : ''"
                            >
                              {{ row.displayName }}
                            </div>
                            <div v-if="row.identifier" class="text-[10.5px] font-mono mt-0.5 truncate max-w-[230px]" :class="mutedClass">
                              {{ row.identifier }}
                            </div>
                          </td>
                          <td class="px-3 py-2.5 align-top">
                            <template v-if="row.kind === 'updated'">
                              <div
                                v-for="(c, ci) in row.changes"
                                :key="ci"
                                class="text-[11.5px] leading-[20px] whitespace-nowrap"
                                :class="mutedClass"
                              >
                                {{ c.field }}
                              </div>
                            </template>
                            <span
                              v-else-if="row.kind === 'added'"
                              class="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium"
                              :class="isDark ? 'bg-emerald-500/18 text-emerald-300' : 'bg-emerald-50 text-emerald-700'"
                            >
                              {{ pick('New guest', 'Tamu baru') }}
                            </span>
                            <span
                              v-else
                              class="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium"
                              :class="isDark ? 'bg-rose-500/18 text-rose-300' : 'bg-rose-50 text-rose-700'"
                            >
                              {{ pick('Removed', 'Dihapus') }}
                            </span>
                          </td>
                          <td class="px-4 py-2.5 align-top">
                            <template v-if="row.kind === 'updated'">
                              <div
                                v-for="(c, ci) in row.changes"
                                :key="ci"
                                class="text-[11.5px] leading-[20px] flex items-center gap-1.5 flex-wrap"
                              >
                                <span
                                  class="truncate max-w-[160px]"
                                  :class="c.from ? (isDark ? 'text-white/40 line-through' : 'text-black/40 line-through') : mutedClass"
                                >
                                  {{ c.from || '—' }}
                                </span>
                                <span class="opacity-40">→</span>
                                <span class="font-medium truncate max-w-[190px]" :class="isDark ? 'text-white' : 'text-[#111111]'">
                                  {{ c.to || '—' }}
                                </span>
                              </div>
                            </template>
                            <span v-else-if="row.kind === 'added'" class="text-[11.5px]" :class="mutedClass">
                              {{ pick('Will be added to database', 'Akan ditambahkan ke database') }}
                            </span>
                            <span v-else class="text-[11.5px]" :class="mutedClass">
                              {{ pick('Not present in uploaded file', 'Tidak ada di file terbaru') }}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <div
                      v-if="hasTruncatedSamples"
                      class="px-4 py-2 text-[11px] border-t-[0.5px]"
                      :class="isDark ? 'border-white/[0.06] text-white/45' : 'border-black/[0.05] text-[#6e6e73]'"
                    >
                      {{ pick('Showing first {shown} of {total} changed guests.', 'Menampilkan {shown} pertama dari {total} tamu yang berubah.', { shown: visibleDiffRows.length, total: totalDiffRowCount }) }}
                    </div>
                  </div>
                </div>
              </template>

              <!-- ============================================================ -->
              <!-- FIRST-TIME IMPORT: CLEAN DATA PREVIEW TABLE                  -->
              <!-- ============================================================ -->
              <template v-else-if="!isUpdateMode && parsed && parsed.rawRows.length > 0 && selectedHeaderList.length > 0">
                <div
                  class="rounded-[12px] border-[0.5px] overflow-hidden"
                  :class="isDark ? 'border-white/10' : 'border-black/[0.08]'"
                >
                  <div class="px-3.5 py-2 text-[11px] font-medium flex items-center justify-between" :class="isDark ? 'bg-white/[0.04]' : 'bg-black/[0.025]'">
                    <span>{{ pick('{n} guests ready to import', '{n} tamu siap diimpor', { n: mappedPreview.length }) }}</span>
                    <span :class="mutedClass">{{ pick('First {n} rows', '{n} baris pertama', { n: Math.min(5, mappedPreview.length) }) }}</span>
                  </div>
                  <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse text-[11.5px]">
                      <thead class="border-b-[0.5px]" :class="isDark ? 'border-white/10 bg-white/[0.02] text-white/55' : 'border-black/[0.06] bg-black/[0.015] text-[#6e6e73]'">
                        <tr>
                          <th
                            v-for="col in selectedHeaderList"
                            :key="col"
                            class="px-3 py-1.5 font-medium whitespace-nowrap"
                          >
                            {{ col }}
                          </th>
                        </tr>
                      </thead>
                      <tbody class="divide-y-[0.5px]" :class="isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'">
                        <tr v-for="(rawRow, i) in previewRawRows" :key="i">
                          <td
                            v-for="(col, cIdx) in selectedHeaderList"
                            :key="col"
                            class="px-3 py-1.5 whitespace-nowrap max-w-[180px] truncate"
                            :class="cIdx === 0 ? 'font-medium' : mutedClass"
                          >
                            {{ rawRow[col] || '—' }}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </template>

              <p
                v-else-if="parsed && parsed.rawRows.length > 0 && selectedHeaderList.length === 0"
                class="text-[12px] text-center py-3"
                :class="mutedClass"
              >
                {{ pick('Select at least one column above to continue.', 'Pilih minimal satu kolom di atas untuk melanjutkan.') }}
              </p>

              <p
                v-else-if="workbook && workbook.sheets.length > 0 && !parseError"
                class="text-[12px] text-center py-3"
                :class="mutedClass"
              >
                {{ pick('This sheet has no guest rows. Try selecting a different sheet above.', 'Sheet ini belum punya baris data tamu. Coba pilih sheet lain di atas.') }}
              </p>
            </div>

            <!-- Sticky Footer -->
            <div
              class="px-5 py-3.5 border-t-[0.5px] flex items-center justify-between gap-3 shrink-0"
              :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
            >
              <span class="text-[11px] truncate" :class="mutedClass">
                <template v-if="isUpdateMode && workbook">
                  {{ pick('Automatic backup snapshot saved before applying', 'Salinan cadangan tersimpan otomatis sebelum diterapkan') }}
                </template>
              </span>

              <div class="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  @click="close"
                  class="editor-glass-btn h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer apple-press"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ pick('Cancel', 'Batal') }}
                </button>
                <button
                  type="button"
                  :disabled="isApplyDisabled"
                  @click="submitImport"
                  class="editor-primary-btn h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer disabled:opacity-40 apple-press inline-flex items-center gap-1.5"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <Upload class="w-3.5 h-3.5" />
                  <span>{{ primaryButtonLabel }}</span>
                </button>
              </div>
            </div>
          </template>

          <!-- TAB 2: ADD SINGLE GUEST (With Optional Dynamic Extra Fields) -->
          <form v-else class="p-5 flex flex-col gap-3.5 overflow-y-auto" @submit.prevent="submitSingle">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] font-medium" :class="mutedClass">{{ pick('Full Name', 'Nama Lengkap') }}</label>
                <input v-model="single.full_name" type="text" :placeholder="pick('e.g. Andika Fadhillah', 'mis. Andika Fadhillah')" :class="inputClass" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-[11px] font-medium" :class="mutedClass">{{ pick('WhatsApp Number', 'Nomor WhatsApp') }}</label>
                <input v-model="single.phone" type="tel" :placeholder="pick('e.g. +62 812 3456 7890', 'mis. +62 812 3456 7890')" :class="inputClass" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-[11px] font-medium" :class="mutedClass">{{ pick('Email (optional)', 'Email (opsional)') }}</label>
                <input v-model="single.email" type="email" :placeholder="pick('name@company.com', 'nama@perusahaan.com')" :class="inputClass" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-[11px] font-medium" :class="mutedClass">{{ pick('Note (optional)', 'Catatan (opsional)') }}</label>
                <input v-model="single.note" type="text" :placeholder="pick('e.g. VIP / Store Manager', 'mis. VIP / Store Manager')" :class="inputClass" />
              </div>
            </div>

            <!-- Optional Custom Fields for Single Guest (e.g. ID, Job Position, Branch) -->
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium" :class="mutedClass">
                  {{ pick('Additional details (optional)', 'Info tambahan (opsional)') }}
                </span>
                <button
                  type="button"
                  @click="addSingleExtraField"
                  class="text-[11px] font-medium text-[#0D72CB] hover:underline bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus class="w-3 h-3" />
                  <span>{{ pick('Add field', 'Tambah kolom') }}</span>
                </button>
              </div>
              <div
                v-for="(row, idx) in singleExtraFields"
                :key="idx"
                class="flex items-center gap-2"
              >
                <input
                  v-model="row.key"
                  type="text"
                  :placeholder="pick('Field (e.g. Branch, ID)', 'Kolom (mis. Branch, ID)')"
                  class="w-[42%]"
                  :class="inputClass"
                />
                <input
                  v-model="row.value"
                  type="text"
                  :placeholder="pick('Value (e.g. Fred Perry PIM)', 'Isi (mis. Fred Perry PIM)')"
                  class="flex-1"
                  :class="inputClass"
                />
                <button
                  type="button"
                  @click="singleExtraFields.splice(idx, 1)"
                  class="size-7 rounded-full flex items-center justify-center opacity-55 hover:opacity-100 cursor-pointer bg-transparent border-0"
                  :title="pick('Remove', 'Hapus')"
                >
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p v-if="parseError" class="text-[12px] text-rose-500">{{ parseError }}</p>

            <div class="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                @click="close"
                class="editor-glass-btn h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer apple-press"
                :class="isDark ? 'is-dark' : ''"
              >
                {{ pick('Cancel', 'Batal') }}
              </button>
              <button
                type="submit"
                :disabled="isSubmitting || !canSubmitSingle"
                class="editor-primary-btn h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer disabled:opacity-40 apple-press"
                :class="isDark ? 'is-dark' : ''"
              >
                {{ isSubmitting ? pick('Adding…', 'Menambahkan…') : pick('Add to List', 'Tambah ke Daftar') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { Check, CheckCircle2, ChevronDown, FileSpreadsheet, Filter, Loader2, Plus, Upload, X } from 'lucide-vue-next';
import {
  parseAllowlistWorkbook,
  buildSheetFromGrid,
  guessColumnMapping,
  applyColumnMapping,
  selectDefaultColumnsForUpdate,
  type ParsedAllowlistSheet,
  type ParsedAllowlistWorkbook
} from '../../utils/allowlistParser.ts';
import {
  applyAllowlistSyncApi,
  previewAllowlistSyncApi,
  fetchAllowlistApi,
  addAllowlistEntryApi,
  type AllowlistCellChange,
  type AllowlistEntry,
  type AllowlistRevisionMeta,
  type AllowlistStats,
  type AllowlistSyncPreview
} from './hubUtils.ts';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const props = withDefaults(defineProps<{
  isOpen: boolean;
  pageId: string;
  existingCount?: number;
  existingColumns?: string[];
  dark?: boolean;
}>(), {
  existingCount: 0,
  existingColumns: () => [],
  dark: false
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'imported', payload: {
    entries: AllowlistEntry[];
    revisions?: AllowlistRevisionMeta[];
    stats: AllowlistStats;
    imported: number;
    skipped: number;
  }): void;
  (e: 'toast', msg: string): void;
}>();

const isDark = computed(() => Boolean(props.dark));
const isUpdateMode = computed(() => props.existingCount > 0);
const modeTab = ref<'file' | 'single'>('file');
const fileName = ref('');
const workbook = ref<ParsedAllowlistWorkbook | null>(null);
const selectedSheetIndex = ref(0);
const selectedHeaderRowIndex = ref(0);
const parsed = ref<ParsedAllowlistSheet | null>(null);
const selectedColumns = ref<Set<string>>(new Set());
const fetchedExistingColumns = ref<string[]>([]);
const showColumnPicker = ref(false);
const showRowFilter = ref(false);
const filterColumn = ref('');
const filterAllowedValues = ref<Set<string>>(new Set());
const syncMode = ref<'sync' | 'merge'>('sync');
const keepClaimedOnRemove = ref(true);
const syncPreview = ref<AllowlistSyncPreview | null>(null);
const isPreviewingDiff = ref(false);
const diffFilter = ref<'all' | 'updated' | 'added' | 'removed'>('all');
const parseError = ref('');
const isSubmitting = ref(false);
let previewTimer: ReturnType<typeof setTimeout> | null = null;

const resolvedExistingColumns = computed<string[]>(() => {
  if (props.existingColumns && props.existingColumns.length > 0) return props.existingColumns;
  return fetchedExistingColumns.value;
});

watch(
  () => props.isOpen,
  async (open) => {
    if (!open) return;
    showColumnPicker.value = !isUpdateMode.value;
    diffFilter.value = 'all';
    // If mounted from a view that didn't pass existingColumns (e.g. QueueSettingsPanel),
    // fetch existing schema once so uploaded spreadsheets auto-match columns cleanly.
    if (props.existingCount > 0 && (!props.existingColumns || props.existingColumns.length === 0) && props.pageId) {
      try {
        const res = await fetchAllowlistApi(props.pageId);
        const cols: string[] = [];
        if (res.entries.some(e => Boolean(e.full_name?.trim()))) cols.push('Full Name');
        if (res.entries.some(e => Boolean(e.phone?.trim()))) cols.push('WhatsApp');
        if (res.entries.some(e => Boolean(e.email?.trim()))) cols.push('Email');
        if (res.entries.some(e => Boolean(e.note?.trim()))) cols.push('Note');
        for (const c of res.columns || []) cols.push(c);
        fetchedExistingColumns.value = cols;
      } catch {
        fetchedExistingColumns.value = [];
      }
    }
  },
  { immediate: true }
);

const single = reactive({
  full_name: '',
  phone: '',
  email: '',
  note: ''
});
const singleExtraFields = ref<Array<{ key: string; value: string }>>([]);

const canSubmitSingle = computed(() =>
  Boolean(
    single.full_name.trim() ||
    single.phone.trim() ||
    single.email.trim() ||
    singleExtraFields.value.some(f => f.key.trim() && f.value.trim())
  )
);

function addSingleExtraField() {
  singleExtraFields.value.push({ key: '', value: '' });
}

const activeSheet = computed(() => workbook.value?.sheets[selectedSheetIndex.value] || null);

const headerRowOptions = computed(() => {
  const sheet = activeSheet.value;
  if (!sheet || !sheet.grid.length) return [];
  const limit = Math.min(sheet.grid.length, 12);
  const opts: Array<{ index: number; label: string }> = [];
  for (let i = 0; i < limit; i++) {
    const cells = (sheet.grid[i] || []).map(c => String(c || '').trim()).filter(Boolean);
    const snippet = cells.slice(0, 3).join(', ');
    opts.push({
      index: i,
      label: snippet
        ? pick('Row {n} ({sample})', 'Baris {n} ({sample})', { n: i + 1, sample: snippet.slice(0, 28) + (snippet.length > 28 ? '…' : '') })
        : pick('Row {n} (empty)', 'Baris {n} (kosong)', { n: i + 1 })
    });
  }
  return opts;
});

const selectedHeaderList = computed(() =>
  (parsed.value?.headers || []).filter(h => selectedColumns.value.has(h))
);

const effectiveMapping = computed(() => guessColumnMapping(selectedHeaderList.value));

const excludedColumns = computed(() => {
  const set = new Set<string>();
  for (const h of parsed.value?.headers || []) {
    if (!selectedColumns.value.has(h)) set.add(h);
  }
  return set;
});

const ELIGIBILITY_COL_RX = /participant|peserta|status|remark|invite|undangan|eligib|attend|hadir|ket/i;
const NEGATIVE_VALUE_RX = /^(non[\s_-]?participant|not[\s_-]?attending|not[\s_-]?invited|not[\s_-]?eligible|excluded|blocked|no|false|tidak|bukan|batal|cancel(led|ed)?|resign(ed)?)$/i;

const filterableColumns = computed<Array<{ column: string; values: Array<{ value: string; count: number }> }>>(() => {
  if (!parsed.value || parsed.value.rawRows.length === 0) return [];
  const results: Array<{ column: string; values: Array<{ value: string; count: number }> }> = [];
  for (const col of parsed.value.headers) {
    const counts = new Map<string, number>();
    for (const row of parsed.value.rawRows) {
      const val = String(row[col] ?? '').trim() || '(Blank)';
      counts.set(val, (counts.get(val) || 0) + 1);
      if (counts.size > 24) break;
    }
    if (counts.size >= 2 && counts.size <= 24) {
      const values = Array.from(counts.entries())
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count);
      results.push({ column: col, values });
    }
  }
  return results.sort((a, b) => {
    const aElig = ELIGIBILITY_COL_RX.test(a.column) ? 0 : 1;
    const bElig = ELIGIBILITY_COL_RX.test(b.column) ? 0 : 1;
    if (aElig !== bElig) return aElig - bElig;
    return a.values.length - b.values.length;
  });
});

const activeFilterColumnMeta = computed(() =>
  filterableColumns.value.find(c => c.column === filterColumn.value) || null
);

const isRowFilterActive = computed(() =>
  Boolean(filterColumn.value && activeFilterColumnMeta.value && filterAllowedValues.value.size < activeFilterColumnMeta.value.values.length)
);

const suggestedEligibilityFilter = computed<{
  column: string;
  includeValues: string[];
  includeLabel: string;
  includeCount: number;
  excludeLabel: string;
  excludeCount: number;
} | null>(() => {
  for (const fc of filterableColumns.value) {
    if (!ELIGIBILITY_COL_RX.test(fc.column)) continue;
    const negs = fc.values.filter(v => NEGATIVE_VALUE_RX.test(v.value));
    const poss = fc.values.filter(v => v.value !== '(Blank)' && !NEGATIVE_VALUE_RX.test(v.value));
    if (negs.length > 0 && poss.length > 0) {
      return {
        column: fc.column,
        includeValues: poss.map(v => v.value),
        includeLabel: poss.length === 1 ? poss[0].value : pick('eligible', 'peserta'),
        includeCount: poss.reduce((sum, v) => sum + v.count, 0),
        excludeLabel: negs.length === 1 ? negs[0].value : pick('excluded', 'non-peserta'),
        excludeCount: negs.reduce((sum, v) => sum + v.count, 0)
      };
    }
  }
  return null;
});

function onFilterColumnChange(col: string) {
  filterColumn.value = col;
  if (!col) {
    filterAllowedValues.value = new Set();
    return;
  }
  const meta = filterableColumns.value.find(c => c.column === col);
  if (!meta) {
    filterAllowedValues.value = new Set();
    return;
  }
  // If the picked column has obvious negative values (e.g. "Non Participant"), pre-exclude them cleanly.
  const poss = meta.values.filter(v => v.value !== '(Blank)' && !NEGATIVE_VALUE_RX.test(v.value));
  const negs = meta.values.filter(v => NEGATIVE_VALUE_RX.test(v.value));
  filterAllowedValues.value = new Set(
    negs.length > 0 && poss.length > 0 ? poss.map(v => v.value) : meta.values.map(v => v.value)
  );
}

function toggleFilterValue(val: string) {
  const next = new Set(filterAllowedValues.value);
  if (next.has(val)) {
    if (next.size <= 1) return; // Always keep at least one value selected
    next.delete(val);
  } else {
    next.add(val);
  }
  filterAllowedValues.value = next;
}

function applySuggestedEligibilityFilter() {
  const s = suggestedEligibilityFilter.value;
  if (!s) return;
  filterColumn.value = s.column;
  filterAllowedValues.value = new Set(s.includeValues);
}

function clearRowFilter() {
  filterColumn.value = '';
  filterAllowedValues.value = new Set();
}

const filteredRawRows = computed(() => {
  if (!parsed.value) return [];
  if (!filterColumn.value || filterAllowedValues.value.size === 0) return parsed.value.rawRows;
  const col = filterColumn.value;
  const allowed = filterAllowedValues.value;
  return parsed.value.rawRows.filter(row => {
    const val = String(row[col] ?? '').trim() || '(Blank)';
    return allowed.has(val);
  });
});

const mappedPreview = computed(() => {
  if (!parsed.value || selectedColumns.value.size === 0) return [];
  return applyColumnMapping(filteredRawRows.value, effectiveMapping.value, excludedColumns.value);
});

const previewRawRows = computed(() => {
  if (!parsed.value || selectedHeaderList.value.length === 0) return [];
  return filteredRawRows.value
    .filter(r => selectedHeaderList.value.some(col => Boolean(r[col])))
    .slice(0, 5);
});

const totalDiffRowCount = computed(() => {
  if (!syncPreview.value) return 0;
  return syncPreview.value.addedCount + syncPreview.value.updatedCount + syncPreview.value.removedCount;
});

const hasAnyChange = computed(() => {
  if (!syncPreview.value) return false;
  return (
    totalDiffRowCount.value > 0 ||
    syncPreview.value.addedColumns.length > 0 ||
    syncPreview.value.removedColumns.length > 0
  );
});

interface UnifiedDiffRow {
  key: string;
  kind: 'updated' | 'added' | 'removed';
  displayName: string;
  identifier: string;
  changes: AllowlistCellChange[];
}

const allSampleDiffRows = computed<UnifiedDiffRow[]>(() => {
  const sp = syncPreview.value;
  if (!sp) return [];
  const rows: UnifiedDiffRow[] = [];
  for (const u of sp.updatedSamples || []) {
    rows.push({
      key: `u-${u.id}`,
      kind: 'updated',
      displayName: u.displayName,
      identifier: u.identifier,
      changes: u.changes
    });
  }
  for (const a of sp.addedSamples || []) {
    rows.push({
      key: `a-${a.id}`,
      kind: 'added',
      displayName: a.displayName,
      identifier: a.identifier,
      changes: []
    });
  }
  for (const r of sp.removedSamples || []) {
    rows.push({
      key: `r-${r.id}`,
      kind: 'removed',
      displayName: r.displayName,
      identifier: r.identifier,
      changes: []
    });
  }
  return rows;
});

const visibleDiffRows = computed(() => {
  if (diffFilter.value === 'all') return allSampleDiffRows.value;
  return allSampleDiffRows.value.filter(r => r.kind === diffFilter.value);
});

const hasTruncatedSamples = computed(() => {
  if (!syncPreview.value) return false;
  return visibleDiffRows.value.length < totalDiffRowCount.value && diffFilter.value === 'all';
});

const activeChangeCategoryCount = computed(() => {
  const sp = syncPreview.value;
  if (!sp) return 0;
  return [sp.updatedCount > 0, sp.addedCount > 0, sp.removedCount > 0].filter(Boolean).length;
});

const diffFilterTabs = computed(() => {
  const sp = syncPreview.value;
  if (!sp) return [];
  const tabs: Array<{ id: 'all' | 'updated' | 'added' | 'removed'; label: string; count: number }> = [
    { id: 'all', label: pick('All', 'Semua'), count: totalDiffRowCount.value }
  ];
  if (sp.updatedCount > 0) tabs.push({ id: 'updated', label: pick('Updated', 'Diubah'), count: sp.updatedCount });
  if (sp.addedCount > 0) tabs.push({ id: 'added', label: pick('New', 'Baru'), count: sp.addedCount });
  if (sp.removedCount > 0) tabs.push({ id: 'removed', label: pick('Removed', 'Dihapus'), count: sp.removedCount });
  return tabs;
});

const isApplyDisabled = computed(() => {
  if (isSubmitting.value || mappedPreview.value.length === 0 || selectedColumns.value.size === 0) return true;
  if (isUpdateMode.value && (isPreviewingDiff.value || (syncPreview.value && !hasAnyChange.value))) return true;
  return false;
});

const primaryButtonLabel = computed(() => {
  if (isSubmitting.value) {
    return isUpdateMode.value ? pick('Updating…', 'Memperbarui…') : pick('Importing…', 'Mengimpor…');
  }
  if (!isUpdateMode.value) {
    return pick('Import {n} Guests', 'Impor {n} Tamu', { n: mappedPreview.value.length });
  }
  if (syncPreview.value && !hasAnyChange.value) {
    return pick('No Changes', 'Tidak Ada Perubahan');
  }
  if (totalDiffRowCount.value > 0) {
    return totalDiffRowCount.value === 1
      ? pick('Apply 1 Change', 'Terapkan 1 Perubahan')
      : pick('Apply {n} Changes', 'Terapkan {n} Perubahan', { n: totalDiffRowCount.value });
  }
  return pick('Apply Update', 'Terapkan Pembaruan');
});

function rebuildActiveSheet(headerRowOverride?: number) {
  const sheet = activeSheet.value;
  if (!sheet) {
    parsed.value = null;
    selectedColumns.value = new Set();
    return;
  }
  const built = buildSheetFromGrid(sheet.grid, {
    sheetName: sheet.name,
    headerRowIndex: headerRowOverride
  });
  parsed.value = built;
  selectedHeaderRowIndex.value = built.headerRowIndex;
  // On updates, automatically match the existing database's columns so extra unselected
  // HR columns don't falsely mark every guest as updated.
  selectedColumns.value = isUpdateMode.value
    ? selectDefaultColumnsForUpdate(built.headers, built.mapping, resolvedExistingColumns.value)
    : new Set(built.headers);
  showColumnPicker.value = !isUpdateMode.value;
  showRowFilter.value = false;
  filterColumn.value = '';
  filterAllowedValues.value = new Set();
  diffFilter.value = 'all';
}

function selectSheet(idx: number) {
  if (!workbook.value || idx < 0 || idx >= workbook.value.sheets.length) return;
  selectedSheetIndex.value = idx;
  parseError.value = '';
  rebuildActiveSheet(undefined);
}

function onHeaderRowChanged(rowIdx: number) {
  rebuildActiveSheet(rowIdx);
}

function toggleColumn(col: string) {
  const next = new Set(selectedColumns.value);
  if (next.has(col)) next.delete(col);
  else next.add(col);
  selectedColumns.value = next;
}

function selectAllColumns() {
  if (!parsed.value) return;
  selectedColumns.value = new Set(parsed.value.headers);
}

function clearSelectedColumns() {
  selectedColumns.value = new Set();
}

async function handleFile(file?: File) {
  if (!file) return;
  parseError.value = '';
  fileName.value = file.name;
  try {
    const wb = await parseAllowlistWorkbook(file);
    if (!wb.sheets.length) {
      parseError.value = pick('No sheets found in this file.', 'Tidak ada sheet yang ditemukan di file ini.');
      workbook.value = null;
      parsed.value = null;
      return;
    }
    workbook.value = wb;
    selectedSheetIndex.value = wb.defaultSheetIndex;
    rebuildActiveSheet(undefined);
  } catch (err: any) {
    parseError.value = err?.message || pick('Could not read this file. Try saving as .xlsx or .csv.', 'File tidak bisa dibaca. Coba simpan sebagai .xlsx atau .csv.');
    workbook.value = null;
    parsed.value = null;
  }
}

function onFilePicked(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  void handleFile(file);
}

function onDropFile(e: DragEvent) {
  const file = e.dataTransfer?.files?.[0];
  void handleFile(file);
}

async function refreshSyncPreview() {
  if (!props.pageId || props.existingCount <= 0 || mappedPreview.value.length === 0 || selectedColumns.value.size === 0) {
    syncPreview.value = null;
    return;
  }
  isPreviewingDiff.value = true;
  try {
    syncPreview.value = await previewAllowlistSyncApi(props.pageId, mappedPreview.value, {
      mode: syncMode.value,
      keepClaimedOnRemove: keepClaimedOnRemove.value
    });
    diffFilter.value = 'all';
  } catch {
    syncPreview.value = null;
  } finally {
    isPreviewingDiff.value = false;
  }
}

watch(
  [mappedPreview, syncMode, keepClaimedOnRemove, () => props.existingCount],
  () => {
    if (previewTimer) clearTimeout(previewTimer);
    if (props.existingCount <= 0 || mappedPreview.value.length === 0 || selectedColumns.value.size === 0) {
      syncPreview.value = null;
      return;
    }
    previewTimer = setTimeout(() => {
      void refreshSyncPreview();
    }, 150);
  }
);

async function submitImport() {
  if (!props.pageId || !mappedPreview.value.length) return;
  isSubmitting.value = true;
  parseError.value = '';
  try {
    const res = await applyAllowlistSyncApi(props.pageId, mappedPreview.value, {
      mode: isUpdateMode.value ? syncMode.value : 'sync',
      keepClaimedOnRemove: keepClaimedOnRemove.value,
      fileName: fileName.value || 'Uploaded Spreadsheet'
    });
    const added = res.preview?.addedCount ?? res.entries.length;
    const updated = res.preview?.updatedCount ?? 0;
    const removed = res.preview?.removedCount ?? 0;
    emit('imported', {
      entries: res.entries,
      revisions: res.revisions,
      stats: res.stats,
      imported: added,
      skipped: 0
    });
    if (isUpdateMode.value) {
      emit(
        'toast',
        pick(
          'Database updated: +{a} added · ~{u} updated · −{r} removed.',
          'Database diperbarui: +{a} baru · ~{u} diubah · −{r} dihapus.',
          { a: added, u: updated, r: removed }
        )
      );
    } else {
      emit('toast', pick('Imported {n} invited guests (v1 saved).', '{n} tamu undangan diimpor (v1 tersimpan).', { n: added }));
    }
    resetAndClose();
  } catch (err: any) {
    parseError.value = err?.message || pick('Could not update invited database.', 'Gagal memperbarui daftar undangan.');
  } finally {
    isSubmitting.value = false;
  }
}

async function submitSingle() {
  if (!props.pageId || !canSubmitSingle.value) return;
  isSubmitting.value = true;
  parseError.value = '';
  try {
    const extra_fields: Record<string, string> = {};
    for (const row of singleExtraFields.value) {
      const k = row.key.trim();
      const v = row.value.trim();
      if (k && v) extra_fields[k] = v;
    }
    const res = await addAllowlistEntryApi(props.pageId, {
      full_name: single.full_name.trim(),
      phone: single.phone.trim(),
      email: single.email.trim(),
      note: single.note.trim(),
      ...(Object.keys(extra_fields).length > 0 ? { extra_fields } : {})
    });
    emit('imported', { ...res, skipped: res.imported ? 0 : 1 });
    emit('toast', res.imported ? pick('Guest added to invited list.', 'Tamu ditambahkan ke daftar undangan.') : pick('That guest is already on the list.', 'Tamu ini sudah ada di daftar.'));
    resetAndClose();
  } catch (err: any) {
    parseError.value = err?.message || pick('Could not add guest.', 'Gagal menambahkan tamu.');
  } finally {
    isSubmitting.value = false;
  }
}

function resetAndClose() {
  fileName.value = '';
  workbook.value = null;
  selectedSheetIndex.value = 0;
  selectedHeaderRowIndex.value = 0;
  parsed.value = null;
  selectedColumns.value = new Set();
  showColumnPicker.value = false;
  showRowFilter.value = false;
  filterColumn.value = '';
  filterAllowedValues.value = new Set();
  syncPreview.value = null;
  diffFilter.value = 'all';
  parseError.value = '';
  single.full_name = '';
  single.phone = '';
  single.email = '';
  single.note = '';
  singleExtraFields.value = [];
  emit('close');
}

function close() {
  resetAndClose();
}

const mutedClass = computed(() => isDark.value ? 'text-white/45' : 'text-[#6e6e73]');
const inputClass = computed(() =>
  `w-full h-[34px] px-3 rounded-[10px] border-[0.5px] text-[12.5px] outline-none transition-colors ${
    isDark.value
      ? 'bg-white/[0.06] border-transparent text-white placeholder:text-white/30 focus:border-[#0D72CB]/60'
      : 'bg-white border-black/[0.12] text-[#111111] placeholder:text-black/35 focus:border-[#0D72CB]'
  }`
);
const compactSelectClass = computed(() =>
  `h-[28px] px-2 rounded-[8px] border-[0.5px] text-[11.5px] outline-none cursor-pointer ${
    isDark.value
      ? 'bg-white/[0.06] border-white/10 text-white focus:border-[#0D72CB]/60'
      : 'bg-white border-black/[0.10] text-[#111111]'
  }`
);
</script>
