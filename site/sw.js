// Service worker : le site reste consultable hors ligne (dernière version vue).
// Stratégie « réseau d'abord » : en ligne, tout est rechargé normalement ; sans réseau, la copie en cache est servie.
const CACHE = "renting-ve-v3";
const BASE = [
  "./", "index.html", "nl/", "nl/index.html", "style.css", "app.js", "icon.svg", "manifest.webmanifest",
  ...["versions", "offres", "bornes", "historique", "meta", "entretien", "organismes", "fiscalite", "tco", "regions", "occasions", "evolution", "i18n_nl"].map(n => `data/${n}.json`),
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return; // photos des marques : pas de cache
  e.respondWith(fetch(r).then(rep => {
    if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(r, copie)); }
    return rep;
  }).catch(() => caches.match(r).then(x => x || caches.match(r, { ignoreSearch: true }))
    .then(x => x || (r.mode === "navigate" ? caches.match(u.pathname.includes("/nl/") ? "nl/index.html" : "index.html") : undefined))
    .then(x => x || new Response("Hors ligne", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }))));
});
