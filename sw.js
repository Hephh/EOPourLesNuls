/* Service worker : RÉSEAU D'ABORD, avec une copie en cache pour le hors-ligne.
   En ligne, on sert toujours la version fraîche du site (revérifiée auprès du serveur) :
   pas besoin de toucher à ce fichier quand le site change. Seules les requêtes du site lui-même passent
   ici (Firebase, Google… ne sont jamais interceptés). */
const CACHE = "eopourlesnuls-v1";

self.addEventListener("install", () => self.skipWaiting());
// À l'activation : retirer du cache principal les fichiers audio et les anciennes versions déjà rangés par l'ancien service worker
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  await self.clients.claim();
  caches.delete("eopourlesnuls-audio"); // anciens fichiers audio de l'Écoute (retirée le 09/12/2026)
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

/* Le cache ne grossit pas sans fin : une seule copie par fichier versionné (style.css?v=N : les anciens N sont effacés),
   et les fichiers audio de l'onglet Écoute dans un cache à part, limité aux AUDIO_MAX derniers écoutés. */
const AUDIO = "eopourlesnuls-audio", AUDIO_MAX = 300;
async function ranger(req, rep) {
  const u = new URL(req.url);
  if (u.pathname.endsWith(".mp3")) {
    const c = await caches.open(AUDIO);
    await c.put(req, rep);
    const cles = await c.keys(); // dans l'ordre d'ajout
    await Promise.all(cles.slice(0, Math.max(0, cles.length - AUDIO_MAX)).map((k) => c.delete(k)));
    return;
  }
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

/* Notifications « Il reste 10 min » (Réglages ▸ Fin de cours) et annonces de l'admin (Réglages ▸ Annonces), envoyées par .github/notifications.js. */
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { corps: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titre || "Il reste 10 min", {
    body: d.corps || "", tag: d.tag || "fin-cours", renotify: true, timestamp: Date.now(),
    icon: "icones/icone-192.png", badge: "icones/badge-96.png", vibrate: [120, 80, 120],
    ...(d.image ? { image: d.image } : {}), ...(d.bouton ? { actions: [{ action: "ouvrir", title: String(d.bouton).slice(0, 24) }] } : {}),
    data: { url: new URL(d.url || "./", self.registration.scope).href },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const interne = url.startsWith(self.registration.scope); // lien du site : fenêtre déjà ouverte réutilisée et menée à la page ; lien externe : nouvel onglet
    if (interne) for (const c of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) {
      if (c.url.startsWith(self.registration.scope) && "focus" in c) {
        if (c.url !== url && "navigate" in c) { try { await c.navigate(url); } catch {} }
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
