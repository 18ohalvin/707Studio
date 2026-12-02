<template>
  <!-- Only renders in Canvas Edit Mode (never in live, preview, mini-preview, or PDF export) -->
  <div
    ref="layerRef"
    class="pointer-events-none absolute inset-0 z-[58]"
    data-comment-layer="true"
  >
    <!-- Comment Mode Hover Highlight + Click Capture Overlay -->
    <div
      v-if="editorStore.isCommentMode"
      class="pointer-events-auto absolute inset-0 z-[59] rounded-[16px] comment-crosshair"
      @mousemove="handleCommentMouseMove"
      @mouseleave="hoveredTarget = null"
      @click.stop="handleCommentCanvasClick"
    >
      <!-- Highlighted Widget Frame while aiming a Comment Pin -->
      <div
        v-if="hoveredTarget"
        class="pointer-events-none absolute rounded-[10px] border-[1.5px] border-dashed border-[#0D72CB] bg-[#0D72CB]/[0.06] transition-all duration-75"
        :style="{
          left: `${hoveredTarget.left}px`,
          top: `${hoveredTarget.top}px`,
          width: `${hoveredTarget.width}px`,
          height: `${hoveredTarget.height}px`
        }"
      >
        <span
          class="absolute -top-[22px] left-1 inline-flex items-center gap-1 h-[19px] px-2 rounded-full bg-[#0D72CB] text-white text-[10px] font-sans font-medium shadow-[0_2px_8px_rgba(13,114,203,0.38)] whitespace-nowrap"
        >
          <MessageCircle class="w-[10px] h-[10px] stroke-[2.2]" />
          <span>{{ hoveredTarget.label }}</span>
        </span>
      </div>
    </div>

    <!-- Existing Open (or Currently Active Resolved) Comment Pins on This Page -->
    <template v-if="editorStore.showCommentPins">
      <div
        v-for="pin in positionedPins"
        :key="pin.thread.id"
        class="pointer-events-auto absolute z-[62]"
        :style="{ left: `${pin.x}px`, top: `${pin.y}px` }"
        @click.stop="handlePinClick(pin.thread.id)"
        @mouseenter="hoveredPinId = pin.thread.id"
        @mouseleave="hoveredPinId = null"
      >
        <button
          :ref="(el) => setPinButtonRef(pin.thread.id, el as HTMLElement | null)"
          type="button"
          class="figma-pin group relative flex items-center justify-center size-[30px] rounded-full rounded-bl-[4px] border-[2px] border-white text-white font-sans text-[10.5px] font-semibold cursor-pointer transition-transform duration-150 select-none"
          :class="[
            editorStore.activeCommentThreadId === pin.thread.id ? 'scale-115 ring-2 ring-[#0D72CB]/55 z-20' : 'hover:scale-110',
            pin.thread.status === 'resolved' ? 'opacity-65' : ''
          ]"
          :style="{
            backgroundColor: editorStore.activeCommentThreadId === pin.thread.id ? '#0D72CB' : (pin.thread.authorColor || '#0D72CB'),
            transform: 'translate(0, -100%)'
          }"
          :title="`${pin.thread.authorName}: ${pin.thread.body}`"
        >
          <img
            v-if="authorAvatar(pin.thread.authorId, pin.thread.authorEmail)"
            :src="authorAvatar(pin.thread.authorId, pin.thread.authorEmail)"
            :alt="pin.thread.authorName"
            class="w-full h-full object-cover rounded-full"
          />
          <span v-else>{{ pin.thread.authorInitials || '7' }}</span>
          <span
            v-if="pin.thread.replies.length > 0"
            class="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#111111] text-white border-[1.5px] border-white text-[9px] font-medium flex items-center justify-center leading-none"
          >
            {{ pin.thread.replies.length + 1 }}
          </span>
        </button>
      </div>
    </template>

    <!-- Pulsing Draft Pin while composing a new comment on this page -->
    <div
      v-if="draftPosition"
      class="pointer-events-auto absolute z-[64]"
      :style="{ left: `${draftPosition.x}px`, top: `${draftPosition.y}px` }"
    >
      <div
        ref="draftPinEl"
        class="figma-pin flex items-center justify-center size-[30px] rounded-full rounded-bl-[4px] border-[2px] border-white bg-[#0D72CB] text-white shadow-[0_6px_18px_rgba(13,114,203,0.45)] animate-pulse"
        style="transform: translate(0, -100%);"
      >
        <MessageCircle class="w-[14px] h-[14px] stroke-[2.2]" />
      </div>
    </div>

    <!-- Teleported Unscaled Frosted Hover Preview + Draft Composer + Thread Popover -->
    <Teleport to="body">
      <!-- Unscaled Native-Size Frosted Hover Preview Card (Always 100% Crisp Regardless of Canvas Zoom) -->
      <div
        v-if="hoveredPinThread && hoveredPopoverCoords && editorStore.activeCommentThreadId !== hoveredPinThread.id"
        class="pointer-events-none studio-glass-modal fixed z-[114] w-[272px] !rounded-[16px] px-3.5 py-2.5 flex flex-col gap-1.5 font-sans select-none"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
        :style="{ left: `${hoveredPopoverCoords.left}px`, top: `${hoveredPopoverCoords.top}px` }"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="size-[22px] rounded-full overflow-hidden flex items-center justify-center text-[9.5px] font-semibold text-white shrink-0"
              :style="{ backgroundColor: hoveredPinThread.authorColor || '#0D72CB' }"
            >
              <img
                v-if="authorAvatar(hoveredPinThread.authorId, hoveredPinThread.authorEmail)"
                :src="authorAvatar(hoveredPinThread.authorId, hoveredPinThread.authorEmail)"
                :alt="hoveredPinThread.authorName"
                class="w-full h-full object-cover"
              />
              <template v-else>{{ hoveredPinThread.authorInitials }}</template>
            </span>
            <span class="text-[12.5px] font-medium truncate">{{ hoveredPinThread.authorName }}</span>
          </div>
          <span class="text-[10.5px] opacity-50 shrink-0">{{ formatRelativeTime(hoveredPinThread.createdAt) }}</span>
        </div>

        <p class="text-[13px] leading-[18.5px] opacity-95 line-clamp-3 break-words">
          <template v-for="(seg, sIdx) in splitMentionSegments(hoveredPinThread.body, knownHandles)" :key="sIdx">
            <span
              v-if="seg.isMention"
              class="inline-block px-1 rounded-[5px] font-medium"
              :class="isDark ? 'bg-[#38BDF8]/18 text-[#7dd3fc]' : 'bg-[#0D72CB]/14 text-[#0D72CB]'"
            >{{ seg.text }}</span>
            <template v-else>{{ seg.text }}</template>
          </template>
        </p>

        <div class="flex items-center justify-between gap-2 pt-0.5 text-[10.5px] opacity-55">
          <span class="truncate">{{ hoveredPinThread.widgetLabel || pageLabel }}</span>
          <span class="shrink-0">
            {{
              hoveredPinThread.replies.length > 0
                ? (hoveredPinThread.replies.length === 1
                    ? pick('1 reply', '1 balasan')
                    : pick('{n} replies', '{n} balasan', { n: hoveredPinThread.replies.length }))
                : pick('Click to open', 'Klik untuk buka')
            }}
          </span>
        </div>
      </div>

      <div
        v-if="draftPosition && draftPopoverCoords"
        class="studio-glass-modal fixed z-[115] w-[316px] p-3.5 flex flex-col gap-2.5 font-sans select-none"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
        :style="{ left: `${draftPopoverCoords.left}px`, top: `${draftPopoverCoords.top}px` }"
        @click.stop
        @mousedown.stop
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="size-2 rounded-full bg-[#0D72CB] shrink-0" />
            <span class="text-[11.5px] font-medium truncate">
              {{ editorStore.draftCommentAnchor?.widgetLabel || pageLabel }}
            </span>
          </div>
          <button
            type="button"
            @click="editorStore.cancelDraftComment()"
            class="size-[22px] rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer transition-opacity"
            :title="pick('Cancel (Esc)', 'Batal (Esc)')"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="relative">
          <textarea
            ref="draftTextareaRef"
            v-model="draftBody"
            rows="2"
            maxlength="1500"
            :placeholder="pick('Add a comment on {target}… Type @ to mention', 'Tulis komentar di {target}… Ketik @ untuk mention', { target: editorStore.draftCommentAnchor?.widgetLabel || pick('this page', 'halaman ini') })"
            class="w-full rounded-[12px] px-3 py-2 text-[12.5px] leading-[18px] resize-none outline-none border-[0.5px] transition-colors"
            :class="isDark
              ? 'bg-white/[0.06] border-white/[0.12] focus:border-[#0D72CB] text-white placeholder:text-white/[0.38]'
              : 'bg-black/[0.03] border-black/[0.10] focus:border-[#0D72CB] text-[#111111] placeholder:text-black/[0.38]'"
            @input="handleDraftInput"
            @click="handleDraftInput"
            @keydown="handleComposerKeydown($event, 'draft')"
          />

          <!-- @Mention Autocomplete Dropdown (Draft Composer) -->
          <div
            v-if="mentionContext?.target === 'draft' && filteredMentionCandidates.length > 0"
            class="editor-glass-popover absolute left-0 right-0 top-[calc(100%+6px)] z-[125] rounded-[14px] py-1.5 max-h-[188px] overflow-y-auto no-scrollbar"
            :class="isDark ? 'is-dark' : ''"
          >
            <button
              v-for="(cand, cIdx) in filteredMentionCandidates"
              :key="cand.id"
              type="button"
              @mousedown.prevent="applyMentionCandidate(cand)"
              class="w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
              :class="cIdx === mentionActiveIndex
                ? (isDark ? 'bg-[#0D72CB]/25 text-white' : 'bg-[#0D72CB]/12 text-[#111111]')
                : (isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.045]')"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span
                  class="size-[22px] rounded-full flex items-center justify-center text-[9.5px] font-semibold text-white shrink-0"
                  :style="{ backgroundColor: cand.color }"
                >
                  {{ cand.initials }}
                </span>
                <span class="text-[12px] font-medium truncate">{{ cand.name }}</span>
              </div>
              <span
                class="text-[9.5px] px-1.5 py-0.5 rounded-full shrink-0 font-medium"
                :class="cand.id === 'superadmin'
                  ? 'bg-[#7e2c32] text-white'
                  : (isDark ? 'bg-white/[0.08] text-white/70' : 'bg-black/[0.05] text-black/65')"
              >
                {{ cand.roleLabel }}
              </span>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              @mousedown.prevent="insertAtTrigger('draft')"
              class="h-[24px] px-2 rounded-full border-[0.5px] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
              :class="isDark
                ? 'bg-white/[0.06] border-white/[0.10] text-white/75 hover:text-white hover:bg-white/[0.12]'
                : 'bg-black/[0.04] border-black/[0.08] text-black/65 hover:text-black hover:bg-black/[0.08]'"
              :title="pick('Mention Superadmin or a teammate (@)', 'Mention Superadmin atau rekan tim (@)')"
            >
              <AtSign class="w-3 h-3" />
              <span>{{ pick('Mention', 'Mention') }}</span>
            </button>
          </div>
          <button
            type="button"
            :disabled="isPosting || !draftBody.trim()"
            @click="submitDraftComment"
            class="h-[28px] px-3 rounded-full bg-[#0D72CB] hover:bg-[#0b61ad] text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-colors apple-press"
          >
            <span>{{ isPosting ? pick('Posting…', 'Mengirim…') : pick('Post', 'Kirim') }}</span>
            <Send class="w-3 h-3" />
          </button>
        </div>
      </div>

      <!-- Teleported Frosted Liquid Glass Active Thread Popover -->
      <div
        v-if="activeThread && activePopoverCoords"
        class="studio-glass-modal fixed z-[115] w-[324px] max-h-[420px] flex flex-col overflow-hidden font-sans select-none"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
        :style="{ left: `${activePopoverCoords.left}px`, top: `${activePopoverCoords.top}px` }"
        @click.stop
        @mousedown.stop
      >
        <!-- Thread Header -->
        <div
          class="px-3.5 py-2.5 border-b-[0.5px] flex items-center justify-between gap-2 shrink-0"
          :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
        >
          <div class="flex items-center gap-1.5 min-w-0">
            <span
              class="inline-flex items-center h-[20px] px-2 rounded-full text-[10px] font-medium border-[0.5px] truncate max-w-[175px]"
              :class="isDark
                ? 'bg-white/[0.07] border-white/[0.10] text-white/80'
                : 'bg-black/[0.045] border-black/[0.08] text-black/70'"
            >
              {{ activeThread.widgetLabel || pageLabel }}
            </span>
            <span
              v-if="activeThread.status === 'resolved'"
              class="text-[10px] font-medium text-[#0D72CB] shrink-0"
            >
              {{ pick('Resolved', 'Selesai') }}
            </span>
          </div>

          <div class="flex items-center gap-1 shrink-0">
            <button
              v-if="canModifyThread(activeThread)"
              type="button"
              @click="editorStore.toggleResolveCanvasComment(activeThread.id)"
              class="size-[26px] rounded-full flex items-center justify-center transition-colors cursor-pointer"
              :class="activeThread.status === 'resolved'
                ? 'bg-[#0D72CB] text-white'
                : (isDark ? 'text-white/65 hover:text-white hover:bg-white/[0.10]' : 'text-black/60 hover:text-black hover:bg-black/[0.06]')"
              :title="activeThread.status === 'resolved' ? pick('Reopen comment', 'Buka lagi komentar') : pick('Mark as resolved', 'Tandai selesai')"
            >
              <CheckCircle2 class="w-3.5 h-3.5" />
            </button>
            <button
              v-if="canModifyThread(activeThread)"
              type="button"
              @click="editorStore.deleteCanvasComment(activeThread.id)"
              class="size-[26px] rounded-full flex items-center justify-center transition-colors cursor-pointer"
              :class="isDark ? 'text-white/50 hover:text-red-400 hover:bg-red-500/15' : 'text-black/45 hover:text-red-600 hover:bg-red-500/10'"
              :title="pick('Delete comment', 'Hapus komentar')"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              @click="editorStore.openCommentThread(null)"
              class="size-[26px] rounded-full flex items-center justify-center transition-colors cursor-pointer"
              :class="isDark ? 'text-white/55 hover:text-white hover:bg-white/[0.10]' : 'text-black/50 hover:text-black hover:bg-black/[0.06]'"
              :title="pick('Close (Esc)', 'Tutup (Esc)')"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- Thread Messages -->
        <div class="px-3.5 py-3 flex flex-col gap-3 overflow-y-auto no-scrollbar">
          <!-- Root Comment -->
          <div class="flex items-start gap-2.5">
            <div
              class="size-[26px] rounded-full flex items-center justify-center text-[10px] font-semibold text-white shrink-0 mt-0.5"
              :style="{ backgroundColor: activeThread.authorColor || '#0D72CB' }"
            >
              {{ activeThread.authorInitials }}
            </div>
            <div class="flex flex-col min-w-0 flex-1 gap-0.5">
              <div class="flex items-baseline justify-between gap-2">
                <span class="text-[12px] font-medium truncate">{{ activeThread.authorName }}</span>
                <span class="text-[10px] opacity-45 shrink-0">{{ formatRelativeTime(activeThread.createdAt) }}</span>
              </div>
              <p class="text-[12.5px] leading-[18px] whitespace-pre-wrap break-words opacity-90 select-text">
                <template v-for="(seg, sIdx) in splitMentionSegments(activeThread.body, knownHandles)" :key="sIdx">
                  <span
                    v-if="seg.isMention"
                    class="inline-block px-1 rounded-[5px] font-medium"
                    :class="isDark ? 'bg-[#38BDF8]/18 text-[#7dd3fc]' : 'bg-[#0D72CB]/14 text-[#0D72CB]'"
                  >{{ seg.text }}</span>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>
            </div>
          </div>

          <!-- Replies -->
          <div
            v-for="rep in activeThread.replies"
            :key="rep.id"
            class="flex items-start gap-2.5 pl-2.5 border-l-[1.5px]"
            :class="isDark ? 'border-white/[0.10]' : 'border-black/[0.10]'"
          >
            <div
              class="size-[22px] rounded-full flex items-center justify-center text-[9px] font-semibold text-white shrink-0 mt-0.5"
              :style="{ backgroundColor: rep.authorColor || '#525252' }"
            >
              {{ rep.authorInitials }}
            </div>
            <div class="flex flex-col min-w-0 flex-1 gap-0.5">
              <div class="flex items-baseline justify-between gap-2">
                <span class="text-[11.5px] font-medium truncate">{{ rep.authorName }}</span>
                <span class="text-[9.5px] opacity-45 shrink-0">{{ formatRelativeTime(rep.createdAt) }}</span>
              </div>
              <p class="text-[12px] leading-[17px] whitespace-pre-wrap break-words opacity-85 select-text">
                <template v-for="(seg, sIdx) in splitMentionSegments(rep.body, knownHandles)" :key="sIdx">
                  <span
                    v-if="seg.isMention"
                    class="inline-block px-1 rounded-[5px] font-medium"
                    :class="isDark ? 'bg-[#38BDF8]/18 text-[#7dd3fc]' : 'bg-[#0D72CB]/14 text-[#0D72CB]'"
                  >{{ seg.text }}</span>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>
            </div>
          </div>
        </div>

        <!-- Reply Composer with @Mention Autocomplete -->
        <div
          class="relative px-3 py-2.5 border-t-[0.5px] flex items-center gap-1.5 shrink-0"
          :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.08]'"
        >
          <!-- @Mention Autocomplete Popover (Opens upward from reply bar) -->
          <div
            v-if="mentionContext?.target === 'reply' && filteredMentionCandidates.length > 0"
            class="editor-glass-popover absolute left-3 right-3 bottom-[calc(100%+6px)] z-[125] rounded-[14px] py-1.5 max-h-[180px] overflow-y-auto no-scrollbar"
            :class="isDark ? 'is-dark' : ''"
          >
            <button
              v-for="(cand, cIdx) in filteredMentionCandidates"
              :key="cand.id"
              type="button"
              @mousedown.prevent="applyMentionCandidate(cand)"
              class="w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
              :class="cIdx === mentionActiveIndex
                ? (isDark ? 'bg-[#0D72CB]/25 text-white' : 'bg-[#0D72CB]/12 text-[#111111]')
                : (isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.045]')"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span
                  class="size-[22px] rounded-full flex items-center justify-center text-[9.5px] font-semibold text-white shrink-0"
                  :style="{ backgroundColor: cand.color }"
                >
                  {{ cand.initials }}
                </span>
                <span class="text-[12px] font-medium truncate">{{ cand.name }}</span>
              </div>
              <span
                class="text-[9.5px] px-1.5 py-0.5 rounded-full shrink-0 font-medium"
                :class="cand.id === 'superadmin'
                  ? 'bg-[#7e2c32] text-white'
                  : (isDark ? 'bg-white/[0.08] text-white/70' : 'bg-black/[0.05] text-black/65')"
              >
                {{ cand.roleLabel }}
              </span>
            </button>
          </div>

          <button
            type="button"
            @mousedown.prevent="insertAtTrigger('reply')"
            class="size-[28px] rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            :class="isDark ? 'text-white/55 hover:text-white hover:bg-white/[0.10]' : 'text-black/50 hover:text-black hover:bg-black/[0.06]'"
            :title="pick('Mention Superadmin or a teammate (@)', 'Mention Superadmin atau rekan tim (@)')"
          >
            <AtSign class="w-3.5 h-3.5" />
          </button>

          <input
            ref="replyInputRef"
            v-model="replyBody"
            type="text"
            maxlength="1500"
            :placeholder="pick('Write a reply… (@ to mention)', 'Tulis balasan… (@ untuk mention)')"
            class="flex-1 h-[32px] px-3 rounded-full text-[12px] outline-none border-[0.5px] transition-colors"
            :class="isDark
              ? 'bg-white/[0.06] border-white/[0.10] focus:border-[#0D72CB] text-white placeholder:text-white/[0.38]'
              : 'bg-black/[0.035] border-black/[0.08] focus:border-[#0D72CB] text-[#111111] placeholder:text-black/[0.38]'"
            @input="handleReplyInput"
            @click="handleReplyInput"
            @keydown="handleComposerKeydown($event, 'reply')"
          />
          <button
            type="button"
            :disabled="isReplying || !replyBody.trim()"
            @click="submitReply"
            class="size-[30px] rounded-full bg-[#0D72CB] hover:bg-[#0b61ad] text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-35 transition-colors apple-press"
            :title="pick('Send reply', 'Kirim balasan')"
          >
            <Send class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { MessageCircle, X, Send, CheckCircle2, Trash2, AtSign } from 'lucide-vue-next';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useAuthStore } from '../../stores/authStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import {
  splitMentionSegments,
  extractActiveMentionQuery,
  resolveMentionIdsFromBody,
  type MentionCandidate
} from '../../utils/commentMentions.ts';
import type { ActivationPage, CanvasCommentThread, WidgetItem } from '../../types/editor.ts';

const props = defineProps<{
  page: ActivationPage;
  pageIndex: number;
  artboardEl: HTMLElement | null;
}>();

const editorStore = useEditorStore();
const authStore = useAuthStore();
const themeStore = useThemeStore();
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

const layerRef = ref<HTMLElement | null>(null);
const draftPinEl = ref<HTMLElement | null>(null);
const draftTextareaRef = ref<HTMLTextAreaElement | null>(null);
const replyInputRef = ref<HTMLInputElement | null>(null);
const pinBtnRefs = new Map<string, HTMLElement>();

const hoveredPinId = ref<string | null>(null);
const draftBody = ref('');
const replyBody = ref('');
const isPosting = ref(false);
const isReplying = ref(false);
const layoutTick = ref(0);
const mentionContext = ref<{ target: 'draft' | 'reply'; start: number; query: string } | null>(null);
const mentionActiveIndex = ref(0);

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || '70';
}

const projectOwnerCandidate = computed<MentionCandidate | null>(() => {
  const proj = editorStore.currentProject;
  if (!proj) return null;
  const ownerName = (proj.created_by || (proj.owner_email ? proj.owner_email.split('@')[0] : '')).trim();
  if (!ownerName) return null;
  const ownerId = proj.owner_id || proj.owner_email || ownerName;
  return {
    id: ownerId,
    handle: ownerName,
    name: ownerName,
    initials: initialsFrom(ownerName),
    roleLabel: pick('Owner', 'Pemilik'),
    color: '#111111',
    email: proj.owner_email || ''
  };
});

const mentionCandidates = computed<MentionCandidate[]>(() => {
  const list: MentionCandidate[] = [];
  const seen = new Set<string>();
  const myId = authStore.currentUser?.id || '';
  const myEmail = (authStore.currentUser?.email || '').toLowerCase();

  // 1. Superadmin is always mentionable by brand owners/editors/viewers
  if (!authStore.isSuperAdmin) {
    list.push({
      id: 'superadmin',
      handle: 'Superadmin',
      name: pick('Superadmin (707 Team)', 'Superadmin (Tim 707)'),
      initials: 'SA',
      roleLabel: pick('707 Admin', 'Admin 707'),
      color: '#7e2c32'
    });
    seen.add('superadmin');
  }

  // 2. Project Owner (for Superadmin & invited collaborators)
  const owner = projectOwnerCandidate.value;
  if (owner) {
    const isSelfOwner = (myId && owner.id === myId) || (myEmail && owner.email?.toLowerCase() === myEmail);
    if (!isSelfOwner && !seen.has(owner.id)) {
      list.push(owner);
      seen.add(owner.id);
    }
  }

  // 3. Invited Collaborators
  const collabs = editorStore.currentProject?.collaborators || [];
  for (const c of collabs) {
    const isSelf = (myId && c.userId === myId) || (myEmail && (c.email || '').toLowerCase() === myEmail);
    if (isSelf || seen.has(c.userId)) continue;
    list.push({
      id: c.userId,
      handle: c.name,
      name: c.name,
      initials: c.initials || initialsFrom(c.name),
      roleLabel: c.role === 'viewer' ? pick('Viewer', 'Peninjau') : pick('Editor', 'Editor'),
      color: '#0D72CB',
      email: c.email
    });
    seen.add(c.userId);
  }

  return list;
});

const knownHandles = computed<string[]>(() => {
  const list = ['Superadmin', ...mentionCandidates.value.map(c => c.handle)];
  if (projectOwnerCandidate.value?.handle) list.push(projectOwnerCandidate.value.handle);
  return list;
});

const filteredMentionCandidates = computed<MentionCandidate[]>(() => {
  if (!mentionContext.value) return [];
  const q = mentionContext.value.query.trim().toLowerCase();
  if (!q) return mentionCandidates.value;
  return mentionCandidates.value.filter(
    c => c.handle.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.roleLabel.toLowerCase().includes(q)
  );
});

function updateMentionContext(target: 'draft' | 'reply', el: HTMLTextAreaElement | HTMLInputElement | null) {
  if (!el) { mentionContext.value = null; return; }
  const caret = el.selectionStart ?? el.value.length;
  const found = extractActiveMentionQuery(el.value, caret);
  if (found) {
    mentionContext.value = { target, start: found.start, query: found.query };
    mentionActiveIndex.value = 0;
  } else {
    if (mentionContext.value?.target === target) mentionContext.value = null;
  }
}

function handleDraftInput() {
  updateMentionContext('draft', draftTextareaRef.value);
}

function handleReplyInput() {
  updateMentionContext('reply', replyInputRef.value);
}

function insertAtTrigger(target: 'draft' | 'reply') {
  const el = target === 'draft' ? draftTextareaRef.value : replyInputRef.value;
  const current = target === 'draft' ? draftBody.value : replyBody.value;
  const needsSpace = current.length > 0 && !/\s$/.test(current);
  const nextVal = `${current}${needsSpace ? ' ' : ''}@`;
  if (target === 'draft') draftBody.value = nextVal;
  else replyBody.value = nextVal;
  nextTick(() => {
    if (el) {
      el.focus();
      el.setSelectionRange(nextVal.length, nextVal.length);
      updateMentionContext(target, el);
    }
  });
}

function applyMentionCandidate(cand: MentionCandidate) {
  const ctx = mentionContext.value;
  if (!ctx) return;
  const isDraft = ctx.target === 'draft';
  const el = isDraft ? draftTextareaRef.value : replyInputRef.value;
  const current = isDraft ? draftBody.value : replyBody.value;
  const caret = el?.selectionStart ?? current.length;
  const before = current.slice(0, ctx.start);
  const after = current.slice(caret);
  const insertion = `@${cand.handle} `;
  const nextVal = `${before}${insertion}${after}`;
  if (isDraft) draftBody.value = nextVal;
  else replyBody.value = nextVal;
  mentionContext.value = null;
  nextTick(() => {
    if (el) {
      el.focus();
      const pos = before.length + insertion.length;
      el.setSelectionRange(pos, pos);
    }
  });
}

function handleComposerKeydown(e: KeyboardEvent, target: 'draft' | 'reply') {
  const list = mentionContext.value?.target === target ? filteredMentionCandidates.value : [];
  if (list.length > 0) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      mentionActiveIndex.value = (mentionActiveIndex.value + 1) % list.length;
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      mentionActiveIndex.value = (mentionActiveIndex.value - 1 + list.length) % list.length;
      return;
    }
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      applyMentionCandidate(list[mentionActiveIndex.value] || list[0]);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      mentionContext.value = null;
      return;
    }
  }

  if (e.key === 'Escape') {
    e.stopPropagation();
    if (target === 'draft') editorStore.cancelDraftComment();
    else editorStore.openCommentThread(null);
    return;
  }

  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (target === 'draft') submitDraftComment();
    else submitReply();
  }
}

const hoveredTarget = ref<{
  widgetId: string | null;
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
} | null>(null);

const pageLabel = computed(() =>
  props.page.page_name || props.page.title || pick('Page {n}', 'Halaman {n}', { n: props.pageIndex + 1 })
);

function setPinButtonRef(id: string, el: HTMLElement | null) {
  if (el) pinBtnRefs.set(id, el);
  else pinBtnRefs.delete(id);
}

function friendlyWidgetLabel(widget?: WidgetItem): string {
  if (!widget) return pageLabel.value;
  const map: Record<string, string> = {
    HeroDrop: pick('Media & Banner', 'Media & Banner'),
    TextBanner: pick('Text Block', 'Blok Teks'),
    RegistrationForm: pick('Registration Form', 'Form Pendaftaran'),
    MultipleChoice: pick('Choice Question', 'Pertanyaan Pilihan'),
    FieldInput: pick('Input Field', 'Kolom Isian'),
    ActionButton: pick('Action Button', 'Tombol Aksi'),
    DocumentUpload: pick('File Upload', 'Unggah Dokumen'),
    AccessVerification: pick('Guest Verification', 'Verifikasi Tamu'),
    LiveQueuePass: pick('E-Pass Card', 'Kartu E-Pass'),
    ModalPopup: pick('Pop-up Window', 'Pop-up'),
    TicketHeader: pick('Ticket Header', 'Header Tiket'),
    TicketQr: pick('Ticket QR', 'QR Tiket'),
    TicketDetails: pick('Ticket Details', 'Detail Tiket'),
    TicketFooter: pick('Ticket Footer', 'Footer Tiket'),
    TicketBrandLogo: pick('Brand Logo', 'Logo Brand'),
    TicketBanner: pick('Ticket Banner', 'Banner Tiket')
  };
  return map[widget.type] || widget.type;
}

function getArtboardScale(): number {
  const frame = props.artboardEl;
  if (!frame || !frame.offsetWidth) return 1;
  const rect = frame.getBoundingClientRect();
  return rect.width > 0 ? rect.width / frame.offsetWidth : 1;
}

function resolveAnchorPixels(widgetId: string | null | undefined, xPct: number, yPct: number): { x: number; y: number } {
  // Touch layoutTick so reactive consumers recalculate on pan/zoom/scroll/resize
  void layoutTick.value;
  const frame = props.artboardEl;
  if (!frame) return { x: 40, y: 80 };
  const frameRect = frame.getBoundingClientRect();
  const scale = getArtboardScale();
  const frameW = frame.offsetWidth || 393;
  const frameH = frame.offsetHeight || 852;

  if (widgetId) {
    const widgetEl = frame.querySelector(`[data-widget-id="${widgetId}"]`) as HTMLElement | null;
    if (widgetEl) {
      const wRect = widgetEl.getBoundingClientRect();
      const relLeft = (wRect.left - frameRect.left) / scale;
      const relTop = (wRect.top - frameRect.top) / scale;
      const wW = wRect.width / scale;
      const wH = wRect.height / scale;
      return {
        x: Math.max(10, Math.min(frameW - 36, relLeft + (wW * xPct) / 100)),
        y: Math.max(36, Math.min(frameH - 12, relTop + (wH * yPct) / 100))
      };
    }
  }
  return {
    x: Math.max(10, Math.min(frameW - 36, (frameW * xPct) / 100)),
    y: Math.max(36, Math.min(frameH - 12, (frameH * yPct) / 100))
  };
}

const pageThreads = computed<CanvasCommentThread[]>(() => {
  return editorStore.currentProjectComments.filter((c) => {
    const belongsHere = c.pageId === props.page.id || (!c.pageId && c.pageIndex === props.pageIndex);
    if (!belongsHere) return false;
    return c.status !== 'resolved' || editorStore.activeCommentThreadId === c.id;
  });
});

const positionedPins = computed(() =>
  pageThreads.value.map((thread) => {
    const pt = resolveAnchorPixels(thread.widgetId, thread.xPct, thread.yPct);
    return { thread, x: pt.x, y: pt.y };
  })
);

const isDraftOnThisPage = computed(() => {
  const d = editorStore.draftCommentAnchor;
  if (!d) return false;
  return d.pageId === props.page.id || (!d.pageId && d.pageIndex === props.pageIndex);
});

const draftPosition = computed(() => {
  if (!isDraftOnThisPage.value || !editorStore.draftCommentAnchor) return null;
  const d = editorStore.draftCommentAnchor;
  return resolveAnchorPixels(d.widgetId, d.xPct, d.yPct);
});

const activeThread = computed<CanvasCommentThread | null>(() => {
  if (!editorStore.activeCommentThreadId) return null;
  return pageThreads.value.find(c => c.id === editorStore.activeCommentThreadId) || null;
});

const hoveredPinThread = computed<CanvasCommentThread | null>(() => {
  if (!hoveredPinId.value) return null;
  return pageThreads.value.find(c => c.id === hoveredPinId.value) || null;
});

const hoveredPopoverCoords = computed(() => {
  void layoutTick.value;
  if (!hoveredPinThread.value) return null;
  const pinEl = pinBtnRefs.get(hoveredPinThread.value.id);
  if (pinEl) return clampPopoverCoords(pinEl.getBoundingClientRect(), 272, 116);
  const found = positionedPins.value.find(p => p.thread.id === hoveredPinThread.value?.id);
  const frame = props.artboardEl;
  if (!found || !frame) return null;
  const fRect = frame.getBoundingClientRect();
  const scale = getArtboardScale();
  const fakeRect = new DOMRect(
    fRect.left + found.x * scale,
    fRect.top + (found.y - 30) * scale,
    30 * scale,
    30 * scale
  );
  return clampPopoverCoords(fakeRect, 272, 116);
});

function clampPopoverCoords(anchorRect: DOMRect, popW: number, popH: number) {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  let left = anchorRect.right + 12;
  if (left + popW > vw - 16) {
    left = Math.max(16, anchorRect.left - popW - 12);
  }
  const top = Math.max(64, Math.min(vh - popH - 16, anchorRect.top - 12));
  return { left, top };
}

const draftPopoverCoords = computed(() => {
  void layoutTick.value;
  if (!draftPosition.value) return null;
  const pin = draftPinEl.value;
  if (pin) return clampPopoverCoords(pin.getBoundingClientRect(), 308, 178);
  const frame = props.artboardEl;
  if (!frame) return { left: 120, top: 120 };
  const fRect = frame.getBoundingClientRect();
  const scale = getArtboardScale();
  const fakeRect = new DOMRect(
    fRect.left + draftPosition.value.x * scale,
    fRect.top + (draftPosition.value.y - 30) * scale,
    30 * scale,
    30 * scale
  );
  return clampPopoverCoords(fakeRect, 308, 178);
});

const activePopoverCoords = computed(() => {
  void layoutTick.value;
  if (!activeThread.value) return null;
  const pinEl = pinBtnRefs.get(activeThread.value.id);
  if (pinEl) return clampPopoverCoords(pinEl.getBoundingClientRect(), 324, 340);
  const found = positionedPins.value.find(p => p.thread.id === activeThread.value?.id);
  const frame = props.artboardEl;
  if (!found || !frame) return null;
  const fRect = frame.getBoundingClientRect();
  const scale = getArtboardScale();
  const fakeRect = new DOMRect(
    fRect.left + found.x * scale,
    fRect.top + (found.y - 30) * scale,
    30 * scale,
    30 * scale
  );
  return clampPopoverCoords(fakeRect, 324, 340);
});

function hitTestWidgetUnderPoint(clientX: number, clientY: number): {
  el: HTMLElement | null;
  widgetId: string | null;
  label: string;
} {
  const frame = props.artboardEl;
  if (!frame || typeof document === 'undefined') {
    return { el: null, widgetId: null, label: pageLabel.value };
  }
  const stack = document.elementsFromPoint(clientX, clientY);
  for (const node of stack) {
    if (!(node instanceof HTMLElement)) continue;
    const wEl = node.closest('[data-widget-id]') as HTMLElement | null;
    if (wEl && frame.contains(wEl)) {
      const wid = wEl.getAttribute('data-widget-id');
      const widget = (props.page.widget_tree || []).find(w => w.id === wid);
      return { el: wEl, widgetId: wid, label: friendlyWidgetLabel(widget) };
    }
  }
  return { el: null, widgetId: null, label: pageLabel.value };
}

function handleCommentMouseMove(e: MouseEvent) {
  const frame = props.artboardEl;
  if (!frame) return;
  const hit = hitTestWidgetUnderPoint(e.clientX, e.clientY);
  if (!hit.el) {
    hoveredTarget.value = null;
    return;
  }
  const fRect = frame.getBoundingClientRect();
  const wRect = hit.el.getBoundingClientRect();
  const scale = getArtboardScale();
  hoveredTarget.value = {
    widgetId: hit.widgetId,
    label: hit.label,
    left: (wRect.left - fRect.left) / scale,
    top: (wRect.top - fRect.top) / scale,
    width: wRect.width / scale,
    height: wRect.height / scale
  };
}

function handleCommentCanvasClick(e: MouseEvent) {
  const frame = props.artboardEl;
  if (!frame) return;
  const hit = hitTestWidgetUnderPoint(e.clientX, e.clientY);
  const targetRect = hit.el ? hit.el.getBoundingClientRect() : frame.getBoundingClientRect();
  const xPct = Math.min(96, Math.max(4, ((e.clientX - targetRect.left) / Math.max(1, targetRect.width)) * 100));
  const yPct = Math.min(96, Math.max(4, ((e.clientY - targetRect.top) / Math.max(1, targetRect.height)) * 100));

  // When Superadmin drops a new comment on a brand campaign, automatically pre-fill @ProjectOwner
  const owner = projectOwnerCandidate.value;
  const myId = authStore.currentUser?.id || '';
  const myEmail = (authStore.currentUser?.email || '').toLowerCase();
  const isOwnerSelf = Boolean(owner && ((myId && owner.id === myId) || (myEmail && owner.email?.toLowerCase() === myEmail)));
  draftBody.value = (authStore.isSuperAdmin && owner && !isOwnerSelf) ? `@${owner.handle} ` : '';
  mentionContext.value = null;

  editorStore.selectPage(props.pageIndex);
  editorStore.startDraftComment({
    pageId: props.page.id,
    pageIndex: props.pageIndex,
    widgetId: hit.widgetId,
    widgetLabel: hit.label,
    xPct: Math.round(xPct * 10) / 10,
    yPct: Math.round(yPct * 10) / 10
  });
  nextTick(() => {
    layoutTick.value++;
    const el = draftTextareaRef.value;
    if (el) {
      el.focus();
      const end = el.value.length;
      el.setSelectionRange(end, end);
    }
  });
}

function handlePinClick(threadId: string) {
  mentionContext.value = null;
  if (editorStore.activeCommentThreadId === threadId) {
    editorStore.openCommentThread(null);
  } else {
    editorStore.openCommentThread(threadId);
    nextTick(() => {
      layoutTick.value++;
      replyInputRef.value?.focus();
    });
  }
}

async function submitDraftComment() {
  const anchor = editorStore.draftCommentAnchor;
  const body = draftBody.value.trim();
  if (!anchor || !body || isPosting.value) return;
  isPosting.value = true;
  mentionContext.value = null;
  const mentions = resolveMentionIdsFromBody(body, mentionCandidates.value);
  const res = await editorStore.createCanvasComment({
    pageId: anchor.pageId,
    pageIndex: anchor.pageIndex,
    widgetId: anchor.widgetId,
    widgetLabel: anchor.widgetLabel,
    xPct: anchor.xPct,
    yPct: anchor.yPct,
    body,
    mentions
  });
  isPosting.value = false;
  if (res.ok) {
    draftBody.value = '';
    nextTick(() => layoutTick.value++);
  } else if (res.error) {
    editorStore.showToast(res.error);
  }
}

async function submitReply() {
  if (!activeThread.value || !replyBody.value.trim() || isReplying.value) return;
  isReplying.value = true;
  mentionContext.value = null;
  const mentions = resolveMentionIdsFromBody(replyBody.value, mentionCandidates.value);
  const res = await editorStore.replyToCanvasComment(activeThread.value.id, replyBody.value, mentions);
  isReplying.value = false;
  if (res.ok) {
    replyBody.value = '';
    nextTick(() => layoutTick.value++);
  } else if (res.error) {
    editorStore.showToast(res.error);
  }
}

function canModifyThread(thread: CanvasCommentThread): boolean {
  if (!editorStore.isReadOnlyViewer) return true;
  const u = authStore.currentUser;
  if (!u) return false;
  return thread.authorId === u.id || (Boolean(u.email) && thread.authorEmail.toLowerCase() === u.email.toLowerCase());
}

function formatRelativeTime(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (diffSec < 30) return pick('just now', 'baru saja');
  if (diffSec < 60) return pick('{n}s ago', '{n} dtk lalu', { n: diffSec });
  const min = Math.round(diffSec / 60);
  if (min < 60) return pick('{n}m ago', '{n} mnt lalu', { n: min });
  const hr = Math.round(min / 60);
  if (hr < 24) return pick('{n}h ago', '{n} jam lalu', { n: hr });
  return pick('{n}d ago', '{n} hari lalu', { n: Math.round(hr / 24) });
}

// Keep pin & popover coordinates synced when panning, zooming, resizing, or reordering widgets
watch(
  [
    () => editorStore.zoomLevel,
    () => editorStore.panX,
    () => editorStore.panY,
    () => props.page.widget_tree,
    () => editorStore.activeCommentThreadId,
    () => editorStore.draftCommentAnchor,
    hoveredPinId
  ],
  () => {
    nextTick(() => {
      layoutTick.value++;
    });
  },
  { deep: true }
);

let scrollCleanup: (() => void) | null = null;
let resizeObs: ResizeObserver | null = null;

function bindArtboardObservers(el: HTMLElement | null) {
  if (scrollCleanup) { scrollCleanup(); scrollCleanup = null; }
  if (resizeObs) { resizeObs.disconnect(); resizeObs = null; }
  if (!el) return;
  const scroller = el.querySelector('.artboard-scroll-container') as HTMLElement | null;
  const bump = () => { layoutTick.value++; };
  if (scroller) {
    scroller.addEventListener('scroll', bump, { passive: true });
    scrollCleanup = () => scroller.removeEventListener('scroll', bump);
  }
  if (typeof ResizeObserver !== 'undefined') {
    resizeObs = new ResizeObserver(bump);
    resizeObs.observe(el);
  }
}

watch(() => props.artboardEl, (el) => {
  bindArtboardObservers(el);
  nextTick(() => layoutTick.value++);
}, { immediate: true });

onMounted(() => {
  window.addEventListener('resize', () => { layoutTick.value++; }, { passive: true });
});

onUnmounted(() => {
  if (scrollCleanup) scrollCleanup();
  if (resizeObs) resizeObs.disconnect();
});
</script>

<style scoped>
.comment-crosshair {
  cursor: crosshair;
}

.figma-pin {
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.28),
    0 1px 3px rgba(0, 0, 0, 0.16);
  animation: pinPopIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

@keyframes pinPopIn {
  0% {
    opacity: 0;
    transform: translate(0, -100%) scale(0.5);
  }
  75% {
    opacity: 1;
    transform: translate(0, -100%) scale(1.08);
  }
  100% {
    opacity: 1;
    transform: translate(0, -100%) scale(1);
  }
}
</style>
