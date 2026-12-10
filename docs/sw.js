const CACHE = "giallpro-v5";
const SHELL = [
  "/giallpro/",
  "/giallpro/static/styles.css?v=5",
  "/giallpro/static/cloud.js?v=5",
  "/giallpro/static/app.js?v=5",
  "/giallpro/static/logo.svg",
  "/giallpro/manifest.webmanifest",
  "/giallpro/static/icons/icon-192.png",
  "/giallpro/static/icons/icon-512.png",
  "/giallpro/static/icons/maskable-512.png",
  "/giallpro/static/icons/apple-touch-icon.png",
  "/giallpro/static/icons/favicon-32.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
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

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/giallpro/api/")) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/giallpro/"))
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
