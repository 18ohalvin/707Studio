<template>
  <Transition name="apple-dock-fade">
    <div 
      v-if="editorStore.isRequestWidgetModalOpen" 
      class="fixed inset-0 z-[100] studio-glass-scrim flex items-center justify-center p-4 transition-all animate-apple-fade select-none"
      @click.self="editorStore.isRequestWidgetModalOpen = false"
    >
      <div
        class="studio-glass-modal w-full max-w-[440px] overflow-hidden animate-apple-pop select-none font-sans"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
      >
        <div
          class="px-6 py-4 border-b-[0.5px] flex items-center justify-between"
          :class="isDark ? 'border-white/10' : 'border-black/[0.08]'"
        >
          <div class="flex items-center gap-3">
            <div
              class="size-8 rounded-full flex items-center justify-center border-[0.5px] shrink-0"
              :class="isDark ? 'bg-white/[0.08] border-white/15 text-white' : 'bg-black/[0.05] border-black/10 text-[#111111]'"
            >
              <Wrench class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-[14.5px] font-medium tracking-[-0.015em]" :class="isDark ? 'text-white' : 'text-[#111111]'">
                {{ pick('Request a Feature', 'Minta Fitur Baru') }}
              </h2>
              <p class="text-[11.5px] font-normal" :class="isDark ? 'text-white/50' : 'text-black/[0.48]'">
                {{ pick('Share what you need with our UI/UX team', 'Ceritakan kebutuhanmu ke tim UI/UX kami') }}
              </p>
            </div>
          </div>
          <button 
            type="button"
            @click="editorStore.isRequestWidgetModalOpen = false"
            class="editor-drawer-close"
            :class="isDark ? 'is-dark' : ''"
            :title="pick('Close', 'Tutup')"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <form @submit.prevent="submitWidgetRequest" class="p-6 space-y-4">
          <div class="flex flex-col gap-1.5">
            <label class="font-medium text-[12px]" :class="isDark ? 'text-white/80' : 'text-black/75'">
              {{ pick('Feature or Block Name', 'Nama Fitur atau Blok') }}
            </label>
            <input 
              v-model="widgetName" 
              required 
              :placeholder="pick('e.g. 3D Sneaker Viewer or Secret Passcode Gate', 'Contoh: 3D Sneaker Viewer atau Pintu Kode Rahasia')"
              class="w-full border-[0.5px] rounded-[12px] px-3.5 py-2.5 text-[13px] focus:outline-none transition-all"
              :class="isDark
                ? 'bg-white/[0.07] border-white/[0.14] focus:border-white/35 text-white placeholder:text-white/35'
                : 'bg-white/75 border-black/[0.12] focus:border-black/40 text-[#111111] placeholder:text-black/35'"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="font-medium text-[12px]" :class="isDark ? 'text-white/80' : 'text-black/75'">
              {{ pick('Brand Workspace', 'Workspace Brand') }}
            </label>
            <input 
              :value="brandStore.activeBrand?.name || '707 Network'" 
              disabled 
              class="w-full border-[0.5px] rounded-[12px] px-3.5 py-2.5 text-[13px] cursor-not-allowed"
              :class="isDark
                ? 'bg-white/[0.04] border-white/10 text-white/[0.48]'
                : 'bg-black/[0.04] border-black/[0.08] text-black/50'"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="font-medium text-[12px]" :class="isDark ? 'text-white/80' : 'text-black/75'">
              {{ pick('How should it work?', 'Jelaskan cara kerjanya') }}
            </label>
            <textarea 
              v-model="requirements" 
              required
              rows="3" 
              :placeholder="pick('Tell us how guests should use it, what info to collect, and any special rules...', 'Ceritakan gimana tamu menggunakannya, data apa yang perlu diisi, dan aturan khususnya...')"
              class="w-full border-[0.5px] rounded-[12px] px-3.5 py-2.5 text-[13px] focus:outline-none transition-all resize-none"
              :class="isDark
                ? 'bg-white/[0.07] border-white/[0.14] focus:border-white/35 text-white placeholder:text-white/35'
                : 'bg-white/75 border-black/[0.12] focus:border-black/40 text-[#111111] placeholder:text-black/35'"
            ></textarea>
          </div>

          <div class="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              @click="editorStore.isRequestWidgetModalOpen = false"
              class="apple-glass-btn h-[38px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer"
            >
              {{ pick('Cancel', 'Batal') }}
            </button>
            <button 
              type="submit"
              class="apple-glass-btn-dark h-[38px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer"
            >
              {{ pick('Send Request', 'Kirim Permintaan') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useEditorStore } from '../../../stores/editorStore.ts';
import { useBrandStore } from '../../../stores/brandStore.ts';
import { useThemeStore } from '../../../stores/themeStore.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Wrench, X } from 'lucide-vue-next';

const editorStore = useEditorStore();
const brandStore = useBrandStore();
const themeStore = useThemeStore();
const { pick } = useI18n();
const isDark = computed(() => themeStore.isDark);

const widgetName = ref('');
const requirements = ref('');

function submitWidgetRequest() {
  editorStore.showToast(
    pick('Your request "{name}" has been sent to the 707 UI/UX team.', 'Permintaan "{name}" sudah dikirim ke tim UI/UX 707.', {
      name: widgetName.value
    })
  );
  editorStore.isRequestWidgetModalOpen = false;
  widgetName.value = '';
  requirements.value = '';
}
</script>
