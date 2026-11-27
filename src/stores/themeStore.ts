import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export type StudioTheme = 'light' | 'dark';
export type StudioThemePref = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'the707_theme_v1';
const PREF_STORAGE_KEY = 'the707_theme_pref_v1';

export function resolveThemePref(pref: StudioThemePref): StudioTheme {
  if (pref === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }
  return pref === 'dark' ? 'dark' : 'light';
}

function readStoredThemePref(): StudioThemePref {
  if (typeof window === 'undefined') return 'light';
  try {
    const savedPref = localStorage.getItem(PREF_STORAGE_KEY);
    if (savedPref === 'light' || savedPref === 'dark' || savedPref === 'system') return savedPref;
    const legacy = localStorage.getItem(STORAGE_KEY);
    if (legacy === 'dark' || legacy === 'light') return legacy;
  } catch {
    // ignore storage failures
  }
  return 'light';
}

export function applyDocumentTheme(theme: StudioTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

let systemMediaBound = false;

export const useThemeStore = defineStore('theme', () => {
  const themePref = ref<StudioThemePref>(readStoredThemePref());
  const theme = ref<StudioTheme>(resolveThemePref(themePref.value));
  const isDark = computed(() => theme.value === 'dark');

  function bindSystemListener() {
    if (systemMediaBound || typeof window === 'undefined' || !window.matchMedia) return;
    systemMediaBound = true;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (themePref.value === 'system') {
        const resolved = mq.matches ? 'dark' : 'light';
        theme.value = resolved;
        applyDocumentTheme(resolved);
      }
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
    }
  }

  function setThemePref(nextPref: StudioThemePref, persist = true) {
    themePref.value = nextPref;
    const resolved = resolveThemePref(nextPref);
    theme.value = resolved;
    applyDocumentTheme(resolved);
    if (persist && typeof window !== 'undefined') {
      try {
        localStorage.setItem(PREF_STORAGE_KEY, nextPref);
        localStorage.setItem(STORAGE_KEY, resolved);
      } catch {
        // ignore
      }
    }
  }

  function setTheme(next: StudioTheme, persist = true) {
    setThemePref(next, persist);
  }

  function toggleTheme() {
    setThemePref(theme.value === 'dark' ? 'light' : 'dark');
  }

  function initTheme() {
    bindSystemListener();
    themePref.value = readStoredThemePref();
    theme.value = resolveThemePref(themePref.value);
    applyDocumentTheme(theme.value);
  }

  return {
    theme,
    themePref,
    isDark,
    setTheme,
    setThemePref,
    toggleTheme,
    initTheme
  };
});
