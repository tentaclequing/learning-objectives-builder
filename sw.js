/* Offline helper for the installed or online app. The downloaded copy does not need it.
   It stores the files below and nothing the user writes.
   After changing any of them, run: node scripts/stamp.js */
"use strict";
const VERSION = "a7161ff2c292";
const FILES = [
  "index.html", "evidence.html", "style.css", "theme.js", "app.js", "pwa.js", "strings.en.js",
  "skills/learning-objectives/assets/rules.js", "skills/learning-objectives/assets/engine.js",
  "fonts/SpaceGrotesk-Regular.ttf", "fonts/SpaceGrotesk-Medium.ttf", "fonts/SpaceGrotesk-Bold.ttf",
  "icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png",
  "manifest.webmanifest"
];
/* The website around this app shares the same storage, so only touch caches with this name. */
const PREFIX = "learning-objectives-builder-";
const CACHE = PREFIX + VERSION;
const url = (f) => new URL(f, self.registration.scope).href;

/* All files of a version arrive together, or the old version stays. */
self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await Promise.all(FILES.map(async (f) => {
        const r = await fetch(url(f) + "?v=" + VERSION, { cache: "reload" });
        if (!r.ok || r.redirected) { throw new Error("Could not load " + f); }
        await cache.put(url(f), r);
      }));
    } catch (err) { await caches.delete(CACHE); throw err; }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const name of await caches.keys()) { if (name.startsWith(PREFIX) && name !== CACHE) { await caches.delete(name); } }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !u.href.startsWith(self.registration.scope)) { return; }
  u.search = ""; u.hash = "";
  const wanted = u.href === self.registration.scope ? url("index.html") : u.href;
  e.respondWith(caches.open(CACHE).then((c) => c.match(wanted)).then((hit) => hit || fetch(e.request)));
});
