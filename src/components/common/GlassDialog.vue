<template>
  <Transition name="apple-modal-fade">
    <div
      v-if="dialog"
      class="fixed inset-0 z-[120] studio-glass-scrim flex items-center justify-center p-4 select-none font-sans"
      @click.self="cancel"
      @keydown.esc="cancel"
    >
      <div
        class="studio-glass-modal flex flex-col items-start p-[24px] pb-[26px] w-full max-w-[432px] apple-modal-box animate-apple-pop transition-all duration-200"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
        role="dialog"
        aria-modal="true"
        :aria-label="dialog.title"
      >
        <div class="flex items-start justify-between w-full gap-4 mb-[10px]">
          <h2 
            class="font-sans text-[17px] font-medium leading-[23px] tracking-[-0.015em]"
            :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
          >
            {{ dialog.title }}
          </h2>
          <button
            type="button"
            @click="cancel"
            class="apple-glass-icon-btn size-[28px] rounded-full flex items-center justify-center apple-press cursor-pointer transition-colors shrink-0 outline-none"
            :title="pick('Close', 'Tutup')"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <p 
          v-if="dialog.message" 
          class="font-sans text-[13px] leading-[20px] whitespace-pre-line w-full mb-[20px]"
          :class="isDark ? 'text-white/70' : 'text-black/70'"
        >
          {{ dialog.message }}
        </p>

        <textarea
          v-if="dialog.kind === 'prompt'"
          ref="inputRef"
          v-model="text"
          rows="3"
          maxlength="500"
          :placeholder="dialog.placeholder || ''"
          class="w-full rounded-[12px] px-3 py-2.5 text-[13px] font-sans outline-none resize-none mb-[20px] transition-all border-[0.5px]"
          :class="isDark 
            ? 'bg-white/[0.06] border-transparent focus:border-[#0D72CB]/60 text-white placeholder:text-white/35' 
            : 'bg-black/[0.03] border-black/[0.10] focus:border-black/35 text-black placeholder:text-black/40'"
          @keydown.meta.enter="confirm"
          @keydown.ctrl.enter="confirm"
        />

        <div class="flex gap-[8px] items-center w-full">
          <button
            type="button"
            @click="cancel"
            class="apple-glass-btn flex-1 h-[38px] flex items-center justify-center rounded-full apple-press cursor-pointer transition-colors"
          >
            <span class="font-sans font-medium text-[13px] whitespace-nowrap">{{ dialog.cancelLabel || pick('Cancel', 'Batal') }}</span>
          </button>
          <button
            ref="confirmRef"
            type="button"
            @click="confirm"
            class="flex-1 h-[38px] flex items-center justify-center rounded-full apple-press cursor-pointer transition-colors"
            :class="dialog.danger 
              ? 'apple-glass-btn-danger' 
              : 'apple-glass-btn-dark'"
          >
            <span class="font-sans font-medium text-[13px] whitespace-nowrap">{{ dialog.confirmLabel || pick('OK', 'Oke') }}</span>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { X } from 'lucide-vue-next';
import { glassDialogState, settleGlassDialog } from '../../services/glassDialog.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const route = useRoute();
const themeStore = useThemeStore();

const isDark = computed(() => {
  return route.path.startsWith('/dev') || themeStore.isDark;
});

const dialog = computed(() => glassDialogState.active);
const text = ref('');
const inputRef = ref<HTMLTextAreaElement | null>(null);
const confirmRef = ref<HTMLButtonElement | null>(null);

watch(dialog, async (d) => {
  if (!d) return;
  text.value = d.defaultValue || '';
  await nextTick();
  (d.kind === 'prompt' ? inputRef.value : confirmRef.value)?.focus();
});

function confirm() {
  if (!dialog.value) return;
  settleGlassDialog(dialog.value.kind === 'prompt' ? text.value.trim() : true);
}

function cancel() {
  if (!dialog.value) return;
  settleGlassDialog(dialog.value.kind === 'prompt' ? null : false);
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && dialog.value) cancel();
}
onMounted(() => window.addEventListener('keydown', onKey));
onUnmounted(() => window.removeEventListener('keydown', onKey));
</script>
