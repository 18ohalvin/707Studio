<template>
  <Teleport to="body">
  <div
    ref="panelRef"
    :style="popoverStyle"
    class="editor-glass-popover w-[360px] max-h-[70vh] flex flex-col rounded-[16px] apple-popover-box z-[90] font-sans overflow-hidden"
    :class="isDark ? 'is-dark' : ''"
    role="dialog"
    :aria-label="pick('Version History', 'Riwayat Versi')"
    @click.stop
  >
    <!-- Current state -->
    <div
      class="px-4 pt-4 pb-3 border-b-[0.5px] flex flex-col gap-2"
      :class="isDark ? 'border-white/[0.09]' : 'border-black/[0.07]'"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <p class="text-[13px] font-medium">{{ pick('Version History', 'Riwayat Versi') }}</p>
          <span
            class="px-2 py-[1px] rounded-full text-[10.5px] font-medium tabular-nums"
            :class="isDark ? 'bg-[#0D72CB]/20 text-[#7CC0F7]' : 'bg-[#0D72CB]/10 text-[#0D72CB]'"
          >
            {{ currentBuildVersion }}
          </span>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="size-6 rounded-full flex items-center justify-center cursor-pointer transition-colors"
          :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.15] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-black'"
          :title="pick('Close', 'Tutup')"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>
      <p class="text-[11.5px] leading-[16px]" :class="isDark ? 'text-[#a3a3a3]' : 'text-[#525252]'">
        <template v-if="isCurrentlyLive">
          <template v-if="isId">
            Pengunjung sedang melihat <span class="font-medium" :class="isDark ? 'text-white' : 'text-black'">versi {{ liveBuildVersion }}</span><template v-if="project?.published_at">, tayang {{ formatWhen(project.published_at) }}</template>.<template v-if="project?.has_unpublished_changes"> Perubahan terakhirmu ({{ currentBuildVersion }}) belum ikut tayang.</template>
          </template>
          <template v-else>
            Visitors currently see <span class="font-medium" :class="isDark ? 'text-white' : 'text-black'">live {{ liveBuildVersion }}</span><template v-if="project?.published_at">, published {{ formatWhen(project.published_at) }}</template>.<template v-if="project?.has_unpublished_changes"> Your latest edits ({{ currentBuildVersion }}) aren't live yet.</template>
          </template>
        </template>
        <template v-else-if="liveVersion > 0">{{ pick('Currently offline ({v}) — public link is paused, guest data stays safe.', 'Sedang nonaktif ({v}) — link publik ditutup, data tamu tetap aman.', { v: currentBuildVersion }) }}</template>
        <template v-else>{{ pick('Not live yet ({v}) — only you and the 707 admin can open this link.', 'Belum tayang ({v}) — baru kamu dan admin 707 yang bisa buka tautan ini.', { v: currentBuildVersion }) }}</template>
      </p>
      <div v-if="isCurrentlyLive" class="flex flex-wrap items-center gap-2 pt-1">
        <a
          :href="liveUrl"
          target="_blank"
          rel="noopener"
          class="h-[28px] px-2.5 rounded-full border-[0.5px] text-[11.5px] font-medium flex items-center gap-1.5 transition-colors"
          :class="isDark ? 'border-white/[0.16] hover:bg-white/[0.08] text-white' : 'border-black/[0.14] hover:bg-black/[0.05] text-black'"
        >
          <ExternalLink class="w-3 h-3" /> {{ pick('View live page', 'Lihat halaman tayang') }}
        </a>
        <button
          v-if="!editorStore.isReadOnlyViewer"
          type="button"
          :disabled="busy"
          @click="unpublish"
          class="h-[28px] px-2.5 rounded-full border-[0.5px] text-[11.5px] font-medium cursor-pointer disabled:opacity-50 flex items-center gap-1.5 transition-colors"
          :class="isDark ? 'border-white/[0.16] hover:bg-white/[0.08] text-white/80' : 'border-black/[0.14] hover:bg-black/[0.05] text-[#525252]'"
        >
          <EyeOff class="w-3 h-3" /> {{ pick('Take offline', 'Nonaktifkan') }}
        </button>
        <button
          v-if="project?.has_unpublished_changes && !editorStore.isReadOnlyViewer"
          type="button"
          :disabled="busy"
          @click="discard"
          class="h-[28px] px-2.5 rounded-full border-[0.5px] text-[11.5px] font-medium cursor-pointer disabled:opacity-50 flex items-center gap-1.5 transition-colors"
          :class="isDark ? 'border-red-400/30 text-red-300 hover:bg-red-500/15' : 'border-red-200 text-red-700 hover:bg-red-50'"
        >
          <Undo2 class="w-3 h-3" /> {{ pick('Discard draft edits', 'Batalkan perubahan draf') }}
        </button>
      </div>
    </div>

    <!-- Entries -->
    <div class="flex-1 overflow-y-auto px-2 py-2">
      <div v-if="loading" class="flex flex-col gap-2 p-2">
        <div
          v-for="i in 4"
          :key="i"
          class="h-[44px] rounded-[10px] animate-pulse"
          :class="isDark ? 'bg-white/[0.06]' : 'bg-black/[0.04]'"
        />
      </div>
      <p v-else-if="error" class="text-[12px] text-red-500 p-3">{{ error }}</p>
      <p v-else-if="!entries.length" class="text-[12px] p-3" :class="isDark ? 'text-[#a3a3a3]' : 'text-neutral-500'">
        {{ pick('No versions yet. Every submission, publish, and restore will appear here.', 'Belum ada riwayat versi. Setiap pengajuan, penayangan, dan pemulihan akan muncul di sini.') }}
      </p>
      <div
        v-for="entry in entries"
        v-else
        :key="entry.id"
        class="group flex items-start gap-3 px-2.5 py-2 rounded-[10px] transition-colors"
        :class="isDark ? 'hover:bg-white/[0.06]' : 'hover:bg-black/[0.04]'"
      >
        <div class="size-7 rounded-full flex items-center justify-center shrink-0 mt-0.5" :class="kindStyle(entry.kind).dot">
          <component :is="kindStyle(entry.kind).icon" class="w-3.5 h-3.5" />
        </div>
        <div class="flex flex-col min-w-0 flex-1">
          <p class="text-[12.5px] leading-[17px] flex items-center gap-1.5 flex-wrap">
            <span class="font-medium">{{ kindLabel(entry) }}</span>
            <span
              class="px-1.5 py-[0.5px] rounded-full text-[10px] font-medium tabular-nums"
              :class="isDark ? 'bg-white/[0.08] text-white/75' : 'bg-black/[0.05] text-neutral-600'"
            >
              {{ formatHistoryBuildVersion(entry) }}
            </span>
          </p>
          <p class="text-[11px] truncate" :class="isDark ? 'text-[#a3a3a3]' : 'text-neutral-500'">{{ entry.created_by || pick('Someone', 'Seseorang') }} · {{ formatWhen(entry.created_at) }}</p>
          <p v-if="entry.note" class="text-[11px] mt-0.5 whitespace-pre-line" :class="isDark ? 'text-[#d4d4d8]' : 'text-neutral-700'">“{{ entry.note }}”</p>
        </div>
        <button
          type="button"
          :disabled="busy"
          @click="restore(entry)"
          class="opacity-0 group-hover:opacity-100 focus:opacity-100 h-[26px] px-2.5 rounded-full border-[0.5px] text-[11px] font-medium cursor-pointer shrink-0 disabled:opacity-40 transition-all"
          :class="isDark ? 'border-white/20 hover:bg-white/10 text-white' : 'border-black/15 hover:bg-black/5 text-black'"
          :title="pick('Load this version into the editor. Visitors still see the live page until you publish again.', 'Muat versi ini ke editor. Pengunjung tetap melihat halaman tayang sampai kamu terbitkan lagi.')"
        >
          {{ pick('Restore', 'Pulihkan') }}
        </button>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { glassConfirm } from '../../services/glassDialog.ts';
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useAnchoredPopover, type PopoverPlacement } from '../common/anchoredPopover.ts';
import { X, ExternalLink, Undo2, Send, Rocket, CornerUpLeft, Trash2, History, EyeOff } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { formatBuildVersion, formatHistoryBuildVersion, formatLiveBuildVersion } from '../../utils/buildVersion.ts';
import type { ProjectHistoryEntry } from '../../types/editor.ts';

const props = withDefaults(defineProps<{
  anchor: HTMLElement | null;
  dark?: boolean;
  placement?: PopoverPlacement;
}>(), {
  dark: undefined,
  placement: 'bottom-right'
});
const emit = defineEmits<{ (e: 'close'): void }>();

const themeStore = useThemeStore();
const { pick, isId } = useI18n();
const isDark = computed(() => (typeof props.dark === 'boolean' ? props.dark : themeStore.isDark));

const panelRef = ref<HTMLElement | null>(null);
const anchorRef = computed(() => props.anchor);
const { style: popoverStyle, track } = useAnchoredPopover(anchorRef as any, 12, props.placement);

function handleOutside(e: MouseEvent) {
  const target = e.target as Node;
  if (panelRef.value?.contains(target) || props.anchor?.contains(target)) return;
  emit('close');
}

const editorStore = useEditorStore();
const entries = ref<ProjectHistoryEntry[]>([]);
const loading = ref(true);
const busy = ref(false);
const error = ref('');

const project = computed(() => editorStore.userProjects.find(p => p.id === editorStore.currentProjectId) || null);
const liveVersion = computed(() => Number(project.value?.live_version || 0));
const isCurrentlyLive = computed(() => ['approved', 'published'].includes(String(project.value?.status || '')));
const currentBuildVersion = computed(() => formatBuildVersion(project.value));
const liveBuildVersion = computed(() => formatLiveBuildVersion(project.value) || 'v1.0');
const liveUrl = computed(() => (project.value ? `/${project.value.brand_slug}/${project.value.slug}` : '/'));

async function load() {
  if (!editorStore.currentProjectId) return;
  loading.value = true;
  error.value = '';
  try {
    entries.value = await editorStore.fetchProjectHistory(editorStore.currentProjectId);
  } catch (err: any) {
    error.value = err?.message || pick('Could not load version history.', 'Gagal memuat riwayat versi.');
  } finally {
    loading.value = false;
  }
}

function kindLabel(entry: ProjectHistoryEntry): string {
  switch (entry.kind) {
    case 'published': return pick('Published live', 'Ditayangkan');
    case 'submitted': return Number(entry.live_version || 0) > 0
      ? pick('Update sent for review', 'Pembaruan diajukan untuk review')
      : pick('Sent for review', 'Diajukan untuk review');
    case 'declined': return pick('Changes requested', 'Perlu revisi');
    case 'discarded': return pick('Draft edits discarded', 'Perubahan draf dibatalkan');
    case 'unpublished': return pick('Taken offline', 'Dinonaktifkan');
    case 'restored': return entry.note || pick('Earlier version restored', 'Versi sebelumnya dipulihkan');
    default: return entry.kind;
  }
}

function kindStyle(kind: ProjectHistoryEntry['kind']) {
  if (isDark.value) {
    switch (kind) {
      case 'published': return { icon: Rocket, dot: 'bg-white text-black' };
      case 'submitted': return { icon: Send, dot: 'bg-amber-500/20 text-amber-300' };
      case 'declined': return { icon: CornerUpLeft, dot: 'bg-red-500/20 text-red-300' };
      case 'discarded': return { icon: Trash2, dot: 'bg-white/10 text-white/70' };
      case 'unpublished': return { icon: EyeOff, dot: 'bg-white/10 text-white/70' };
      default: return { icon: History, dot: 'bg-white/10 text-white/70' };
    }
  }
  switch (kind) {
    case 'published': return { icon: Rocket, dot: 'bg-black text-white' };
    case 'submitted': return { icon: Send, dot: 'bg-amber-100 text-amber-800' };
    case 'declined': return { icon: CornerUpLeft, dot: 'bg-red-50 text-red-700' };
    case 'discarded': return { icon: Trash2, dot: 'bg-neutral-100 text-neutral-600' };
    case 'unpublished': return { icon: EyeOff, dot: 'bg-neutral-100 text-neutral-600' };
    default: return { icon: History, dot: 'bg-neutral-100 text-neutral-600' };
  }
}

function formatWhen(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString(isId.value ? 'id-ID' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function restore(entry: ProjectHistoryEntry) {
  if (!(await glassConfirm({
    title: pick('Restore version #{rev}?', 'Pulihkan versi #{rev}?', { rev: entry.revision }),
    message: pick(
      'This version will load into the editor. Your current edits stay saved in history, and visitors keep seeing the live page until you publish.',
      'Versi ini akan dimuat ke editor. Perubahanmu saat ini tetap tersimpan di riwayat, dan pengunjung tetap melihat halaman tayang sampai kamu terbitkan lagi.'
    ),
    confirmLabel: pick('Restore', 'Pulihkan')
  }))) return;
  busy.value = true;
  const res = await editorStore.restoreProjectBuild(editorStore.currentProjectId, entry.id);
  busy.value = false;
  editorStore.showToast(
    res.ok
      ? pick('Version #{rev} loaded into the editor.', 'Versi #{rev} dimuat ke editor.', { rev: entry.revision })
      : pick('Could not restore: {err}', 'Gagal memulihkan: {err}', { err: res.error || '' })
  );
  if (res.ok) load();
}

async function discard() {
  if (!(await glassConfirm({
    title: pick('Discard unpublished edits?', 'Batalkan perubahan yang belum tayang?'),
    message: pick(
      'All edits made since the last publish will be cleared from the editor. They stay in history, so you can always restore them later.',
      'Semua perubahan sejak penayangan terakhir akan dihapus dari editor. Semuanya tetap tersimpan di riwayat dan bisa dipulihkan kapan saja.'
    ),
    confirmLabel: pick('Discard', 'Batalkan'),
    danger: true
  }))) return;
  busy.value = true;
  const res = await editorStore.transitionProject(editorStore.currentProjectId, 'discard');
  busy.value = false;
  editorStore.showToast(
    res.ok
      ? pick('Reverted to the live version.', 'Kembali ke versi yang sedang tayang.')
      : pick('Could not discard: {err}', 'Gagal membatalkan: {err}', { err: res.error || '' })
  );
  if (res.ok) load();
}

async function unpublish() {
  if (!(await glassConfirm({
    title: pick('Take campaign offline?', 'Nonaktifkan kampanye?'),
    message: pick(
      'The public link will stop accepting visitors, while all guest lists, check-ins, and version history stay safe. You can republish anytime.',
      'Link publik akan berhenti dibuka pengunjung, sedangkan semua daftar tamu, check-in, dan riwayat tetap aman. Kamu bisa tayangkan lagi kapan saja.'
    ),
    confirmLabel: pick('Take Offline', 'Nonaktifkan'),
    danger: true
  }))) return;
  busy.value = true;
  const res = await editorStore.transitionProject(editorStore.currentProjectId, 'unpublish');
  busy.value = false;
  editorStore.showToast(
    res.ok
      ? pick('Campaign taken offline.', 'Kampanye dinonaktifkan.')
      : pick('Could not take offline: {err}', 'Gagal menonaktifkan: {err}', { err: res.error || '' })
  );
  if (res.ok) load();
}

onMounted(() => {
  track(true);
  load();
  document.addEventListener('mousedown', handleOutside);
});
onUnmounted(() => document.removeEventListener('mousedown', handleOutside));
defineExpose({ reload: load });
</script>
