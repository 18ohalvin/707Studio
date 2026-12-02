<template>
  <Teleport to="body">
    <Transition name="hub-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[95] studio-glass-scrim flex items-center justify-center p-3 sm:p-5 font-sans font-normal tracking-normal select-none"
        role="dialog"
        aria-modal="true"
        :aria-label="pick('Manage Account', 'Kelola Akun')"
        @click.self="emit('close')"
      >
        <div
          class="studio-glass-modal w-full max-w-[468px] max-h-[88vh] overflow-hidden flex flex-col animate-apple-pop"
          :class="isDark ? 'is-dark text-[#f5f5f5]' : 'text-[#111111]'"
          @click.stop
        >
          <!-- Header -->
          <div
            class="px-5 py-3.5 border-b-[0.5px] flex items-center justify-between gap-3 shrink-0"
            :class="isDark ? 'border-white/[0.08]' : 'border-black/[0.07]'"
          >
            <div class="min-w-0">
              <h2 class="text-[15px] font-medium tracking-[-0.015em] leading-tight">
                {{ pick('Manage Account', 'Kelola Akun') }}
              </h2>
              <p class="text-[11.5px] mt-0.5 truncate" :class="mutedTextClass">
                {{ roleLabel }} · {{ brandScopeLabel }}
              </p>
            </div>

            <button
              type="button"
              @click="emit('close')"
              class="size-7 rounded-full flex items-center justify-center cursor-pointer border-0 transition-colors apple-press shrink-0"
              :class="isDark ? 'bg-white/[0.08] hover:bg-white/[0.15] text-white' : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#111111]'"
              :aria-label="pick('Close', 'Tutup')"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Body: Focused Profile Editor Only (Zero Redundant Tabs) -->
          <div
            class="flex-1 min-h-0 overflow-y-auto px-5 py-4 no-scrollbar flex flex-col gap-4"
            :class="isDark ? 'bg-white/[0.01]' : 'bg-[#F6F6F8]/55'"
          >
            <!-- 1. Profile Photo Card -->
            <div :class="groupedCardClass">
              <div class="px-4 py-3.5 flex items-center justify-between gap-3.5">
                <div class="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    @click="triggerPhotoPicker"
                    :disabled="uploadingPhoto"
                    class="relative size-[52px] rounded-full overflow-hidden shrink-0 flex items-center justify-center text-[16px] font-semibold uppercase cursor-pointer border-[0.5px] group apple-press"
                    :class="isDark
                      ? 'bg-[#2c2c2e] text-white border-white/[0.14]'
                      : 'bg-[#111111] text-white border-black/[0.10]'"
                    :title="pick('Change profile photo', 'Ganti foto profil')"
                  >
                    <img
                      v-if="draftAvatarUrl"
                      :src="draftAvatarUrl"
                      :alt="draftName || displayName"
                      class="w-full h-full object-cover"
                    />
                    <span v-else>{{ draftInitials }}</span>
                    <span
                      class="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                    >
                      <Loader2 v-if="uploadingPhoto" class="w-4 h-4 animate-spin" />
                      <Camera v-else class="w-4 h-4" />
                    </span>
                  </button>

                  <div class="min-w-0">
                    <div class="text-[13px] font-medium leading-snug truncate">
                      {{ pick('Profile Photo', 'Foto Profil') }}
                    </div>
                    <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                      {{ pick('Shown in headers and comments.', 'Tampil di header dan komentar.') }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <input
                    ref="photoInputRef"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    class="sr-only"
                    @change="handlePhotoSelected"
                  />
                  <button
                    type="button"
                    :disabled="uploadingPhoto"
                    @click="triggerPhotoPicker"
                    class="editor-glass-btn h-[30px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer apple-press disabled:opacity-50"
                    :class="isDark ? 'is-dark' : ''"
                  >
                    <Loader2 v-if="uploadingPhoto" class="w-3 h-3 animate-spin text-[#0D72CB]" />
                    <Upload v-else class="w-3 h-3 opacity-70" />
                    <span>{{ uploadingPhoto ? pick('Uploading…', 'Mengunggah…') : pick('Upload', 'Unggah') }}</span>
                  </button>
                  <button
                    v-if="draftAvatarUrl"
                    type="button"
                    @click="draftAvatarUrl = ''"
                    class="h-[30px] px-2 rounded-full text-[11.5px] font-medium bg-transparent border-0 cursor-pointer transition-colors"
                    :class="isDark ? 'text-white/55 hover:text-rose-300' : 'text-[#6e6e73] hover:text-rose-600'"
                  >
                    {{ pick('Remove', 'Hapus') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- 2. Account Details -->
            <div :class="groupedCardClass">
              <div class="px-4 py-3.5 flex flex-col gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-[11px] font-medium" :class="mutedTextClass">
                    {{ pick('Display Name', 'Nama Tampilan') }}
                  </label>
                  <input
                    v-model="draftName"
                    type="text"
                    :placeholder="pick('Your name', 'Nama kamu')"
                    :class="inputClass"
                  />
                </div>

                <div class="flex flex-col gap-1">
                  <label class="text-[11px] font-medium" :class="mutedTextClass">
                    {{ pick('Phone / WhatsApp (optional)', 'Nomor HP / WhatsApp (opsional)') }}
                  </label>
                  <input
                    v-model="draftPhone"
                    type="tel"
                    :placeholder="pick('e.g. +62 812 3456 7890', 'mis. +62 812 3456 7890')"
                    :class="inputClass"
                  />
                </div>

                <div class="flex flex-col gap-1">
                  <label class="text-[11px] font-medium inline-flex items-center gap-1" :class="mutedTextClass">
                    <span>{{ pick('Work Email', 'Email Kantor') }}</span>
                    <InfoHint
                      :text="pick('Managed by your Studio admin. Contact an admin if you need to change your login email.', 'Diatur oleh admin Studio. Hubungi admin jika perlu mengganti email login.')"
                    />
                  </label>
                  <div
                    class="h-[34px] px-3 rounded-[10px] border-[0.5px] flex items-center justify-between gap-2 text-[12px]"
                    :class="isDark
                      ? 'bg-white/[0.03] border-white/[0.08] text-white/60'
                      : 'bg-black/[0.025] border-black/[0.06] text-[#525252]'"
                  >
                    <span class="truncate font-mono text-[11.5px]">{{ userEmail || '—' }}</span>
                    <button
                      v-if="userEmail"
                      type="button"
                      @click="copyEmail"
                      class="inline-flex items-center gap-1 text-[11px] font-sans font-medium bg-transparent border-0 cursor-pointer shrink-0 transition-colors"
                      :class="copiedEmail ? 'text-[#0D72CB]' : (isDark ? 'text-white/60 hover:text-white' : 'text-[#525252] hover:text-[#111111]')"
                    >
                      <Check v-if="copiedEmail" class="w-3 h-3" />
                      <Copy v-else class="w-3 h-3" />
                      <span>{{ copiedEmail ? pick('Copied', 'Disalin') : pick('Copy', 'Salin') }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 3. Change Password -->
            <div v-if="!isMasterEnvAdmin" :class="groupedCardClass">
              <div class="px-4 py-3 flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-[13px] font-medium leading-snug">{{ pick('Password', 'Kata Sandi') }}</div>
                  <div class="text-[11px] mt-0.5 leading-snug" :class="mutedTextClass">
                    {{ pick('Change your sign-in password.', 'Ubah kata sandi untuk masuk ke Studio.') }}
                  </div>
                </div>
                <button
                  type="button"
                  @click="showPasswordFields = !showPasswordFields"
                  class="editor-glass-btn h-[28px] px-3 rounded-full text-[11.5px] font-medium cursor-pointer apple-press shrink-0"
                  :class="isDark ? 'is-dark' : ''"
                >
                  {{ showPasswordFields ? pick('Cancel', 'Batal') : pick('Change', 'Ubah') }}
                </button>
              </div>

              <div v-if="showPasswordFields" :class="nestedWellClass">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div class="flex flex-col gap-1">
                    <label class="text-[11px] font-medium" :class="mutedTextClass">
                      {{ pick('New Password', 'Kata Sandi Baru') }}
                    </label>
                    <input
                      v-model="newPassword"
                      type="password"
                      autocomplete="new-password"
                      :placeholder="pick('Min. 4 characters', 'Min. 4 karakter')"
                      :class="inputClass"
                    />
                  </div>
                  <div class="flex flex-col gap-1">
                    <label class="text-[11px] font-medium" :class="mutedTextClass">
                      {{ pick('Confirm Password', 'Ulangi Kata Sandi') }}
                    </label>
                    <input
                      v-model="confirmPassword"
                      type="password"
                      autocomplete="new-password"
                      :placeholder="pick('Repeat password', 'Ulangi kata sandi')"
                      :class="inputClass"
                    />
                  </div>
                </div>
              </div>
            </div>

            <p v-if="profileError" class="text-[12px] text-rose-500 px-1">{{ profileError }}</p>
          </div>

          <!-- Footer -->
          <div
            class="px-5 py-3 border-t-[0.5px] flex items-center justify-end gap-2 shrink-0"
            :class="isDark ? 'bg-white/[0.02] border-white/[0.08]' : 'bg-black/[0.015] border-black/[0.07]'"
          >
            <button
              type="button"
              @click="emit('close')"
              class="editor-glass-btn h-[36px] px-4 rounded-full text-[12.5px] font-medium cursor-pointer apple-press"
              :class="isDark ? 'is-dark' : ''"
            >
              {{ pick('Cancel', 'Batal') }}
            </button>
            <button
              type="button"
              :disabled="!isProfileDirty || savingProfile || uploadingPhoto || !draftName.trim()"
              @click="handleSaveProfile"
              class="h-[36px] px-5 rounded-full text-[12.5px] font-medium cursor-pointer border-0 transition-all apple-press disabled:opacity-35 disabled:cursor-not-allowed"
              :class="isDark ? 'bg-white text-[#111111] hover:bg-neutral-200' : 'editor-primary-btn'"
            >
              {{ savingProfile ? pick('Saving…', 'Menyimpan…') : pick('Save Changes', 'Simpan Perubahan') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { X, Camera, Upload, Copy, Check, Loader2 } from 'lucide-vue-next';
import { useAuthStore } from '../../stores/authStore.ts';
import { useBrandStore } from '../../stores/brandStore.ts';
import { useEditorStore } from '../../stores/editorStore.ts';
import { useThemeStore } from '../../stores/themeStore.ts';
import { useI18n } from '../../i18n/index.ts';
import { uploadMediaDirectly } from '../../services/mediaService.ts';
import InfoHint from '../common/InfoHint.vue';

const props = withDefaults(defineProps<{
  isOpen: boolean;
  dark?: boolean;
}>(), {
  dark: undefined
});

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const authStore = useAuthStore();
const brandStore = useBrandStore();
const editorStore = useEditorStore();
const themeStore = useThemeStore();
const { pick } = useI18n();

const isDark = computed(() => (typeof props.dark === 'boolean' ? props.dark : themeStore.isDark));

const mutedTextClass = computed(() => (isDark.value ? 'text-white/45' : 'text-[#6e6e73]'));
const groupedCardClass = computed(() =>
  `rounded-[16px] border-[0.5px] divide-y-[0.5px] overflow-hidden transition-all duration-200 ${
    isDark.value
      ? 'bg-[#212121] border-white/[0.08] divide-white/[0.06]'
      : 'bg-white/95 border-black/[0.07] divide-black/[0.055] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
  }`
);
const nestedWellClass = computed(() =>
  `px-4 py-3 flex flex-col gap-2.5 ${isDark.value ? 'bg-white/[0.02]' : 'bg-black/[0.015]'}`
);
const inputClass = computed(() =>
  `w-full h-[34px] px-3 rounded-[10px] border-[0.5px] text-[12px] font-sans outline-none transition-colors ${
    isDark.value
      ? 'bg-white/[0.06] border-transparent text-[#F5F5F5] placeholder:text-white/35 focus:bg-white/[0.09] focus:border-[#0D72CB]/60'
      : 'bg-white border-black/[0.08] text-[#111111] placeholder:text-black/35 focus:border-[#0D72CB] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.02)]'
  }`
);

const draftName = ref('');
const draftPhone = ref('');
const draftAvatarUrl = ref('');
const showPasswordFields = ref(false);
const newPassword = ref('');
const confirmPassword = ref('');
const uploadingPhoto = ref(false);
const savingProfile = ref(false);
const profileError = ref('');
const copiedEmail = ref(false);
const photoInputRef = ref<HTMLInputElement | null>(null);

const isMasterEnvAdmin = computed(() => authStore.currentUser?.id === 'superadmin_master');
const userEmail = computed(() => authStore.currentUser?.email || '');
const displayName = computed(() => authStore.currentUser?.name || (authStore.isSuperAdmin ? 'Superadmin' : pick('Brand Team', 'Tim Brand')));

const roleLabel = computed(() => {
  if (authStore.isSuperAdmin) return 'Superadmin';
  const role = String(authStore.currentUser?.role || 'editor').toLowerCase();
  if (role === 'gate') return pick('Door Staff', 'Staf Pintu');
  if (role === 'viewer') return pick('View Only', 'Hanya Lihat');
  return pick('Brand Team', 'Tim Brand');
});

const brandScopeLabel = computed(() => {
  if (authStore.isSuperAdmin) return pick('All Brands', 'Semua Brand');
  const assigned = authStore.currentUser?.assignedBrands || [];
  if (assigned.includes('all')) return pick('All Brands', 'Semua Brand');
  if (assigned.length > 0) {
    return assigned
      .map(slug => brandStore.brands.find(b => b.slug === slug || b.id === slug)?.name || slug)
      .join(', ');
  }
  return brandStore.activeBrand?.name || 'Studio';
});

function computeInitials(name: string): string {
  const clean = (name || '707').trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

const draftInitials = computed(() => computeInitials(draftName.value || displayName.value));

const isProfileDirty = computed(() => {
  const u = authStore.currentUser;
  if (!u) return false;
  const nameChanged = draftName.value.trim() !== (u.name || '').trim();
  const phoneChanged = draftPhone.value.trim() !== (u.phone || '').trim();
  const avatarChanged = draftAvatarUrl.value !== (u.avatarUrl || '');
  const passEntered = showPasswordFields.value && newPassword.value.trim().length > 0;
  return nameChanged || phoneChanged || avatarChanged || passEntered;
});

function hydrateProfile() {
  const u = authStore.currentUser;
  draftName.value = u?.name || '';
  draftPhone.value = u?.phone || '';
  draftAvatarUrl.value = u?.avatarUrl || '';
  showPasswordFields.value = false;
  newPassword.value = '';
  confirmPassword.value = '';
  profileError.value = '';
}

function triggerPhotoPicker() {
  photoInputRef.value?.click();
}

function squareResizeImage(file: File, size = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable.'));
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

async function handlePhotoSelected(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  profileError.value = '';
  uploadingPhoto.value = true;
  try {
    const dataUrl = await squareResizeImage(file, 320);
    const uploaded = await uploadMediaDirectly({
      dataUrl,
      title: `Avatar · ${draftName.value.trim() || displayName.value}`,
      category: 'Photos',
      filename: `avatar_${Date.now()}.jpg`
    }).catch(() => null);
    draftAvatarUrl.value = uploaded?.url || dataUrl;
  } catch (err: any) {
    profileError.value = err?.message || pick('Could not process this image.', 'Gambar tidak bisa diproses.');
  } finally {
    uploadingPhoto.value = false;
  }
}

async function handleSaveProfile() {
  profileError.value = '';
  const cleanName = draftName.value.trim();
  if (!cleanName) {
    profileError.value = pick('Please enter a display name.', 'Masukkan nama tampilan.');
    return;
  }

  let nextPass: string | undefined;
  if (showPasswordFields.value && newPassword.value.trim()) {
    if (newPassword.value.trim().length < 4) {
      profileError.value = pick('Password must be at least 4 characters.', 'Kata sandi minimal 4 karakter.');
      return;
    }
    if (newPassword.value !== confirmPassword.value) {
      profileError.value = pick('Passwords do not match.', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }
    nextPass = newPassword.value.trim();
  }

  savingProfile.value = true;
  try {
    const res = await authStore.updateMyProfile({
      name: cleanName,
      phone: draftPhone.value.trim(),
      avatarUrl: draftAvatarUrl.value,
      password: nextPass
    });
    if (!res.ok) {
      profileError.value = res.error || pick('Could not save profile.', 'Gagal menyimpan profil.');
      return;
    }
    editorStore.showToast(pick('Profile updated.', 'Profil berhasil diperbarui.'));
    emit('close');
  } finally {
    savingProfile.value = false;
  }
}

async function copyEmail() {
  if (!userEmail.value) return;
  try {
    await navigator.clipboard.writeText(userEmail.value);
    copiedEmail.value = true;
    setTimeout(() => { copiedEmail.value = false; }, 1800);
  } catch {}
}

function onKeyDown(e: KeyboardEvent) {
  if (!props.isOpen) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close');
  }
}

watch(
  () => props.isOpen,
  (open) => {
    if (open) hydrateProfile();
  },
  { immediate: true }
);

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
