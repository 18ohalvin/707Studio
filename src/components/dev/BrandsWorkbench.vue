<template>
  <div
    class="brands-workbench flex flex-col flex-1 min-h-0 w-full font-sans font-normal tracking-normal animate-apple-pop"
    :class="dark ? 'is-dark' : 'is-light'"
  >
    <!-- Fit-to-Screen 2-Column Layout (Frameless Left Rail + Single Focused Brand Card) -->
    <div class="w-full flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[264px_minmax(0,1fr)] gap-5 items-stretch">
      <!-- LEFT FRAMELESS MACOS SETTINGS RAIL -->
      <aside
        class="flex flex-col gap-2.5 min-h-0 select-none"
        :aria-label="pick('Brands list', 'Daftar brand')"
      >
        <!-- Pinned Rail Controls: Search Pill + New Brand Pill -->
        <div class="flex flex-col gap-1.5 shrink-0">
          <div
            class="editor-glass-btn relative flex items-center h-[32px] rounded-full px-3 w-full gap-1.5"
            :class="dark ? 'is-dark' : ''"
          >
            <Search
              class="w-3.5 h-3.5 shrink-0"
              :class="dark ? 'text-white/45' : 'text-neutral-400'"
            />
            <input
              v-model="brandSearch"
              type="text"
              :placeholder="pick('Search brands…', 'Cari brand…')"
              class="w-full bg-transparent border-0 outline-none text-[12px]"
              :class="dark ? 'text-[#f5f5f5] placeholder:text-white/40' : 'text-[#111111] placeholder:text-neutral-400'"
            />
            <button
              v-if="brandSearch"
              type="button"
              @click="brandSearch = ''"
              class="p-0.5 rounded-full bg-transparent border-0 cursor-pointer shrink-0 opacity-60 hover:opacity-100"
              :class="dark ? 'text-white' : 'text-[#111111]'"
              :aria-label="pick('Clear search', 'Hapus pencarian')"
            >
              <X class="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            @click="emit('add-brand')"
            class="editor-glass-btn w-full h-[30px] px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-[12px] font-medium cursor-pointer apple-press"
            :class="dark ? 'is-dark' : ''"
          >
            <Plus class="w-3.5 h-3.5 stroke-[2]" />
            <span>{{ pick('New Brand', 'Brand Baru') }}</span>
          </button>
        </div>

        <!-- Independently Scrollable Frameless Brand List -->
        <div
          class="flex md:flex-col gap-1.5 flex-1 min-h-0 overflow-x-auto md:overflow-y-auto pb-1 md:pb-0 no-scrollbar"
          :aria-label="pick('Brands', 'Daftar brand')"
        >
          <template v-if="enrichedBrands.length > 0">
            <button
              v-for="item in enrichedBrands"
              :key="item.brand.id"
              type="button"
              @click="selectBrand(item.brand.id)"
              class="group shrink-0 w-[224px] md:w-full px-3 py-2.5 rounded-[14px] text-left flex items-center justify-between gap-2.5 transition-all duration-150 cursor-pointer border-0 apple-press"
              :class="selectedBrandId === item.brand.id
                ? (dark ? 'bg-white/[0.10] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]' : 'bg-black/[0.06] text-[#111111]')
                : (dark ? 'bg-transparent text-white/65 hover:text-white hover:bg-white/[0.045]' : 'bg-transparent text-[#525252] hover:text-[#111111] hover:bg-black/[0.035]')"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <span
                  class="size-8 rounded-[10px] flex items-center justify-center shrink-0 font-707 text-[11px] font-semibold uppercase tracking-tight transition-all duration-200"
                  :class="selectedBrandId === item.brand.id
                    ? 'bg-[#0D72CB] text-white shadow-[0_3px_10px_rgba(13,114,203,0.28)]'
                    : (dark ? 'bg-white/[0.07] text-white/75 group-hover:bg-white/[0.11]' : 'bg-black/[0.05] text-[#525252] group-hover:bg-black/[0.08]')"
                >
                  {{ monogramOf(item.brand.name) }}
                </span>

                <div class="min-w-0">
                  <span class="text-[13px] font-medium tracking-[-0.01em] truncate leading-tight block">
                    {{ item.brand.name }}
                  </span>
                  <span
                    class="text-[11px] leading-tight block mt-0.5 truncate tabular-nums"
                    :class="dark ? 'text-white/40' : 'text-[#6e6e73]'"
                  >
                    /{{ item.brand.slug }} · {{ item.campaigns.length === 1 ? pick('1 campaign', '1 kampanye') : pick('{n} campaigns', '{n} kampanye', { n: item.campaigns.length }) }}
                  </span>
                </div>
              </div>

              <span
                v-if="item.pendingCount > 0"
                class="size-[6px] rounded-full bg-[#0D72CB] shrink-0"
                :title="pick('{n} awaiting review', '{n} menunggu review', { n: item.pendingCount })"
              />
            </button>
          </template>

          <div
            v-else
            class="px-3 py-2.5 text-[12px] leading-[1.45]"
            :class="dark ? 'text-white/40' : 'text-[#6e6e73]'"
          >
            {{ brandSearch.trim()
              ? pick('No brands match your search.', 'Tidak ada brand yang cocok.')
              : pick('No brands yet.', 'Belum ada brand.') }}
          </div>
        </div>

        <!-- Subtle Pending Access Requests Pill (Routes straight to Governance → User Requests) -->
        <button
          v-if="pendingRequestsCount > 0"
          type="button"
          @click="emit('open-requests')"
          class="editor-glass-btn w-full h-[32px] px-3 rounded-full inline-flex items-center justify-between gap-2 text-[11.5px] font-medium cursor-pointer apple-press shrink-0"
          :class="[
            dark ? 'is-dark !border-[#0D72CB]/55 !text-[#7CC0F7]' : '!border-[#0D72CB]/40 !text-[#0D72CB]'
          ]"
        >
          <span class="flex items-center gap-1.5 min-w-0">
            <span class="size-[6px] rounded-full bg-[#0D72CB] animate-pulse shrink-0" />
            <span class="truncate">{{ pick('{n} user request(s)', '{n} permintaan akun', { n: pendingRequestsCount }) }}</span>
          </span>
          <ChevronRight class="w-3.5 h-3.5 shrink-0 opacity-75" />
        </button>
      </aside>

      <!-- RIGHT PANE: Empty State -->
      <section
        v-if="!selectedItem"
        class="studio-glass-card h-full min-h-[420px] py-16 px-6 text-center flex flex-col items-center justify-center gap-3.5"
        :class="dark ? 'is-dark' : ''"
      >
        <div
          class="size-11 rounded-full flex items-center justify-center border-[0.5px]"
          :class="dark
            ? 'bg-white/[0.06] text-white/70 border-white/[0.12]'
            : 'bg-black/[0.04] text-[#525252] border-black/[0.08]'"
        >
          <Building2 class="size-5 stroke-[1.75]" />
        </div>
        <div class="flex flex-col gap-1 items-center">
          <h3
            class="text-[15.5px] font-medium tracking-[-0.015em]"
            :class="dark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
          >
            {{ brandSearch.trim() ? pick('No matching brand found', 'Brand tidak ditemukan') : pick('Create your first brand', 'Buat brand pertamamu') }}
          </h3>
          <p
            class="text-[12.5px] max-w-[380px] leading-[1.5]"
            :class="dark ? 'text-white/50' : 'text-[#6e6e73]'"
          >
            {{ brandSearch.trim()
              ? pick('Try another keyword or clear your search.', 'Coba kata kunci lain atau hapus pencarian.')
              : pick('Each brand has its own web link, team access, and campaigns.', 'Setiap brand punya link web, tim, dan daftar kampanye sendiri.') }}
          </p>
        </div>
        <button
          v-if="brandSearch.trim()"
          type="button"
          @click="brandSearch = ''"
          class="editor-glass-btn h-[32px] px-4 rounded-full text-[12px] font-medium cursor-pointer apple-press mt-1"
          :class="dark ? 'is-dark' : ''"
        >
          {{ pick('Clear Search', 'Hapus Pencarian') }}
        </button>
        <button
          v-else
          type="button"
          @click="emit('add-brand')"
          class="h-[36px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer border-0 apple-press mt-1 inline-flex items-center gap-1.5"
          :class="dark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
        >
          <Plus class="size-3.5" />
          <span>{{ pick('New Brand', 'Brand Baru') }}</span>
        </button>
      </section>

      <!-- RIGHT PANE: Zero-Bloat Fit-to-Screen Brand Card -->
      <section
        v-else
        class="studio-glass-card h-full min-h-0 overflow-hidden flex flex-col justify-between"
        :class="dark ? 'is-dark' : ''"
      >
        <!-- Top Brand Identity Header -->
        <div
          class="px-6 pt-5 pb-4 border-b-[0.5px] flex flex-col gap-3 shrink-0"
          :class="dark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div
              class="size-10 rounded-[12px] flex items-center justify-center shrink-0 font-707 text-[13px] font-semibold uppercase tracking-tight bg-[#0D72CB] text-white shadow-[0_4px_12px_rgba(13,114,203,0.28)]"
            >
              {{ monogramOf(selectedItem.brand.name) }}
            </div>
            <h2
              class="text-[22px] font-medium tracking-[-0.025em] leading-[1.18] truncate"
              :class="dark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
            >
              {{ selectedItem.brand.name }}
            </h2>
          </div>

          <!-- Unified Meta Row: Copy Path Pill + Calm Brand Summary -->
          <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <button
              type="button"
              @click="copyBrandBaseUrl(selectedItem.brand)"
              class="editor-glass-btn inline-flex items-center gap-1.5 h-[30px] px-3 rounded-full text-[11.5px] cursor-pointer apple-press shrink-0"
              :class="[
                dark ? 'is-dark' : '',
                copiedPath
                  ? (dark ? '!border-[#0D72CB]/60 !text-[#4FA3EB]' : '!border-[#0D72CB]/45 !text-[#0D72CB]')
                  : ''
              ]"
              :title="pick('Copy brand link', 'Salin link brand')"
            >
              <Check v-if="copiedPath" class="size-3.5 text-[#0D72CB] stroke-[2.2] shrink-0" />
              <Copy v-else class="size-3 opacity-60 shrink-0" />
              <span :class="copiedPath ? 'font-sans font-medium' : 'font-mono text-[11px]'">
                {{ copiedPath ? pick('Link Copied', 'Link Disalin') : `/${selectedItem.brand.slug}` }}
              </span>
            </button>

            <div
              class="flex flex-wrap items-center gap-1.5 text-[11.5px] tabular-nums"
              :class="rulesMutedTextClass"
            >
              <span>{{ selectedItem.campaigns.length === 1 ? pick('1 campaign', '1 kampanye') : pick('{n} campaigns', '{n} kampanye', { n: selectedItem.campaigns.length }) }}</span>
              <span class="opacity-35">·</span>
              <span
                class="inline-flex items-center gap-1"
                :class="selectedItem.liveCount > 0 ? (dark ? 'text-[#7CC0F7] font-medium' : 'text-[#0D72CB] font-medium') : ''"
              >
                <span v-if="selectedItem.liveCount > 0" class="size-[5.5px] rounded-full bg-[#0D72CB]" />
                {{ pick('{n} live', '{n} tayang', { n: selectedItem.liveCount }) }}
              </span>
              <span class="opacity-35">·</span>
              <span>{{ selectedItem.pics.length === 1 ? pick('1 team member', '1 anggota tim') : pick('{n} team members', '{n} anggota tim', { n: selectedItem.pics.length }) }}</span>
            </div>
          </div>
        </div>

        <!-- Center Body: Just 2 Focused Rules Sheets (Brand Identity + Modal-Opening Workspace Rows) -->
        <div
          class="flex-1 min-h-0 overflow-y-auto px-6 py-5 no-scrollbar flex flex-col gap-5"
          :class="dark ? 'bg-white/[0.01]' : 'bg-[#F6F6F8]/45'"
        >
          <!-- SHEET 1: BRAND IDENTITY (Inline Editing) -->
          <div class="flex flex-col gap-2">
            <div class="px-1 flex items-center justify-between gap-2">
              <span
                class="text-[13px] font-medium tracking-[-0.01em]"
                :class="dark ? 'text-white/85' : 'text-[#111111]'"
              >
                {{ pick('Brand Identity', 'Identitas Brand') }}
              </span>
              <span
                v-if="isIdentityDirty"
                class="px-2.5 py-[2px] rounded-full text-[10.5px] font-medium"
                :class="dark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
              >
                {{ pick('Unsaved changes', 'Belum disimpan') }}
              </span>
            </div>

            <div :class="rulesGroupedCardClass">
              <div class="px-4 py-3.5">
                <div class="text-[13px] font-medium leading-snug">
                  {{ pick('Brand name & web link', 'Nama & link brand') }}
                </div>
                <div class="text-[11.5px] mt-0.5 leading-snug" :class="rulesMutedTextClass">
                  {{ pick('Shown on Studio and all public guest links for this brand.', 'Dipakai di Studio dan semua link acara brand ini.') }}
                </div>
              </div>

              <div :class="rulesNestedWellClass">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div class="flex flex-col gap-1">
                    <label class="text-[11px] font-medium" :class="rulesMutedTextClass">
                      {{ pick('Brand Name', 'Nama Brand') }}
                    </label>
                    <input
                      v-model="draftName"
                      type="text"
                      required
                      :placeholder="pick('e.g. atmos Indonesia', 'mis. atmos Indonesia')"
                      :class="rulesInputClass"
                    />
                  </div>
                  <div class="flex flex-col gap-1">
                    <label class="text-[11px] font-medium inline-flex items-center gap-1" :class="rulesMutedTextClass">
                      <span>{{ pick('Brand Link', 'Link Brand') }}</span>
                      <InfoHint
                        :text="pick('Short name used at the start of every live event link for this brand, e.g. events.707.co.id/atmos.', 'Nama singkat di awal setiap link acara brand ini, mis. events.707.co.id/atmos.')"
                      />
                    </label>
                    <div
                      class="flex items-center h-[34px] rounded-[10px] border-[0.5px] overflow-hidden transition-colors"
                      :class="dark
                        ? 'bg-white/[0.06] border-transparent focus-within:bg-white/[0.09] focus-within:border-[#0D72CB]/60'
                        : 'bg-white border-black/[0.08] focus-within:border-[#0D72CB] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.02)]'"
                    >
                      <span
                        class="px-2.5 text-[11px] font-mono select-none shrink-0 border-r-[0.5px] h-full inline-flex items-center"
                        :class="dark ? 'text-white/40 border-white/[0.08]' : 'text-black/40 border-black/[0.06] bg-black/[0.02]'"
                      >
                        events.707.co.id/
                      </span>
                      <input
                        v-model="draftSlug"
                        type="text"
                        required
                        placeholder="atmos"
                        class="flex-1 min-w-0 h-full px-2.5 bg-transparent border-0 outline-none text-[12px] font-mono"
                        :class="dark ? 'text-[#F5F5F5] placeholder:text-white/35' : 'text-[#111111] placeholder:text-black/35'"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SHEET 2: WORKSPACE ACCESS & CAMPAIGNS (Each Row Opens Its Dedicated Modal!) -->
          <div class="flex flex-col gap-2">
            <div class="px-1 flex items-center justify-between gap-2">
              <span
                class="text-[13px] font-medium tracking-[-0.01em]"
                :class="dark ? 'text-white/85' : 'text-[#111111]'"
              >
                {{ pick('Team & Campaigns', 'Tim & Kampanye') }}
              </span>
            </div>

            <div :class="rulesGroupedCardClass">
              <!-- Row 1: Assigned Team -> Opens Full Brand Team & Access Modal -->
              <button
                type="button"
                @click="emit('open-team', selectedItem.brand)"
                class="group w-full px-4 py-3.5 text-left flex items-center justify-between gap-4 bg-transparent border-0 cursor-pointer transition-colors"
                :class="dark ? 'hover:bg-white/[0.035]' : 'hover:bg-black/[0.02]'"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <span
                    class="size-8 rounded-[10px] flex items-center justify-center shrink-0 transition-colors"
                    :class="dark ? 'bg-white/[0.07] text-white/75 group-hover:bg-[#0D72CB] group-hover:text-white' : 'bg-black/[0.045] text-[#525252] group-hover:bg-[#0D72CB] group-hover:text-white'"
                  >
                    <Users class="w-4 h-4 stroke-[1.85]" />
                  </span>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="text-[13px] font-medium leading-snug">
                        {{ pick('Assigned Team', 'Tim & Akses') }}
                      </span>
                    </div>
                    <div class="text-[11.5px] mt-0.5 leading-snug truncate" :class="rulesMutedTextClass">
                      {{
                        selectedItem.pics.length === 0
                          ? pick('No team assigned yet · Invite existing Studio users', 'Belum ada tim · Undang pengguna Studio yang sudah terdaftar')
                          : pick('{n} member(s) · Manage access & passwords', '{n} anggota · Kelola akses & kata sandi', { n: selectedItem.pics.length })
                      }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-2.5 shrink-0">
                  <!-- Compact Avatar Stack (up to 4 initials + overflow count) -->
                  <div v-if="selectedItem.pics.length > 0" class="hidden sm:flex items-center -space-x-1.5">
                    <span
                      v-for="pic in selectedItem.pics.slice(0, 4)"
                      :key="pic.id"
                      class="size-6 rounded-full overflow-hidden flex items-center justify-center text-[9.5px] font-semibold uppercase ring-[1.5px]"
                      :class="dark
                        ? 'bg-[#2c2c2e] text-white ring-[#212121]'
                        : 'bg-[#e8e8ed] text-[#111111] ring-white'"
                      :title="`${pic.name} (${pic.email})`"
                    >
                      <img v-if="pic.avatarUrl" :src="pic.avatarUrl" :alt="pic.name" class="w-full h-full object-cover" />
                      <template v-else>{{ initialsOf(pic.name) }}</template>
                    </span>
                    <span
                      v-if="selectedItem.pics.length > 4"
                      class="size-6 rounded-full flex items-center justify-center text-[9.5px] font-medium tabular-nums ring-[1.5px]"
                      :class="dark
                        ? 'bg-[#0D72CB]/25 text-[#7CC0F7] ring-[#212121]'
                        : 'bg-[#0D72CB]/12 text-[#0D72CB] ring-white'"
                    >
                      +{{ selectedItem.pics.length - 4 }}
                    </span>
                  </div>

                  <span
                    class="px-2.5 py-[3px] rounded-full text-[11px] font-medium border-[0.5px] tabular-nums"
                    :class="dark
                      ? 'bg-white/[0.06] border-white/[0.10] text-white/75'
                      : 'bg-black/[0.035] border-black/[0.06] text-[#3a3a3c]'"
                  >
                    {{ selectedItem.pics.length }}
                  </span>
                  <ChevronRight class="w-4 h-4 opacity-40 group-hover:opacity-85 group-hover:translate-x-0.5 transition-all" />
                </div>
              </button>

              <!-- Row 2: Campaigns -> Opens AllProjectsModal Pre-Filtered to This Brand -->
              <button
                type="button"
                @click="emit('open-campaigns', selectedItem.brand)"
                class="group w-full px-4 py-3.5 text-left flex items-center justify-between gap-4 bg-transparent border-0 cursor-pointer transition-colors"
                :class="dark ? 'hover:bg-white/[0.035]' : 'hover:bg-black/[0.02]'"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <span
                    class="size-8 rounded-[10px] flex items-center justify-center shrink-0 transition-colors"
                    :class="dark ? 'bg-white/[0.07] text-white/75 group-hover:bg-[#0D72CB] group-hover:text-white' : 'bg-black/[0.045] text-[#525252] group-hover:bg-[#0D72CB] group-hover:text-white'"
                  >
                    <FolderKanban class="w-4 h-4 stroke-[1.85]" />
                  </span>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="text-[13px] font-medium leading-snug">
                        {{ pick('Campaigns', 'Kampanye') }}
                      </span>
                      <span
                        v-if="selectedItem.liveCount > 0"
                        class="px-2 py-[1px] rounded-full text-[10px] font-medium tabular-nums"
                        :class="dark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
                      >
                        {{ pick('{n} live', '{n} tayang', { n: selectedItem.liveCount }) }}
                      </span>
                    </div>
                    <div class="text-[11.5px] mt-0.5 leading-snug truncate" :class="rulesMutedTextClass">
                      {{
                        selectedItem.campaigns.length === 0
                          ? pick('No campaigns yet · Click to start one', 'Belum ada kampanye · Klik untuk buat baru')
                          : pick('{l} live · {p} in review · {d} drafts', '{l} tayang · {p} direview · {d} draf', {
                              l: selectedItem.liveCount,
                              p: selectedItem.pendingCount,
                              d: selectedItem.draftCount
                            })
                      }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-2.5 shrink-0">
                  <span
                    class="px-2.5 py-[3px] rounded-full text-[11px] font-medium border-[0.5px] tabular-nums"
                    :class="dark
                      ? 'bg-white/[0.06] border-white/[0.10] text-white/75'
                      : 'bg-black/[0.035] border-black/[0.06] text-[#3a3a3c]'"
                  >
                    {{ selectedItem.campaigns.length }}
                  </span>
                  <ChevronRight class="w-4 h-4 opacity-40 group-hover:opacity-85 group-hover:translate-x-0.5 transition-all" />
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- Calm Bottom Footer Bar: Quiet Remove Brand (Left) | Reset + Save Changes (Right) -->
        <div
          class="px-6 py-3.5 border-t-[0.5px] flex flex-wrap items-center justify-between gap-3 shrink-0"
          :class="dark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-black/[0.015] border-black/[0.07]'"
        >
          <button
            type="button"
            @click="handleRemoveBrand(selectedItem.brand)"
            class="text-[12px] font-medium bg-transparent border-0 cursor-pointer p-0 transition-colors"
            :class="dark ? 'text-rose-400/80 hover:text-rose-300' : 'text-rose-600/80 hover:text-rose-700'"
          >
            {{ pick('Remove Brand', 'Hapus Brand') }}
          </button>

          <div class="flex items-center gap-2.5 ml-auto shrink-0">
            <button
              v-if="isIdentityDirty"
              type="button"
              @click="resetIdentityDraft"
              class="editor-glass-btn h-[44px] px-5 rounded-full text-[13.5px] font-medium tracking-[-0.015em] cursor-pointer apple-press"
              :class="dark ? 'is-dark' : ''"
            >
              {{ pick('Cancel', 'Batal') }}
            </button>
            <button
              type="button"
              :disabled="!isIdentityDirty || savingIdentity || !draftName.trim() || !draftSlug.trim()"
              @click="saveBrandIdentity"
              class="h-[44px] px-6 rounded-full text-[13.5px] font-medium tracking-[-0.015em] cursor-pointer border-0 transition-all apple-press disabled:opacity-35 disabled:cursor-not-allowed"
              :class="dark
                ? 'bg-white text-[#111111] hover:bg-neutral-200 shadow-[0_6px_20px_-2px_rgba(0,0,0,0.45)]'
                : 'editor-primary-btn'"
            >
              {{ savingIdentity ? pick('Saving…', 'Menyimpan…') : pick('Save Changes', 'Simpan Perubahan') }}
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import {
  Search, X, Plus, Check, Copy, Building2, Users, FolderKanban, ChevronRight
} from 'lucide-vue-next';

import { useBrandStore } from '../../stores/brandStore.ts';
import { type UserAccount } from '../../stores/authStore.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { glassConfirm } from '../../services/glassDialog.ts';
import InfoHint from '../common/InfoHint.vue';
import type { Brand, ProjectItem } from '../../types/editor.ts';

const props = defineProps<{
  dark: boolean;
  brands: Brand[];
  projects: ProjectItem[];
  users: UserAccount[];
  pendingRequestsCount?: number;
}>();

const emit = defineEmits<{
  (e: 'add-brand'): void;
  (e: 'open-team', brand: Brand): void;
  (e: 'open-campaigns', brand: Brand): void;
  (e: 'open-requests'): void;
}>();

const brandStore = useBrandStore();
const editorStore = useEditorStore();
const { pick } = useI18n();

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
  `px-4 py-3.5 border-t-[0.5px] flex flex-col gap-3 rounded-b-[16px] ${
    props.dark
      ? 'bg-white/[0.025] border-white/[0.07]'
      : 'bg-[#F8F8FA]/80 border-black/[0.05]'
  }`
);
const rulesInputClass = computed(() =>
  `w-full h-[34px] px-3 rounded-[10px] border-[0.5px] text-[12px] font-sans outline-none transition-colors ${
    props.dark
      ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] placeholder:text-white/35 hover:bg-white/[0.085] focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
      : 'bg-white border-black/[0.08] text-[#111111] placeholder:text-black/35 focus:border-[#0D72CB] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.02)]'
  }`
);

const brandSearch = ref('');
const selectedBrandId = ref('');

// Inline Brand Identity state
const draftName = ref('');
const draftSlug = ref('');
const savingIdentity = ref(false);
const copiedPath = ref(false);
let copiedPathTimer: ReturnType<typeof setTimeout> | null = null;

onUnmounted(() => {
  if (copiedPathTimer) clearTimeout(copiedPathTimer);
});

const pendingRequestsCount = computed(() => Number(props.pendingRequestsCount || 0));

function isAwaitingReview(p: ProjectItem): boolean {
  return p.status === 'pending_review' || Boolean(p.pending_update_at);
}

function isLiveProject(p: ProjectItem): boolean {
  return Number(p.live_version || 0) > 0 || p.status === 'approved' || p.status === 'published';
}

function hasGlobalAccess(u: UserAccount): boolean {
  return u.role === 'superadmin' || (u.assignedBrands || []).includes('all');
}

function monogramOf(name: string): string {
  const clean = (name || '707').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function initialsOf(name: string): string {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] || '?').slice(0, 2).toUpperCase();
}

const activeTeamUsers = computed(() =>
  props.users.filter(u => (!u.status || u.status === 'active') && u.role !== 'gate')
);

interface EnrichedBrand {
  brand: Brand;
  campaigns: ProjectItem[];
  liveCount: number;
  pendingCount: number;
  draftCount: number;
  pics: UserAccount[];
}

const enrichedBrands = computed<EnrichedBrand[]>(() => {
  const q = brandSearch.value.trim().toLowerCase();
  return props.brands
    .filter(b => !q || b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q))
    .map(brand => {
      const campaigns = props.projects.filter(
        p => p.status !== 'archived' && (p.brand_id === brand.id || p.brand_slug === brand.slug)
      );
      const pendingCount = campaigns.filter(isAwaitingReview).length;
      const liveCount = campaigns.filter(p => isLiveProject(p) && !isAwaitingReview(p)).length;
      const draftCount = campaigns.filter(p => !isLiveProject(p) && !isAwaitingReview(p)).length;

      const pics = activeTeamUsers.value
        .filter(u =>
          (u.assignedBrands || []).includes(brand.id) ||
          (u.assignedBrands || []).includes(brand.slug) ||
          (u.assignedBrands || []).includes('all')
        )
        .sort((a, b) => {
          const aGlobal = hasGlobalAccess(a) ? 1 : 0;
          const bGlobal = hasGlobalAccess(b) ? 1 : 0;
          return aGlobal - bGlobal || a.name.localeCompare(b.name);
        });

      return { brand, campaigns, liveCount, pendingCount, draftCount, pics };
    });
});

watch(
  enrichedBrands,
  (list) => {
    if (list.length === 0) {
      selectedBrandId.value = '';
      return;
    }
    if (!list.some(item => item.brand.id === selectedBrandId.value)) {
      selectedBrandId.value = list[0].brand.id;
    }
  },
  { immediate: true }
);

const selectedItem = computed(() =>
  enrichedBrands.value.find(item => item.brand.id === selectedBrandId.value) || enrichedBrands.value[0] || null
);

function syncIdentityFromSelected() {
  const b = selectedItem.value?.brand;
  draftName.value = b?.name || '';
  draftSlug.value = b?.slug || '';
}

watch(
  () => selectedItem.value?.brand,
  () => {
    syncIdentityFromSelected();
    copiedPath.value = false;
  },
  { immediate: true }
);

const isIdentityDirty = computed(() => {
  const b = selectedItem.value?.brand;
  if (!b) return false;
  return draftName.value.trim() !== b.name || draftSlug.value.trim() !== b.slug;
});

function selectBrand(id: string) {
  selectedBrandId.value = id;
}

function resetIdentityDraft() {
  syncIdentityFromSelected();
}

async function saveBrandIdentity() {
  const b = selectedItem.value?.brand;
  if (!b || !isIdentityDirty.value) return;
  const cleanName = draftName.value.trim();
  const cleanSlug = draftSlug.value.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '');
  if (!cleanName || !cleanSlug) return;

  savingIdentity.value = true;
  try {
    await brandStore.updateBrand(b.id, { name: cleanName, slug: cleanSlug });
    draftName.value = cleanName;
    draftSlug.value = cleanSlug;
    editorStore.showToast(pick('Updated “{name}”.', '“{name}” diperbarui.', { name: cleanName }));
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t update brand.', 'Gagal memperbarui brand.'));
  } finally {
    savingIdentity.value = false;
  }
}

async function handleRemoveBrand(brand: Brand) {
  const confirmed = await glassConfirm({
    title: pick('Remove brand?', 'Hapus brand?'),
    message: pick(
      'All campaigns under “{name}” will be unlinked from this brand.',
      'Semua kampanye di bawah “{name}” akan dilepas dari brand ini.',
      { name: brand.name }
    ),
    confirmLabel: pick('Remove Brand', 'Hapus Brand'),
    danger: true
  });
  if (!confirmed) return;

  try {
    await brandStore.removeBrand(brand.id);
    editorStore.showToast(pick('Brand removed.', 'Brand dihapus.'));
  } catch (err: any) {
    editorStore.showToast(err?.message || pick('Couldn’t remove brand.', 'Gagal menghapus brand.'));
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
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
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

async function copyBrandBaseUrl(brand: Brand) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://events.707.co.id';
  const url = `${origin}/${brand.slug}`;
  const ok = await copyTextToClipboard(url);
  if (ok) {
    copiedPath.value = true;
    if (copiedPathTimer) clearTimeout(copiedPathTimer);
    copiedPathTimer = setTimeout(() => {
      copiedPath.value = false;
    }, 2000);
    editorStore.showToast(pick('Brand URL copied.', 'Tautan brand berhasil disalin.'));
  }
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  scrollbar-width: none;
}
</style>
