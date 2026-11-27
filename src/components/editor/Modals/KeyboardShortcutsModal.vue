<template>
  <Transition name="apple-dock-fade">
    <div 
      v-if="isOpen" 
      class="fixed inset-0 z-[100] studio-glass-scrim flex items-center justify-center p-4 transition-all animate-apple-fade select-none"
      @click.self="emit('close')"
    >
      <div 
        class="studio-glass-modal p-6 w-full max-w-[560px] flex flex-col gap-5 animate-apple-pop font-sans"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
        @keydown.esc="emit('close')"
      >
        <!-- Modal Header -->
        <div
          class="flex items-center justify-between pb-3.5 border-b-[0.5px]"
          :class="isDark ? 'border-white/10' : 'border-black/8'"
        >
          <div class="flex items-center gap-3">
            <div
              class="size-8 rounded-full flex items-center justify-center shrink-0 border-[0.5px]"
              :class="isDark ? 'bg-white/[0.08] border-white/15 text-white' : 'bg-black/[0.05] border-black/10 text-[#111111]'"
            >
              <Command class="w-4 h-4" />
            </div>
            <div>
              <h3 class="font-medium text-[15px] tracking-[-0.015em]" :class="isDark ? 'text-white' : 'text-[#111111]'">
                Keyboard Shortcuts
              </h3>
              <p class="text-[11.5px] font-normal" :class="isDark ? 'text-white/50' : 'text-black/48'">
                Canvas &amp; Viewport Controls
              </p>
            </div>
          </div>
          <button 
            type="button"
            @click="emit('close')" 
            class="editor-drawer-close"
            :class="isDark ? 'is-dark' : ''"
            title="Close"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- 2-Column Shortcuts Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 max-h-[60vh] overflow-y-auto pr-1 no-scrollbar">
          <!-- Column 1: Canvas & Hierarchy -->
          <div class="flex flex-col gap-5">
            <!-- Section: Canvas & Viewport -->
            <div class="flex flex-col gap-1.5">
              <h4
                class="text-[10px] font-medium uppercase tracking-[0.08em] px-2"
                :class="isDark ? 'text-white/40' : 'text-black/40'"
              >
                Canvas &amp; Viewport
              </h4>
              <div class="flex flex-col gap-0.5">
                <div 
                  v-for="s in canvasShortcuts" 
                  :key="s.label"
                  class="flex items-center justify-between py-1.5 px-2 rounded-[10px] transition-colors"
                  :class="isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-black/[0.035]'"
                >
                  <span class="text-[12.5px] font-normal" :class="isDark ? 'text-white/80' : 'text-black/75'">{{ s.label }}</span>
                  <div class="flex items-center gap-1">
                    <kbd 
                      v-for="(k, kIdx) in s.keys" 
                      :key="kIdx"
                      class="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-[7px] border-[0.5px] text-[11px] font-mono font-medium leading-none"
                      :class="isDark
                        ? 'bg-white/[0.08] border-white/14 text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                        : 'bg-white/75 border-black/12 text-[#111111] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.04)]'"
                    >
                      {{ k }}
                    </kbd>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section: Hierarchy & Layers -->
            <div class="flex flex-col gap-1.5">
              <h4
                class="text-[10px] font-medium uppercase tracking-[0.08em] px-2"
                :class="isDark ? 'text-white/40' : 'text-black/40'"
              >
                Hierarchy &amp; Layers
              </h4>
              <div class="flex flex-col gap-0.5">
                <div 
                  v-for="s in hierarchyShortcuts" 
                  :key="s.label"
                  class="flex items-center justify-between py-1.5 px-2 rounded-[10px] transition-colors"
                  :class="isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-black/[0.035]'"
                >
                  <span class="text-[12.5px] font-normal" :class="isDark ? 'text-white/80' : 'text-black/75'">{{ s.label }}</span>
                  <div class="flex items-center gap-1">
                    <kbd 
                      v-for="(k, kIdx) in s.keys" 
                      :key="kIdx"
                      class="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-[7px] border-[0.5px] text-[11px] font-mono font-medium leading-none"
                      :class="isDark
                        ? 'bg-white/[0.08] border-white/14 text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                        : 'bg-white/75 border-black/12 text-[#111111] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.04)]'"
                    >
                      {{ k }}
                    </kbd>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Column 2: Block Editing & History -->
          <div class="flex flex-col gap-5">
            <!-- Section: Block Editing -->
            <div class="flex flex-col gap-1.5">
              <h4
                class="text-[10px] font-medium uppercase tracking-[0.08em] px-2"
                :class="isDark ? 'text-white/40' : 'text-black/40'"
              >
                Block Editing
              </h4>
              <div class="flex flex-col gap-0.5">
                <div 
                  v-for="s in editingShortcuts" 
                  :key="s.label"
                  class="flex items-center justify-between py-1.5 px-2 rounded-[10px] transition-colors"
                  :class="isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-black/[0.035]'"
                >
                  <span class="text-[12.5px] font-normal" :class="isDark ? 'text-white/80' : 'text-black/75'">{{ s.label }}</span>
                  <div class="flex items-center gap-1">
                    <kbd 
                      v-for="(k, kIdx) in s.keys" 
                      :key="kIdx"
                      class="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-[7px] border-[0.5px] text-[11px] font-mono font-medium leading-none"
                      :class="isDark
                        ? 'bg-white/[0.08] border-white/14 text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                        : 'bg-white/75 border-black/12 text-[#111111] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.04)]'"
                    >
                      {{ k }}
                    </kbd>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section: History & System -->
            <div class="flex flex-col gap-1.5">
              <h4
                class="text-[10px] font-medium uppercase tracking-[0.08em] px-2"
                :class="isDark ? 'text-white/40' : 'text-black/40'"
              >
                History &amp; System
              </h4>
              <div class="flex flex-col gap-0.5">
                <div 
                  v-for="s in historyShortcuts" 
                  :key="s.label"
                  class="flex items-center justify-between py-1.5 px-2 rounded-[10px] transition-colors"
                  :class="isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-black/[0.035]'"
                >
                  <span class="text-[12.5px] font-normal" :class="isDark ? 'text-white/80' : 'text-black/75'">{{ s.label }}</span>
                  <div class="flex items-center gap-1">
                    <kbd 
                      v-for="(k, kIdx) in s.keys" 
                      :key="kIdx"
                      class="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-[7px] border-[0.5px] text-[11px] font-mono font-medium leading-none"
                      :class="isDark
                        ? 'bg-white/[0.08] border-white/14 text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                        : 'bg-white/75 border-black/12 text-[#111111] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.04)]'"
                    >
                      {{ k }}
                    </kbd>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer Note -->
        <div
          class="pt-3.5 border-t-[0.5px] flex items-center justify-between text-[11.5px]"
          :class="isDark ? 'border-white/10 text-white/48' : 'border-black/8 text-black/48'"
        >
          <div class="flex items-center gap-2">
            <span class="size-1.5 rounded-full bg-moss-600" />
            <span>
              Press
              <kbd
                class="px-1.5 py-0.5 mx-0.5 rounded-[5px] font-mono text-[10px] font-medium border-[0.5px]"
                :class="isDark ? 'bg-white/10 border-white/15 text-white' : 'bg-black/[0.05] border-black/10 text-[#111111]'"
              >?</kbd>
              anytime to toggle this cheatsheet
            </span>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Command, X } from 'lucide-vue-next';
import { useThemeStore } from '../../../stores/themeStore.ts';

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);

defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const cmd = isMac ? '⌘' : 'Ctrl';
const alt = isMac ? '⌥' : 'Alt';
const shift = isMac ? '⇧' : 'Shift';

interface ShortcutItem {
  label: string;
  keys: string[];
}

const canvasShortcuts = computed<ShortcutItem[]>(() => [
  { label: 'Pan Canvas (Hand)', keys: ['Space', 'Drag'] },
  { label: 'Zoom In', keys: [cmd, '+'] },
  { label: 'Zoom Out', keys: [cmd, '-'] },
  { label: 'Fit to Screen', keys: [cmd, '0'] },
  { label: 'Zoom to 100%', keys: [cmd, '1'] },
  { label: 'Deselect / Close', keys: ['Esc'] }
]);

const hierarchyShortcuts = computed<ShortcutItem[]>(() => [
  { label: 'Move Block Up', keys: [alt, '↑'] },
  { label: 'Move Block Down', keys: [alt, '↓'] }
]);

const editingShortcuts = computed<ShortcutItem[]>(() => [
  { label: 'Copy Block', keys: [cmd, 'C'] },
  { label: 'Cut Block', keys: [cmd, 'X'] },
  { label: 'Paste Block', keys: [cmd, 'V'] },
  { label: 'Duplicate Block', keys: [cmd, 'D'] },
  { label: 'Delete Block / Page', keys: ['⌫'] }
]);

const historyShortcuts = computed<ShortcutItem[]>(() => [
  { label: 'Undo Action', keys: [cmd, 'Z'] },
  { label: 'Redo Action', keys: [cmd, shift, 'Z'] },
  { label: 'Shortcuts Guide', keys: ['?'] }
]);
</script>

