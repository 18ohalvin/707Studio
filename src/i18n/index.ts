import { computed } from 'vue';
import { useLocaleStore, type StudioLang } from '../stores/localeStore.ts';

export type { StudioLang };
export type BilingualDict<K extends string = string> = {
  readonly en: Readonly<Record<K, string>>;
  readonly id: Readonly<Record<K, string>>;
};

export function formatTemplate(template: string, vars?: Record<string, string | number | undefined>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
}

export function useI18n<K extends string = string>(dict?: BilingualDict<K>) {
  const localeStore = useLocaleStore();
  const lang = computed(() => localeStore.lang);
  const isId = computed(() => localeStore.isId);

  function t(key: K, vars?: Record<string, string | number | undefined>): string {
    if (!dict) return String(key);
    const table = dict[localeStore.lang] || dict.en;
    const raw = table[key] ?? dict.en[key] ?? String(key);
    return formatTemplate(raw, vars);
  }

  function pick(enText: string, idText: string, vars?: Record<string, string | number | undefined>): string {
    const raw = localeStore.lang === 'id' ? idText : enText;
    return formatTemplate(raw, vars);
  }

  return {
    lang,
    isId,
    setLang: localeStore.setLang,
    toggleLang: localeStore.toggleLang,
    t,
    pick
  };
}
