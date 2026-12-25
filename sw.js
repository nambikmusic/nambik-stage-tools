/* Nambik Repertoire PWA Service Worker v3.5.12
 * Network-first for same-origin app shell so GitHub Pages updates apply immediately.
 * Never caches POST requests or external Google Apps Script traffic.
 * DEPLOY NOTE: Rename to sw.js in your GitHub Pages root folder.
 */
const CACHE_NAME = "nambik-shell-v3-5-12";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./stage.html",
  "./manifest.json",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then(resp => {
        if (resp && resp.status === 200 && resp.type === "basic") {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then(cached => cached || caches.match("./index.html")))
  );
});
