<template>
  <!-- Text Setup Sidebar Menu (Figma Node 181:5929) -->
  <aside 
    v-if="isOpen"
    ref="sidebarRef"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up content-stretch flex flex-col items-start overflow-y-auto pb-[28px] select-none no-scrollbar"
    data-node-id="181:5929"
    data-name="Text Tool Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto my-2.5 shrink-0 self-center" />
    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]" data-node-id="181:5930">
      <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap" data-node-id="181:5932">
        {{ pick('Text', 'Pengaturan Teks') }}
      </p>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press"
        :title="pick('Close', 'Tutup')"
        :aria-label="pick('Close', 'Tutup')"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Section 0: Text Content Input (Direct access from sidebar) -->
    <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] shrink-0 w-full border-b border-[#f0f0f0]">
      <div v-if="isBilingualCampaign" class="flex items-center justify-between w-full">
        <span class="font-707 text-[11px] font-medium text-neutral-500 uppercase">{{ pick('Copy Language', 'Bahasa Teks') }}</span>
        <div class="inline-flex rounded-[7px] bg-black/[0.05] p-[2px]">
          <button
            type="button"
            @click="editorStore.previewGuestLocale = 'en'"
            class="px-[10px] py-[3px] text-[11px] font-medium rounded-[5px] cursor-pointer transition-colors"
            :class="editorStore.previewGuestLocale !== 'id' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
          >EN</button>
          <button
            type="button"
            @click="editorStore.previewGuestLocale = 'id'"
            class="px-[10px] py-[3px] text-[11px] font-medium rounded-[5px] cursor-pointer transition-colors"
            :class="editorStore.previewGuestLocale === 'id' ? 'bg-white text-black shadow-xs' : 'text-neutral-500'"
          >ID</button>
        </div>
      </div>

      <div class="flex flex-col gap-[6px] w-full">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ hasBodyText ? pick('Heading', 'Judul') : pick('Text Content', 'Isi Teks') }}
        </p>
        <div class="relative border border-[#aaa] focus-within:border-black border-solid flex min-h-[44px] h-auto items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-all shadow-sm">
          <textarea 
            ref="sidebarTextareaRef"
            v-model="textContent"
            rows="2"
            :placeholder="targetWidget?.props?.placeholder || (hasBodyText ? pick('Write your heading...', 'Tulis judul di sini...') : pick('Write your text here...', 'Tulis teks di sini...'))"
            class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-none bg-transparent leading-[20px] overflow-y-auto max-h-[140px] p-0 m-0"
          />
          <AiRefineButton
            :text="textContent"
            :field-role="hasBodyText ? 'heading' : 'text'"
            widget-type="TextBanner"
            :sibling-context="bodyTextContent"
            :multiline="true"
            @apply="textContent = $event"
          />
        </div>
      </div>

      <!-- Optional Body Text Toggle & Input -->
      <div class="flex items-center justify-between w-full pt-1">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Body Text', 'Teks Paragraf') }}
          </p>
          <InfoHint :text="pick('Add a short paragraph right below the heading.', 'Tambahkan paragraf pendukung tepat di bawah judul.')" />
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="hasBodyText"
          @click="toggleBodyText"
          class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
          :class="{ 'is-on': hasBodyText }"
        >
          <span
            aria-hidden="true"
            class="apple-glass-switch-thumb h-[17px] w-[17px]"
            :class="hasBodyText ? 'translate-x-[18px]' : 'translate-x-0'"
          />
        </button>
      </div>

      <div v-if="hasBodyText" class="relative border border-[#aaa] focus-within:border-black border-solid flex min-h-[56px] h-auto items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-all shadow-sm">
        <textarea
          v-model="bodyTextContent"
          rows="3"
          :placeholder="targetWidget?.props?.bodyPlaceholder || pick('Write body text here...', 'Tulis teks paragraf di sini...')"
          class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-none bg-transparent leading-[20px] overflow-y-auto max-h-[160px] p-0 m-0"
        />
        <AiRefineButton
          :text="bodyTextContent"
          field-role="body"
          widget-type="TextBanner"
          :sibling-context="textContent"
          :multiline="true"
          @apply="bodyTextContent = $event"
        />
      </div>
    </div>

    <!-- Section 1: Typography Style (Figma Node 181:6024) -->
    <div class="content-stretch flex flex-col gap-[16px] items-start p-[24px] shrink-0 w-full border-b border-[#f0f0f0] overflow-visible" data-node-id="181:6024">
      <div class="content-stretch flex flex-col gap-[7px] items-start shrink-0 w-full overflow-visible" data-node-id="181:6025">
        <div class="flex items-center gap-1.5 whitespace-nowrap">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black" data-node-id="181:6026">
            {{ hasBodyText ? pick('Heading Style', 'Gaya Judul') : pick('Text Style', 'Gaya Teks') }}
          </p>
          <InfoHint :text="pick('Pick a preset size and weight for this text.', 'Pilih ukuran dan ketebalan teks bawaan.')" />
        </div>
        <div class="relative w-full" ref="dropdownRef">
          <button 
            type="button"
            @click="isDropdownOpen = !isDropdownOpen"
            class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer bg-white"
            data-node-id="181:6028"
          >
            <span class="font-707 font-normal text-[13px] leading-[18px] text-black whitespace-nowrap truncate" data-node-id="181:6029">
              {{ currentTypographyLabel }}
            </span>
            <ChevronDown 
              class="w-4 h-4 text-black transition-transform duration-150 shrink-0 ml-2" 
              :class="isDropdownOpen ? 'rotate-180' : ''" 
            />
          </button>

          <!-- Dropdown Options Menu (Teleported to body to eliminate frame bleeding) -->
          <Teleport to="body">
            <div 
              v-if="isDropdownOpen"
              ref="menuRef"
              :style="popoverStyle"
              class="editor-glass-popover rounded-[12px] overflow-y-auto py-1 animate-in fade-in duration-150 select-none"
            >
              <button 
                v-for="opt in typographyOptions"
                :key="opt.id"
                type="button"
                @click="selectTypography(opt.id)"
                :class="currentTypographyId === opt.id ? 'bg-black/5 dark:bg-white/10 font-medium' : 'opacity-85 hover:bg-black/5 dark:hover:bg-white/10'"
                class="w-full text-left px-4 py-2 text-[13px] font-sans flex items-center justify-between transition-colors cursor-pointer"
              >
                <div class="flex flex-col">
                  <span :class="opt.previewClass">{{ opt.label }}</span>
                  <span class="text-[10px] opacity-55 font-normal">{{ opt.desc }}</span>
                </div>
                <span class="text-[11px] opacity-55 font-mono shrink-0 ml-2">{{ opt.size }}</span>
              </button>
            </div>
          </Teleport>
        </div>
      </div>

      <!-- Body Typography Style (visible when Body Text is active) -->
      <div v-if="hasBodyText" class="content-stretch flex flex-col gap-[7px] items-start shrink-0 w-full overflow-visible">
        <div class="flex items-center gap-1.5 whitespace-nowrap">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Body Style', 'Gaya Paragraf') }}
          </p>
        </div>
        <div class="relative w-full" ref="bodyDropdownRef">
          <button
            type="button"
            @click="isBodyDropdownOpen = !isBodyDropdownOpen"
            class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer bg-white"
          >
            <span class="font-707 font-normal text-[13px] leading-[18px] text-black whitespace-nowrap truncate">
              {{ currentBodyTypographyLabel }}
            </span>
            <ChevronDown
              class="w-4 h-4 text-black transition-transform duration-150 shrink-0 ml-2"
              :class="isBodyDropdownOpen ? 'rotate-180' : ''"
            />
          </button>

          <Teleport to="body">
            <div
              v-if="isBodyDropdownOpen"
              ref="bodyMenuRef"
              :style="bodyPopoverStyle"
              class="editor-glass-popover rounded-[12px] overflow-y-auto py-1 animate-in fade-in duration-150 select-none"
            >
              <button
                v-for="opt in typographyOptions"
                :key="opt.id"
                type="button"
                @click="selectBodyTypography(opt.id)"
                :class="currentBodyTypographyId === opt.id ? 'bg-black/5 dark:bg-white/10 font-medium' : 'opacity-85 hover:bg-black/5 dark:hover:bg-white/10'"
                class="w-full text-left px-4 py-2 text-[13px] font-sans flex items-center justify-between transition-colors cursor-pointer"
              >
                <div class="flex flex-col">
                  <span :class="opt.previewClass">{{ opt.label }}</span>
                  <span class="text-[10px] opacity-55 font-normal">{{ opt.desc }}</span>
                </div>
                <span class="text-[11px] opacity-55 font-mono shrink-0 ml-2">{{ opt.size }}</span>
              </button>
            </div>
          </Teleport>
        </div>
      </div>
    </div>

    <!-- Section 2: Text Alignment (Figma Node 181:6033) -->
    <div class="content-stretch flex flex-col items-start p-[24px] shrink-0 w-full" data-node-id="181:6033">
      <div class="content-stretch flex gap-3 items-center justify-between shrink-0 w-full" data-node-id="181:6059">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black whitespace-nowrap shrink-0" data-node-id="181:6060">
          {{ pick('Alignment', 'Perataan Teks') }}
        </p>
        <div class="flex items-center gap-[12px] shrink-0" data-node-id="181:6061">
          <!-- Align Left -->
          <button 
            @click="setAlignment('left')"
            :class="currentAlignment === 'left' ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
            class="size-[32px] rounded-[8px] flex items-center justify-center cursor-pointer"
            :title="pick('Align Left', 'Rata Kiri')"
            data-node-id="181:6062"
          >
            <AlignLeft class="w-4 h-4" />
          </button>

          <!-- Align Center -->
          <button 
            @click="setAlignment('center')"
            :class="currentAlignment === 'center' ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
            class="size-[32px] rounded-[8px] flex items-center justify-center cursor-pointer"
            :title="pick('Align Center', 'Rata Tengah')"
            data-node-id="181:6066"
          >
            <AlignCenter class="w-4 h-4" />
          </button>

          <!-- Align Right -->
          <button 
            @click="setAlignment('right')"
            :class="currentAlignment === 'right' ? 'apple-glass-btn-dark' : 'apple-glass-btn'"
            class="size-[32px] rounded-[8px] flex items-center justify-center cursor-pointer"
            :title="pick('Align Right', 'Rata Kanan')"
            data-node-id="181:6071"
          >
            <AlignRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { X, ChevronDown, AlignLeft, AlignCenter, AlignRight } from 'lucide-vue-next';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import AiRefineButton from './AiRefineButton.vue';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick } = useI18n();
const isDropdownOpen = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);
const isBodyDropdownOpen = ref(false);
const bodyDropdownRef = ref<HTMLElement | null>(null);
const sidebarTextareaRef = ref<HTMLTextAreaElement | null>(null);

const { style: popoverStyle, menuRef } = useModalPopover(dropdownRef, isDropdownOpen, { matchWidth: true });
const { style: bodyPopoverStyle, menuRef: bodyMenuRef } = useModalPopover(bodyDropdownRef, isBodyDropdownOpen, { matchWidth: true });

const hasBodyText = computed(() => {
  const p = targetWidget.value?.props;
  return Boolean(p?.hasBody || p?.variant === 'title-body' || p?.bodyText !== undefined);
});

const isBilingualCampaign = computed(() =>
  Boolean((editorStore.currentPage?.page_settings as any)?.bilingualEnabled || (editorStore.pages[0]?.page_settings as any)?.bilingualEnabled)
);
const isEditingId = computed(() => isBilingualCampaign.value && editorStore.previewGuestLocale === 'id');

const textContent = computed({
  get: () => isEditingId.value
    ? (targetWidget.value?.props?.i18n?.id?.text ?? '')
    : (targetWidget.value?.props?.text || ''),
  set: (val: string) => {
    if (!targetWidget.value) return;
    if (isEditingId.value) {
      const prev = targetWidget.value.props?.i18n || {};
      editorStore.updateWidgetProps(targetWidget.value.id, {
        i18n: { ...prev, id: { ...(prev.id || {}), text: val } }
      });
    } else {
      editorStore.updateWidgetProps(targetWidget.value.id, { text: val });
    }
  }
});

const bodyTextContent = computed({
  get: () => isEditingId.value
    ? (targetWidget.value?.props?.i18n?.id?.bodyText ?? '')
    : (targetWidget.value?.props?.bodyText || ''),
  set: (val: string) => {
    if (!targetWidget.value) return;
    if (isEditingId.value) {
      const prev = targetWidget.value.props?.i18n || {};
      editorStore.updateWidgetProps(targetWidget.value.id, {
        i18n: { ...prev, id: { ...(prev.id || {}), bodyText: val } }
      });
    } else {
      editorStore.updateWidgetProps(targetWidget.value.id, { bodyText: val });
    }
  }
});

function toggleBodyText() {
  if (!targetWidget.value) return;
  const next = !hasBodyText.value;
  if (next) {
    editorStore.updateWidgetProps(targetWidget.value.id, {
      hasBody: true,
      variant: 'title-body',
      bodyText: targetWidget.value.props?.bodyText ?? 'Write supporting body text, instructions, or event details here.',
      bodyTypographyStyle: targetWidget.value.props?.bodyTypographyStyle || 'body-text'
    });
  } else {
    editorStore.updateWidgetProps(targetWidget.value.id, {
      hasBody: false,
      variant: 'editorial',
      bodyText: undefined
    });
  }
}

const typographyOptions = computed(() => [
  { id: 'headline-1', label: pick('Headline 1', 'Judul Besar 1'), size: '32px', desc: pick('Big main title', 'Judul utama paling besar'), previewClass: 'font-medium' },
  { id: 'heading-2', label: pick('Heading 2', 'Judul 2'), size: '22px', desc: pick('Section heading', 'Judul bagian'), previewClass: 'font-medium' },
  { id: 'heading-3', label: pick('Heading 3', 'Judul 3'), size: '18px', desc: pick('Sub-section heading', 'Subjudul bagian'), previewClass: 'font-medium' },
  { id: 'subtext-lead', label: pick('Lead Text', 'Teks Pengantar'), size: '16px', desc: pick('Intro text or bold subheading', 'Teks pengantar atau subjudul tegas'), previewClass: 'font-medium' },
  { id: 'body-text', label: pick('Body Text', 'Teks Isi'), size: '12px', desc: pick('Regular readable paragraph', 'Paragraf biasa yang mudah dibaca'), previewClass: 'font-normal text-[12px]' },
  { id: 'body-text-medium', label: pick('Body Medium', 'Teks Isi Tebal'), size: '12px', desc: pick('Slightly bold body copy', 'Teks isi dengan sedikit penekanan'), previewClass: 'font-medium text-[12px]' },
  { id: 'caption', label: pick('Caption', 'Keterangan'), size: '11px', desc: pick('Short notes and instructions', 'Catatan singkat dan instruksi'), previewClass: 'font-normal text-[11px]' },
  { id: 'legal-micro', label: pick('Fine Print', 'Catatan Kecil'), size: '11px', desc: pick('Footnotes, terms, and small details', 'Catatan kaki, syarat, dan detail kecil'), previewClass: 'font-normal text-[11px] text-neutral-500' }
]);

const targetWidget = computed(() => {
  if (editorStore.selectedWidget && editorStore.selectedWidget.type === 'TextBanner') {
    return editorStore.selectedWidget;
  }
  // Fallback to first TextBanner widget if none currently selected
  return editorStore.currentPage.widget_tree.find(w => w.type === 'TextBanner') || null;
});

const currentTypographyId = computed(() => {
  return targetWidget.value?.props?.typographyStyle || 'headline-1';
});

const currentTypographyLabel = computed(() => {
  const opt = typographyOptions.value.find(o => o.id === currentTypographyId.value);
  return opt ? opt.label : pick('Headline 1', 'Judul Besar 1');
});

const currentBodyTypographyId = computed(() => {
  return targetWidget.value?.props?.bodyTypographyStyle || 'body-text';
});

const currentBodyTypographyLabel = computed(() => {
  const opt = typographyOptions.value.find(o => o.id === currentBodyTypographyId.value);
  return opt ? opt.label : pick('Body Text', 'Teks Isi');
});

const currentAlignment = computed(() => {
  return targetWidget.value?.props?.textAlign || 'left';
});

function selectTypography(id: string) {
  if (targetWidget.value) {
    editorStore.updateWidgetProps(targetWidget.value.id, { typographyStyle: id });
  }
  isDropdownOpen.value = false;
}

function selectBodyTypography(id: string) {
  if (targetWidget.value) {
    editorStore.updateWidgetProps(targetWidget.value.id, { bodyTypographyStyle: id });
  }
  isBodyDropdownOpen.value = false;
}

function setAlignment(align: 'left' | 'center' | 'right') {
  if (targetWidget.value) {
    editorStore.updateWidgetProps(targetWidget.value.id, { textAlign: align });
  }
}
</script>
