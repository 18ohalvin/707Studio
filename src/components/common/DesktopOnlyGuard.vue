<template>
  <div v-if="isMobileViewport && !isDismissed && !isPublicRoute" class="fixed inset-0 z-[9999] bg-[#0c0d0e] flex flex-col items-center justify-center p-8 text-center text-white">
    <div class="w-16 h-16 rounded-2xl bg-[#1e2023] border border-[#2c2f35] flex items-center justify-center mb-6 shadow-2xl">
      <Monitor class="w-8 h-8 text-white" />
    </div>
    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono font-medium mb-4">
      <AlertTriangle class="w-3.5 h-3.5" /> {{ pick('BEST ON DESKTOP', 'GUNAKAN DI KOMPUTER') }}
    </div>
    <h1 class="text-2xl font-bold tracking-tight text-white mb-2">707 Design Studio</h1>
    <p class="text-sm text-neutral-400 max-w-sm mb-6 leading-relaxed">
      {{ pick('Please open 707 Design Studio on a laptop or desktop computer for the best editing experience.', 'Buka 707 Design Studio di laptop atau komputer agar lebih nyaman saat mengedit.') }}
    </p>
    <div class="p-4 rounded-xl bg-[#212121] border border-white/10 text-xs text-neutral-400 max-w-xs text-left">
      <div class="font-semibold text-neutral-200 mb-1">{{ pick('Checking in guests at the door?', 'Mau scan tamu di pintu masuk?') }}</div>
      <div class="text-neutral-300 leading-relaxed">{{ pick('Use Campaign Hub or Door Scanner on your phone anytime.', 'Gunakan Campaign Hub atau Scanner Pintu langsung dari HP.') }}</div>
    </div>
    <button 
      type="button" 
      @click="isDismissed = true"
      class="mt-6 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-neutral-300 hover:text-white border border-white/20 transition-all cursor-pointer"
    >
      {{ pick('Continue Anyway', 'Lanjutkan Saja') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { Monitor, AlertTriangle } from 'lucide-vue-next';
import { useI18n } from '../../i18n/index.ts';

const { pick } = useI18n();

const route = useRoute();
const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1200);
const isMobileViewport = ref(typeof window !== 'undefined' ? window.innerWidth < 1024 : false);
const isDismissed = ref(false);

// The Campaign Hub is used on phones at the venue door (scanner, check-in),
// so it is exempt from the desktop-only notice like public pages are.
const isPublicRoute = computed(() => {
  return route.meta?.public === true || route.name === 'PublicDrop' || route.name === 'CampaignHub' || route.name === 'DoorScanner';
});

function handleResize() {
  windowWidth.value = window.innerWidth;
  isMobileViewport.value = window.innerWidth < 1024;
}

onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});
</script>
