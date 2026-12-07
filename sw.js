/* Service worker : RÉSEAU D'ABORD, avec une copie en cache pour le hors-ligne.
   En ligne, on sert toujours la version fraîche du site (revérifiée auprès du serveur) :
   pas besoin de toucher à ce fichier quand le site change. Seules les requêtes du site lui-même passent
   ici (Firebase, Google… ne sont jamais interceptés). */
const CACHE = "eopourlesnuls-v1";

self.addEventListener("install", () => self.skipWaiting());
// À l'activation : effacer l'ancien cache audio (onglet Écoute retiré le 07/12/2026), et retirer du cache principal
// les fichiers audio et les anciennes versions déjà rangés par l'ancien service worker
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  await self.clients.claim();
  await caches.delete("eopourlesnuls-audio");
  const c = await caches.open(CACHE), derniere = new Map();
  for (const k of await c.keys()) {
    const u = new URL(k.url);
    if (u.pathname.endsWith(".mp3")) { await c.delete(k); continue; }
    if (!u.searchParams.has("v")) continue;
    const n = Number(u.searchParams.get("v")) || 0, d = derniere.get(u.pathname);
    if (!d) derniere.set(u.pathname, { n, k });
    else if (n > d.n) { await c.delete(d.k); derniere.set(u.pathname, { n, k }); }
    else await c.delete(k);
  }
})()));

/* Le cache ne grossit pas sans fin : une seule copie par fichier versionné (style.css?v=N : les anciens N sont effacés). */
async function ranger(req, rep) {
  const u = new URL(req.url);
  const c = await caches.open(CACHE);
  if (u.searchParams.has("v")) {
    for (const k of await c.keys()) {
      const ku = new URL(k.url);
      if (ku.pathname === u.pathname && ku.searchParams.has("v") && ku.search !== u.search) await c.delete(k);
    }
  }
  await c.put(req, rep);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      // « no-cache » : le navigateur revérifie auprès du serveur au lieu de resservir sa copie (sinon jusqu'à 1 h de retard).
      // Une requête de navigation ne peut pas être recopiée avec des options : on redemande son adresse.
      const rep = await (req.mode === "navigate"
        ? fetch(req.url, { cache: "no-cache", credentials: "same-origin" })
        : fetch(req, { cache: "no-cache" }));
      if (rep.ok) {
        const copie = rep.clone();
        e.waitUntil(ranger(req, copie));
      }
      return rep;
    } catch (err) {
      const enCache = await caches.match(req);
      if (enCache) return enCache;
      if (req.mode === "navigate") {
        const accueil = await caches.match(new URL("./", self.location).href);
        if (accueil) return accueil;
      }
      throw err;
    }
  })());
});
