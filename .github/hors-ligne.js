// Liste des fichiers du site à garder hors connexion (demande du 22/12/2026 : « que les données du site soient accessibles même hors
// ligne pour les gens avec APK ») : écrit hors-ligne.json, lu par sw.js, qui ne retélécharge que les fichiers dont l'empreinte a changé.
//   { v: empreinte de la liste, le, taille, fichiers: [[adresse avec son ?v=, empreinte, octets]], externes: [[adresse, octets]] }
// Lancé tout seul par « firebase deploy » (firebase.json ▸ hosting ▸ predeploy), donc à chaque mise en ligne, sur main comme en bêta.
// Jamais dans le dépôt. Essai : node .github/hors-ligne.js
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const RACINE = path.join(__dirname, "..");
const TYPES = /\.(html|js|css|json|webmanifest|webp|png|jpe?g|svg|bin|woff2)$/i;
// dossiers et fichiers non publiés (firebase.json ▸ ignore), ou inutiles sans connexion
const HORS = /^(functions|android-app|tests|node_modules)(\/|$)|(^|\/)\.|^(firebase\.json|firestore\.indexes\.json|sw\.js|404\.html|hors-ligne\.json|journal\.json|beta\.json)$|^outils\/qcm-hemato-exemple\.html$|^icones\/(icone-512\.png|icone-maskable-512\.png|apple-touch-icon\.png|partage\.jpg)$/;
// Firebase (connexion et données) : fichiers versionnés de Google, gardés à part par sw.js
const MODULES_FIREBASE = ["app", "auth", "firestore"];

const empreinte = (x) => crypto.createHash("sha256").update(x).digest("hex").slice(0, 12);
function parcourir(dossier, racine, l = []) {
  for (const e of fs.readdirSync(path.join(racine, dossier), { withFileTypes: true })) {
    const f = dossier ? dossier + "/" + e.name : e.name;
    if (HORS.test(f)) continue;
    if (e.isDirectory()) parcourir(f, racine, l); else if (TYPES.test(e.name)) l.push(f);
  }
  return l;
}
/** Adresses des fichiers du site écrites dans les pages, scripts et styles : [{ de, vers, v }] (v = numéro après ?v=, "" sans). */
function references(fichiers, lire) {
  const existe = new Set(fichiers), res = [];
  for (const de of fichiers.filter((f) => /\.(html|js|css|webmanifest)$/.test(f))) {
    for (const m of lire(de).matchAll(/["'`(]([\w./-]+\.(?:html|js|css|json|webmanifest|webp|png|svg|bin|woff2))(?:\?v=([\w.-]+))?/g)) {
      if (/^\//.test(m[1])) continue;
      // relative au fichier lui-même (import, url(), src), sinon à la page (dossier outils/), sinon à l'accueil
      const vers = [path.posix.dirname(de), "outils", "."].map((d) => path.posix.normalize(d + "/" + m[1])).find((f) => existe.has(f));
      if (vers) res.push({ de, vers, v: m[2] || "" });
    }
  }
  return res;
}
function liste(racine = RACINE) {
  const fichiers = parcourir("", racine).sort(), cache = new Map();
  const lire = (f) => { if (!cache.has(f)) cache.set(f, fs.readFileSync(path.join(racine, f), "utf8")); return cache.get(f); };
  const versions = new Map();
  for (const { vers, v } of references(fichiers, lire)) if (v) { if (!versions.has(vers)) versions.set(vers, new Set()); versions.get(vers).add(v); }
  const doubles = [...versions].filter(([, s]) => s.size > 1).map(([f, s]) => f + " : " + [...s].join(", "));
  const entrees = fichiers.map((f) => {
    const octets = fs.readFileSync(path.join(racine, f)), v = [...(versions.get(f) || [])].pop();
    return [f + (v ? "?v=" + v : ""), empreinte(octets), octets.length];
  });
  const cdn = (/const CDN = "(https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/)"/.exec(lire("compte.js")) || [])[1];
  const externes = cdn ? MODULES_FIREBASE.map((m) => cdn + "firebase-" + m + ".js") : [];
  return { fichiers: entrees, externes, taille: entrees.reduce((s, e) => s + e[2], 0), v: empreinte(JSON.stringify([entrees, externes])), doubles };
}
module.exports = { liste, references, parcourir };

if (require.main === module) {
  const { doubles, ...l } = liste();
  fs.writeFileSync(path.join(RACINE, "hors-ligne.json"), JSON.stringify({ v: l.v, le: new Date().toISOString(), taille: l.taille, fichiers: l.fichiers, externes: l.externes }));
  console.log(`hors-ligne.json : ${l.fichiers.length} fichiers, ${(l.taille / 1e6).toFixed(1)} Mo`);
  if (doubles.length) console.log("Même fichier demandé avec deux versions :\n  " + doubles.join("\n  "));
}
