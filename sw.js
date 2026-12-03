/* Service worker : RÉSEAU D'ABORD, avec une copie en cache pour le hors-ligne.
   En ligne, on sert toujours la version fraîche du site (revérifiée auprès du serveur) :
   pas besoin de toucher à ce fichier quand le site change. Seules les requêtes du site lui-même passent
   ici (Firebase, Google… ne sont jamais interceptés). */
const CACHE = "eopourlesnuls-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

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
        e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copie)));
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
