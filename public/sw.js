// Keeps the app itself on the device so it opens offline. Never touches /api/.
const CACHE = "dayhue-1d2b00f39ee2", SHELL = ["/", "/figtree.woff2", "/manifest.webmanifest", "/icons/icon-180.png", "/icons/icon-192.png"];
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("dayhue-") && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  if (e.request.mode === "navigate") {
    const net = fetch(e.request).then(r => { if (r.ok && u.pathname === "/") { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put("/", c))); } return r; });
    const slow = new Promise(r => setTimeout(r, 3000)).then(() => caches.match("/"));
    e.respondWith(Promise.race([net.catch(() => caches.match("/")), slow.then(r => r || net)]));
  } else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
