<template>
  <section
    class="inspector-disclosure w-full flex flex-col mt-[4px] first:mt-0"
  >
    <!-- Apple Pixelmator Pro Disclosure Header Row (▸ Title ...... Summary) -->
    <button
      type="button"
      @click="toggle"
      class="mx-[8px] h-[42px] px-[10px] rounded-[11px] flex items-center justify-between gap-2 text-left cursor-pointer transition-colors select-none group"
      :class="isDark
        ? 'hover:bg-white/[0.05] active:bg-white/[0.08]'
        : 'hover:bg-black/[0.04] active:bg-black/[0.06]'"
      :aria-expanded="isOpen"
    >
      <span class="flex items-center gap-[7px] min-w-0">
        <ChevronRight
          class="w-[12.5px] h-[12.5px] stroke-[2.2] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :class="[
            isOpen ? 'rotate-90' : 'rotate-0',
            isDark ? 'text-white/50 group-hover:text-white/85' : 'text-black/45 group-hover:text-black/80'
          ]"
        />
        <span
          class="font-sans text-[12.5px] font-medium tracking-[-0.01em] truncate"
          :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
        >
          {{ title }}
        </span>
      </span>

      <span
        v-if="!isOpen && summary"
        class="font-sans text-[11px] font-normal truncate max-w-[140px] shrink-0"
        :class="isDark ? 'text-white/45' : 'text-black/45'"
      >
        {{ summary }}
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
import { ChevronRight } from 'lucide-vue-next';
import { useThemeStore } from '../../stores/themeStore.ts';

const props = withDefaults(defineProps<{
  title: string;
  summary?: string;
  defaultOpen?: boolean;
}>(), {
  summary: '',
  defaultOpen: false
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
  padding-bottom: 14px;
}

.inspector-disclosure-body :deep(> div.p-\[24px\]),
.inspector-disclosure-body :deep(> div > div.p-\[24px\]) {
  padding: 18px 18px 20px;
  row-gap: 16px;
}

/* First block sits cleanly beneath the disclosure title without double top gap */
.inspector-disclosure-body :deep(> div.p-\[24px\]:first-child),
.inspector-disclosure-body :deep(> div:first-child > div.p-\[24px\]:first-child) {
  padding-top: 10px;
}

.inspector-disclosure-body :deep(> div:last-child),
.inspector-disclosure-body :deep(> div:last-child > div:last-child) {
  padding-bottom: 10px;
}
</style>
