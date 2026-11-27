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
          :class="isDark ? 'border-white/10' : 'border-black/8'"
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
                Request Custom Widget
              </h2>
              <p class="text-[11.5px] font-normal" :class="isDark ? 'text-white/50' : 'text-black/48'">
                Submit feature specification to UI/UX team
              </p>
            </div>
          </div>
          <button 
            type="button"
            @click="editorStore.isRequestWidgetModalOpen = false"
            class="editor-drawer-close"
            :class="isDark ? 'is-dark' : ''"
            title="Close"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <form @submit.prevent="submitWidgetRequest" class="p-6 space-y-4">
          <div class="flex flex-col gap-1.5">
            <label class="font-medium text-[12px]" :class="isDark ? 'text-white/80' : 'text-black/75'">
              Widget Title / Feature Name
            </label>
            <input 
              v-model="widgetName" 
              required 
              placeholder="e.g. 3D Sneaker AR Spin Viewer / Secret Passcode Gate"
              class="w-full border-[0.5px] rounded-[12px] px-3.5 py-2.5 text-[13px] focus:outline-none transition-all"
              :class="isDark
                ? 'bg-white/[0.07] border-white/14 focus:border-white/35 text-white placeholder:text-white/35'
                : 'bg-white/75 border-black/12 focus:border-black/40 text-[#111111] placeholder:text-black/35'"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="font-medium text-[12px]" :class="isDark ? 'text-white/80' : 'text-black/75'">
              Target Brand &amp; Event
            </label>
            <input 
              :value="brandStore.activeBrand?.name || '707 Network'" 
              disabled 
              class="w-full border-[0.5px] rounded-[12px] px-3.5 py-2.5 text-[13px] cursor-not-allowed"
              :class="isDark
                ? 'bg-white/[0.04] border-white/10 text-white/48'
                : 'bg-black/[0.04] border-black/8 text-black/50'"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="font-medium text-[12px]" :class="isDark ? 'text-white/80' : 'text-black/75'">
              Mechanism Requirements
            </label>
            <textarea 
              v-model="requirements" 
              required
              rows="3" 
              placeholder="Describe the widget behavior, data fields, and drop mechanics required..."
              class="w-full border-[0.5px] rounded-[12px] px-3.5 py-2.5 text-[13px] focus:outline-none transition-all resize-none"
              :class="isDark
                ? 'bg-white/[0.07] border-white/14 focus:border-white/35 text-white placeholder:text-white/35'
                : 'bg-white/75 border-black/12 focus:border-black/40 text-[#111111] placeholder:text-black/35'"
            ></textarea>
          </div>

          <div class="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              @click="editorStore.isRequestWidgetModalOpen = false"
              class="apple-glass-btn h-[38px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit"
              class="apple-glass-btn-dark h-[38px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer"
            >
              Submit Request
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
import { Wrench, X } from 'lucide-vue-next';

const editorStore = useEditorStore();
const brandStore = useBrandStore();
const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);

const widgetName = ref('');
const requirements = ref('');

function submitWidgetRequest() {
  editorStore.showToast(`Widget request "${widgetName.value}" sent to the 707 UI/UX team.`);
  editorStore.isRequestWidgetModalOpen = false;
  widgetName.value = '';
  requirements.value = '';
}
</script>
