<template>
  <!-- Document Upload Setup Sidebar Menu (Matching 707 Global Editor UI & Apple Glass Standards) -->
  <aside 
    v-if="isOpen && targetWidget"
    ref="sidebarRef"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Document Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto my-2.5 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
        File Upload
      </p>
      <button
        type="button"
        @click="$emit('close')"
        class="editor-drawer-close apple-press"
        title="Close"
        aria-label="Close"
      >
        <X class="w-[13.5px] h-[13.5px] stroke-[2]" />
      </button>
    </div>

    <!-- Single Scrollable Apple Disclosure Body (Zero Tabs) -->
    <div class="flex-1 overflow-y-auto w-full pb-[20px] no-scrollbar flex flex-col">
      <!-- 1. General & Label (Open by default) -->
      <InspectorSection title="General & Label" :default-open="true">
      <!-- Title Input -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex flex-col gap-[6px] w-full">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            Label
          </p>
          <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="title"
              placeholder="e.g. UPLOAD ID"
              class="w-full text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase tracking-tight"
            />
          </div>
        </div>

        <!-- Subtitle / Instruction -->
        <div class="flex flex-col gap-[6px] w-full pt-1">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            Helper Text
          </p>
          <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[38px] items-center px-[14px] py-2 rounded-[8px] w-full bg-white transition-colors">
            <textarea 
              v-model="subtitle"
              rows="2"
              placeholder="e.g. Upload a PDF or photo (max 10MB)"
              class="w-full text-[12px] font-707 text-black focus:outline-none placeholder:text-neutral-400 resize-none font-normal"
            />
          </div>
        </div>

        <!-- Field Name / Identifier in Submissions -->
        <div class="flex flex-col gap-[6px] w-full pt-1">
          <div class="flex items-center gap-1.5">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              Field Key
            </p>
            <InfoHint text="Column name used for this upload in Guest List and CSV exports." />
          </div>
          <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
            <input 
              v-model="fieldName"
              placeholder="e.g. id_card"
              class="w-full text-[13px] font-707 font-mono text-black focus:outline-none placeholder:text-neutral-400"
            />
          </div>
        </div>
      </div>

      <!-- Quick Preset Suggestions -->
      <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] shrink-0 w-full">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          Presets
        </p>
        <div class="flex flex-wrap gap-2 w-full">
          <button 
            v-for="preset in presets" 
            :key="preset.title"
            @click="applyPreset(preset)"
            type="button"
            class="apple-glass-btn text-[12px] px-3 py-1.5 rounded-[8px] font-707 font-medium hover:border-black cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Plus class="size-3 text-neutral-500" />
            <span>{{ preset.label }}</span>
          </button>
        </div>
      </div>
      </InspectorSection>

      <!-- 2. Allowed File Types & Limits -->
      <InspectorSection title="File Types & Size Limit" :summary="`${maxSizeMb} MB max`">
      <!-- Allowed Categories Section -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            Allowed File Types
          </p>
          <InfoHint text="Restrict which file formats guests can upload." />
        </div>
        <div class="grid grid-cols-1 gap-2.5 w-full">
          <button
            v-for="cat in formatCategories"
            :key="cat.id"
            type="button"
            @click="toggleCategory(cat.id)"
            class="flex items-center justify-between p-3 rounded-[8px] border transition-all cursor-pointer text-left"
            :class="allowedCategories.includes(cat.id) 
              ? 'bg-neutral-50 border-black shadow-xs' 
              : 'bg-white border-[#e5e5e5] hover:border-black/30'"
          >
            <div class="flex items-center gap-3">
              <div class="size-8 rounded-[6px] bg-neutral-100 flex items-center justify-center shrink-0">
                <component :is="cat.icon" class="size-4 text-black" />
              </div>
              <div class="flex flex-col">
                <span class="font-707 font-medium text-[13px] text-black">{{ cat.label }}</span>
                <span class="font-707 text-[11px] text-neutral-400 font-mono">{{ cat.extensions.join(', ') }}</span>
              </div>
            </div>
            <div 
              class="size-5 rounded-full border flex items-center justify-center transition-all"
              :class="allowedCategories.includes(cat.id) ? 'bg-black border-black text-white' : 'border-neutral-300 bg-white'"
            >
              <Check v-if="allowedCategories.includes(cat.id)" class="size-3 stroke-[2.5]" />
            </div>
          </button>
        </div>
      </div>

      <!-- Max File Size Limit -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            Max Size
          </p>
          <InfoHint text="Maximum file size allowed per upload (in MB)." />
        </div>
        <div class="grid grid-cols-4 gap-2 w-full">
          <button
            v-for="size in [2, 5, 10, 25]"
            :key="size"
            type="button"
            @click="maxSizeMb = size"
            class="h-[36px] rounded-[8px] font-707 text-[12px] flex items-center justify-center transition-all cursor-pointer"
            :class="maxSizeMb === size 
              ? 'apple-glass-btn-dark font-medium shadow-xs' 
              : 'apple-glass-btn text-neutral-600'"
          >
            {{ size }} MB
          </button>
        </div>
      </div>

      <!-- Single vs Multiple Files -->
      <div class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            File Limit
          </p>
          <InfoHint text="Allow a single file or multiple files in this upload box." />
        </div>
        <div class="grid grid-cols-2 gap-2 w-full">
          <button
            type="button"
            @click="setAllowMultiple(false)"
            class="h-[38px] rounded-[8px] font-707 text-[12px] flex items-center justify-center transition-all cursor-pointer"
            :class="!allowMultiple 
              ? 'apple-glass-btn-dark font-medium shadow-xs' 
              : 'apple-glass-btn text-neutral-600'"
          >
            Single File
          </button>
          <button
            type="button"
            @click="setAllowMultiple(true)"
            class="h-[38px] rounded-[8px] font-707 text-[12px] flex items-center justify-center transition-all cursor-pointer"
            :class="allowMultiple 
              ? 'apple-glass-btn-dark font-medium shadow-xs' 
              : 'apple-glass-btn text-neutral-600'"
          >
            Up to 3 Files
          </button>
        </div>
      </div>
      </InspectorSection>

      <!-- 3. Rules & Validation -->
      <InspectorSection title="Rules & Validation" :summary="isRequired ? 'Required' : 'Optional'">
      <!-- Required Toggle -->
      <div class="content-stretch flex items-center justify-between p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            Required
          </p>
          <InfoHint text="Prevent moving forward until at least one file is uploaded." />
        </div>
        <button
          type="button"
          role="switch"
          :aria-checked="isRequired"
          @click="isRequired = !isRequired"
          class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
          :class="{ 'is-on': isRequired }"
        >
          <span 
            class="apple-glass-switch-thumb h-[17px] w-[17px]"
            :class="isRequired ? 'translate-x-[18px]' : 'translate-x-0'"
          />
        </button>
      </div>

      <!-- Delete / Remove Widget Button -->
      <div class="p-[24px] w-full">
        <button
          type="button"
          @click="removeWidget"
          class="apple-glass-btn-danger w-full h-[38px] rounded-full font-sans text-[12px] font-medium flex items-center justify-center gap-2 cursor-pointer"
        >
          <Trash2 class="size-3.5" />
          <span>Delete Upload</span>
        </button>
      </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import InfoHint from '../common/InfoHint.vue';
import InspectorSection from './InspectorSection.vue';
import {
  UPLOAD_FORMAT_CATEGORIES,
  getExtensionsForCategories,
  toggleUploadCategoryList,
  type UploadFormatCategoryId
} from './uploadFieldConfig.ts';
import { 
  X,
  FileText, 
  Image, 
  Table, 
  Check, 
  Plus, 
  Trash2 
} from 'lucide-vue-next';

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();

const targetWidget = computed(() => {
  if (editorStore.selectedWidget?.type === 'DocumentUpload') {
    return editorStore.selectedWidget;
  }
  return editorStore.currentPage.widget_tree.find(w => w.type === 'DocumentUpload') || null;
});

const categoryIconMap: Record<UploadFormatCategoryId, any> = {
  documents: FileText,
  images: Image,
  spreadsheets: Table
};

const formatCategories = UPLOAD_FORMAT_CATEGORIES.map((c) => ({
  ...c,
  icon: categoryIconMap[c.id]
}));

const presets = [
  {
    label: 'National ID / KTP',
    title: 'UPLOAD NATIONAL ID / KTP',
    subtitle: 'Upload a clear photo or PDF of your official ID / KTP',
    fieldName: 'ktp_id_document',
    categories: ['documents', 'images'],
    maxSize: 10
  },
  {
    label: 'Payment Transfer Slip',
    title: 'UPLOAD PAYMENT PROOF',
    subtitle: 'Upload screenshot or PDF receipt of your bank transfer',
    fieldName: 'payment_proof',
    categories: ['documents', 'images'],
    maxSize: 5
  },
  {
    label: 'Student / Member Card',
    title: 'STUDENT / MEMBER ID',
    subtitle: 'Upload your active student card or employee badge',
    fieldName: 'student_member_card',
    categories: ['documents', 'images'],
    maxSize: 5
  },
  {
    label: 'Portfolio / Deck',
    title: 'UPLOAD PORTFOLIO / DECK',
    subtitle: 'Upload your presentation or portfolio in PDF format (Max 25MB)',
    fieldName: 'portfolio_deck',
    categories: ['documents'],
    maxSize: 25
  }
];

const title = computed({
  get: () => targetWidget.value?.props?.title || 'UPLOAD DOCUMENT',
  set: (v) => updateProps({ title: v })
});

const subtitle = computed({
  get: () => targetWidget.value?.props?.subtitle || '',
  set: (v) => updateProps({ subtitle: v })
});

const fieldName = computed({
  get: () => targetWidget.value?.props?.fieldName || 'document_upload',
  set: (v) => updateProps({ fieldName: v })
});

const allowedCategories = computed({
  get: () => (targetWidget.value?.props?.allowedCategories || ['documents', 'images']) as string[],
  set: (cats: string[]) => {
    const exts = getExtensionsForCategories(cats);
    updateProps({ 
      allowedCategories: cats,
      allowedExtensions: exts
    });
  }
});

const maxSizeMb = computed({
  get: () => targetWidget.value?.props?.maxSizeMb || 10,
  set: (size) => updateProps({ maxSizeMb: size })
});

const allowMultiple = computed({
  get: () => targetWidget.value?.props?.allowMultiple === true,
  set: (v) => updateProps({ allowMultiple: v, maxFiles: v ? 3 : 1 })
});

const isRequired = computed({
  get: () => targetWidget.value?.props?.required === true,
  set: (v) => updateProps({ required: v })
});

function toggleCategory(catId: UploadFormatCategoryId) {
  allowedCategories.value = toggleUploadCategoryList(allowedCategories.value, catId);
}

function setAllowMultiple(multiple: boolean) {
  allowMultiple.value = multiple;
}

function applyPreset(p: typeof presets[0]) {
  const exts: string[] = [];
  p.categories.forEach(c => {
    const match = formatCategories.find(fc => fc.id === c);
    if (match) exts.push(...match.extensions);
  });
  updateProps({
    title: p.title,
    subtitle: p.subtitle,
    fieldName: p.fieldName,
    allowedCategories: p.categories,
    allowedExtensions: exts,
    maxSizeMb: p.maxSize
  });
  editorStore.showToast(`Applied "${p.label}" preset`);
}

function updateProps(patch: Record<string, any>) {
  if (!targetWidget.value) return;
  editorStore.updateWidgetProps(targetWidget.value.id, patch);
}

function removeWidget() {
  if (!targetWidget.value) return;
  editorStore.removeWidget(targetWidget.value.id);
  emit('close');
}
</script>

