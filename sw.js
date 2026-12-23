/* Service worker : RÉSEAU D'ABORD pour les pages, COPIE D'ABORD pour les fichiers versionnés et les images (voir « Stratégies »),
   et site entier gardé hors connexion dans l'appli Android ou l'appli installée (voir « Site hors connexion »). Les pages sont
   toujours redemandées au serveur : pas besoin de toucher à ce fichier quand le site change. Seules les requêtes du site lui-même
   et la bibliothèque Firebase passent ici (Firestore, connexion, vidéos… ne sont jamais interceptés). */
const CACHE = "eopourlesnuls-v1", BIBLIO = "eo-bibliotheques";
const adresse = (x) => new URL(x, self.registration.scope).href;
/* Une page n'a qu'une copie, quelle que soit la question (tog.html?annee=p1, revision.html?mode=revoir) : son contenu ne change pas. */
const clePage = (u) => u.origin + (u.pathname.endsWith("/") ? u.pathname + "index.html" : u.pathname);
const LISTE = "hors-ligne.json", ETAT = "_hors-ligne";

self.addEventListener("install", () => self.skipWaiting());
/* À l'activation : une seule copie par fichier (la dernière rangée), pages sans leur question, anciens fichiers audio retirés. */
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  await self.clients.claim();
  await caches.delete("eo-videos"); // ancienne copie des vidéos T.O.G. commune à tous les comptes
  caches.delete("eopourlesnuls-audio"); // fichiers audio de l'Écoute (retirée le 09/12/2026)
  const c = await caches.open(CACHE), vus = new Set();
  for (const k of (await c.keys()).reverse()) {
    const u = new URL(k.url), page = /(\/|\.html)$/.test(u.pathname), cle = page ? clePage(u) : u.origin + u.pathname;
    if (u.pathname.endsWith(".mp3")) { await c.delete(k); continue; }
    if (vus.has(cle)) { if (k.url !== cle) await c.delete(k); continue; } // sinon : copie déjà remplacée par la plus récente
    vus.add(cle);
    if (page && k.url !== cle) { const rep = await c.match(k); if (rep) await c.put(cle, rep); await c.delete(k); }
  }
})()));

/* Une seule copie par fichier : à l'arrivée d'une version (?v=), les autres sont effacées. */
async function ranger(cle, rep) {
  const c = await caches.open(CACHE), u = new URL(cle);
  if (u.searchParams.has("v")) for (const k of await c.keys(cle, { ignoreSearch: true })) if (k.url !== u.href) await c.delete(k);
  await c.put(cle, rep);
}

/* Stratégies (pensées pour les connexions limitées, sans jamais figer le site) :
   - fichier versionné (?v= : change avec le contenu) ou image, modèle 3D, police du site : copie servie tout de suite, revérifiée en
     arrière-plan (la version suivante sert au chargement d'après) ; pas de vérification un par un quand le site entier est gardé
     (hors-ligne.json dit ce qui a changé), ni pour un fichier versionné avec « Économie de données » ;
   - page : réseau d'abord ; si le réseau traîne plus de 4 s (1,5 s quand le site entier est gardé) et qu'une copie existe, la copie est
     servie et, pendant 30 s, les autres fichiers viennent aussi de la copie (mêmes versions). La réponse du réseau, à son arrivée, la
     remplace pour la fois suivante ; si elle est plus récente, la page affichée est prévenue (« pagePerimee », compte.js) ;
   - autre fichier (script sans ?v=, json…) : réseau d'abord ; hors connexion : la copie, même d'une autre version ;
   - appareil hors connexion : copie servie sans attendre. */
const STATIQUE = /\.(webp|png|jpe?g|gif|svg|ico|bin|woff2?)$/i, DELAI_PAGE = 4000, DELAI_GARDE = 1500;
const FIREBASE = /^https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/firebase-[a-z-]+\.js$/;
let muet = 0; // réseau muet constaté jusqu'à cette heure
const sansReseau = () => navigator.onLine === false || Date.now() < muet;
const economie = () => !!(navigator.connection && navigator.connection.saveData);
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
  if (u.origin !== self.location.origin) { if (FIREBASE.test(req.url)) e.respondWith(bibliotheque(req)); return; }
  const page = req.mode === "navigate", versionne = u.searchParams.has("v"), fixe = !page && (versionne || STATIQUE.test(u.pathname));
  const cle = page ? clePage(u) : req.url;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), copie = await c.match(cle);
    if (fixe && copie) {
      if (!(versionne && economie()) && !(await siteGarde(c))) e.waitUntil(reseau(req).then((rep) => (rep.ok && !meme(rep, copie) ? ranger(cle, rep) : null)).catch(() => {}));
      return copie;
    }
    const attente = reseau(req).then((rep) => { if (rep.ok && !rep.redirected) e.waitUntil(ranger(cle, rep.clone())); return rep; });
    const enRetard = () => e.waitUntil(attente.then(async (rep) => {
      const p = page && rep.ok && !meme(rep, copie) && e.resultingClientId ? await self.clients.get(e.resultingClientId) : null;
      if (p) p.postMessage({ pagePerimee: true });
    }).catch(() => {}));
    try {
      if (copie && sansReseau()) { enRetard(); return copie; }
      if (!copie || !page) return await attente;   // délai seulement pour une page : un script ne doit pas mélanger deux versions
      let minuteur;
      const attendre = (await siteGarde(c)) ? DELAI_GARDE : DELAI_PAGE, delai = new Promise((ok) => { minuteur = setTimeout(() => ok(null), attendre); });
      e.waitUntil(attente.catch(() => {}));
      const rep = await Promise.race([attente, delai]);
      clearTimeout(minuteur);
      if (rep) { muet = 0; return rep; }
      muet = Date.now() + 30000;
      enRetard();
      return copie;
    } catch (err) {
      const secours = copie || (await c.match(cle, { ignoreSearch: true }));
      if (secours) return secours;
      if (page && cle !== adresse("index.html") && (await c.match(adresse("index.html")))) return Response.redirect(adresse("index.html#cours"), 302); // page jamais ouverte ici
      throw err;
    }
  })());
});
/* Firebase (www.gstatic.com) : fichiers versionnés qui ne changent jamais ; sans eux, l'appareil ne saurait plus qui est connecté. */
async function bibliotheque(req) {
  const b = await caches.open(BIBLIO), copie = await b.match(req.url);
  if (copie) return copie;
  const rep = await fetch(req);
  if (rep.ok) await b.put(req.url, rep.clone());
  return rep;
}

/* ---------- Site hors connexion (demande du 22/12/2026) ----------
   Le site entier (≈ 9 Mo : pages, fiches, QCM, images, crâne 3D, polices) est rangé dans CACHE à la demande de la page (hors-ligne.js :
   tout seul dans l'appli Android et l'appli installée, sur demande ailleurs). hors-ligne.json, créé à chaque mise en ligne, donne
   l'empreinte de chaque fichier : seuls ceux qui ont changé sont repris, et un téléchargement interrompu repart où il en était.
   État gardé dans CACHE sous « _hors-ligne » : { v (empreinte de la liste, "" si incomplet), le, taille, faits: { <adresse>: <empreinte> } }.
   Messages : page → { horsLigne: "telecharger" | "effacer" } ; service worker → toutes les pages { horsLigne: { phase, … } }. */
let telechargement = null, encore = false, garde = null;
const lireEtat = async (c) => { const r = await c.match(adresse(ETAT)); return r ? r.json().catch(() => null) : null; };
const ecrireEtat = (c, etat) => c.put(adresse(ETAT), new Response(JSON.stringify(etat), { headers: { "Content-Type": "application/json" } }));
/** Copie entière présente sur l'appareil (lu une fois par réveil du service worker). */
async function siteGarde(c) { if (garde === null) garde = !!((await lireEtat(c)) || {}).v; return garde; }
async function dire(m) { for (const p of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) p.postMessage({ horsLigne: m }); }

async function telecharger() {
  const rep = await fetch(adresse(LISTE), { cache: "no-cache" });
  if (!rep.ok) throw new Error("liste indisponible (" + rep.status + ")");
  const liste = await rep.json(), c = await caches.open(CACHE), b = await caches.open(BIBLIO), avant = (await lireEtat(c)) || {};
  const faits = {}, presents = new Set((await c.keys()).map((k) => k.url)), aFaire = [];
  for (const [f, h, t] of liste.fichiers) if ((avant.faits || {})[f] === h && presents.has(adresse(f))) faits[f] = h; else aFaire.push([f, h, t]);
  for (const x of liste.externes || []) if (!(await b.match(x))) aFaire.push([x, "", 0]);
  const total = aFaire.reduce((s, x) => s + x[2], 0), etat = (v) => ({ v, le: v ? Date.now() : avant.le || 0, taille: liste.taille, nb: liste.fichiers.length, faits });
  let octets = 0, n = 0, dernier = 0;
  const manques = [], file = [...aFaire];
  const un = async ([f, h, t]) => {
    const externe = !h;
    for (let essai = 0; ; essai++) {
      try {
        const r = await fetch(externe ? f : adresse(f), { cache: "no-cache", ...(externe ? { mode: "cors", credentials: "omit" } : {}) });
        if (!r.ok) throw new Error(String(r.status));
        if (externe) await b.put(f, r); else { await ranger(adresse(f), r); faits[f] = h; }
        break;
      } catch (e) {
        if (!essai) { await new Promise((ok) => setTimeout(ok, 800)); continue; }
        manques.push(f);
        if (manques.length >= 6) manques.push(...file.splice(0).map((x) => x[0]));   // réseau perdu : inutile d'essayer les autres un par un
        break;
      }
    }
    octets += t; n++;
    if (n % 25 === 0) await ecrireEtat(c, etat(""));   // repris ici si l'appli est fermée en cours de route
    if (Date.now() - dernier > 250) { dernier = Date.now(); await dire({ phase: "telechargement", octets, total, n, nb: aFaire.length }); }
  };
  if (aFaire.length) { garde = false; await ecrireEtat(c, etat("")); await dire({ phase: "telechargement", octets: 0, total, n: 0, nb: aFaire.length }); }
  await Promise.all(Array.from({ length: 4 }, async () => { while (file.length) await un(file.shift()); }));
  if (manques.length) { await ecrireEtat(c, etat("")); throw new Error(manques.length + " fichier" + (manques.length > 1 ? "s" : "") + " non reçu" + (manques.length > 1 ? "s" : "")); }
  // ménage : fichiers retirés du site, anciennes versions
  const voulus = new Set(liste.fichiers.map((x) => adresse(x[0])).concat(adresse(ETAT)));
  for (const k of await c.keys()) if (!voulus.has(k.url)) await c.delete(k);
  for (const k of await b.keys()) if (!(liste.externes || []).includes(k.url)) await b.delete(k);
  await ecrireEtat(c, etat(liste.v)); garde = true;
  await dire({ phase: "pret", nouveaux: aFaire.length, premiere: !avant.le, taille: liste.taille });
}
self.addEventListener("message", (e) => {
  const quoi = e.data && e.data.horsLigne;
  if (quoi === "telecharger") {
    if (telechargement) encore = true;   // demandé à nouveau pendant un téléchargement : un second passage s'il échoue
    telechargement ||= (async () => {
      for (;;) {
        encore = false;
        try { return await telecharger(); }
        catch (err) { if (!encore) return dire({ phase: "erreur", message: String((err && err.message) || err) }); }
      }
    })().finally(() => { telechargement = null; });
    e.waitUntil(telechargement);
  } else if (quoi === "effacer") {
    e.waitUntil((async () => { if (telechargement) await telechargement; const c = await caches.open(CACHE); for (const k of await c.keys()) await c.delete(k); garde = false; await dire({ phase: "efface" }); })());
  }
});

/* Notifications « Il reste 10 min » (Réglages ▸ Fin de cours) et annonces de l'admin (Réglages ▸ Annonces), envoyées par .github/notifications.js. */
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { corps: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titre || "Il reste 10 min", {
    body: d.corps || "", tag: d.tag || "fin-cours", renotify: true, timestamp: Date.now(),
    icon: "icones/icone-192.png?v=2", badge: "icones/badge-96.png", vibrate: [120, 80, 120],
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
