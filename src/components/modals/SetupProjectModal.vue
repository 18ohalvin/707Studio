<template>
  <Transition name="apple-modal-fade" :duration="{ enter: 350, leave: 200 }">
    <div
      v-if="isOpen && !showGoalStage"
      class="setup-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 select-none"
      :class="isDark ? 'is-dark' : 'is-light'"
      @click.self="handleBackdropClick"
    >
      <!-- Centered Apple Liquid Glass Modal (707 Studio v2.5 Spec) -->
      <section
        class="setup-modal relative flex flex-col w-full max-w-[440px] p-[24px] rounded-[24px] font-sans overflow-hidden"
        :class="isDark ? 'setup-modal-dark text-[#f5f5f5]' : 'setup-modal-light text-[#111111]'"
        role="dialog"
        aria-modal="true"
        aria-labelledby="setup-project-title"
        data-node-id="224:9590"
        data-name="Setup your Project Modal"
      >
        <!-- Header -->
        <div class="flex items-start justify-between gap-4 w-full mb-[20px]" data-node-id="224:9592">
          <div class="flex flex-col gap-[3px] min-w-0">
            <h2
              id="setup-project-title"
              class="text-[19px] font-medium leading-[24px] tracking-[-0.015em]"
              :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
              data-node-id="224:9594"
            >
              {{ pick('Create New Campaign', 'Buat Campaign Baru') }}
            </h2>
            <p
              class="text-[12.5px] font-normal leading-[17px]"
              :class="isDark ? 'text-[#9ca3af]' : 'text-[#6e6e73]'"
              data-node-id="224:9597"
            >
              {{ pick('Give your campaign a name, set the schedule, and customize the link.', 'Kasih nama campaign, atur jadwalnya, dan sesuaikan link-nya.') }}
            </p>
          </div>

          <button
            type="button"
            @click="emit('close')"
            class="setup-close-btn apple-press"
            :class="isDark ? 'is-dark' : 'is-light'"
            :title="pick('Close (Esc)', 'Tutup (Esc)')"
            :aria-label="pick('Close', 'Tutup')"
            data-node-id="224:9595"
          >
            <X class="w-[14px] h-[14px] stroke-[2]" />
          </button>
        </div>

        <!-- Form Body -->
        <form @submit.prevent="handleCreate" class="flex flex-col w-full" data-node-id="224:9598">
          <div class="flex flex-col gap-[16px] w-full" data-node-id="224:9599">
            <!-- Field 1: Project Name -->
            <div class="flex flex-col gap-[6px] w-full">
              <label
                for="setup-project-name"
                class="text-[12px] font-medium leading-[16px]"
                :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
              >
                {{ pick('Campaign name', 'Nama campaign') }}
              </label>
              <input
                id="setup-project-name"
                v-model="campaignName"
                ref="nameInputRef"
                type="text"
                :placeholder="pick('e.g. Weekend Pop-Up — Nov 2026', 'mis. Pop-Up Akhir Pekan — Nov 2026')"
                required
                class="setup-input w-full h-[44px] px-[14px] rounded-[12px] text-[13.5px] font-normal outline-none transition-all"
                :class="isDark ? 'is-dark' : 'is-light'"
                data-node-id="224:9600"
              />
            </div>

            <!-- Optional Brand Workspace Picker (Superadmin or multi-brand users) -->
            <div v-if="canPickBrand" class="flex flex-col gap-[6px] w-full">
              <label
                for="setup-brand-select"
                class="text-[12px] font-medium leading-[16px]"
                :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
              >
                {{ pick('Brand', 'Brand') }}
              </label>
              <div class="relative w-full">
                <select
                  id="setup-brand-select"
                  v-model="selectedBrandSlug"
                  class="setup-input w-full h-[42px] pl-[14px] pr-[34px] rounded-[12px] text-[13px] font-normal outline-none appearance-none cursor-pointer transition-all"
                  :class="isDark ? 'is-dark' : 'is-light'"
                >
                  <option
                    v-for="b in selectableBrands"
                    :key="b.slug"
                    :value="b.slug"
                    :class="isDark ? 'bg-[#1a1a1c] text-white' : 'bg-white text-black'"
                  >
                    {{ b.name }} (/{{ b.slug }})
                  </option>
                </select>
                <ChevronDown
                  class="w-[14px] h-[14px] pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2"
                  :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                />
              </div>
            </div>

            <!-- Field 2: Event Format (Apple 3-Item Segmented Glass Track) -->
            <div class="flex flex-col gap-[8px] w-full">
              <div class="flex items-center justify-between">
                <span
                  class="text-[12px] font-medium leading-[16px] inline-flex items-center gap-1.5"
                  :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
                >
                  <span>{{ pick('Event schedule', 'Jadwal acara') }}</span>
                  <InfoHint
                    :text="pick('Sets how dates appear on guest QR passes and PDF tickets.', 'Mengatur cara tanggal tampil di tiket QR dan PDF tamu.')"
                  />
                </span>
              </div>

              <div
                class="setup-seg-track relative grid grid-cols-3 p-[4px] rounded-[14px] w-full"
                :class="isDark ? 'is-dark' : 'is-light'"
                role="radiogroup"
                :aria-label="pick('Event schedule', 'Jadwal event')"
              >
                <!-- Smooth Sliding Glass Pill Indicator -->
                <div
                  class="setup-seg-slider"
                  :class="isDark ? 'is-dark' : 'is-light'"
                  :style="{ transform: `translateX(${activeFormatIndex * 100}%)` }"
                  aria-hidden="true"
                />

                <button
                  type="button"
                  role="radio"
                  :aria-checked="eventType === 'daily_rolling'"
                  @click="eventType = 'daily_rolling'"
                  class="setup-seg-option apple-press"
                  :class="[isDark ? 'is-dark' : 'is-light', eventType === 'daily_rolling' ? 'is-active' : '']"
                >
                  <span class="inline-flex items-center gap-[5px] text-[11.5px] leading-none">
                    <Repeat class="w-[12.5px] h-[12.5px] shrink-0" />
                    <span>{{ pick('Daily Event', 'Harian') }}</span>
                  </span>
                  <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Resets daily', 'Reset tiap hari') }}</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  :aria-checked="eventType === 'single'"
                  @click="eventType = 'single'"
                  class="setup-seg-option apple-press"
                  :class="[isDark ? 'is-dark' : 'is-light', eventType === 'single' ? 'is-active' : '']"
                >
                  <span class="inline-flex items-center gap-[5px] text-[11.5px] leading-none">
                    <Calendar class="w-[12.5px] h-[12.5px] shrink-0" />
                    <span>{{ pick('Single Day', 'Satu Hari') }}</span>
                  </span>
                  <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('1 fixed date', '1 tanggal pasti') }}</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  :aria-checked="eventType === 'multiday'"
                  @click="eventType = 'multiday'"
                  class="setup-seg-option apple-press"
                  :class="[isDark ? 'is-dark' : 'is-light', eventType === 'multiday' ? 'is-active' : '']"
                >
                  <span class="inline-flex items-center gap-[5px] text-[11.5px] leading-none">
                    <CalendarRange class="w-[12.5px] h-[12.5px] shrink-0" />
                    <span>{{ pick('Multi-Day', 'Multi-Hari') }}</span>
                  </span>
                  <span class="text-[10px] mt-[3px] opacity-70 leading-none">{{ pick('Guest picks date', 'Tamu pilih tanggal') }}</span>
                </button>
              </div>

              <!-- Animated Dynamic Format Content Shell (smooth height & crossfade) -->
              <div ref="formatShellRef" class="format-panel-shell relative w-full">
                <Transition
                  name="format-swap"
                  @before-leave="onFormatBeforeLeave"
                  @enter="onFormatEnter"
                  @after-enter="onFormatAfterEnter"
                >
                  <!-- Daily Rolling Date Range -->
                  <div
                    v-if="eventType === 'daily_rolling'"
                    key="daily_rolling"
                    class="flex flex-col gap-[7px] w-full pt-[2px]"
                  >
                    <div class="grid grid-cols-2 gap-[8px] w-full">
                      <AppleGlassDatePicker
                        v-model="startDate"
                        :dark="isDark"
                        :placeholder="pick('Start date', 'Tanggal mulai')"
                        :label="pick('Campaign start date', 'Tanggal mulai campaign')"
                        :range-start="startDate"
                        :range-end="endDate"
                        @open-change="handlePickerOpenChange"
                      />
                      <AppleGlassDatePicker
                        v-model="endDate"
                        :dark="isDark"
                        :placeholder="pick('End date', 'Tanggal selesai')"
                        :label="pick('Campaign end date', 'Tanggal selesai campaign')"
                        :range-start="startDate"
                        :range-end="endDate"
                        @open-change="handlePickerOpenChange"
                      />
                    </div>
                    <p
                      class="text-[11px] leading-[15.5px] px-[2px]"
                      :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                    >
                      {{ pick('Passes show today’s date and the queue resets daily.', 'Tiket memakai tanggal hari itu dan antrean reset tiap hari.') }}
                    </p>
                  </div>

                  <!-- Single-Day Date -->
                  <div
                    v-else-if="eventType === 'single'"
                    key="single"
                    class="flex flex-col gap-[7px] w-full pt-[2px]"
                  >
                    <AppleGlassDatePicker
                      v-model="eventDate"
                      :dark="isDark"
                      :placeholder="pick('Pick event date', 'Pilih tanggal event')"
                      :label="pick('Event date', 'Tanggal event')"
                      @open-change="handlePickerOpenChange"
                    />
                    <p
                      class="text-[11px] leading-[15.5px] px-[2px]"
                      :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                    >
                      {{ pick('Shown automatically on guest QR passes and PDF tickets.', 'Otomatis tampil di tiket QR dan PDF tamu.') }}
                    </p>
                  </div>

                  <!-- Multi-Day Helper -->
                  <div
                    v-else
                    key="multiday"
                    class="w-full pt-[2px]"
                  >
                    <p
                      class="text-[11px] leading-[15.5px] px-[2px]"
                      :class="isDark ? 'text-[#9ca3af]' : 'text-[#737373]'"
                    >
                      {{ pick('Guests pick their preferred date or session in the form.', 'Tamu memilih tanggal atau sesi sendiri di formulir.') }}
                    </p>
                  </div>
                </Transition>
              </div>
            </div>

            <!-- Field 3: Campaign URL (Separated Prefix + Slug Input) -->
            <div class="flex flex-col gap-[6px] w-full">
              <label
                for="setup-project-slug"
                class="text-[12px] font-medium leading-[16px] inline-flex items-center gap-1.5"
                :class="isDark ? 'text-[#d4d4d8]' : 'text-[#404040]'"
              >
                <span>{{ pick('Campaign link', 'Link kampanye') }}</span>
                <InfoHint
                  :text="pick('The web address you share with guests. Auto-filled from the campaign name.', 'Alamat link yang kamu bagikan ke tamu. Terisi otomatis dari nama kampanye.')"
                />
              </label>
              <div
                class="setup-input-wrap h-[44px] rounded-[12px] flex items-center overflow-hidden transition-all w-full"
                :class="isDark ? 'is-dark' : 'is-light'"
                data-node-id="224:9602"
              >
                <span
                  class="h-full inline-flex items-center px-[12px] text-[12px] font-mono shrink-0 select-none border-r-[0.5px]"
                  :class="isDark
                    ? 'bg-white/[0.04] border-white/[0.09] text-[#9ca3af]'
                    : 'bg-[#111111]/[0.035] border-[#1b1b1b]/[0.08] text-[#737373]'"
                  data-node-id="224:9607"
                >
                  events.707.co.id/{{ targetBrandSlug }}/
                </span>
                <input
                  id="setup-project-slug"
                  v-model="campaignSlug"
                  @input="handleSlugInput"
                  type="text"
                  :placeholder="pick('your-campaign-link', 'nama-link-campaign')"
                  class="flex-1 min-w-0 h-full px-[11px] bg-transparent text-[13px] font-mono font-normal focus:outline-none border-none"
                  :class="isDark ? 'text-[#f5f5f5] placeholder:text-[#71717a]' : 'text-[#111111] placeholder:text-[#a3a3a3]'"
                  data-node-id="224:9608"
                />
              </div>
            </div>
          </div>

          <!-- Primary Action: Apple Liquid Glass Pill Button -->
          <div class="mt-[24px] w-full" data-node-id="224:9605">
            <button
              type="submit"
              :disabled="!campaignName.trim()"
              class="setup-primary-pill apple-press w-full"
              :class="isDark ? 'is-dark' : 'is-light'"
              data-node-id="I224:9605;176:5764"
            >
              <span>{{ pick('Create Campaign', 'Buat Campaign') }}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  </Transition>

  <!-- Full-Page 3D Studio Card Campaign Flow Picker (Appears right after Create Project) -->
  <CampaignGoalFlowStage
    :is-open="isOpen && showGoalStage"
    :dark="isDark"
    :project-title="campaignName.trim() || pick('New Campaign', 'Campaign Baru')"
    @back="showGoalStage = false"
    @close="handleCloseAll"
    @select="handleGoalSelected"
  />
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { X, Calendar, CalendarRange, Repeat, ChevronDown } from 'lucide-vue-next';
import AppleGlassDatePicker from '../common/AppleGlassDatePicker.vue';
import InfoHint from '../common/InfoHint.vue';
import CampaignGoalFlowStage from './CampaignGoalFlowStage.vue';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import type { CampaignGoal, EventConfig } from '../../types/editor.ts';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  dark?: boolean;
}>(), {
  dark: undefined,
});

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const router = useRouter();
const route = useRoute();
const editorStore = useEditorStore();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const themeStore = useThemeStore();
const { pick } = useI18n();

const isDark = computed(() => {
  if (typeof props.dark === 'boolean') return props.dark;
  return themeStore.isDark;
});

function formatReadableDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

const selectableBrands = computed(() => {
  const all = brandStore.brands || [];
  if (authStore.isSuperAdmin) {
    return all.length ? all : [{ slug: 'general', name: 'General' }];
  }
  const assigned = (authStore.currentUser?.assignedBrands || []).map(b => b.toLowerCase());
  if (assigned.includes('all')) {
    return all.length ? all : [{ slug: 'general', name: 'General' }];
  }
  const filtered = all.filter(b => assigned.includes(b.slug.toLowerCase()));
  if (filtered.length > 0) return filtered;
  return assigned.map(slug => ({ slug, name: slug.toUpperCase() }));
});

const canPickBrand = computed(() => selectableBrands.value.length > 1);
const selectedBrandSlug = ref('');

const targetBrandSlug = computed(() => {
  if (selectedBrandSlug.value) {
    return selectedBrandSlug.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'brand';
  }
  const userBrand = authStore.currentUser?.assignedBrands?.[0];
  let raw = '';
  if (!authStore.isSuperAdmin && userBrand && userBrand !== 'all') {
    raw = userBrand;
  } else if (brandStore.activeBrand?.slug) {
    raw = brandStore.activeBrand.slug;
  } else {
    raw = userBrand || 'brand';
  }
  return raw.toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'brand';
});

const campaignName = ref('');
const campaignSlug = ref('');
const isSlugManuallyEdited = ref(false);
const showGoalStage = ref(false);
const eventType = ref<'daily_rolling' | 'single' | 'multiday'>('daily_rolling');
const eventDate = ref(formatReadableDate(0));
const startDate = ref(formatReadableDate(0));
const endDate = ref(formatReadableDate(14));
const nameInputRef = ref<HTMLInputElement | null>(null);
const formatShellRef = ref<HTMLElement | null>(null);
let formatHeightTimer: number | null = null;
let lastPickerClosedAt = 0;

const activeFormatIndex = computed(() => {
  if (eventType.value === 'single') return 1;
  if (eventType.value === 'multiday') return 2;
  return 0;
});

function parseDateStamp(raw: string): number | null {
  const d = new Date(raw.trim());
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

watch(startDate, (nextStart) => {
  const s = parseDateStamp(nextStart);
  const e = parseDateStamp(endDate.value);
  if (s !== null && e !== null && e < s) {
    endDate.value = nextStart;
  }
});

watch(endDate, (nextEnd) => {
  const s = parseDateStamp(startDate.value);
  const e = parseDateStamp(nextEnd);
  if (s !== null && e !== null && s > e) {
    startDate.value = nextEnd;
  }
});

function handlePickerOpenChange(open: boolean) {
  if (!open) {
    lastPickerClosedAt = Date.now();
  }
}

function handleBackdropClick() {
  if (Date.now() - lastPickerClosedAt < 240) return;
  emit('close');
}

function onFormatBeforeLeave() {
  const shell = formatShellRef.value;
  if (!shell) return;
  if (formatHeightTimer) {
    window.clearTimeout(formatHeightTimer);
    formatHeightTimer = null;
  }
  const currentHeight = shell.getBoundingClientRect().height;
  shell.style.height = `${currentHeight}px`;
}

function onFormatEnter(el: Element) {
  const shell = formatShellRef.value;
  if (!shell) return;
  const targetHeight = (el as HTMLElement).offsetHeight;
  void shell.offsetHeight;
  shell.style.height = `${targetHeight}px`;
  formatHeightTimer = window.setTimeout(() => {
    shell.style.height = '';
    formatHeightTimer = null;
  }, 380);
}

function onFormatAfterEnter() {
  const shell = formatShellRef.value;
  if (!shell) return;
  if (formatHeightTimer) {
    window.clearTimeout(formatHeightTimer);
    formatHeightTimer = null;
  }
  shell.style.height = '';
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

watch(campaignName, (newName) => {
  if (!isSlugManuallyEdited.value) {
    campaignSlug.value = slugify(newName);
  }
});

function handleSlugInput() {
  if (!campaignSlug.value) {
    isSlugManuallyEdited.value = false;
    campaignSlug.value = slugify(campaignName.value);
  } else {
    isSlugManuallyEdited.value = campaignSlug.value !== slugify(campaignName.value);
  }
}

watch(() => props.isOpen, async (open) => {
  if (open) {
    brandStore.loadBrands();
    campaignName.value = '';
    campaignSlug.value = '';
    showGoalStage.value = false;
    eventType.value = 'daily_rolling';
    eventDate.value = formatReadableDate(0);
    startDate.value = formatReadableDate(0);
    endDate.value = formatReadableDate(14);
    isSlugManuallyEdited.value = false;

    const preferred = brandStore.activeBrand?.slug || selectableBrands.value[0]?.slug || '';
    selectedBrandSlug.value = preferred;

    await nextTick();
    nameInputRef.value?.focus();
  }
});

function handleCloseAll() {
  showGoalStage.value = false;
  emit('close');
}

function handleCreate() {
  if (!campaignName.value.trim()) return;
  showGoalStage.value = true;
}

function handleGoalSelected(payload: { goal: CampaignGoal; useRecommendedFlow: boolean }) {
  const title = campaignName.value.trim() || pick('Untitled Campaign', 'Campaign Tanpa Judul');
  const slug = campaignSlug.value.trim() || slugify(title) || undefined;
  const brandSlug = selectedBrandSlug.value
    || ((!authStore.isSuperAdmin && authStore.currentUser?.assignedBrands?.[0] && authStore.currentUser.assignedBrands[0] !== 'all')
      ? authStore.currentUser.assignedBrands[0]
      : (brandStore.activeBrand?.slug || undefined));

  const eventConfig: EventConfig = {
    eventType: eventType.value,
    eventDate: eventType.value === 'single' ? eventDate.value.trim() : (eventType.value === 'daily_rolling' ? startDate.value.trim() : ''),
    startDate: startDate.value.trim(),
    endDate: endDate.value.trim(),
    dailyQueueReset: eventType.value === 'daily_rolling'
  };

  editorStore.createNewProject(title, slug, undefined, brandSlug, eventConfig, {
    goal: payload.goal,
    useRecommendedFlow: payload.useRecommendedFlow
  });
  showGoalStage.value = false;
  emit('close');
  editorStore.triggerProjectLoading(3000);
  router.push('/editor');
}

function handleKeydown(e: KeyboardEvent) {
  if (props.isOpen && !showGoalStage.value && e.key === 'Escape') {
    emit('close');
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  if (formatHeightTimer) {
    window.clearTimeout(formatHeightTimer);
  }
});
</script>

<style scoped>
/* =========================================================================
   NEW PROJECT MODAL — UNIFIED 707 STUDIO v2.5 APPLE LIQUID GLASS TOKENS
   Strictly class-scoped (.is-dark / .is-light) — zero :global() rules
   ========================================================================= */
/* Backdrop: NO gaussian blur so background elements refract crisply through the glass modal */
.setup-backdrop.is-light {
  background: rgba(0, 0, 0, 0.06);
}

.setup-backdrop.is-dark {
  background: rgba(0, 0, 0, 0.28);
}

/* Rich Frosted Apple Liquid Glass Modal Surface */
.setup-modal {
  -webkit-backdrop-filter: blur(48px) saturate(195%);
  backdrop-filter: blur(48px) saturate(195%);
}

.setup-modal-light {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.94) 0%,
    rgba(248, 248, 250, 0.90) 55%,
    rgba(244, 244, 247, 0.93) 100%
  );
  border: 0.5px solid rgba(255, 255, 255, 0.88);
  box-shadow:
    0 0 0 0.5px rgba(27, 27, 27, 0.10),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.98),
    inset 0 -1px 0 rgba(27, 27, 27, 0.04),
    0 32px 84px -18px rgba(0, 0, 0, 0.22),
    0 8px 24px -6px rgba(0, 0, 0, 0.08);
}

.setup-modal-dark {
  background: linear-gradient(
    180deg,
    rgba(36, 36, 36, 0.94) 0%,
    rgba(25, 25, 25, 0.92) 55%,
    rgba(29, 29, 29, 0.94) 100%
  );
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    inset 0 -1px 0 rgba(255, 255, 255, 0.04),
    0 34px 90px -16px rgba(0, 0, 0, 0.74),
    0 8px 24px -6px rgba(0, 0, 0, 0.45);
}

/* Circular Liquid Glass Close Button */
.setup-close-btn {
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.setup-close-btn.is-light {
  border: 0.5px solid rgba(27, 27, 27, 0.10);
  background: rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 #ffffff, 0 1px 3px rgba(27, 27, 27, 0.05);
  color: #404040;
}
.setup-close-btn.is-light:hover {
  background: #ffffff;
  color: #000000;
}

.setup-close-btn.is-dark {
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #d4d4d8;
}
.setup-close-btn.is-dark:hover {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}

/* Inputs: 0.5px resting hairline -> 0.75px crisp focus */
.setup-input.is-light,
.setup-input-wrap.is-light {
  background: rgba(17, 17, 17, 0.035);
  border: 0.5px solid rgba(15, 23, 42, 0.14);
  color: #111111;
}
.setup-input.is-light::placeholder {
  color: #a3a3a3;
}
.setup-input.is-light:focus,
.setup-input-wrap.is-light:focus-within {
  background: #ffffff;
  border: 0.75px solid #000000;
}

.setup-input.is-dark,
.setup-input-wrap.is-dark {
  background: rgba(255, 255, 255, 0.06);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  color: #f5f5f5;
}
.setup-input.is-dark::placeholder {
  color: #71717a;
}
.setup-input.is-dark:focus,
.setup-input-wrap.is-dark:focus-within {
  background: rgba(255, 255, 255, 0.09);
  border: 0.75px solid rgba(255, 255, 255, 0.58);
}

/* Apple 3-Item Segmented Glass Track + Sliding Indicator */
.setup-seg-track.is-light {
  background: rgba(17, 17, 17, 0.05);
  border: 0.5px solid rgba(17, 17, 17, 0.08);
}

.setup-seg-track.is-dark {
  background: rgba(255, 255, 255, 0.06);
  border: 0.5px solid rgba(255, 255, 255, 0.10);
}

.setup-seg-slider {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  width: calc((100% - 8px) / 3);
  border-radius: 10px;
  pointer-events: none;
  z-index: 0;
  will-change: transform;
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

.setup-seg-slider.is-light {
  background: rgba(255, 255, 255, 0.96);
  border: 0.5px solid rgba(27, 27, 27, 0.09);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 10px rgba(0, 0, 0, 0.08);
}

.setup-seg-slider.is-dark {
  background: rgba(54, 54, 54, 0.90);
  border: 0.5px solid rgba(255, 255, 255, 0.15);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.13), 0 4px 14px rgba(0, 0, 0, 0.42);
}

.setup-seg-option {
  position: relative;
  z-index: 1;
  height: 46px;
  padding: 0 6px;
  border-radius: 10px;
  border: 0.5px solid transparent;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-weight: 400;
  transition: color 0.22s ease, opacity 0.22s ease;
}

.setup-seg-option.is-light {
  color: #525252;
}
.setup-seg-option.is-light:hover:not(.is-active) {
  color: #111111;
}
.setup-seg-option.is-light.is-active {
  color: #000000;
  font-weight: 500;
}

.setup-seg-option.is-dark {
  color: #a3a3a3;
}
.setup-seg-option.is-dark:hover:not(.is-active) {
  color: #ffffff;
}
.setup-seg-option.is-dark.is-active {
  color: #ffffff;
  font-weight: 500;
}

/* Smooth Modal Height Interpolation Shell for Event Format Body */
.format-panel-shell {
  overflow: hidden;
  transition: height 0.34s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: height;
}

.format-swap-enter-active {
  transition:
    opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1) 0.05s,
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1) 0.03s;
}
.format-swap-leave-active {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  pointer-events: none;
  transition:
    opacity 0.16s cubic-bezier(0.4, 0, 1, 1),
    transform 0.2s cubic-bezier(0.4, 0, 1, 1);
}
.format-swap-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.format-swap-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Apple Liquid Glass Pill Primary Button */
.setup-primary-pill {
  height: 46px;
  padding: 0 22px;
  border-radius: 9999px;
  font-size: 13.5px;
  font-weight: 500;
  letter-spacing: -0.01em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  transition:
    background-color 0.16s ease,
    box-shadow 0.16s ease,
    opacity 0.15s ease,
    transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);
}

.setup-primary-pill.is-light {
  background: #111111;
  color: #ffffff;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 18px rgba(17, 17, 17, 0.14);
}
.setup-primary-pill.is-light:hover:not(:disabled) {
  background: #262626;
}

.setup-primary-pill.is-dark {
  background: #ffffff;
  color: #000000;
  border: 0.5px solid rgba(255, 255, 255, 0.28);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 8px 22px rgba(0, 0, 0, 0.45);
}
.setup-primary-pill.is-dark:hover:not(:disabled) {
  background: #e5e5e5;
}

.setup-primary-pill:active:not(:disabled) {
  transform: scale(0.975);
}

.setup-primary-pill:disabled {
  opacity: 0.36;
  cursor: not-allowed;
}

/* Gentle Apple Liquid Glass Modal Open / Close Motion */
.apple-modal-fade-enter-active {
  transition: opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.apple-modal-fade-leave-active {
  transition: opacity 0.18s cubic-bezier(0.4, 0, 1, 1);
}
.apple-modal-fade-enter-from,
.apple-modal-fade-leave-to {
  opacity: 0;
}

.apple-modal-fade-enter-active .setup-modal {
  transition:
    transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.apple-modal-fade-leave-active .setup-modal {
  transition:
    transform 0.18s cubic-bezier(0.4, 0, 1, 1),
    opacity 0.16s ease;
}
.apple-modal-fade-enter-from .setup-modal {
  opacity: 0;
  transform: translateY(12px) scale(0.965);
}
.apple-modal-fade-leave-to .setup-modal {
  opacity: 0;
  transform: translateY(6px) scale(0.975);
}
</style>
