/* Service worker : RÉSEAU D'ABORD pour les pages, CACHE D'ABORD pour les fichiers versionnés et les images (voir « Stratégies »),
   avec une copie en cache pour le hors-ligne. Les pages sont toujours revérifiées auprès du serveur :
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

/* Le cache ne grossit pas sans fin : une seule copie par fichier versionné (style.css?v=N : les anciens N sont effacés). */
async function ranger(req, rep) {
  const u = new URL(req.url), c = await caches.open(CACHE);
  if (u.searchParams.has("v")) {   // seulement les copies du même chemin (ignoreSearch), pas tout le cache
    for (const k of await c.keys(req, { ignoreSearch: true })) if (new URL(k.url).search !== u.search) await c.delete(k);
  }
  await c.put(req, rep);
}

/* Stratégies (pensées pour les connexions limitées, sans jamais figer le site) :
   - fichier versionné (?v=N : le N change avec le contenu) ou image, modèle 3D, police du site : copie du cache servie tout de suite,
     revérifiée en arrière-plan (la version suivante sert au chargement d'après) ; avec « Économie de données », un fichier versionné
     n'est même pas revérifié ;
   - page : réseau d'abord ; si le réseau traîne plus de 4 s et qu'une copie existe, la copie est servie
     (la réponse du réseau, à son arrivée, remplace la copie pour la fois suivante) ;
   - autre fichier (script sans ?v=, json…) : réseau d'abord ; hors ligne : la copie. */
const STATIQUE = /\.(webp|png|jpe?g|gif|svg|ico|bin|woff2?)$/i, DELAI_PAGE = 4000;
const economie = () => !!(self.navigator && navigator.connection && navigator.connection.saveData);
const reseau = (req) => (req.mode === "navigate"
  // « no-cache » : le navigateur revérifie auprès du serveur au lieu de resservir sa copie (sinon jusqu'à 1 h de retard).
  // Une requête de navigation ne peut pas être recopiée avec des options : on redemande son adresse.
  ? fetch(req.url, { cache: "no-cache", credentials: "same-origin" })
  : fetch(req, { cache: "no-cache" }));
const meme = (a, b) => { const e = (r, h) => r.headers.get(h) || ""; return (e(a, "etag") && e(a, "etag") === e(b, "etag")) || (e(a, "last-modified") && e(a, "last-modified") === e(b, "last-modified") && e(a, "content-length") === e(b, "content-length")); };

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  const versionne = u.searchParams.has("v"), statique = req.mode !== "navigate" && (versionne || STATIQUE.test(u.pathname));
  e.respondWith((async () => {
    const copie = await caches.match(req);
    if (statique && copie) {
      if (!(versionne && economie())) e.waitUntil(reseau(req).then((rep) => (rep.ok && !meme(rep, copie) ? ranger(req, rep) : null)).catch(() => {}));
      return copie;
    }
    const attente = reseau(req).then((rep) => { if (rep.ok) e.waitUntil(ranger(req, rep.clone())); return rep; });
    try {
      if (!copie || req.mode !== "navigate") return await attente;   // délai seulement pour une page : un script ne doit pas mélanger deux versions
      let minuteur;
      const delai = new Promise((ok) => { minuteur = setTimeout(() => ok(null), DELAI_PAGE); });
      e.waitUntil(attente.catch(() => {}));
      const rep = await Promise.race([attente, delai]);
      clearTimeout(minuteur);
      return rep || copie;
    } catch (err) {
      if (copie) return copie;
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
    icon: "icones/osteoflop/icone-192.png", badge: "icones/osteoflop/badge-96.png", vibrate: [120, 80, 120],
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
