<template>
  <!-- Invite Check Setup Sidebar (Unified 707 Studio Inspector Rail Tokens) -->
  <aside
    v-if="isOpen && widget"
    @click.stop
    @wheel.stop
    class="editor-sidedrawer editor-sidedrawer-right editor-inspector-rail max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:max-h-[82vh] max-sm:rounded-b-none max-sm:rounded-t-[24px] max-sm:shadow-[0_-16px_40px_rgba(0,0,0,0.22)] max-sm:z-[55] max-sm:animate-apple-slide-up flex flex-col overflow-hidden select-none"
    data-name="Guest Verification Setup Sidebar"
  >
    <!-- Mobile Sheet Drag Handle Pill -->
    <div class="sm:hidden w-10 h-1 bg-black/20 rounded-full mx-auto mt-2.5 mb-1 shrink-0 self-center" />

    <!-- Compact Pixelmator Single-Row Header -->
    <div class="flex items-center justify-between gap-2 px-[16px] pt-[14px] pb-[11px] shrink-0 w-full border-b-[0.5px] border-[#f0f0f0]">
      <div class="flex items-center gap-2 min-w-0">
        <p class="font-sans font-medium text-[14px] leading-[18px] tracking-[-0.012em] text-black whitespace-nowrap">
          {{ pick('Invite Check', 'Cek Undangan') }}
        </p>
        <span class="text-[10.5px] font-medium px-1.5 py-0.5 rounded-full bg-black/5 text-neutral-600 shrink-0 whitespace-nowrap">
          WhatsApp
        </span>
      </div>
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

    <!-- Single Scrollable Apple Disclosure Body -->
    <div class="flex-1 overflow-y-auto w-full pb-[24px] no-scrollbar flex flex-col">
      <!-- 1. Heading & Prompt -->
      <InspectorSection
        :title="pick('Heading & Prompt', 'Judul & Pesan')"
        :default-open="true"
        :summary="activeHeadingSizeLabel"
      >
        <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Heading + Size Segmented Pills -->
          <div class="flex flex-col gap-[6px] w-full">
            <div class="flex items-center justify-between gap-2">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Heading', 'Judul') }}
              </p>
              <div class="flex items-center gap-1">
                <button
                  v-for="sz in headingSizeOptions"
                  :key="sz.id"
                  type="button"
                  @click="setTitleTypography(sz.id)"
                  :class="activeTitleTypographyId === sz.id ? 'apple-glass-btn-dark font-medium' : 'apple-glass-btn text-neutral-700'"
                  class="h-[24px] px-2 rounded-[6px] font-707 text-[10.5px] flex items-center justify-center cursor-pointer transition-all"
                >
                  {{ sz.label }}
                </button>
              </div>
            </div>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                :value="widget.props.title || ''"
                @input="updateProp('title', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="VIP ACCESS VERIFICATION"
                class="w-full pr-[30px] text-[13px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase tracking-tight"
              />
              <AiRefineButton
                :text="widget.props.title"
                field-role="heading"
                widget-type="AccessVerification"
                :sibling-context="widget.props.subtitle"
                @apply="updateProp('title', $event)"
              />
            </div>
          </div>

          <!-- Subtitle -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Subtitle', 'Subjudul') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[64px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
              <textarea
                :value="widget.props.subtitle || ''"
                @input="updateProp('subtitle', ($event.target as HTMLTextAreaElement).value)"
                rows="2"
                placeholder="Enter your registered WhatsApp number to verify your invitation and continue."
                class="w-full pr-[30px] text-[12.5px] font-707 text-black bg-transparent outline-none resize-y placeholder:text-neutral-400 leading-[18px]"
              />
              <AiRefineButton
                :text="widget.props.subtitle"
                field-role="subtitle"
                widget-type="AccessVerification"
                :sibling-context="widget.props.title"
                :multiline="true"
                @apply="updateProp('subtitle', $event)"
              />
            </div>
          </div>

          <!-- Input Placeholder -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Input Placeholder', 'Teks Contoh Kolom') }}
            </p>
            <div class="border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                :value="widget.props.placeholder || ''"
                @input="updateProp('placeholder', ($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="812 1234 5678"
                class="w-full text-[13px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>
        </div>
      </InspectorSection>

      <!-- 2. Bottom Button & Next Step -->
      <InspectorSection
        :title="pick('Bottom Button', 'Tombol Bawah')"
        :default-open="true"
        :summary="pick('Sticky', 'Menempel')"
      >
        <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full border-b border-[#f0f0f0]">
          <!-- Button Label -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Button Label', 'Label Tombol') }}
            </p>
            <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
              <input
                :value="widget.props.buttonLabel || ''"
                @input="updateButtonLabel(($event.target as HTMLInputElement).value)"
                type="text"
                placeholder="VERIFY & CONTINUE"
                class="w-full pr-[30px] text-[13px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400 uppercase tracking-tight"
              />
              <AiRefineButton
                :text="widget.props.buttonLabel"
                field-role="button"
                widget-type="AccessVerification"
                :sibling-context="widget.props.title"
                @apply="updateButtonLabel($event)"
              />
            </div>
          </div>

          <!-- Button Style (Solid Black | Clean White — Unified Apple Glass Buttons) -->
          <div class="flex flex-col gap-[6px] w-full">
            <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
              {{ pick('Button Style', 'Gaya Tombol') }}
            </p>
            <div class="grid grid-cols-2 gap-1.5 w-full">
              <button
                type="button"
                @click="setButtonVariant('black')"
                :class="activeButtonVariant === 'black' ? 'apple-glass-btn-dark font-medium shadow-xs' : 'apple-glass-btn text-neutral-700'"
                class="h-[34px] px-3 rounded-[8px] font-707 text-[12px] flex items-center justify-center transition-all cursor-pointer"
              >
                {{ pick('Solid Black', 'Hitam Pekat') }}
              </button>
              <button
                type="button"
                @click="setButtonVariant('white')"
                :class="activeButtonVariant === 'white' ? 'apple-glass-btn-dark font-medium shadow-xs' : 'apple-glass-btn text-neutral-700'"
                class="h-[34px] px-3 rounded-[8px] font-707 text-[12px] flex items-center justify-center transition-all cursor-pointer"
              >
                {{ pick('Clean White', 'Putih Bersih') }}
              </button>
            </div>
          </div>

          <!-- Page After Verified (Unified Apple Glass Popover Dropdown) -->
          <div class="flex flex-col gap-[6px] w-full">
            <div class="flex items-center gap-1.5">
              <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
                {{ pick('Page After Verified', 'Halaman Setelah Lolos') }}
              </p>
              <InfoHint :text="pick('Where guests go automatically once their invited number is verified.', 'Halaman tujuan otomatis setelah nomor undangan tamu terverifikasi.')" />
            </div>

            <div class="relative w-full" ref="targetDropdownRef">
              <button
                type="button"
                @click="isTargetDropdownOpen = !isTargetDropdownOpen"
                class="apple-glass-btn flex h-[38px] items-center justify-between px-[14px] py-[6px] rounded-[8px] w-full cursor-pointer bg-white"
              >
                <span class="font-707 font-normal text-[12px] leading-[18px] text-black whitespace-nowrap truncate">
                  {{ selectedTargetPageLabel }}
                </span>
                <ChevronDown
                  class="w-4 h-4 text-black transition-transform duration-150 shrink-0 ml-2"
                  :class="isTargetDropdownOpen ? 'rotate-180' : ''"
                />
              </button>

              <Teleport to="body">
                <div
                  v-if="isTargetDropdownOpen"
                  ref="targetMenuRef"
                  :style="targetPopoverStyle"
                  class="editor-glass-popover rounded-[12px] overflow-y-auto py-1 animate-in fade-in duration-150 select-none"
                >
                  <button
                    type="button"
                    @click="selectTargetPage('')"
                    :class="!currentTargetPageId ? 'bg-black/5 font-medium text-black' : 'text-neutral-700 hover:bg-black/5'"
                    class="w-full text-left px-3.5 py-2 text-[12px] font-707 flex items-center justify-between gap-2 transition-colors cursor-pointer border-b border-neutral-100 last:border-b-0"
                  >
                    <span>{{ pick('Next Page (Automatic)', 'Halaman Berikutnya (Otomatis)') }}</span>
                    <Check v-if="!currentTargetPageId" class="size-3.5 shrink-0" />
                  </button>
                  <button
                    v-for="pg in funnelTargetPages"
                    :key="pg.id"
                    type="button"
                    @click="selectTargetPage(pg.id)"
                    :class="currentTargetPageId === pg.id ? 'bg-black/5 font-medium text-black' : 'text-neutral-700 hover:bg-black/5'"
                    class="w-full text-left px-3.5 py-2 text-[12px] font-707 flex items-center justify-between gap-2 transition-colors cursor-pointer border-b border-neutral-100 last:border-b-0"
                  >
                    <span class="leading-snug">{{ pg.label }}</span>
                    <Check v-if="currentTargetPageId === pg.id" class="size-3.5 shrink-0" />
                  </button>
                </div>
              </Teleport>
            </div>

            <button
              v-if="needsNextPageAction"
              type="button"
              @click="addAndLinkNextPage"
              class="apple-glass-btn w-full h-[32px] rounded-[8px] font-707 text-[11.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all mt-0.5"
            >
              <Plus class="size-3.5" />
              <span>{{ pick('Add Next Page', 'Tambah Halaman Berikutnya') }}</span>
            </button>
          </div>
        </div>
      </InspectorSection>

      <!-- 3. "Why we need this" Reassurance Note -->
      <InspectorSection
        :title="pick('&quot;Why we need this&quot; Note', 'Info &quot;Kenapa ini diperlukan&quot;')"
        :default-open="true"
        :summary="isWhyWeNeedThisEnabled ? pick('On', 'Aktif') : pick('Off', 'Nonaktif')"
      >
        <div class="flex flex-col gap-[14px] px-[20px] py-[16px] w-full">
          <!-- Standard Apple Liquid Glass Toggle Switch -->
          <div class="flex items-center justify-between gap-3 w-full">
            <div class="flex flex-col min-w-0">
              <span class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Show helper link & pop-up', 'Tampilkan tautan & pop-up bantuan') }}
              </span>
              <span class="font-707 text-[11px] leading-[15px] text-neutral-500">
                {{ pick('Reassures guests why their number is needed.', 'Menjelaskan kepada tamu kenapa nomor mereka diminta.') }}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="isWhyWeNeedThisEnabled"
              @click="updateProp('showWhyWeNeedThis', !isWhyWeNeedThisEnabled)"
              class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
              :class="{ 'is-on': isWhyWeNeedThisEnabled }"
            >
              <span
                class="apple-glass-switch-thumb size-[18px]"
                :class="isWhyWeNeedThisEnabled ? 'translate-x-[18px]' : 'translate-x-0'"
              />
            </button>
          </div>

          <template v-if="isWhyWeNeedThisEnabled">
            <!-- Link Label -->
            <div class="flex flex-col gap-[6px] w-full">
              <p class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Link Label', 'Label Tautan') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
                <input
                  :value="widget.props.whyWeNeedThisLabel || ''"
                  @input="updateProp('whyWeNeedThisLabel', ($event.target as HTMLInputElement).value)"
                  type="text"
                  placeholder="Why we need this"
                  class="w-full pr-[30px] text-[12.5px] font-707 text-black bg-transparent outline-none placeholder:text-neutral-400"
                />
                <AiRefineButton
                  :text="widget.props.whyWeNeedThisLabel"
                  field-role="notice link"
                  widget-type="AccessVerification"
                  @apply="updateProp('whyWeNeedThisLabel', $event)"
                />
              </div>
            </div>

            <!-- Bottom Sheet Explanation Copy -->
            <div class="flex flex-col gap-[6px] w-full">
              <p class="font-707 font-medium text-[12.5px] leading-[17px] text-black">
                {{ pick('Pop-up Explanation', 'Penjelasan Pop-up') }}
              </p>
              <div class="relative border-[0.5px] border-[#aaa] focus-within:border-black border-solid flex min-h-[78px] items-start px-[14px] py-[8px] rounded-[8px] w-full bg-white transition-colors">
                <textarea
                  :value="widget.props.whyWeNeedThisBody || ''"
                  @input="updateProp('whyWeNeedThisBody', ($event.target as HTMLTextAreaElement).value)"
                  rows="3"
                  placeholder="Explain why you ask for this (shown in a bottom sheet when tapped)."
                  class="w-full pr-[30px] text-[12px] font-707 text-black bg-transparent outline-none resize-y placeholder:text-neutral-400 leading-[18px]"
                />
                <AiRefineButton
                  :text="widget.props.whyWeNeedThisBody"
                  field-role="modal body"
                  widget-type="AccessVerification"
                  :sibling-context="widget.props.whyWeNeedThisLabel"
                  :multiline="true"
                  @apply="updateProp('whyWeNeedThisBody', $event)"
                />
              </div>
            </div>
          </template>

          <!-- Invited List Setup Note -->
          <div class="p-3 rounded-[12px] bg-neutral-50/90 border border-black/5 text-[11px] leading-[16px] text-neutral-600 mt-1">
            <template v-if="isId">
              Upload daftar tamu (Excel/CSV) di <strong class="text-black font-medium">Hub → Tamu → Daftar Undangan</strong>, lalu aktifkan <strong class="text-black font-medium">Daftar Undangan</strong> di <strong class="text-black font-medium">Aturan</strong>.
            </template>
            <template v-else>
              Upload your guest Excel/CSV in <strong class="text-black font-medium">Hub → Guest Database → Invited List</strong>, then turn on <strong class="text-black font-medium">Invited List</strong> in <strong class="text-black font-medium">Rules</strong>.
            </template>
          </div>
        </div>
      </InspectorSection>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { X, ChevronDown, Check, Plus } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { useModalPopover } from '../common/modalPopover.ts';
import InfoHint from '../common/InfoHint.vue';
import InspectorSection from './InspectorSection.vue';
import AiRefineButton from './AiRefineButton.vue';
import { getFunnelTargetPages, resolveTargetPageIndex } from './ctaActions.ts';

defineProps<{
  isOpen: boolean;
}>();

defineEmits<{
  (e: 'close'): void;
}>();

const editorStore = useEditorStore();
const { pick, isId } = useI18n();

const targetDropdownRef = ref<HTMLElement | null>(null);
const isTargetDropdownOpen = ref(false);
const { style: targetPopoverStyle, menuRef: targetMenuRef } = useModalPopover(
  targetDropdownRef,
  isTargetDropdownOpen,
  { matchWidth: true }
);

const headingSizeOptions = [
  { id: 'heading-1', label: 'H1' },
  { id: 'heading-2', label: 'H2' },
  { id: 'heading-3', label: 'H3' },
  { id: 'heading-4', label: 'H4' }
];

const widget = computed(() => {
  if (editorStore.selectedWidget?.type === 'AccessVerification') {
    return editorStore.selectedWidget;
  }
  return editorStore.currentPage.widget_tree.find(w => w.type === 'AccessVerification') || null;
});

const activeTitleTypographyId = computed(() =>
  String(widget.value?.props?.titleTypographyStyle || widget.value?.props?.typographyStyle || 'heading-3')
);

const activeHeadingSizeLabel = computed(() => {
  const match = headingSizeOptions.find(sz => sz.id === activeTitleTypographyId.value);
  return match ? match.label : 'H3';
});

const activeButtonVariant = computed<'black' | 'white'>(() =>
  (widget.value?.props?.buttonVariant || widget.value?.props?.variant || 'black') === 'white' ? 'white' : 'black'
);

const isWhyWeNeedThisEnabled = computed(() => widget.value?.props?.showWhyWeNeedThis !== false);

const currentTargetPageId = computed(() =>
  String(widget.value?.props?.targetPageId || widget.value?.props?.ctaTargetPageId || '')
);

const funnelTargetPages = computed(() =>
  getFunnelTargetPages(editorStore.pages || [], editorStore.currentPage?.id).filter(p => !p.isCurrent)
);

const selectedTargetPageLabel = computed(() => {
  if (!currentTargetPageId.value) {
    return pick('Next Page (Automatic)', 'Halaman Berikutnya (Otomatis)');
  }
  const found = funnelTargetPages.value.find(pg => pg.id === currentTargetPageId.value);
  return found ? found.label : pick('Next Page (Automatic)', 'Halaman Berikutnya (Otomatis)');
});

const needsNextPageAction = computed(() => {
  if (!widget.value) return false;
  const resolved = resolveTargetPageIndex(
    editorStore.pages || [],
    editorStore.activePageIndex,
    currentTargetPageId.value
  );
  return resolved < 0;
});

function updateProp(key: string, value: any) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, { [key]: value });
}

function selectTargetPage(pageId: string) {
  isTargetDropdownOpen.value = false;
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    targetPageId: pageId,
    ctaTargetPageId: pageId
  });
}

function addAndLinkNextPage() {
  if (!widget.value) return;
  const currentIdx = editorStore.activePageIndex;
  const verificationWidgetId = widget.value.id;
  const newPage = editorStore.insertPageAt(currentIdx + 1);
  if (newPage?.id) {
    editorStore.updateWidgetPropsOnPage(currentIdx, verificationWidgetId, {
      targetPageId: newPage.id,
      ctaTargetPageId: newPage.id
    });
    editorStore.focusPage(currentIdx);
    editorStore.selectWidget(verificationWidgetId);
    editorStore.openVerificationSidebar();
  }
}

function setTitleTypography(styleId: string) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    titleTypographyStyle: styleId,
    typographyStyle: styleId
  });
}

function updateButtonLabel(value: string) {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    buttonLabel: value,
    label: value
  });
}

function setButtonVariant(variant: 'black' | 'white') {
  if (!widget.value) return;
  editorStore.updateWidgetProps(widget.value.id, {
    buttonVariant: variant,
    variant
  });
}
</script>
