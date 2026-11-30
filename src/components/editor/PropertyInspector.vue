<template>
  <aside class="w-80 bg-[#121316] border-l border-[#23262d] flex flex-col select-none z-20">
    <div class="p-3 border-b border-[#23262d] flex items-center justify-between bg-[#0e0f12]">
      <div class="flex items-center gap-2">
        <Sliders class="w-4 h-4 text-white" />
        <span class="text-xs font-bold uppercase tracking-wider text-white">{{ pick('Settings', 'Pengaturan') }}</span>
      </div>
      <span v-if="editorStore.selectedWidget" class="text-[10px] font-mono bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded">
        {{ editorStore.selectedWidget.type }}
      </span>
    </div>

    <!-- Inspector Content -->
    <div v-if="editorStore.selectedWidget" class="flex-1 overflow-y-auto p-4 space-y-5">
      <!-- 1. HeroDrop Inspector -->
      <div v-if="editorStore.selectedWidget.type === 'HeroDrop'" class="space-y-3">
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Title', 'Judul') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.title"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Subtitle / Release Info', 'Subjudul / Info Rilis') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.subtitle"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Badge Label', 'Label Badge') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.badge"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Banner Image URL', 'URL Gambar Banner') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.imageUrl"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors font-mono"
          />
        </div>
      </div>

      <!-- 2. CountdownTimer Inspector -->
      <div v-else-if="editorStore.selectedWidget.type === 'CountdownTimer'" class="space-y-3">
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Countdown Label', 'Label Hitung Mundur') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.label"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('End Date & Time', 'Tanggal & Waktu Berakhir') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.targetDate"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors font-mono"
          />
        </div>
      </div>

      <!-- 3. RaffleForm Inspector -->
      <div v-else-if="editorStore.selectedWidget.type === 'RaffleForm'" class="space-y-3">
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Heading', 'Judul') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.heading"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Size System', 'Sistem Ukuran') }}</label>
          <select 
            v-model="editorStore.selectedWidget.props.sizeSystem"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          >
            <option value="US Mens">{{ pick('US Mens', 'US Pria') }}</option>
            <option value="US Womens">{{ pick('US Womens', 'US Wanita') }}</option>
            <option value="UK">UK</option>
            <option value="EU">EU</option>
            <option value="CM / JP">CM / JP</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Button Text', 'Teks Tombol') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.ctaLabel"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div class="pt-2 border-t border-[#232730] space-y-2">
          <label class="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
            <input type="checkbox" v-model="editorStore.selectedWidget.props.requireInstagram" class="rounded accent-white" />
            {{ pick('Require Instagram handle', 'Wajib isi akun Instagram') }}
          </label>
          <label class="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
            <input type="checkbox" v-model="editorStore.selectedWidget.props.requirePhone" class="rounded accent-white" />
            {{ pick('Require WhatsApp number', 'Wajib isi nomor WhatsApp') }}
          </label>
        </div>
      </div>

      <!-- 4. LocationCard Inspector -->
      <div v-else-if="editorStore.selectedWidget.type === 'LocationCard'" class="space-y-3">
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Venue Name', 'Nama Lokasi') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.venueName"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Address', 'Alamat') }}</label>
          <textarea 
            v-model="editorStore.selectedWidget.props.address"
            rows="2"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          ></textarea>
        </div>
      </div>

      <!-- 5. TextBanner Inspector -->
      <div v-else-if="editorStore.selectedWidget.type === 'TextBanner'" class="space-y-3">
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Text', 'Teks') }}</label>
          <textarea 
            v-model="editorStore.selectedWidget.props.text"
            rows="3"
            :placeholder="pick('Write your text here…', 'Tulis teksmu di sini…')"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors font-707"
          ></textarea>
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Alignment', 'Perataan Teks') }}</label>
          <div class="grid grid-cols-3 gap-1">
            <button 
              type="button"
              @click="editorStore.selectedWidget.props.textAlign = 'left'"
              :class="editorStore.selectedWidget.props.textAlign === 'left' || !editorStore.selectedWidget.props.textAlign ? 'bg-white text-black' : 'bg-[#181a1f] text-neutral-400'"
              class="py-1 text-xs rounded border border-[#2c303a] font-medium cursor-pointer"
            >{{ pick('Left', 'Kiri') }}</button>
            <button 
              type="button"
              @click="editorStore.selectedWidget.props.textAlign = 'center'"
              :class="editorStore.selectedWidget.props.textAlign === 'center' ? 'bg-white text-black' : 'bg-[#181a1f] text-neutral-400'"
              class="py-1 text-xs rounded border border-[#2c303a] font-medium cursor-pointer"
            >{{ pick('Center', 'Tengah') }}</button>
            <button 
              type="button"
              @click="editorStore.selectedWidget.props.textAlign = 'right'"
              :class="editorStore.selectedWidget.props.textAlign === 'right' ? 'bg-white text-black' : 'bg-[#181a1f] text-neutral-400'"
              class="py-1 text-xs rounded border border-[#2c303a] font-medium cursor-pointer"
            >{{ pick('Right', 'Kanan') }}</button>
          </div>
        </div>
      </div>

      <!-- 6. FieldInput Inspector (Figma Node 236:11400) -->
      <div v-else-if="editorStore.selectedWidget.type === 'FieldInput'" class="space-y-3">
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Preview State', 'Tampilan Status') }}</label>
          <div class="grid grid-cols-2 gap-1.5">
            <button 
              type="button"
              @click="setFieldVariant('Default')"
              :class="editorStore.selectedWidget.props.stateVariant === 'Default' || !editorStore.selectedWidget.props.stateVariant ? 'bg-white text-black font-semibold' : 'bg-[#181a1f] text-neutral-400 hover:text-white'"
              class="py-1.5 px-2 text-[11px] rounded border border-[#2c303a] font-mono cursor-pointer transition-colors"
            >{{ pick('Default', 'Normal') }}</button>
            <button 
              type="button"
              @click="setFieldVariant('Input')"
              :class="editorStore.selectedWidget.props.stateVariant === 'Input' ? 'bg-white text-black font-semibold' : 'bg-[#181a1f] text-neutral-400 hover:text-white'"
              class="py-1.5 px-2 text-[11px] rounded border border-[#2c303a] font-mono cursor-pointer transition-colors"
            >{{ pick('Filled', 'Terisi') }}</button>
            <button 
              type="button"
              @click="setFieldVariant('Wrong alert')"
              :class="editorStore.selectedWidget.props.stateVariant === 'Wrong alert' ? 'bg-[#9b0707] text-white font-semibold' : 'bg-[#181a1f] text-neutral-400 hover:text-white'"
              class="py-1.5 px-2 text-[11px] rounded border border-[#2c303a] font-mono cursor-pointer transition-colors"
            >{{ pick('Error', 'Error') }}</button>
            <button 
              type="button"
              @click="setFieldVariant('Wrong')"
              :class="editorStore.selectedWidget.props.stateVariant === 'Wrong' ? 'bg-[#9b0707] text-white font-semibold' : 'bg-[#181a1f] text-neutral-400 hover:text-white'"
              class="py-1.5 px-2 text-[11px] rounded border border-[#2c303a] font-mono cursor-pointer transition-colors"
            >{{ pick('Error + Note', 'Error + Pesan') }}</button>
          </div>
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Field Label', 'Label Kolom') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.label"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Placeholder', 'Teks Contoh') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.placeholder"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Current Value', 'Isi Saat Ini') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.value"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors font-mono"
          />
        </div>
        <div v-if="editorStore.selectedWidget.props.inputType === 'tel' || (editorStore.selectedWidget.props.label && editorStore.selectedWidget.props.label.toLowerCase().includes('whatsapp')) || editorStore.selectedWidget.props.countryCode">
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Country Code', 'Kode Negara') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.countryCode"
            placeholder="+62"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors font-mono"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Error Message', 'Pesan Error') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.errorMessage"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors text-[#ff7373]"
          />
        </div>
        <div class="pt-2 border-t border-[#232730]">
          <label class="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
            <input type="checkbox" v-model="editorStore.selectedWidget.props.required" class="rounded accent-white" />
            {{ pick('Required field (*)', 'Wajib diisi (*)') }}
          </label>
        </div>
      </div>
      <!-- 7. ActionButton Inspector (Figma Node 244:11560) -->
      <div v-else-if="editorStore.selectedWidget.type === 'ActionButton'" class="space-y-3">
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Button Style', 'Gaya Tombol') }}</label>
          <div class="grid grid-cols-3 gap-1.5">
            <button 
              type="button"
              @click="editorStore.selectedWidget.props.variant = 'black'"
              :class="editorStore.selectedWidget.props.variant === 'black' || !editorStore.selectedWidget.props.variant ? 'bg-white text-black font-semibold' : 'bg-[#181a1f] text-neutral-400 hover:text-white'"
              class="py-1.5 px-2 text-[11px] rounded border border-[#2c303a] font-mono cursor-pointer transition-colors"
            >{{ pick('Black', 'Hitam') }}</button>
            <button 
              type="button"
              @click="editorStore.selectedWidget.props.variant = 'white'"
              :class="editorStore.selectedWidget.props.variant === 'white' ? 'bg-white text-black font-semibold' : 'bg-[#181a1f] text-neutral-400 hover:text-white'"
              class="py-1.5 px-2 text-[11px] rounded border border-[#2c303a] font-mono cursor-pointer transition-colors"
            >{{ pick('White', 'Putih') }}</button>
            <button 
              type="button"
              @click="editorStore.selectedWidget.props.variant = 'grey'"
              :class="editorStore.selectedWidget.props.variant === 'grey' ? 'bg-white text-black font-semibold' : 'bg-[#181a1f] text-neutral-400 hover:text-white'"
              class="py-1.5 px-2 text-[11px] rounded border border-[#2c303a] font-mono cursor-pointer transition-colors"
            >{{ pick('Grey', 'Abu-abu') }}</button>
          </div>
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Button Text', 'Teks Tombol') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.label"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors uppercase font-medium"
            :placeholder="pick('CONTINUE', 'LANJUT')"
          />
        </div>
        <div>
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('When Clicked', 'Saat Diklik') }}</label>
          <select 
            v-model="editorStore.selectedWidget.props.actionType"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          >
            <option value="submit">{{ pick('Submit & Next Page', 'Kirim & Halaman Berikutnya') }}</option>
            <option value="link">{{ pick('Open Link (URL)', 'Buka Tautan (URL)') }}</option>
            <option value="modal">{{ pick('Open Pop-up', 'Buka Pop-up') }}</option>
            <option value="scroll">{{ pick('Scroll to Section', 'Gulir ke Bagian') }}</option>
          </select>
        </div>
        <div v-if="editorStore.selectedWidget.props.actionType === 'link'">
          <label class="block text-[11px] font-mono text-neutral-400 uppercase mb-1">{{ pick('Link URL', 'URL Tautan') }}</label>
          <input 
            v-model="editorStore.selectedWidget.props.url"
            class="w-full bg-[#181a1f] border border-[#2c303a] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white transition-colors font-mono"
            placeholder="https://..."
          />
        </div>
      </div>
      <!-- Block Actions -->
      <div class="pt-4 border-t border-[#232730]">
        <button 
          @click="editorStore.removeWidget(editorStore.selectedWidget.id)"
          class="w-full py-2 px-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <Trash2 class="w-3.5 h-3.5" /> {{ pick('Remove Block', 'Hapus Elemen') }}
        </button>
      </div>
    </div>

    <!-- Empty State when no widget selected -->
    <div v-else class="flex-1 p-6 text-center text-neutral-500 flex flex-col items-center justify-center">
      <Layers class="w-8 h-8 mb-2 opacity-40" />
      <div class="text-xs font-medium text-neutral-400">{{ pick('Nothing selected yet', 'Belum ada elemen dipilih') }}</div>
      <div class="text-[11px] mt-1 text-neutral-500">{{ pick('Click any block on the page to edit its details.', 'Klik elemen mana saja di halaman untuk mengubah pengaturannya.') }}</div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { Sliders, Layers, Trash2 } from 'lucide-vue-next';

const editorStore = useEditorStore();
const { pick, isId } = useI18n();

function setFieldVariant(variant: 'Default' | 'Input' | 'Wrong alert' | 'Wrong') {
  if (!editorStore.selectedWidget) return;
  editorStore.selectedWidget.props.stateVariant = variant;
  if (variant === 'Default') {
    editorStore.selectedWidget.props.value = '';
    editorStore.selectedWidget.props.showError = false;
  } else if (variant === 'Input') {
    if (!editorStore.selectedWidget.props.value || !editorStore.selectedWidget.props.value.includes('@')) {
      editorStore.selectedWidget.props.value = 'lioviani@gmail.com';
    }
    editorStore.selectedWidget.props.showError = false;
  } else if (variant === 'Wrong alert') {
    editorStore.selectedWidget.props.value = 'lioviani@gmail';
    editorStore.selectedWidget.props.errorMessage = pick('Please enter a valid email address (e.g. name@domain.com).', 'Masukkan alamat email yang valid (contoh: nama@domain.com).');
    editorStore.selectedWidget.props.showError = true;
  } else if (variant === 'Wrong') {
    editorStore.selectedWidget.props.value = 'lioviani@gmail';
    editorStore.selectedWidget.props.errorMessage = pick('Please enter a valid email address (e.g. name@domain.com).', 'Masukkan alamat email yang valid (contoh: nama@domain.com).');
    editorStore.selectedWidget.props.showError = true;
  }
}
</script>
