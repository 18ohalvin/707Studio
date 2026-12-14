<template>
  <section class="inspector-disclosure w-full flex flex-col">
    <!-- PATTERN 1: Toggle-to-Expand Header Row (Active/Inactive features — zero double-wrapping!) -->
    <div
      v-if="toggleable"
      role="button"
      tabindex="0"
      @click="handleToggle"
      @keydown.enter.prevent="handleToggle"
      @keydown.space.prevent="handleToggle"
      class="w-full px-[24px] py-[24px] flex items-center justify-between gap-3 text-left cursor-pointer transition-colors select-none group"
      :class="isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-black/[0.02]'"
    >
      <div class="flex flex-col min-w-0 flex-1">
        <div class="flex items-center gap-1.5 min-w-0">
          <span
            class="font-sans text-[13.5px] leading-[18px] font-medium truncate"
            :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
          >
            {{ title }}
          </span>
          <slot name="hint" />
        </div>
        <span
          v-if="subtitle"
          class="font-sans text-[11px] leading-[15px] mt-[2px]"
          :class="isDark ? 'text-white/45' : 'text-black/45'"
        >
          {{ subtitle }}
        </span>
      </div>

      <button
        type="button"
        role="switch"
        :aria-checked="enabled"
        :aria-label="title"
        @click.stop="handleToggle"
        class="apple-glass-switch h-[21px] w-[38px] shrink-0 focus:outline-none cursor-pointer"
        :class="{ 'is-on': enabled }"
      >
        <span
          aria-hidden="true"
          class="apple-glass-switch-thumb h-[16px] w-[16px]"
          :class="enabled ? 'translate-x-[17px]' : 'translate-x-0'"
        />
      </button>
    </div>

    <!-- PATTERN 2: Standard Disclosure Header Row (Always-on core groups: Title …… Summary ⌄) -->
    <button
      v-else
      type="button"
      @click="toggle"
      class="w-full px-[24px] py-[24px] flex items-center justify-between gap-2 text-left cursor-pointer transition-colors select-none group"
      :class="isDark ? 'hover:bg-white/[0.03] active:bg-white/[0.05]' : 'hover:bg-black/[0.02] active:bg-black/[0.04]'"
      :aria-expanded="isOpen"
    >
      <span
        class="font-sans text-[13.5px] leading-[18px] font-medium truncate min-w-0"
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

    <!-- Toggleable Collapsible Content Body (Automatically expands when ON, vanishes when OFF) -->
    <Transition
      v-if="toggleable"
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="enabled && $slots.default"
        class="inspector-disclosure-body inspector-toggle-body w-full flex flex-col gap-[32px] px-[24px] pt-[8px] pb-[32px]"
      >
        <slot />
      </div>
    </Transition>

    <!-- Standard Disclosure Content Body -->
    <div
      v-else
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
  subtitle?: string;
  summary?: string;
  defaultOpen?: boolean;
  toggleable?: boolean;
  enabled?: boolean;
  tone?: 'default' | 'rules';
  active?: boolean;
}>(), {
  subtitle: '',
  summary: '',
  defaultOpen: false,
  toggleable: false,
  enabled: false,
  tone: 'default',
  active: false
});

const emit = defineEmits<{
  (e: 'toggle', value: boolean): void;
}>();

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);
const isOpen = ref(props.defaultOpen);

watch(() => props.defaultOpen, (val) => {
  isOpen.value = val;
});

function toggle() {
  isOpen.value = !isOpen.value;
}

function handleToggle() {
  emit('toggle', !props.enabled);
}
</script>

<style scoped>
/* 48px section menu / 32px expanded content vertical rhythm + clear typography hierarchy */
.inspector-disclosure-body :deep(p.text-\[13px\]),
.inspector-disclosure-body :deep(span.text-\[13px\]:not(.font-707)) {
  font-size: 12px !important;
  line-height: 16px !important;
}

.inspector-disclosure-body:not(.inspector-toggle-body) {
  padding-bottom: 32px;
}

.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.flex-col) {
  row-gap: 32px !important;
}

.inspector-toggle-body :deep(> div.flex-col) {
  row-gap: 32px !important;
}

.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.p-\[24px\]),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div > div.p-\[24px\]),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.p-\[20px\]),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.px-\[20px\]),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.px-\[18px\]) {
  padding: 32px 24px 0;
}

.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.px-\[24px\]) {
  padding-left: 24px;
  padding-right: 24px;
}

/* 32px total gap from section header (24px header pb + 8px body pt = 32px) */
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.p-\[24px\]:first-child),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div:first-child > div.p-\[24px\]:first-child),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.p-\[20px\]:first-child),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.px-\[20px\]:first-child),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div.px-\[18px\]:first-child) {
  padding-top: 8px;
}

.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div:last-child),
.inspector-disclosure-body:not(.inspector-toggle-body) :deep(> div:last-child > div:last-child) {
  padding-bottom: 0;
}
</style>
