<template>
  <!-- CONTENT SECTION -->
  <template v-if="section === 'content' || section === 'all'">
    <!-- Layout Mode Selector: Single vs Dual Buttons -->
    <div class="content-stretch flex flex-col gap-[12px] items-start p-[24px] pb-[18px] shrink-0 w-full border-b border-[#f0f0f0]">
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Button Layout', 'Jumlah Tombol') }}
          </p>
          <InfoHint :text="pick('Show one main button or two separate buttons (like Yes / No or Agree / Disagree).', 'Tampilkan satu tombol utama atau dua tombol terpisah (mis. Ya / Tidak atau Setuju / Tolak).')" />
        </div>
        <div class="flex gap-[6px] items-center">
          <button
            type="button"
            @click="layoutMode = 'single'"
            :class="layoutMode === 'single' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="px-3 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer transition-all"
          >
            {{ pick('Single', '1 Tombol') }}
          </button>
          <button
            type="button"
            @click="layoutMode = 'dual'"
            :class="layoutMode === 'dual' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="px-3 h-[30px] rounded-[6px] flex items-center justify-center font-707 text-[12px] cursor-pointer transition-all"
          >
            {{ pick('Dual', '2 Tombol') }}
          </button>
        </div>
      </div>

      <!-- Dual Grid Alignment (Side by Side vs Stacked Top-Bottom) -->
      <div v-if="layoutMode === 'dual'" class="flex items-center justify-between w-full pt-2 border-t border-black/5">
        <p class="font-707 font-medium text-[12px] text-neutral-800">
          {{ pick('Arrangement', 'Susunan') }}
        </p>
        <div class="flex gap-[6px] items-center">
          <button
            type="button"
            @click="dualOrientation = 'horizontal'"
            :class="dualOrientation === 'horizontal' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] cursor-pointer transition-all"
          >
            {{ pick('Side by Side', 'Sejajar') }}
          </button>
          <button
            type="button"
            @click="dualOrientation = 'vertical'"
            :class="dualOrientation === 'vertical' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] cursor-pointer transition-all"
          >
            {{ pick('Stacked', 'Bertumpuk') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Primary Button Label -->
    <div
      class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full"
      :class="(layoutMode === 'dual' || section === 'all') ? 'border-b border-[#f0f0f0]' : ''"
    >
      <div class="flex flex-col gap-[6px] w-full">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ layoutMode === 'dual' ? pick('Button 1 Text', 'Teks Tombol 1') : pick('Button Text', 'Teks Tombol') }}
        </p>
        <div class="relative border border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
          <input
            v-model="buttonLabel"
            :placeholder="layoutMode === 'dual' ? pick('YES', 'YA') : (isHero ? pick('e.g. Enter Raffle', 'cth. Daftar Sekarang') : pick('e.g. CONTINUE', 'cth. LANJUT'))"
            class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase"
          />
          <AiRefineButton
            :text="buttonLabel"
            field-role="button"
            :widget-type="widget?.type || 'ActionButton'"
            @apply="buttonLabel = $event"
          />
        </div>
      </div>
    </div>

    <!-- Secondary Button Label (Dual Mode Only) -->
    <div
      v-if="layoutMode === 'dual'"
      class="content-stretch flex flex-col gap-[14px] items-start p-[24px] pb-[20px] shrink-0 w-full animate-in fade-in duration-150"
      :class="section === 'all' ? 'border-b border-[#f0f0f0]' : ''"
    >
      <div class="flex flex-col gap-[6px] w-full">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Button 2 Text', 'Teks Tombol 2') }}
        </p>
        <div class="relative border border-[#aaa] focus-within:border-black border-solid flex h-[38px] items-center px-[14px] rounded-[8px] w-full bg-white transition-colors">
          <input
            v-model="secondaryButtonLabel"
            :placeholder="pick('NO', 'TIDAK')"
            class="w-full pr-[30px] text-[13px] font-707 text-black focus:outline-none placeholder:text-neutral-400 uppercase"
          />
          <AiRefineButton
            :text="secondaryButtonLabel"
            field-role="secondary button"
            :widget-type="widget?.type || 'ActionButton'"
            :sibling-context="buttonLabel"
            @apply="secondaryButtonLabel = $event"
          />
        </div>
      </div>
    </div>
  </template>

  <!-- STYLE & POSITION SECTION -->
  <template v-if="section === 'style' || section === 'all'">
    <!-- Style Presets (Single Mode) -->
    <div
      v-if="shouldShowStylePresets && layoutMode === 'single'"
      class="content-stretch flex flex-col gap-[12px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]"
    >
      <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
        {{ pick('Button Style', 'Gaya Tombol') }}
      </p>
      <div class="grid grid-cols-4 gap-[6px] items-center w-full">
        <button
          type="button"
          @click="setVariant('black')"
          :class="currentVariant === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
          class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
        >
          {{ pick('Black', 'Hitam') }}
        </button>
        <button
          type="button"
          @click="setVariant('white')"
          :class="currentVariant === 'white' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
          class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
        >
          {{ pick('White', 'Putih') }}
        </button>
        <button
          type="button"
          @click="setVariant('ghost')"
          :class="currentVariant === 'ghost' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
          class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
        >
          {{ pick('Outline', 'Garis') }}
        </button>
        <button
          type="button"
          @click="setVariant('custom')"
          :class="currentVariant === 'custom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
          class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center gap-[5px] px-[8px] py-[4px] rounded-[8px] text-[11.5px] font-707 cursor-pointer"
        >
          <span
            class="size-[10px] rounded-full border border-black/20 shrink-0"
            :style="{ backgroundColor: customButtonColor }"
          />
          <span>{{ pick('Color', 'Warna') }}</span>
        </button>
      </div>

      <!-- Optional Adobe-Style Solid Color Picker for Button -->
      <div v-if="currentVariant === 'custom'" class="w-full pt-[4px]">
        <StudioColorPicker
          v-model="customButtonColor"
          default-color="#0D72CB"
          :default-open="true"
        />
      </div>

      <!-- Button Interaction Mode: Tap vs Slide to Confirm (ActionButton single mode) -->
      <div v-if="widget.type === 'ActionButton'" class="w-full flex flex-col gap-[8px] pt-[12px] border-t border-black/[0.06]">
        <p class="font-707 font-medium text-[12px] leading-[16px] text-black">
          {{ pick('Interaction', 'Interaksi Tombol') }}
        </p>
        <div class="grid grid-cols-2 gap-[6px] w-full">
          <button
            type="button"
            @click="setInteractionMode('tap')"
            :class="interactionMode === 'tap' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="h-[34px] px-[10px] rounded-[8px] text-[11.5px] font-707 cursor-pointer flex items-center justify-center"
          >
            {{ pick('Tap Button', 'Tombol Klik') }}
          </button>
          <button
            type="button"
            @click="setInteractionMode('slide')"
            :class="interactionMode === 'slide' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="h-[34px] px-[10px] rounded-[8px] text-[11.5px] font-707 cursor-pointer flex items-center justify-center"
          >
            {{ pick('Slide to Confirm', 'Geser Konfirmasi') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Style Presets (Dual Mode) -->
    <div
      v-if="shouldShowStylePresets && layoutMode === 'dual'"
      class="content-stretch flex flex-col gap-[16px] items-start p-[24px] pb-[20px] shrink-0 w-full border-b border-[#f0f0f0]"
    >
      <div class="flex flex-col gap-[8px] w-full">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Button 1 Style', 'Gaya Tombol 1') }}
        </p>
        <div class="grid grid-cols-4 gap-[6px] items-center w-full">
          <button
            type="button"
            @click="setVariant('black')"
            :class="currentVariant === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
          >
            {{ pick('Black', 'Hitam') }}
          </button>
          <button
            type="button"
            @click="setVariant('white')"
            :class="currentVariant === 'white' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
          >
            {{ pick('White', 'Putih') }}
          </button>
          <button
            type="button"
            @click="setVariant('ghost')"
            :class="currentVariant === 'ghost' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
          >
            {{ pick('Outline', 'Garis') }}
          </button>
          <button
            type="button"
            @click="setVariant('custom')"
            :class="currentVariant === 'custom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center gap-[4px] px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
          >
            <span
              class="size-[9px] rounded-full border border-black/20 shrink-0"
              :style="{ backgroundColor: customButtonColor }"
            />
            <span>{{ pick('Color', 'Warna') }}</span>
          </button>
        </div>

        <div v-if="currentVariant === 'custom'" class="w-full pt-[4px]">
          <StudioColorPicker
            v-model="customButtonColor"
            default-color="#0D72CB"
            :default-open="true"
          />
        </div>
      </div>

      <div class="flex flex-col gap-[8px] w-full pt-1">
        <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
          {{ pick('Button 2 Style', 'Gaya Tombol 2') }}
        </p>
        <div class="grid grid-cols-4 gap-[6px] items-center w-full">
          <button
            type="button"
            @click="setSecondaryVariant('white')"
            :class="currentSecondaryVariant === 'white' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
          >
            {{ pick('White', 'Putih') }}
          </button>
          <button
            type="button"
            @click="setSecondaryVariant('ghost')"
            :class="currentSecondaryVariant === 'ghost' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
          >
            {{ pick('Outline', 'Garis') }}
          </button>
          <button
            type="button"
            @click="setSecondaryVariant('black')"
            :class="currentSecondaryVariant === 'black' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
          >
            {{ pick('Black', 'Hitam') }}
          </button>
          <button
            type="button"
            @click="setSecondaryVariant('custom')"
            :class="currentSecondaryVariant === 'custom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="whitespace-nowrap content-stretch flex h-[34px] items-center justify-center gap-[4px] px-[6px] py-[4px] rounded-[8px] text-[11px] font-707 cursor-pointer"
          >
            <span
              class="size-[9px] rounded-full border border-black/20 shrink-0"
              :style="{ backgroundColor: secondaryCustomColor }"
            />
            <span>{{ pick('Color', 'Warna') }}</span>
          </button>
        </div>

        <div v-if="currentSecondaryVariant === 'custom'" class="w-full pt-[4px]">
          <StudioColorPicker
            v-model="secondaryCustomColor"
            default-color="#111111"
            :default-open="true"
          />
        </div>
      </div>

      <!-- Sticky Dual Bar Background Mode (Transparent to float over Hero Banner vs Solid Bar) -->
      <div
        v-if="currentPositionMode === 'sticky-bottom'"
        class="flex items-center justify-between w-full pt-3 border-t border-black/5 gap-2"
      >
        <div class="flex items-center gap-1.5 min-w-0">
          <p class="font-707 font-medium text-[12px] text-neutral-800 truncate">
            {{ pick('Bar Background', 'Latar Bar') }}
          </p>
          <InfoHint :text="pick('Transparent floats dual buttons directly over the Hero Banner with no white backdrop.', 'Transparan membuat 2 tombol melayang langsung di depan Hero Banner tanpa latar putih.')" />
        </div>
        <div class="flex gap-[6px] items-center shrink-0">
          <button
            type="button"
            @click="setDualBarBackground('transparent')"
            :class="currentDualBarBackground === 'transparent' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] cursor-pointer transition-all"
          >
            {{ pick('Transparent', 'Transparan') }}
          </button>
          <button
            type="button"
            @click="setDualBarBackground('solid')"
            :class="currentDualBarBackground === 'solid' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] cursor-pointer transition-all"
          >
            {{ pick('Solid', 'Solid') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Position Layout Mode -->
    <div
      class="content-stretch flex flex-col gap-[14px] items-start p-[24px] shrink-0 w-full"
      :class="section === 'all' ? 'border-b border-[#f0f0f0]' : ''"
    >
      <div class="flex items-center justify-between w-full gap-2">
        <div class="flex items-center gap-1.5">
          <p class="font-707 font-medium text-[13px] leading-[18px] text-black">
            {{ pick('Position', 'Posisi') }}
          </p>
          <InfoHint :text="pick('Normal places the button with your content. Sticky Bottom keeps it pinned to the bottom of the screen.', 'Normal menempatkan tombol mengikuti konten. Tempel Bawah membuat tombol selalu menempel di bawah layar.')" />
        </div>
        <div class="flex gap-[6px] items-center">
          <button
            v-for="pos in positionModes"
            :key="pos.value"
            type="button"
            @click="setPositionMode(pos.value)"
            :class="currentPositionMode === pos.value ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
            class="px-3 min-w-[84px] h-[32px] rounded-[6px] flex items-center justify-center font-707 text-[12px] whitespace-nowrap cursor-pointer"
          >
            {{ pos.label }}
          </button>
        </div>
      </div>

      <!-- Sticky Notice / Page Targeting -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="transform opacity-0 -translate-y-2"
        enter-to-class="transform opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="transform opacity-100 translate-y-0"
        leave-to-class="transform opacity-0 -translate-y-2"
      >
        <div v-if="currentPositionMode === 'sticky-bottom' && isHero" class="flex items-center justify-between w-full pt-1">
          <span class="font-707 text-[12px] text-neutral-500">
            {{ pick('Shown on this page only', 'Hanya tampil di halaman ini') }}
          </span>
          <span class="font-707 text-[10px] text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-[4px] border border-neutral-200">
            {{ pick('This Page', 'Halaman Ini') }}
          </span>
        </div>

        <div v-else-if="currentPositionMode === 'sticky-bottom'" class="flex flex-col gap-[10px] w-full pt-1">
          <div class="flex items-center justify-between w-full gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <p class="font-707 font-medium text-[12px] text-neutral-600 truncate">
                {{ pick('Show on Pages', 'Tampil di Halaman') }}
              </p>
              <InfoHint :text="pick('Pick which pages should show this sticky bottom button.', 'Pilih halaman mana saja yang menampilkan tombol tempel bawah ini.')" />
            </div>
            <div class="flex gap-[6px] items-center shrink-0">
              <button
                type="button"
                @click="setStickyScope('current')"
                :class="currentStickyScope === 'current' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] whitespace-nowrap cursor-pointer"
              >
                {{ pick('This Page', 'Halaman Ini') }}
              </button>
              <button
                type="button"
                @click="setStickyScope('all')"
                :class="currentStickyScope === 'all' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] whitespace-nowrap cursor-pointer"
              >
                {{ pick('All Pages', 'Semua') }}
              </button>
              <button
                type="button"
                @click="setStickyScope('custom')"
                :class="currentStickyScope === 'custom' ? 'apple-glass-btn-dark font-medium shadow-sm' : 'apple-glass-btn'"
                class="px-2.5 h-[28px] rounded-[6px] flex items-center justify-center font-707 text-[11px] whitespace-nowrap cursor-pointer"
              >
                {{ pick('Pick Pages', 'Pilih') }}
              </button>
            </div>
          </div>

          <div v-if="currentStickyScope === 'custom'" class="flex flex-col gap-1.5 pt-1">
            <div
              v-for="(page, idx) in editorStore.pages"
              :key="page.id"
              @click="togglePageSticky(page.id)"
              class="flex items-center justify-between p-2 rounded-[6px] bg-white/80 border border-neutral-200 hover:border-black/40 cursor-pointer transition-colors"
            >
              <div class="flex items-center gap-2">
                <input
                  type="checkbox"
                  :checked="isPageStickySelected(page.id)"
                  @click.stop="togglePageSticky(page.id)"
                  class="rounded accent-black cursor-pointer"
                />
                <span class="font-707 text-[12px] text-black">
                  {{ pick('Page {n}: {name}', 'Halaman {n}: {name}', { n: idx + 1, name: page.page_name || page.title || pick('Untitled', 'Tanpa Judul') }) }}
                </span>
              </div>
              <span v-if="editorStore.currentPage.id === page.id" class="text-[9px] font-mono uppercase bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded">
                {{ pick('Active', 'Aktif') }}
              </span>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </template>

  <!-- ACTION SECTION -->
  <template v-if="section === 'action' || section === 'all'">
    <div class="content-stretch flex flex-col items-start p-[24px] shrink-0 w-full" :class="layoutMode === 'dual' ? 'border-b border-[#f0f0f0]' : ''">
      <CtaActionControl
        :widget="widget"
        target="primary"
        :label="layoutMode === 'dual' ? pick('Button 1 Action', 'Aksi Tombol 1') : pick('Button Action', 'Aksi Tombol')"
        :hint="pick('Choose what happens when someone taps this button.', 'Pilih aksi saat tamu menekan tombol ini.')"
        :is-modal-disallowed="isModalDisallowed"
        :control-width-class="controlWidthClass"
      />
    </div>

    <div
      v-if="layoutMode === 'dual'"
      class="content-stretch flex flex-col items-start p-[24px] shrink-0 w-full animate-in fade-in duration-150"
    >
      <CtaActionControl
        :widget="widget"
        target="secondary"
        :label="pick('Button 2 Action', 'Aksi Tombol 2')"
        :hint="pick('Pick a separate action for Button 2 (like opening a link, pop-up, or jumping to a page).', 'Atur aksi terpisah untuk Tombol 2 (mis. buka tautan, pop-up, atau pindah halaman).')"
        :is-modal-disallowed="isModalDisallowed"
        :control-width-class="controlWidthClass"
      />
    </div>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import CtaActionControl from './CtaActionControl.vue';
import InfoHint from '../common/InfoHint.vue';
import StudioColorPicker from '../common/StudioColorPicker.vue';
import AiRefineButton from './AiRefineButton.vue';
import { normalizeHex } from '../../utils/colorUtils.ts';
import type { WidgetItem } from '../../types/editor.ts';

const props = withDefaults(defineProps<{
  widget: WidgetItem;
  section: 'content' | 'style' | 'action' | 'all';
  shouldShowStylePresets?: boolean;
  controlWidthClass?: string;
}>(), {
  shouldShowStylePresets: true,
  controlWidthClass: 'w-full'
});

const editorStore = useEditorStore();
const { pick } = useI18n();
const isHero = computed(() => props.widget.type === 'HeroDrop');

const layoutMode = computed({
  get: () => (props.widget.props?.layoutMode === 'dual' ? 'dual' : 'single'),
  set: (val: 'single' | 'dual') => {
    editorStore.updateWidgetProps(props.widget.id, {
      layoutMode: val,
      secondaryLabel: props.widget.props?.secondaryLabel || 'NO',
      secondaryVariant: props.widget.props?.secondaryVariant || 'white',
      secondaryActionType: props.widget.props?.secondaryActionType || 'modal',
      secondaryOpenInNewTab: props.widget.props?.secondaryOpenInNewTab ?? true,
      dualOrientation: props.widget.props?.dualOrientation || 'horizontal',
      ...(val === 'dual' ? { interactionMode: 'tap' } : {}),
      ...(isHero.value ? { isCtaEnabled: true, showButton: true } : {})
    });
  }
});

const interactionMode = computed<'tap' | 'slide'>(() =>
  props.widget.props?.interactionMode === 'slide' ? 'slide' : 'tap'
);

function setInteractionMode(mode: 'tap' | 'slide') {
  editorStore.updateWidgetProps(props.widget.id, {
    interactionMode: mode
  });
}

const dualOrientation = computed({
  get: () => props.widget.props?.dualOrientation || 'horizontal',
  set: (val: 'horizontal' | 'vertical') => {
    editorStore.updateWidgetProps(props.widget.id, { dualOrientation: val });
  }
});

const buttonLabel = computed({
  get: () => {
    if (isHero.value) {
      return props.widget.props?.buttonText ?? props.widget.props?.ctaLabel ?? props.widget.props?.label ?? '';
    }
    return props.widget.props?.label ?? props.widget.props?.buttonText ?? props.widget.props?.ctaLabel ?? '';
  },
  set: (val: string) => {
    if (isHero.value) {
      editorStore.updateWidgetProps(props.widget.id, {
        buttonText: val,
        ctaLabel: val,
        isCtaEnabled: true,
        showButton: true
      });
    } else {
      editorStore.updateWidgetProps(props.widget.id, { label: val });
    }
  }
});

const secondaryButtonLabel = computed({
  get: () => props.widget.props?.secondaryLabel ?? '',
  set: (val: string) => {
    editorStore.updateWidgetProps(props.widget.id, { secondaryLabel: val });
  }
});

const currentVariant = computed(() => {
  return props.widget.props?.variant || props.widget.props?.buttonVariant || 'black';
});

const customButtonColor = computed<string>({
  get: () => normalizeHex(props.widget.props?.customColor, '#0D72CB'),
  set: (hex: string) => {
    editorStore.updateWidgetProps(props.widget.id, {
      variant: 'custom',
      buttonVariant: 'custom',
      customColor: normalizeHex(hex, '#0D72CB')
    });
  }
});

function setVariant(variant: 'black' | 'white' | 'ghost' | 'custom') {
  editorStore.updateWidgetProps(props.widget.id, {
    variant,
    buttonVariant: variant,
    ...(variant === 'custom' && !props.widget.props?.customColor ? { customColor: customButtonColor.value } : {})
  });
}

const currentSecondaryVariant = computed(() => {
  return props.widget.props?.secondaryVariant || 'white';
});

const secondaryCustomColor = computed<string>({
  get: () => normalizeHex(props.widget.props?.secondaryCustomColor, '#111111'),
  set: (hex: string) => {
    editorStore.updateWidgetProps(props.widget.id, {
      secondaryVariant: 'custom',
      secondaryCustomColor: normalizeHex(hex, '#111111')
    });
  }
});

function setSecondaryVariant(v: 'white' | 'black' | 'ghost' | 'custom') {
  editorStore.updateWidgetProps(props.widget.id, {
    secondaryVariant: v,
    ...(v === 'custom' && !props.widget.props?.secondaryCustomColor ? { secondaryCustomColor: secondaryCustomColor.value } : {})
  });
}

const pageHasHeroBanner = computed(() => {
  const tree = editorStore.currentPage?.widget_tree || [];
  return tree.some(w => !w.isHidden && w.type === 'HeroDrop');
});

const currentDualBarBackground = computed<'transparent' | 'solid'>(() => {
  const explicit = props.widget.props?.dualBarBackground;
  if (explicit === 'transparent' || explicit === 'solid') return explicit;
  return pageHasHeroBanner.value ? 'transparent' : 'solid';
});

function setDualBarBackground(mode: 'transparent' | 'solid') {
  editorStore.updateWidgetProps(props.widget.id, { dualBarBackground: mode });
}

const positionModes = computed(() => {
  if (isHero.value) {
    return [
      { label: pick('In Banner', 'Di Banner'), value: 'in-flow' },
      { label: pick('Sticky Bottom', 'Tempel Bawah'), value: 'sticky-bottom' }
    ] as const;
  }
  return [
    { label: pick('Normal', 'Normal'), value: 'in-flow' },
    { label: pick('Sticky Bottom', 'Tempel Bawah'), value: 'sticky-bottom' }
  ] as const;
});

const currentPositionMode = computed(() => {
  if (isHero.value) {
    return props.widget.props?.ctaPositionMode || props.widget.props?.positionMode || 'in-flow';
  }
  return props.widget.props?.positionMode || 'in-flow';
});

const currentStickyScope = computed(() => {
  return props.widget.props?.stickyScope || 'current';
});

const isModalDisallowed = computed(() => {
  return !isHero.value && currentPositionMode.value === 'sticky-bottom' && currentStickyScope.value === 'all';
});

function setPositionMode(mode: 'in-flow' | 'sticky-bottom') {
  const isStickyAll = !isHero.value && mode === 'sticky-bottom' && currentStickyScope.value === 'all';
  const updates: Record<string, any> = {
    positionMode: mode,
    stickyPageIds: props.widget.props?.stickyPageIds || [editorStore.currentPage.id],
    ...(isHero.value ? { ctaPositionMode: mode } : {})
  };
  if (isStickyAll && props.widget.props?.actionType === 'modal') {
    updates.actionType = 'submit';
  }
  editorStore.updateWidgetProps(props.widget.id, updates);
}

function setStickyScope(scope: 'current' | 'all' | 'custom') {
  const defaultPageIds = scope === 'all'
    ? editorStore.pages.map(p => p.id)
    : [editorStore.currentPage.id];
  const updates: Record<string, any> = {
    stickyScope: scope,
    stickyPageIds: props.widget.props?.stickyPageIds || defaultPageIds
  };
  if (scope === 'all' && currentPositionMode.value === 'sticky-bottom' && props.widget.props?.actionType === 'modal') {
    updates.actionType = 'submit';
  }
  editorStore.updateWidgetProps(props.widget.id, updates);
}

function isPageStickySelected(pageId: string): boolean {
  const pageIds: string[] = props.widget.props?.stickyPageIds || [];
  return pageIds.includes(pageId);
}

function togglePageSticky(pageId: string) {
  const currentList: string[] = [...(props.widget.props?.stickyPageIds || [])];
  const idx = currentList.indexOf(pageId);
  if (idx >= 0) {
    currentList.splice(idx, 1);
  } else {
    currentList.push(pageId);
  }
  editorStore.updateWidgetProps(props.widget.id, { stickyPageIds: currentList });
}
</script>

