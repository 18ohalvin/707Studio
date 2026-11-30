<template>
  <Transition name="fade">
    <div 
      v-if="presenceStore.followingUser"
      class="editor-liquid-dock is-dark absolute top-[58px] left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-4 py-2 text-white select-none animate-in fade-in slide-in-from-top-2 duration-200 font-sans"
    >
      <!-- Pulsing Live Indicator -->
      <span class="size-2 rounded-full bg-moss-500 animate-pulse shrink-0" />

      <!-- Following Information -->
      <div class="flex items-center gap-1.5 text-[12px] tracking-[-0.01em]">
        <span class="font-medium text-white">
          {{ pick('Following {name}', 'Mengikuti {name}', { name: presenceStore.followingUser.name }) }}
        </span>
        <span 
          v-if="presenceStore.followingUser.role === 'superadmin'" 
          class="text-[9.5px] px-1.5 py-0.5 rounded-full bg-white/15 text-white font-medium uppercase tracking-wider"
        >
          Superadmin
        </span>
        <span class="text-white/30">·</span>
        <span class="text-white/75 font-normal">
          {{ presenceStore.followingUser.activePageTitle || pick('Page {n}', 'Halaman {n}', { n: presenceStore.followingUser.activePageIndex + 1 }) }}
        </span>
      </div>

      <!-- Stop Action -->
      <button 
        type="button"
        @click.stop="presenceStore.stopFollowing()"
        class="ml-1.5 pl-2.5 border-l border-white/15 text-[11px] font-medium text-white/70 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
        :title="pick('Stop following (or press ESC)', 'Berhenti mengikuti (atau tekan ESC)')"
      >
        <span>{{ pick('Stop', 'Berhenti') }}</span>
        <span class="text-[9.5px] text-white/45 font-mono">ESC</span>
      </button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { usePresenceStore } from '../../stores/presenceStore.ts';
import { useI18n } from '../../i18n/index.ts';

const presenceStore = usePresenceStore();
const { pick } = useI18n();

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && presenceStore.followingUserId) {
    presenceStore.stopFollowing();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -8px);
}
</style>

