// 707 Design Studio — Minimal Installable PWA Service Worker
// Enables Chrome/Edge URL-bar "Install App" and Safari standalone launches
// while staying strictly network-first so API data and fresh deploys are never stale.

const SW_VERSION = '707-studio-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== SW_VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API calls, WebSockets, or media uploads
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/uploads/') ||
    url.pathname.startsWith('/ws/')
  ) {
    return;
  }

  // Pass through to network so updates always land immediately
  event.respondWith(fetch(req));
});
