// Service worker – offline obal apky (app shell).
// Poznámky sú len v telefóne (IndexedDB) – service worker ich nikdy
// nevidí ani neukladá. Do cache idú len vlastné súbory apky; Firebase
// SDK z gstatic sa sťahuje len pri jednorazovom prenose z Googlu a
// Firebase API / Google prihlásenie idú vždy priamo na sieť.
const CACHE = "poznamky-v7";
const ASSETS = [
  "./",
  "./index.html",
  "./crypto.js",
  "./vault.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./icon.svg",
  "./icon-maskable.svg"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const isOwnFile = url.origin === self.location.origin;
  const isFirebaseSdk =
    url.hostname === "www.gstatic.com" && url.pathname.includes("/firebasejs/");
  // Všetko ostatné (Firebase API, Google prihlásenie...) necháme ísť
  // priamo na sieť, bez zásahu service workera.
  if (!isOwnFile && !isFirebaseSdk) return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((hit) => hit || caches.match("./index.html"))
      )
  );
});
