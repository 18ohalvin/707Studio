<template>
  <Teleport to="body">
    <Transition name="apple-dock-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[110] studio-glass-scrim flex items-center justify-center p-4 select-none font-sans"
        @click.self="emit('close')"
        role="dialog"
        aria-modal="true"
        :aria-label="pick('Share Campaign', 'Bagikan Campaign')"
      >
        <div
          class="studio-glass-modal w-full max-w-[468px] flex flex-col overflow-hidden animate-apple-pop"
          :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
          @keydown.esc="emit('close')"
        >
          <!-- Modal Header (707 AI APP Share Window Parity) -->
          <div
            class="px-6 pt-5 pb-4 border-b-[0.5px] flex items-start justify-between gap-3"
            :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
          >
            <div class="min-w-0 flex flex-col gap-1">
              <div class="flex items-center gap-2 flex-wrap">
                <h3
                  class="text-[15.5px] font-medium tracking-[-0.015em]"
                  :class="isDark ? 'text-white' : 'text-[#111111]'"
                >
                  {{ pick('Share Campaign', 'Bagikan Campaign') }}
                </h3>
                <span
                  class="inline-flex items-center h-[21px] px-2.5 rounded-full text-[10.5px] font-medium border-[0.5px]"
                  :class="isDark
                    ? 'bg-white/[0.08] border-white/[0.10] text-white/75'
                    : 'bg-black/[0.05] border-black/[0.08] text-black/65'"
                >
                  {{ brandDisplayName }}
                </span>
                <span
                  class="inline-flex items-center h-[21px] px-2 rounded-full text-[10px] font-mono border-[0.5px]"
                  :class="isDark
                    ? 'bg-white/[0.05] border-white/[0.08] text-white/55'
                    : 'bg-black/[0.035] border-black/[0.07] text-black/50'"
                >
                  {{ totalMemberCount }} / {{ MAX_COLLABORATORS }}
                </span>
              </div>
              <p
                class="text-[12px] font-normal truncate"
                :class="isDark ? 'text-white/[0.50]' : 'text-black/[0.50]'"
              >
                {{ project?.title || editorStore.projectTitle }}
              </p>
            </div>

            <button
              type="button"
              @click="emit('close')"
              class="editor-drawer-close shrink-0"
              :class="isDark ? 'is-dark' : ''"
              :title="pick('Close', 'Tutup')"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Invite Bar (Project Owner & Superadmin Only) -->
          <div
            v-if="canManage"
            class="px-6 pt-4 pb-3 flex flex-col gap-2.5"
          >
            <div class="flex items-center gap-2">
              <div class="relative flex-1 min-w-0">
                <input
                  ref="searchInputRef"
                  v-model="inviteQuery"
                  type="text"
                  :placeholder="pick('Invite a {brand} teammate…', 'Undang tim {brand}…', { brand: brandDisplayName })"
                  autocomplete="off"
                  @focus="showSuggestions = true"
                  @keydown.enter.prevent="inviteTopMatch"
                  class="w-full h-[38px] px-3.5 rounded-full border-[0.5px] text-[12.5px] focus:outline-none transition-all"
                  :class="isDark
                    ? 'bg-white/[0.06] border-white/[0.10] focus:border-white/30 text-white placeholder:text-white/[0.38]'
                    : 'bg-white/80 border-black/[0.10] focus:border-black/35 text-[#111111] placeholder:text-black/[0.38]'"
                />

                <!-- Same-Brand Teammate Suggestions Dropdown -->
                <div
                  v-if="showSuggestions && filteredSuggestions.length > 0"
                  class="editor-glass-popover absolute left-0 right-0 top-[44px] z-50 rounded-[14px] py-1.5 max-h-[196px] overflow-y-auto no-scrollbar"
                  :class="isDark ? 'is-dark' : ''"
                >
                  <button
                    v-for="u in filteredSuggestions"
                    :key="u.userId"
                    type="button"
                    @mousedown.prevent="selectAndInvite(u)"
                    class="w-full px-3 py-2 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer"
                    :class="isDark ? 'hover:bg-white/[0.08]' : 'hover:bg-black/[0.045]'"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <div
                        class="size-[26px] rounded-full flex items-center justify-center text-[10px] font-medium shrink-0"
                        :class="isDark ? 'bg-white/[0.14] text-white' : 'bg-black/[0.08] text-[#111111]'"
                      >
                        {{ u.initials }}
                      </div>
                      <div class="flex flex-col min-w-0">
                        <span class="text-[12.5px] font-medium truncate">{{ u.name }}</span>
                        <span class="text-[10.5px] opacity-55 truncate">{{ u.email }}</span>
                      </div>
                    </div>
                    <span
                      v-if="(u.assignedBrands || []).length > 1 || (u.assignedBrands || []).includes('all')"
                      class="text-[9.5px] px-1.5 py-0.5 rounded-full border-[0.5px] shrink-0"
                      :class="isDark
                        ? 'bg-white/[0.07] border-white/[0.10] text-white/65'
                        : 'bg-black/[0.04] border-black/[0.08] text-black/55'"
                    >
                      {{ pick('Multi-brand', 'Lintas brand') }}
                    </span>
                  </button>
                </div>
              </div>

              <!-- Role Pill Picker for New Invite (Soft Apple Segmented Track — No Harsh Outline) -->
              <div
                class="inline-flex items-center p-[3px] rounded-full border-[0.5px] h-[38px] shrink-0"
                :class="isDark ? 'bg-white/[0.07] border-white/[0.10]' : 'bg-black/[0.05] border-black/[0.08]'"
              >
                <button
                  type="button"
                  @click="inviteRole = 'editor'"
                  class="h-[31px] px-3 rounded-full text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="inviteRole === 'editor'
                    ? (isDark ? 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.35)]' : 'bg-[#111111] text-white shadow-[0_1px_3px_rgba(0,0,0,0.18)]')
                    : (isDark ? 'text-white/55 hover:text-white' : 'text-black/55 hover:text-black')"
                >
                  {{ pick('Can Edit', 'Bisa Edit') }}
                </button>
                <button
                  type="button"
                  @click="inviteRole = 'viewer'"
                  class="h-[31px] px-3 rounded-full text-[11.5px] font-medium transition-all cursor-pointer"
                  :class="inviteRole === 'viewer'
                    ? (isDark ? 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.35)]' : 'bg-[#111111] text-white shadow-[0_1px_3px_rgba(0,0,0,0.18)]')
                    : (isDark ? 'text-white/55 hover:text-white' : 'text-black/55 hover:text-black')"
                >
                  {{ pick('Can View', 'Hanya Lihat') }}
                </button>
              </div>
            </div>

            <!-- Role Hint & Inline Feedback -->
            <p
              v-if="errorMessage"
              class="text-[11.5px] text-red-500 px-1 flex items-center gap-1.5"
            >
              <AlertCircle class="w-3.5 h-3.5 shrink-0" />
              <span>{{ errorMessage }}</span>
            </p>
            <p
              v-else-if="!loadingEligible && eligibleUninvited.length === 0"
              class="text-[11px] px-1 leading-relaxed"
              :class="isDark ? 'text-white/[0.45]' : 'text-black/[0.48]'"
            >
              {{ pick('Only active team accounts under', 'Hanya akun tim aktif di bawah') }}
              <strong class="font-medium" :class="isDark ? 'text-white/75' : 'text-black/75'">{{ brandDisplayName }}</strong>
              {{ pick('can be invited. Ask a Superadmin if someone needs access across multiple brands.', 'yang bisa diundang. Minta Superadmin untuk membuka akses lintas brand jika dibutuhkan.') }}
            </p>
            <p
              v-else
              class="text-[11px] px-1"
              :class="isDark ? 'text-white/[0.45]' : 'text-black/[0.48]'"
            >
              {{ inviteRole === 'editor'
                ? pick('Can Edit: Edit pages live, manage Campaign Hub, and view guest lists', 'Bisa Edit: Edit halaman langsung, kelola Campaign Hub, dan lihat daftar tamu')
                : pick('Can View: View pages in read-only mode, plus Campaign Hub and guest lists', 'Hanya Lihat: Lihat halaman tanpa mengedit, plus akses Campaign Hub dan daftar tamu') }}
            </p>
          </div>

          <!-- Members List -->
          <div
            class="px-6 py-3 flex flex-col gap-2 max-h-[260px] overflow-y-auto no-scrollbar"
            @click="showSuggestions = false"
          >
            <!-- Owner Row -->
            <div
              class="flex items-center justify-between gap-3 px-3 py-2.5 rounded-[14px] border-[0.5px]"
              :class="isDark ? 'bg-white/[0.045] border-white/[0.08]' : 'bg-black/[0.025] border-black/[0.07]'"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <div
                  class="size-[30px] rounded-full flex items-center justify-center text-[11px] font-medium shrink-0 relative"
                  :class="isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'"
                >
                  {{ ownerInitials }}
                  <span
                    class="absolute -bottom-0.5 -right-0.5 size-[8px] rounded-full bg-moss-500 border-[1.5px]"
                    :class="isDark ? 'border-[#1a1a1a]' : 'border-white'"
                  />
                </div>
                <div class="flex flex-col min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[12.5px] font-medium truncate">{{ ownerDisplayName }}</span>
                    <span
                      v-if="isCurrentUserOwner"
                      class="text-[10px] opacity-50"
                    >{{ pick('(You)', '(Kamu)') }}</span>
                  </div>
                  <span class="text-[11px] opacity-50 truncate">{{ project?.owner_email || pick('Campaign Owner', 'Pemilik Campaign') }}</span>
                </div>
              </div>
              <span
                class="h-[24px] px-2.5 rounded-full inline-flex items-center text-[11px] font-medium border-[0.5px] shrink-0"
                :class="isDark
                  ? 'bg-white/[0.08] border-white/[0.10] text-white/80'
                  : 'bg-black/[0.05] border-black/[0.08] text-black/70'"
              >
                {{ pick('Owner', 'Pemilik') }}
              </span>
            </div>

            <!-- Invited Collaborator Rows -->
            <div
              v-for="member in localCollaborators"
              :key="member.userId"
              class="flex items-center justify-between gap-3 px-3 py-2.5 rounded-[14px] border-[0.5px] transition-colors"
              :class="isDark ? 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.055]' : 'bg-white/60 border-black/[0.07] hover:bg-white/85'"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <div
                  class="size-[30px] rounded-full flex items-center justify-center text-[11px] font-medium shrink-0 relative"
                  :class="isDark ? 'bg-white/[0.14] text-white' : 'bg-black/[0.08] text-[#111111]'"
                >
                  <img
                    v-if="member.avatarUrl"
                    :src="member.avatarUrl"
                    :alt="member.name"
                    class="w-full h-full rounded-full object-cover"
                  />
                  <template v-else>{{ member.initials || member.name.slice(0, 2).toUpperCase() }}</template>
                  <span
                    v-if="isPeerOnline(member.userId)"
                    class="absolute -bottom-0.5 -right-0.5 size-[8px] rounded-full bg-moss-500 border-[1.5px]"
                    :class="isDark ? 'border-[#1a1a1a]' : 'border-white'"
                    :title="pick('Online now', 'Sedang online')"
                  />
                </div>
                <div class="flex flex-col min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[12.5px] font-medium truncate">{{ member.name }}</span>
                    <span
                      v-if="isPeerOnline(member.userId)"
                      class="text-[9.5px] font-medium text-moss-500 shrink-0"
                    >{{ pick('Online', 'Online') }}</span>
                  </div>
                  <span class="text-[11px] opacity-50 truncate">{{ member.email }}</span>
                </div>
              </div>

              <!-- Owner Controls: Role Switcher + Remove -->
              <div v-if="canManage" class="flex items-center gap-1.5 shrink-0">
                <div
                  class="inline-flex items-center p-[2px] rounded-full border-[0.5px]"
                  :class="isDark ? 'bg-white/[0.06] border-white/[0.10]' : 'bg-black/[0.04] border-black/[0.08]'"
                >
                  <button
                    type="button"
                    :disabled="isSaving"
                    @click="changeRole(member.userId, 'editor')"
                    class="h-[24px] px-2.5 rounded-full text-[10.5px] font-medium transition-all cursor-pointer"
                    :class="member.role === 'editor'
                      ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
                      : (isDark ? 'text-white/50 hover:text-white' : 'text-black/50 hover:text-black')"
                  >
                    {{ pick('Can Edit', 'Bisa Edit') }}
                  </button>
                  <button
                    type="button"
                    :disabled="isSaving"
                    @click="changeRole(member.userId, 'viewer')"
                    class="h-[24px] px-2.5 rounded-full text-[10.5px] font-medium transition-all cursor-pointer"
                    :class="member.role === 'viewer'
                      ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
                      : (isDark ? 'text-white/50 hover:text-white' : 'text-black/50 hover:text-black')"
                  >
                    {{ pick('Can View', 'Hanya Lihat') }}
                  </button>
                </div>

                <button
                  type="button"
                  :disabled="isSaving"
                  @click="removeCollaborator(member.userId)"
                  class="size-[26px] rounded-full flex items-center justify-center transition-colors cursor-pointer"
                  :class="isDark
                    ? 'text-white/40 hover:text-red-400 hover:bg-red-500/15'
                    : 'text-black/40 hover:text-red-600 hover:bg-red-500/10'"
                  :title="pick('Remove access', 'Cabut akses')"
                >
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>

              <!-- Read-Only Role Pill for Non-Owners -->
              <span
                v-else
                class="h-[24px] px-2.5 rounded-full inline-flex items-center text-[11px] font-medium border-[0.5px] shrink-0"
                :class="isDark
                  ? 'bg-white/[0.06] border-white/[0.10] text-white/70'
                  : 'bg-black/[0.04] border-black/[0.08] text-black/65'"
              >
                {{ member.role === 'editor' ? pick('Can Edit', 'Bisa Edit') : pick('Can View', 'Hanya Lihat') }}
              </span>
            </div>
          </div>

          <!-- Modal Footer (Invite-Only Policy + Copy Editor Link) -->
          <div
            class="px-6 py-4 border-t-[0.5px] flex items-center justify-between gap-3"
            :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
          >
            <div class="flex items-center gap-1.5 min-w-0">
              <Lock class="w-3.5 h-3.5 shrink-0 opacity-55" />
              <span
                class="text-[11.5px] truncate"
                :class="isDark ? 'text-white/55' : 'text-black/55'"
              >
                {{ pick('Only invited {brand} teammates can open this campaign', 'Hanya tim {brand} yang diundang yang bisa membuka campaign ini', { brand: brandDisplayName }) }}
              </span>
            </div>

            <button
              type="button"
              @click="copyEditorLink"
              class="apple-glass-btn h-[32px] px-3.5 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Check v-if="copied" class="w-3.5 h-3.5 text-moss-500" />
              <Link2 v-else class="w-3.5 h-3.5 opacity-70" />
              <span>{{ copied ? pick('Copied', 'Tersalin') : pick('Copy Link', 'Salin Tautan') }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { X, Check, Link2, Lock, AlertCircle } from 'lucide-vue-next';
import { useEditorStore } from '../../../stores/editorStore.ts';
import { useAuthStore } from '../../../stores/authStore.ts';
import { useBrandStore } from '../../../stores/brandStore.ts';
import { usePresenceStore } from '../../../stores/presenceStore.ts';
import { useThemeStore } from '../../../stores/themeStore.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { ProjectCollaborator, ProjectCollaboratorRole } from '../../../types/editor.ts';

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const MAX_COLLABORATORS = 8;

const editorStore = useEditorStore();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const presenceStore = usePresenceStore();
const themeStore = useThemeStore();
const { pick } = useI18n();

const isDark = computed(() => themeStore.isDark);
const project = computed(() => editorStore.currentProject);
const canManage = computed(() => editorStore.isProjectOwner || authStore.isSuperAdmin);

const brandDisplayName = computed(() => {
  const slug = project.value?.brand_slug || brandStore.activeBrand?.slug || 'atmos';
  const found = brandStore.brands.find(b => b.slug.toLowerCase() === slug.toLowerCase());
  return found?.name || slug.toUpperCase();
});

const ownerDisplayName = computed(() => {
  return project.value?.created_by || project.value?.owner_email || authStore.currentUser?.name || pick('Owner', 'Pemilik');
});

const ownerInitials = computed(() => {
  const parts = ownerDisplayName.value.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  return ownerDisplayName.value.slice(0, 2).toUpperCase();
});

const isCurrentUserOwner = computed(() => {
  const u = authStore.currentUser;
  if (!u || !project.value) return false;
  return (
    (Boolean(project.value.owner_id) && project.value.owner_id === u.id) ||
    (Boolean(project.value.owner_email) && (project.value.owner_email || '').toLowerCase() === (u.email || '').toLowerCase())
  );
});

interface EligibleUser {
  userId: string;
  name: string;
  email: string;
  initials: string;
  avatarUrl?: string;
  role: string;
  assignedBrands: string[];
}

const eligibleUsers = ref<EligibleUser[]>([]);
const loadingEligible = ref(false);
const localCollaborators = ref<ProjectCollaborator[]>([]);
const inviteQuery = ref('');
const inviteRole = ref<ProjectCollaboratorRole>('editor');
const showSuggestions = ref(false);
const isSaving = ref(false);
const errorMessage = ref('');
const copied = ref(false);
const searchInputRef = ref<HTMLInputElement | null>(null);

const totalMemberCount = computed(() => 1 + localCollaborators.value.length);

const eligibleUninvited = computed(() => {
  const invitedIds = new Set(localCollaborators.value.map(c => c.userId));
  const invitedEmails = new Set(localCollaborators.value.map(c => c.email.toLowerCase()));
  return eligibleUsers.value.filter(u => !invitedIds.has(u.userId) && !invitedEmails.has(u.email.toLowerCase()));
});

const filteredSuggestions = computed(() => {
  const q = inviteQuery.value.trim().toLowerCase();
  if (!q) return eligibleUninvited.value.slice(0, 8);
  return eligibleUninvited.value
    .filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    .slice(0, 8);
});

function isPeerOnline(userId: string): boolean {
  return presenceStore.onlineCollaborators.some(p => p.userId === userId);
}

async function loadData() {
  if (!project.value?.id) return;
  localCollaborators.value = JSON.parse(JSON.stringify(project.value.collaborators || []));
  errorMessage.value = '';
  loadingEligible.value = true;
  eligibleUsers.value = await editorStore.fetchEligibleCollaborators(project.value.id);
  loadingEligible.value = false;
}

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      inviteQuery.value = '';
      showSuggestions.value = false;
      loadData();
    }
  }
);

watch(
  () => project.value?.collaborators,
  (next) => {
    if (props.isOpen && Array.isArray(next)) {
      localCollaborators.value = JSON.parse(JSON.stringify(next));
    }
  },
  { deep: true }
);

async function persistCollaborators(nextList: ProjectCollaborator[]) {
  if (!project.value?.id) return;
  isSaving.value = true;
  errorMessage.value = '';
  const res = await editorStore.updateProjectCollaborators(project.value.id, nextList, 'invite_only');
  isSaving.value = false;
  if (!res.ok) {
    errorMessage.value = res.error || pick('Could not update team access right now.', 'Belum bisa memperbarui akses tim saat ini.');
    // Revert to server truth
    localCollaborators.value = JSON.parse(JSON.stringify(project.value.collaborators || []));
    return;
  }
  localCollaborators.value = JSON.parse(JSON.stringify(res.data?.collaborators || nextList));
}

async function selectAndInvite(user: EligibleUser) {
  if (totalMemberCount.value >= MAX_COLLABORATORS) {
    errorMessage.value = pick('You can add up to {max} teammates per campaign.', 'Maksimal {max} anggota per campaign.', {
      max: MAX_COLLABORATORS
    });
    return;
  }
  const next: ProjectCollaborator[] = [
    ...localCollaborators.value,
    {
      userId: user.userId,
      email: user.email,
      name: user.name,
      initials: user.initials,
      avatarUrl: user.avatarUrl || '',
      role: inviteRole.value,
      invitedAt: new Date().toISOString(),
      invitedBy: authStore.currentUser?.email || 'owner'
    }
  ];
  inviteQuery.value = '';
  showSuggestions.value = false;
  await persistCollaborators(next);
  if (!errorMessage.value) {
    editorStore.showToast(
      pick('Invited {name} ({role}).', '{name} berhasil diundang ({role}).', {
        name: user.name,
        role: inviteRole.value === 'editor' ? pick('Can Edit', 'Bisa Edit') : pick('Can View', 'Hanya Lihat')
      })
    );
  }
}

async function inviteTopMatch() {
  if (filteredSuggestions.value.length > 0) {
    await selectAndInvite(filteredSuggestions.value[0]);
  }
}

async function changeRole(userId: string, role: ProjectCollaboratorRole) {
  const next = localCollaborators.value.map(c => (c.userId === userId ? { ...c, role } : c));
  await persistCollaborators(next);
}

async function removeCollaborator(userId: string) {
  const removed = localCollaborators.value.find(c => c.userId === userId);
  const next = localCollaborators.value.filter(c => c.userId !== userId);
  await persistCollaborators(next);
  if (!errorMessage.value && removed) {
    editorStore.showToast(
      pick('Removed {name} from this campaign.', '{name} dihapus dari campaign ini.', {
        name: removed.name
      })
    );
  }
}

async function copyEditorLink() {
  if (!project.value) return;
  const url = `${window.location.origin}/editor/${encodeURIComponent(project.value.brand_slug || 'atmos')}/${encodeURIComponent(project.value.id)}`;
  try {
    await navigator.clipboard.writeText(url);
    copied.value = true;
    setTimeout(() => { copied.value = false; }, 1800);
  } catch {
    editorStore.showToast(url);
  }
}
</script>
