<template>
  <button
    @click="handleClick"
    type="button"
    class="notif-bell-btn relative size-[24px] rounded-full flex items-center justify-center apple-press cursor-pointer border-0 outline-none bg-transparent shadow-none p-0 shrink-0 group"
    :class="[
      ringing
        ? (dark ? 'is-notif-ringing is-dark' : 'is-notif-ringing')
        : (dark ? 'text-white hover:opacity-75' : 'text-black hover:opacity-75')
    ]"
    :title="hasUnread ? pick('New notifications', 'Ada notifikasi baru') : pick('Notifications', 'Notifikasi')"
    :aria-label="hasUnread ? pick('New notifications', 'Ada notifikasi baru') : pick('Notifications', 'Notifikasi')"
    data-node-id="210:6959"
    data-name="clarity:notification-outline-badged"
  >
    <!-- Minimalist Outline Bell (707 Studio Standard) -->
    <svg
      class="notif-bell-svg w-[19px] h-[19px] transition-transform duration-200 group-hover:scale-105"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.45"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>

    <!-- New Notification Blue Dot (707 Studio Blue — hides while ringing, settles back after) -->
    <span
      class="notif-bell-dot absolute top-[2px] right-[2.5px] size-[6.5px] rounded-full shrink-0"
      :class="[
        dark ? 'bg-[#60a5fa] ring-[1.5px] ring-[#0a0a0a]' : 'bg-[#2563eb] ring-[1.5px] ring-[#f2f2f2]',
        hasUnread && !ringing ? 'is-visible' : 'is-hidden'
      ]"
      aria-hidden="true"
    />
  </button>
</template>

<script setup lang="ts">
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

withDefaults(defineProps<{
  hasUnread?: boolean;
  ringing?: boolean;
  dark?: boolean;
}>(), {
  hasUnread: false,
  ringing: false,
  dark: false
});

const emit = defineEmits<{
  (e: 'click'): void;
}>();

function handleClick() {
  emit('click');
}
</script>

<style scoped>
/* Notification Bell Ring & Blue Pulse State (Zero layout shift, returns to default + blue dot) */
@keyframes notifBellRing {
  0% { transform: rotate(0deg); }
  12% { transform: rotate(-15deg); }
  26% { transform: rotate(14deg); }
  40% { transform: rotate(-11deg); }
  54% { transform: rotate(9deg); }
  68% { transform: rotate(-5deg); }
  82% { transform: rotate(3deg); }
  100% { transform: rotate(0deg); }
}

@keyframes notifDotPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

.notif-bell-btn {
  transition:
    background-color 0.28s ease,
    color 0.28s ease,
    box-shadow 0.28s ease,
    opacity 0.15s ease,
    transform 0.12s cubic-bezier(0.16, 1, 0.3, 1);
}

.notif-bell-btn.is-notif-ringing {
  width: 30px;
  height: 30px;
  margin: -3px;
  background-color: #2563eb;
  color: #ffffff;
  box-shadow:
    0 0 0 4px rgba(37, 99, 235, 0.18),
    0 4px 12px rgba(37, 99, 235, 0.28);
}

.notif-bell-btn.is-notif-ringing.is-dark {
  background-color: #3b82f6;
  color: #ffffff;
  box-shadow:
    0 0 0 4px rgba(59, 130, 246, 0.22),
    0 4px 14px rgba(59, 130, 246, 0.34);
}

.notif-bell-btn.is-notif-ringing .notif-bell-svg {
  color: #ffffff;
  transform-origin: top center;
  animation: notifBellRing 0.9s cubic-bezier(0.36, 0.07, 0.19, 0.97) 2;
}

.notif-bell-dot {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.notif-bell-dot.is-visible {
  opacity: 1;
  transform: scale(1);
  animation: notifDotPulse 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.notif-bell-dot.is-hidden {
  opacity: 0;
  transform: scale(0);
  pointer-events: none;
  animation: none;
}

@media (prefers-reduced-motion: reduce) {
  .notif-bell-btn.is-notif-ringing .notif-bell-svg,
  .notif-bell-dot.is-visible {
    animation: none;
  }
}
</style>
