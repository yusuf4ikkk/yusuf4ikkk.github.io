"""Собирает sw.js: список файлов для работы без интернета. Запускать после любой правки: python3 tools/make_sw.py"""
import hashlib, json, pathlib
root = pathlib.Path(__file__).parent.parent
root = root / "site" if (root / "site").exists() else root
files = sorted(p.name for p in root.iterdir() if p.is_file() and p.name not in ("sw.js", "og.jpg"))
version = hashlib.sha256(b"".join((root / f).read_bytes() for f in files)).hexdigest()[:10]
(root / "sw.js").write_text(f"""// Собран tools/make_sw.py, руками не править
const CACHE = "sabak-{version}", FILES = {json.dumps(["./"] + [f for f in files if f != "index.html"])};
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {{ cache: "reload" }})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sabak-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {{
  if (e.request.method !== "GET" || /\\/(api|admin)\\//.test(e.request.url) || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === "navigate" && new URL(e.request.url).pathname === new URL("./", location).pathname;
  e.respondWith(caches.open(CACHE).then(c => c.match(page ? "./" : e.request, {{ ignoreSearch: true }})).then(r => r || fetch(e.request)));
}});
""", encoding="utf-8")
print(version, len(files))
