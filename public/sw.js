/* Prime Recruitment Group service worker.
   Safe caching only: static app-shell assets from this origin.
   Never caches Supabase API/auth responses, form POSTs, or cross-origin data. */
const CACHE = "prg-static-v2";
// Works at domain root (Netlify) and under a subpath (GitHub Pages):
// derive the base from this worker's own scope.
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const PRECACHE = [
  "/",
  "/manifest.webmanifest",
  "/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
].map((path) => BASE + path);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isCacheableStatic(url) {
  return (
    url.origin === self.location.origin &&
    (url.pathname.startsWith(BASE + "/_next/static/") ||
      url.pathname.startsWith(BASE + "/images/") ||
      url.pathname.startsWith(BASE + "/icons/") ||
      url.pathname === BASE + "/icon.svg" ||
      url.pathname === BASE + "/manifest.webmanifest")
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  // Only ever handle GET requests; form submissions and API writes pass through.
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Never intercept cross-origin requests (Supabase API/auth, etc.).
  if (url.origin !== self.location.origin) return;

  // Page navigations: network first, fall back to cached shell when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(BASE + "/", copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(BASE + "/"))
    );
    return;
  }

  // Static assets: stale-while-revalidate.
  if (isCacheableStatic(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
            }
            return response;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
  }
  // Everything else same-origin: default network behaviour, no caching.
});
