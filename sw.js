// Voiceoftaade PWA service worker.
// Cache only the public app shell and static assets; never cache account pages,
// signed ebook URLs, PDFs, EPUBs, or other private/personal content.
const CACHE_NAME = "voiceoftaade-app-shell-v7";
const APP_ROOT = new URL("./", self.location.href);
const SHELL_FILES = [
  new URL("./", self.location.href).href,
  new URL("index.html", APP_ROOT).href,
  new URL("manifest.webmanifest", APP_ROOT).href,
  new URL("assets/js/entry-gate.js?v=20261221-auth-entry", APP_ROOT).href,
  new URL("assets/js/public-entry-prompt.js?v=20261226-public-entry1", APP_ROOT).href,
  new URL("assets/css/public-entry-prompt.css?v=20261226-public-entry1", APP_ROOT).href,
  new URL("assets/icon-192.png", APP_ROOT).href,
  new URL("assets/icon-512.png", APP_ROOT).href,
  new URL("assets/voiceoftaade-app-icon.svg", APP_ROOT).href,
  new URL("assets/voiceoftaade-logo-on-light.svg", APP_ROOT).href,
  new URL("assets/voiceoftaade-logo-on-colour.svg", APP_ROOT).href
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL_FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("voiceoftaade-app-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request, { cache: "reload" });
        if (response && response.ok) await cache.put(request, response.clone());
        return response;
      } catch (_) {
        return (await cache.match(request)) ||
          (await cache.match(new URL("./", self.location.href).href)) ||
          (await cache.match(new URL("index.html", APP_ROOT).href));
      }
    })());
    return;
  }

  if (/\.(?:css|js|png|jpe?g|webp|svg|ico|woff2?)$/i.test(url.pathname) &&
      !/\.(?:pdf|epub)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request, { cache: "reload" });
        if (response && response.ok) await cache.put(request, response.clone());
        return response;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    })());
  }
});
