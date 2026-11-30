<template>
  <Transition name="apple-dock-fade">
    <div 
      v-if="isOpen" 
      class="fixed inset-0 z-[100] studio-glass-scrim flex items-center justify-center p-4 transition-all animate-apple-fade select-none font-sans"
      @click.self="emit('close')"
    >
      <div
        class="studio-glass-modal p-6 w-full max-w-[420px] flex flex-col gap-4 animate-apple-pop"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div
              class="size-8 rounded-full flex items-center justify-center border-[0.5px] shrink-0"
              :class="isDark ? 'bg-white/[0.08] border-white/15 text-white' : 'bg-black/[0.05] border-black/10 text-[#111111]'"
            >
              <ShieldCheck class="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h3 class="font-medium text-[15px] tracking-[-0.015em]" :class="isDark ? 'text-white' : 'text-[#111111]'">
                {{ pick('Admin Verification', 'Verifikasi Admin') }}
              </h3>
              <p class="text-[11.5px] font-normal" :class="isDark ? 'text-white/50' : 'text-black/48'">
                {{ pick('707 Studio Settings & Approvals', 'Pengaturan & Persetujuan 707 Studio') }}
              </p>
            </div>
          </div>
          <button 
            type="button"
            @click="emit('close')" 
            class="editor-drawer-close"
            :class="isDark ? 'is-dark' : ''"
            :title="pick('Close', 'Tutup')"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <p class="text-[12.5px] font-normal leading-relaxed" :class="isDark ? 'text-white/65' : 'text-black/62'">
          {{ pick('Settings access is limited to ', 'Halaman pengaturan hanya bisa diakses oleh akun ') }}<strong class="font-medium" :class="isDark ? 'text-white' : 'text-black'">Superadmin</strong>{{ pick(' accounts. Enter your passkey to manage team access, approvals, and brands.', '. Masukkan passkey kamu untuk kelola akses tim, persetujuan, dan brand.') }}
        </p>

        <form @submit.prevent="handleVerify" class="flex flex-col gap-3.5">
          <div class="flex flex-col gap-1.5">
            <label
              class="text-[11px] font-medium tracking-[0.06em] uppercase"
              :class="isDark ? 'text-white/55' : 'text-black/55'"
            >
              {{ pick('Admin Passkey', 'Passkey Admin') }}
            </label>
            <input 
              ref="passkeyInput"
              v-model="passkey"
              type="password"
              :placeholder="pick('Enter admin passkey', 'Masukkan passkey admin')"
              class="w-full h-[40px] px-3.5 rounded-[12px] border-[0.5px] text-[13px] font-sans outline-none transition-all"
              :class="isDark
                ? 'bg-white/[0.07] border-white/14 focus:border-white/35 text-white placeholder:text-white/35'
                : 'bg-white/75 border-black/14 focus:border-black/40 text-[#111111] placeholder:text-black/35'"
              autocomplete="current-password"
            />
          </div>

          <div v-if="errorMessage" class="flex items-center gap-1.5 text-red-500 text-[12px] font-sans">
            <AlertCircle class="w-3.5 h-3.5 shrink-0" />
            <span>{{ errorMessage }}</span>
          </div>

          <div class="flex items-center justify-end gap-2.5 mt-1">
            <button 
              type="button"
              @click="emit('close')"
              class="apple-glass-btn px-4 h-[36px] rounded-full text-[12.5px] font-medium cursor-pointer transition-all"
            >
              {{ pick('Cancel', 'Batal') }}
            </button>
            <button 
              type="submit"
              class="apple-glass-btn-dark px-5 h-[36px] rounded-full text-[12.5px] font-medium cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <Key class="w-3.5 h-3.5" />
              <span>{{ pick('Unlock Settings', 'Buka Pengaturan') }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import { ShieldCheck, AlertCircle, Key, X } from 'lucide-vue-next';
import { useAuthStore } from '../../stores/authStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';

const themeStore = useThemeStore();
const { pick } = useI18n();
const isDark = computed(() => themeStore.isDark);

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'verified'): void;
}>();

const authStore = useAuthStore();
const passkey = ref('');
const errorMessage = ref('');
const passkeyInput = ref<HTMLInputElement | null>(null);

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      passkey.value = '';
      errorMessage.value = '';
      nextTick(() => {
        passkeyInput.value?.focus();
      });
    }
  }
);

async function handleVerify() {
  if (!passkey.value) {
    errorMessage.value = pick('Please enter your passkey first.', 'Masukkan passkey dulu ya.');
    return;
  }

  const success = await authStore.verifySuperAdmin(passkey.value);
  if (success) {
    emit('verified');
    emit('close');
  } else {
    errorMessage.value = pick('That passkey didn’t match. Please try again.', 'Passkey tidak cocok. Coba lagi ya.');
    passkey.value = '';
  }
}
</script>
