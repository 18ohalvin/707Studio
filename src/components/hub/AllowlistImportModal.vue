<template>
  <Teleport to="body">
    <Transition name="hub-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[95] studio-glass-scrim flex items-center justify-center p-4 font-sans font-normal tracking-normal"
        @click.self="close"
      >
        <div
          class="studio-glass-modal w-full max-w-[640px] max-h-[88vh] overflow-hidden flex flex-col animate-apple-pop"
          :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
        >
          <!-- Header -->
          <div
            class="px-5 py-4 border-b-[0.5px] flex items-center justify-between gap-3 shrink-0"
            :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
          >
            <div>
              <h3 class="text-[15.5px] font-medium tracking-[-0.015em]">{{ pick('Upload Invited List', 'Unggah Daftar Undangan') }}</h3>
              <p class="text-[11.5px] mt-0.5" :class="mutedClass">
                {{ pick('Upload a spreadsheet and pick the columns you want to import.', 'Unggah spreadsheet lalu pilih kolom data yang ingin diimpor.') }}
              </p>
            </div>
            <button
              type="button"
              @click="close"
              class="size-7 rounded-full flex items-center justify-center cursor-pointer transition-colors"
              :class="isDark ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/[0.06] text-[#525252]'"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Mode Switcher: Upload Spreadsheet vs Add One Guest -->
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

            <span v-if="existingCount > 0" class="text-[11px] tabular-nums" :class="mutedClass">
              {{ pick('{n} already on list', '{n} sudah di daftar', { n: existingCount }) }}
            </span>
          </div>

          <!-- TAB 1: UPLOAD SPREADSHEET -->
          <template v-if="modeTab === 'file'">
            <div class="p-5 flex-1 min-h-0 overflow-y-auto flex flex-col gap-3.5">
              <!-- Compact Dropzone (shrinks cleanly once a file is loaded) -->
              <label
                class="rounded-[13px] border border-dashed flex items-center justify-center text-center cursor-pointer transition-colors"
                :class="[
                  workbook ? 'px-4 py-2.5 gap-3 justify-between text-left' : 'p-5 flex-col gap-1.5',
                  isDark
                    ? 'border-white/[0.18] bg-white/[0.03] hover:bg-white/[0.06]'
                    : 'border-black/15 bg-black/[0.02] hover:bg-black/[0.04]'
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
                        workbook && workbook.sheets.length > 1
                          ? pick('{n} sheets found · click to replace file', '{n} sheet ditemukan · klik untuk ganti file', { n: workbook.sheets.length })
                          : pick('Works with .xlsx, .xls, and .csv — sheets & columns detected automatically', 'Mendukung .xlsx, .xls, dan .csv — sheet & kolom terdeteksi otomatis')
                      }}
                    </span>
                  </div>
                </div>
                <span
                  v-if="workbook"
                  class="text-[11px] font-medium px-2.5 py-1 rounded-full shrink-0"
                  :class="isDark ? 'bg-white/[0.08] text-white/80' : 'bg-black/[0.06] text-[#1d1d1f]'"
                >
                  {{ pick('Change', 'Ganti') }}
                </span>
              </label>

              <p v-if="parseError" class="text-[12px] text-rose-500">{{ parseError }}</p>

              <!-- Multi-Sheet Selector + Header Row Selector -->
              <template v-if="workbook && workbook.sheets.length > 0">
                <div
                  class="rounded-[12px] border-[0.5px] p-3 flex flex-col gap-2.5"
                  :class="isDark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.02] border-black/[0.08]'"
                >
                  <!-- Sheet Pills (when Excel has multiple tabs) -->
                  <div v-if="workbook.sheets.length > 1" class="flex flex-col gap-1.5">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[11px] font-medium inline-flex items-center gap-1" :class="mutedClass">
                        <Layers class="w-3 h-3" />
                        <span>{{ pick('Select Excel Sheet', 'Pilih Sheet Excel') }}</span>
                      </span>
                      <span class="text-[10.5px] tabular-nums" :class="mutedClass">
                        {{ pick('{n} sheets', '{n} sheet', { n: workbook.sheets.length }) }}
                      </span>
                    </div>
                    <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                      <button
                        v-for="(sheet, idx) in workbook.sheets"
                        :key="sheet.name + idx"
                        type="button"
                        @click="selectSheet(idx)"
                        class="px-2.5 py-1.5 rounded-[8px] text-[11.5px] font-medium whitespace-nowrap shrink-0 border transition-all cursor-pointer inline-flex items-center gap-1.5"
                        :class="selectedSheetIndex === idx
                          ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                          : (isDark
                            ? 'bg-white/[0.05] text-white/75 border-white/10 hover:bg-white/[0.10]'
                            : 'bg-white text-[#1d1d1f] border-black/[0.10] hover:border-black/30')"
                      >
                        <span>{{ sheet.name }}</span>
                        <span
                          class="text-[10px] tabular-nums px-1.5 py-[1px] rounded-full"
                          :class="selectedSheetIndex === idx
                            ? 'bg-white/20 text-white'
                            : (isDark ? 'bg-white/10 text-white/60' : 'bg-black/[0.05] text-[#6e6e73]')"
                        >
                          {{ sheet.rowCount }}
                        </span>
                      </button>
                    </div>
                  </div>

                  <!-- Header Row Selector -->
                  <div class="flex items-center justify-between gap-3">
                    <span class="text-[11px] font-medium inline-flex items-center gap-1 shrink-0" :class="mutedClass">
                      <span>{{ pick('Header row', 'Baris judul kolom') }}</span>
                      <InfoHint
                        :text="pick('If your spreadsheet has a title banner on Row 1, pick the row that has your real column names.', 'Jika spreadsheet punya judul di Baris 1, pilih baris yang berisi nama kolom sebenarnya.')"
                      />
                    </span>
                    <select
                      :value="selectedHeaderRowIndex"
                      @change="onHeaderRowChanged(Number(($event.target as HTMLSelectElement).value))"
                      class="max-w-[320px]"
                      :class="selectClass"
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
              </template>

              <!-- Unified Dynamic Column Picker (Admin picks exactly what info they want!) -->
              <template v-if="parsed && parsed.headers.length > 0 && parsed.rawRows.length > 0">
                <div
                  class="rounded-[12px] p-3 border-[0.5px] flex flex-col gap-2"
                  :class="isDark ? 'bg-white/[0.03] border-white/10' : 'bg-white border-black/[0.09]'"
                >
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="text-[12px] font-medium">
                        {{ pick('Columns to import', 'Kolom yang diimpor') }}
                      </span>
                      <span class="text-[11px] tabular-nums" :class="mutedClass">
                        ({{ selectedColumns.size }}/{{ parsed.headers.length }})
                      </span>
                      <InfoHint
                        :text="pick('Click any column from your spreadsheet to include or exclude it. Selected columns can be used for guest verification and the Confirmation Modal in Studio.', 'Klik kolom mana saja dari spreadsheet untuk memilih atau melepasnya. Kolom yang dipilih bisa dipakai untuk verifikasi tamu dan Modal Konfirmasi di Studio.')"
                      />
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        @click="selectAllColumns"
                        class="text-[11px] font-medium text-[#0D72CB] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        {{ pick('Select All', 'Pilih Semua') }}
                      </button>
                      <span class="opacity-25 text-[10px]">·</span>
                      <button
                        type="button"
                        @click="clearSelectedColumns"
                        class="text-[11px] font-medium hover:underline bg-transparent border-0 p-0 cursor-pointer"
                        :class="mutedClass"
                      >
                        {{ pick('Clear', 'Kosongkan') }}
                      </button>
                    </div>
                  </div>

                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="col in parsed.headers"
                      :key="col"
                      type="button"
                      @click="toggleColumn(col)"
                      class="px-2.5 py-1 rounded-full text-[11.5px] font-medium cursor-pointer transition-all inline-flex items-center gap-1.5 border"
                      :class="selectedColumns.has(col)
                        ? (isDark
                          ? 'bg-[#0D72CB]/25 text-white border-[#0D72CB]/60'
                          : 'bg-[#0D72CB]/[0.09] text-[#0D72CB] border-[#0D72CB]/35')
                        : (isDark
                          ? 'bg-white/[0.03] text-white/45 border-white/10 hover:text-white/75'
                          : 'bg-black/[0.02] text-[#737373] border-black/[0.08] hover:text-[#111111]')"
                    >
                      <Check v-if="selectedColumns.has(col)" class="w-3 h-3 stroke-[2.4] shrink-0" />
                      <span>{{ col }}</span>
                    </button>
                  </div>
                </div>

                <!-- Real Spreadsheet Preview Table (Strictly the Admin's Selected Columns) -->
                <div
                  v-if="selectedHeaderList.length > 0"
                  class="rounded-[12px] border-[0.5px] overflow-hidden"
                  :class="isDark ? 'border-white/10' : 'border-black/[0.08]'"
                >
                  <div class="px-3 py-2 text-[11px] font-medium flex items-center justify-between" :class="isDark ? 'bg-white/[0.04]' : 'bg-black/[0.03]'">
                    <span>{{ pick('Preview ({n} guests ready)', 'Pratinjau ({n} tamu siap)', { n: mappedPreview.length }) }}</span>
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

                <p v-else class="text-[12px] text-center py-2" :class="mutedClass">
                  {{ pick('Select at least one column above to import.', 'Pilih minimal satu kolom di atas untuk diimpor.') }}
                </p>

                <!-- Append vs Replace -->
                <div v-if="existingCount > 0" class="flex items-center justify-between gap-3">
                  <span class="text-[12px] inline-flex items-center gap-1.5" :class="mutedClass">
                    <span>{{ pick('How to save', 'Cara simpan') }}</span>
                    <InfoHint
                      :text="pick('Add to List keeps your current guests and adds new ones. Replace All clears the old list first.', 'Tambahkan menyimpan daftar lama lalu menambah nama baru. Ganti Semua menghapus daftar lama dulu.')"
                    />
                  </span>
                  <div class="studio-segmented-track w-fit" :class="isDark ? 'is-dark' : ''">
                    <button
                      type="button"
                      @click="importMode = 'append'"
                      class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                      :class="[isDark ? 'is-dark' : '', importMode === 'append' ? 'is-active' : '']"
                    >
                      {{ pick('Add to List', 'Tambahkan') }}
                    </button>
                    <button
                      type="button"
                      @click="importMode = 'replace'"
                      class="studio-segmented-tab h-[26px] px-2.5 text-[11.5px] cursor-pointer"
                      :class="[isDark ? 'is-dark' : '', importMode === 'replace' ? 'is-active' : '']"
                    >
                      {{ pick('Replace All', 'Ganti Semua') }}
                    </button>
                  </div>
                </div>
              </template>

              <p
                v-else-if="workbook && workbook.sheets.length > 0 && !parseError"
                class="text-[12px] text-center py-3"
                :class="mutedClass"
              >
                {{ pick('This sheet has no guest rows. Try selecting a different sheet tab above.', 'Sheet ini belum punya baris data tamu. Coba pilih tab sheet lain di atas.') }}
              </p>
            </div>

            <!-- Sticky Footer -->
            <div
              class="px-5 py-3.5 border-t-[0.5px] flex items-center justify-end gap-2 shrink-0"
              :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
            >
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
                :disabled="isSubmitting || mappedPreview.length === 0 || selectedColumns.size === 0"
                @click="submitImport"
                class="editor-primary-btn h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer disabled:opacity-40 apple-press inline-flex items-center gap-1.5"
                :class="isDark ? 'is-dark' : ''"
              >
                <Upload class="w-3.5 h-3.5" />
                <span>{{ isSubmitting ? pick('Adding…', 'Menambahkan…') : pick('Add {n} Guests', 'Tambah {n} Tamu', { n: mappedPreview.length }) }}</span>
              </button>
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
import { computed, reactive, ref } from 'vue';
import { Check, FileSpreadsheet, Layers, Plus, Upload, X } from 'lucide-vue-next';
import InfoHint from '../common/InfoHint.vue';
import {
  parseAllowlistWorkbook,
  buildSheetFromGrid,
  guessColumnMapping,
  applyColumnMapping,
  type ParsedAllowlistSheet,
  type ParsedAllowlistWorkbook
} from '../../utils/allowlistParser.ts';
import {
  importAllowlistApi,
  addAllowlistEntryApi,
  type AllowlistEntry,
  type AllowlistStats
} from './hubUtils.ts';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const props = withDefaults(defineProps<{
  isOpen: boolean;
  pageId: string;
  existingCount?: number;
  dark?: boolean;
}>(), {
  existingCount: 0,
  dark: false
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'imported', payload: { entries: AllowlistEntry[]; stats: AllowlistStats; imported: number; skipped: number }): void;
  (e: 'toast', msg: string): void;
}>();

const isDark = computed(() => Boolean(props.dark));
const modeTab = ref<'file' | 'single'>('file');
const fileName = ref('');
const workbook = ref<ParsedAllowlistWorkbook | null>(null);
const selectedSheetIndex = ref(0);
const selectedHeaderRowIndex = ref(0);
const parsed = ref<ParsedAllowlistSheet | null>(null);
const selectedColumns = ref<Set<string>>(new Set());
const importMode = ref<'append' | 'replace'>('append');
const parseError = ref('');
const isSubmitting = ref(false);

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
        ? pick('Row {n} — {sample}', 'Baris {n} — {sample}', { n: i + 1, sample: snippet.slice(0, 42) + (snippet.length > 42 ? '…' : '') })
        : pick('Row {n} (empty)', 'Baris {n} (kosong)', { n: i + 1 })
    });
  }
  return opts;
});

const selectedHeaderList = computed(() =>
  (parsed.value?.headers || []).filter(h => selectedColumns.value.has(h))
);

// Automatically detect Name / Phone / Email / Note ONLY among the columns the admin chose to keep;
// every other selected column is saved verbatim in extra_fields.
const effectiveMapping = computed(() => guessColumnMapping(selectedHeaderList.value));

const excludedColumns = computed(() => {
  const set = new Set<string>();
  for (const h of parsed.value?.headers || []) {
    if (!selectedColumns.value.has(h)) set.add(h);
  }
  return set;
});

const mappedPreview = computed(() => {
  if (!parsed.value || selectedColumns.value.size === 0) return [];
  return applyColumnMapping(parsed.value.rawRows, effectiveMapping.value, excludedColumns.value);
});

const previewRawRows = computed(() => {
  if (!parsed.value || selectedHeaderList.value.length === 0) return [];
  return parsed.value.rawRows
    .filter(r => selectedHeaderList.value.some(col => Boolean(r[col])))
    .slice(0, 5);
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
  // Select all detected columns by default so admin can click off anything they don't need
  selectedColumns.value = new Set(built.headers);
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

async function submitImport() {
  if (!props.pageId || !mappedPreview.value.length) return;
  isSubmitting.value = true;
  parseError.value = '';
  try {
    const res = await importAllowlistApi(props.pageId, mappedPreview.value, importMode.value);
    emit('imported', res);
    emit('toast', pick('Added {n} invited guests.', '{n} tamu undangan ditambahkan.', { n: res.imported }));
    resetAndClose();
  } catch (err: any) {
    parseError.value = err?.message || pick('Could not add invited guests.', 'Gagal menambahkan daftar undangan.');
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
const selectClass = computed(() =>
  `w-full h-[32px] px-2.5 rounded-[9px] border-[0.5px] text-[12px] outline-none cursor-pointer ${
    isDark.value
      ? 'bg-white/[0.06] border-transparent text-white focus:border-[#0D72CB]/60'
      : 'bg-white border-black/[0.12] text-[#111111]'
  }`
);
</script>
