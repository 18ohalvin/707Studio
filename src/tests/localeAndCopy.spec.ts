import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useLocaleStore, detectInitialLang } from '../stores/localeStore.ts';
import { useI18n } from '../i18n/index.ts';
import { PROFILE_DICT } from '../i18n/profile.ts';
import { RULES_DICT } from '../i18n/rules.ts';

describe('localeStore & bilingual EN/ID copy', () => {
  const mem = new Map<string, string>();
  let docLang = 'en';
  const origWindow = (globalThis as any).window;
  const origDoc = (globalThis as any).document;

  function mockWindow(search = '') {
    const storage = {
      getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
      setItem: (k: string, v: string) => mem.set(k, String(v)),
      removeItem: (k: string) => mem.delete(k)
    };
    (globalThis as any).window = {
      location: { search },
      localStorage: storage
    };
    (globalThis as any).document = {
      documentElement: {
        setAttribute: (k: string, v: string) => {
          if (k === 'lang') docLang = v;
        }
      }
    };
  }

  beforeEach(() => {
    mem.clear();
    docLang = 'en';
    mockWindow('');
    setActivePinia(createPinia());
  });

  afterEach(() => {
    if (origWindow === undefined) delete (globalThis as any).window;
    else (globalThis as any).window = origWindow;
    if (origDoc === undefined) delete (globalThis as any).document;
    else (globalThis as any).document = origDoc;
  });

  it('defaults to English and persists language changes under the707_lang', () => {
    const store = useLocaleStore();
    store.setLang('en');
    expect(store.lang).toBe('en');
    expect(store.isEn).toBe(true);
    expect(store.isId).toBe(false);
    expect(mem.get('the707_lang')).toBe('en');
    expect(docLang).toBe('en');

    store.setLang('id');
    expect(store.lang).toBe('id');
    expect(store.isId).toBe(true);
    expect(mem.get('the707_lang')).toBe('id');
    expect(docLang).toBe('id');

    store.toggleLang();
    expect(store.lang).toBe('en');
  });

  it('prefers ?lang= query param over saved localStorage', () => {
    mem.set('the707_lang', 'en');
    mockWindow('?lang=id');
    expect(detectInitialLang()).toBe('id');

    mem.set('the707_lang', 'id');
    mockWindow('?lang=en');
    expect(detectInitialLang()).toBe('en');
  });

  it('interpolates variables via pick() and t() in both EN and ID', () => {
    const store = useLocaleStore();
    const { t, pick } = useI18n(RULES_DICT);

    store.setLang('en');
    expect(pick('Synced {n} guests', '{n} tamu diperbarui', { n: 12 })).toBe('Synced 12 guests');
    expect(t('tabRegistration')).toBe('Registration');

    store.setLang('id');
    expect(pick('Synced {n} guests', '{n} tamu diperbarui', { n: 12 })).toBe('12 tamu diperbarui');
    expect(t('tabRegistration')).toBe('Pendaftaran');
  });

  it('maintains 100% EN/ID key parity and non-empty strings across dictionaries', () => {
    for (const dict of [PROFILE_DICT, RULES_DICT]) {
      const enKeys = Object.keys(dict.en).sort();
      const idKeys = Object.keys(dict.id).sort();
      expect(idKeys).toEqual(enKeys);
      const enMap = dict.en as Record<string, string>;
      const idMap = dict.id as Record<string, string>;
      for (const key of enKeys) {
        expect(enMap[key].trim().length, `empty en.${key}`).toBeGreaterThan(0);
        expect(idMap[key].trim().length, `empty id.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('avoids technical developer jargon in RULES_DICT', () => {
    const banned = [/\bSMTP\b/i, /\bnormalized\b/i, /\bdispatch\b/i, /\bpayload\b/i];
    for (const [lang, entries] of Object.entries(RULES_DICT)) {
      for (const [key, val] of Object.entries(entries)) {
        for (const rx of banned) {
          expect(rx.test(val), `${lang}.${key} matched jargon ${rx}: "${val}"`).toBe(false);
        }
      }
    }
  });
});
