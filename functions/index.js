// Notifications « Il reste 30, 20, 10 min » avant la fin des cours (Réglages ▸ Notifications ▸ Fin de cours).
// Offre Blaze (demande du 09/12/2026) : à la place de GitHub Actions, une fonction planifiée tourne chaque minute : notifications de
// l'admin en attente (envois/{id}), puis, de 5 h à 21 h du lundi au samedi (heure de Paris), rappels de cours dus, par Web Push (clés VAPID de prive/vapid).
// Annonces de l'admin (site/annonces) envoyées aussi, au plus une minute après leur publication.
// Données : notifs/{id} = { uid, cal, abo: { endpoint, p256dh, auth }, fin, ann, le } (compte.js ; fin ou ann à false = option coupée) ; site/calendrier ou calendriers/{id} ;
// prive/envois = { dernier (ms), vu (ms) } : dernier rappel envoyé (pas de doublon) et signe de vie (GitHub Actions ne double plus l'envoi).
// Lectures limitées pour le quota gratuit : abonnements et calendriers gardés 5 min en mémoire, relus juste avant un envoi.
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onCall, onRequest } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
const crypto = require("crypto");
const webpush = require("web-push");

initializeApp();
const db = getFirestore();

const RAPPELS = [30, 20, 10]; // minutes avant la fin
const TYPES = new Set(["cours", "td", "autre"]);
const RETARD_MAX_MS = 5 * 60000; // rappel en retard de plus de 5 min : abandonné
const CACHE_MS = 5 * 60000;
const b64url = (b) => Buffer.from(b).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// heure de Paris → instant (la fonction tourne en UTC)
function instantParis(date, hm) {
  const [a, m, j] = date.split("-").map(Number), [h, mi] = hm.split(":").map(Number);
  const utc = Date.UTC(a, m - 1, j, h, mi);
  const decalage = (t) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(t)).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  return utc - decalage(utc - decalage(utc));
}

let vapid = null, memo = { t: 0, abos: [], cals: {} }, dernier = null, vu = 0;

async function cles() {
  if (vapid) return vapid;
  const ref = db.doc("prive/vapid");
  let p = (await ref.get()).data();
  if (!p || !p.publique || !p.privee) {
    const ecdh = crypto.createECDH("prime256v1");
    ecdh.generateKeys();
    p = { publique: b64url(ecdh.getPublicKey()), privee: b64url(ecdh.getPrivateKey()), le: new Date() };
    await ref.set(p);
  }
  const s = (await db.doc("site/vapid").get()).data();
  if (!s || s.publique !== p.publique) await db.doc("site/vapid").set({ publique: p.publique, le: new Date() });
  webpush.setVapidDetails("https://eopourlesnuls.web.app", p.publique, p.privee);
  return (vapid = p);
}

async function charger(forcer) {
  if (!forcer && Date.now() - memo.t < CACHE_MS) return memo;
  // navigateurs (notifs : Web Push) et appli Android (appareils : jeton FCM)
  const abos = [
    ...(await db.collection("notifs").get()).docs.map((d) => ({ id: d.id, col: "notifs", ...d.data() })).filter((n) => n.abo && n.abo.endpoint && n.abo.p256dh && n.abo.auth),
    ...(await db.collection("appareils").get()).docs.map((d) => ({ id: d.id, col: "appareils", ...d.data() })).filter((n) => typeof n.token === "string" && n.token),
  ];
  const cals = {};
  for (const cal of new Set(abos.map((n) => n.cal || ""))) {
    const d = await db.doc(cal ? "calendriers/" + cal : "site/calendrier").get();
    cals[cal] = (d.exists && d.data().evenements) || {};
  }
  return (memo = { t: Date.now(), abos, cals });
}

// rappels dus dans (depuis, jusque] : [{ cal, t, reste, id, ev }], le plus proche de la fin d'abord à heure égale
function rappels(cals, depuis, jusque) {
  const res = [];
  for (const [cal, evs] of Object.entries(cals)) {
    for (const [id, ev] of Object.entries(evs)) {
      if (!ev || !TYPES.has(ev.type || "cours") || ev.etat === "annule") continue;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ev.date || "") || !/^\d{2}:\d{2}$/.test(ev.debut || "") || !/^\d{2}:\d{2}$/.test(ev.fin || "")) continue;
      const debut = instantParis(ev.date, ev.debut), fin = instantParis(ev.date, ev.fin);
      for (const reste of RAPPELS) {
        const t = fin - reste * 60000;
        if (fin - debut > reste * 60000 && t > depuis && t <= jusque) res.push({ cal, t, reste, id, ev });
      }
    }
  }
  return res.sort((a, b) => a.t - b.t || a.reste - b.reste);
}

async function envoyer(n, message, options = { TTL: 600, urgency: "high", topic: "fincours" }) {
  try {
    if (n.token) {
      // appli Android : Firebase Cloud Messaging, priorité haute (réveille un téléphone en veille), gardé TTL secondes
      await getMessaging().send({
        token: n.token,
        notification: { title: message.titre, body: message.corps, ...(message.image ? { imageUrl: message.image } : {}) },
        data: { url: message.url || "", tag: message.tag || "" },
        android: { priority: "high", ttl: (options.TTL || 600) * 1000, notification: { channelId: "rappels", tag: message.tag || "eo", icon: "ic_stat", color: "#585ced", ...(message.image ? { imageUrl: message.image } : {}) } },
      });
      return true;
    }
    await webpush.sendNotification({ endpoint: n.abo.endpoint, keys: { p256dh: n.abo.p256dh, auth: n.abo.auth } },
      JSON.stringify(message), options);
    return true;
  } catch (e) {
    const code = e.statusCode || e.code || "";
    envoyer.erreur = code + " " + String(e.body || e.message).slice(0, 100); // lu par fileAdmin (affiché dans l'admin)
    if (code === 404 || code === 410 || code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") await db.doc((n.col || "notifs") + "/" + n.id).delete().catch(() => {});
    else console.warn("Envoi refusé", code, String(e.body || e.message).slice(0, 160));
    return false;
  }
}

// notifications de l'admin à une personne (envois/{id}, écrits depuis Admin ▸ Personnes ▸ fiche)
async function fileAdmin() {
  const file = await db.collection("envois").where("fait", "==", false).limit(20).get();
  for (const d of file.docs) await traiterEnvoi(d.ref);
}

// un envoi : réservé par transaction (fait: "encours") pour qu'un seul des deux chemins (bouton de l'admin, minuterie) l'envoie
async function traiterEnvoi(ref) {
  const pris = await db.runTransaction(async (t) => {
    const d = await t.get(ref);
    if (!d.exists || d.data().fait !== false) return null;
    t.update(ref, { fait: "encours" });
    return d.data();
  });
  if (!pris) return false;
  const e = pris;
  {
    await cles();
    const abos = [
      ...(await db.collection("notifs").where("uid", "==", e.uid).get()).docs.map((x) => ({ id: x.id, col: "notifs", ...x.data() })).filter((n) => n.abo && n.abo.endpoint && n.abo.p256dh && n.abo.auth),
      ...(await db.collection("appareils").where("uid", "==", e.uid).get()).docs.map((x) => ({ id: x.id, col: "appareils", ...x.data() })).filter((n) => typeof n.token === "string" && n.token),
    ];
    let n = 0;
    const erreurs = [];
    for (const a of abos) {
      envoyer.erreur = "";
      if (await envoyer(a, { titre: e.titre || "EOPour les nuls", corps: e.corps || "", tag: "admin-" + ref.id, url: "./#accueil" }, { TTL: 2419200, urgency: "high" })) n++; // gardée 4 semaines par le service de notifications : reçue même après plusieurs jours hors ligne ou un redémarrage
      else if (envoyer.erreur) erreurs.push(envoyer.erreur.trim());
    }
    await ref.update({ fait: true, envoyes: n, appareils: abos.length, erreurs: erreurs.slice(0, 5), envoyeLe: new Date() });
  }
  return true;
}

// annonces de l'admin à notifier (site/annonces.liste.<id> : notif sans envoi, publiée (le passé) depuis moins de 2 jours ; une annonce programmée attend son heure) ;
// envoi = { le, nb } écrit avant l'envoi dans une transaction (pas de doublon entre la minuterie, le bouton de l'admin et le workflow GitHub), puis complété.
// Destinataires : pour.uids (personnes choisies : option « Annonces » ignorée) ou pour.cal (calendrier suivi) ; absent = tous les appareils avec ann !== false.
// Image : adresse de la fonction imageNotif ; lien : url (relative au site ou https) + bouton.
const urlSure = (u) => { u = String(u || "").trim(); return /^https:\/\/[^\s]+$/.test(u) || /^(\.\/|#|outils\/)[^\s]*$/.test(u) ? (u.startsWith("#") ? "./" + u : u) : ""; };
async function reserverAnnonce(id) {
  const ref = db.doc("site/annonces");
  return db.runTransaction(async (t) => {
    const a = ((((await t.get(ref)).data() || {}).liste) || {})[id];
    if (!a || !a.notif || a.envoi || !(Number(a.le) <= Date.now()) || Date.now() - Number(a.le) > 2 * 864e5) return null;
    t.update(ref, { ["liste." + id + ".envoi"]: { le: Date.now(), nb: 0 } });
    return a;
  });
}
async function traiterAnnonce(id) {
  const a = await reserverAnnonce(id);
  if (!a) return false;
  const ref = db.doc("site/annonces");
  await cles();
  const pour = a.pour || {};
  let abos = (await charger(true)).abos;
  if (Array.isArray(pour.uids)) abos = abos.filter((n) => pour.uids.includes(n.uid));
  else if (typeof pour.cal === "string") abos = abos.filter((n) => n.ann !== false && (n.cal || "") === pour.cal);
  else abos = abos.filter((n) => n.ann !== false);
  const image = /^[A-Za-z0-9]{8,40}$/.test(a.image || "") ? "https://europe-west1-" + (process.env.GCLOUD_PROJECT || "eopourlesnuls") + ".cloudfunctions.net/imageNotif?id=" + a.image : "";
  const url = urlSure(a.url);
  const msg = { titre: a.titre || "EOPour les nuls", corps: a.texte, tag: "annonce-" + id, url: url || "./#accueil", ...(image ? { image } : {}), ...(url && a.bouton ? { bouton: String(a.bouton).slice(0, 24) } : {}) };
  let nb = 0;
  for (const n of abos) if (await envoyer(n, msg, { TTL: 604800, urgency: "normal", topic: "annonce" })) nb++;
  await ref.update({ ["liste." + id + ".envoi"]: { le: Date.now(), nb } });
  console.log("Annonce", id, ":", nb, "sur", abos.length, "appareil(s)");
  return true;
}
async function annonces() {
  const liste = ((await db.doc("site/annonces").get()).data() || {}).liste || {};
  const dues = Object.entries(liste).filter(([, a]) => a && a.notif && !a.envoi && Number(a.le) <= Date.now() && Date.now() - Number(a.le) < 2 * 864e5);
  for (const [id] of dues) await traiterAnnonce(id);
}

exports.finDeCours = onSchedule({ schedule: "* * * * *", timeZone: "Europe/Paris", region: "europe-west1", memory: "256MiB", maxInstances: 1, retryCount: 0 }, async () => {
  const maintenant = Date.now();
  await fileAdmin();
  await annonces().catch((e) => console.warn("Annonces :", e.message));
  const heure = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" }).format(maintenant));
  if (heure < 5 || heure > 21 || new Date(maintenant).getUTCDay() === 0) return; // rappels de cours : 5 h – 21 h, lundi au samedi
  if (dernier === null) { const e = (await db.doc("prive/envois").get()).data() || {}; dernier = Number(e.dernier) || 0; }
  const depuis = Math.max(dernier, maintenant - RETARD_MAX_MS);
  if (maintenant - vu > 10 * 60000) { vu = maintenant; await db.doc("prive/envois").set({ vu }, { merge: true }); }
  if (!rappels((await charger(false)).cals, depuis, maintenant).length) return;
  // quelque chose à envoyer : données relues (cours annulé ou déplacé, appareil désabonné)
  await cles();
  const { cals } = await charger(true), abos = memo.abos.filter((n) => n.fin !== false); // appareils abonnés aux annonces seulement : exclus
  const dus = rappels(cals, depuis, maintenant);
  const servis = new Set(); // un seul message par appareil et par minute
  let n = 0;
  for (const f of dus) {
    const msg = { titre: `Il reste ${f.reste} min`, corps: `${f.ev.matiere || f.ev.titre || "Cours"} · fin à ${f.ev.fin.replace(":", " h ")}`, tag: "fin-" + f.id, url: "./#accueil" };
    for (const a of abos) {
      if ((a.cal || "") !== f.cal || servis.has(a.id + ":" + f.t)) continue;
      servis.add(a.id + ":" + f.t);
      if (await envoyer(a, msg)) n++;
    }
  }
  dernier = Math.max(...dus.map((f) => f.t));
  await db.doc("prive/envois").set({ dernier, vu: Date.now() }, { merge: true });
  console.log(n, "notification(s) envoyée(s)");
});

// envoi immédiat depuis le bouton de l'admin : l'envoi (envois/{id}) est d'abord écrit par l'admin (règles Firestore : lui seul peut le créer),
// cette fonction ne fait que le remettre tout de suite au lieu d'attendre la minuterie ; sans effet sur un envoi déjà traité
exports.envoyerNotif = onCall({ region: "europe-west1", memory: "256MiB", maxInstances: 5 }, async (req) => {
  const id = req.data && req.data.id;
  if (!req.auth || typeof id !== "string" || !/^[A-Za-z0-9]{10,40}$/.test(id)) return { ok: false };
  return { ok: await traiterEnvoi(db.collection("envois").doc(id)) };
});

// envoi immédiat d'une annonce depuis l'admin (la minuterie le ferait en moins d'une minute) ; sans effet sur une annonce déjà envoyée ou programmée plus tard
exports.envoyerAnnonce = onCall({ region: "europe-west1", memory: "256MiB", maxInstances: 5 }, async (req) => {
  const id = req.data && req.data.id;
  if (!req.auth || typeof id !== "string" || !/^a[a-z0-9]{3,20}$/.test(id)) return { ok: false };
  return { ok: await traiterAnnonce(id) };
});

// image d'une annonce, lue dans medias/{id} (data URL) et servie en adresse publique : les notifications (Web Push, Android) ont besoin d'une adresse https
exports.imageNotif = onRequest({ region: "europe-west1", memory: "256MiB", maxInstances: 5 }, async (req, res) => {
  const id = String(req.query.id || "");
  if (!/^[A-Za-z0-9]{8,40}$/.test(id)) return res.status(400).send("id");
  const d = (await db.doc("medias/" + id).get()).data();
  const m = d && typeof d.data === "string" && d.data.match(/^data:(image\/(?:webp|jpeg|png));base64,(.+)$/);
  if (!m) return res.status(404).send("introuvable");
  res.set("Content-Type", m[1]).set("Cache-Control", "public, max-age=86400");
  res.send(Buffer.from(m[2], "base64"));
});
