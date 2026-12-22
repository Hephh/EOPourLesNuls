// Notifications de fin de cours (demande du 08/12/2026 : « recevoir une notification 10 min avant la fin du cours [...] Il reste 10 min » ;
// puis « toutes les 10 mins 30 mins avant [...] 12H00 12H10 12H20 » pour un cours qui finit à 12 h 30 : « Il reste 30 min », 20, 10).
// Secours depuis le passage à l'offre Blaze (09/12/2026) : la fonction Firebase finDeCours (functions/index.js) envoie ;
// ce script ne fait rien tant qu'elle donne signe de vie (prive/envois.vu de moins de 15 min).
// Lancé par .github/workflows/notifications.yml (toutes les 30 min en journée, du lundi au samedi) avec le secret FIREBASE_SERVICE_ACCOUNT.
// Lit les abonnements notifs/{id} = { uid, cal, abo: { endpoint, p256dh, auth }, le } écrits par compte.js (Réglages ▸ Fin de cours),
// le calendrier suivi (site/calendrier ou calendriers/{id}) et envoie « Il reste N min » par Web Push (VAPID) à fin du cours − 30, 20 et 10 min.
// Chaque passage couvre les 40 minutes qui suivent son départ ; prive/envois.dernier évite les doublons entre deux passages.
// Clés VAPID : prive/vapid (privée, jamais lisible par le site) et site/vapid (publique), créées au premier lancement (--cles).
//   node .github/notifications.js --cles     crée les clés si besoin (aussi lancé à chaque mise en ligne)
//   node .github/notifications.js            envoi normal
//   node .github/notifications.js --essai UID  notification d'essai immédiate à tous les appareils d'un compte
//   node .github/notifications.js --annonces   envoie les annonces en attente (site/annonces, champ notif sans envoi), puis s'arrête
// Annonces (Admin ▸ Site ▸ Annonces, demande du 09/12/2026) : aussi vérifiées chaque minute pendant les passages normaux ;
// appareils avec ann !== false (fin !== false pour la fin de cours ; documents anciens sans ces champs : les deux).
// Heure de Paris : lancer avec TZ=Europe/Paris.
const crypto = require("crypto");

const PROJET = "eopourlesnuls";
const RAPPELS = [30, 20, 10]; // minutes avant la fin (une notification chacune, la suivante remplace la précédente)
const FENETRE_MS = 40 * 60000; // durée couverte par un passage (cron toutes les 30 min)
const RETARD_MAX_MS = 5 * 60000; // une notification en retard de plus de 5 min n'est plus envoyée
const TYPES = new Set(["cours", "td", "autre"]);
const SANS_COURS = /^\s*(vacances|f[ée]ri[ée]|jours? f[ée]ri|pont(?![a-zà-ÿ]))/i; // jours sans cours exportés de 8 h à 20 h par HyperPlanning (même règle que functions/rappels.js)
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJET}/databases/(default)/documents/`;

const b64url = (b) => Buffer.from(b).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const attendre = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

/* ---------- Jeton Google du compte de service (JWT RS256, sans bibliothèque) ---------- */
let jeton = null;
async function token() {
  if (jeton && jeton.fin > Date.now() + 60000) return jeton.v;
  const cle = JSON.parse(process.env.CLE || "{}");
  if (!cle.client_email || !cle.private_key) throw new Error("Secret FIREBASE_SERVICE_ACCOUNT absent ou illisible");
  const t = Math.floor(Date.now() / 1000);
  const morceaux = [b64url(JSON.stringify({ alg: "RS256", typ: "JWT" })), b64url(JSON.stringify({
    iss: cle.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: t, exp: t + 3600,
  }))];
  const signature = crypto.createSign("RSA-SHA256").update(morceaux.join(".")).sign(cle.private_key);
  const rep = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: morceaux.join(".") + "." + b64url(signature) }),
  });
  const j = await rep.json();
  if (!j.access_token) throw new Error("Jeton Google refusé : " + JSON.stringify(j).slice(0, 200));
  jeton = { v: j.access_token, fin: Date.now() + (j.expires_in || 3600) * 1000 };
  return jeton.v;
}

/* ---------- Firestore (API REST, le compte de service passe outre les règles) ---------- */
function lireValeur(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return Date.parse(v.timestampValue);
  if ("mapValue" in v) return lireChamps(v.mapValue.fields);
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(lireValeur);
  return null;
}
const lireChamps = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, lireValeur(v)]));
function valeur(x) {
  if (x === null || x === undefined) return { nullValue: null };
  if (typeof x === "string") return { stringValue: x };
  if (typeof x === "boolean") return { booleanValue: x };
  if (typeof x === "number") return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
  if (x instanceof Date) return { timestampValue: x.toISOString() };
  return { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, v]) => [k, valeur(v)])) } };
}
async function appel(chemin, init = {}) {
  const rep = await fetch(BASE + chemin, { ...init, headers: { authorization: "Bearer " + (await token()), "content-type": "application/json" } });
  if (rep.status === 404) return null;
  if (!rep.ok) throw new Error(`Firestore ${init.method || "GET"} ${chemin} : ${rep.status} ${(await rep.text()).slice(0, 200)}`);
  return rep.json();
}
const lireDoc = async (chemin) => { const d = await appel(chemin); return d ? lireChamps(d.fields) : null; };
const ecrireDoc = (chemin, obj) => appel(chemin, { method: "PATCH", body: JSON.stringify({ fields: valeur(obj).mapValue.fields }) });
const effacerDoc = (chemin) => appel(chemin, { method: "DELETE" });
async function lireCollection(nom) {
  const res = [];
  let page = "";
  do {
    const d = await appel(`${nom}?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`);
    if (!d) break;
    for (const doc of d.documents || []) res.push({ id: doc.name.split("/").pop(), ...lireChamps(doc.fields) });
    page = d.nextPageToken || "";
  } while (page);
  return res;
}

/* ---------- Clés VAPID ---------- */
async function cles() {
  let p = await lireDoc("prive/vapid");
  if (!p || !p.publique || !p.privee) {
    const ecdh = crypto.createECDH("prime256v1");
    ecdh.generateKeys();
    p = { publique: b64url(ecdh.getPublicKey()), privee: b64url(ecdh.getPrivateKey()), le: new Date() };
    await ecrireDoc("prive/vapid", p);
    console.log("Clés VAPID créées.");
  }
  const s = await lireDoc("site/vapid");
  if (!s || s.publique !== p.publique) await ecrireDoc("site/vapid", { publique: p.publique, le: new Date() });
  return p;
}

/* ---------- Envoi ---------- */
function preparerEnvoi(p) {
  const webpush = require("web-push");
  webpush.setVapidDetails("https://eopourlesnuls.web.app", p.publique, p.privee);
  return async (n, message, options = { TTL: 600, urgency: "high", topic: "fincours" }) => {
    try {
      await webpush.sendNotification({ endpoint: n.abo.endpoint, keys: { p256dh: n.abo.p256dh, auth: n.abo.auth } },
        JSON.stringify(message), options);
      return true;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) { await effacerDoc("notifs/" + n.id).catch(() => {}); console.log("Abonnement expiré retiré."); }
      else console.log("Envoi refusé :", e.statusCode || "", String(e.body || e.message).slice(0, 160));
      return false;
    }
  };
}
const heure = (fin) => fin.replace(":", " h ");
const abonnementsValides = (liste) => liste.filter((n) => n.abo && n.abo.endpoint && n.abo.p256dh && n.abo.auth);
const pourFin = (liste) => abonnementsValides(liste).filter((n) => n.fin !== false);

/* ---------- Annonces : site/annonces.liste.<id> = { titre, texte, le, notif, envoi? } ; envoi = { le, nb } écrit ici ---------- */
async function envoyerAnnonces(envoi) {
  const d = await lireDoc("site/annonces");
  const attente = Object.entries((d && d.liste) || {}).filter(([, a]) => a && a.notif && !a.envoi && !a.pour && !a.image && !a.url && Number(a.le) <= Date.now() && Date.now() - (Number(a.le) || 0) < 2 * 864e5); // secours : seulement les annonces simples (tout le monde) ; image, lien et destinataires choisis : fonction Firebase
  if (!attente.length) return 0;
  let total = 0;
  for (const [id, a] of attente) {
    // marquée avant l'envoi : deux passages simultanés n'envoient pas deux fois
    await appel(`site/annonces?updateMask.fieldPaths=${encodeURIComponent("liste." + id + ".envoi")}`, { method: "PATCH", body: JSON.stringify({ fields: { liste: valeur({ [id]: { envoi: { le: Date.now(), nb: 0 } } }) } }) });
    const abos = abonnementsValides(await lireCollection("notifs")).filter((n) => n.ann !== false);
    const msg = { titre: a.titre || "EOPour les nuls", corps: a.texte, tag: "annonce-" + id, url: "./#accueil" };
    let nb = 0;
    for (const n of abos) if (await envoi(n, msg, { TTL: 604800, urgency: "normal", topic: "annonce" })) nb++;
    await appel(`site/annonces?updateMask.fieldPaths=${encodeURIComponent("liste." + id + ".envoi")}`, { method: "PATCH", body: JSON.stringify({ fields: { liste: valeur({ [id]: { envoi: { le: Date.now(), nb } } }) } }) });
    console.log("Annonce", id, ":", nb, "sur", abos.length, "appareil(s)");
    total += nb;
  }
  return total;
}

// rappels de chaque calendrier suivi : [{ cal, t (envoi, ms), reste (min), id, ev }], le plus proche de la fin d'abord à heure égale
async function finsDeCours(cals) {
  const res = [];
  for (const cal of cals) {
    const c = await lireDoc(cal ? "calendriers/" + cal : "site/calendrier");
    for (const [id, ev] of Object.entries((c && c.evenements) || {})) {
      if (!ev || !TYPES.has(ev.type || "cours") || ev.etat === "annule" || SANS_COURS.test(String(ev.matiere || ev.titre || "").normalize("NFC"))) continue;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ev.date || "") || !/^\d{2}:\d{2}$/.test(ev.fin || "") || !/^\d{2}:\d{2}$/.test(ev.debut || "")) continue;
      const debut = new Date(`${ev.date}T${ev.debut}:00`).getTime(), fin = new Date(`${ev.date}T${ev.fin}:00`).getTime();
      for (const reste of RAPPELS) if (fin - debut > reste * 60000) res.push({ cal, t: fin - reste * 60000, reste, id, ev });
    }
  }
  return res.sort((a, b) => a.t - b.t || a.reste - b.reste);
}

async function envoyer() {
  const debut = Date.now(), limite = debut + FENETRE_MS;
  // offre Blaze : la fonction Firebase finDeCours (functions/index.js) envoie déjà ; signe de vie récent = rien à faire ici
  const vu = Number(((await lireDoc("prive/envois")) || {}).vu) || 0;
  if (debut - vu < 15 * 60000) { console.log("Envoi assuré par la fonction Firebase."); return; }
  const p = await cles(), envoi = preparerEnvoi(p);
  const etat = (await lireDoc("prive/envois")) || {};
  let dernier = Math.max(Number(etat.dernier) || 0, debut - RETARD_MAX_MS);
  await envoyerAnnonces(envoi).catch((e) => console.log("Annonces :", e.message));
  for (;;) {
    let abos = pourFin(await lireCollection("notifs"));
    if (!abos.length) { console.log("Aucun appareil abonné."); return; }
    const cals = [...new Set(abos.map((n) => n.cal || ""))];
    const prochaine = (await finsDeCours(cals)).find((f) => f.t > dernier && f.t <= limite);
    if (!prochaine) { console.log("Plus de fin de cours d'ici", new Date(limite).toLocaleTimeString("fr-FR")); return; }
    const t = prochaine.t;
    console.log("Prochain envoi à", new Date(t).toLocaleTimeString("fr-FR"));
    // en attendant : annonces publiées entre-temps, vérifiées chaque minute
    while (t - Date.now() > 0) {
      await attendre(Math.min(60000, t - Date.now()));
      if (t - Date.now() > 5000) await envoyerAnnonces(envoi).catch((e) => console.log("Annonces :", e.message));
    }
    // relu juste avant l'envoi : cours annulé ou déplacé, appareil désabonné entre-temps
    abos = pourFin(await lireCollection("notifs"));
    const fins = (await finsDeCours([...new Set(abos.map((n) => n.cal || ""))])).filter((f) => f.t === t);
    let n = 0;
    for (const f of fins) {
      const msg = { titre: `Il reste ${f.reste} min`, corps: `${f.ev.matiere || f.ev.titre || "Cours"} · fin à ${heure(f.ev.fin)}`, tag: "fin-" + f.id, url: "./#accueil" };
      for (const a of abos.filter((x) => (x.cal || "") === f.cal)) if (await envoi(a, msg)) n++;
      abos = abos.filter((x) => (x.cal || "") !== f.cal); // un seul message par appareil si deux cours finissent à la même heure
    }
    console.log(n, "notification(s) envoyée(s)");
    dernier = t;
    await ecrireDoc("prive/envois", { dernier, le: new Date() });
  }
}

async function essai(uid) {
  const envoi = preparerEnvoi(await cles());
  const abos = abonnementsValides(await lireCollection("notifs")).filter((n) => n.uid === uid);
  let n = 0;
  for (const a of abos) if (await envoi(a, { titre: "Il reste 10 min", corps: "Notification d'essai", tag: "essai", url: "./#reglages" })) n++;
  console.log(n, "sur", abos.length, "appareil(s)");
}

(async () => {
  const a = process.argv.slice(2);
  if (a[0] === "--cles") { await cles(); console.log("Clés VAPID prêtes."); }
  else if (a[0] === "--essai" && a[1]) await essai(a[1]);
  else if (a[0] === "--annonces") { const n = await envoyerAnnonces(preparerEnvoi(await cles())); console.log(n, "notification(s) d'annonce envoyée(s)"); }
  else await envoyer();
})().catch((e) => { console.error(e.message || e); process.exit(1); });
