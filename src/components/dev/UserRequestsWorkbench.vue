<template>
  <div
    class="user-requests-workbench flex flex-col flex-1 min-h-0 w-full font-sans font-normal tracking-normal animate-apple-pop"
    :class="dark ? 'is-dark' : 'is-light'"
  >
    <!-- Fit-to-Screen 2-Column Master–Detail Layout (Exact Review Queue & Brands Parity) -->
    <div class="w-full flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[264px_minmax(0,1fr)] gap-5 items-stretch">
      <!-- LEFT FRAMELESS MACOS SETTINGS RAIL -->
      <aside
        class="flex flex-col gap-2.5 min-h-0 select-none"
        :aria-label="pick('User requests', 'Permintaan akun')"
      >
        <!-- Pinned Controls: Search Pill + [Pending | Active] Segmented Filter -->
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
              v-model="searchQuery"
              type="text"
              :placeholder="pick('Search users…', 'Cari pengguna…')"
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

          <nav class="studio-segmented-track w-full grid grid-cols-2" :class="dark ? 'is-dark' : ''">
            <button
              type="button"
              @click="scopeFilter = 'pending'"
              class="studio-segmented-tab h-[26px] px-2 text-[11.5px] flex items-center justify-center gap-1.5 cursor-pointer"
              :class="[dark ? 'is-dark' : '', scopeFilter === 'pending' ? 'is-active' : '']"
            >
              <span>{{ pick('Pending', 'Menunggu') }}</span>
              <span
                v-if="pendingUsers.length > 0"
                class="size-[5.5px] rounded-full bg-[#0D72CB]"
              />
              <span v-else class="text-[10.5px] tabular-nums opacity-60">0</span>
            </button>
            <button
              type="button"
              @click="scopeFilter = 'active'"
              class="studio-segmented-tab h-[26px] px-2 text-[11.5px] flex items-center justify-center gap-1.5 cursor-pointer"
              :class="[dark ? 'is-dark' : '', scopeFilter === 'active' ? 'is-active' : '']"
            >
              <span>{{ pick('Active', 'Aktif') }}</span>
              <span class="text-[10.5px] tabular-nums opacity-60">{{ activeUsers.length }}</span>
            </button>
          </nav>
        </div>

        <!-- Independently Scrollable Frameless User List -->
        <div
          class="flex md:flex-col gap-1.5 flex-1 min-h-0 overflow-x-auto md:overflow-y-auto pb-1 md:pb-0 no-scrollbar"
          :aria-label="pick('Users list', 'Daftar pengguna')"
        >
          <template v-if="filteredUsers.length > 0">
            <button
              v-for="u in filteredUsers"
              :key="u.id"
              type="button"
              @click="selectedUserId = u.id"
              class="group shrink-0 w-[224px] md:w-full px-3 py-2.5 rounded-[14px] text-left flex items-center justify-between gap-2.5 transition-all duration-150 cursor-pointer border-0 apple-press"
              :class="selectedUserId === u.id
                ? (dark ? 'bg-white/[0.10] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]' : 'bg-black/[0.06] text-[#111111]')
                : (dark ? 'bg-transparent text-white/65 hover:text-white hover:bg-white/[0.045]' : 'bg-transparent text-[#525252] hover:text-[#111111] hover:bg-black/[0.035]')"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <span
                  class="size-8 rounded-[10px] overflow-hidden flex items-center justify-center shrink-0 text-[11px] font-semibold uppercase transition-all duration-200"
                  :class="selectedUserId === u.id
                    ? 'bg-[#0D72CB] text-white shadow-[0_3px_10px_rgba(13,114,203,0.28)]'
                    : (dark ? 'bg-white/[0.07] text-white/75 group-hover:bg-white/[0.11]' : 'bg-black/[0.05] text-[#525252] group-hover:bg-black/[0.08]')"
                >
                  <img v-if="u.avatarUrl" :src="u.avatarUrl" :alt="u.name" class="w-full h-full object-cover" />
                  <template v-else>{{ initialsOf(u.name) }}</template>
                </span>
                <div class="min-w-0">
                  <span class="text-[13px] font-medium tracking-[-0.01em] truncate leading-tight block">
                    {{ u.name }}
                  </span>
                  <span
                    class="text-[11px] leading-tight block mt-0.5 truncate"
                    :class="dark ? 'text-white/40' : 'text-[#6e6e73]'"
                  >
                    {{ u.email }}
                  </span>
                </div>
              </div>

              <span
                v-if="u.status === 'pending'"
                class="size-[6px] rounded-full bg-[#0D72CB] shrink-0"
                :title="pick('Pending approval', 'Menunggu persetujuan')"
              />
            </button>
          </template>

          <div
            v-else
            class="px-3 py-2.5 text-[12px] leading-[1.45]"
            :class="dark ? 'text-white/40' : 'text-[#6e6e73]'"
          >
            {{
              searchQuery.trim()
                ? pick('No users match your search.', 'Tidak ada pengguna yang cocok.')
                : scopeFilter === 'pending'
                  ? pick('No pending requests.', 'Tidak ada permintaan menunggu.')
                  : pick('No active users yet.', 'Belum ada pengguna aktif.')
            }}
          </div>
        </div>
      </aside>

      <!-- RIGHT PANE: Empty State -->
      <section
        v-if="!selectedUser"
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
              searchQuery.trim()
                ? pick('No matching user found', 'Tidak ada pengguna yang cocok')
                : scopeFilter === 'pending'
                  ? pick('All caught up — no pending user requests', 'Semua beres — belum ada permintaan akses baru')
                  : pick('No active Studio accounts yet', 'Belum ada akun Studio aktif')
            }}
          </h3>
          <p
            class="text-[12.5px] max-w-[400px] leading-[1.5]"
            :class="dark ? 'text-white/50' : 'text-[#6e6e73]'"
          >
            {{
              searchQuery.trim()
                ? pick('Try searching another name or email address.', 'Coba cari nama atau email lain.')
                : scopeFilter === 'pending'
                  ? pick('New sign-up requests from the login screen will appear here for approval.', 'Permintaan akun baru dari halaman login akan muncul di sini untuk disetujui.')
                  : pick('Approved accounts will appear here.', 'Akun yang disetujui akan muncul di sini.')
            }}
          </p>
        </div>
        <button
          v-if="searchQuery.trim()"
          type="button"
          @click="searchQuery = ''"
          class="editor-glass-btn h-[32px] px-4 rounded-full text-[12px] font-medium cursor-pointer apple-press mt-1"
          :class="dark ? 'is-dark' : ''"
        >
          {{ pick('Clear Search', 'Hapus Pencarian') }}
        </button>
        <button
          v-else-if="scopeFilter === 'pending' && activeUsers.length > 0"
          type="button"
          @click="scopeFilter = 'active'"
          class="editor-glass-btn h-[32px] px-4 rounded-full text-[12px] font-medium cursor-pointer apple-press mt-1"
          :class="dark ? 'is-dark' : ''"
        >
          {{ pick('View Active Users ({n})', 'Lihat Pengguna Aktif ({n})', { n: activeUsers.length }) }}
        </button>
      </section>

      <!-- RIGHT PANE: Selected User Request / Account Inspector (Rules Design Tokens) -->
      <section
        v-else
        class="studio-glass-card h-full min-h-0 overflow-hidden flex flex-col justify-between"
        :class="dark ? 'is-dark' : ''"
      >
        <!-- Top User Header -->
        <div
          class="px-6 pt-5 pb-4 border-b-[0.5px] flex flex-col gap-3 shrink-0"
          :class="dark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div
              class="size-10 rounded-[12px] overflow-hidden flex items-center justify-center shrink-0 text-[13px] font-semibold uppercase bg-[#0D72CB] text-white shadow-[0_4px_12px_rgba(13,114,203,0.28)]"
            >
              <img v-if="selectedUser.avatarUrl" :src="selectedUser.avatarUrl" :alt="selectedUser.name" class="w-full h-full object-cover" />
              <template v-else>{{ initialsOf(selectedUser.name) }}</template>
            </div>
            <div class="min-w-0">
              <h2
                class="text-[22px] font-medium tracking-[-0.025em] leading-[1.18] truncate"
                :class="dark ? 'text-[#f5f5f5]' : 'text-[#111111]'"
              >
                {{ selectedUser.name }}
              </h2>
            </div>
          </div>

          <!-- Meta Row: Copy Email Pill + Status + Date -->
          <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <button
              type="button"
              @click="copyEmail(selectedUser.email)"
              class="editor-glass-btn inline-flex items-center gap-1.5 h-[30px] px-3 rounded-full text-[11.5px] cursor-pointer apple-press shrink-0"
              :class="[
                dark ? 'is-dark' : '',
                copiedEmail
                  ? (dark ? '!border-[#0D72CB]/60 !text-[#4FA3EB]' : '!border-[#0D72CB]/45 !text-[#0D72CB]')
                  : ''
              ]"
            >
              <Check v-if="copiedEmail" class="size-3.5 text-[#0D72CB] stroke-[2.2] shrink-0" />
              <Copy v-else class="size-3 opacity-60 shrink-0" />
              <span :class="copiedEmail ? 'font-sans font-medium' : 'font-mono text-[11px]'">
                {{ copiedEmail ? pick('Email Copied', 'Email Disalin') : selectedUser.email }}
              </span>
            </button>

            <div class="flex flex-wrap items-center gap-1.5 text-[11.5px]" :class="rulesMutedTextClass">
              <span
                class="inline-flex items-center gap-1.5 font-medium"
                :class="dark ? 'text-white/90' : 'text-[#111111]'"
              >
                <span
                  class="size-[6px] rounded-full shrink-0 bg-[#0D72CB]"
                />
                {{ selectedUser.status === 'pending' ? pick('Pending Approval', 'Menunggu Persetujuan') : pick('Active Account', 'Akun Aktif') }}
              </span>
              <template v-if="selectedUser.createdAt">
                <span class="opacity-35">·</span>
                <span>{{ pick('Registered {date}', 'Mendaftar {date}', { date: formatShortDate(selectedUser.createdAt) }) }}</span>
              </template>
            </div>
          </div>
        </div>

        <!-- Center Body: Rules Grouped Sheets -->
        <div
          class="flex-1 min-h-0 overflow-y-auto px-6 py-5 no-scrollbar flex flex-col gap-5"
          :class="dark ? 'bg-white/[0.01]' : 'bg-[#F6F6F8]/45'"
        >
          <!-- SHEET 1 (Pending Only): Registration Submission Info -->
          <div v-if="selectedUser.status === 'pending'" class="flex flex-col gap-2">
            <div class="px-1 flex items-center justify-between gap-2">
              <span
                class="text-[13px] font-medium tracking-[-0.01em]"
                :class="dark ? 'text-white/85' : 'text-[#111111]'"
              >
                {{ pick('Request Details', 'Detail Permintaan') }}
              </span>
            </div>

            <div :class="rulesGroupedCardClass">
              <div class="px-4 py-3.5 flex items-center justify-between gap-4">
                <div class="min-w-0">
                  <div class="text-[13px] font-medium leading-snug">
                    {{ pick('Requested Brand', 'Brand yang Diminta') }}
                  </div>
                  <div class="text-[11.5px] mt-0.5 leading-snug" :class="rulesMutedTextClass">
                    {{ pick('Chosen during sign-up.', 'Dipilih saat mendaftar.') }}
                  </div>
                </div>
                <span
                  class="px-2.5 py-[3px] rounded-full text-[11px] font-medium border-[0.5px] shrink-0"
                  :class="dark
                    ? 'bg-white/[0.06] border-white/[0.10] text-white/80'
                    : 'bg-black/[0.035] border-black/[0.06] text-[#111111]'"
                >
                  {{ requestedBrandDisplay(selectedUser) }}
                </span>
              </div>
            </div>
          </div>

          <!-- SHEET 2: Role & Brand Access Assignment -->
          <div class="flex flex-col gap-2">
            <div class="px-1 flex items-center justify-between gap-2">
              <span
                class="text-[13px] font-medium tracking-[-0.01em]"
                :class="dark ? 'text-white/85' : 'text-[#111111]'"
              >
                {{ pick('Role & Brand Access', 'Peran & Akses Brand') }}
              </span>
              <span
                v-if="selectedUser.status !== 'pending' && isAccessDirty"
                class="px-2.5 py-[2px] rounded-full text-[10.5px] font-medium"
                :class="dark ? 'bg-[#0D72CB]/[0.20] text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
              >
                {{ pick('Unsaved changes', 'Belum disimpan') }}
              </span>
            </div>

            <div :class="rulesGroupedCardClass">
              <!-- Role Row -->
              <div class="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-[13px] font-medium leading-snug inline-flex items-center gap-1.5">
                    <span>{{ pick('Studio Role', 'Peran Studio') }}</span>
                    <InfoHint
                      :text="pick('Brand Team can build and submit campaigns for assigned brands. Superadmin can approve campaigns, manage brands, and manage all users.', 'Tim Brand bisa membuat dan mengajukan kampanye untuk brand mereka. Superadmin bisa menyetujui kampanye, mengelola brand, dan mengatur semua pengguna.')"
                    />
                  </div>
                  <div class="text-[11.5px] mt-0.5 leading-snug" :class="rulesMutedTextClass">
                    {{ draftRole === 'superadmin'
                      ? pick('Full admin access to approve campaigns, brands, and users.', 'Akses admin penuh untuk review kampanye, brand, dan pengguna.')
                      : pick('Create, edit, and submit campaigns for assigned brands.', 'Membuat, mengedit, dan mengajukan kampanye di brand pilihan.') }}
                  </div>
                </div>

                <nav class="studio-segmented-track shrink-0" :class="dark ? 'is-dark' : ''">
                  <button
                    type="button"
                    @click="draftRole = 'editor'"
                    class="studio-segmented-tab h-[26px] px-3 text-[11.5px] cursor-pointer"
                    :class="[dark ? 'is-dark' : '', draftRole === 'editor' ? 'is-active' : '']"
                  >
                    {{ pick('Brand Team', 'Tim Brand') }}
                  </button>
                  <button
                    type="button"
                    @click="draftRole = 'superadmin'"
                    class="studio-segmented-tab h-[26px] px-3 text-[11.5px] cursor-pointer"
                    :class="[dark ? 'is-dark' : '', draftRole === 'superadmin' ? 'is-active' : '']"
                  >
                    {{ pick('Superadmin', 'Superadmin') }}
                  </button>
                </nav>
              </div>

              <!-- Brand Access Pills Nested Well -->
              <div :class="rulesNestedWellClass">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[11.5px] font-medium" :class="rulesMutedTextClass">
                    {{ pick('Assigned Brands', 'Brand yang Ditugaskan') }}
                  </span>
                  <span class="text-[11px] tabular-nums" :class="rulesMutedTextClass">
                    {{
                      draftRole === 'superadmin' || draftBrands.includes('all')
                        ? pick('All Brands', 'Semua Brand')
                        : pick('{n} selected', '{n} dipilih', { n: draftBrands.length })
                    }}
                  </span>
                </div>

                <div class="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    :disabled="draftRole === 'superadmin'"
                    @click="toggleBrandPill('all')"
                    class="h-[30px] px-3 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px] apple-press disabled:opacity-60"
                    :class="draftRole === 'superadmin' || draftBrands.includes('all')
                      ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                      : (dark ? 'bg-white/[0.06] text-white/75 border-white/[0.12] hover:bg-white/[0.12]' : 'bg-white text-[#525252] border-black/[0.09] hover:border-black/[0.20]')"
                  >
                    {{ pick('All Brands', 'Semua Brand') }}
                  </button>
                  <button
                    v-for="b in brands"
                    :key="b.id"
                    type="button"
                    :disabled="draftRole === 'superadmin'"
                    @click="toggleBrandPill(b.slug)"
                    class="h-[30px] px-3 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border-[0.5px] apple-press disabled:opacity-60"
                    :class="draftRole !== 'superadmin' && !draftBrands.includes('all') && draftBrands.includes(b.slug)
                      ? 'bg-[#0D72CB] text-white border-[#0D72CB]'
                      : (dark ? 'bg-white/[0.06] text-white/75 border-white/[0.12] hover:bg-white/[0.12]' : 'bg-white text-[#525252] border-black/[0.09] hover:border-black/[0.20]')"
                  >
                    {{ b.name }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Action Bar -->
        <div
          class="px-6 py-3.5 border-t-[0.5px] flex flex-wrap items-center justify-between gap-3 shrink-0"
          :class="dark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-black/[0.015] border-black/[0.07]'"
        >
          <!-- Pending Actions -->
          <template v-if="selectedUser.status === 'pending'">
            <button
              type="button"
              :disabled="actionBusy"
              @click="handleDecline(selectedUser)"
              class="text-[12px] font-medium bg-transparent border-0 cursor-pointer p-0 transition-colors disabled:opacity-40"
              :class="dark ? 'text-rose-400/85 hover:text-rose-300' : 'text-rose-600/85 hover:text-rose-700'"
            >
              {{ pick('Decline Request', 'Tolak Permintaan') }}
            </button>

            <button
              type="button"
              :disabled="actionBusy || (draftRole !== 'superadmin' && draftBrands.length === 0)"
              @click="handleApprove(selectedUser)"
              class="h-[44px] px-6 rounded-full text-[13.5px] font-medium tracking-[-0.015em] cursor-pointer border-0 transition-all apple-press inline-flex items-center gap-2 disabled:opacity-40 ml-auto"
              :class="dark
                ? 'bg-white text-[#111111] hover:bg-neutral-200 shadow-[0_6px_20px_-2px_rgba(0,0,0,0.45)]'
                : 'editor-primary-btn'"
            >
              <CheckCircle2 class="size-4" />
              <span>{{ actionBusy ? pick('Approving…', 'Menyetujui…') : pick('Approve & Grant Access', 'Setujui & Beri Akses') }}</span>
            </button>
          </template>

          <!-- Active Account Actions -->
          <template v-else>
            <div class="flex items-center gap-3">
              <button
                type="button"
                :disabled="actionBusy"
                @click="handleRemoveAccount(selectedUser)"
                class="text-[12px] font-medium bg-transparent border-0 cursor-pointer p-0 transition-colors disabled:opacity-40"
                :class="dark ? 'text-rose-400/85 hover:text-rose-300' : 'text-rose-600/85 hover:text-rose-700'"
              >
                {{ pick('Remove Account', 'Hapus Akun') }}
              </button>
              <span class="opacity-25">·</span>
              <button
                type="button"
                @click="emit('reset-password', selectedUser)"
                class="text-[12px] font-medium bg-transparent border-0 cursor-pointer p-0 transition-colors"
                :class="dark ? 'text-white/60 hover:text-white' : 'text-[#525252] hover:text-[#111111]'"
              >
                {{ pick('Reset Password', 'Reset Kata Sandi') }}
              </button>
            </div>

            <div class="flex items-center gap-2.5 ml-auto shrink-0">
              <button
                v-if="isAccessDirty"
                type="button"
                @click="syncDraftFromSelected"
                class="editor-glass-btn h-[44px] px-5 rounded-full text-[13.5px] font-medium cursor-pointer apple-press"
                :class="dark ? 'is-dark' : ''"
              >
                {{ pick('Cancel', 'Batal') }}
              </button>
              <button
                type="button"
                :disabled="!isAccessDirty || actionBusy || (draftRole !== 'superadmin' && draftBrands.length === 0)"
                @click="handleSaveActiveAccess(selectedUser)"
                class="h-[44px] px-6 rounded-full text-[13.5px] font-medium tracking-[-0.015em] cursor-pointer border-0 transition-all apple-press disabled:opacity-35 disabled:cursor-not-allowed"
                :class="dark
                  ? 'bg-white text-[#111111] hover:bg-neutral-200 shadow-[0_6px_20px_-2px_rgba(0,0,0,0.45)]'
                  : 'editor-primary-btn'"
              >
                {{ actionBusy ? pick('Saving…', 'Menyimpan…') : pick('Save Changes', 'Simpan Perubahan') }}
              </button>
            </div>
          </template>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import { Search, X, Check, Copy, CheckCircle2 } from 'lucide-vue-next';

import { useAuthStore, type UserAccount } from '../../stores/authStore.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { glassConfirm } from '../../services/glassDialog.ts';
import InfoHint from '../common/InfoHint.vue';
import type { Brand } from '../../types/editor.ts';

const props = defineProps<{
  dark: boolean;
  users: UserAccount[];
  brands: Brand[];
}>();

const emit = defineEmits<{
  (e: 'reset-password', user: UserAccount): void;
}>();

const authStore = useAuthStore();
const editorStore = useEditorStore();
const { pick, isId } = useI18n();

// Exact Campaign Hub ModularRulesEngine Design Token Classes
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

const scopeFilter = ref<'pending' | 'active'>('pending');
const searchQuery = ref('');
const selectedUserId = ref('');
const actionBusy = ref(false);

const draftRole = ref<'editor' | 'superadmin'>('editor');
const draftBrands = ref<string[]>([]);
const copiedEmail = ref(false);
let copiedEmailTimer: ReturnType<typeof setTimeout> | null = null;

onUnmounted(() => {
  if (copiedEmailTimer) clearTimeout(copiedEmailTimer);
});

const pendingUsers = computed(() =>
  props.users.filter(u => u.status === 'pending')
);

const activeUsers = computed(() =>
  props.users.filter(u => (!u.status || u.status === 'active') && u.role !== 'gate')
);

const filteredUsers = computed(() => {
  const pool = scopeFilter.value === 'pending' ? pendingUsers.value : activeUsers.value;
  const q = searchQuery.value.trim().toLowerCase();
  return pool
    .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
});

watch(
  filteredUsers,
  (list) => {
    if (list.length === 0) {
      selectedUserId.value = '';
      return;
    }
    if (!list.some(u => u.id === selectedUserId.value)) {
      selectedUserId.value = list[0].id;
    }
  },
  { immediate: true }
);

const selectedUser = computed(() =>
  filteredUsers.value.find(u => u.id === selectedUserId.value) || filteredUsers.value[0] || null
);

function suggestBrandsForUser(user: UserAccount): string[] {
  const norm = (v: string) => String(v || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const resolved: string[] = [];
  for (const raw of user.assignedBrands || []) {
    if (raw === 'all') return ['all'];
    const found = props.brands.find(b => norm(b.slug) === norm(raw) || norm(b.name) === norm(raw) || b.id === raw);
    if (found && !resolved.includes(found.slug)) {
      resolved.push(found.slug);
    }
  }
  if (resolved.length > 0) return resolved;
  return props.brands[0]?.slug ? [props.brands[0].slug] : ['all'];
}

function syncDraftFromSelected() {
  const u = selectedUser.value;
  if (!u) return;
  draftRole.value = u.role === 'superadmin' ? 'superadmin' : 'editor';
  draftBrands.value = u.status === 'pending'
    ? suggestBrandsForUser(u)
    : [...(u.assignedBrands || [])];
}

watch(
  selectedUser,
  () => {
    syncDraftFromSelected();
    copiedEmail.value = false;
  },
  { immediate: true }
);

const isAccessDirty = computed(() => {
  const u = selectedUser.value;
  if (!u || u.status === 'pending') return false;
  const origRole = u.role === 'superadmin' ? 'superadmin' : 'editor';
  if (draftRole.value !== origRole) return true;
  const a = [...(u.assignedBrands || [])].sort().join(',');
  const b = (draftRole.value === 'superadmin' ? ['all'] : [...draftBrands.value]).sort().join(',');
  return a !== b;
});

function toggleBrandPill(slug: string) {
  if (slug === 'all') {
    draftBrands.value = ['all'];
    return;
  }
  const next = draftBrands.value.filter(b => b !== 'all');
  const idx = next.indexOf(slug);
  if (idx >= 0) {
    if (next.length > 1) next.splice(idx, 1);
  } else {
    next.push(slug);
  }
  draftBrands.value = next;
}

function requestedBrandDisplay(u: UserAccount): string {
  const list = u.assignedBrands || [];
  if (list.length === 0) return pick('Not specified', 'Tidak ditentukan');
  return list
    .map(raw => {
      if (raw === 'all') return pick('All Brands', 'Semua Brand');
      const found = props.brands.find(b => b.slug === raw || b.id === raw || b.name.toLowerCase() === raw.toLowerCase());
      return found?.name || raw;
    })
    .join(', ');
}

function initialsOf(name: string): string {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] || '?').slice(0, 2).toUpperCase();
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return pick('Recently', 'Baru saja');
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return pick('Recently', 'Baru saja');
  return d.toLocaleDateString(isId.value ? 'id-ID' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

async function handleApprove(user: UserAccount) {
  const finalBrands = draftRole.value === 'superadmin' ? ['all'] : [...draftBrands.value];
  if (finalBrands.length === 0) return;
  actionBusy.value = true;
  try {
    const ok = await authStore.updateUser(user.id, {
      status: 'active',
      role: draftRole.value,
      assignedBrands: finalBrands
    });
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t approve {name}.', 'Gagal menyetujui {name}.', { name: user.name }));
      return;
    }
    editorStore.showToast(pick('{name} approved and granted Studio access.', '{name} disetujui dan mendapat akses Studio.', { name: user.name }));
  } finally {
    actionBusy.value = false;
  }
}

async function handleDecline(user: UserAccount) {
  const okConfirm = await glassConfirm({
    title: pick('Decline access request?', 'Tolak permintaan akses?'),
    message: pick('{name} ({email}) will not be granted Studio access.', '{name} ({email}) tidak akan mendapat akses Studio.', { name: user.name, email: user.email }),
    confirmLabel: pick('Decline Request', 'Tolak Permintaan'),
    danger: true
  });
  if (!okConfirm) return;
  actionBusy.value = true;
  try {
    const ok = await authStore.removeUser(user.id);
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t decline {name}.', 'Gagal menolak {name}.', { name: user.name }));
      return;
    }
    editorStore.showToast(pick('Access request declined.', 'Permintaan akses ditolak.'));
  } finally {
    actionBusy.value = false;
  }
}

async function handleSaveActiveAccess(user: UserAccount) {
  const finalBrands = draftRole.value === 'superadmin' ? ['all'] : [...draftBrands.value];
  if (finalBrands.length === 0) return;
  actionBusy.value = true;
  try {
    const ok = await authStore.updateUser(user.id, {
      role: draftRole.value,
      assignedBrands: finalBrands
    });
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t save changes for {name}.', 'Gagal menyimpan perubahan untuk {name}.', { name: user.name }));
      return;
    }
    editorStore.showToast(pick('Updated access for {name}.', 'Akses untuk {name} diperbarui.', { name: user.name }));
  } finally {
    actionBusy.value = false;
  }
}

async function handleRemoveAccount(user: UserAccount) {
  const okConfirm = await glassConfirm({
    title: pick('Remove account?', 'Hapus akun?'),
    message: pick('{name} ({email}) will lose access to 707 Studio immediately.', '{name} ({email}) akan langsung kehilangan akses ke 707 Studio.', { name: user.name, email: user.email }),
    confirmLabel: pick('Remove Account', 'Hapus Akun'),
    danger: true
  });
  if (!okConfirm) return;
  actionBusy.value = true;
  try {
    const ok = await authStore.removeUser(user.id);
    if (!ok) {
      await authStore.loadUsers();
      editorStore.showToast(pick('Couldn’t remove {name}.', 'Gagal menghapus {name}.', { name: user.name }));
      return;
    }
    editorStore.showToast(pick('Account removed.', 'Akun dihapus.'));
  } finally {
    actionBusy.value = false;
  }
}

async function copyEmail(email: string) {
  if (!email) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(email);
    } else {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    copiedEmail.value = true;
    if (copiedEmailTimer) clearTimeout(copiedEmailTimer);
    copiedEmailTimer = setTimeout(() => { copiedEmail.value = false; }, 1800);
    editorStore.showToast(pick('Email copied.', 'Email disalin.'));
  } catch {
    // ignore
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
