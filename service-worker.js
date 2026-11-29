const CACHE = "vantix-radio-v6";
const SITE_ROOT = self.registration.scope;
const SHELL = ["", "index.html", "config.js", "manifest.json", "css/radio.css", "css/player-controls.css", "css/history.css", "js/player.js", "js/site-player.js", "js/radio-window.js", "css/shared-player.css", "css/radio-player.css", "radio-player.html", "assets/logo.png"]
  .map((file) => new URL(file, SITE_ROOT).href);

async function networkFirst(request, cacheMode) {
  try {
    const response = await fetch(request, cacheMode ? { cache: cacheMode } : undefined);
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  } catch (_) {
    return caches.match(request);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith("vantix-radio-") && key !== CACHE).map((key) => caches.delete(key))
  )));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.destination === "audio") return;

  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).catch(() => caches.match(new URL("index.html", SITE_ROOT).href)));
    return;
  }

  if (url.href === new URL("config.js", SITE_ROOT).href) {
    event.respondWith(networkFirst(event.request, "no-store"));
    return;
  }

  if (SHELL.includes(url.href)) {
    event.respondWith(networkFirst(event.request, "no-cache"));
  }
});
