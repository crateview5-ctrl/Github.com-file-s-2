const CACHE = "brightsteps-v42";
const FILES = ["./", "index.html", "style.css", "lesson3d.css", "app.js", "english.js", "lessons.js", "glyphs.js", "writing.js", "teacher.js", "bunny.js", "splash.js", "diana-names.js", "diana-sounds.js", "manifest.json", "icon-192.png", "icon-512.png", "recorder.html", "assets/mr-adrian.jpg", "assets/AI_teacher_character_design_2K_20261011031541.jpg"];
// v31: install must never fail as a whole. caches.addAll() rejects if ANY single file
// 404s, which leaves the old service worker in place and the app looking exactly the
// same — so each file is cached on its own and a missing one is skipped instead.
// v39: code (JS/CSS/HTML) is always fetched fresh from the network (cache: "reload"),
// so a new paste shows up on the next app open without resetting the app. The old
// v38 cache is deleted when this version activates. Audio stays cache-first: new
// clips have new names, and offline playback keeps working.
// v41: teacher photos pre-cached at install so the circles show instantly and
// offline. (Photos were never in FILES, so they were re-fetched with
// cache: "reload" every time and stayed blank on a slow/failed fetch.)
// v42: walk video removed from the cache (splash is now a 2s logo zoom, no video).
// The 2.3 MB mp4 is no longer downloaded or cached.
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const isAudio = /\.(mp3|webm|ogg|wav)$/i.test(new URL(e.request.url).pathname);
  if (isAudio) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
      return r;
    })));
  } else {
    // Always fetch fresh code (bypass the browser's HTTP cache); fall back to the
    // cached copy only when offline.
    e.respondWith(fetch(e.request, { cache: "reload" }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
      return r;
    }).catch(() => caches.match(e.request)));
  }
});
