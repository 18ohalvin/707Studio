import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export type StudioLang = 'en' | 'id';

export const LANG_STORAGE_KEY = 'the707_lang';

export function detectInitialLang(): StudioLang {
  try {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get('lang') || '').toLowerCase();
      if (q === 'id' || q === 'en') return q;

      const saved = (window.localStorage.getItem(LANG_STORAGE_KEY) || '').toLowerCase();
      if (saved === 'id' || saved === 'en') return saved;

      const browser = String(
        (navigator.languages && navigator.languages[0]) || navigator.language || ''
      ).toLowerCase();
      if (browser.startsWith('id')) return 'id';
    }
  } catch {
    /* ignore storage/window errors */
  }
  return 'en';
}

function applyDocumentLang(next: StudioLang) {
  try {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', next);
    }
  } catch {
    /* ignore */
  }
}

export const useLocaleStore = defineStore('locale', () => {
  const lang = ref<StudioLang>(detectInitialLang());
  applyDocumentLang(lang.value);

  const isId = computed(() => lang.value === 'id');
  const isEn = computed(() => lang.value === 'en');

  function setLang(next: StudioLang) {
    if (next !== 'en' && next !== 'id') return;
    lang.value = next;
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LANG_STORAGE_KEY, next);
      }
    } catch {
      /* ignore */
    }
    applyDocumentLang(next);
  }

  function toggleLang() {
    setLang(lang.value === 'id' ? 'en' : 'id');
  }

  function pick(enText: string, idText: string): string {
    return lang.value === 'id' ? idText : enText;
  }

  return {
    lang,
    isId,
    isEn,
    setLang,
    toggleLang,
    pick
  };
});
