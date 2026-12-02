<template>
  <Transition name="apple-dock-fade">
    <aside
      v-if="editorStore.isCommentsPanelOpen"
      class="studio-glass-modal fixed right-[14px] top-[62px] bottom-[74px] w-[320px] z-[75] flex flex-col overflow-hidden font-sans select-none animate-apple-slide-left"
      :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
      @click.stop
    >
      <!-- Drawer Header -->
      <div
        class="px-4 py-3.5 border-b-[0.5px] flex items-center justify-between gap-2 shrink-0"
        :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
      >
        <div class="flex items-center gap-2">
          <MessageCircle class="w-4 h-4 opacity-75 stroke-[1.75]" />
          <h3 class="text-[14px] font-medium tracking-[-0.01em]">{{ pick('Comments', 'Komentar') }}</h3>
          <span
            class="h-[18px] px-1.5 rounded-full text-[10px] font-mono inline-flex items-center"
            :class="isDark ? 'bg-white/[0.08] text-white/70' : 'bg-black/[0.05] text-black/65'"
          >
            {{ editorStore.openCommentCount }}
          </span>
        </div>

        <button
          type="button"
          @click="editorStore.toggleCommentMode(false)"
          class="editor-drawer-close"
          :class="isDark ? 'is-dark' : ''"
          :title="pick('Close comments (Esc)', 'Tutup komentar (Esc)')"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- Filter Tabs & Show Pins Toggle -->
      <div
        class="px-4 py-3 border-b-[0.5px] flex flex-col gap-3 shrink-0"
        :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
      >
        <div
          class="inline-flex items-center p-[3px] rounded-full border-[0.5px] w-full"
          :class="isDark ? 'bg-white/[0.06] border-white/[0.10]' : 'bg-black/[0.045] border-black/[0.08]'"
        >
          <button
            type="button"
            @click="filter = 'open'"
            class="flex-1 h-[28px] rounded-full text-[11.5px] font-medium transition-all cursor-pointer"
            :class="filter === 'open'
              ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
              : (isDark ? 'text-white/55 hover:text-white' : 'text-black/55 hover:text-black')"
          >
            {{ pick('Open ({n})', 'Aktif ({n})', { n: openThreads.length }) }}
          </button>
          <button
            type="button"
            @click="filter = 'resolved'"
            class="flex-1 h-[28px] rounded-full text-[11.5px] font-medium transition-all cursor-pointer"
            :class="filter === 'resolved'
              ? (isDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white')
              : (isDark ? 'text-white/55 hover:text-white' : 'text-black/55 hover:text-black')"
          >
            {{ pick('Resolved ({n})', 'Selesai ({n})', { n: resolvedThreads.length }) }}
          </button>
        </div>

        <div class="flex items-center justify-between gap-2">
          <span class="text-[12px] opacity-75">{{ pick('Show pins on page', 'Tampilkan pin di halaman') }}</span>
          <button
            type="button"
            role="switch"
            :aria-checked="editorStore.showCommentPins"
            @click="editorStore.showCommentPins = !editorStore.showCommentPins"
            class="apple-glass-switch h-[22px] w-[40px] focus:outline-none"
            :class="{ 'is-on': editorStore.showCommentPins }"
          >
            <span
              class="apple-glass-switch-thumb h-[17px] w-[17px]"
              :class="editorStore.showCommentPins ? 'translate-x-[18px]' : 'translate-x-0'"
            />
          </button>
        </div>
      </div>

      <!-- Thread List -->
      <div class="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-2 no-scrollbar">
        <button
          v-for="thread in visibleThreads"
          :key="thread.id"
          type="button"
          @click="handleSelectThread(thread)"
          class="w-full text-left p-3 rounded-[14px] border-[0.5px] transition-all cursor-pointer flex flex-col gap-1.5"
          :class="[
            editorStore.activeCommentThreadId === thread.id
              ? (isDark ? 'bg-[#0D72CB]/18 border-[#0D72CB]/55' : 'bg-[#0D72CB]/[0.08] border-[#0D72CB]/45')
              : (isDark ? 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.07]' : 'bg-black/[0.025] border-black/[0.07] hover:bg-black/[0.05]')
          ]"
        >
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span
                class="size-[22px] rounded-full overflow-hidden flex items-center justify-center text-[9.5px] font-semibold text-white shrink-0"
                :style="{ backgroundColor: thread.authorColor || '#0D72CB' }"
              >
                <img
                  v-if="authorAvatar(thread.authorId, thread.authorEmail)"
                  :src="authorAvatar(thread.authorId, thread.authorEmail)"
                  :alt="thread.authorName"
                  class="w-full h-full object-cover"
                />
                <template v-else>{{ thread.authorInitials }}</template>
              </span>
              <span class="text-[12px] font-medium truncate">{{ thread.authorName }}</span>
            </div>
            <span class="text-[10px] opacity-45 shrink-0">{{ formatRelativeTime(thread.updatedAt || thread.createdAt) }}</span>
          </div>

          <p class="text-[12px] leading-[17px] opacity-85 line-clamp-2">
            <template v-for="(seg, sIdx) in splitMentionSegments(thread.body, knownHandles)" :key="sIdx">
              <span
                v-if="seg.isMention"
                class="inline-block px-1 rounded-[5px] font-medium"
                :class="isDark ? 'bg-[#38BDF8]/18 text-[#7dd3fc]' : 'bg-[#0D72CB]/14 text-[#0D72CB]'"
              >{{ seg.text }}</span>
              <template v-else>{{ seg.text }}</template>
            </template>
          </p>

          <div class="flex items-center justify-between gap-2 pt-0.5">
            <span
              class="text-[10px] px-2 py-0.5 rounded-full truncate max-w-[190px]"
              :class="isDark ? 'bg-white/[0.07] text-white/65' : 'bg-black/[0.05] text-black/60'"
            >
              {{ pick('Page {n}', 'Halaman {n}', { n: thread.pageIndex + 1 }) }}<template v-if="thread.widgetLabel"> · {{ thread.widgetLabel }}</template>
            </span>
            <span
              v-if="thread.replies.length > 0"
              class="text-[10px] opacity-55 shrink-0"
            >
              {{ thread.replies.length === 1 ? pick('1 reply', '1 balasan') : pick('{n} replies', '{n} balasan', { n: thread.replies.length }) }}
            </span>
          </div>
        </button>

        <!-- Empty State -->
        <div
          v-if="visibleThreads.length === 0"
          class="flex-1 flex flex-col items-center justify-center text-center px-4 py-10 gap-2.5 opacity-60"
        >
          <MessageCircle class="w-7 h-7 stroke-[1.4]" />
          <p class="text-[12.5px] font-medium">
            {{ filter === 'open' ? pick('No open comments yet', 'Belum ada komentar aktif') : pick('No resolved comments yet', 'Belum ada komentar selesai') }}
          </p>
          <p class="text-[11px] leading-relaxed opacity-75">
            <template v-if="isId">
              Klik bagian mana saja di halaman untuk meninggalkan catatan, atau ketik <span class="font-medium">@Superadmin</span> untuk menghubungi tim 707.
            </template>
            <template v-else>
              Click any part of the page to leave a note, or type <span class="font-medium">@Superadmin</span> to notify the 707 team.
            </template>
          </p>
          <button
            v-if="filter === 'open' && !editorStore.isCommentMode"
            type="button"
            @click="editorStore.toggleCommentMode(true)"
            class="mt-1 h-[30px] px-3.5 rounded-full bg-[#0D72CB] text-white text-[11.5px] font-medium cursor-pointer apple-press"
          >
            {{ pick('Add a comment', 'Tulis komentar') }}
          </button>
        </div>
      </div>
    </aside>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { MessageCircle, X } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { splitMentionSegments } from '../../utils/commentMentions.ts';
import type { CanvasCommentThread } from '../../types/editor.ts';

const editorStore = useEditorStore();
const themeStore = useThemeStore();
const authStore = useAuthStore();
const { pick, isId } = useI18n();
const isDark = computed(() => themeStore.isDark);

function authorAvatar(authorId?: string, authorEmail?: string): string {
  const email = (authorEmail || '').toLowerCase();
  if (authStore.currentUser) {
    if (
      (authorId && authStore.currentUser.id === authorId) ||
      (email && authStore.currentUser.email?.toLowerCase() === email)
    ) {
      if (authStore.currentUser.avatarUrl) return authStore.currentUser.avatarUrl;
    }
  }
  const matched = authStore.users.find(
    u => (authorId && u.id === authorId) || (email && u.email?.toLowerCase() === email)
  );
  return matched?.avatarUrl || '';
}

const knownHandles = computed<string[]>(() => {
  const proj = editorStore.currentProject;
  const list: string[] = ['Superadmin'];
  if (proj?.created_by) list.push(proj.created_by);
  if (Array.isArray(proj?.collaborators)) {
    for (const c of proj.collaborators) {
      if (c?.name) list.push(c.name);
    }
  }
  return list;
});

const filter = ref<'open' | 'resolved'>('open');

const openThreads = computed(() =>
  [...editorStore.currentProjectComments]
    .filter(c => c.status !== 'resolved')
    .sort((a, b) => Date.parse(b.updatedAt || b.createdAt) - Date.parse(a.updatedAt || a.createdAt))
);

const resolvedThreads = computed(() =>
  [...editorStore.currentProjectComments]
    .filter(c => c.status === 'resolved')
    .sort((a, b) => Date.parse(b.updatedAt || b.createdAt) - Date.parse(a.updatedAt || a.createdAt))
);

const visibleThreads = computed(() =>
  filter.value === 'open' ? openThreads.value : resolvedThreads.value
);

function handleSelectThread(thread: CanvasCommentThread) {
  editorStore.openCommentThread(thread.id);
}

function formatRelativeTime(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (diffSec < 30) return pick('just now', 'baru saja');
  if (diffSec < 60) return pick('{n}s', '{n} dtk', { n: diffSec });
  const min = Math.round(diffSec / 60);
  if (min < 60) return pick('{n}m', '{n} mnt', { n: min });
  const hr = Math.round(min / 60);
  if (hr < 24) return pick('{n}h', '{n} jam', { n: hr });
  return pick('{n}d', '{n} hr', { n: Math.round(hr / 24) });
}
</script>
