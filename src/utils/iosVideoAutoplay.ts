import type { Directive } from 'vue';

interface ManagedVideoEl extends HTMLVideoElement {
  __iosAutoplayCleanup?: () => void;
  __iosAutoplaySrc?: string;
  __iosAutoplayLoop?: boolean;
}

function enforceInlineMuted(el: HTMLVideoElement, loop: boolean) {
  el.muted = true;
  el.defaultMuted = true;
  el.playsInline = true;
  el.autoplay = true;
  el.loop = loop;
  el.controls = false;
  el.setAttribute('muted', '');
  el.setAttribute('playsinline', '');
  el.setAttribute('webkit-playsinline', '');
  el.setAttribute('autoplay', '');
  el.setAttribute('disableRemotePlayback', '');
  if (loop) {
    el.setAttribute('loop', '');
  } else {
    el.removeAttribute('loop');
  }
}

/**
 * Vue directive guaranteeing silent inline video autoplay on iOS Safari & iOS Chrome (WebKit).
 *
 * Vue's `:muted` / `muted` binding does not always emit the HTML `muted` attribute before
 * WebKit evaluates autoplay eligibility, causing iOS Safari/Chrome to silently block playback.
 * This directive sets both DOM properties and HTML attributes, kicks `.play()` across media
 * lifecycle events, and attaches a passive first-touch fallback (for iOS Low Power Mode).
 *
 * Directive value controls looping (`true` by default; pass `false` for play-once mode).
 */
export const vIosAutoplay: Directive<ManagedVideoEl, boolean | undefined> = {
  mounted(el, binding) {
    const loop = binding.value !== false;
    el.__iosAutoplayLoop = loop;
    el.__iosAutoplaySrc = el.getAttribute('src') || '';
    enforceInlineMuted(el, loop);

    let gestureArmed = false;

    const removeGestureUnlock = () => {
      if (!gestureArmed) return;
      gestureArmed = false;
      window.removeEventListener('touchstart', onFirstGesture, true);
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('click', onFirstGesture, true);
    };

    const tryPlay = () => {
      const shouldLoop = el.__iosAutoplayLoop !== false;
      if (!shouldLoop && el.ended) return;
      enforceInlineMuted(el, shouldLoop);
      const promise = el.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(() => {
            removeGestureUnlock();
          })
          .catch(() => {
            // iOS Low Power Mode or strict autoplay policy — unlock cleanly on first tap/scroll touch
            if (!gestureArmed) {
              gestureArmed = true;
              window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
              window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
              window.addEventListener('click', onFirstGesture, { capture: true, passive: true });
            }
          });
      }
    };

    const onFirstGesture = () => {
      removeGestureUnlock();
      tryPlay();
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && el.paused) {
        tryPlay();
      }
    };

    el.addEventListener('loadedmetadata', tryPlay);
    el.addEventListener('loadeddata', tryPlay);
    el.addEventListener('canplay', tryPlay);
    document.addEventListener('visibilitychange', onVisibility);

    el.__iosAutoplayCleanup = () => {
      removeGestureUnlock();
      el.removeEventListener('loadedmetadata', tryPlay);
      el.removeEventListener('loadeddata', tryPlay);
      el.removeEventListener('canplay', tryPlay);
      document.removeEventListener('visibilitychange', onVisibility);
    };

    // Kick initial load/play on next microtask so iOS WebKit sees the attributes first
    queueMicrotask(() => {
      if (el.readyState === 0) {
        try { el.load(); } catch {}
      }
      tryPlay();
    });
  },

  updated(el, binding) {
    const nextLoop = binding.value !== false;
    const prevLoop = el.__iosAutoplayLoop !== false;
    el.__iosAutoplayLoop = nextLoop;
    enforceInlineMuted(el, nextLoop);

    const nextSrc = el.getAttribute('src') || '';
    if (nextSrc && nextSrc !== el.__iosAutoplaySrc) {
      el.__iosAutoplaySrc = nextSrc;
      try { el.load(); } catch {}
      el.play().catch(() => {});
      return;
    }

    // If editor re-enabled looping after a play-once video finished, restart playback smoothly
    if (!prevLoop && nextLoop && el.ended) {
      try { el.currentTime = 0; } catch {}
      el.play().catch(() => {});
    }
  },

  beforeUnmount(el) {
    el.__iosAutoplayCleanup?.();
    delete el.__iosAutoplayCleanup;
  }
};
