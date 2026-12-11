import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { apiJson, setToken, clearToken, getToken } from '../services/apiClient.ts';
import { useBrandStore } from './brandStore.ts';

/** 'gate' is door security: the door scanner for one campaign, nothing else. */
export type UserRole = 'superadmin' | 'editor' | 'viewer' | 'gate';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role: UserRole;
  assignedBrands: string[];
  /** Gate accounts: the one campaign (project id) they may scan, and when the account stops working. */
  assignedProject?: string;
  expiresAt?: string | null;
  stationMode?: 'in' | 'out' | 'both';
  deviceLabel?: string;
  avatarUrl?: string;
  status: 'active' | 'pending' | 'suspended';
  createdAt: string;
  lastActiveAt?: string;
}

const DEFAULT_USERS: UserAccount[] = [];

const SUPERADMIN_STORAGE_KEY = '707_superadmin_auth';
const CURRENT_USER_STORAGE_KEY = '707_current_user';
const USERS_STORAGE_KEY = '707_team_users';

export const useAuthStore = defineStore('auth', () => {
  const isSuperAdmin = ref<boolean>(false);
  const users = ref<UserAccount[]>([...DEFAULT_USERS]);
  const currentUser = ref<UserAccount | null>(null);

  const isAuthenticated = computed(() => {
    return isSuperAdmin.value || currentUser.value !== null;
  });

  async function loadUsers() {
    try {
      const res = await apiJson<{ success: boolean; data: UserAccount[] }>('/api/users');
      if (res && res.success && Array.isArray(res.data)) {
        users.value = res.data;
        return;
      }
    } catch (e) {
      console.warn('[AuthStore] Error loading users from cloud server:', e);
    }
  }

  // Initialize from storage
  function initAuth() {
    // Only after a session exists — the account list is behind sign-in now.
    if (getToken()) loadUsers();
    try {
      if (typeof localStorage !== 'undefined') {
        const isLoggedOut = localStorage.getItem('707_logged_out');
        // An account without a token cannot reach the API, so showing it as
        // signed in only produces saves that silently fail.
        if (isLoggedOut === 'true' || !getToken()) {
          isSuperAdmin.value = false;
          currentUser.value = null;
          return;
        }
        const adminStored = localStorage.getItem(SUPERADMIN_STORAGE_KEY);
        const userStored = localStorage.getItem(CURRENT_USER_STORAGE_KEY);

        if (userStored) {
          try {
            const parsedUser = JSON.parse(userStored);
            currentUser.value = parsedUser;
            isSuperAdmin.value = parsedUser.role === 'superadmin' || adminStored === 'true';
            const brandStore = useBrandStore();
            brandStore.syncActiveBrandWithUser(parsedUser);
          } catch {
            currentUser.value = null;
            isSuperAdmin.value = false;
          }
        } else if (adminStored === 'true') {
          isSuperAdmin.value = true;
          currentUser.value = {
            id: 'superadmin_master',
            name: 'Superadmin',
            email: 'admin@707designstudio.internal',
            role: 'superadmin',
            assignedBrands: ['all'],
            status: 'active',
            createdAt: new Date().toISOString()
          };
        } else {
          isSuperAdmin.value = false;
          currentUser.value = null;
        }
      }
    } catch {
      currentUser.value = null;
      isSuperAdmin.value = false;
    }
  }

  function applySession(user: UserAccount, superAdmin: boolean, token: string) {
    setToken(token);
    isSuperAdmin.value = superAdmin;
    currentUser.value = user;
    try {
      if (superAdmin) {
        localStorage.setItem(SUPERADMIN_STORAGE_KEY, 'true');
      } else {
        localStorage.removeItem(SUPERADMIN_STORAGE_KEY);
      }
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
      localStorage.removeItem('707_logged_out');
      const brandStore = useBrandStore();
      brandStore.syncActiveBrandWithUser(user);
    } catch {}
  }

  /**
   * Signs in against the server.
   *
   * The browser used to download every account, passwords included, and compare
   * them itself — so anyone could read them straight from /api/users, and the
   * superadmin passkeys were constants in a public repository. The server is
   * the only thing that checks a password now, and it issues the token that the
   * rest of the API requires.
   */
  async function signIn(identifier: string, pass: string): Promise<{ success: boolean; error?: string }> {
    const cleanId = (identifier || '').trim();
    const cleanPass = (pass || '').trim();

    if (!cleanPass) {
      return { success: false, error: 'Please enter your password or PIN.' };
    }

    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId, password: cleanPass })
      });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data?.success || !data?.token) {
        return { success: false, error: data?.error || 'Incorrect credentials. Please try again.' };
      }

      applySession(data.user as UserAccount, Boolean(data.isSuperAdmin), data.token);
      if (data.user?.role !== 'gate') {
        await loadUsers();
      }
      return { success: true };
    } catch {
      // Unit tests only: they run without a server and register mock users in
      // the store. Vite strips this branch from production builds, so the
      // browser never decides on its own that a password is correct.
      if ((import.meta as any).env?.MODE !== 'test') {
        return { success: false, error: 'Cannot reach the server. Check your connection and try again.' };
      }
      const matched = users.value.find(u => 
        (u.email.toLowerCase() === cleanId.toLowerCase() || 
         u.name.toLowerCase() === cleanId.toLowerCase() || 
         u.id === cleanId ||
         (u.assignedBrands && u.assignedBrands.some(b => b.toLowerCase() === cleanId.toLowerCase()))) && 
        u.password === cleanPass
      );
      if (matched) {
        applySession(matched, matched.role === 'superadmin', 'mock_token');
        return { success: true };
      }
      return { success: false, error: 'Cannot reach the server. Check your connection and try again.' };
    }
  }

  async function signInWithGateCode(code: string): Promise<{ success: boolean; error?: string }> {
    const cleanCode = (code || '').trim();
    if (!cleanCode) {
      return { success: false, error: 'Please enter the scanner Access Code.' };
    }
    try {
      const res = await fetch('/api/auth/gate-signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleanCode })
      });
      const data = await res.json().catch(() => ({} as any));
      if (!res.ok || !data?.success || !data?.token) {
        return { success: false, error: data?.error || 'Invalid scanner Access Code.' };
      }
      applySession(data.user as UserAccount, false, data.token);
      return { success: true };
    } catch {
      return { success: false, error: 'Cannot reach the server. Check your connection and try again.' };
    }
  }

  async function checkEmail(email: string): Promise<{ exists: boolean; name?: string; role?: string; status?: string; emailVerified?: boolean; error?: string }> {
    const clean = (email || '').trim().toLowerCase();
    if (!clean) return { exists: false, error: 'Please enter your email.' };

    try {
      const res = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        return {
          exists: Boolean(data.exists),
          name: data.name,
          role: data.role,
          status: data.status,
          emailVerified: data.emailVerified
        };
      }
    } catch (e) {
      console.warn('[AuthStore] checkEmail server query failed, checking client data:', e);
    }

    if (users.value.length === 0) {
      await loadUsers();
    }
    const matched = users.value.find(u => 
      (u.email || '').toLowerCase() === clean ||
      (u.id || '').toLowerCase() === clean ||
      (u.name || '').toLowerCase() === clean ||
      (u.assignedBrands && u.assignedBrands.some(b => b.toLowerCase() === clean))
    );
    return { exists: Boolean(matched), name: matched?.name, status: matched?.status };
  }

  async function registerRequest(payload: { name: string; email: string; password?: string; role?: string; brand?: string; skipOtp?: boolean }): Promise<{ success: boolean; otpSent?: boolean; data?: any; error?: string }> {
    try {
      const res = await fetch('/api/auth/register-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        return { success: true, otpSent: Boolean(data.otpSent), data: data.data };
      }
      return { success: false, otpSent: false, error: data?.error || 'Failed to submit registration request.' };
    } catch (e: any) {
      // Never pretend it worked: a request that only exists in this browser is never seen by the superadmin.
      console.warn('[AuthStore] registerRequest server error:', e);
      return { success: false, otpSent: false, error: 'No connection — check your signal and try again.' };
    }
  }

  async function resendEmailOtp(email: string): Promise<{ success: boolean; retryAfter?: number; error?: string }> {
    const clean = (email || '').trim().toLowerCase();
    if (!clean) return { success: false, error: 'Email is required.' };
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        return { success: true };
      }
      return {
        success: false,
        retryAfter: typeof data?.retryAfter === 'number' ? data.retryAfter : undefined,
        error: data?.error || 'Could not resend verification code.'
      };
    } catch (e: any) {
      console.warn('[AuthStore] resendEmailOtp error:', e);
      return { success: false, error: 'No connection — check your signal and try again.' };
    }
  }

  async function verifyEmailOtp(email: string, code: string): Promise<{ success: boolean; verified?: boolean; status?: string; code?: string; error?: string }> {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanCode = (code || '').replace(/\D/g, '').trim();
    if (!cleanEmail || cleanCode.length !== 6) {
      return { success: false, error: 'Please enter all 6 digits.' };
    }
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, code: cleanCode })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        return { success: true, verified: true, status: data.status };
      }
      return {
        success: false,
        code: data?.code,
        error: data?.error || 'Incorrect verification code. Please try again.'
      };
    } catch (e: any) {
      console.warn('[AuthStore] verifyEmailOtp error:', e);
      return { success: false, error: 'No connection — check your signal and try again.' };
    }
  }

  /** Superadmin tab: no account id, only the studio passkey. */
  async function verifySuperAdmin(passkey: string): Promise<boolean> {
    const res = await signIn('', passkey);
    return res.success && isSuperAdmin.value;
  }

  function signOut() {
    isSuperAdmin.value = false;
    currentUser.value = null;
    try {
      localStorage.removeItem(SUPERADMIN_STORAGE_KEY);
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
      localStorage.removeItem('707_active_brand');
      localStorage.removeItem('707_auth_token');
      clearToken();
      localStorage.setItem('707_logged_out', 'true');
      const brandStore = useBrandStore();
      brandStore.setActiveBrand(null);
    } catch {}
  }

  function exitSuperAdmin() {
    isSuperAdmin.value = false;
    currentUser.value = users.value.find(u => u.role !== 'superadmin') || null;
    try {
      localStorage.removeItem(SUPERADMIN_STORAGE_KEY);
      if (currentUser.value) {
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser.value));
      } else {
        localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
      }
    } catch {}
  }

  async function addUser(user: Omit<UserAccount, 'id' | 'createdAt'>): Promise<UserAccount> {
    // Wait for the server: showing the account before it is saved made failed
    // invites look successful until the next reload.
    const res = await apiJson<{ success: boolean; data: UserAccount; error?: string }>('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    if (!res?.success || !res.data) {
      throw new Error(res?.error || 'Could not create account.');
    }
    const saved = res.data;
    // Inviting a pending applicant's email takes over their request: replace, don't duplicate.
    users.value = [saved, ...users.value.filter(u => u.id !== saved.id && (u.email || '').toLowerCase() !== (saved.email || '').toLowerCase())];
    return saved;
  }

  async function updateUser(id: string, updates: Partial<UserAccount>): Promise<boolean> {
    const idx = users.value.findIndex(u => u.id === id);
    if (idx !== -1) {
      users.value[idx] = { ...users.value[idx], ...updates };
    }
    const isSelf =
      currentUser.value &&
      (currentUser.value.id === id ||
        (currentUser.value.email && currentUser.value.email.toLowerCase() === id.toLowerCase()));
    if (isSelf && currentUser.value) {
      const { password: _omitPass, ...safeUpdates } = updates;
      currentUser.value = { ...currentUser.value, ...safeUpdates };
      try {
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser.value));
      } catch {}
    }
    try {
      const res = await apiJson<{ success?: boolean; data?: UserAccount }>(`/api/users/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (isSelf && res?.data && currentUser.value) {
        currentUser.value = { ...currentUser.value, ...res.data };
        try {
          localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser.value));
        } catch {}
      }
      return true;
    } catch (e) {
      console.error('[AuthStore] Failed to update user on cloud server:', e);
      return false;
    }
  }

  async function updateMyProfile(updates: {
    name?: string;
    phone?: string;
    avatarUrl?: string;
    password?: string;
  }): Promise<{ ok: boolean; error?: string }> {
    const me = currentUser.value;
    if (!me) {
      return { ok: false, error: 'Not signed in.' };
    }
    const payload: Partial<UserAccount> = {};
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.phone !== undefined) payload.phone = updates.phone.trim();
    if (updates.avatarUrl !== undefined) payload.avatarUrl = updates.avatarUrl;
    if (updates.password !== undefined && updates.password.trim()) {
      payload.password = updates.password.trim();
    }

    const { password: _omitPass, ...safeUpdates } = payload;
    currentUser.value = { ...me, ...safeUpdates };
    const idx = users.value.findIndex(u => u.id === me.id);
    if (idx !== -1) {
      users.value[idx] = { ...users.value[idx], ...safeUpdates };
    }
    try {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser.value));
    } catch {}

    // Master env-password superadmin session has no row in users table; persist locally for name/avatar
    if (me.id === 'superadmin_master') {
      if (payload.password) {
        return { ok: false, error: 'Master admin password is set in server environment settings.' };
      }
      return { ok: true };
    }

    try {
      const res = await apiJson<{ success?: boolean; data?: UserAccount; error?: string }>(
        `/api/users/${encodeURIComponent(me.id)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );
      if (res?.success === false) {
        return { ok: false, error: res.error || 'Could not save profile.' };
      }
      if (res?.data && currentUser.value) {
        currentUser.value = { ...currentUser.value, ...res.data };
        const syncedIdx = users.value.findIndex(u => u.id === me.id);
        if (syncedIdx !== -1) {
          users.value[syncedIdx] = { ...users.value[syncedIdx], ...res.data };
        }
        try {
          localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(currentUser.value));
        } catch {}
      }
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Could not save profile.' };
    }
  }

  async function removeUser(id: string): Promise<boolean> {
    users.value = users.value.filter(u => u.id !== id);
    try {
      await apiJson(`/api/users/${id}`, {
        method: 'DELETE'
      });
      return true;
    } catch (e) {
      console.error('[AuthStore] Failed to delete user from cloud server:', e);
      return false;
    }
  }

  async function updateUserPassword(id: string, newPassword: string): Promise<boolean> {
    // Sent straight to the server; the clear-text value must not sit in the local user list.
    try {
      await apiJson(`/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword.trim() })
      });
      return true;
    } catch (e) {
      console.error('[AuthStore] Failed to reset password on cloud server:', e);
      return false;
    }
  }

  async function assignBrandPic(brandSlug: string, userId: string): Promise<boolean> {
    const user = users.value.find(u => u.id === userId);
    if (user) {
      const currentBrands = user.assignedBrands || [];
      if (!currentBrands.includes(brandSlug)) {
        const updatedBrands = [...currentBrands, brandSlug];
        return updateUser(userId, { assignedBrands: updatedBrands });
      }
      return true;
    }
    return false;
  }

  async function unassignBrandPic(brandSlug: string, userId: string): Promise<boolean> {
    const user = users.value.find(u => u.id === userId);
    if (user) {
      const updatedBrands = (user.assignedBrands || []).filter(b => b !== brandSlug);
      return updateUser(userId, { assignedBrands: updatedBrands });
    }
    return false;
  }

  function getBrandPics(brandSlug: string): UserAccount[] {
    return users.value.filter(u => u.assignedBrands && (u.assignedBrands.includes(brandSlug) || u.assignedBrands.includes('all')));
  }

  initAuth();

  return {
    isSuperAdmin,
    currentUser,
    isAuthenticated,
    users,
    initAuth,
    loadUsers,
    verifySuperAdmin,
    signIn,
    signInWithGateCode,
    checkEmail,
    registerRequest,
    resendEmailOtp,
    verifyEmailOtp,
    signOut,
    exitSuperAdmin,
    addUser,
    updateUser,
    updateMyProfile,
    removeUser,
    updateUserPassword,
    assignBrandPic,
    unassignBrandPic,
    getBrandPics
  };
});
