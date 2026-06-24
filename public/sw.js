// Minimal service worker for PWA shell caching
const CACHE_NAME = "golf-trip-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Basic offline fallback - serve cached assets
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((resp) => {
        // Optionally cache new assets
        return resp;
      }).catch(() => {
        // Offline fallback could go here for HTML
        return new Response("Offline - use cached data.", { status: 200 });
      });
    })
  );
});
