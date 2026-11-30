<template>
  <div
    class="min-h-screen w-full overflow-x-hidden flex flex-col justify-between font-sans tracking-normal transition-colors duration-200"
    :class="isDark ? 'bg-[#0d0d0d] text-[#f5f5f5]' : 'bg-white text-[#111111]'"
  >
    <!-- 1. Sticky Minimalist Header (Matches AboutStudioView & Studio 2.0 Tokens) -->
    <header
      class="w-full h-[52px] px-5 sm:px-8 flex items-center justify-between shrink-0 sticky top-0 z-40 border-b backdrop-blur-xl"
      :class="isDark ? 'border-white/[0.08] bg-[#0d0d0d]/85' : 'border-black/[0.06] bg-white/85'"
    >
      <!-- Left: 707 Design Studio Logo & 2.0 Badge -->
      <div class="flex items-center gap-[10px] h-[20px]">
        <router-link
          to="/"
          class="h-[18px] relative shrink-0 flex items-center cursor-pointer hover:opacity-85 transition-opacity"
          title="707 Design Studio"
        >
          <img
            :src="FIGMA_ASSETS.logoDesignStudio"
            alt="707 Design Studio"
            class="h-[18px] w-auto object-contain pointer-events-none"
            :class="isDark ? 'brightness-0 invert' : ''"
            @error="logoFailed = true"
          />
          <span
            v-if="logoFailed"
            class="font-semibold text-xs tracking-tight leading-none"
            :class="isDark ? 'text-white' : 'text-black'"
          >
            707 DESIGN STUDIO
          </span>
        </router-link>
        <span
          class="inline-flex items-center px-[6px] py-[2px] rounded-[5px] text-[10px] font-sans font-medium leading-none whitespace-nowrap select-none border"
          :class="isDark ? 'bg-white/[0.08] border-white/[0.14] text-white/90' : 'bg-black/[0.045] border-black/10 text-neutral-700'"
        >
          {{ STUDIO_VERSION }}
        </span>
      </div>

      <!-- Right: Language Switcher, Theme Toggle & Back to Studio -->
      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Compact EN | ID Switcher -->
        <div
          class="inline-flex items-center p-[2px] rounded-full border-[0.5px] text-[10.5px] font-medium select-none"
          :class="isDark ? 'bg-white/[0.05] border-white/[0.12]' : 'bg-black/[0.04] border-black/[0.08]'"
        >
          <button
            type="button"
            @click="localeStore.setLang('en')"
            class="px-2 h-[22px] rounded-full cursor-pointer transition-colors"
            :class="!isId
              ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
              : (isDark ? 'text-white/55 hover:text-white' : 'text-neutral-500 hover:text-black')"
          >
            EN
          </button>
          <button
            type="button"
            @click="localeStore.setLang('id')"
            class="px-2 h-[22px] rounded-full cursor-pointer transition-colors"
            :class="isId
              ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
              : (isDark ? 'text-white/55 hover:text-white' : 'text-neutral-500 hover:text-black')"
          >
            ID
          </button>
        </div>

        <!-- Light / Dark Mode Toggle -->
        <button
          type="button"
          @click="themeStore.toggleTheme()"
          class="size-[28px] rounded-full flex items-center justify-center border-[0.5px] cursor-pointer transition-colors apple-press"
          :class="isDark
            ? 'bg-white/[0.06] border-white/[0.12] text-white/80 hover:text-white hover:bg-white/[0.12]'
            : 'bg-black/[0.035] border-black/[0.08] text-neutral-600 hover:text-black hover:bg-black/[0.07]'"
          :title="isDark ? pick('Switch to light mode', 'Ubah ke mode terang') : pick('Switch to dark mode', 'Ubah ke mode gelap')"
        >
          <Sun v-if="isDark" class="w-3.5 h-3.5" />
          <Moon v-else class="w-3.5 h-3.5" />
        </button>

        <!-- Back to Studio -->
        <button
          type="button"
          @click="handleBackToStudio"
          class="inline-flex items-center gap-1.5 h-[28px] px-3 rounded-full text-[12px] font-medium cursor-pointer transition-colors apple-press border-[0.5px]"
          :class="isDark
            ? 'bg-white text-[#111111] border-white/20 hover:bg-neutral-200'
            : 'bg-[#111111] text-white border-black/10 hover:bg-neutral-800'"
        >
          <ArrowLeft class="w-3.5 h-3.5 stroke-[2]" />
          <span class="hidden sm:inline">{{ pick('Back to Studio', 'Kembali ke Studio') }}</span>
        </button>
      </div>
    </header>

    <!-- 2. Main Editorial Stage (Google Gemini Release Notes Aesthetic × 707 Neutral Tokens) -->
    <main class="flex-1 w-full px-5 sm:px-8 py-12 sm:py-16">
      <div class="w-full max-w-[920px] mx-auto flex flex-col gap-10 sm:gap-12">
        <!-- Hero Intro -->
        <section class="flex flex-col gap-4 max-w-[680px]">
          <div class="flex items-center gap-2">
            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border-[0.5px]"
              :class="isDark
                ? 'bg-[#3B9BF0]/15 border-[#3B9BF0]/30 text-[#60A5FA]'
                : 'bg-[#0D72CB]/[0.08] border-[#0D72CB]/20 text-[#0D72CB]'"
            >
              <Sparkles class="w-3 h-3" />
              <span>{{ pick('Studio 2.0 · Latest Release', 'Studio 2.0 · Rilis Terbaru') }}</span>
            </span>
            <span
              class="text-[12px] font-normal tabular-nums"
              :class="isDark ? 'text-[#8a8a8a]' : 'text-neutral-500'"
            >
              {{ latestGroup.date }}
            </span>
          </div>

          <h1
            class="text-[32px] sm:text-[44px] font-medium tracking-[-0.03em] leading-[1.08]"
            :class="isDark ? 'text-white' : 'text-[#111111]'"
          >
            {{ pick('Release Notes', 'Catatan Rilis') }}
          </h1>

          <p
            class="text-[15px] sm:text-[16px] leading-[1.6] font-light"
            :class="isDark ? 'text-[#b5b5b5]' : 'text-neutral-600'"
          >
            {{ pick(
              'Explore what’s new across 707 Design Studio—from AI copy tools and visual flow checks to Campaign Hub rules and smoother guest experiences.',
              'Lihat pembaruan terbaru di 707 Design Studio—mulai dari asisten teks AI dan peta cek alur visual hingga mesin aturan Campaign Hub dan pengalaman tamu yang lebih halus.'
            ) }}
          </p>
        </section>

        <!-- Filter Bar: Category Pills + Version Quick Jumps -->
        <section
          class="flex flex-wrap items-center justify-between gap-3 pb-6 border-b"
          :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
        >
          <!-- Category Filter Pills -->
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              @click="selectedCategory = 'all'"
              class="h-[30px] px-3.5 rounded-full text-[12px] font-medium cursor-pointer transition-all border-[0.5px]"
              :class="selectedCategory === 'all'
                ? (isDark ? 'bg-white text-[#111111] border-white' : 'bg-[#111111] text-white border-[#111111]')
                : (isDark ? 'bg-white/[0.04] text-[#b5b5b5] border-white/[0.10] hover:bg-white/[0.09] hover:text-white' : 'bg-black/[0.03] text-neutral-600 border-black/[0.08] hover:bg-black/[0.06] hover:text-black')"
            >
              {{ pick('All updates', 'Semua pembaruan') }}
            </button>
            <button
              v-for="cat in categoryOrder"
              :key="cat"
              type="button"
              @click="selectedCategory = cat"
              class="h-[30px] px-3.5 rounded-full text-[12px] font-medium cursor-pointer transition-all border-[0.5px]"
              :class="selectedCategory === cat
                ? (isDark ? 'bg-white text-[#111111] border-white' : 'bg-[#111111] text-white border-[#111111]')
                : (isDark ? 'bg-white/[0.04] text-[#b5b5b5] border-white/[0.10] hover:bg-white/[0.09] hover:text-white' : 'bg-black/[0.03] text-neutral-600 border-black/[0.08] hover:bg-black/[0.06] hover:text-black')"
            >
              {{ textOf(RELEASE_CATEGORY_META[cat]) }}
            </button>
          </div>

          <!-- Version Jump Links -->
          <div class="flex items-center gap-1.5 flex-wrap">
            <button
              v-for="grp in filteredReleaseGroups"
              :key="grp.version"
              type="button"
              @click="scrollToVersion(grp.version)"
              class="h-[26px] px-2.5 rounded-full text-[11px] font-medium tabular-nums cursor-pointer transition-colors"
              :class="grp.isLatest
                ? (isDark ? 'bg-[#3B9BF0]/15 text-[#60A5FA] hover:bg-[#3B9BF0]/25' : 'bg-[#0D72CB]/[0.08] text-[#0D72CB] hover:bg-[#0D72CB]/[0.14]')
                : (isDark ? 'bg-white/[0.05] text-[#a3a3a3] hover:text-white hover:bg-white/[0.10]' : 'bg-black/[0.04] text-neutral-500 hover:text-black hover:bg-black/[0.08]')"
            >
              {{ grp.badgeLabel }}
            </button>
          </div>
        </section>

        <!-- Chronological Release Groups (Two-Column Editorial Layout) -->
        <div class="flex flex-col gap-16 sm:gap-20">
          <article
            v-for="group in filteredReleaseGroups"
            :key="group.version"
            :id="`release-${group.version}`"
            class="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6 md:gap-12 scroll-mt-[84px]"
          >
            <!-- Left Sticky Metadata Rail (Date + Version Badge + Release Summary) -->
            <aside class="md:sticky md:top-[84px] md:self-start flex flex-col gap-2.5">
              <div class="flex items-center gap-2">
                <time
                  class="text-[13px] font-medium tabular-nums tracking-[-0.01em]"
                  :class="isDark ? 'text-white' : 'text-[#111111]'"
                >
                  {{ group.date }}
                </time>
                <span
                  class="inline-flex items-center px-2 py-[2px] rounded-full text-[10.5px] font-medium"
                  :class="group.isLatest
                    ? (isDark ? 'bg-[#3B9BF0]/[0.18] text-[#60A5FA]' : 'bg-[#0D72CB]/[0.10] text-[#0D72CB]')
                    : (isDark ? 'bg-white/[0.08] text-[#c4c4c4]' : 'bg-black/[0.06] text-neutral-600')"
                >
                  {{ group.badgeLabel }}
                </span>
              </div>

              <p
                class="text-[12.5px] leading-[1.55] font-light"
                :class="isDark ? 'text-[#8e8e8e]' : 'text-neutral-500'"
              >
                {{ textOf(group.headline) }}
              </p>
            </aside>

            <!-- Right Editorial Entries Column (Gemini What / Why Structure) -->
            <div class="flex flex-col">
              <section
                v-for="(item, idx) in group.items"
                :key="item.id"
                :id="item.id"
                class="flex flex-col gap-3.5"
                :class="idx > 0 ? (isDark ? 'pt-9 mt-9 border-t border-white/[0.08]' : 'pt-9 mt-9 border-t border-black/[0.08]') : ''"
              >
                <!-- Category Pill -->
                <div class="flex items-center gap-2">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-medium tracking-[0.01em]"
                    :class="categoryBadgeClass(item.category)"
                  >
                    {{ textOf(RELEASE_CATEGORY_META[item.category]) }}
                  </span>
                </div>

                <!-- Feature Headline -->
                <h2
                  class="text-[20px] sm:text-[23px] font-medium tracking-[-0.02em] leading-[1.28]"
                  :class="isDark ? 'text-white' : 'text-[#111111]'"
                >
                  {{ textOf(item.title) }}
                </h2>

                <!-- What / Why Editorial Body -->
                <div
                  class="flex flex-col gap-3 text-[14.5px] sm:text-[15px] leading-[1.7] font-light"
                  :class="isDark ? 'text-[#cccccc]' : 'text-[#333333]'"
                >
                  <p>
                    <strong
                      class="font-medium mr-1.5"
                      :class="isDark ? 'text-white' : 'text-[#111111]'"
                    >{{ pick('What:', 'Apa yang baru:') }}</strong>
                    <span>{{ textOf(item.what) }}</span>
                  </p>
                  <p>
                    <strong
                      class="font-medium mr-1.5"
                      :class="isDark ? 'text-white' : 'text-[#111111]'"
                    >{{ pick('Why:', 'Kenapa ini penting:') }}</strong>
                    <span>{{ textOf(item.why) }}</span>
                  </p>
                </div>

                <!-- Optional Scannable Capability Tags -->
                <div v-if="item.tags?.length" class="flex flex-wrap items-center gap-1.5 pt-1">
                  <span
                    v-for="(tag, tIdx) in item.tags"
                    :key="tIdx"
                    class="inline-flex items-center px-2.5 py-1 rounded-[7px] text-[11.5px] font-normal border-[0.5px]"
                    :class="isDark
                      ? 'bg-white/[0.04] border-white/[0.09] text-[#b5b5b5]'
                      : 'bg-neutral-50 border-black/[0.08] text-neutral-600'"
                  >
                    {{ textOf(tag) }}
                  </span>
                </div>
              </section>
            </div>
          </article>
        </div>

        <!-- Bottom CTA Strip -->
        <section
          class="mt-4 p-6 sm:p-7 rounded-[20px] border-[0.5px] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          :class="isDark
            ? 'bg-[#161616] border-white/[0.10]'
            : 'bg-neutral-50/90 border-black/[0.08]'"
        >
          <div class="flex flex-col gap-1">
            <p class="text-[15px] font-medium" :class="isDark ? 'text-white' : 'text-[#111111]'">
              {{ pick('Ready to explore Studio 2.0?', 'Siap mencoba Studio 2.0?') }}
            </p>
            <p class="text-[13px] font-light" :class="isDark ? 'text-[#9e9e9e]' : 'text-neutral-600'">
              {{ pick('Jump back into your workspace or reach out to the 707 team with feedback.', 'Kembali ke workspace kamu atau hubungi tim 707 untuk masukan.') }}
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <router-link
              to="/about"
              class="inline-flex items-center justify-center h-[36px] px-4 rounded-full text-[12.5px] font-medium border-[0.5px] transition-colors apple-press"
              :class="isDark
                ? 'bg-white/[0.06] border-white/[0.14] text-white hover:bg-white/[0.12]'
                : 'bg-white border-black/[0.12] text-[#111111] hover:bg-neutral-100'"
            >
              {{ pick('About Studio', 'Tentang Studio') }}
            </router-link>
            <button
              type="button"
              @click="handleBackToStudio"
              class="inline-flex items-center justify-center gap-1.5 h-[36px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer transition-colors apple-press"
              :class="isDark
                ? 'bg-white text-[#111111] hover:bg-neutral-200'
                : 'bg-[#111111] text-white hover:bg-neutral-800'"
            >
              <span>{{ pick('Open Studio', 'Buka Studio') }}</span>
              <ArrowUpRight class="w-3.5 h-3.5 stroke-[2]" />
            </button>
          </div>
        </section>
      </div>
    </main>

    <!-- 3. Minimalist Footer Bar -->
    <footer
      class="w-full h-[52px] px-5 sm:px-8 flex items-center justify-between text-[12px] font-light shrink-0 select-none border-t"
      :class="isDark ? 'text-[#737373] border-white/[0.08]' : 'text-neutral-400 border-black/[0.06]'"
    >
      <span>{{ pick('2026. THE 707 COMPANY. All rights reserved.', '2026. THE 707 COMPANY. Hak cipta dilindungi.') }}</span>
      <span class="text-[11px] opacity-75">EVENTS.707.CO.ID</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, ArrowUpRight, Sparkles, Sun, Moon } from 'lucide-vue-next';
import { FIGMA_ASSETS } from '../constants/figmaAssets.ts';
import { useThemeStore } from '../stores/themeStore.ts';
import { useLocaleStore } from '../stores/localeStore.ts';
import { useI18n } from '../i18n/index.ts';
import {
  RELEASE_GROUPS,
  RELEASE_CATEGORY_META,
  STUDIO_VERSION,
  type BilingualText,
  type ReleaseNoteCategory
} from '../data/releaseNotes.ts';

const router = useRouter();
const themeStore = useThemeStore();
const localeStore = useLocaleStore();
const { pick, isId } = useI18n();

const logoFailed = ref(false);
const selectedCategory = ref<'all' | ReleaseNoteCategory>('all');
const categoryOrder: ReleaseNoteCategory[] = ['ai', 'editor', 'hub', 'guest'];

const isDark = computed(() => themeStore.isDark);
const latestGroup = computed(() => RELEASE_GROUPS[0]);

const filteredReleaseGroups = computed(() => {
  if (selectedCategory.value === 'all') return RELEASE_GROUPS;
  return RELEASE_GROUPS
    .map(group => ({
      ...group,
      items: group.items.filter(item => item.category === selectedCategory.value)
    }))
    .filter(group => group.items.length > 0);
});

function textOf(t: BilingualText): string {
  return isId.value ? t.id : t.en;
}

function categoryBadgeClass(cat: ReleaseNoteCategory): string {
  if (cat === 'ai') {
    return isDark.value
      ? 'bg-[#3B9BF0]/[0.16] text-[#60A5FA]'
      : 'bg-[#0D72CB]/[0.09] text-[#0D72CB]';
  }
  return isDark.value
    ? 'bg-white/[0.08] text-[#d4d4d4]'
    : 'bg-black/[0.05] text-neutral-700';
}

function scrollToVersion(version: string) {
  const el = document.getElementById(`release-${version}`);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function handleBackToStudio() {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/');
  }
}
</script>
