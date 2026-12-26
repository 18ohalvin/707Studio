<template>
  <div
    class="h-[100dvh] w-full font-sans tracking-normal flex flex-col overflow-hidden overscroll-none select-none transition-colors duration-200"
    :class="isDark ? 'bg-[#0b0b0d] text-white' : 'bg-[#f2f2f2] text-[#111111]'"
    data-name="Door Scanner"
  >
    <!-- Single Unified Apple Glass Top Bar -->
    <header
      class="w-full h-[52px] px-3.5 flex items-center justify-between gap-3 shrink-0 z-30 border-b-[0.5px] backdrop-blur-xl"
      :class="isDark ? 'bg-[#141416]/90 border-white/[0.09] text-white' : 'bg-[#f2f2f2]/90 border-black/[0.06] text-[#111111]'"
    >
      <div class="flex items-center gap-2.5 min-w-0">
        <router-link
          v-if="!isGate"
          :to="hubLink"
          class="size-[34px] rounded-full flex items-center justify-center shrink-0 transition-colors apple-press"
          :class="isDark ? 'bg-white/[0.07] hover:bg-white/[0.14] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#111111]'"
          :title="pick('Back to Campaign Hub', 'Kembali ke Campaign Hub')"
        >
          <ArrowLeft class="w-4 h-4" />
        </router-link>

        <div class="flex items-center gap-2 min-w-0">
          <span
            class="text-[14.5px] font-medium tracking-[-0.015em] truncate max-w-[44vw]"
            :title="selectedProject?.title || ''"
          >
            {{ selectedProject?.title || pick('Loading campaign…', 'Memuat campaign…') }}
          </span>
        </div>

        <!-- Unified Live + Today Pill -->
        <button
          v-if="loadError"
          type="button"
          @click="refresh()"
          class="flex items-center gap-1.5 px-2.5 h-[26px] rounded-full bg-rose-500/15 border border-rose-500/30 text-[11px] text-rose-500 font-medium cursor-pointer shrink-0"
          :title="pick('Could not refresh the list. Scans still save normally.', 'Daftar tamu gagal diperbarui. Hasil scan tetap tersimpan.')"
        >
          <AlertTriangle class="w-3 h-3" />
          <span>{{ pick('Offline · Retry', 'Offline · Coba Lagi') }}</span>
        </button>
        <div
          v-else
          class="hidden sm:inline-flex items-center gap-1.5 px-2.5 h-[26px] rounded-full text-[11px] shrink-0 border-[0.5px]"
          :class="isDark ? 'bg-white/[0.05] border-white/[0.10] text-white/75' : 'bg-white border-black/[0.08] text-[#52525b] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'"
        >
          <span class="size-1.5 rounded-full bg-[#0D72CB]" />
          <span class="tabular-nums font-medium">{{ todayFormatted }}</span>
        </div>
      </div>

      <div class="flex items-center gap-2.5 shrink-0 min-w-0">
        <!-- Gate Staff Operator Identity & Sign Out -->
        <template v-if="isGate">
          <div
            class="hidden md:flex items-center gap-1.5 text-[12px] truncate max-w-[200px]"
            :class="isDark ? 'text-white/55' : 'text-[#6e6e73]'"
            :title="pick('Active gate staff device', 'Perangkat staf pintu aktif')"
          >
            <span class="truncate">{{ operatorName }}</span>
          </div>
          <button
            type="button"
            @click="leave"
            class="px-3 h-[30px] rounded-full text-[11.5px] font-medium cursor-pointer border-[0.5px] transition-colors apple-press"
            :class="isDark ? 'border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-white' : 'border-black/12 bg-black/[0.04] hover:bg-black/[0.08] text-[#111111]'"
          >
            {{ pick('Sign Out', 'Keluar') }}
          </button>
        </template>

        <!-- Admin Profile Avatar when in live preview (!isGate) -->
        <div v-else-if="authStore.isAuthenticated" class="relative flex items-center">
          <button
            type="button"
            @click="showUserProfileModal = !showUserProfileModal"
            class="relative size-[30px] rounded-full shrink-0 flex items-center justify-center transition-colors duration-200 cursor-pointer apple-press"
            :class="isDark
              ? 'border border-white/20 bg-white text-black hover:bg-neutral-200'
              : 'border-[0.5px] border-black/10 hover:border-black/30 bg-[#111111] text-white'"
            :title="pick('User Profile', 'Profil Pengguna')"
          >
            <img
              v-if="authStore.currentUser?.avatarUrl"
              :src="authStore.currentUser.avatarUrl"
              alt=""
              class="w-full h-full rounded-full object-cover"
            />
            <span v-else class="text-[10.5px] font-medium tracking-tight select-none">{{ userInitials }}</span>
            <span
              class="absolute -bottom-0.5 -right-0.5 size-[7px] rounded-full bg-[#0D72CB] border"
              :class="isDark ? 'border-[#141416]' : 'border-white'"
            />
          </button>

          <UserProfileModal
            :is-open="showUserProfileModal"
            :dark="isDark"
            @close="showUserProfileModal = false"
            @open-analytics="router.push(hubLink)"
            @open-settings="router.push('/dev')"
            @open-projects="router.push('/?projects=1')"
            @open-whats-new="router.push('/?whatsnew=1')"
            @sign-out="handleSignOut"
          />
        </div>
      </div>
    </header>

    <main class="flex-1 min-h-0 w-full p-2.5 sm:p-3 relative">
      <DoorScanner
        v-if="selectedProject"
        :key="selectedProject.id"
        :rows="rows"
        :page-ids="pageIds"
        :operator="operatorName"
        :station-id="isGate ? String(authStore.currentUser?.id || '') : ''"
        :station-label="isGate ? String(authStore.currentUser?.deviceLabel || authStore.currentUser?.name || '') : ''"
        :assigned-mode="authStore.currentUser?.stationMode"
        :event-config="selectedProject.event_config || selectedProject.pages?.[0]?.page_settings?.eventConfig"
        :has-engraving-widget="hasEngravingWidget"
        :has-menu-catalog="hasMenuCatalog"
        :menu-item-images="menuItemImages"
        :vip-enabled="vipConfig.enabled"
        :vip-label="vipConfig.vipLabel"
        :dark="isDark"
        standalone
        @updated="mergeRows"
        @refresh="refresh"
        @toast="toast"
      />

      <div v-else class="h-full w-full flex items-center justify-center">
        <div
          class="size-6 border-2 rounded-full animate-spin"
          :class="isDark ? 'border-white/20 border-t-white' : 'border-black/15 border-t-black'"
        />
      </div>
    </main>

    <!-- Apple Floating Toast -->
    <Transition name="scanner-pop">
      <div
        v-if="toastMessage"
        class="fixed top-[62px] left-1/2 -translate-x-1/2 z-[60] bg-[#111111]/95 backdrop-blur-xl text-white rounded-full px-4 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.28)] border border-white/10 flex items-center gap-2.5 select-none max-w-[92vw]"
        role="status"
      >
        <div class="size-2 rounded-full bg-[#38BDF8] shrink-0" />
        <p class="font-sans text-[12.5px] font-medium tracking-normal">{{ toastMessage }}</p>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, AlertTriangle } from 'lucide-vue-next';
import { useAuthStore } from '../stores/authStore.ts';
import { useBrandStore } from '../stores/brandStore.ts';
import { useThemeStore } from '../stores/themeStore.ts';
import UserProfileModal from '../components/modals/UserProfileModal.vue';
import { useCampaignGuests } from '../components/hub/useCampaignGuests.ts';
import { getTodayDateStrings } from '../components/hub/hubUtils.ts';
import { extractCampaignVipConfig } from '../utils/vipAccess.ts';
import DoorScanner from '../components/hub/DoorScanner.vue';
import { glassConfirm } from '../services/glassDialog.ts';
import { logout } from '../services/apiClient.ts';
import { useI18n } from '../i18n/index.ts';

const router = useRouter();
const authStore = useAuthStore();
const brandStore = useBrandStore();
const themeStore = useThemeStore();
const { pick, isId } = useI18n();
const showUserProfileModal = ref(false);

const isDark = computed(() => themeStore.isDark);

const userInitials = computed(() => {
  if (authStore.isSuperAdmin) return 'SA';
  const name = authStore.currentUser?.name || brandStore.activeBrand?.name || '';
  if (!name) return '707';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

function handleSignOut() {
  showUserProfileModal.value = false;
  authStore.signOut();
  brandStore.setActiveBrand(null);
  router.push({ path: '/login', query: { from: 'signout' } });
}

const todayFormatted = computed(() => getTodayDateStrings().formattedShort);

const { rows, loadError, selectedProjectId, selectedProject, pageIds, refresh, mergeRows } = useCampaignGuests({ pollMs: 12000, requireProject: true, deltaPoll: true });

const vipConfig = computed(() => extractCampaignVipConfig(selectedProject.value?.pages, selectedProject.value?.widget_tree));

const hasEngravingWidget = computed(() => {
  const pages = selectedProject.value?.pages || [];
  const inPages = pages.some(p => (p?.widget_tree || []).some(w => !w.isHidden && w.type === 'EngravingOrder'));
  if (inPages) return true;
  return (selectedProject.value?.widget_tree || []).some(w => !w.isHidden && w.type === 'EngravingOrder');
});

const hasMenuCatalog = computed(() => {
  const pages = selectedProject.value?.pages || [];
  return pages.some(p => (p?.widget_tree || []).some(w => !w.isHidden && w.type === 'MenuCatalog' && w.props?.wishlistEnabled === true));
});

const menuItemImages = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {};
  const pages = selectedProject.value?.pages || [];
  for (const p of pages) {
    for (const w of p?.widget_tree || []) {
      if (w.type === 'MenuCatalog' && Array.isArray(w.props?.items)) {
        for (const item of w.props.items) {
          if (item?.id && item?.imageUrl) {
            map[item.id] = item.imageUrl;
          }
        }
      }
    }
  }
  return map;
});

/** Door security is tied to one campaign by the server; here it is simply fixed and the way out is signing out. */
const isGate = computed(() => authStore.currentUser?.role === 'gate');
if (isGate.value && authStore.currentUser?.assignedProject) selectedProjectId.value = authStore.currentUser.assignedProject;

async function leave() {
  const confirmed = await glassConfirm({
    title: pick('Sign out of Door Scanner?', 'Keluar dari Scanner Pintu?'),
    message: pick(
      'You’ll need the gate passkey to sign back in on this device.',
      'Kamu perlu passkey pintu lagi untuk masuk kembali di perangkat ini.'
    ),
    confirmLabel: pick('Sign Out', 'Keluar'),
    cancelLabel: pick('Cancel', 'Batal'),
    danger: true
  });
  if (!confirmed) return;
  await logout();
  authStore.signOut();
  router.replace({ path: '/login', query: { mode: 'gate', from: 'signout' } });
}

const operatorName = computed(() => {
  if (authStore.currentUser) {
    const parts = [authStore.currentUser.name];
    if (authStore.currentUser.deviceLabel) parts.push(authStore.currentUser.deviceLabel);
    return parts.join(' · ');
  }
  return isGate.value ? pick('Door Staff', 'Staf Pintu') : pick('Brand Admin', 'Admin Brand');
});
const hubLink = computed(() => ({ path: '/hub', query: selectedProject.value ? { project: selectedProject.value.id } : {} }));

watch(selectedProject, (project) => {
  if (project) {
    router.replace({ query: { project: project.id } });
  }
});

watch(isId, () => {
  document.title = pick('Door Scanner | 707 Design Studio', 'Scanner Pintu | 707 Design Studio');
});

const toastMessage = ref('');
let toastTimer: ReturnType<typeof setTimeout> | null = null;
function toast(msg: string) {
  toastMessage.value = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastMessage.value = ''), 2800);
}

onMounted(() => {
  document.title = pick('Door Scanner | 707 Design Studio', 'Scanner Pintu | 707 Design Studio');
  if (!selectedProjectId.value && !isGate.value) {
    router.replace('/hub');
  }
});

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer);
});
</script>

<style scoped>
.scanner-pop-enter-active, .scanner-pop-leave-active {
  transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.scanner-pop-enter-from, .scanner-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
