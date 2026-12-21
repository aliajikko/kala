const CACHE = "kala-v21";
// Puppush sprite sheets live in their own cache so an app update does not download them again.
// Bump CLIPS_VERSION at the top of build.py whenever a sheet changes under the same file name.
const CLIPS = "kala-clips-1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./js/poet-notes.js",
  "./js/content.js",
  "./js/state.js",
  "./js/puppush.js",
  "./js/games-sanctuary.js",
  "./js/heron.js",
  "./js/sync.js",
  "./js/app.js",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/icons/action-breathe.svg",
  "./assets/icons/action-brush.svg",
  "./assets/icons/action-settings.svg",
  "./assets/icons/action-vitamin.svg",
  "./assets/icons/action-water.svg",
  "./assets/icons/mood-calm.svg",
  "./assets/icons/mood-heavy.svg",
  "./assets/icons/mood-stormy.svg",
  "./assets/icons/mood-tender.svg",
  "./assets/icons/moonbeam-coin.svg",
  "./assets/icons/nav-garden.svg",
  "./assets/icons/nav-move.svg",
  "./assets/icons/nav-nourish.svg",
  "./assets/icons/nav-sanctuary.svg",
  "./assets/icons/nav-today.svg",
  "./assets/icons/ritual-band.svg",
  "./assets/icons/ritual-nest.svg",
  "./assets/icons/ritual-ocean.svg",
  "./assets/icons/ritual-tea.svg",
  "./assets/icons/tide-high.svg",
  "./assets/icons/tide-low.svg",
  "./assets/icons/tide-steady.svg",
  "./assets/boutique/acc_astro_hat.svg",
  "./assets/boutique/acc_fireflies.svg",
  "./assets/boutique/acc_fisherman_vest.svg",
  "./assets/boutique/acc_fishing_rod.svg",
  "./assets/boutique/acc_moon_scarf.svg",
  "./assets/boutique/acc_ocean_bandana.svg",
  "./assets/boutique/acc_round_glasses.svg",
  "./assets/boutique/acc_star_charm.svg",
  "./assets/boutique/acc_sun_hat.svg",
  "./assets/boutique/acc_surf_rashguard.svg",
  "./assets/boutique/acc_trench_topcoat.svg",
  "./assets/boutique/acc_violet_crown.svg",
  "./assets/boutique/gar_cushion.svg",
  "./assets/boutique/gar_fairy_bench.svg",
  "./assets/boutique/gar_ferns.svg",
  "./assets/boutique/gar_fishing_dock.svg",
  "./assets/boutique/gar_herb_pots.svg",
  "./assets/boutique/gar_lanterns.svg",
  "./assets/boutique/gar_lotus_pool.svg",
  "./assets/boutique/gar_moon_gate.svg",
  "./assets/boutique/gar_nika_tree.svg",
  "./assets/boutique/gar_stargazer_scope.svg",
  "./assets/boutique/gar_surfboard.svg",
  "./assets/boutique/gar_windchimes.svg",
  "./assets/poses/band_pull.svg",
  "./assets/poses/band_row.svg",
  "./assets/poses/butterfly.svg",
  "./assets/poses/cat_cow.svg",
  "./assets/poses/chest_open.svg",
  "./assets/poses/neck_roll.svg",
  "./assets/poses/rib_breath.svg",
  "./assets/poses/walk.svg",
  "./assets/garden/gar_cushion.webp",
  "./assets/garden/gar_fairy_bench.webp",
  "./assets/garden/gar_ferns.webp",
  "./assets/garden/gar_fishing_dock.webp",
  "./assets/garden/gar_herb_pots.webp",
  "./assets/garden/gar_lanterns.webp",
  "./assets/garden/gar_lotus_pool.webp",
  "./assets/garden/gar_moon_gate.webp",
  "./assets/garden/gar_nika_tree.webp",
  "./assets/garden/gar_stargazer_scope.webp",
  "./assets/garden/gar_surfboard.webp",
  "./assets/garden/gar_windchimes.webp",
  "./assets/garden/lotus-tide-pool.svg",
  "./assets/garden/monstera-ferns.svg",
  "./assets/garden/moon-arch-gate.svg",
  "./assets/garden/moonlight-backdrop.webp",
  "./assets/garden/nika-banyan.svg",
  "./assets/garden/paper-lanterns.svg",
  "./assets/garden/sage-cushion.svg",
  "./assets/garden/shore-backdrop.webp",
  "./assets/sky/sky-sunset.webp",
  "./assets/puppush/puppush-awake.svg",
  "./assets/puppush/puppush-crown.svg",
  "./assets/puppush/puppush-cushion.svg",
  "./assets/puppush/puppush-sleep.svg",
  "./assets/puppush/puppush-star.svg",
  "./assets/puppush-clips/manifest.json"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  // Strict origin isolation: only remove older kala-* caches; never touch father-*, brew-*, or grain-*
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k.startsWith("kala-") && k !== CACHE && k !== CLIPS).map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin) {
    if (e.request.mode === "navigate") {
      e.respondWith(
        fetch(new Request(e.request.url, { cache: "no-cache" }))
          .then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put("./index.html", cp)); return r; })
          .catch(() => caches.open(CACHE).then(c => c.match("./index.html")))
      );
      return;
    }
    if ((url.pathname.includes("/assets/puppush-clips/") || url.pathname.includes("/assets/garden-life/")) && url.pathname.endsWith(".webp")) {
      e.respondWith(caches.open(CLIPS).then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => {
        if (res.ok) c.put(e.request, res.clone());
        return res;
      }))));
      return;
    }
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(r => r || fetch(e.request)));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { c.put(e.request, res.clone()); return res; }))));
  }
});
