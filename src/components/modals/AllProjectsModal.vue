<template>
  <Transition name="apple-modal-fade" :duration="{ enter: 350, leave: 200 }">
    <div
      v-if="isOpen"
      class="hub-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 select-none"
      :class="isDark ? 'is-dark' : 'is-light'"
      @click.self="emit('close')"
    >
      <!-- Monochromatic Ambient Shadow Depth Behind Modal (707 AI APP Spec) -->
      <div class="hub-modal-glow" aria-hidden="true" />

      <!-- Centered 3D Apple Liquid Glass Modal (880px, 28px radius, 0.5px hairline) -->
      <section
        class="hub-modal relative z-10 flex flex-col w-full max-w-[880px] h-[min(620px,calc(100vh-88px))] rounded-[28px] overflow-hidden font-sans"
        :class="isDark ? 'hub-modal-dark text-[#f3f4f6]' : 'hub-modal-light text-[#111111]'"
        role="dialog"
        aria-modal="true"
        :aria-label="pick('All Campaigns', 'Semua Campaign')"
        data-name="All Projects Hub Modal"
      >
        <!-- 1. Clean Dividerless Apple Header -->
        <div class="flex items-start justify-between gap-4 px-[26px] pt-[24px] pb-[12px] shrink-0">
          <div class="flex flex-col gap-[2px] min-w-0">
            <div class="flex items-center gap-[8px] flex-wrap">
              <h2
                class="text-[19px] font-medium leading-[24px] tracking-[-0.015em]"
                :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
              >
                {{ activeBrandScope
                  ? pick('{brand} Campaigns', 'Campaign {brand}', { brand: activeBrandScope.name })
                  : pick('All Campaigns', 'Semua Campaign') }}
              </h2>
              <span
                class="inline-flex items-center px-[8px] py-[2px] rounded-full text-[11px] font-normal tabular-nums"
                :class="isDark ? 'bg-white/[0.08] text-[#a3a3a3]' : 'bg-[#111111]/[0.055] text-[#525252]'"
              >
                {{ filteredProjects.length }}
              </span>
              <button
                v-if="activeBrandScope && authStore.isSuperAdmin"
                type="button"
                @click="activeBrandScope = null"
                class="inline-flex items-center gap-1 px-[9px] py-[2px] rounded-full text-[11px] font-medium border-[0.5px] cursor-pointer transition-colors apple-press"
                :class="isDark
                  ? 'bg-white/[0.06] border-white/[0.12] text-white/70 hover:text-white hover:bg-white/[0.12]'
                  : 'bg-black/[0.04] border-black/[0.08] text-[#525252] hover:text-[#111111] hover:bg-black/[0.08]'"
              >
                <span>{{ pick('Show All Brands', 'Semua Brand') }}</span>
                <X class="w-3 h-3 opacity-65" />
              </button>
            </div>
            <p
              class="text-[12.5px] font-normal leading-[17px]"
              :class="isDark ? 'text-[#9ca3af]' : 'text-[#6e6e73]'"
            >
              {{ activeBrandScope
                ? pick('All campaigns for {brand}', 'Semua kampanye untuk {brand}', { brand: activeBrandScope.name })
                : authStore.isSuperAdmin
                  ? pick('All brand campaigns across 707 Studio', 'Semua kampanye brand di 707 Studio')
                  : pick('Campaigns for {brand}', 'Kampanye untuk {brand}', { brand: activeBrandName }) }}
            </p>
          </div>

          <!-- Circular Liquid Glass Close Button -->
          <button
            type="button"
            @click="emit('close')"
            class="hub-close-btn apple-press"
            :class="isDark ? 'is-dark' : 'is-light'"
            :title="pick('Close (Esc)', 'Tutup (Esc)')"
            :aria-label="pick('Close', 'Tutup')"
          >
            <X class="w-[14px] h-[14px] stroke-[2]" />
          </button>
        </div>

        <!-- 2. Two-Tier Liquid Glass Toolbar (Exact 707 AI APP Rhythm) -->
        <div
          class="hub-toolbar px-[26px] pt-[8px] pb-[14px] flex flex-col gap-[10px] shrink-0 border-b-[0.5px]"
          :class="isDark ? 'border-white/[0.08] bg-white/[0.02]' : 'border-[#1b1b1b]/[0.07] bg-white/[0.18]'"
        >
          <!-- Row 1: Search Input + Apple Liquid Glass Pill "+ New Project" CTA -->
          <div class="flex items-center gap-[10px] w-full">
            <div class="relative flex-1 min-w-0">
              <Search
                class="absolute left-[12px] top-1/2 -translate-y-1/2 w-[14px] h-[14px] pointer-events-none"
                :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
              />
              <input
                ref="searchInputRef"
                v-model="searchQuery"
                type="text"
                :placeholder="pick('Search campaigns by name or link…', 'Cari campaign dari nama atau link…')"
                class="hub-search-input w-full h-[36px] pl-[34px] pr-[30px] rounded-full text-[12.5px] font-normal outline-none transition-all"
                :class="isDark ? 'is-dark' : 'is-light'"
              />
              <button
                v-if="searchQuery"
                type="button"
                @click="searchQuery = ''"
                class="absolute right-[8px] top-1/2 -translate-y-1/2 size-[20px] rounded-full border-0 bg-transparent inline-flex items-center justify-center cursor-pointer transition-colors"
                :class="isDark ? 'text-[#71717a] hover:text-white' : 'text-[#8c8c8c] hover:text-black'"
                :aria-label="pick('Clear search', 'Hapus pencarian')"
              >
                <X class="w-3 h-3" />
              </button>
            </div>

            <!-- Apple Liquid Glass Pill Primary Button -->
            <button
              type="button"
              @click="handleCreateNew"
              class="hub-primary-pill apple-press shrink-0"
              :class="isDark ? 'is-dark' : 'is-light'"
            >
              <Plus class="w-[13px] h-[13px] stroke-[2.2]" />
              <span>{{ pick('New Campaign', 'Buat Campaign') }}</span>
            </button>
          </div>

          <!-- Row 2: Status Pills (Left) + Sort Dropdown & Cards/List Toggle (Right) -->
          <div class="flex items-center justify-between gap-[10px] flex-wrap">
            <!-- Status Filter Pills -->
            <div class="flex items-center gap-[6px] flex-wrap" role="tablist" :aria-label="pick('Filter campaigns by status', 'Filter status campaign')">
              <button
                v-for="tab in statusTabs"
                :key="tab.value"
                type="button"
                role="tab"
                :aria-selected="statusFilter === tab.value"
                @click="statusFilter = tab.value"
                class="hub-pill apple-press"
                :class="[
                  isDark ? 'is-dark' : 'is-light',
                  statusFilter === tab.value ? 'is-active' : ''
                ]"
              >
                <span
                  v-if="tab.dotClass"
                  class="size-[5.5px] rounded-full shrink-0"
                  :class="tab.dotClass"
                />
                <span>{{ tab.label }}</span>
                <span class="opacity-65 tabular-nums">{{ tab.count }}</span>
              </button>
            </div>

            <!-- Secondary Controls: Sort Dropdown + Segmented Cards/List Switch -->
            <div class="flex items-center gap-[8px] shrink-0">
              <!-- Sort Dropdown -->
              <div class="relative" ref="sortWrapRef">
                <button
                  type="button"
                  @click="showSortMenu = !showSortMenu"
                  class="hub-sort-btn apple-press"
                  :class="isDark ? 'is-dark' : 'is-light'"
                  :aria-expanded="showSortMenu"
                  aria-haspopup="menu"
                  :title="pick('Sort campaigns', 'Urutkan campaign')"
                >
                  <ArrowUpDown class="w-[12.5px] h-[12.5px] shrink-0" />
                  <span>{{ currentSortLabel }}</span>
                  <ChevronDown
                    class="w-[12px] h-[12px] shrink-0 transition-transform duration-150"
                    :class="showSortMenu ? 'rotate-180' : ''"
                  />
                </button>

                <Transition name="sort-pop">
                  <div
                    v-if="showSortMenu"
                    class="hub-sort-menu"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    role="menu"
                  >
                    <button
                      v-for="opt in sortOptions"
                      :key="opt.value"
                      type="button"
                      role="menuitem"
                      @click="selectSort(opt.value)"
                      class="hub-sort-item"
                      :class="[
                        isDark ? 'is-dark' : 'is-light',
                        sortBy === opt.value ? 'is-selected' : ''
                      ]"
                    >
                      <span>{{ opt.label }}</span>
                      <Check v-if="sortBy === opt.value" class="w-[13px] h-[13px] shrink-0 text-moss-500" />
                    </button>
                  </div>
                </Transition>
              </div>

              <!-- Segmented View Mode Toggle (Cards default | List) -->
              <div
                class="hub-mode-segmented"
                :class="isDark ? 'is-dark' : 'is-light'"
                role="group"
                :aria-label="pick('View layout', 'Tampilan daftar')"
              >
                <button
                  type="button"
                  @click="viewMode = 'grid'"
                  class="mode-seg-btn"
                  :class="[isDark ? 'is-dark' : 'is-light', viewMode === 'grid' ? 'is-active' : '']"
                  :title="pick('Card view', 'Tampilan kartu')"
                  :aria-pressed="viewMode === 'grid'"
                >
                  <LayoutGrid class="w-[13.5px] h-[13.5px]" />
                </button>
                <button
                  type="button"
                  @click="viewMode = 'list'"
                  class="mode-seg-btn"
                  :class="[isDark ? 'is-dark' : 'is-light', viewMode === 'list' ? 'is-active' : '']"
                  :title="pick('List view with hover preview', 'Tampilan daftar dengan pratinjau')"
                  :aria-pressed="viewMode === 'list'"
                >
                  <List class="w-[13.5px] h-[13.5px]" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Scrollable Projects Body -->
        <div
          class="flex-1 w-full overflow-y-auto px-[26px] py-[18px] luxury-scroll-mask"
          @scroll="hideHoverPreview"
        >
          <!-- MODE 1: 3-COLUMN CARD GRID VIEW (Default) -->
          <div
            v-if="viewMode === 'grid' && filteredProjects.length > 0"
            class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[14px]"
          >
            <div
              v-for="project in filteredProjects"
              :key="project.id"
              class="hub-project-card group relative flex flex-col justify-between p-[12px] rounded-[16px] cursor-pointer transition-all duration-200 apple-press"
              :class="isDark ? 'is-dark' : 'is-light'"
              @click="handleOpenProject(project.id)"
            >
              <!-- Poster Cover Preview -->
              <div
                class="w-full h-[126px] rounded-[11px] overflow-hidden mb-[10px] relative flex items-center justify-center border-[0.5px]"
                :class="isDark ? 'bg-[#101012] border-white/[0.08]' : 'bg-[#f4f4f5] border-black/[0.06]'"
              >
                <video
                  v-if="getProjectCover(project) && isVideoUrl(getProjectCover(project))"
                  :src="videoPosterSrc(getProjectCover(project))"
                  muted
                  loop
                  playsinline
                  preload="metadata"
                  class="size-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <img
                  v-else-if="getProjectCover(project)"
                  :src="sizedUrl(getProjectCover(project), 640)"
                  loading="lazy"
                  decoding="async"
                  :alt="pick('Campaign cover', 'Sampul campaign')"
                  class="size-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div
                  v-else
                  class="flex flex-col items-center justify-center gap-1.5"
                  :class="isDark ? 'text-[#52525b]' : 'text-[#a1a1aa]'"
                >
                  <Layers class="w-6 h-6 stroke-[1.4]" />
                  <span class="text-[10.5px] font-mono">{{ formatPageCount(project.pages?.length || 1) }}</span>
                </div>

                <!-- Top-Left Brand Pill -->
                <span
                  class="absolute top-[8px] left-[8px] px-[7px] py-[2px] rounded-full text-[9.5px] font-medium uppercase tracking-[0.04em] backdrop-blur-md"
                  :class="isDark ? 'bg-black/70 text-[#e4e4e7] border-[0.5px] border-white/15' : 'bg-black/65 text-white'"
                >
                  {{ project.brand_slug || 'studio' }}
                </span>

                <!-- Top-Right Status Pill -->
                <span
                  class="absolute top-[8px] right-[8px] inline-flex items-center gap-[5px] px-[8px] py-[2px] rounded-full text-[10px] font-medium backdrop-blur-md border-[0.5px]"
                  :class="getStatusPillClass(project.status)"
                >
                  <span class="size-[5.5px] rounded-full" :class="getStatusDotClass(project.status)" />
                  <span>{{ formatStatusLabel(project.status) }}</span>
                </span>
              </div>

              <!-- Title & Slug -->
              <div class="flex flex-col gap-[2px] mb-[10px] px-[2px] min-w-0">
                <h3
                  class="text-[13.5px] font-medium leading-[18px] tracking-[-0.01em] truncate"
                  :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                  :title="project.title"
                >
                  {{ project.title }}
                </h3>
                <p
                  class="text-[11px] font-mono truncate"
                  :class="isDark ? 'text-[#71717a]' : 'text-[#737373]'"
                >
                  /{{ project.brand_slug || 'studio' }}/{{ project.slug }}
                </p>
              </div>

              <!-- Card Footer: Timestamp + Single-Item Actions -->
              <div
                class="flex items-center justify-between gap-2 pt-[8px] px-[2px] border-t-[0.5px]"
                :class="isDark ? 'border-white/[0.08]' : 'border-[#1b1b1b]/[0.07]'"
              >
                <span
                  class="text-[11px] tabular-nums truncate"
                  :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
                >
                  {{ editorStore.formatRelativeTime(project.updated_at) }}
                </span>

                <div class="flex items-center gap-[3px] shrink-0" @click.stop>
                  <button
                    v-if="isProjectLive(project)"
                    type="button"
                    @click="copy(project.id, liveLinkFor(project))"
                    class="hub-icon-btn"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :title="copiedKey === project.id ? pick('Copied', 'Tersalin') : pick('Copy live link: {url}', 'Salin link aktif: {url}', { url: liveLinkFor(project) })"
                  >
                    <Check v-if="copiedKey === project.id" class="w-[13px] h-[13px] text-moss-500" />
                    <LinkIcon v-else class="w-[13px] h-[13px]" />
                  </button>
                  <button
                    v-if="isProjectLive(project)"
                    type="button"
                    @click="handleUnpublish(project)"
                    class="hub-icon-btn"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :title="pick('Take offline', 'Nonaktifkan campaign')"
                  >
                    <EyeOff class="w-[13px] h-[13px]" />
                  </button>
                  <button
                    type="button"
                    @click="handleDuplicate(project)"
                    class="hub-icon-btn"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :title="pick('Duplicate campaign', 'Duplikat campaign')"
                  >
                    <Copy class="w-[13px] h-[13px]" />
                  </button>
                  <button
                    type="button"
                    @click="handleDelete(project)"
                    class="hub-icon-btn is-danger"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :title="pick('Delete campaign', 'Hapus campaign')"
                  >
                    <Trash2 class="w-[13px] h-[13px]" />
                  </button>
                  <button
                    type="button"
                    @click="handleOpenProject(project.id)"
                    class="hub-open-pill ml-[3px]"
                    :class="isDark ? 'is-dark' : 'is-light'"
                  >
                    {{ pick('Open', 'Buka') }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- MODE 2: COMPACT LIST VIEW (With Hover Action Swap + Floating Thumbnail Preview) -->
          <div
            v-else-if="viewMode === 'list' && filteredProjects.length > 0"
            class="flex flex-col gap-[2px]"
          >
            <div
              v-for="project in filteredProjects"
              :key="project.id"
              class="hub-list-row group relative flex items-center justify-between gap-3 px-[12px] py-[9px] rounded-[12px] cursor-pointer transition-colors"
              :class="isDark ? 'is-dark' : 'is-light'"
              @click="handleOpenProject(project.id)"
              @mouseleave="hideHoverPreview"
            >
              <!-- Left: Compact Thumbnail + Title + Brand/Slug (Hover Preview Trigger Strictly Scoped to Title Area) -->
              <div class="flex items-center min-w-0 flex-1">
                <div
                  class="inline-flex items-center gap-[11px] max-w-full min-w-0 pr-2"
                  @mouseenter="showHoverPreview(project, $event)"
                  @mousemove="moveHoverPreview($event)"
                  @mouseleave="hideHoverPreview"
                >
                  <div
                    class="size-[34px] rounded-[8px] border-[0.5px] shrink-0 overflow-hidden flex items-center justify-center"
                    :class="isDark ? 'bg-[#101012] border-white/[0.10]' : 'bg-[#f4f4f5] border-black/[0.08]'"
                  >
                    <video
                      v-if="getProjectCover(project) && isVideoUrl(getProjectCover(project))"
                      :src="videoPosterSrc(getProjectCover(project))"
                      muted
                      playsinline
                      preload="metadata"
                      class="size-full object-cover"
                    />
                    <img
                      v-else-if="getProjectCover(project)"
                      :src="sizedUrl(getProjectCover(project), 320)"
                      loading="lazy"
                      decoding="async"
                      :alt="pick('Preview', 'Pratinjau')"
                      class="size-full object-cover"
                    />
                    <Layers v-else class="w-[15px] h-[15px] stroke-[1.5]" :class="isDark ? 'text-[#52525b]' : 'text-[#a1a1aa]'" />
                  </div>

                  <div class="flex flex-col min-w-0 gap-[1px]">
                    <div class="flex items-center gap-[7px] min-w-0">
                      <span
                        class="text-[13px] font-medium leading-[17px] truncate"
                        :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
                      >
                        {{ project.title }}
                      </span>
                      <span
                        class="px-[6px] py-[1px] rounded-full text-[9.5px] font-medium uppercase shrink-0"
                        :class="isDark ? 'bg-white/[0.08] text-[#a3a3a3]' : 'bg-[#111111]/[0.055] text-[#525252]'"
                      >
                        {{ project.brand_slug || 'studio' }}
                      </span>
                    </div>
                    <span
                      class="text-[11px] font-mono truncate"
                      :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
                    >
                      /{{ project.brand_slug || 'studio' }}/{{ project.slug }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Middle: Clean Status Indicator -->
              <div class="hidden sm:flex items-center gap-[6px] shrink-0 w-[92px] justify-start">
                <span class="size-[6px] rounded-full shrink-0" :class="getStatusDotClass(project.status)" />
                <span
                  class="text-[11.5px] font-normal"
                  :class="isDark ? 'text-[#a3a3a3]' : 'text-[#525252]'"
                >
                  {{ formatStatusLabel(project.status) }}
                </span>
              </div>

              <!-- Right: Timestamp crossfades smoothly into Inline Actions on hover (Zero layout shift) -->
              <div class="relative flex items-center justify-end shrink-0 min-w-[144px] h-[28px]">
                <span
                  class="text-[11.5px] tabular-nums transition-opacity duration-150 group-hover:opacity-0 pointer-events-none"
                  :class="isDark ? 'text-[#71717a]' : 'text-[#8c8c8c]'"
                >
                  {{ editorStore.formatRelativeTime(project.updated_at) }}
                </span>

                <div
                  class="absolute inset-y-0 right-0 flex items-center gap-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                  @click.stop
                  @mouseenter="hideHoverPreview"
                >
                  <button
                    v-if="isProjectLive(project)"
                    type="button"
                    @click="copy(project.id, liveLinkFor(project))"
                    class="hub-icon-btn"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :title="copiedKey === project.id ? pick('Copied', 'Tersalin') : pick('Copy live link: {url}', 'Salin link aktif: {url}', { url: liveLinkFor(project) })"
                  >
                    <Check v-if="copiedKey === project.id" class="w-[13px] h-[13px] text-moss-500" />
                    <LinkIcon v-else class="w-[13px] h-[13px]" />
                  </button>
                  <button
                    v-if="isProjectLive(project)"
                    type="button"
                    @click="handleUnpublish(project)"
                    class="hub-icon-btn"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :title="pick('Take offline', 'Nonaktifkan campaign')"
                  >
                    <EyeOff class="w-[13px] h-[13px]" />
                  </button>
                  <button
                    type="button"
                    @click="handleDuplicate(project)"
                    class="hub-icon-btn"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :title="pick('Duplicate campaign', 'Duplikat campaign')"
                  >
                    <Copy class="w-[13px] h-[13px]" />
                  </button>
                  <button
                    type="button"
                    @click="handleDelete(project)"
                    class="hub-icon-btn is-danger"
                    :class="isDark ? 'is-dark' : 'is-light'"
                    :title="pick('Delete campaign', 'Hapus campaign')"
                  >
                    <Trash2 class="w-[13px] h-[13px]" />
                  </button>
                  <button
                    type="button"
                    @click="handleOpenProject(project.id)"
                    class="hub-open-pill ml-[3px]"
                    :class="isDark ? 'is-dark' : 'is-light'"
                  >
                    {{ pick('Open', 'Buka') }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div
            v-if="filteredProjects.length === 0"
            class="h-full min-h-[260px] flex flex-col items-center justify-center text-center py-10"
          >
            <div
              class="size-[44px] rounded-full flex items-center justify-center mb-3 border-[0.5px]"
              :class="isDark ? 'bg-white/[0.06] border-white/[0.12] text-[#a3a3a3]' : 'bg-[#111111]/[0.04] border-black/[0.08] text-[#737373]'"
            >
              <FolderKanban class="w-5 h-5 stroke-[1.5]" />
            </div>
            <h3
              class="text-[14.5px] font-medium mb-1"
              :class="isDark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
            >
              {{ pick('No campaigns found', 'Belum ada campaign') }}
            </h3>
            <p
              class="text-[12px] max-w-[300px] mb-5 leading-[18px]"
              :class="isDark ? 'text-[#9ca3af]' : 'text-[#6e6e73]'"
            >
              {{ searchQuery
                ? pick('No results for "{q}". Try another keyword or filter.', 'Nggak ketemu hasil untuk "{q}". Coba kata kunci atau filter lain.', { q: searchQuery })
                : pick('No campaigns here yet. Ready to build your first one?', 'Belum ada campaign di workspace ini. Yuk bikin yang pertama!') }}
            </p>
            <button
              type="button"
              @click="handleCreateNew"
              class="hub-glass-cta apple-press"
              :class="isDark ? 'is-dark' : 'is-light'"
            >
              <Plus class="w-[13.5px] h-[13.5px] stroke-[2]" />
              <span>{{ pick('Create New Campaign', 'Buat Campaign Baru') }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Floating Apple Liquid Glass Thumbnail Hover Preview for List Mode (Exact 707 AI APP .art-hover-preview) -->
      <Teleport to="body">
        <div
          v-if="isOpen && viewMode === 'list'"
          class="proj-hover-preview font-sans"
          :class="[
            isDark ? 'is-dark' : 'is-light',
            hoveredProject ? 'is-visible' : ''
          ]"
          :style="hoverPreviewStyle"
          aria-hidden="true"
        >
          <template v-if="hoveredProject">
            <div
              class="proj-hover-preview-stage"
              :class="isDark ? 'bg-[#101012] border-white/[0.10]' : 'bg-[#f4f4f5] border-black/[0.08]'"
            >
              <video
                v-if="getProjectCover(hoveredProject) && isVideoUrl(getProjectCover(hoveredProject))"
                :src="getProjectCover(hoveredProject)"
                autoplay
                muted
                loop
                playsinline
                class="size-full object-cover"
              />
              <img
                v-else-if="getProjectCover(hoveredProject)"
                :src="sizedUrl(getProjectCover(hoveredProject), 640)"
                alt=""
                class="size-full object-cover"
              />
              <div
                v-else
                class="size-full flex flex-col items-center justify-center gap-1"
                :class="isDark ? 'text-[#52525b]' : 'text-[#a1a1aa]'"
              >
                <Layers class="w-6 h-6 stroke-[1.4]" />
                <span class="text-[10px] font-mono">{{ formatPageCount(hoveredProject.pages?.length || 1) }}</span>
              </div>

              <span
                class="absolute top-[6px] right-[6px] inline-flex items-center gap-[4px] px-[7px] py-[1.5px] rounded-full text-[9.5px] font-medium backdrop-blur-md border-[0.5px]"
                :class="getStatusPillClass(hoveredProject.status)"
              >
                <span class="size-[5px] rounded-full" :class="getStatusDotClass(hoveredProject.status)" />
                <span>{{ formatStatusLabel(hoveredProject.status) }}</span>
              </span>
            </div>

            <div class="proj-hover-preview-meta">
              <span
                class="text-[11.5px] font-medium truncate"
                :class="isDark ? 'text-[#f5f5f5]' : 'text-[#171717]'"
              >
                {{ hoveredProject.title }}
              </span>
              <span
                class="text-[10px] font-mono uppercase shrink-0"
                :class="isDark ? 'text-[#a3a3a3]' : 'text-[#737373]'"
              >
                {{ pick('{n} pg', '{n} hal', { n: hoveredProject.pages?.length || 1 }) }}
              </span>
            </div>
          </template>
        </div>
      </Teleport>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  X,
  Plus,
  Search,
  FolderKanban,
  LayoutGrid,
  List,
  Layers,
  Copy,
  Trash2,
  Check,
  EyeOff,
  Link as LinkIcon,
  ArrowUpDown,
  ChevronDown
} from 'lucide-vue-next';
import { isProjectLive, liveLinkFor, useCopiedFlag } from '../../services/campaignLink.ts';
import { sizedUrl, isVideoUrl, videoPosterSrc } from '../../services/responsiveImage.ts';
import { glassConfirm } from '../../services/glassDialog.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import type { ProjectItem } from '../../types/editor.ts';

type StatusFilter = 'all' | 'approved' | 'pending_review' | 'draft';
type SortKey = 'recent' | 'name' | 'live' | 'oldest';

interface BrandFilterScope {
  id?: string;
  slug: string;
  name: string;
}

const props = withDefaults(defineProps<{
  isOpen: boolean;
  dark?: boolean;
  brandFilter?: BrandFilterScope | null;
}>(), {
  dark: undefined,
  brandFilter: null,
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'open-setup-modal'): void;
}>();

const router = useRouter();
const route = useRoute();
const editorStore = useEditorStore();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const themeStore = useThemeStore();
const { copiedKey, copy } = useCopiedFlag();
const { pick } = useI18n();

const sortOptions = computed<Array<{ value: SortKey; label: string; short: string }>>(() => [
  { value: 'recent', label: pick('Recently updated', 'Terakhir diubah'), short: pick('Recent', 'Terbaru') },
  { value: 'name', label: pick('Name (A–Z)', 'Nama (A–Z)'), short: 'A–Z' },
  { value: 'live', label: pick('Live first', 'Yang aktif dulu'), short: pick('Live', 'Aktif') },
  { value: 'oldest', label: pick('Oldest first', 'Paling lama dulu'), short: pick('Oldest', 'Terlama') }
]);

function formatPageCount(count: number): string {
  return count === 1
    ? pick('1 Page', '1 Halaman')
    : pick('{n} Pages', '{n} Halaman', { n: count });
}

const isDark = computed(() => {
  if (typeof props.dark === 'boolean') return props.dark;
  return themeStore.isDark;
});

const PROJECTS_VIEW_KEY = 'the707_projects_view_v1';

function readStoredProjectsView(): 'grid' | 'list' {
  if (typeof window === 'undefined') return 'grid';
  try {
    const saved = localStorage.getItem(PROJECTS_VIEW_KEY);
    if (saved === 'list' || saved === 'grid') return saved;
  } catch {
    // ignore storage errors
  }
  return 'grid';
}

const searchQuery = ref('');
const statusFilter = ref<StatusFilter>('all');
const activeBrandScope = ref<BrandFilterScope | null>(null);
const viewMode = ref<'grid' | 'list'>(readStoredProjectsView());
const sortBy = ref<SortKey>('recent');
const showSortMenu = ref(false);
const sortWrapRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);

// List-mode floating hover preview thumbnail state
const hoveredProject = ref<ProjectItem | null>(null);
const hoverPos = ref({ x: 0, y: 0 });
const PREVIEW_W = 228;
const PREVIEW_H = 176;

const hoverPreviewStyle = computed(() => ({
  transform: `translate3d(${hoverPos.value.x}px, ${hoverPos.value.y}px, 0)`
}));

function positionPreview(e: MouseEvent) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 16;
  // Prefer placing smoothly to the right of cursor, flipping left if near viewport edge
  let x = e.clientX + 20;
  if (x + PREVIEW_W + pad > vw) {
    x = Math.max(pad, e.clientX - PREVIEW_W - 20);
  }
  let y = e.clientY - 24;
  if (y + PREVIEW_H + pad > vh) {
    y = Math.max(pad, vh - PREVIEW_H - pad);
  }
  if (y < pad) y = pad;
  hoverPos.value = { x, y };
}

function showHoverPreview(project: ProjectItem, e: MouseEvent) {
  hoveredProject.value = project;
  positionPreview(e);
}

function moveHoverPreview(e: MouseEvent) {
  if (!hoveredProject.value) return;
  positionPreview(e);
}

function hideHoverPreview() {
  hoveredProject.value = null;
}

watch(() => props.isOpen, (open) => {
  if (open) {
    activeBrandScope.value = props.brandFilter ? { ...props.brandFilter } : null;
    statusFilter.value = 'all';
    searchQuery.value = '';
    viewMode.value = readStoredProjectsView();
    editorStore.loadProjects();
    showSortMenu.value = false;
    hideHoverPreview();
  } else {
    showSortMenu.value = false;
    hideHoverPreview();
  }
});

watch(() => props.brandFilter, (next) => {
  if (props.isOpen) {
    activeBrandScope.value = next ? { ...next } : null;
  }
});

watch(viewMode, (next) => {
  hideHoverPreview();
  try {
    localStorage.setItem(PROJECTS_VIEW_KEY, next);
  } catch {
    // ignore
  }
});

const activeBrandName = computed(() => {
  return brandStore.activeBrand?.name || authStore.currentUser?.assignedBrands?.[0] || 'Brand';
});

const baseProjects = computed<ProjectItem[]>(() => {
  const scope = activeBrandScope.value;
  if (!scope) return editorStore.userProjects;
  return editorStore.userProjects.filter(
    p => (scope.id && p.brand_id === scope.id) || p.brand_slug === scope.slug
  );
});

const allCount = computed(() => baseProjects.value.length);
const liveCount = computed(() => baseProjects.value.filter(p => p.status === 'approved' || p.status === 'published').length);
const reviewCount = computed(() => baseProjects.value.filter(p => p.status === 'pending_review').length);
const draftCount = computed(() => baseProjects.value.filter(p => p.status === 'draft' || !p.status).length);

const statusTabs = computed<Array<{ value: StatusFilter; label: string; count: number; dotClass?: string }>>(() => [
  { value: 'all', label: pick('All', 'Semua'), count: allCount.value },
  { value: 'approved', label: pick('Live', 'Aktif'), count: liveCount.value, dotClass: 'bg-moss-500' },
  { value: 'pending_review', label: pick('In Review', 'Ditinjau'), count: reviewCount.value, dotClass: 'bg-bronze-500' },
  { value: 'draft', label: pick('Drafts', 'Draft'), count: draftCount.value }
]);

const currentSortLabel = computed(() => {
  return sortOptions.value.find(o => o.value === sortBy.value)?.short || pick('Recent', 'Terbaru');
});

function selectSort(val: SortKey) {
  sortBy.value = val;
  showSortMenu.value = false;
}

function updatedTimeMs(p: ProjectItem): number {
  const t = new Date(p.updated_at || 0).getTime();
  return Number.isNaN(t) ? 0 : t;
}

const filteredProjects = computed(() => {
  let list = [...baseProjects.value];

  if (statusFilter.value === 'approved') {
    list = list.filter(p => p.status === 'approved' || p.status === 'published');
  } else if (statusFilter.value === 'pending_review') {
    list = list.filter(p => p.status === 'pending_review');
  } else if (statusFilter.value === 'draft') {
    list = list.filter(p => p.status === 'draft' || !p.status);
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase();
    list = list.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.slug && p.slug.toLowerCase().includes(q)) ||
      (p.brand_slug && p.brand_slug.toLowerCase().includes(q))
    );
  }

  if (sortBy.value === 'name') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy.value === 'oldest') {
    list.sort((a, b) => updatedTimeMs(a) - updatedTimeMs(b));
  } else if (sortBy.value === 'live') {
    list.sort((a, b) => {
      const aLive = isProjectLive(a) ? 1 : 0;
      const bLive = isProjectLive(b) ? 1 : 0;
      if (bLive !== aLive) return bLive - aLive;
      return updatedTimeMs(b) - updatedTimeMs(a);
    });
  } else {
    list.sort((a, b) => updatedTimeMs(b) - updatedTimeMs(a));
  }

  return list;
});

function getProjectCover(project: ProjectItem): string | undefined {
  if (project.widget_tree && project.widget_tree.length > 0) {
    const hero = project.widget_tree.find(w => w.type === 'HeroDrop' && w.props?.imageUrl);
    if (hero && hero.props.imageUrl) {
      return hero.props.imageUrl;
    }
  }
  if (project.pages && project.pages.length > 0) {
    const firstPage = project.pages[0];
    const hero = firstPage.widget_tree?.find(w => w.type === 'HeroDrop' && w.props?.imageUrl);
    if (hero && hero.props.imageUrl) {
      return hero.props.imageUrl;
    }
  }
  return undefined;
}

function getStatusPillClass(status?: string): string {
  switch (status) {
    case 'approved':
    case 'published':
      return isDark.value
        ? 'bg-[#0b253d]/85 text-[#93c5fd] border-[#0d72cb]/40'
        : 'bg-white/88 text-[#0a5ca5] border-[#0d72cb]/25';
    case 'pending_review':
      return isDark.value
        ? 'bg-[#4a3e29]/85 text-[#e6d7b0] border-[#8f7c50]/45'
        : 'bg-white/88 text-[#766443] border-[#8f7c50]/30';
    default:
      return isDark.value
        ? 'bg-black/70 text-[#d4d4d8] border-white/15'
        : 'bg-white/88 text-[#525252] border-black/10';
  }
}

function getStatusDotClass(status?: string): string {
  switch (status) {
    case 'approved':
    case 'published':
      return 'bg-moss-500';
    case 'pending_review':
      return 'bg-bronze-500';
    default:
      return isDark.value ? 'bg-[#71717a]' : 'bg-[#a1a1aa]';
  }
}

function formatStatusLabel(status?: string): string {
  switch (status) {
    case 'approved':
    case 'published':
      return pick('Live', 'Aktif');
    case 'pending_review':
      return pick('In Review', 'Ditinjau');
    default:
      return pick('Draft', 'Draft');
  }
}

function handleOpenProject(projectId: string) {
  hideHoverPreview();
  emit('close');
  editorStore.openProjectById(projectId);
  editorStore.triggerProjectLoading(2800);
  router.push('/editor');
}

function handleCreateNew() {
  if (activeBrandScope.value) {
    const matched = brandStore.brands.find(
      b => (activeBrandScope.value?.id && b.id === activeBrandScope.value.id) || b.slug === activeBrandScope.value?.slug
    );
    if (matched) brandStore.setActiveBrand(matched);
  }
  hideHoverPreview();
  emit('close');
  emit('open-setup-modal');
}

async function handleDuplicate(project: ProjectItem) {
  hideHoverPreview();
  const duplicated = await editorStore.duplicateProject(project.id);
  if (duplicated) {
    editorStore.showToast(
      pick(
        'Duplicated "{title}" with all pages.',
        '"{title}" berhasil diduplikat beserta semua halamannya.',
        { title: project.title }
      )
    );
  }
}

async function handleUnpublish(project: ProjectItem) {
  hideHoverPreview();
  if (
    await glassConfirm({
      title: pick('Take campaign offline?', 'Nonaktifkan campaign ini?'),
      message: pick(
        '"{title}" will stop accepting visitors at its public link, while all guest lists, check-ins, and version history stay safe. You can republish anytime.',
        'Link publik "{title}" akan berhenti dibuka pengunjung, sedangkan semua daftar tamu, check-in, dan riwayat tetap aman. Kamu bisa tayangkan lagi kapan saja.',
        { title: project.title }
      ),
      confirmLabel: pick('Take Offline', 'Nonaktifkan'),
      cancelLabel: pick('Cancel', 'Batal'),
      danger: true
    })
  ) {
    const res = await editorStore.transitionProject(project.id, 'unpublish');
    editorStore.showToast(
      res.ok
        ? pick('"{title}" is now offline.', '"{title}" sudah dinonaktifkan.', { title: project.title })
        : pick('Could not take offline: {err}', 'Gagal menonaktifkan: {err}', { err: res.error || '' })
    );
  }
}

async function handleDelete(project: ProjectItem) {
  hideHoverPreview();
  if (
    await glassConfirm({
      title: pick('Delete campaign?', 'Hapus campaign ini?'),
      message: pick(
        '"{title}" will be permanently deleted for everyone on the team.',
        '"{title}" bakal dihapus permanen untuk semua anggota tim.',
        { title: project.title }
      ),
      confirmLabel: pick('Delete', 'Hapus'),
      cancelLabel: pick('Cancel', 'Batal'),
      danger: true
    })
  ) {
    await editorStore.deleteProject(project.id);
    editorStore.showToast(pick('Deleted "{title}".', '"{title}" sudah dihapus.', { title: project.title }));
  }
}

function handleDocClick(e: MouseEvent) {
  if (showSortMenu.value && sortWrapRef.value && !sortWrapRef.value.contains(e.target as Node)) {
    showSortMenu.value = false;
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (!props.isOpen) return;
  if (e.key === 'Escape') {
    if (showSortMenu.value) {
      showSortMenu.value = false;
    } else {
      emit('close');
    }
  }
}

onMounted(() => {
  if (props.isOpen) {
    editorStore.loadProjects();
  }
  document.addEventListener('mousedown', handleDocClick);
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleDocClick);
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
/* =========================================================================
   CENTERED APPLE LIQUID GLASS HUB MODAL (Synced with 707 AI APP v2.5.0)
   Strictly class-scoped (.is-dark / .is-light) — zero :global() rules
   ========================================================================= */
/* Backdrop: NO gaussian blur so background elements refract crisply through the glass modal */
.hub-backdrop.is-light {
  background: rgba(0, 0, 0, 0.06);
}

.hub-backdrop.is-dark {
  background: rgba(0, 0, 0, 0.28);
}

.hub-modal-glow {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate3d(-50%, -50%, 0);
  width: 960px;
  height: 660px;
  border-radius: 9999px;
  background: radial-gradient(
    ellipse 65% 65% at 50% 50%,
    rgba(0, 0, 0, 0.10) 0%,
    rgba(0, 0, 0, 0.035) 46%,
    rgba(0, 0, 0, 0) 76%
  );
  filter: blur(32px);
  pointer-events: none;
  z-index: 1;
}

/* Rich Frosted Apple Liquid Glass Modal Surface */
.hub-modal {
  -webkit-backdrop-filter: blur(48px) saturate(195%);
  backdrop-filter: blur(48px) saturate(195%);
}

.hub-modal-light {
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

.hub-modal-dark {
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
.hub-close-btn {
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

.hub-close-btn.is-light {
  border: 0.5px solid rgba(27, 27, 27, 0.10);
  background: rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 #ffffff, 0 1px 3px rgba(27, 27, 27, 0.05);
  color: #404040;
}
.hub-close-btn.is-light:hover {
  background: #ffffff;
  color: #000000;
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 6px rgba(27, 27, 27, 0.09);
}

.hub-close-btn.is-dark {
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #d4d4d8;
}
.hub-close-btn.is-dark:hover {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}

/* Search Input (Hairline focus border matching 707 AI APP) */
.hub-search-input.is-light {
  background: rgba(17, 17, 17, 0.04);
  border: 0.5px solid rgba(15, 23, 42, 0.12);
  color: #111111;
}
.hub-search-input.is-light::placeholder {
  color: #8c8c8c;
}
.hub-search-input.is-light:focus {
  background: #ffffff;
  border: 0.75px solid #000000;
}

.hub-search-input.is-dark {
  background: rgba(255, 255, 255, 0.06);
  border: 0.5px solid rgba(255, 255, 255, 0.12);
  color: #f5f5f5;
}
.hub-search-input.is-dark::placeholder {
  color: #71717a;
}
.hub-search-input.is-dark:focus {
  background: rgba(255, 255, 255, 0.09);
  border: 0.75px solid rgba(255, 255, 255, 0.55);
}

/* Apple Liquid Glass Pill Primary Button */
.hub-primary-pill {
  height: 36px;
  padding: 0 16px;
  border-radius: 9999px;
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.14s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.15s ease;
}

.hub-primary-pill.is-light {
  background: #111111;
  color: #ffffff;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 4px 14px rgba(17, 17, 17, 0.16);
}
.hub-primary-pill.is-light:hover {
  background: #262626;
}

.hub-primary-pill.is-dark {
  background: #ffffff;
  color: #000000;
  border: 0.5px solid rgba(255, 255, 255, 0.28);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 6px 18px rgba(0, 0, 0, 0.45);
}
.hub-primary-pill.is-dark:hover {
  background: #e5e5e5;
}

/* Frosted Translucent Apple Liquid Glass CTA (Exact 707 AI APP .usage-wa-cta spec) */
.hub-glass-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 16px;
  border-radius: 9999px;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  -webkit-backdrop-filter: blur(12px) saturate(160%);
  backdrop-filter: blur(12px) saturate(160%);
  transition: background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, transform 0.12s ease;
}

.hub-glass-cta.is-light {
  border: 0.5px solid rgba(27, 27, 27, 0.14);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(244, 245, 248, 0.74) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.94), 0 2px 8px rgba(27, 27, 27, 0.06);
  color: #111111;
}
.hub-glass-cta.is-light:hover {
  background: linear-gradient(180deg, rgba(255, 255, 255, 1) 0%, rgba(248, 249, 251, 0.92) 100%);
  border-color: rgba(27, 27, 27, 0.24);
  box-shadow: inset 0 1px 0 #ffffff, 0 4px 12px rgba(27, 27, 27, 0.09);
}

.hub-glass-cta.is-dark {
  border: 0.5px solid rgba(255, 255, 255, 0.22);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.07) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 4px 14px rgba(0, 0, 0, 0.45);
  color: #f5f5f5;
}
.hub-glass-cta.is-dark:hover {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.12) 100%);
  border-color: rgba(255, 255, 255, 0.34);
}

/* Filter Pills (Exact 707 AI APP thin 0.5px outline pill container) */
.hub-pill {
  height: 27px;
  padding: 0 13px;
  border-radius: 9999px;
  font-size: 11.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.hub-pill.is-light {
  border: 0.5px solid rgba(27, 27, 27, 0.11);
  background: rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 #ffffff;
  color: #444444;
}
.hub-pill.is-light:hover {
  background: #ffffff;
  color: #000000;
  border-color: rgba(27, 27, 27, 0.22);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 5px rgba(27, 27, 27, 0.05);
}
.hub-pill.is-light.is-active {
  background: #000000;
  border-color: #000000;
  color: #ffffff;
  box-shadow: inset 0 1px 0.5px rgba(255, 255, 255, 0.24), 0 2px 8px rgba(0, 0, 0, 0.18);
}

.hub-pill.is-dark {
  border: 0.5px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
  color: #a3a3a3;
}
.hub-pill.is-dark:hover {
  background: rgba(255, 255, 255, 0.11);
  border-color: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}
.hub-pill.is-dark.is-active {
  background: #ffffff;
  border-color: #ffffff;
  color: #000000;
  box-shadow: inset 0 1px 0.5px rgba(255, 255, 255, 0.4), 0 2px 10px rgba(0, 0, 0, 0.45);
}

/* Sort Button & Dropdown */
.hub-sort-btn {
  height: 28px;
  padding: 0 10px;
  border-radius: 9999px;
  font-size: 11.5px;
  font-weight: 400;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.hub-sort-btn.is-light {
  background: rgba(17, 17, 17, 0.045);
  border: 0.5px solid rgba(17, 17, 17, 0.10);
  color: #262626;
}
.hub-sort-btn.is-light:hover {
  background: rgba(17, 17, 17, 0.08);
}

.hub-sort-btn.is-dark {
  background: rgba(255, 255, 255, 0.07);
  border: 0.5px solid rgba(255, 255, 255, 0.12);
  color: #e5e5e5;
}
.hub-sort-btn.is-dark:hover {
  background: rgba(255, 255, 255, 0.12);
}

.hub-sort-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 176px;
  padding: 5px;
  border-radius: 14px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 1px;
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
}

.hub-sort-menu.is-light {
  background: rgba(255, 255, 255, 0.96);
  border: 0.5px solid rgba(27, 27, 27, 0.10);
  box-shadow: 0 18px 40px -10px rgba(0, 0, 0, 0.16);
}

.hub-sort-menu.is-dark {
  background: rgba(26, 26, 28, 0.96);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 22px 48px -10px rgba(0, 0, 0, 0.72);
}

.hub-sort-item {
  width: 100%;
  padding: 7px 10px;
  border-radius: 8px;
  border: none;
  background: transparent;
  font-size: 12px;
  font-weight: 400;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.12s ease;
}

.hub-sort-item.is-light { color: #262626; }
.hub-sort-item.is-light:hover { background: rgba(17, 17, 17, 0.055); }
.hub-sort-item.is-light.is-selected { color: #000000; font-weight: 500; }

.hub-sort-item.is-dark { color: #d4d4d8; }
.hub-sort-item.is-dark:hover { background: rgba(255, 255, 255, 0.09); }
.hub-sort-item.is-dark.is-selected { color: #ffffff; font-weight: 500; }

/* Segmented Mode Toggle */
.hub-mode-segmented {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 9999px;
}

.hub-mode-segmented.is-light {
  background: rgba(17, 17, 17, 0.055);
  border: 0.5px solid rgba(17, 17, 17, 0.08);
}

.hub-mode-segmented.is-dark {
  background: rgba(255, 255, 255, 0.08);
  border: 0.5px solid rgba(255, 255, 255, 0.10);
}

.mode-seg-btn {
  width: 28px;
  height: 24px;
  border-radius: 9999px;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.14s ease;
}

.mode-seg-btn.is-light { color: #737373; }
.mode-seg-btn.is-light:hover { color: #111111; }
.mode-seg-btn.is-light.is-active {
  background: #ffffff;
  color: #111111;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.10);
}

.mode-seg-btn.is-dark { color: #9ca3af; }
.mode-seg-btn.is-dark:hover { color: #ffffff; }
.mode-seg-btn.is-dark.is-active {
  background: #2c2c2e;
  color: #ffffff;
}

/* 3-Column Project Cards */
.hub-project-card.is-light {
  background: rgba(255, 255, 255, 0.78);
  border: 0.5px solid rgba(27, 27, 27, 0.09);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}
.hub-project-card.is-light:hover {
  background: #ffffff;
  border-color: rgba(27, 27, 27, 0.22);
  box-shadow: 0 10px 26px -8px rgba(0, 0, 0, 0.10);
}

.hub-project-card.is-dark {
  background: rgba(255, 255, 255, 0.04);
  border: 0.5px solid rgba(255, 255, 255, 0.10);
}
.hub-project-card.is-dark:hover {
  background: rgba(255, 255, 255, 0.075);
  border-color: rgba(255, 255, 255, 0.22);
}

/* Compact List Rows */
.hub-list-row.is-light:hover {
  background: rgba(17, 17, 17, 0.045);
}
.hub-list-row.is-dark:hover {
  background: rgba(255, 255, 255, 0.07);
}

/* Row / Card Icon Buttons & Pill Open CTA */
.hub-icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 9999px;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.hub-icon-btn.is-light { color: #525252; }
.hub-icon-btn.is-light:hover { background: rgba(17, 17, 17, 0.07); color: #111111; }
.hub-icon-btn.is-light.is-danger:hover { background: rgba(159, 18, 57, 0.09); color: #9f1239; }

.hub-icon-btn.is-dark { color: #a3a3a3; }
.hub-icon-btn.is-dark:hover { background: rgba(255, 255, 255, 0.12); color: #ffffff; }
.hub-icon-btn.is-dark.is-danger:hover { background: rgba(251, 113, 133, 0.16); color: #fda4af; }

.hub-open-pill {
  height: 25px;
  padding: 0 11px;
  border-radius: 9999px;
  border: none;
  font-size: 11px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, transform 0.12s ease;
}
.hub-open-pill:active {
  transform: scale(0.96);
}
.hub-open-pill.is-light { background: #111111; color: #ffffff; }
.hub-open-pill.is-light:hover { background: #262626; }
.hub-open-pill.is-dark { background: #f5f5f5; color: #000000; }
.hub-open-pill.is-dark:hover { background: #ffffff; }

/* Floating Apple Liquid Glass Hover Thumbnail Preview (List View) */
.proj-hover-preview {
  position: fixed;
  z-index: 120;
  left: 0;
  top: 0;
  width: 228px;
  padding: 6px;
  border-radius: 14px;
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  backdrop-filter: blur(22px) saturate(180%);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.14s ease;
  will-change: transform, opacity;
}

.proj-hover-preview.is-visible {
  opacity: 1;
}

.proj-hover-preview.is-light {
  background: rgba(255, 255, 255, 0.94);
  border: 0.5px solid rgba(27, 27, 27, 0.12);
  box-shadow: 0 14px 36px -8px rgba(0, 0, 0, 0.18), 0 0 0 0.5px rgba(0, 0, 0, 0.04);
}

.proj-hover-preview.is-dark {
  background: rgba(26, 26, 26, 0.95);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 18px 44px -8px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.proj-hover-preview-stage {
  width: 100%;
  height: 132px;
  border-radius: 9px;
  overflow: hidden;
  border-width: 0.5px;
  border-style: solid;
  position: relative;
}

.proj-hover-preview-meta {
  padding: 6px 4px 2px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

/* Transitions */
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

.apple-modal-fade-enter-active .hub-modal {
  transition:
    transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.apple-modal-fade-leave-active .hub-modal {
  transition:
    transform 0.18s cubic-bezier(0.4, 0, 1, 1),
    opacity 0.16s ease;
}
.apple-modal-fade-enter-from .hub-modal {
  opacity: 0;
  transform: translateY(12px) scale(0.965);
}
.apple-modal-fade-leave-to .hub-modal {
  opacity: 0;
  transform: translateY(6px) scale(0.975);
}

.sort-pop-enter-active,
.sort-pop-leave-active {
  transition: opacity 0.14s ease, transform 0.16s cubic-bezier(0.16, 1, 0.3, 1);
}
.sort-pop-enter-from,
.sort-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
}
</style>
