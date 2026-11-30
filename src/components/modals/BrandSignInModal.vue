<template>
  <Transition name="apple-modal-fade">
    <div 
      v-if="isOpen"
      class="fixed inset-0 z-[100] studio-glass-scrim flex items-center justify-center p-4 select-none font-sans"
      @click.self="emit('close')"
    >
      <!-- Modal Box -->
      <div 
        class="studio-glass-modal flex flex-col items-start p-6 w-full max-w-[420px] apple-modal-box animate-apple-pop"
        :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
        data-node-id="212:7461"
        data-name="Access your Brand Account Modal"
      >
        <!-- Modal Header -->
        <div class="flex flex-col gap-1.5 items-start w-full mb-5">
          <div class="flex items-center justify-between w-full">
            <h2
              class="font-sans text-[18px] font-medium leading-[24px] tracking-[-0.015em] whitespace-nowrap"
              :class="isDark ? 'text-white' : 'text-[#111111]'"
            >
              {{ activeRoleTab === 'brand' ? pick('Sign In', 'Masuk') : pick('Admin Sign In', 'Masuk Admin') }}
            </h2>
            <!-- Close Button -->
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
          <p
            class="font-sans text-[12.5px] font-normal leading-[18px] w-full"
            :class="isDark ? 'text-white/50' : 'text-black/48'"
          >
            {{ activeRoleTab === 'brand'
              ? pick('Sign in to build and manage your team campaigns.', 'Masuk untuk bikin dan kelola campaign tim kamu.')
              : pick('Enter the admin passkey to manage workspace settings.', 'Masukkan passkey admin untuk kelola pengaturan workspace.') }}
          </p>
        </div>

        <!-- Role Segmented Switcher -->
        <div
          class="w-full p-1 rounded-full flex items-center gap-1 mb-5 border-[0.5px]"
          :class="isDark ? 'bg-white/[0.05] border-white/10' : 'bg-black/[0.04] border-black/8'"
        >
          <button
            type="button"
            @click="activeRoleTab = 'brand'"
            :class="[
              'flex-1 h-[32px] px-3 rounded-full text-[12px] font-sans transition-all text-center cursor-pointer',
              activeRoleTab === 'brand' 
                ? 'apple-glass-btn-dark font-medium' 
                : (isDark ? 'bg-transparent text-white/55 hover:text-white font-normal' : 'bg-transparent text-black/55 hover:text-black font-normal')
            ]"
          >
            {{ pick('Team Account', 'Akun Tim') }}
          </button>
          <button
            type="button"
            @click="activeRoleTab = 'superadmin'"
            :class="[
              'flex-1 h-[32px] px-3 rounded-full text-[12px] font-sans transition-all text-center cursor-pointer',
              activeRoleTab === 'superadmin' 
                ? 'apple-glass-btn-dark font-medium' 
                : (isDark ? 'bg-transparent text-white/55 hover:text-white font-normal' : 'bg-transparent text-black/55 hover:text-black font-normal')
            ]"
          >
            {{ pick('Admin Passkey', 'Passkey Admin') }}
          </button>
        </div>

        <!-- Mode 1: Brand / Team Account Form -->
        <form v-if="activeRoleTab === 'brand'" @submit.prevent="handleBrandSignIn" class="flex flex-col w-full">
          <div class="flex flex-col gap-3.5 w-full">
            <!-- Field 1: Brand Email or Username -->
            <div class="w-full">
              <label
                class="font-sans text-[11px] font-medium uppercase tracking-[0.06em] mb-1.5 block"
                :class="isDark ? 'text-white/55' : 'text-black/55'"
              >
                {{ pick('Email or Brand Name', 'Email atau Nama Brand') }}
              </label>
              <input 
                v-model="brandId"
                ref="brandInputRef"
                type="text"
                autocomplete="username"
                :placeholder="pick('e.g. sarah@atmos.co.id or atmos', 'mis. sarah@atmos.co.id atau atmos')"
                required
                :class="[
                  'focus:outline-none rounded-[12px] h-[42px] px-3.5 font-sans text-[13px] transition-all w-full border-[0.5px]',
                  errorMessage 
                    ? 'border-red-400 bg-red-500/10 text-red-500' 
                    : (isDark
                      ? 'border-white/14 focus:border-white/35 bg-white/[0.07] text-white placeholder:text-white/35'
                      : 'border-black/14 focus:border-black/40 bg-white/75 text-[#111111] placeholder:text-black/35')
                ]"
                @input="errorMessage = ''"
              />
            </div>

            <!-- Field 2: Password / PIN with show/hide and forgot -->
            <div class="w-full">
              <div class="flex items-center justify-between mb-1.5">
                <label
                  class="font-sans text-[11px] font-medium uppercase tracking-[0.06em] block"
                  :class="isDark ? 'text-white/55' : 'text-black/55'"
                >
                  {{ pick('Password or PIN', 'Password atau PIN') }}
                </label>
                <button 
                  type="button"
                  @click="handleForgotPin"
                  class="font-sans text-[11.5px] transition-colors select-none cursor-pointer border-none bg-transparent"
                  :class="isDark ? 'text-white/45 hover:text-white' : 'text-black/45 hover:text-black'"
                >
                  {{ pick('Forgot?', 'Lupa?') }}
                </button>
              </div>
              <div 
                :class="[
                  'rounded-[12px] h-[42px] px-3.5 flex items-center justify-between transition-all w-full border-[0.5px]',
                  errorMessage 
                    ? 'border-red-400 bg-red-500/10' 
                    : (isDark
                      ? 'border-white/14 focus-within:border-white/35 bg-white/[0.07]'
                      : 'border-black/14 focus-within:border-black/40 bg-white/75')
                ]"
              >
                <input 
                  v-model="brandPin"
                  :type="showPin ? 'text' : 'password'"
                  autocomplete="current-password"
                  :placeholder="pick('Enter your password or PIN', 'Masukkan password atau PIN kamu')"
                  required
                  class="flex-1 min-w-0 bg-transparent font-sans text-[13px] focus:outline-none p-0 m-0 border-none"
                  :class="isDark ? 'text-white placeholder:text-white/35' : 'text-[#111111] placeholder:text-black/35'"
                  @input="errorMessage = ''"
                />
                <button 
                  type="button"
                  @click="showPin = !showPin"
                  class="cursor-pointer bg-transparent border-none p-1 shrink-0 ml-1.5 transition-colors"
                  :class="isDark ? 'text-white/45 hover:text-white' : 'text-black/40 hover:text-black'"
                  tabindex="-1"
                >
                  <EyeOff v-if="showPin" class="w-4 h-4" />
                  <Eye v-else class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Error Alert -->
          <div v-if="errorMessage" class="mt-3.5 p-2.5 rounded-[12px] bg-red-500/10 border-[0.5px] border-red-400/40 text-red-500 text-[12px] font-sans flex items-center gap-1.5 animate-apple-pop">
            <AlertCircle class="w-3.5 h-3.5 shrink-0" />
            <span>{{ errorMessage }}</span>
          </div>

          <!-- Sign In Button -->
          <div class="mt-5 w-full">
            <button 
              type="submit"
              :disabled="!brandId.trim() || !brandPin.trim()"
              class="apple-glass-btn-dark font-sans font-medium text-[13px] h-[42px] flex items-center justify-center rounded-full cursor-pointer w-full transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {{ pick('Sign In', 'Masuk') }}
            </button>
          </div>
        </form>

        <!-- Mode 2: Superadmin Passkey PIN Form -->
        <form v-else @submit.prevent="handleSuperadminSignIn" class="flex flex-col w-full">
          <div class="flex flex-col gap-3.5 w-full">
            <div class="w-full">
              <label
                class="font-sans text-[11px] font-medium uppercase tracking-[0.06em] mb-1.5 block"
                :class="isDark ? 'text-white/55' : 'text-black/55'"
              >
                {{ pick('Admin Passkey', 'Passkey Admin') }}
              </label>
              <div 
                :class="[
                  'rounded-[12px] h-[42px] px-3.5 flex items-center justify-between transition-all w-full border-[0.5px]',
                  errorMessage 
                    ? 'border-red-400 bg-red-500/10' 
                    : (isDark
                      ? 'border-white/14 focus-within:border-white/35 bg-white/[0.07]'
                      : 'border-black/14 focus-within:border-black/40 bg-white/75')
                ]"
              >
                <input 
                  v-model="superadminPin"
                  ref="superadminInputRef"
                  :type="showSuperadminPin ? 'text' : 'password'"
                  autocomplete="current-password"
                  :placeholder="pick('Enter admin passkey', 'Masukkan passkey admin')"
                  required
                  class="flex-1 min-w-0 bg-transparent font-sans text-[13px] focus:outline-none p-0 m-0 border-none"
                  :class="isDark ? 'text-white placeholder:text-white/35' : 'text-[#111111] placeholder:text-black/35'"
                  @input="errorMessage = ''"
                />
                <button 
                  type="button"
                  @click="showSuperadminPin = !showSuperadminPin"
                  class="cursor-pointer bg-transparent border-none p-1 shrink-0 ml-1.5 transition-colors"
                  :class="isDark ? 'text-white/45 hover:text-white' : 'text-black/40 hover:text-black'"
                  tabindex="-1"
                >
                  <EyeOff v-if="showSuperadminPin" class="w-4 h-4" />
                  <Eye v-else class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Error Alert -->
          <div v-if="errorMessage" class="mt-3.5 p-2.5 rounded-[12px] bg-red-500/10 border-[0.5px] border-red-400/40 text-red-500 text-[12px] font-sans flex items-center gap-1.5 animate-apple-pop">
            <AlertCircle class="w-3.5 h-3.5 shrink-0" />
            <span>{{ errorMessage }}</span>
          </div>

          <!-- Superadmin Submit Button -->
          <div class="mt-5 w-full">
            <button 
              type="submit"
              :disabled="!superadminPin.trim()"
              class="apple-glass-btn-dark font-sans font-medium text-[13px] h-[42px] flex items-center justify-center rounded-full cursor-pointer w-full transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {{ pick('Verify & Sign In', 'Verifikasi & Masuk') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import { X, Eye, EyeOff, AlertCircle } from 'lucide-vue-next';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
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
  (e: 'signed-in', brandName: string): void;
}>();

const brandStore = useBrandStore();
const editorStore = useEditorStore();
const authStore = useAuthStore();

const activeRoleTab = ref<'brand' | 'superadmin'>('brand');
const brandId = ref('');
const brandPin = ref('');
const superadminPin = ref('');
const showPin = ref(false);
const showSuperadminPin = ref(false);
const errorMessage = ref('');
const brandInputRef = ref<HTMLInputElement | null>(null);
const superadminInputRef = ref<HTMLInputElement | null>(null);

watch(() => props.isOpen, async (open) => {
  if (open) {
    brandId.value = '';
    brandPin.value = '';
    superadminPin.value = '';
    errorMessage.value = '';
    await nextTick();
    if (activeRoleTab.value === 'brand') {
      brandInputRef.value?.focus();
    } else {
      superadminInputRef.value?.focus();
    }
  }
});

watch(activeRoleTab, async (newTab) => {
  errorMessage.value = '';
  await nextTick();
  if (newTab === 'brand') {
    brandInputRef.value?.focus();
  } else {
    superadminInputRef.value?.focus();
  }
});

function handleForgotPin() {
  editorStore.showToast(
    pick(
      'Reach out to your admin or #707-design-studio-help to reset your PIN.',
      'Hubungi admin atau #707-design-studio-help buat reset PIN kamu ya.'
    )
  );
}

async function handleBrandSignIn() {
  errorMessage.value = '';
  const inputId = brandId.value.trim();
  
  if (authStore.users.length === 0) {
    await authStore.loadUsers();
  }
  if (brandStore.brands.length === 0) {
    await brandStore.loadBrands();
  }

  let res = await authStore.signIn(inputId, brandPin.value);
  if (!res.success) {
    // Retry fresh load from cloud server in case a new account was just created on another device
    await authStore.loadUsers();
    res = await authStore.signIn(inputId, brandPin.value);
  }

  if (!res.success) {
    errorMessage.value = res.error || pick('Incorrect email or password. Please try again.', 'Email atau password salah. Coba cek lagi ya.');
    return;
  }

  // Match or activate brand
  const found = brandStore.brands.find(b => 
    b.slug.toLowerCase() === inputId.toLowerCase() || 
    b.name.toLowerCase().includes(inputId.toLowerCase()) ||
    (authStore.currentUser?.assignedBrands && authStore.currentUser.assignedBrands.some(ub => ub.toLowerCase() === b.slug.toLowerCase() || ub.toLowerCase() === b.name.toLowerCase()))
  );
  if (found) {
    brandStore.setActiveBrand(found);
  }

  await editorStore.loadProjects();
  emit('signed-in', authStore.currentUser?.name || found?.name || inputId);
  emit('close');
}

async function handleSuperadminSignIn() {
  errorMessage.value = '';
  const success = await authStore.verifySuperAdmin(superadminPin.value);
  if (!success) {
    errorMessage.value = pick('That passkey didn’t match. Please try again.', 'Passkey tidak cocok. Coba lagi ya.');
    return;
  }
  await editorStore.loadProjects();
  emit('signed-in', 'Superadmin Lead');
  emit('close');
}
</script>
