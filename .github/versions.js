// Numéros de version des fichiers (?v=…) d'après leur contenu : un fichier modifié change d'adresse, donc personne ne garde l'ancien.
// À lancer avant chaque commit qui touche une page, un script ou une feuille de style :  node .github/versions.js
// Vérification seule (tests, mise en ligne) : node .github/versions.js --verifier
// Les index tirés des modules (outils/banque.json, outils/recherche.json : voir index.js) sont refaits d'abord.
// La version d'un fichier dépend aussi de celles des fichiers qu'il charge : outils.js modifié → compte.js change de version → toutes les pages.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const RACINE = path.join(__dirname, "..");
const HORS = /^(functions|android-app|tests|node_modules)(\/|$)|(^|\/)\./;
const TEXTE = /\.(html|js|css|webmanifest)$/;
// scripts, styles, index et modèle 3D ; les icônes gardent leur numéro (l'adresse d'une icône qui change fait réinstaller l'appli sur Android)
const REF = /(["'`(])((?:\/|\.{0,2}\/)?[\w./-]+\.(?:js|css|bin|json))\?v=[\w.-]+/g;

function fichiers(dossier = "", racine = RACINE, l = []) {
  for (const e of fs.readdirSync(path.join(racine, dossier), { withFileTypes: true })) {
    const f = dossier ? dossier + "/" + e.name : e.name;
    if (HORS.test(f)) continue;
    if (e.isDirectory()) fichiers(f, racine, l); else l.push(f);
  }
  return l;
}
function calculer(racine = RACINE) {
  const tous = new Set(fichiers("", racine)), textes = new Map(), empreintes = new Map();
  const lire = (f) => { if (!textes.has(f)) textes.set(f, fs.readFileSync(path.join(racine, f), "utf8")); return textes.get(f); };
  // adresse relative au fichier (import, src, url), sinon à la page du dossier outils/, sinon à l'accueil ; « /x » = racine du site (404.html)
  const cible = (de, ref) => (ref.startsWith("/") ? [ref.slice(1)] : [path.posix.dirname(de), "outils", "."].map((d) => path.posix.normalize(d + "/" + ref))).find((f) => tous.has(f));
  const empreinte = (f, pile = []) => {
    if (empreintes.has(f)) return empreintes.get(f);
    const h = crypto.createHash("sha256");
    if (!TEXTE.test(f)) h.update(fs.readFileSync(path.join(racine, f)));
    else {
      const t = lire(f), suites = new Set();
      h.update(t.replace(REF, "$1$2"));
      for (const m of t.matchAll(REF)) { const c = cible(f, m[2]); if (c && c !== f && !pile.includes(c)) suites.add(c); }
      for (const c of [...suites].sort()) h.update(c + empreinte(c, [...pile, f]));
    }
    const r = h.digest("hex").slice(0, 8);
    if (!pile.length) empreintes.set(f, r);
    return r;
  };
  const changes = [], perdus = [];
  for (const f of [...tous].filter((x) => TEXTE.test(x))) {
    const avant = lire(f), apres = avant.replace(REF, (tout, q, ref) => { const c = cible(f, ref); if (!c) { perdus.push(f + " → " + ref); return tout; } return q + ref + "?v=" + empreinte(c); });
    if (apres !== avant) changes.push([f, apres]);
  }
  return { changes, perdus };
}
module.exports = { calculer };

if (require.main === module) {
  const verifier = process.argv.includes("--verifier"), index = require("./index.js").mettreAJour(verifier), { changes, perdus } = calculer();
  if (index.length) { console.log("Index " + (verifier ? "à mettre à jour (node .github/versions.js)" : "mis à jour") + " : " + index.join(", ")); if (verifier) process.exitCode = 1; }
  if (perdus.length) console.log("Fichiers introuvables :\n  " + perdus.join("\n  "));
  if (!changes.length) console.log("Versions à jour.");
  else if (verifier) { console.log("Versions à mettre à jour (node .github/versions.js) :\n  " + changes.map((x) => x[0]).join("\n  ")); process.exitCode = 1; }
  else { for (const [f, t] of changes) fs.writeFileSync(path.join(RACINE, f), t); console.log("Versions mises à jour dans " + changes.length + " fichiers."); }
}
