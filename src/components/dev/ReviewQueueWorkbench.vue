<template>
  <div
    class="review-workbench flex flex-col flex-1 min-h-0 gap-4 w-full font-sans font-normal tracking-normal animate-apple-pop"
    :class="dark ? 'is-dark' : 'is-light'"
    @click="closeHeaderMenus"
  >
    <!-- 1. Calm Frameless Page Header Row (100% CampaignHub Rules Rhythm) -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 shrink-0">
      <div class="min-w-0">
        <h2
          class="text-[20px] font-medium tracking-[-0.02em] leading-tight"
          :class="dark ? 'text-white' : 'text-[#111111]'"
        >
          {{ pick('Review Queue', 'Daftar Review') }}
        </h2>
        <p
          class="text-[12px] mt-0.5 truncate"
          :class="dark ? 'text-white/45' : 'text-[#6e6e73]'"
        >
          {{ reviewLedgerSummary }}
        </p>
      </div>
    </div>

    <!-- 2. Fit-to-Screen 2-Column Layout (Left Frameless Rail + Right Fit-to-Screen Workbench Card) -->
    <div class="w-full flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[264px_minmax(0,1fr)] gap-5 items-stretch">
      <!-- Frameless macOS Settings Left Rail -->
      <aside
        class="flex flex-col gap-2.5 min-h-0 select-none"
        :aria-label="pick('Campaigns list', 'Daftar kampanye')"
      >
        <!-- Pinned Rail Controls: Row 1 Search · Row 2 [Status] [All Brands] -->
        <div class="relative z-30 flex flex-col gap-1.5 shrink-0">
          <div
            class="editor-glass-btn relative flex items-center h-[32px] rounded-full px-3 w-full gap-1.5"
            :class="dark ? 'is-dark' : ''"
          >
            <Search
              class="w-3.5 h-3.5 shrink-0"
              :class="dark ? 'text-white/45' : 'text-neutral-400'"
            />
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="pick('Search campaign…', 'Cari kampanye…')"
              class="w-full bg-transparent border-0 outline-none text-[12px]"
              :class="dark ? 'text-[#f5f5f5] placeholder:text-white/40' : 'text-[#111111] placeholder:text-neutral-400'"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="p-0.5 rounded-full bg-transparent border-0 cursor-pointer shrink-0 opacity-60 hover:opacity-100"
              :class="dark ? 'text-white' : 'text-[#111111]'"
              :aria-label="pick('Clear search', 'Hapus pencarian')"
            >
              <X class="w-3 h-3" />
            </button>
          </div>

          <div class="grid grid-cols-2 gap-1.5">
            <!-- Status Filter Button -->
            <div class="relative min-w-0" @click.stop>
              <button
                type="button"
                @click="toggleStatusMenu"
                class="editor-glass-btn w-full h-[28px] px-2.5 rounded-full inline-flex items-center justify-between gap-1 text-[11.5px] font-medium cursor-pointer apple-press"
                :class="[
                  dark ? 'is-dark' : '',
                  activeStatus !== 'all'
                    ? (dark ? '!border-[#0D72CB]/60 !text-[#4FA3EB]' : '!border-[#0D72CB]/40 !text-[#0D72CB]')
                    : ''
                ]"
              >
                <span class="flex items-center gap-1.5 min-w-0">
                  <span
                    class="size-[5.5px] rounded-full shrink-0"
                    :class="activeStatusDotClass"
                  />
                  <span class="truncate">{{ activeStatusLabel }}</span>
                </span>
                <ChevronDown class="w-3 h-3 opacity-55 shrink-0" />
              </button>

              <Transition name="hub-pop">
                <div
                  v-if="isStatusMenuOpen"
                  class="editor-glass-popover absolute left-0 top-[calc(100%+6px)] z-40 w-[216px] rounded-[16px] p-1.5 flex flex-col gap-0.5 font-sans font-normal tracking-normal"
                  :class="dark ? 'is-dark text-white' : 'text-[#111111]'"
                >
                  <div
                    class="px-2.5 pt-1.5 pb-1 text-[10px] uppercase tracking-[0.08em] font-medium"
                    :class="dark ? 'text-white/40' : 'text-[#6e6e73]'"
                  >
                    {{ pick('Status Filter', 'Filter Status') }}
                  </div>
                  <button
                    v-for="tab in statusTabs"
                    :key="tab.id"
                    type="button"
                    @click="activeStatus = tab.id; isStatusMenuOpen = false"
                    class="w-full px-2.5 py-1.5 rounded-[10px] text-left text-[12px] flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent transition-colors"
                    :class="dark ? 'hover:bg-white/[0.08]' : 'hover:bg-black/[0.045]'"
                  >
                    <span class="flex items-center gap-2 min-w-0">
                      <span class="size-[6px] rounded-full shrink-0" :class="tab.dotClass" />
                      <span class="truncate" :class="activeStatus === tab.id ? 'font-medium' : ''">{{ tab.label }}</span>
                    </span>
                    <span class="flex items-center gap-1.5 shrink-0">
                      <span class="text-[11px] tabular-nums opacity-55">{{ tab.count }}</span>
                      <Check v-if="activeStatus === tab.id" class="w-3.5 h-3.5 text-[#0D72CB]" />
                    </span>
                  </button>
                </div>
              </Transition>
            </div>

            <!-- Brand Filter Button -->
            <div class="relative min-w-0" @click.stop>
              <button
                type="button"
                @click="toggleBrandMenu"
                class="editor-glass-btn w-full h-[28px] px-2.5 rounded-full inline-flex items-center justify-between gap-1 text-[11.5px] font-medium cursor-pointer apple-press"
                :class="[
                  dark ? 'is-dark' : '',
                  selectedBrand !== 'all'
                    ? (dark ? '!border-[#0D72CB]/60 !text-[#4FA3EB]' : '!border-[#0D72CB]/40 !text-[#0D72CB]')
                    : ''
                ]"
              >
                <span class="flex items-center gap-1.5 min-w-0">
                  <SlidersHorizontal class="w-3 h-3 shrink-0 opacity-70" />
                  <span class="truncate">{{ selectedBrandLabel }}</span>
                </span>
                <ChevronDown class="w-3 h-3 opacity-55 shrink-0" />
              </button>

              <Transition name="hub-pop">
                <div
                  v-if="isBrandMenuOpen"
                  class="editor-glass-popover absolute left-0 md:left-auto md:right-0 top-[calc(100%+6px)] z-40 w-[224px] rounded-[16px] p-1.5 flex flex-col gap-0.5 font-sans font-normal tracking-normal"
                  :class="dark ? 'is-dark text-white' : 'text-[#111111]'"
                >
                  <div
                    class="px-2.5 pt-1.5 pb-1 text-[10px] uppercase tracking-[0.08em] font-medium"
                    :class="dark ? 'text-white/40' : 'text-[#6e6e73]'"
                  >
                    {{ pick('Brand', 'Brand') }}
                  </div>
                  <button
                    type="button"
                    @click="selectedBrand = 'all'; isBrandMenuOpen = false"
                    class="w-full px-2.5 py-1.5 rounded-[10px] text-left text-[12px] font-medium flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent transition-colors"
                    :class="dark ? 'hover:bg-white/[0.08]' : 'hover:bg-black/[0.045]'"
                  >
                    <span>{{ pick('All Brands', 'Semua Brand') }}</span>
                    <Check v-if="selectedBrand === 'all'" class="w-3.5 h-3.5 text-[#0D72CB]" />
                  </button>
                  <button
                    v-for="b in brands"
                    :key="b.id"
                    type="button"
                    @click="selectedBrand = b.slug; isBrandMenuOpen = false"
                    class="w-full px-2.5 py-1.5 rounded-[10px] text-left text-[12px] flex items-center justify-between gap-2 cursor-pointer border-0 bg-transparent transition-colors"
                    :class="dark ? 'hover:bg-white/[0.08]' : 'hover:bg-black/[0.045]'"
                  >
                    <span class="truncate">{{ b.name }}</span>
                    <Check v-if="selectedBrand === b.slug" class="w-3.5 h-3.5 text-[#0D72CB] shrink-0" />
                  </button>
                </div>
              </Transition>
            </div>
          </div>
        </div>

        <!-- Independently Scrollable Frameless Project List -->
        <div
          class="flex md:flex-col gap-1 flex-1 min-h-0 overflow-x-auto md:overflow-y-auto pb-1 md:pb-0 no-scrollbar"
          aria-label="Recent projects list"
        >
          <template v-if="enrichedProjects.length > 0">
            <button
              v-for="item in enrichedProjects"
              :key="item.project.id"
              type="button"
              @click="selectProject(item.project.id)"
              class="group shrink-0 w-[210px] md:w-full px-3 py-2 rounded-[14px] text-left flex items-center justify-between gap-2.5 transition-all duration-150 cursor-pointer border-0 apple-press"
              :class="selectedProjectId === item.project.id
                ? (dark ? 'bg-white/[0.10] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]' : 'bg-black/[0.06] text-[#111111]')
                : (dark ? 'bg-transparent text-white/65 hover:text-white hover:bg-white/[0.045]' : 'bg-transparent text-[#525252] hover:text-[#111111] hover:bg-black/[0.035]')"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <span
                  class="size-[7px] rounded-full shrink-0"
                  :class="item.statusDotClass"
                  :title="item.statusBadge"
                />
                <div class="min-w-0">
                  <span class="text-[13px] font-medium tracking-[-0.01em] truncate leading-tight block">
                    {{ item.project.title || pick('Untitled Campaign', 'Kampanye Tanpa Judul') }}
                  </span>
                  <span
                    class="text-[11px] leading-tight block mt-0.5 truncate"
                    :class="dark ? 'text-white/40' : 'text-[#6e6e73]'"
                  >
                    {{ item.brandName }} · {{ item.statusBadge }} · <span class="tabular-nums">{{ item.buildVersion }}</span>
                  </span>
                </div>
              </div>

              <span
                v-if="item.isAwaitingReview"
                class="size-[6px] rounded-full bg-[#0D72CB] shrink-0"
                :title="pick('Awaiting review', 'Menunggu review')"
              />
              <span
                v-else-if="item.audit.blockerCount > 0"
                class="size-[6px] rounded-full bg-rose-500 shrink-0"
                :title="pick('{n} blocker', '{n} kendala', { n: item.audit.blockerCount })"
              />
            </button>
          </template>

          <div
            v-else
            class="px-3 py-2.5 text-[12px] leading-[1.45]"
            :class="dark ? 'text-white/40' : 'text-[#6e6e73]'"
          >
            {{ pick('No projects in this filter.', 'Tidak ada proyek di filter ini.') }}
          </div>
        </div>
      </aside>

      <!-- RIGHT PANE: Fit-to-Screen Studio Glass Workbench Card -->
      <section
        v-if="!selectedItem"
        class="studio-glass-card h-full min-h-[420px] py-16 px-6 text-center flex flex-col items-center justify-center gap-3.5"
        :class="dark ? 'is-dark' : ''"
      >
        <div
          class="size-11 rounded-full flex items-center justify-center border-[0.5px]"
          :class="dark
            ? 'bg-[#0D72CB]/[0.18] text-[#7CC0F7] border-[#0D72CB]/30'
            : 'bg-[#0D72CB]/10 text-[#0D72CB] border-[#0D72CB]/20'"
        >
          <CheckCircle2 class="size-5 stroke-[1.75]" />
        </div>
        <div class="flex flex-col gap-1 items-center">
          <h3
            class="text-[15.5px] font-medium tracking-[-0.015em]"
            :class="dark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
          >
            {{
              activeStatus === 'pending'
                ? pick('All caught up — nothing waiting for review', 'Semua beres — belum ada yang perlu direview')
                : pick('No campaigns match this filter', 'Tidak ada kampanye yang cocok dengan filter ini')
            }}
          </h3>
          <p
            class="text-[12.5px] max-w-[400px] leading-[1.5]"
            :class="dark ? 'text-white/50' : 'text-[#6e6e73]'"
          >
            {{
              selectedBrand !== 'all'
                ? pick('No projects found for {brand} under the current status filter.', 'Belum ada proyek untuk {brand} pada filter status ini.', { brand: selectedBrandLabel })
                : pick('Try switching the status filter or clearing your search.', 'Coba ganti filter status atau hapus pencarian.')
            }}
          </p>
        </div>
        <button
          v-if="activeStatus !== 'all' || selectedBrand !== 'all' || searchQuery"
          type="button"
          @click="activeStatus = 'all'; selectedBrand = 'all'; searchQuery = ''"
          class="editor-glass-btn h-[32px] px-4 rounded-full text-[12px] font-medium cursor-pointer apple-press mt-1"
          :class="dark ? 'is-dark' : ''"
        >
          {{ pick('Show All Projects', 'Tampilkan Semua Proyek') }}
        </button>
      </section>

      <!-- Active Campaign Inspector: [Left Full-Height iPhone Frame] | [Right Title + Summary Check + Bottom-Right Actions] -->
      <section
        v-else
        class="studio-glass-card h-full min-h-0 overflow-hidden flex flex-col lg:flex-row"
        :class="dark ? 'is-dark' : ''"
      >
        <!-- LEFT SIDE OF CARD: Authentic iPhone 16/17 Pro Hardware Frame (Exact 393:852 Ratio, Auto-Fit to Screen) -->
        <div
          class="lg:w-[320px] xl:w-[356px] shrink-0 flex flex-col items-center justify-between gap-3 p-4 lg:p-5 border-b-[0.5px] lg:border-b-0 lg:border-r-[0.5px] min-h-[420px] lg:min-h-0"
          :class="dark ? 'border-white/[0.08] bg-white/[0.015]' : 'border-black/[0.07] bg-black/[0.015]'"
        >
          <!-- Auto-Measured Stage for Exact 405x864 Hardware Mockup Scaling -->
          <div
            ref="previewStageRef"
            class="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden"
          >
            <div
              class="relative shrink-0 flex items-center justify-center"
              :style="{
                width: `${Math.round(MOCKUP_WIDTH * phoneFitScale)}px`,
                height: `${Math.round(MOCKUP_HEIGHT * phoneFitScale)}px`
              }"
            >
              <div
                class="origin-top-left absolute top-0 left-0"
                :style="{
                  width: `${MOCKUP_WIDTH}px`,
                  height: `${MOCKUP_HEIGHT}px`,
                  transform: `scale(${phoneFitScale})`
                }"
              >
                <!-- Authentic iPhone 16/17 Pro Hardware Frame (Exact TestFormModal Parity, clean corner clip) -->
                <div
                  ref="phoneViewportRef"
                  class="relative flex flex-col items-center justify-between rounded-[50px] border-[6px] border-[#222225] ring-1 overflow-hidden select-none isolate transition-shadow duration-300"
                  :class="[
                    activePreviewPage?.kind === 'ticket'
                      ? 'bg-[#000000]'
                      : activePreviewPage?.kind === 'email'
                        ? (dark ? 'bg-[#1C1C1E]' : 'bg-white')
                        : 'bg-[#f5f5f5]',
                    isAnyPreviewHighlighted
                      ? 'ring-[#0D72CB]/70 shadow-[0_24px_64px_rgba(13,114,203,0.34),0_0_28px_rgba(13,114,203,0.28)]'
                      : dark
                        ? 'ring-black/40 shadow-[0_24px_64px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.12)]'
                        : 'ring-black/40 shadow-[0_20px_54px_rgba(15,23,42,0.22),0_4px_14px_rgba(15,23,42,0.08)]'
                  ]"
                  style="width: 405px; height: 864px; transform: translateZ(0);"
                >
                  <!-- Outer Titanium Light Bevel -->
                  <div class="absolute inset-0 rounded-[44px] pointer-events-none ring-1 ring-white/10 z-40" />

                  <!-- Page-Level Animated 707 Blue Outline Bar Spotlight (when issue targets whole page or non-widget screen) -->
                  <div
                    v-if="isWholeScreenHighlighted"
                    class="review-screen-spotlight pointer-events-none absolute inset-[2px] rounded-[42px] z-50 overflow-hidden"
                    aria-hidden="true"
                  >
                    <div class="review-ambience-glow absolute inset-0 rounded-[42px]" />
                    <div class="review-ambience-bar review-ambience-bar-top" />
                    <div class="review-ambience-bar review-ambience-bar-bottom" />
                    <FocusBlueSheenBorder
                      :active="true"
                      :loop="true"
                      :loop-duration-ms="2200"
                      :radius="42"
                      :stroke-width="3.2"
                      :trigger-key="activeHighlight?.key || 'screen'"
                      :delay-ms="20"
                    />
                  </div>

                  <!-- iOS Status Bar + Dynamic Island (for standard mobile funnel pages) -->
                  <div
                    v-if="activePreviewPage && activePreviewPage.kind !== 'email' && activePreviewPage.kind !== 'ticket'"
                    class="relative h-[46px] w-full bg-[#f5f5f5] z-30 flex items-center justify-between px-7 shrink-0 pointer-events-none select-none"
                  >
                    <span class="font-sans font-semibold text-[13px] text-black tracking-tight">9:41</span>
                    <div class="absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[28px] bg-black rounded-full flex items-center justify-between px-3 shadow-md">
                      <div class="size-2.5 rounded-full bg-[#0a0a14] border border-[#1e1e2d] flex items-center justify-center">
                        <div class="size-1 rounded-full bg-[#1e293b]/60" />
                      </div>
                      <div class="size-2 rounded-full bg-[#080811]" />
                    </div>
                    <div class="flex items-center gap-1.5 text-black">
                      <div class="flex items-end gap-[1.5px] h-3">
                        <div class="w-[2.5px] h-1 bg-black rounded-[0.5px]" />
                        <div class="w-[2.5px] h-1.5 bg-black rounded-[0.5px]" />
                        <div class="w-[2.5px] h-2 bg-black rounded-[0.5px]" />
                        <div class="w-[2.5px] h-2.5 bg-black rounded-[0.5px]" />
                      </div>
                      <Wifi class="w-3.5 h-3.5 text-black" />
                      <div class="w-[20px] h-[10px] rounded-[3px] border border-black p-[1px] flex items-center relative ml-0.5">
                        <div class="h-full w-full bg-black rounded-[1.5px]" />
                        <div class="absolute -right-[3px] top-1/2 -translate-y-1/2 w-[2px] h-[4px] bg-black rounded-r-[1px]" />
                      </div>
                    </div>
                  </div>

                  <!-- Dynamic Island Overlay for Email / Ticket screens -->
                  <div
                    v-else
                    class="pointer-events-none absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[28px] bg-black rounded-full z-40 flex items-center justify-between px-3 shadow-md"
                  >
                    <div class="size-2.5 rounded-full bg-[#0a0a14] border border-[#1e1e2d] flex items-center justify-center">
                      <div class="size-1 rounded-full bg-[#1e293b]/60" />
                    </div>
                    <div class="size-2 rounded-full bg-[#080811]" />
                  </div>

                  <!-- Live Screen Viewport -->
                  <div class="flex-1 w-full min-h-0 overflow-hidden relative pointer-events-none">
                    <EmailArtboard
                      v-if="activePreviewPage?.kind === 'email'"
                      :key="`email-${selectedItem.project.id}-${activePreviewPage.id}`"
                      :page="activePreviewPage"
                      :page-index="previewPageIdx"
                      :is-selected="false"
                      :is-mini-preview="true"
                    />
                    <TicketArtboard
                      v-else-if="activePreviewPage?.kind === 'ticket'"
                      :key="`ticket-${selectedItem.project.id}-${activePreviewPage.id}`"
                      :page="activePreviewPage"
                      :page-index="previewPageIdx"
                      :is-selected="false"
                      :is-mini-preview="true"
                      :is-phone-preview="true"
                    />
                    <MobileArtboard
                      v-else-if="activePreviewPage"
                      :key="`mobile-${selectedItem.project.id}-${activePreviewPage.id}`"
                      :page="activePreviewPage"
                      :page-index="previewPageIdx"
                      :is-selected="false"
                      :is-mini-preview="true"
                      :is-preview-modal="true"
                      class="w-[393px] h-[806px]"
                    />
                    <div
                      v-else
                      class="w-full h-full flex items-center justify-center text-[13px] text-neutral-400"
                    >
                      {{ pick('No pages yet', 'Belum ada halaman') }}
                    </div>
                  </div>

                  <!-- iOS Home Indicator -->
                  <div
                    class="pointer-events-none absolute bottom-[8px] left-1/2 -translate-x-1/2 w-[134px] h-[4.5px] rounded-full z-40"
                    :class="activePreviewPage?.kind === 'ticket' ? 'bg-white/70' : 'bg-black/25'"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Compact Page Switcher Beneath iPhone Frame -->
          <nav
            class="studio-segmented-track max-w-full overflow-x-auto no-scrollbar shrink-0"
            :class="dark ? 'is-dark' : ''"
          >
            <button
              v-for="(pg, idx) in selectedItem.pages"
              :key="pg.id || idx"
              type="button"
              @click="selectPreviewPage(idx)"
              class="studio-segmented-tab h-[26px] px-3 text-[11px] cursor-pointer whitespace-nowrap"
              :class="[dark ? 'is-dark' : '', previewPageIdx === idx ? 'is-active' : '']"
            >
              {{ formatPreviewTabLabel(pg, idx) }}
            </button>
          </nav>
        </div>

        <!-- RIGHT SIDE OF CARD: Title + Unified Meta/Tabs Bar + Summary Check / History + Bottom-Right Actions -->
        <div class="flex-1 min-w-0 min-h-0 flex flex-col justify-between overflow-hidden">
          <!-- Top: Title Row + Unified Bar (Copy Link · Status · Brand · Goal on Left | Summary Check · History on Right) -->
          <div
            class="px-6 pt-5 pb-4 border-b-[0.5px] flex flex-col gap-3 shrink-0"
            :class="dark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
          >
            <!-- Row 1: Campaign Title + Quick Live Utilities (when live) -->
            <div class="flex items-center justify-between gap-3">
              <h2
                class="text-[22px] font-medium tracking-[-0.025em] leading-[1.2] truncate"
                :class="dark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
              >
                {{ selectedItem.project.title || pick('Untitled Campaign', 'Kampanye Tanpa Judul') }}
              </h2>

              <!-- Quick Right Utilities (Live Page / Campaign Hub when live) -->
              <div v-if="selectedItem.isLive" class="flex items-center gap-1.5 shrink-0">
                <a
                  :href="`/${selectedItem.project.brand_slug || 'brand'}/${selectedItem.project.slug}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="editor-glass-btn inline-flex items-center gap-1 h-[26px] px-2.5 rounded-full text-[11px] font-medium no-underline apple-press"
                  :class="dark ? 'is-dark' : ''"
                >
                  <span>{{ pick('Live Page', 'Halaman Tayang') }}</span>
                  <ArrowUpRight class="size-3 opacity-65" />
                </a>
                <button
                  type="button"
                  @click="router.push(`/hub/${encodeURIComponent(selectedItem.project.id)}`)"
                  class="editor-glass-btn inline-flex items-center gap-1 h-[26px] px-2.5 rounded-full text-[11px] font-medium cursor-pointer apple-press"
                  :class="dark ? 'is-dark' : ''"
                >
                  <span>{{ pick('Campaign Hub', 'Campaign Hub') }}</span>
                  <ArrowUpRight class="size-3 opacity-65" />
                </button>
              </div>
            </div>

            <!-- Row 2: [Copy Link · Status · Brand · Goal] on Left | [Summary Check | History] on Right -->
            <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 min-w-0">
                <button
                  type="button"
                  @click="copyPublicUrl(selectedItem.project)"
                  class="editor-glass-btn inline-flex items-center gap-1.5 h-[32px] px-3 rounded-full text-[11.5px] cursor-pointer apple-press shrink-0"
                  :class="[
                    dark ? 'is-dark' : '',
                    copiedLink
                      ? (dark ? '!border-[#0D72CB]/60 !text-[#4FA3EB]' : '!border-[#0D72CB]/45 !text-[#0D72CB]')
                      : ''
                  ]"
                  :title="pick('Click to copy public link', 'Klik untuk salin tautan publik')"
                >
                  <Check v-if="copiedLink" class="size-3.5 text-[#0D72CB] stroke-[2.2] shrink-0" />
                  <Copy v-else class="size-3 opacity-60 shrink-0" />
                  <span
                    class="truncate max-w-[190px]"
                    :class="copiedLink ? 'font-sans font-medium' : 'font-mono text-[11px]'"
                  >
                    {{
                      copiedLink
                        ? pick('Link Copied', 'Tautan Disalin')
                        : `/${selectedItem.project.brand_slug || 'brand'}/${selectedItem.project.slug}`
                    }}
                  </span>
                </button>

                <div
                  class="flex flex-wrap items-center gap-1.5 text-[11.5px] min-w-0"
                  :class="dark ? 'text-white/55' : 'text-[#6e6e73]'"
                >
                  <span
                    class="inline-flex items-center gap-1.5 font-medium"
                    :class="dark ? 'text-white/90' : 'text-[#111111]'"
                  >
                    <span class="size-[6px] rounded-full shrink-0" :class="selectedItem.statusDotClass" />
                    {{ selectedItem.statusBadge }}
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <span
                      class="px-2 py-[1.5px] rounded-full text-[10.5px] font-medium tabular-nums border-[0.5px]"
                      :class="selectedItem.isLive && !selectedItem.project.has_unpublished_changes && !selectedItem.isAwaitingReview
                        ? (dark ? 'bg-[#0D72CB]/[0.20] border-[#0D72CB]/35 text-[#7CC0F7]' : 'bg-[#0D72CB]/10 border-[#0D72CB]/25 text-[#0D72CB]')
                        : (dark ? 'bg-white/[0.06] border-white/[0.10] text-white/75' : 'bg-black/[0.04] border-black/[0.07] text-[#3a3a3c]')"
                    >
                      {{ selectedItem.buildVersion }}
                    </span>
                    <InfoHint
                      :text="pick('First number is the live version guests see; second number is the current draft.', 'Angka pertama adalah versi tayang yang dilihat tamu; angka kedua adalah draf saat ini.')"
                    />
                  </span>
                  <span class="opacity-35">·</span>
                  <span class="truncate">{{ selectedItem.brandName }}</span>
                  <span class="opacity-35">·</span>
                  <span class="truncate">{{ selectedItem.goalLabel }}</span>
                </div>
              </div>

              <!-- Segmented [Summary Check | History] Aligned on Same Line (Right Side) -->
              <nav class="studio-segmented-track shrink-0 ml-auto" :class="dark ? 'is-dark' : ''">
                <button
                  type="button"
                  @click="inspectorTab = 'summary'"
                  class="studio-segmented-tab h-[26px] px-3 text-[11.5px] flex items-center gap-1.5 cursor-pointer"
                  :class="[dark ? 'is-dark' : '', inspectorTab === 'summary' ? 'is-active' : '']"
                >
                  <span>{{ pick('Pre-Launch Check', 'Cek Sebelum Tayang') }}</span>
                  <span
                    class="size-[5.5px] rounded-full"
                    :class="summaryOverallDotClass"
                  />
                </button>
                <button
                  type="button"
                  @click="inspectorTab = 'history'"
                  class="studio-segmented-tab h-[26px] px-3 text-[11.5px] flex items-center gap-1.5 cursor-pointer"
                  :class="[dark ? 'is-dark' : '', inspectorTab === 'history' ? 'is-active' : '']"
                >
                  <span>{{ pick('History', 'Riwayat') }}</span>
                  <span class="text-[10.5px] tabular-nums opacity-60">{{ historyEntries.length }}</span>
                </button>
              </nav>
            </div>
          </div>

          <!-- Center: Rules-Matched Functionally Grouped Sheets (Summary Check / History) -->
          <div
            class="flex-1 min-h-0 px-6 py-4 flex flex-col overflow-hidden"
            :class="dark ? 'bg-white/[0.01]' : 'bg-[#F6F6F8]/45'"
          >

            <!-- TAB 1: RULES-STYLED GROUPED SHEETS (Flow & Design · Copy & Language · Conditional Open Comments) -->
            <div
              v-if="inspectorTab === 'summary'"
              class="flex-1 min-h-0 overflow-y-auto pr-1 no-scrollbar flex flex-col gap-5"
            >
              <!-- SECTION 1: FLOW & DESIGN -->
              <div class="flex flex-col gap-2">
                <div class="px-1 flex items-center justify-between gap-2">
                  <span
                    class="text-[13px] font-medium tracking-[-0.01em] inline-flex items-center gap-1.5"
                    :class="dark ? 'text-white/85' : 'text-[#111111]'"
                  >
                    <span>{{ pick('Flow & Design', 'Alur & Desain') }}</span>
                    <InfoHint
                      :text="pick('Checks pages, forms, buttons, and links before publishing. Click any item to highlight it on the phone preview.', 'Mengecek halaman, formulir, tombol, dan link sebelum tayang. Klik item mana saja untuk menyorot lokasinya di pratinjau HP.')"
                    />
                  </span>
                  <span
                    class="px-2.5 py-[2px] rounded-full text-[10.5px] font-medium tracking-[-0.005em]"
                    :class="selectedItem.audit.blockerCount > 0
                      ? (dark ? 'bg-rose-500/[0.18] text-rose-300' : 'bg-rose-500/10 text-rose-700')
                      : selectedItem.audit.warningCount > 0
                        ? (dark ? 'bg-amber-500/[0.18] text-amber-300' : 'bg-amber-500/12 text-amber-800')
                        : (dark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]')"
                  >
                    {{
                      selectedItem.audit.totalCount === 0
                        ? pick('Ready to publish', 'Siap tayang')
                        : pick('{b} must fix · {w} note', '{b} wajib diperbaiki · {w} catatan', {
                            b: selectedItem.audit.blockerCount,
                            w: selectedItem.audit.warningCount
                          })
                    }}
                  </span>
                </div>

                <!-- Rules Grouped Card -->
                <div :class="rulesGroupedCardClass">
                  <div class="px-4 py-3.5 flex items-center justify-between gap-4">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span
                          class="size-[7px] rounded-full shrink-0"
                          :class="selectedItem.audit.blockerCount > 0 ? 'bg-rose-500' : selectedItem.audit.warningCount > 0 ? 'bg-amber-500' : 'bg-[#0D72CB]'"
                        />
                        <span class="text-[13px] font-medium leading-snug">
                          {{
                            selectedItem.audit.totalCount === 0
                              ? pick('All pages & flows look good', 'Semua halaman & alur sudah rapi')
                              : selectedItem.audit.blockerCount > 0
                                ? pick('Action needed before publishing', 'Perlu diperbaiki sebelum tayang')
                                : pick('Minor notes to review', 'Catatan kecil untuk ditinjau')
                          }}
                        </span>
                      </div>
                      <div class="text-[11.5px] mt-0.5 leading-snug" :class="rulesMutedTextClass">
                        {{
                          selectedItem.audit.totalCount === 0
                            ? pick('All pages, forms, and buttons are ready to publish.', 'Semua halaman, formulir, dan tombol sudah siap tayang.')
                            : pick('Click any item to highlight it on the phone preview.', 'Klik item mana saja untuk melihat lokasinya di pratinjau HP.')
                        }}
                      </div>
                    </div>
                  </div>

                  <!-- Rules Nested Well for Issue Sub-Cards -->
                  <div v-if="selectedItem.audit.issues.length > 0" :class="rulesNestedWellClass">
                    <button
                      v-for="issue in selectedItem.audit.issues"
                      :key="issue.id"
                      type="button"
                      @mouseenter="handleIssueHover(issue)"
                      @mouseleave="handleHighlightLeave"
                      @click="handleIssueClick(issue)"
                      class="w-full text-left px-3.5 py-2.5 rounded-[12px] border-[0.5px] flex items-start gap-2.5 cursor-pointer transition-all duration-150 apple-press"
                      :class="isHighlightActive(`issue:${issue.id}`) ? rulesActiveSubCardClass : rulesSubCardClass"
                    >
                      <AlertTriangle
                        class="size-3.5 mt-[2px] shrink-0 transition-colors"
                        :class="isHighlightActive(`issue:${issue.id}`)
                          ? (dark ? 'text-[#7CC0F7]' : 'text-[#0D72CB]')
                          : issue.severity === 'blocker'
                            ? (dark ? 'text-rose-400' : 'text-rose-600')
                            : (dark ? 'text-amber-400' : 'text-amber-600')"
                      />
                      <div class="min-w-0 flex-1 flex flex-col gap-1">
                        <div class="flex items-center justify-between gap-2">
                          <div class="flex items-center gap-1.5 min-w-0">
                            <span class="text-[12.5px] font-medium truncate leading-snug">
                              {{ issue.title }}
                            </span>
                            <span
                              class="px-1.5 py-[0.5px] rounded-full text-[9.5px] font-medium shrink-0"
                              :class="issue.severity === 'blocker'
                                ? (dark ? 'bg-rose-500/20 text-rose-300' : 'bg-rose-500/10 text-rose-700')
                                : (dark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-500/12 text-amber-800')"
                            >
                              {{ issue.severity === 'blocker' ? pick('Blocker', 'Kendala') : pick('Warning', 'Catatan') }}
                            </span>
                          </div>
                          <span
                            class="text-[10.5px] shrink-0 transition-colors"
                            :class="isHighlightActive(`issue:${issue.id}`)
                              ? (dark ? 'text-[#7CC0F7] font-medium' : 'text-[#0D72CB] font-medium')
                              : rulesMutedTextClass"
                          >
                            {{ isHighlightActive(`issue:${issue.id}`) ? pick('Highlighting', 'Disorot') : issue.pageLabel }}
                          </span>
                        </div>
                        <p class="text-[11.5px] leading-[1.4]" :class="rulesMutedTextClass">
                          {{ issue.detail }}
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              <!-- SECTION 2: COPY & LANGUAGE -->
              <div class="flex flex-col gap-2">
                <div class="px-1 flex items-center justify-between gap-2">
                  <span
                    class="text-[13px] font-medium tracking-[-0.01em] inline-flex items-center gap-1.5"
                    :class="dark ? 'text-white/85' : 'text-[#111111]'"
                  >
                    <span>{{ pick('Text & Language', 'Teks & Bahasa') }}</span>
                    <InfoHint
                      :text="pick('Uses AI to check spelling, grammar, and English phrasing across every guest-facing screen.', 'Memakai AI untuk mengecek ejaan, tata bahasa, dan gaya bahasa Inggris di seluruh layar tamu.')"
                    />
                  </span>
                  <span
                    v-if="copyCheckDone"
                    class="px-2.5 py-[2px] rounded-full text-[10.5px] font-medium tracking-[-0.005em]"
                    :class="copySuggestions.length === 0
                      ? (dark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]')
                      : (dark ? 'bg-amber-500/[0.18] text-amber-300' : 'bg-amber-500/12 text-amber-800')"
                  >
                    {{
                      copySuggestions.length === 0
                        ? pick('Clean copy', 'Teks rapi')
                        : pick('{n} suggestion(s)', '{n} saran', { n: copySuggestions.length })
                    }}
                  </span>
                  <span
                    v-else-if="selectedItem.copyItems.length > 0"
                    class="px-2.5 py-[2px] rounded-full text-[10.5px] font-medium tracking-[-0.005em]"
                    :class="dark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                  >
                    {{ pick('{n} fields', '{n} teks', { n: selectedItem.copyItems.length }) }}
                  </span>
                </div>

                <!-- Rules Grouped Card -->
                <div :class="rulesGroupedCardClass">
                  <div class="px-4 py-3.5 flex items-center justify-between gap-4">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span
                          class="size-[7px] rounded-full shrink-0"
                          :class="copyCheckLoading
                            ? 'bg-[#0D72CB] animate-pulse'
                            : copyCheckError
                              ? 'bg-amber-500'
                              : copyCheckDone
                                ? (copySuggestions.length > 0 ? 'bg-amber-500' : 'bg-[#0D72CB]')
                                : (selectedItem.copyItems.length === 0 ? 'bg-neutral-400' : 'bg-[#0D72CB]')"
                        />
                        <span class="text-[13px] font-medium leading-snug">
                          {{
                            copyCheckLoading
                              ? pick('Scanning campaign copy…', 'Memeriksa teks kampanye…')
                              : copyCheckDone
                                ? (copySuggestions.length === 0
                                  ? pick('Copy & tone look clean', 'Teks & bahasa sudah rapi')
                                  : pick('AI copy suggestions ready', 'Saran perbaikan teks siap ditinjau'))
                                : pick('AI Copy & English Check', 'Cek Teks & Bahasa AI')
                          }}
                        </span>
                      </div>
                      <div class="text-[11.5px] mt-0.5 leading-snug" :class="rulesMutedTextClass">
                        <template v-if="copyCheckLoading">
                          {{ pick('Scanning {n} text fields…', 'Mengecek {n} teks…', { n: selectedItem.copyItems.length }) }}
                        </template>
                        <template v-else-if="copyCheckError">
                          {{ copyCheckError }}
                        </template>
                        <template v-else-if="copyCheckDone">
                          {{
                            copySuggestions.length === 0
                              ? pick('{n} fields checked — no issues found.', '{n} teks dicek — tidak ada kendala.', { n: selectedItem.copyItems.length })
                              : pick('Click any suggestion to highlight it on the phone preview.', 'Klik saran untuk melihat lokasinya di pratinjau HP.')
                          }}
                        </template>
                        <template v-else>
                          {{
                            selectedItem.copyItems.length === 0
                              ? pick('No guest text found on this campaign yet.', 'Belum ada teks tamu di kampanye ini.')
                              : pick('Scan {n} text fields for typos and clarity.', 'Cek ejaan dan kejelasan pada {n} teks.', { n: selectedItem.copyItems.length })
                          }}
                        </template>
                      </div>
                    </div>

                    <button
                      v-if="selectedItem.copyItems.length > 0"
                      type="button"
                      :disabled="copyCheckLoading"
                      @click="runAiCopyCheck(selectedItem)"
                      class="editor-glass-btn h-[32px] px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press shrink-0 disabled:opacity-50"
                      :class="dark ? 'is-dark' : ''"
                    >
                      <Loader2 v-if="copyCheckLoading" class="size-3.5 animate-spin text-[#0D72CB]" />
                      <Sparkles v-else class="size-3.5 text-[#0D72CB]" />
                      <span>
                        {{
                          copyCheckLoading
                            ? pick('Checking…', 'Mengecek…')
                            : copyCheckDone
                              ? pick('Re-check', 'Cek Ulang')
                              : pick('Check Copy', 'Cek Teks')
                        }}
                      </span>
                    </button>
                  </div>

                  <!-- Rules Nested Well for AI Copy Suggestions -->
                  <div v-if="copyCheckDone && copySuggestions.length > 0" :class="rulesNestedWellClass">
                    <button
                      v-for="s in copySuggestions"
                      :key="`${s.index}-${s.suggested}`"
                      type="button"
                      @mouseenter="handleCopyHover(s)"
                      @mouseleave="handleHighlightLeave"
                      @click="handleCopyClick(s)"
                      class="w-full text-left px-3.5 py-2.5 rounded-[12px] border-[0.5px] flex flex-col gap-1.5 cursor-pointer transition-all duration-150 apple-press"
                      :class="isHighlightActive(`copy:${s.index}`) ? rulesActiveSubCardClass : rulesSubCardClass"
                    >
                      <div class="flex items-center justify-between gap-2 w-full">
                        <span
                          class="px-2 py-[1px] rounded-full text-[10px] uppercase tracking-[0.05em] font-medium transition-colors"
                          :class="isHighlightActive(`copy:${s.index}`)
                            ? (dark ? 'bg-[#0D72CB]/[0.22] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]')
                            : (dark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-500/12 text-amber-800')"
                        >
                          {{ formatCopyCategory(s.category) }}
                        </span>
                        <span
                          class="text-[10.5px] transition-colors"
                          :class="isHighlightActive(`copy:${s.index}`)
                            ? (dark ? 'text-[#7CC0F7] font-medium' : 'text-[#0D72CB] font-medium')
                            : rulesMutedTextClass"
                        >
                          {{ isHighlightActive(`copy:${s.index}`) ? pick('Highlighting', 'Disorot') : s.item.pageName }}
                        </span>
                      </div>
                      <p class="text-[12px] leading-[1.45]" :class="rulesMutedTextClass">
                        <span class="line-through opacity-75">{{ s.item.text }}</span>
                        <span class="mx-1.5 opacity-50">→</span>
                        <span class="font-medium" :class="dark ? 'text-white' : 'text-[#111111]'">{{ s.suggested }}</span>
                      </p>
                      <p v-if="s.reason" class="text-[11px] leading-[1.4]" :class="rulesMutedTextClass">{{ s.reason }}</p>
                    </button>
                  </div>
                </div>
              </div>

              <!-- SECTION 3: OPEN TEAM COMMENTS (ONLY shown when unresolved comments > 0) -->
              <div v-if="selectedItem.openCommentsCount > 0" class="flex flex-col gap-2">
                <div class="px-1 flex items-center justify-between gap-2">
                  <span
                    class="text-[13px] font-medium tracking-[-0.01em]"
                    :class="dark ? 'text-white/85' : 'text-[#111111]'"
                  >
                    {{ pick('Team Comments', 'Komentar Tim') }}
                  </span>
                  <span
                    class="px-2.5 py-[2px] rounded-full text-[10.5px] font-medium tracking-[-0.005em]"
                    :class="dark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                  >
                    {{ pick('{n} open', '{n} terbuka', { n: selectedItem.openCommentsCount }) }}
                  </span>
                </div>

                <div :class="rulesGroupedCardClass">
                  <div class="px-4 py-3.5 flex items-center justify-between gap-4">
                    <div class="min-w-0">
                      <div class="flex items-center gap-2">
                        <span class="size-[7px] rounded-full bg-[#0D72CB] shrink-0" />
                        <span class="text-[13px] font-medium leading-snug">
                          {{ pick('Unresolved page comments', 'Komentar halaman belum selesai') }}
                        </span>
                      </div>
                      <div class="text-[11.5px] mt-0.5 leading-snug" :class="rulesMutedTextClass">
                        {{ pick('{n} comment thread(s) still open.', '{n} komentar masih belum selesai.', { n: selectedItem.openCommentsCount }) }}
                      </div>
                    </div>
                    <button
                      type="button"
                      @click="emit('inspect', selectedItem.project)"
                      class="editor-glass-btn h-[32px] px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer apple-press shrink-0"
                      :class="dark ? 'is-dark' : ''"
                    >
                      <span>{{ pick('Open in Studio', 'Buka di Studio') }}</span>
                      <ArrowUpRight class="size-3.5 opacity-65" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- TAB 2: RULES-STYLED VERSION & SUBMISSION HISTORY -->
            <div
              v-else
              class="flex-1 min-h-0 overflow-y-auto pr-1 no-scrollbar flex flex-col gap-2"
            >
              <div class="px-1 flex items-center justify-between gap-2">
                <span
                  class="text-[13px] font-medium tracking-[-0.01em]"
                  :class="dark ? 'text-white/85' : 'text-[#111111]'"
                >
                  {{ pick('Version History', 'Riwayat Versi') }}
                </span>
                <span
                  class="px-2.5 py-[2px] rounded-full text-[10.5px] font-medium tabular-nums"
                  :class="dark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                >
                  {{ pick('Current', 'Saat ini') }} {{ selectedItem.buildVersion }}
                </span>
              </div>

              <div :class="rulesGroupedCardClass">
                <div
                  v-if="historyLoading"
                  class="px-4 py-8 text-center text-[12px]"
                  :class="rulesMutedTextClass"
                >
                  {{ pick('Loading version history…', 'Memuat riwayat versi…') }}
                </div>
                <div
                  v-else-if="historyEntries.length === 0"
                  class="px-4 py-8 text-center text-[12px]"
                  :class="rulesMutedTextClass"
                >
                  {{ pick('No submission or publish events logged yet.', 'Belum ada riwayat pengajuan atau tayang.') }}
                </div>
                <template v-else>
                  <div
                    v-for="entry in historyEntries"
                    :key="entry.id"
                    class="px-4 py-3.5 flex items-start justify-between gap-3 text-[12px]"
                  >
                    <div class="flex flex-col gap-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span
                          class="size-[6px] rounded-full shrink-0"
                          :class="entry.kind === 'published'
                            ? 'bg-[#0D72CB]'
                            : entry.kind === 'declined'
                              ? 'bg-amber-500'
                              : entry.kind === 'submitted'
                                ? 'bg-[#0D72CB]'
                                : 'bg-neutral-400'"
                        />
                        <span class="text-[13px] font-medium leading-snug">
                          {{ formatHistoryKind(entry) }}
                        </span>
                        <span
                          class="px-2 py-[1px] rounded-full text-[10px] font-medium tabular-nums border-[0.5px]"
                          :class="entry.kind === 'published'
                            ? (dark ? 'bg-[#0D72CB]/[0.20] border-[#0D72CB]/35 text-[#7CC0F7]' : 'bg-[#0D72CB]/10 border-[#0D72CB]/25 text-[#0D72CB]')
                            : (dark ? 'bg-white/[0.06] border-white/[0.10] text-white/70' : 'bg-black/[0.035] border-black/[0.06] text-[#3a3a3c]')"
                        >
                          {{ formatHistoryBuildVersion(entry) }}
                        </span>
                        <span v-if="entry.created_by" class="text-[11px]" :class="rulesMutedTextClass">
                          · {{ entry.created_by }}
                        </span>
                      </div>
                      <p
                        v-if="entry.note"
                        class="text-[11.5px] pl-3.5 italic leading-[1.45]"
                        :class="rulesMutedTextClass"
                      >
                        “{{ entry.note }}”
                      </p>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                      <span class="text-[11px] tabular-nums" :class="rulesMutedTextClass">
                        {{ formatShortDate(entry.created_at) }}
                      </span>
                      <button
                        v-if="entry.kind === 'published' && entry.live_version && entry.live_version !== selectedItem.project.live_version"
                        type="button"
                        :disabled="actionBusy"
                        @click="handleRestoreBuild(selectedItem.project, entry)"
                        class="editor-glass-btn h-[26px] px-2.5 rounded-full text-[10.5px] font-medium cursor-pointer apple-press"
                        :class="dark ? 'is-dark' : ''"
                      >
                        {{ pick('Restore', 'Pulihkan') }}
                      </button>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>

          <!-- Inline Request Changes Composer (Slides open cleanly right above bottom action line) -->
          <div
            v-if="showRevisionComposer"
            class="px-6 py-3.5 border-t-[0.5px] flex flex-col gap-2.5 shrink-0"
            :class="dark ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-black/[0.02] border-black/[0.07]'"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-[12px] font-medium" :class="dark ? 'text-[#f5f5f5]' : 'text-[#111111]'">
                {{ pick('Send revision notes to the brand team', 'Kirim catatan revisi ke tim brand') }}
              </span>
              <button
                type="button"
                @click="showRevisionComposer = false"
                class="text-[11.5px] bg-transparent border-0 cursor-pointer"
                :class="dark ? 'text-white/50 hover:text-white' : 'text-[#6e6e73] hover:text-black'"
              >
                {{ pick('Cancel', 'Batal') }}
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="chip in quickRevisionChips"
                :key="chip"
                type="button"
                @click="appendRevisionChip(chip)"
                class="editor-glass-btn h-[24px] px-2.5 rounded-full text-[10.5px] font-medium cursor-pointer apple-press"
                :class="dark ? 'is-dark' : ''"
              >
                + {{ chip }}
              </button>
            </div>

            <div class="flex flex-col sm:flex-row gap-2">
              <textarea
                v-model="revisionNote"
                rows="2"
                :placeholder="pick('Describe what needs updating before going live…', 'Jelaskan apa yang perlu diperbaiki sebelum tayang…')"
                class="flex-1 rounded-[12px] border-[0.5px] px-3 py-2 text-[12px] outline-none resize-none"
                :class="dark
                  ? 'bg-[#181818] border-white/[0.14] text-[#f5f5f5] placeholder:text-white/35 focus:border-white/30'
                  : 'bg-white border-black/[0.12] text-[#111111] placeholder:text-neutral-400 focus:border-black/30'"
              />
              <button
                type="button"
                :disabled="actionBusy || !revisionNote.trim()"
                @click="submitRequestChanges(selectedItem.project)"
                class="sm:self-end h-[34px] px-4 rounded-full text-[12px] font-medium cursor-pointer border-0 transition-all apple-press shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                :class="dark
                  ? 'bg-amber-400 text-[#111111] hover:bg-amber-300'
                  : 'bg-amber-600 text-white hover:bg-amber-700'"
              >
                {{ actionBusy ? pick('Sending…', 'Mengirim…') : pick('Send Back', 'Kirim Revisi') }}
              </button>
            </div>
          </div>

          <!-- Bottom-Right Aligned Action Bar (Open in Editor + Request Changes + Publish on the EXACT SAME LINE) -->
          <div
            class="px-6 py-3.5 border-t-[0.5px] flex flex-wrap items-center justify-between gap-3 shrink-0"
            :class="dark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-black/[0.015] border-black/[0.07]'"
          >
            <span class="text-[11.5px] truncate" :class="dark ? 'text-white/45' : 'text-[#6e6e73]'">
              <template v-if="selectedItem.isAwaitingReview">
                {{
                  selectedItem.project.pending_update_at
                    ? pick('Live update awaiting approval', 'Update tayang menunggu persetujuan')
                    : pick('New launch awaiting approval', 'Rilis baru menunggu persetujuan')
                }}
              </template>
              <template v-else-if="selectedItem.isLive">
                {{ pick('Live · Published {date}', 'Tayang · Terbit {date}', { date: formatShortDate(selectedItem.project.published_at || selectedItem.project.updated_at) }) }}
              </template>
              <template v-else>
                {{ pick('Draft', 'Draf') }}
              </template>
              <template v-if="selectedItem.project.created_by || selectedItem.project.owner_email">
                · {{ selectedItem.project.created_by || selectedItem.project.owner_email }}
              </template>
            </span>

            <div class="flex items-center gap-2.5 ml-auto shrink-0">
              <!-- Request Changes (for pending submissions · Largest 48px Studio CTA tier) -->
              <button
                v-if="selectedItem.isAwaitingReview"
                type="button"
                :disabled="actionBusy"
                @click="toggleRevisionComposer"
                class="editor-glass-btn h-[48px] px-5 rounded-full text-[13.5px] font-medium tracking-[-0.015em] cursor-pointer apple-press inline-flex items-center gap-2"
                :class="dark ? 'is-dark' : ''"
              >
                <RotateCcw class="size-4 opacity-75" />
                <span>{{ pick('Request Changes', 'Minta Revisi') }}</span>
              </button>

              <!-- Take Offline (for live campaigns not pending review · Largest 48px Studio CTA tier) -->
              <button
                v-if="selectedItem.isLive && !selectedItem.isAwaitingReview"
                type="button"
                :disabled="actionBusy"
                @click="handleUnpublish(selectedItem)"
                class="editor-glass-btn h-[48px] px-5 rounded-full text-[13.5px] font-medium tracking-[-0.015em] cursor-pointer apple-press inline-flex items-center gap-2 disabled:opacity-50"
                :class="dark ? 'is-dark' : ''"
              >
                <EyeOff class="size-4 opacity-75" />
                <span>{{ pick('Take Offline', 'Nonaktifkan') }}</span>
              </button>

              <!-- Open in Editor (Largest 48px Studio CTA tier, aligned on exact same bottom-right line as Publish) -->
              <button
                type="button"
                @click="emit('inspect', selectedItem.project)"
                class="editor-glass-btn h-[48px] px-6 rounded-full text-[14px] font-medium tracking-[-0.015em] cursor-pointer apple-press inline-flex items-center gap-2"
                :class="dark ? 'is-dark' : ''"
              >
                <span>{{ pick('Edit in Studio', 'Edit di Studio') }}</span>
                <ArrowUpRight class="size-4 opacity-65" />
              </button>

              <!-- Publish / Approve & Publish (Largest 48px Studio CTA tier) -->
              <button
                v-if="selectedItem.isAwaitingReview || !selectedItem.isLive"
                type="button"
                :disabled="actionBusy"
                @click="handleApprove(selectedItem)"
                class="h-[48px] px-7 rounded-full text-[14px] font-medium tracking-[-0.015em] cursor-pointer border-0 transition-all apple-press inline-flex items-center gap-2 disabled:opacity-50"
                :class="dark
                  ? 'bg-white text-[#111111] hover:bg-neutral-200 shadow-[0_6px_20px_-2px_rgba(0,0,0,0.45)]'
                  : 'editor-primary-btn'"
              >
                <CheckCircle2 class="size-4" />
                <span>
                  {{
                    actionBusy
                      ? pick('Publishing…', 'Menayangkan…')
                      : selectedItem.isAwaitingReview
                        ? pick('Approve & Publish', 'Setujui & Tayangkan')
                        : pick('Publish Now', 'Tayangkan')
                  }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Search, X, Check, CheckCircle2, AlertTriangle, ArrowUpRight, Copy, RotateCcw,
  ChevronDown, SlidersHorizontal, Sparkles, Loader2, Wifi, EyeOff
} from 'lucide-vue-next';

import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { glassConfirm } from '../../services/glassDialog.ts';
import { apiJson } from '../../services/apiClient.ts';
import { auditCampaign, type AuditIssue, type CampaignAuditReport } from '../../utils/campaignAudit.ts';
import { getCampaignGoalPreset } from '../../utils/campaignGoals.ts';
import { formatBuildVersion, formatHistoryBuildVersion, formatNextPublishVersion } from '../../utils/buildVersion.ts';
import { extractCampaignCopyItems, type CopySuggestion, type ExtractedCopyItem } from '../../utils/copyReview.ts';
import FocusBlueSheenBorder from '../common/FocusBlueSheenBorder.vue';
import InfoHint from '../common/InfoHint.vue';
import MobileArtboard from '../editor/MobileArtboard.vue';
import EmailArtboard from '../editor/EmailArtboard.vue';
import TicketArtboard from '../editor/TicketArtboard.vue';
import type { ActivationPage, Brand, ProjectHistoryEntry, ProjectItem } from '../../types/editor.ts';

const props = defineProps<{
  dark: boolean;
  projects: ProjectItem[];
  brands: Brand[];
}>();

const emit = defineEmits<{
  (e: 'inspect', project: ProjectItem): void;
}>();

const router = useRouter();
const editorStore = useEditorStore();
const { pick, isId } = useI18n();

// Exact Campaign Hub ModularRulesEngine Design Token Classes (100% theme parity)
const rulesMutedTextClass = computed(() =>
  props.dark ? 'text-white/45' : 'text-[#6e6e73]'
);
const rulesGroupedCardClass = computed(() =>
  `rounded-[16px] border-[0.5px] divide-y-[0.5px] overflow-hidden transition-all duration-200 ${
    props.dark
      ? 'bg-[#212121] border-white/[0.08] divide-white/[0.07] text-[#F5F5F5]'
      : 'bg-white/95 border-black/[0.07] divide-black/[0.06] text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
  }`
);
const rulesNestedWellClass = computed(() =>
  `px-4 py-3.5 border-t-[0.5px] flex flex-col gap-2.5 rounded-b-[16px] ${
    props.dark
      ? 'bg-white/[0.025] border-white/[0.07]'
      : 'bg-[#F8F8FA]/80 border-black/[0.05]'
  }`
);
const rulesSubCardClass = computed(() =>
  props.dark
    ? 'bg-white/[0.035] border-white/[0.08] hover:border-[#4FA3EB]/45 hover:bg-white/[0.05]'
    : 'bg-white border-black/[0.07] hover:border-[#0D72CB]/35'
);
const rulesActiveSubCardClass = computed(() =>
  props.dark
    ? 'bg-white/[0.06] border-[#4FA3EB]/55 shadow-[0_2px_12px_-6px_rgba(13,114,203,0.45)] ring-1 ring-[#0D72CB]/35'
    : 'bg-white border-[#0D72CB]/40 shadow-[0_2px_10px_-6px_rgba(13,114,203,0.28)] ring-1 ring-[#0D72CB]/20'
);

// Exact TestFormModal hardware dimensions (393x852 screen + 6px border each side = 405x864)
const MOCKUP_WIDTH = 405;
const MOCKUP_HEIGHT = 864;

const previewStageRef = ref<HTMLElement | null>(null);
const phoneViewportRef = ref<HTMLElement | null>(null);
const stageWidth = ref(280);
const stageHeight = ref(520);
let stageResizeObserver: ResizeObserver | null = null;

function syncStageSize() {
  const el = previewStageRef.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.width > 40 && r.height > 80) {
    stageWidth.value = r.width;
    stageHeight.value = r.height;
  }
}

const phoneFitScale = computed(() => {
  const scaleW = (stageWidth.value - 8) / MOCKUP_WIDTH;
  const scaleH = (stageHeight.value - 8) / MOCKUP_HEIGHT;
  return Math.max(0.32, Math.min(0.76, Math.min(scaleW, scaleH)));
});

onMounted(() => {
  syncStageSize();
  if (typeof ResizeObserver !== 'undefined') {
    stageResizeObserver = new ResizeObserver(syncStageSize);
    if (previewStageRef.value) stageResizeObserver.observe(previewStageRef.value);
  }
  window.addEventListener('resize', syncStageSize);
});

onUnmounted(() => {
  stageResizeObserver?.disconnect();
  window.removeEventListener('resize', syncStageSize);
  if (copiedLinkTimer) clearTimeout(copiedLinkTimer);
  editorStore.focusedCopyTarget = null;
});

watch(previewStageRef, (el) => {
  if (el && stageResizeObserver) {
    stageResizeObserver.disconnect();
    stageResizeObserver.observe(el);
    syncStageSize();
  }
});

type ReviewStatusFilter = 'pending' | 'live' | 'draft' | 'all';

const activeStatus = ref<ReviewStatusFilter>('all');
const isStatusMenuOpen = ref(false);
const selectedBrand = ref<string>('all');
const isBrandMenuOpen = ref(false);
const searchQuery = ref('');
const selectedProjectId = ref<string>('');
const previewPageIdx = ref(0);
const inspectorTab = ref<'summary' | 'history'>('summary');

const historyEntries = ref<ProjectHistoryEntry[]>([]);
const historyLoading = ref(false);
const actionBusy = ref(false);
const copiedLink = ref(false);
let copiedLinkTimer: ReturnType<typeof setTimeout> | null = null;

const showRevisionComposer = ref(false);
const revisionNote = ref('');

// AI Copy Check state per selected campaign
const copyCheckLoading = ref(false);
const copyCheckDone = ref(false);
const copyCheckError = ref('');
const copySuggestions = ref<CopySuggestion[]>([]);
let copyCheckRunId = 0;

function closeHeaderMenus() {
  isStatusMenuOpen.value = false;
  isBrandMenuOpen.value = false;
}

function toggleStatusMenu() {
  isBrandMenuOpen.value = false;
  isStatusMenuOpen.value = !isStatusMenuOpen.value;
}

function toggleBrandMenu() {
  isStatusMenuOpen.value = false;
  isBrandMenuOpen.value = !isBrandMenuOpen.value;
}

const activeStatusLabel = computed(() => {
  void isId.value;
  switch (activeStatus.value) {
    case 'pending': return pick('Needs Review', 'Perlu Review');
    case 'live': return pick('Live', 'Tayang');
    case 'draft': return pick('Drafts', 'Draf');
    default: return pick('All Status', 'Semua Status');
  }
});

const activeStatusDotClass = computed(() => {
  switch (activeStatus.value) {
    case 'pending': return 'bg-[#0D72CB]';
    case 'live': return 'bg-[#0D72CB]';
    case 'draft': return 'bg-neutral-400';
    default: return 'bg-[#0D72CB]';
  }
});

const selectedBrandLabel = computed(() => {
  void isId.value;
  if (selectedBrand.value === 'all') return pick('All Brands', 'Semua Brand');
  const found = props.brands.find(b => b.slug === selectedBrand.value || b.id === selectedBrand.value);
  return found?.name || selectedBrand.value;
});

function isAwaitingReview(p: ProjectItem): boolean {
  return p.status === 'pending_review' || Boolean(p.pending_update_at);
}

function isLiveProject(p: ProjectItem): boolean {
  return Number(p.live_version || 0) > 0 || p.status === 'approved' || p.status === 'published';
}

function normalizeProjectPages(p: ProjectItem): ActivationPage[] {
  if (Array.isArray(p.pages) && p.pages.length > 0) return p.pages;
  return [{
    id: `fallback-${p.id}`,
    brand_id: p.brand_id || '',
    brand_slug: p.brand_slug || 'brand',
    title: p.title || 'Page 1',
    slug: p.slug || 'page-1',
    status: p.status || 'draft',
    current_version: p.current_version || 1,
    widget_tree: Array.isArray(p.widget_tree) ? p.widget_tree : [],
    page_settings: p.page_settings || { seoTitle: p.title || '', seoDescription: p.description || '', theme: 'the-707-standard' },
    created_at: p.created_at || '',
    updated_at: p.updated_at || ''
  }];
}

function resolveBrandName(p: ProjectItem): string {
  const found = props.brands.find(b => b.id === p.brand_id || b.slug === p.brand_slug);
  return found?.name || p.brand_slug || '707';
}

const activeProjectsPool = computed(() =>
  props.projects.filter(p => p.status !== 'archived')
);

const pendingCount = computed(() => activeProjectsPool.value.filter(isAwaitingReview).length);
const liveCount = computed(() => activeProjectsPool.value.filter(p => isLiveProject(p) && !isAwaitingReview(p)).length);
const draftCount = computed(() => activeProjectsPool.value.filter(p => !isLiveProject(p) && !isAwaitingReview(p)).length);

const reviewLedgerSummary = computed(() => {
  void isId.value;
  return pick(
    '{p} awaiting review · {l} live · {d} drafts across {b} brands',
    '{p} menunggu review · {l} tayang · {d} draf di {b} brand',
    { p: pendingCount.value, l: liveCount.value, d: draftCount.value, b: props.brands.length }
  );
});

const statusTabs = computed(() => {
  void isId.value;
  return [
    { id: 'all' as ReviewStatusFilter, label: pick('All Status', 'Semua Status'), count: activeProjectsPool.value.length, dotClass: 'bg-[#0D72CB]' },
    { id: 'pending' as ReviewStatusFilter, label: pick('Needs Review', 'Perlu Review'), count: pendingCount.value, dotClass: 'bg-amber-500' },
    { id: 'live' as ReviewStatusFilter, label: pick('Live', 'Tayang'), count: liveCount.value, dotClass: 'bg-[#0D72CB]' },
    { id: 'draft' as ReviewStatusFilter, label: pick('Drafts', 'Draf'), count: draftCount.value, dotClass: 'bg-neutral-400' }
  ];
});

const filteredProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  const brand = selectedBrand.value;

  return activeProjectsPool.value
    .filter(p => {
      if (activeStatus.value === 'pending' && !isAwaitingReview(p)) return false;
      if (activeStatus.value === 'live' && (!isLiveProject(p) || isAwaitingReview(p))) return false;
      if (activeStatus.value === 'draft' && (isLiveProject(p) || isAwaitingReview(p))) return false;

      if (brand !== 'all' && p.brand_slug !== brand && p.brand_id !== brand) return false;

      if (q) {
        const hay = `${p.title || ''} ${p.slug || ''} ${p.brand_slug || ''} ${p.created_by || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (activeStatus.value === 'all') {
        const ap = isAwaitingReview(a) ? 1 : 0;
        const bp = isAwaitingReview(b) ? 1 : 0;
        if (ap !== bp) return bp - ap;
      }
      const at = Date.parse(a.pending_update_at || a.updated_at || a.created_at || '') || 0;
      const bt = Date.parse(b.pending_update_at || b.updated_at || b.created_at || '') || 0;
      return bt - at;
    });
});

interface EnrichedReviewItem {
  project: ProjectItem;
  brandName: string;
  pages: ActivationPage[];
  isAwaitingReview: boolean;
  isLive: boolean;
  statusBadge: string;
  statusDotClass: string;
  buildVersion: string;
  audit: CampaignAuditReport;
  copyItems: ExtractedCopyItem[];
  goalLabel: string;
  openCommentsCount: number;
}

const enrichedProjects = computed<EnrichedReviewItem[]>(() => {
  void isId.value;
  return filteredProjects.value.map(project => {
    const pages = normalizeProjectPages(project);
    const awaiting = isAwaitingReview(project);
    const live = isLiveProject(project);
    const audit = auditCampaign(pages, project.comments || [], {
      goal: project.page_settings?.campaignGoal,
      projectTitle: project.title,
      publicSlug: project.slug,
      eventConfig: project.event_config || project.page_settings?.eventConfig,
      ignoredIssueIds: project.page_settings?.ignoredAuditIssueIds,
      lang: isId.value ? 'id' : 'en'
    });
    const copyItems = extractCampaignCopyItems(pages);
    const goalPreset = getCampaignGoalPreset(audit.effectiveGoal, isId.value);
    const openCommentsCount = (project.comments || []).filter(c => c.status !== 'resolved').length;

    let statusBadge = pick('Draft', 'Draf');
    let statusDotClass = 'bg-neutral-400';

    if (awaiting && project.pending_update_at) {
      statusBadge = pick('Live Update', 'Update Tayang');
      statusDotClass = 'bg-[#0D72CB]';
    } else if (awaiting) {
      statusBadge = pick('Needs Review', 'Perlu Review');
      statusDotClass = 'bg-amber-500';
    } else if (live) {
      statusBadge = pick('Live', 'Tayang');
      statusDotClass = 'bg-[#0D72CB]';
    }

    return {
      project,
      brandName: resolveBrandName(project),
      pages,
      isAwaitingReview: awaiting,
      isLive: live,
      statusBadge,
      statusDotClass,
      buildVersion: formatBuildVersion(project),
      audit,
      copyItems,
      goalLabel: goalPreset.shortLabel,
      openCommentsCount
    };
  });
});

watch(
  enrichedProjects,
  (list) => {
    if (list.length === 0) {
      selectedProjectId.value = '';
      return;
    }
    if (!list.some(i => i.project.id === selectedProjectId.value)) {
      selectedProjectId.value = list[0].project.id;
    }
  },
  { immediate: true }
);

const selectedItem = computed(() =>
  enrichedProjects.value.find(i => i.project.id === selectedProjectId.value) || enrichedProjects.value[0] || null
);

const summaryOverallDotClass = computed(() => {
  const item = selectedItem.value;
  if (!item) return 'bg-neutral-400';
  if (item.audit.blockerCount > 0) return 'bg-rose-500';
  if (item.audit.warningCount > 0 || (copyCheckDone.value && copySuggestions.value.length > 0)) return 'bg-amber-500';
  return 'bg-[#0D72CB]';
});

const activePreviewPage = computed(() => {
  const item = selectedItem.value;
  if (!item || item.pages.length === 0) return null;
  return item.pages[Math.min(previewPageIdx.value, item.pages.length - 1)] || item.pages[0];
});

interface ReviewPreviewHighlight {
  key: string;
  pageId: string;
  pageIndex: number;
  widgetId?: string;
  propPath?: string;
}

const hoveredHighlight = ref<ReviewPreviewHighlight | null>(null);
const pinnedHighlight = ref<ReviewPreviewHighlight | null>(null);

const activeHighlight = computed<ReviewPreviewHighlight | null>(() => {
  const candidate = hoveredHighlight.value ?? pinnedHighlight.value;
  if (!candidate) return null;
  if (candidate.pageIndex !== previewPageIdx.value) return null;
  return candidate;
});

const hasMatchingWidgetOnActivePage = computed(() => {
  const h = activeHighlight.value;
  const page = activePreviewPage.value;
  if (!h?.widgetId || !page) return false;
  if (page.kind === 'email' || page.kind === 'ticket') return false;
  return (page.widget_tree || []).some(w => w && w.id === h.widgetId && !w.isHidden);
});

const isAnyPreviewHighlighted = computed(() => Boolean(activeHighlight.value));
const isWholeScreenHighlighted = computed(
  () => Boolean(activeHighlight.value) && !hasMatchingWidgetOnActivePage.value
);

function resolveTargetPageIndex(pageId?: string, fallbackIndex?: number): number {
  const pages = selectedItem.value?.pages || [];
  if (pages.length === 0) return 0;
  if (pageId) {
    const byId = pages.findIndex(pg => pg.id === pageId);
    if (byId >= 0) return byId;
  }
  if (typeof fallbackIndex === 'number' && fallbackIndex >= 0 && fallbackIndex < pages.length) {
    return fallbackIndex;
  }
  return 0;
}

function buildIssueHighlight(issue: AuditIssue): ReviewPreviewHighlight | null {
  const pages = selectedItem.value?.pages || [];
  if (pages.length === 0) return null;
  const targetIdx = resolveTargetPageIndex(issue.pageId, issue.pageIndex);
  const targetPage = pages[targetIdx];
  if (!targetPage) return null;
  const widgetId =
    issue.widgetId ||
    (issue.linkFromPageIndex === targetIdx ? issue.linkFromWidgetId : undefined);
  return {
    key: `issue:${issue.id}`,
    pageId: targetPage.id,
    pageIndex: targetIdx,
    widgetId
  };
}

function buildCopyHighlight(suggestion: CopySuggestion): ReviewPreviewHighlight | null {
  const pages = selectedItem.value?.pages || [];
  if (pages.length === 0) return null;
  const targetIdx = resolveTargetPageIndex(suggestion.item.pageId, suggestion.item.pageIndex);
  const targetPage = pages[targetIdx];
  if (!targetPage) return null;
  return {
    key: `copy:${suggestion.index}`,
    pageId: targetPage.id,
    pageIndex: targetIdx,
    widgetId: suggestion.item.widgetId,
    propPath: suggestion.item.propPath
  };
}

function isHighlightActive(key: string): boolean {
  return activeHighlight.value?.key === key || pinnedHighlight.value?.key === key;
}

function handleIssueHover(issue: AuditIssue) {
  const target = buildIssueHighlight(issue);
  if (!target) return;
  // Hover highlights immediately when the issue belongs to the currently visible preview page
  if (target.pageIndex === previewPageIdx.value) {
    hoveredHighlight.value = target;
  }
}

function handleIssueClick(issue: AuditIssue) {
  const target = buildIssueHighlight(issue);
  if (!target) return;
  if (pinnedHighlight.value?.key === target.key) {
    pinnedHighlight.value = null;
    hoveredHighlight.value = null;
    return;
  }
  previewPageIdx.value = target.pageIndex;
  pinnedHighlight.value = target;
  hoveredHighlight.value = null;
}

function handleCopyHover(suggestion: CopySuggestion) {
  const target = buildCopyHighlight(suggestion);
  if (!target) return;
  if (target.pageIndex === previewPageIdx.value) {
    hoveredHighlight.value = target;
  }
}

function handleCopyClick(suggestion: CopySuggestion) {
  const target = buildCopyHighlight(suggestion);
  if (!target) return;
  if (pinnedHighlight.value?.key === target.key) {
    pinnedHighlight.value = null;
    hoveredHighlight.value = null;
    return;
  }
  previewPageIdx.value = target.pageIndex;
  pinnedHighlight.value = target;
  hoveredHighlight.value = null;
}

function handleHighlightLeave() {
  hoveredHighlight.value = null;
}

function clearPreviewHighlights() {
  hoveredHighlight.value = null;
  pinnedHighlight.value = null;
  editorStore.focusedCopyTarget = null;
}

function selectPreviewPage(idx: number) {
  previewPageIdx.value = idx;
  if (pinnedHighlight.value && pinnedHighlight.value.pageIndex !== idx) {
    pinnedHighlight.value = null;
  }
  hoveredHighlight.value = null;
}

watch(
  [activeHighlight, hasMatchingWidgetOnActivePage],
  async ([h, hasWidget]) => {
    if (h && hasWidget && h.widgetId) {
      editorStore.focusedCopyTarget = {
        pageId: h.pageId,
        widgetId: h.widgetId,
        propPath: h.propPath
      };
      await nextTick();
      const root = phoneViewportRef.value;
      const widgetEl = root?.querySelector(`[data-widget-id="${h.widgetId}"]`) as HTMLElement | null;
      widgetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      editorStore.focusedCopyTarget = null;
    }
  },
  { immediate: true }
);

watch(inspectorTab, () => {
  clearPreviewHighlights();
});

function selectProject(id: string) {
  selectedProjectId.value = id;
  previewPageIdx.value = 0;
  showRevisionComposer.value = false;
  revisionNote.value = '';
  clearPreviewHighlights();
}

async function loadHistory(projectId: string) {
  if (!projectId) {
    historyEntries.value = [];
    return;
  }
  historyLoading.value = true;
  try {
    historyEntries.value = await editorStore.fetchProjectHistory(projectId);
  } catch {
    historyEntries.value = [];
  } finally {
    historyLoading.value = false;
  }
}

watch(
  selectedProjectId,
  (id) => {
    previewPageIdx.value = 0;
    showRevisionComposer.value = false;
    revisionNote.value = '';
    clearPreviewHighlights();
    copiedLink.value = false;
    if (copiedLinkTimer) {
      clearTimeout(copiedLinkTimer);
      copiedLinkTimer = null;
    }
    copyCheckRunId++;
    copyCheckLoading.value = false;
    copyCheckDone.value = false;
    copyCheckError.value = '';
    copySuggestions.value = [];
    loadHistory(id);
  },
  { immediate: true }
);

async function runAiCopyCheck(item: EnrichedReviewItem) {
  const items = item.copyItems;
  if (items.length === 0) return;

  const runId = ++copyCheckRunId;
  copyCheckLoading.value = true;
  copyCheckError.value = '';
  const startedAt = Date.now();

  try {
    const res = await apiJson<{
      suggestions: Array<{ i: number; c: 'typo' | 'grammar' | 'english' | 'clarity' | 'tone'; s: string; r: string }>;
    }>('/api/ai/review-copy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brandName: item.brandName || '707',
        campaignTitle: item.project.title || '',
        campaignGoal: item.audit.effectiveGoal || 'auto',
        items: items.map(it => ({ i: it.index, k: it.kind, p: it.pageRole, m: Boolean(it.multiline), t: it.text }))
      })
    });

    const elapsed = Date.now() - startedAt;
    if (elapsed < 750) {
      await new Promise(resolve => setTimeout(resolve, 750 - elapsed));
    }
    if (runId !== copyCheckRunId) return;

    const itemByIndex = new Map(items.map(it => [it.index, it]));
    const mapped: CopySuggestion[] = [];
    for (const raw of res?.suggestions || []) {
      const found = itemByIndex.get(raw.i);
      if (!found || !raw.s) continue;
      mapped.push({
        index: raw.i,
        category: raw.c,
        suggested: raw.s,
        reason: raw.r,
        item: found
      });
    }
    copySuggestions.value = mapped;
    copyCheckDone.value = true;
  } catch (err: any) {
    if (runId !== copyCheckRunId) return;
    copyCheckError.value = err?.message || pick('AI Copy Check is not available right now.', 'Cek Teks AI sedang tidak tersedia.');
  } finally {
    if (runId === copyCheckRunId) {
      copyCheckLoading.value = false;
    }
  }
}

const quickRevisionChips = computed(() => {
  void isId.value;
  return [
    pick('Update cover image', 'Ganti gambar sampul'),
    pick('Fix event date or text', 'Perbaiki tanggal atau teks'),
    pick('Check button link', 'Cek tujuan tombol'),
    pick('Verify required form fields', 'Cek kolom wajib di formulir')
  ];
});

function formatCopyCategory(category: string): string {
  switch (String(category || '').toLowerCase()) {
    case 'typo': return pick('Typo', 'Typo');
    case 'grammar': return pick('Grammar', 'Tata Bahasa');
    case 'english': return pick('English', 'Bahasa Inggris');
    case 'clarity': return pick('Clarity', 'Kejelasan');
    case 'tone': return pick('Tone', 'Gaya Bahasa');
    default: return category;
  }
}

function toggleRevisionComposer() {
  showRevisionComposer.value = !showRevisionComposer.value;
}

function appendRevisionChip(chip: string) {
  if (!revisionNote.value.trim()) {
    revisionNote.value = chip;
  } else if (!revisionNote.value.includes(chip)) {
    revisionNote.value = `${revisionNote.value.trim()}; ${chip}`;
  }
}

async function handleApprove(item: EnrichedReviewItem) {
  const p = item.project;
  const hasBlockers = item.audit.blockerCount > 0;
  const nextVer = formatNextPublishVersion(p);
  const confirmed = await glassConfirm({
    title: item.isLive
      ? pick('Publish live update ({v})?', 'Tayangkan update halaman ({v})?', { v: nextVer })
      : pick('Approve & publish ({v})?', 'Setujui & tayangkan ({v})?', { v: nextVer }),
    message: hasBlockers
      ? pick(
          'Pre-Launch Check found {n} issue(s) on “{title}”. Publish {v} anyway?',
          'Cek Sebelum Tayang menemukan {n} kendala di “{title}”. Tetap tayangkan {v}?',
          { n: item.audit.blockerCount, title: p.title, v: nextVer }
        )
      : item.isLive
        ? pick('Visitors on “{title}” will see {v} right away.', 'Pengunjung di “{title}” akan langsung melihat {v}.', { title: p.title, v: nextVer })
        : pick('“{title}” will go live immediately as {v} at /{brand}/{slug}.', '“{title}” akan langsung tayang sebagai {v} di /{brand}/{slug}.', { title: p.title, v: nextVer, brand: p.brand_slug || 'brand', slug: p.slug }),
    confirmLabel: pick('Publish {v}', 'Tayangkan {v}', { v: nextVer }),
    danger: hasBlockers
  });
  if (!confirmed) return;

  actionBusy.value = true;
  try {
    const res = await editorStore.transitionProject(p.id, 'publish');
    if (res.ok) {
      editorStore.showToast(pick('“{title}” is now live.', '“{title}” sudah tayang.', { title: p.title }));
      await loadHistory(p.id);
    } else {
      editorStore.showToast(res.error || pick('Couldn’t publish this campaign.', 'Gagal menayangkan kampanye ini.'));
    }
  } finally {
    actionBusy.value = false;
  }
}

async function handleUnpublish(item: EnrichedReviewItem) {
  const p = item.project;
  const confirmed = await glassConfirm({
    title: pick('Take “{title}” offline?', 'Nonaktifkan “{title}”?', { title: p.title }),
    message: pick(
      'Visitors will no longer be able to open /{brand}/{slug}. All guest data, check-ins, and version history remain safe.',
      'Pengunjung tidak bisa lagi membuka /{brand}/{slug}. Semua data tamu, check-in, dan riwayat versi tetap aman.',
      { brand: p.brand_slug || 'brand', slug: p.slug }
    ),
    confirmLabel: pick('Take Offline', 'Nonaktifkan'),
    danger: true
  });
  if (!confirmed) return;

  actionBusy.value = true;
  try {
    const res = await editorStore.transitionProject(p.id, 'unpublish');
    if (res.ok) {
      editorStore.showToast(pick('“{title}” is now offline.', '“{title}” sudah dinonaktifkan.', { title: p.title }));
      await loadHistory(p.id);
    } else {
      editorStore.showToast(res.error || pick('Couldn’t take campaign offline.', 'Gagal menonaktifkan kampanye.'));
    }
  } finally {
    actionBusy.value = false;
  }
}

async function submitRequestChanges(p: ProjectItem) {
  const note = revisionNote.value.trim();
  if (!note) return;
  actionBusy.value = true;
  try {
    const res = await editorStore.transitionProject(p.id, 'decline', note);
    if (res.ok) {
      showRevisionComposer.value = false;
      revisionNote.value = '';
      editorStore.showToast(pick('Sent “{title}” back to the brand team.', '“{title}” dikembalikan ke tim brand.', { title: p.title }));
      await loadHistory(p.id);
    } else {
      editorStore.showToast(res.error || pick('Couldn’t send back this campaign.', 'Gagal mengembalikan kampanye ini.'));
    }
  } finally {
    actionBusy.value = false;
  }
}

async function handleRestoreBuild(p: ProjectItem, entry: ProjectHistoryEntry) {
  const ver = formatHistoryBuildVersion(entry);
  const ok = await glassConfirm({
    title: pick('Restore {v}?', 'Pulihkan {v}?', { v: ver }),
    message: pick(
      'Loads {v} into the draft of “{title}”. Visitors keep seeing the live version until you publish.',
      'Memuat {v} ke draf “{title}”. Pengunjung tetap melihat versi tayang saat ini sampai kamu tayangkan.',
      { v: ver, title: p.title }
    ),
    confirmLabel: pick('Restore {v}', 'Pulihkan {v}', { v: ver })
  });
  if (!ok) return;

  actionBusy.value = true;
  try {
    const res = await editorStore.restoreProjectBuild(p.id, entry.id);
    if (res.ok) {
      editorStore.showToast(pick('Previous version restored to draft.', 'Versi sebelumnya berhasil dipulihkan ke draf.'));
      await loadHistory(p.id);
    } else {
      editorStore.showToast(res.error || pick('Couldn’t restore previous version.', 'Gagal memulihkan versi.'));
    }
  } finally {
    actionBusy.value = false;
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

async function copyPublicUrl(p: ProjectItem) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://events.707.co.id';
  const url = `${origin}/${p.brand_slug || 'brand'}/${p.slug}`;
  const ok = await copyTextToClipboard(url);
  if (ok) {
    copiedLink.value = true;
    if (copiedLinkTimer) clearTimeout(copiedLinkTimer);
    copiedLinkTimer = setTimeout(() => {
      copiedLink.value = false;
    }, 2000);
    editorStore.showToast(pick('Public link copied.', 'Link publik disalin.'));
  } else {
    editorStore.showToast(pick('Couldn’t copy link automatically.', 'Tidak bisa menyalin link secara otomatis.'));
  }
}

function formatPreviewTabLabel(pg: ActivationPage, idx: number): string {
  if (pg.kind === 'email') return pick('Email', 'Email');
  if (pg.kind === 'ticket') return pick('Ticket', 'Tiket');
  return pick('Page {n}', 'Hal {n}', { n: idx + 1 });
}

function formatHistoryKind(entry: ProjectHistoryEntry): string {
  switch (entry.kind) {
    case 'submitted':
      return pick('Submitted for review', 'Diajukan untuk review');
    case 'published':
      return pick('Published live', 'Ditayangkan');
    case 'declined':
      return pick('Changes requested', 'Revisi diminta');
    case 'discarded':
      return pick('Unpublished edits discarded', 'Perubahan belum tayang dibatalkan');
    case 'unpublished':
      return pick('Taken offline', 'Dinonaktifkan');
    case 'restored':
      return pick('Version restored', 'Versi dipulihkan');
    default:
      return entry.kind;
  }
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return pick('Recently', 'Baru saja');
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return pick('Recently', 'Baru saja');
  return d.toLocaleDateString(isId.value ? 'id-ID' : 'en-US', { month: 'short', day: 'numeric' });
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  scrollbar-width: none;
}

.hub-pop-enter-active,
.hub-pop-leave-active {
  transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.hub-pop-enter-from,
.hub-pop-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.98);
}

/* Page-level animated 707 Blue outline bar spotlight (exact MobileArtboard parity) */
.review-screen-spotlight {
  border: 2.5px solid #0D72CB;
  box-shadow:
    0 0 0 2px rgba(96, 165, 250, 0.35),
    0 0 36px rgba(13, 114, 203, 0.45),
    inset 0 0 28px rgba(13, 114, 203, 0.16);
}

.review-ambience-glow {
  background: radial-gradient(
    ellipse at 50% 50%,
    rgba(59, 155, 240, 0.14) 0%,
    rgba(13, 114, 203, 0.04) 58%,
    transparent 100%
  );
  animation: reviewAmbiencePulse 1.8s ease-in-out infinite;
}

.review-ambience-bar {
  position: absolute;
  left: -40%;
  width: 68%;
  height: 4px;
  border-radius: 9999px;
  background: linear-gradient(
    90deg,
    rgba(13, 114, 203, 0) 0%,
    rgba(13, 114, 203, 0.95) 30%,
    rgba(219, 234, 254, 1) 50%,
    rgba(13, 114, 203, 0.95) 70%,
    rgba(13, 114, 203, 0) 100%
  );
  filter: drop-shadow(0 0 10px rgba(96, 165, 250, 1));
  animation: reviewAmbienceSweep 1.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.review-ambience-bar-top {
  top: 0;
}

.review-ambience-bar-bottom {
  bottom: 0;
  animation-delay: 0.85s;
}

@keyframes reviewAmbienceSweep {
  0% {
    transform: translateX(0%);
    opacity: 0.25;
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: translateX(220%);
    opacity: 0.25;
  }
}

@keyframes reviewAmbiencePulse {
  0%, 100% {
    opacity: 0.72;
  }
  50% {
    opacity: 1;
  }
}
</style>
