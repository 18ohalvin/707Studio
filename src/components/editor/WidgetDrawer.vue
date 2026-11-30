<template>
  <aside class="w-72 bg-[#121316] border-r border-[#23262d] flex flex-col select-none z-20">
    <!-- Drawer Navigation Tabs -->
    <div class="flex border-b border-[#23262d] bg-[#0e0f12]">
      <button 
        @click="editorStore.activeTab = 'widgets'"
        :class="editorStore.activeTab === 'widgets' ? 'text-white border-b-2 border-white bg-[#16181d]' : 'text-neutral-400 hover:text-neutral-200'"
        class="flex-1 py-3 text-xs font-semibold tracking-wider uppercase transition-colors text-center"
      >
        {{ pick('Blocks', 'Blok') }}
      </button>
      <button 
        @click="editorStore.activeTab = 'templates'"
        :class="editorStore.activeTab === 'templates' ? 'text-white border-b-2 border-white bg-[#16181d]' : 'text-neutral-400 hover:text-neutral-200'"
        class="flex-1 py-3 text-xs font-semibold tracking-wider uppercase transition-colors text-center"
      >
        {{ pick('Presets', 'Template') }}
      </button>
      <button 
        @click="editorStore.activeTab = 'layers'"
        :class="editorStore.activeTab === 'layers' ? 'text-white border-b-2 border-white bg-[#16181d]' : 'text-neutral-400 hover:text-neutral-200'"
        class="flex-1 py-3 text-xs font-semibold tracking-wider uppercase transition-colors text-center"
      >
        {{ pick('Layers ({count})', 'Lapisan ({count})', { count: editorStore.currentPage.widget_tree.length }) }}
      </button>
    </div>

    <!-- Tab 1: Standard Blocks List -->
    <div v-if="editorStore.activeTab === 'widgets'" class="flex-1 overflow-y-auto p-3 space-y-4">
      <div>
        <div class="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider px-1 mb-2">
          {{ pick('Ready-to-Use Blocks', 'Blok Siap Pakai') }}
        </div>
        <div class="grid grid-cols-1 gap-2">
          <button 
            v-for="widget in standardWidgets" 
            :key="widget.type"
            @click="editorStore.addWidget(widget.type)"
            class="group w-full p-3 rounded-xl bg-[#181a1f] hover:bg-[#20232a] border border-[#272b33] hover:border-[#3d434f] text-left transition-all flex items-start gap-3 shadow-sm hover:shadow"
          >
            <div class="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center border border-[#333742] transition-colors flex-shrink-0">
              <component :is="widget.icon" class="w-4 h-4 text-neutral-200 group-hover:text-white" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-bold text-white flex items-center justify-between">
                <span>{{ widget.title }}</span>
                <Plus class="w-3.5 h-3.5 text-neutral-400 group-hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div class="text-[11px] text-neutral-400 leading-tight mt-0.5">
                {{ widget.description }}
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- Request Custom Block Notice -->
      <div class="p-3.5 rounded-xl bg-gradient-to-b from-[#181a20] to-[#121418] border border-[#2c303a]">
        <div class="flex items-center gap-2 text-xs font-bold text-white mb-1">
          <Wrench class="w-3.5 h-3.5 text-amber-400" /> {{ pick('Need a custom block?', 'Butuh blok khusus?') }}
        </div>
        <p class="text-[11px] text-neutral-400 leading-relaxed mb-2.5">
          {{ pick('Planning a special campaign or custom flow? Request a custom block directly from the design team.', 'Punya mekanik kampanye khusus? Minta blok kustom langsung ke tim desain.') }}
        </p>
        <button 
          @click="editorStore.isRequestWidgetModalOpen = true"
          class="w-full text-center text-xs font-semibold py-1.5 px-3 rounded-lg bg-[#222630] hover:bg-[#2a303d] text-neutral-200 border border-[#343b47] transition-colors"
        >
          {{ pick('Request Custom Block', 'Minta Blok Kustom') }}
        </button>
      </div>
    </div>

    <!-- Tab 2: Global Presets / Templates -->
    <div v-else-if="editorStore.activeTab === 'templates'" class="flex-1 overflow-y-auto p-3 space-y-3">
      <div class="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider px-1 mb-1">
        {{ pick('Approved 707 Presets', 'Template Resmi 707') }}
      </div>
      <div 
        v-for="tpl in brandStore.templates" 
        :key="tpl.id"
        class="p-3 rounded-xl bg-[#181a1f] border border-[#272b33] hover:border-neutral-500 transition-all text-left"
      >
        <div class="flex items-center justify-between mb-1">
          <span class="text-xs font-bold text-white">{{ tpl.name }}</span>
          <span class="text-[9px] font-mono uppercase bg-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded">
            {{ tpl.category }}
          </span>
        </div>
        <p class="text-[11px] text-neutral-400 leading-snug mb-3">
          {{ tpl.description }}
        </p>
        <div class="flex items-center justify-between pt-2 border-t border-[#232730]">
          <span class="text-[10px] text-neutral-400">{{ pick('By {author}', 'Oleh {author}', { author: tpl.created_by }) }}</span>
          <button 
            @click="editorStore.loadTemplate(tpl)"
            class="text-[11px] font-semibold text-black bg-white hover:bg-neutral-200 px-2.5 py-1 rounded-md transition-colors"
          >
            {{ pick('Use Preset', 'Pakai Template') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Tab 3: Layers Tree & Block Order -->
    <div v-else-if="editorStore.activeTab === 'layers'" class="flex-1 overflow-y-auto p-3 space-y-1.5">
      <div class="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider px-1 mb-2">
        {{ pick('Page Layer Order', 'Urutan Lapisan Halaman') }}
      </div>

      <div 
        v-for="(widget, idx) in editorStore.currentPage.widget_tree" 
        :key="widget.id"
        @click="editorStore.selectWidget(widget.id)"
        :class="editorStore.selectedWidgetId === widget.id ? 'bg-[#222630] border-white text-white' : 'bg-[#181a1f] border-[#272b33] text-neutral-300 hover:bg-[#1f2228]'"
        class="p-2.5 rounded-lg border flex items-center justify-between cursor-pointer transition-colors"
      >
        <div class="flex items-center gap-2 text-xs font-medium truncate">
          <span class="text-[10px] font-mono text-neutral-400">{{ idx + 1 }}.</span>
          <span class="truncate">{{ getWidgetLabel(widget.type) }}</span>
        </div>

        <div class="flex items-center gap-1">
          <button 
            @click.stop="editorStore.moveWidget(idx, idx - 1)" 
            :disabled="idx === 0"
            class="p-1 hover:text-white disabled:opacity-20 text-neutral-400 rounded"
            :title="pick('Move up', 'Geser ke atas')"
          >
            <ChevronUp class="w-3 h-3" />
          </button>
          <button 
            @click.stop="editorStore.moveWidget(idx, idx + 1)" 
            :disabled="idx === editorStore.currentPage.widget_tree.length - 1"
            class="p-1 hover:text-white disabled:opacity-20 text-neutral-400 rounded"
            :title="pick('Move down', 'Geser ke bawah')"
          >
            <ChevronDown class="w-3 h-3" />
          </button>
          <button 
            @click.stop="editorStore.removeWidget(widget.id)" 
            class="p-1 hover:text-red-400 text-neutral-400 rounded ml-1"
            :title="pick('Delete block', 'Hapus blok')"
          >
            <Trash2 class="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useI18n } from '../../i18n/index.ts';
import type { WidgetType } from '../../types/editor.ts';
import { 
  Sparkles, 
  Clock, 
  Ticket, 
  CalendarCheck, 
  Images, 
  HelpCircle, 
  MapPin, 
  Plus, 
  ChevronUp, 
  ChevronDown, 
  Trash2, 
  Wrench 
} from 'lucide-vue-next';

const editorStore = useEditorStore();
const brandStore = useBrandStore();
const { pick } = useI18n();

const standardWidgets = computed<{ type: WidgetType; title: string; description: string; icon: any }[]>(() => [
  {
    type: 'HeroDrop',
    title: pick('Hero Banner', 'Banner Utama'),
    description: pick('Full-width image banner with badge and headline.', 'Banner gambar utama dengan badge dan judul.'),
    icon: Sparkles
  },
  {
    type: 'CountdownTimer',
    title: pick('Live Countdown', 'Hitung Mundur'),
    description: pick('Live countdown to your drop or deadline.', 'Hitung mundur live ke waktu peluncuran atau batas akhir.'),
    icon: Clock
  },
  {
    type: 'RaffleForm',
    title: pick('Raffle Form', 'Formulir Undian'),
    description: pick('Size picker (US/UK/EU) with ID & Instagram verification.', 'Pilihan ukuran (US/UK/EU) dengan verifikasi KTP & Instagram.'),
    icon: Ticket
  },
  {
    type: 'RsvpForm',
    title: pick('Event RSVP Form', 'Formulir RSVP Acara'),
    description: pick('Session quota pass, +1 guest option, and digital ticket.', 'Pilihan sesi dengan kuota, opsi +1 tamu, dan tiket digital.'),
    icon: CalendarCheck
  },
  {
    type: 'LookbookCarousel',
    title: pick('Lookbook Gallery', 'Galeri Lookbook'),
    description: pick('Swipeable photo gallery for seasonal lookbooks.', 'Galeri foto geser untuk koleksi atau lookbook.'),
    icon: Images
  },
  {
    type: 'RulesAccordion',
    title: pick('Rules & FAQ', 'Aturan & FAQ'),
    description: pick('Entry rules, pickup details, and common questions.', 'Syarat masuk, info pengambilan, dan pertanyaan umum.'),
    icon: HelpCircle
  },
  {
    type: 'LocationCard',
    title: pick('Venue Location', 'Lokasi Acara'),
    description: pick('Event address with a Google Maps directions button.', 'Alamat acara lengkap dengan tombol arah Google Maps.'),
    icon: MapPin
  }
]);

function getWidgetLabel(type: WidgetType): string {
  switch (type) {
    case 'HeroDrop':
      return pick('Image Banner', 'Banner Gambar');
    case 'TextBanner':
      return pick('Text', 'Teks');
    case 'ActionButton':
      return pick('Button', 'Tombol');
    case 'MultipleChoice':
      return pick('Choice', 'Pilihan');
    case 'RegistrationForm':
      return pick('Form', 'Formulir');
    case 'DocumentUpload':
      return pick('File Upload', 'Unggah Dokumen');
    case 'AccessVerification':
      return pick('Invite Check', 'Cek Undangan');
    case 'ModalOverlay':
      return pick('Pop-up', 'Pop-up');
    case 'FieldInput':
      return pick('Form Field', 'Kolom Formulir');
    case 'GuestEPass':
      return pick('Guest Pass', 'Tiket QR');
    case 'LiveQueuePass':
      return pick('Live Queue', 'Antrean Live');
    case 'TicketField':
      return pick('Ticket Info', 'Info Tiket');
    case 'CountdownTimer':
      return pick('Countdown', 'Hitung Mundur');
    case 'RaffleForm':
      return pick('Raffle Form', 'Formulir Undian');
    case 'RsvpForm':
      return pick('RSVP Form', 'Formulir RSVP');
    case 'LookbookCarousel':
      return pick('Gallery', 'Galeri');
    case 'ProductGrid':
      return pick('Product Grid', 'Grid Produk');
    case 'RulesAccordion':
      return pick('Rules & FAQ', 'Aturan & FAQ');
    case 'LocationCard':
      return pick('Venue Location', 'Lokasi Acara');
    default:
      return type;
  }
}
</script>
