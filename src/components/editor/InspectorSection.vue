<template>
  <section
    class="inspector-disclosure w-full flex flex-col mt-[6px] first:mt-0"
  >
    <!-- Apple Settings / Inspector Disclosure Header Row (Title ...... Summary ⌄) -->
    <button
      type="button"
      @click="toggle"
      class="mx-[8px] h-[40px] px-[10px] rounded-[11px] flex items-center justify-between gap-2 text-left cursor-pointer transition-colors select-none group"
      :class="tone === 'rules'
        ? (isDark
            ? 'bg-white/[0.05] hover:bg-white/[0.08] active:bg-white/[0.11]'
            : 'bg-black/[0.035] hover:bg-black/[0.06] active:bg-black/[0.08]')
        : (isDark
            ? 'hover:bg-white/[0.05] active:bg-white/[0.08]'
            : 'hover:bg-black/[0.04] active:bg-black/[0.06]')"
      :aria-expanded="isOpen"
    >
      <span
        class="font-sans text-[12.5px] font-medium truncate min-w-0"
        :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
      >
        {{ title }}
      </span>

      <span class="flex items-center gap-[8px] shrink-0">
        <span
          v-if="!isOpen && summary"
          class="font-sans text-[11px] truncate max-w-[140px] shrink-0"
          :class="tone === 'rules' && active
            ? (isDark ? 'px-2 py-0.5 rounded-full bg-white/[0.12] text-white font-medium' : 'px-2 py-0.5 rounded-full bg-black/[0.07] text-[#111111] font-medium')
            : (isDark ? 'text-white/45 font-normal' : 'text-black/45 font-normal')"
        >
          {{ summary }}
        </span>
        <ChevronDown
          class="w-[13px] h-[13px] stroke-[2] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :class="[
            isOpen ? 'rotate-180' : 'rotate-0',
            isDark ? 'text-white/45 group-hover:text-white/85' : 'text-black/40 group-hover:text-black/80'
          ]"
        />
      </span>
    </button>

    <!-- Collapsible Content Body -->
    <div
      v-show="isOpen"
      class="inspector-disclosure-body w-full flex flex-col"
    >
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { ChevronDown } from 'lucide-vue-next';
import { useThemeStore } from '../../stores/themeStore.ts';

const props = withDefaults(defineProps<{
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  tone?: 'default' | 'rules';
  active?: boolean;
}>(), {
  summary: '',
  defaultOpen: false,
  tone: 'default',
  active: false
});

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);
const isOpen = ref(props.defaultOpen);

watch(() => props.defaultOpen, (val) => {
  isOpen.value = val;
});

function toggle() {
  isOpen.value = !isOpen.value;
}
</script>

<style scoped>
/* Generous, airy vertical rhythm between setup sub-sections inside each disclosure (dividerless) */
.inspector-disclosure-body {
  padding-bottom: 18px;
}

.inspector-disclosure-body :deep(> div.p-\[24px\]),
.inspector-disclosure-body :deep(> div > div.p-\[24px\]),
.inspector-disclosure-body :deep(> div.p-\[20px\]) {
  padding: 18px 18px 20px;
  row-gap: 16px;
}

.inspector-disclosure-body :deep(> div.px-\[24px\]) {
  padding-left: 18px;
  padding-right: 18px;
}

/* First block sits cleanly beneath the disclosure title without double top gap */
.inspector-disclosure-body :deep(> div.p-\[24px\]:first-child),
.inspector-disclosure-body :deep(> div:first-child > div.p-\[24px\]:first-child),
.inspector-disclosure-body :deep(> div.p-\[20px\]:first-child) {
  padding-top: 10px;
}

.inspector-disclosure-body :deep(> div:last-child),
.inspector-disclosure-body :deep(> div:last-child > div:last-child) {
  padding-bottom: 10px;
}
</style>
