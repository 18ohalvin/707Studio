<template>
  <div class="content-stretch flex flex-col gap-[14px] items-start w-full">
    <div class="content-stretch flex flex-col gap-[7px] items-start w-full relative">
      <div class="flex items-center gap-1.5">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black whitespace-nowrap">
          {{ label }}
        </p>
        <InfoHint v-if="hint" :text="hint" />
      </div>
      <div class="relative w-full" ref="actionBtnRef">
        <button
          type="button"
          @click="isActionDropdownOpen = !isActionDropdownOpen"
          :class="controlWidthClass"
          class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer text-left"
        >
          <span class="font-707 text-[13px] text-black truncate">{{ selectedActionLabel }}</span>
          <ChevronDown
            class="size-[15px] text-black transition-transform duration-200 shrink-0 ml-1.5"
            :class="isActionDropdownOpen ? 'rotate-180' : ''"
          />
        </button>

        <Teleport to="body">
          <div
            v-if="isActionDropdownOpen"
            ref="actionMenuRef"
            :style="actionPopoverStyle"
            class="editor-glass-popover rounded-[12px] py-1 z-50 flex flex-col overflow-y-auto animate-in fade-in duration-150 select-none"
          >
            <button
              v-for="opt in availableOptions"
              :key="opt.value"
              type="button"
              @click="selectAction(opt.value)"
              class="flex items-center justify-between px-[14px] py-[8px] text-left hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              :class="currentAction === opt.value ? 'font-medium bg-black/5 dark:bg-white/10' : 'opacity-80'"
            >
              <span class="font-sans text-[12.5px]">{{ opt.label }}</span>
              <Check v-if="currentAction === opt.value" class="size-[14px] shrink-0" />
            </button>
          </div>
        </Teleport>
      </div>
    </div>

    <!-- Conditional Target Page Picker for Submit & Go to Page -->
    <div v-if="currentAction === 'submit'" class="flex flex-col gap-[7px] items-start w-full pt-1 relative animate-in fade-in duration-150">
      <div class="flex items-center gap-1.5">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black whitespace-nowrap">
          {{ pick('Go to Page', 'Halaman Tujuan') }}
        </p>
        <InfoHint :text="target === 'secondary' ? pick('Choose which page Button 2 opens after submitting, or leave it as the next page.', 'Pilih halaman tujuan Tombol 2 setelah kirim, atau biarkan ke halaman berikutnya.') : pick('Choose where guests go after submitting. Defaults to the next page, or jump ahead to skip steps.', 'Pilih halaman tujuan setelah tamu mengirim formulir. Bawaannya ke halaman berikutnya, atau lompat ke halaman tertentu.')" />
      </div>
      <div class="relative w-full" ref="targetPageBtnRef">
        <button
          type="button"
          @click="isTargetPageDropdownOpen = !isTargetPageDropdownOpen"
          :class="controlWidthClass"
          class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer text-left"
        >
          <span class="font-707 text-[13px] text-black truncate">{{ selectedTargetPageLabel }}</span>
          <ChevronDown
            class="size-[15px] text-black transition-transform duration-200 shrink-0 ml-1.5"
            :class="isTargetPageDropdownOpen ? 'rotate-180' : ''"
          />
        </button>
        <Teleport to="body">
          <div
            v-if="isTargetPageDropdownOpen"
            ref="targetPageMenuRef"
            :style="targetPagePopoverStyle"
            class="editor-glass-popover rounded-[12px] py-1 z-50 flex flex-col overflow-y-auto animate-in fade-in duration-150 select-none"
          >
            <button
              type="button"
              @click="selectTargetPage('')"
              class="flex items-center justify-between px-[14px] py-[8px] text-left hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              :class="!currentTargetPageId ? 'font-medium bg-black/5 dark:bg-white/10' : 'opacity-80'"
            >
              <span class="font-sans text-[12.5px]">{{ pick('Next Page (Default)', 'Halaman Berikutnya (Bawaan)') }}</span>
              <Check v-if="!currentTargetPageId" class="size-[14px] shrink-0" />
            </button>
            <button
              v-for="p in funnelTargetPages"
              :key="p.id"
              type="button"
              :disabled="p.isCurrent"
              @click="selectTargetPage(p.id)"
              class="flex items-center justify-between px-[14px] py-[8px] text-left transition-colors"
              :class="[
                p.isCurrent ? 'opacity-35 cursor-not-allowed' : 'hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer',
                currentTargetPageId === p.id ? 'font-medium bg-black/5 dark:bg-white/10' : 'opacity-80'
              ]"
            >
              <span class="font-sans text-[12.5px] truncate pr-2">{{ formatFunnelPageLabel(p.label) }}<span v-if="p.isCurrent">{{ pick(' (Current)', ' (Saat ini)') }}</span></span>
              <Check v-if="currentTargetPageId === p.id" class="size-[14px] shrink-0" />
            </button>
          </div>
        </Teleport>
      </div>
    </div>

    <!-- Conditional URL Input & Open in New Tab Toggle -->
    <div v-if="currentAction === 'link'" class="w-full pt-1 flex flex-col gap-3 animate-in fade-in duration-150">
      <div class="flex flex-col gap-1.5 w-full">
        <span class="font-707 text-[12px] font-medium text-neutral-600">{{ pick('Link URL', 'URL Tautan') }}</span>
        <div class="border border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
          <input
            v-model="currentUrl"
            placeholder="https://example.com"
            class="w-full text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 font-mono"
          />
        </div>
      </div>

      <div class="flex items-center justify-between w-full pt-0.5">
        <span class="font-707 text-[12px] font-medium text-black">{{ pick('Open in New Tab', 'Buka di Tab Baru') }}</span>
        <button
          type="button"
          role="switch"
          :aria-checked="currentOpenInNewTab"
          @click="currentOpenInNewTab = !currentOpenInNewTab"
          class="apple-glass-switch h-[20px] w-[36px] focus:outline-none"
          :class="{ 'is-on': currentOpenInNewTab }"
          :title="pick('Open in new tab', 'Buka di tab baru')"
        >
          <span
            aria-hidden="true"
            class="apple-glass-switch-thumb h-[15px] w-[15px]"
            :class="currentOpenInNewTab ? 'translate-x-[16px]' : 'translate-x-0'"
          />
        </button>
      </div>
    </div>

    <!-- Conditional Modal Setup Button -->
    <div v-if="currentAction === 'modal'" class="w-full pt-1 animate-in fade-in duration-150">
      <button
        type="button"
        @click="openModalSetup"
        class="apple-glass-btn-dark w-full h-[38px] rounded-[8px] flex items-center justify-between px-3.5 font-707 font-medium text-[12px] cursor-pointer transition-all shadow-sm"
      >
        <span class="flex items-center gap-2">
          <SlidersHorizontal class="size-3.5" />
          <span>{{ pick('Edit Pop-up', 'Atur Pop-up') }}</span>
        </span>
        <ArrowRight class="size-3.5 opacity-80" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { ChevronDown, Check, ArrowRight, SlidersHorizontal } from 'lucide-vue-next';
import { CTA_ACTION_OPTIONS, normalizeCtaAction, getFunnelTargetPages } from './ctaActions.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import type { WidgetItem } from '../../types/editor.ts';

const props = withDefaults(defineProps<{
  widget: WidgetItem;
  target: 'primary' | 'secondary';
  label: string;
  hint?: string;
  isModalDisallowed?: boolean;
  controlWidthClass?: string;
}>(), {
  isModalDisallowed: false,
  controlWidthClass: 'w-full'
});

const editorStore = useEditorStore();
const { pick } = useI18n();
const isSecondary = computed(() => props.target === 'secondary');
const isHero = computed(() => props.widget.type === 'HeroDrop');

const hasEPassInProject = computed(() =>
  editorStore.pages.flatMap(p => p.widget_tree).some(w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass')
);

function getActionLabel(value: string): string {
  if (value === 'submit') return pick('Submit & Go to Page', 'Kirim & Pindah Halaman');
  if (value === 'download-pass') return pick('Download E-Pass', 'Unduh E-Pass');
  if (value === 'link') return pick('Open Link', 'Buka Tautan');
  if (value === 'modal') return pick('Show Pop-up', 'Tampilkan Pop-up');
  return pick('Submit & Go to Page', 'Kirim & Pindah Halaman');
}

function formatFunnelPageLabel(label: string): string {
  return label.replace(/^Page (\d+):/, (_, n) => pick('Page {n}:', 'Halaman {n}:', { n }));
}

const availableOptions = computed(() =>
  CTA_ACTION_OPTIONS.filter(opt => {
    if (opt.value === 'download-pass') return hasEPassInProject.value;
    if (opt.value === 'modal') return !props.isModalDisallowed;
    return true;
  }).map(opt => ({
    value: opt.value,
    label: getActionLabel(opt.value)
  }))
);

const isActionDropdownOpen = ref(false);
const actionBtnRef = ref<HTMLElement | null>(null);
const { style: actionPopoverStyle, menuRef: actionMenuRef } = useModalPopover(actionBtnRef, isActionDropdownOpen, { align: 'right', width: 220 });

const isTargetPageDropdownOpen = ref(false);
const targetPageBtnRef = ref<HTMLElement | null>(null);
const { style: targetPagePopoverStyle, menuRef: targetPageMenuRef } = useModalPopover(targetPageBtnRef, isTargetPageDropdownOpen, { align: 'right', width: 220 });

const currentAction = computed({
  get: () => {
    const raw = isSecondary.value
      ? props.widget.props?.secondaryActionType
      : (props.widget.props?.actionType ?? props.widget.props?.ctaActionType);
    const normalized = normalizeCtaAction(raw);
    const allowed = availableOptions.value.map(o => o.value as string);
    if (normalized && allowed.includes(normalized)) return normalized;
    return isSecondary.value ? 'modal' : 'submit';
  },
  set: (val: string) => {
    if (isSecondary.value) {
      editorStore.updateWidgetProps(props.widget.id, { secondaryActionType: val });
    } else {
      editorStore.updateWidgetProps(props.widget.id, {
        actionType: val,
        ...(isHero.value ? { ctaActionType: val } : {})
      });
    }
  }
});

const selectedActionLabel = computed(() => {
  return getActionLabel(currentAction.value);
});

function openModalSetup() {
  const modalKey = isSecondary.value ? 'secondaryModalProps' : 'modalProps';
  if (!props.widget.props?.[modalKey]) {
    editorStore.updateWidgetProps(props.widget.id, {
      [modalKey]: {
        variant: 'message-alert',
        title: isSecondary.value ? 'Action Cancelled' : 'Your Pass Has Been Sent',
        subtitle: isSecondary.value ? 'You have declined or cancelled.' : 'Please provide a valid email address.',
        buttonText: 'Done',
        buttonVariant: 'black'
      }
    });
  }
  editorStore.activeModalKey = modalKey;
  editorStore.selectWidget(props.widget.id);
  editorStore.openModalSidebar();
}

function selectAction(val: string) {
  currentAction.value = val;
  isActionDropdownOpen.value = false;
  if (val === 'modal') {
    openModalSetup();
  }
}

const funnelTargetPages = computed(() =>
  getFunnelTargetPages(editorStore.pages, editorStore.currentPage?.id)
);

const currentTargetPageId = computed({
  get: () => isSecondary.value
    ? (props.widget.props?.secondaryTargetPageId || '')
    : (props.widget.props?.targetPageId || props.widget.props?.ctaTargetPageId || ''),
  set: (val: string) => {
    if (isSecondary.value) {
      editorStore.updateWidgetProps(props.widget.id, { secondaryTargetPageId: val });
    } else {
      editorStore.updateWidgetProps(props.widget.id, { targetPageId: val, ctaTargetPageId: val });
    }
  }
});

const selectedTargetPageLabel = computed(() => {
  if (!currentTargetPageId.value) return pick('Next Page (Default)', 'Halaman Berikutnya (Bawaan)');
  const match = funnelTargetPages.value.find(p => p.id === currentTargetPageId.value);
  return match ? formatFunnelPageLabel(match.label) : pick('Next Page (Default)', 'Halaman Berikutnya (Bawaan)');
});

function selectTargetPage(id: string) {
  currentTargetPageId.value = id;
  isTargetPageDropdownOpen.value = false;
}

const currentUrl = computed({
  get: () => isSecondary.value
    ? (props.widget.props?.secondaryUrl || '')
    : (props.widget.props?.url ?? props.widget.props?.ctaUrl ?? ''),
  set: (val: string) => {
    if (isSecondary.value) {
      editorStore.updateWidgetProps(props.widget.id, { secondaryUrl: val });
    } else {
      editorStore.updateWidgetProps(props.widget.id, {
        url: val,
        ...(isHero.value ? { ctaUrl: val } : {})
      });
    }
  }
});

const currentOpenInNewTab = computed({
  get: () => isSecondary.value
    ? (props.widget.props?.secondaryOpenInNewTab ?? true)
    : (props.widget.props?.openInNewTab ?? false),
  set: (val: boolean) => {
    if (isSecondary.value) {
      editorStore.updateWidgetProps(props.widget.id, { secondaryOpenInNewTab: val });
    } else {
      editorStore.updateWidgetProps(props.widget.id, { openInNewTab: val });
    }
  }
});
</script>

