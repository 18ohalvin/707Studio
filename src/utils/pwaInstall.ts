import { computed, ref } from 'vue';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null);
const isInstalled = ref(false);
let initialized = false;

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const iosStandalone = Boolean((window.navigator as any)?.standalone);
  return Boolean(mq || iosStandalone);
}

function detectSafariInfo(): { isSafari: boolean; isIos: boolean } {
  if (typeof navigator === 'undefined') return { isSafari: false, isIos: false };
  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|FxiOS|OPR|SamsungBrowser/i.test(ua);
  return { isSafari, isIos };
}

export function initPwaInstall() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  isInstalled.value = detectStandalone();

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt.value = e as BeforeInstallPromptEvent;
  });

  window.addEventListener('appinstalled', () => {
    isInstalled.value = true;
    deferredPrompt.value = null;
  });

  // Register lightweight service worker for Chrome/Edge URL-bar installability
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // Non-blocking: app still works normally if SW registration is blocked
      });
    });
  }
}

export function usePwaInstall() {
  initPwaInstall();

  const { isSafari, isIos } = detectSafariInfo();

  const canPromptNativeInstall = computed(() => !isInstalled.value && Boolean(deferredPrompt.value));
  const showInstallOption = computed(() => !isInstalled.value && (Boolean(deferredPrompt.value) || isSafari));

  async function triggerInstall(): Promise<'accepted' | 'dismissed' | 'safari_hint' | 'unavailable'> {
    if (isInstalled.value) return 'unavailable';
    if (deferredPrompt.value) {
      try {
        await deferredPrompt.value.prompt();
        const choice = await deferredPrompt.value.userChoice;
        if (choice.outcome === 'accepted') {
          isInstalled.value = true;
          deferredPrompt.value = null;
        }
        return choice.outcome;
      } catch {
        return 'dismissed';
      }
    }
    if (isSafari) return 'safari_hint';
    return 'unavailable';
  }

  return {
    isInstalled,
    isSafari,
    isIos,
    canPromptNativeInstall,
    showInstallOption,
    triggerInstall
  };
}
