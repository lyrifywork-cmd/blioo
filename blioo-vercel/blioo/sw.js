// Gerado por scripts/generate-sw.py — nao editar manualmente.
const CACHE = "blioo-f03091ab1607";
const PRECACHE = [
  "/",
  "/README.md",
  "/assets/css/style.css",
  "/assets/css/style.css?v=49",
  "/assets/fonts/outfit-latin.woff2",
  "/assets/images/avatar-lyrify.jpg",
  "/assets/images/bg-gradient.jpg",
  "/assets/images/favicon.svg",
  "/assets/images/grain.png",
  "/assets/images/icon-192.png",
  "/assets/images/icon-512.png",
  "/assets/images/og-image.png",
  "/assets/images/qr-app.png",
  "/assets/images/qr-code.png",
  "/assets/images/qr-instagram.png",
  "/assets/images/qr-tiktok.png",
  "/assets/images/qr-youtube.png",
  "/assets/js/app.js",
  "/assets/js/app.js?v=49",
  "/data/profiles.json",
  "/favicon.ico",
  "/llms.txt",
  "/manifest.webmanifest",
  "/profiles/lyrify.json",
  "/robots.txt",
  "/sitemap.xml"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE);
    if (!self.registration.active) self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("blioo-") && key !== CACHE)
        .map((key) => caches.delete(key)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_vercel/insights/")) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(CACHE);
        cache.put("/", fresh.clone());
        return fresh;
      } catch {
        const cache = await caches.open(CACHE);
        return (await cache.match("/")) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const fresh = await fetch(request);
      if (fresh.ok) cache.put(request, fresh.clone());
      return fresh;
    } catch {
      return Response.error();
    }
  })());
});
