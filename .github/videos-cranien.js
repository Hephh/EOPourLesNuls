// Vidéos de l'école pour l'ostéopathie crânienne (membres Premium seulement), importées sans clic de l'admin.
// Lancé par la mise en ligne (.github/workflows/mise-en-ligne.yml) : lit la section crânienne du Padlet P2 (API publique, comme les
// vidéos T.O.G.), rattache chaque post à sa technique et écrit premium/cranien dans Firestore. Les identifiants des vidéos ne sont
// jamais écrits dans un fichier du site (les fichiers sont lisibles par tous) : seulement dans Firestore, lu par les Premium et l'admin.
// Fusion : une vidéo enregistrée par l'admin pour une technique que le Padlet ne couvre pas est gardée ; rien n'est écrit sans changement.
// Règles de rattachement identiques à celles d'outils/cranien/app.js (PREFIXE, REGLES) : toute retouche se fait aux deux endroits.
// Secret : FIREBASE_SERVICE_ACCOUNT dans CLE (rôle « Utilisateur Cloud Datastore »).
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const PROJET = "eopourlesnuls";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJET}/databases/(default)/documents/`;
const PADLET = "board_m41pvaePPWmKvxVO";
const PREFIXE = { occiput: /^occiput\b/i, temporal: /^temporal\b/i, sphenoide: /^sph[ée]no[ïi]de\b/i };
const REGLES = { 18: /diagnostic|flexion/i, 19: /lambdo/i, 20: /ast[ée]rion/i, 21: /[ée]talement/i, 23: /diagnostic|RE\s*\/\s*RI/i,
  24: /pari[ée]to.?squam/i, 25: /pari[ée]to.?mast|masto[ïi]de.{0,12}pari/i, 26: /occipito.?mast/i, 27: /foramen jugulaire|TDP/i,
  28: /p[ée]tro.?jugulaire/i, 29: /p[ée]tro.?basilaire/i, 30: /diagnostic|flexion/i, 31: /sph[ée]no.?squam/i, 32: /sph[ée]no.?p[ée]tro/i,
  33: /fente/i, 34: /pt[ée]rion/i };

const b64url = (b) => Buffer.from(b).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function token() {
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
  return j.access_token;
}
function lireValeur(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, lireValeur(x)]));
  return null;
}
function valeur(x) {
  if (typeof x === "string") return { stringValue: x };
  if (typeof x === "number") return { integerValue: String(Math.round(x)) };
  if (x instanceof Date) return { timestampValue: x.toISOString() };
  return { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, v]) => [k, valeur(v)])) } };
}

// techniques du module (numéro et os), lues dans outils/cranien/donnees.js
function techniques() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "outils", "cranien", "donnees.js"), "utf8"), ctx);
  return ctx.window.CRANIEN.techniques.map((t) => ({ n: t.n, g: t.g }));
}

async function postsPadlet(tableau = PADLET, section) {
  let tout = [], suite = "";
  for (let g = 0; g < 30; g++) {
    const r = await fetch("https://padlet.com/api/10/wishes?wall_hashid=" + tableau + "&page_start=" + encodeURIComponent(suite));
    if (!r.ok) throw new Error("Padlet ne répond pas (" + r.status + ")");
    const j = await r.json();
    tout = tout.concat(Array.isArray(j.data) ? j.data : []);
    suite = j.meta && j.meta.next ? String(j.meta.next) : "";
    if (!suite) break;
    if (suite.includes("page_start=")) suite = new URL(suite, "https://padlet.com").searchParams.get("page_start") || "";
  }
  return tout.map((w) => (w && w.attributes) || {}).filter((a) => !section || a.wall_section_id === section).map((a) => {
    const l = a.attachment_link || {}, m = /stream%2F([0-9a-f]{32})/.exec(l.embed_code || "");
    return { h: String(a.hashid || "").replace(/^post_/, ""), titre: String(a.subject || a.headline || "").normalize("NFC").replace(/\s+/g, " ").trim(), sid: m ? m[1] : "", duree: Math.round((l.metadata && l.metadata.duration) || 0) };
  }).filter((p) => /^[A-Za-z0-9]{6,40}$/.test(p.h) && p.sid);
}

module.exports = { token, BASE, valeur, postsPadlet };

if (require.main === module) (async () => {
  const posts = await postsPadlet(), trouve = {};
  for (const t of techniques()) {
    const p = posts.find((x) => PREFIXE[t.g] && PREFIXE[t.g].test(x.titre) && REGLES[t.n] && REGLES[t.n].test(x.titre));
    if (p) trouve[t.n] = { post: p.h.slice(0, 40), video: p.sid, duree: Math.max(0, p.duree), titre: p.titre.slice(0, 120) };
  }
  if (process.env.ESSAI) { for (const [n, v] of Object.entries(trouve)) console.log(n, "·", v.titre, "·", v.duree + " s"); return; }   // essai sans écrire
  if (!Object.keys(trouve).length) { console.log("Aucune vidéo crânienne trouvée sur le Padlet : rien d'écrit."); return; }
  const jeton = await token(), entetes = { authorization: "Bearer " + jeton, "content-type": "application/json" };
  const lu = await fetch(BASE + "premium/cranien", { headers: entetes });
  if (!lu.ok && lu.status !== 404) throw new Error("Lecture de premium/cranien : " + lu.status + " " + (await lu.text()).slice(0, 200));
  const avant = lu.ok ? (lireValeur({ mapValue: { fields: (await lu.json()).fields || {} } }).videos || {}) : {};
  const videos = { ...avant, ...trouve };
  const cle = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k].post, o[k].video, o[k].duree, o[k].titre]));
  if (cle(videos) === cle(avant)) { console.log(`Vidéos crâniennes à jour (${Object.keys(videos).length} techniques).`); return; }
  const rep = await fetch(BASE + "premium/cranien", { method: "PATCH", headers: entetes, body: JSON.stringify({ fields: { videos: valeur(videos), majLe: valeur(new Date()) } }) });
  if (!rep.ok) throw new Error("Écriture de premium/cranien : " + rep.status + " " + (await rep.text()).slice(0, 200));
  console.log(`Vidéos crâniennes enregistrées : techniques ${Object.keys(videos).sort((a, b) => a - b).join(", ")}.`);
})().catch((e) => { console.error("::warning::Vidéos crâniennes : " + (e.message || e)); process.exitCode = 1; });
