// Собран tools/make_sw.py, руками не править
const CACHE = "sabak-e253c4291f", FILES = ["./", "book-k.webp", "book-m.webp", "book-r.webp", "config.js", "core.js", "fresh.js", "icon-192.png", "icon-512.png", "kabinet.html", "kabinet.js", "kyrgyz.js", "manifest.json", "math1.js", "math2.js", "math3.js", "mugalim.html", "nan.webp", "onest-cyrillic-ext.woff2", "onest-cyrillic.woff2", "onest-latin.woff2", "plate.webp", "pro.css", "russian.js", "shantell-cyrillic-ext.woff2", "shantell-cyrillic.woff2", "shantell-latin.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sabak-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || /\/(api|admin)\//.test(e.request.url) || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === "navigate" && new URL(e.request.url).pathname === new URL("./", location).pathname;
  e.respondWith(caches.open(CACHE).then(c => c.match(page ? "./" : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
