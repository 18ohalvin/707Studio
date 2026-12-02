<template>
  <Teleport to="body">
    <Transition name="hub-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[95] studio-glass-scrim flex items-center justify-center p-4 font-sans font-normal tracking-normal"
        @click.self="close"
      >
        <div
          class="studio-glass-modal w-full max-w-[560px] overflow-hidden flex flex-col animate-apple-pop"
          :class="isDark ? 'is-dark text-white' : 'text-[#111111]'"
        >
          <!-- Header -->
          <div
            class="px-5 py-4 border-b-[0.5px] flex items-center justify-between gap-3"
            :class="isDark ? 'border-white/10' : 'border-black/[0.07]'"
          >
            <div>
              <h3 class="text-[15.5px] font-medium tracking-[-0.015em]">{{ pick('Upload Invited List', 'Unggah Daftar Undangan') }}</h3>
              <p class="text-[11.5px] mt-0.5" :class="mutedClass">
                {{ pick('Upload a spreadsheet so only invited guests can sign up.', 'Unggah file Excel atau CSV agar hanya tamu undangan yang bisa mendaftar.') }}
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

          <!-- Mode Switcher: Upload Spreadsheet vs Add Single VIP -->
          <div class="px-5 pt-4 flex items-center justify-between gap-2">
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
          <div v-if="modeTab === 'file'" class="p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
            <!-- Dropzone -->
            <label
              class="rounded-[14px] border border-dashed p-5 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors"
              :class="isDark
                ? 'border-white/[0.18] bg-white/[0.03] hover:bg-white/[0.06]'
                : 'border-black/15 bg-black/[0.02] hover:bg-black/[0.04]'"
              @dragover.prevent
              @drop.prevent="onDropFile"
            >
              <input
                type="file"
                accept=".xlsx,.xls,.csv,.tsv,.txt"
                class="sr-only"
                @change="onFilePicked"
              />
              <div
                class="size-10 rounded-[12px] flex items-center justify-center"
                :class="isDark ? 'bg-[#0D72CB]/20 text-[#76B8F1]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
              >
                <FileSpreadsheet class="w-5 h-5" />
              </div>
              <div class="flex flex-col gap-0.5">
                <span class="text-[13px] font-medium">
                  {{ fileName ? fileName : pick('Drop an Excel or CSV file here, or click to choose', 'Tarik file Excel/CSV ke sini, atau klik untuk pilih') }}
                </span>
                <span class="text-[11px]" :class="mutedClass">
                  {{ pick('Works with .xlsx, .xls, and .csv — columns are matched automatically', 'Mendukung .xlsx, .xls, dan .csv — kolom otomatis dicocokkan') }}
                </span>
              </div>
            </label>

            <p v-if="parseError" class="text-[12px] text-rose-500">{{ parseError }}</p>

            <!-- Column Mapping & Live Preview -->
            <template v-if="parsed && parsed.rawRows.length > 0">
              <div class="grid grid-cols-2 gap-2.5">
                <div class="flex flex-col gap-1">
                  <span class="text-[11px] font-medium" :class="mutedClass">{{ pick('WhatsApp / Phone column', 'Kolom WhatsApp / HP') }}</span>
                  <select v-model="parsed.mapping.phone" :class="selectClass">
                    <option value="" class="text-black bg-white">— {{ pick('None', 'Kosong') }} —</option>
                    <option v-for="h in parsed.headers" :key="h" :value="h" class="text-black bg-white">{{ h }}</option>
                  </select>
                </div>
                <div class="flex flex-col gap-1">
                  <span class="text-[11px] font-medium" :class="mutedClass">{{ pick('Full Name column', 'Kolom Nama Lengkap') }}</span>
                  <select v-model="parsed.mapping.full_name" :class="selectClass">
                    <option value="" class="text-black bg-white">— {{ pick('None', 'Kosong') }} —</option>
                    <option v-for="h in parsed.headers" :key="h" :value="h" class="text-black bg-white">{{ h }}</option>
                  </select>
                </div>
                <div class="flex flex-col gap-1">
                  <span class="text-[11px] font-medium" :class="mutedClass">{{ pick('Email column', 'Kolom Email') }}</span>
                  <select v-model="parsed.mapping.email" :class="selectClass">
                    <option value="" class="text-black bg-white">— {{ pick('None', 'Kosong') }} —</option>
                    <option v-for="h in parsed.headers" :key="h" :value="h" class="text-black bg-white">{{ h }}</option>
                  </select>
                </div>
                <div class="flex flex-col gap-1">
                  <span class="text-[11px] font-medium" :class="mutedClass">{{ pick('Note (optional)', 'Catatan (opsional)') }}</span>
                  <select v-model="parsed.mapping.note" :class="selectClass">
                    <option value="" class="text-black bg-white">— {{ pick('None', 'Kosong') }} —</option>
                    <option v-for="h in parsed.headers" :key="h" :value="h" class="text-black bg-white">{{ h }}</option>
                  </select>
                </div>
              </div>

              <!-- Preview Table (First 5 Rows) -->
              <div class="rounded-[12px] border-[0.5px] overflow-hidden" :class="isDark ? 'border-white/10' : 'border-black/[0.08]'">
                <div class="px-3 py-2 text-[11px] font-medium flex items-center justify-between" :class="isDark ? 'bg-white/[0.04]' : 'bg-black/[0.03]'">
                  <span>{{ pick('Preview ({n} guests ready)', 'Pratinjau ({n} tamu siap)', { n: mappedPreview.length }) }}</span>
                  <span :class="mutedClass">{{ pick('First {n}', '{n} pertama', { n: Math.min(5, mappedPreview.length) }) }}</span>
                </div>
                <div class="divide-y-[0.5px] text-[11.5px]" :class="isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'">
                  <div
                    v-for="(r, i) in mappedPreview.slice(0, 5)"
                    :key="i"
                    class="px-3 py-2 grid grid-cols-3 gap-2 truncate"
                  >
                    <span class="font-medium truncate">{{ r.full_name || '—' }}</span>
                    <span class="tabular-nums truncate" :class="mutedClass">{{ r.phone || '—' }}</span>
                    <span class="truncate" :class="mutedClass">{{ r.email || r.note || '—' }}</span>
                  </div>
                </div>
              </div>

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

            <!-- Footer -->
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
                type="button"
                :disabled="isSubmitting || mappedPreview.length === 0"
                @click="submitImport"
                class="editor-primary-btn h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer disabled:opacity-40 apple-press inline-flex items-center gap-1.5"
                :class="isDark ? 'is-dark' : ''"
              >
                <Upload class="w-3.5 h-3.5" />
                <span>{{ isSubmitting ? pick('Adding…', 'Menambahkan…') : pick('Add {n} Guests', 'Tambah {n} Tamu', { n: mappedPreview.length }) }}</span>
              </button>
            </div>
          </div>

          <!-- TAB 2: ADD SINGLE VIP -->
          <form v-else class="p-5 flex flex-col gap-3.5" @submit.prevent="submitSingle">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="flex flex-col gap-1">
                <label class="text-[11px] font-medium" :class="mutedClass">{{ pick('Full Name', 'Nama Lengkap') }}</label>
                <input v-model="single.full_name" type="text" :placeholder="pick('e.g. Sarah Jenkins', 'mis. Budi Santoso')" :class="inputClass" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-[11px] font-medium" :class="mutedClass">{{ pick('WhatsApp Number', 'Nomor WhatsApp') }}</label>
                <input v-model="single.phone" type="tel" :placeholder="pick('e.g. +62 812 3456 7890', 'mis. +62 812 3456 7890')" :class="inputClass" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-[11px] font-medium" :class="mutedClass">{{ pick('Email', 'Email') }}</label>
                <input v-model="single.email" type="email" :placeholder="pick('sarah@brand.com', 'budi@contoh.com')" :class="inputClass" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-[11px] font-medium" :class="mutedClass">{{ pick('Note (optional)', 'Catatan (opsional)') }}</label>
                <input v-model="single.note" type="text" :placeholder="pick('e.g. Friends & Family', 'mis. Teman & Keluarga')" :class="inputClass" />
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
                :disabled="isSubmitting || (!single.full_name.trim() && !single.phone.trim() && !single.email.trim())"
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
import { FileSpreadsheet, Upload, X } from 'lucide-vue-next';
import InfoHint from '../common/InfoHint.vue';
import {
  parseAllowlistFile,
  applyColumnMapping,
  type ParsedAllowlistSheet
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
const parsed = ref<ParsedAllowlistSheet | null>(null);
const importMode = ref<'append' | 'replace'>('append');
const parseError = ref('');
const isSubmitting = ref(false);

const single = reactive({
  full_name: '',
  phone: '',
  email: '',
  note: ''
});

const mappedPreview = computed(() => {
  if (!parsed.value) return [];
  return applyColumnMapping(parsed.value.rawRows, parsed.value.mapping);
});

async function handleFile(file?: File) {
  if (!file) return;
  parseError.value = '';
  fileName.value = file.name;
  try {
    const res = await parseAllowlistFile(file);
    if (!res.rawRows.length) {
      parseError.value = pick('No rows found. Make sure row 1 has column names.', 'Tidak ada baris data. Pastikan baris pertama berisi nama kolom.');
      parsed.value = null;
      return;
    }
    parsed.value = res;
  } catch (err: any) {
    parseError.value = err?.message || pick('Could not read this file. Try saving as .xlsx or .csv.', 'File tidak bisa dibaca. Coba simpan sebagai .xlsx atau .csv.');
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
  if (!props.pageId) return;
  isSubmitting.value = true;
  parseError.value = '';
  try {
    const res = await addAllowlistEntryApi(props.pageId, {
      full_name: single.full_name.trim(),
      phone: single.phone.trim(),
      email: single.email.trim(),
      note: single.note.trim()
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
  parsed.value = null;
  parseError.value = '';
  single.full_name = '';
  single.phone = '';
  single.email = '';
  single.note = '';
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
