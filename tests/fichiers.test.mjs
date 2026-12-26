// Fichiers du site : versions (?v=) à jour, liste hors connexion complète, aucun lien vers un fichier absent, feuilles de style et en-têtes des pages.
// node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), RACINE = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const { calculer } = require("../.github/versions.js"), { liste } = require("../.github/hors-ligne.js");

test("versions des fichiers à jour (sinon : node .github/versions.js)", () => {
  const { changes, perdus } = calculer();
  assert.deepEqual(perdus, [], "fichier versionné introuvable");
  assert.deepEqual(changes.map((x) => x[0]), []);
});

test("liste hors connexion : toutes les pages, chaque fichier avec une seule version", async () => {
  const l = liste(), noms = new Set(l.fichiers.map((x) => x[0].split("?")[0]));
  assert.deepEqual(l.doubles, []);
  const { OUTILS } = await import("../outils.js");
  for (const o of OUTILS) { const f = o.fichier.split(/[?#]/)[0]; if (!/exemple/.test(f)) assert.ok(noms.has(f), f + " absent de la liste"); }
  for (const f of ["index.html", "appli.js", "admin.js", "style.css", "compte.js", "outils/revision.html", "outils/contenu.html", "outils/3d/three.min.js", "polices/inter-latin.woff2", "outils/cranien/crane.bin"]) assert.ok(noms.has(f), f);
  for (const f of ["sw.js", "firestore.rules", "CLAUDE.md", "functions/index.js", "journal.json"]) assert.ok(!noms.has(f), f + " ne doit pas y être");
  // un fichier de la liste jamais publié ferait échouer tout le téléchargement du site (sw.js attend chaque fichier)
  const ignores = JSON.parse(fs.readFileSync(path.join(RACINE, "firebase.json"), "utf8")).hosting.ignore.map((g) => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*\//g, "(.*/)?").replace(/\*\*/g, ".*").replace(/(^|[^.)])\*/g, "$1[^/]*") + "$"));
  assert.deepEqual([...noms].filter((f) => ignores.some((r) => r.test(f))), [], "dans la liste hors connexion mais jamais publié");
  assert.equal(l.externes.length, 3);
  assert.ok(l.taille > 5e6 && l.taille < 20e6, "taille inattendue : " + l.taille);
});

test("pages : aucun fichier local manquant (src, href, import)", () => {
  const manquants = [];
  for (const p of ["index.html", "404.html", "appli.js", "admin.js", "compte.js", ...fs.readdirSync(path.join(RACINE, "outils")).filter((f) => f.endsWith(".html")).map((f) => "outils/" + f)]) {
    const t = fs.readFileSync(path.join(RACINE, p), "utf8");
    for (const m of t.matchAll(/(?:\ssrc|\shref|\bfrom|\bimport\()\s*=?\s*\(?["']([^"'${}]+)["']/g)) {
      const a = m[1].split(/[?#]/)[0];
      if (!a || /^(https?:|data:|mailto:|blob:|\/\/)/.test(a) || !/\.\w{2,11}$/.test(a)) continue;
      const f = a.startsWith("/") ? a.slice(1) : path.posix.normalize(path.posix.dirname(p) + "/" + a);
      if (!fs.existsSync(path.join(RACINE, f))) manquants.push(p + " → " + a);
    }
  }
  assert.deepEqual(manquants, []);
});

test("modules séparés : les noms échangés entre appli.js et ses modules (admin.js, reviser.js, recherche.js) existent des deux côtés", () => {
  const lire = (f) => fs.readFileSync(path.join(RACINE, f), "utf8"), noms = (t) => t.split(",").map((x) => x.trim()).filter(Boolean);
  const appli = lire("appli.js"), admin = lire("admin.js"), reviser = lire("reviser.js"), recherche = lire("recherche.js"), page = lire("index.html");
  const donnes = new Set(noms(/\nexport \{([^}]*)\};\s*$/.exec(appli)[1])), pris = [admin, reviser, recherche].flatMap((t) => noms(/^import \{([^}]*)\} from "appli";/m.exec(t)[1]));
  assert.deepEqual(pris.filter((x) => !donnes.has(x)), [], "repris par un module mais pas donnés par appli.js");
  assert.deepEqual([...donnes].filter((x) => !pris.includes(x)), [], "donnés par appli.js mais plus utilisés");
  // chaque nom repris sert vraiment dans le fichier qui le demande
  for (const [f, t] of [["admin.js", admin], ["reviser.js", reviser], ["recherche.js", recherche]]) { const m = /^import \{([^}]*)\} from "appli";/m.exec(t); for (const x of noms(m[1])) assert.ok(new RegExp("(?<![\\w$])" + x.replace("$", "\\$") + "(?![\\w$])").test(t.replace(m[0], "")), f + " : " + x + " importé sans servir"); }
  const vues = [...appli.matchAll(/parReviser\("(\w+)"/g)].map((m) => m[1]);
  assert.ok(vues.length >= 4 && vues.every((v) => new RegExp("export (async )?function " + v + "\\b").test(reviser)), "page absente de reviser.js");
  assert.match(recherche, /export function brancherPalette\b/);
  assert.match(recherche, /export async function vueRecherche\b/);
  const offerts = new Set(noms(/\nexport \{([^}]*)\};\s*$/.exec(admin)[1])), appeles = [...appli.matchAll(/parAdmin\("(\w+)"/g)].map((m) => m[1]);
  assert.ok(appeles.length > 5);
  assert.deepEqual(appeles.filter((x) => !offerts.has(x)), [], "appelés par appli.js mais absents d'admin.js");
  for (const t of [admin, reviser, recherche]) assert.doesNotMatch(t, /from "\.\/(appli|compte|outils)\.js/, "deuxième copie de l'appli");
  const v = [...page.matchAll(/appli\.js\?v=(\w+)/g)].map((m) => m[1]);
  assert.equal(v.length, 3, "carte d'import, préchargement, script");
  assert.equal(new Set(v).size, 1);
});

test("index Firestore : la progression et le calendrier n'y entrent pas, et rien ne les cherche par champ", () => {
  const { fieldOverrides: l } = JSON.parse(fs.readFileSync(path.join(RACINE, "firestore.indexes.json"), "utf8")), conf = JSON.parse(fs.readFileSync(path.join(RACINE, "firebase.json"), "utf8"));
  assert.equal(conf.firestore.indexes, "firestore.indexes.json");
  for (const c of ["revisions", "modules", "scores", "activite"]) assert.ok(l.some((x) => x.collectionGroup === "users" && x.fieldPath === c && x.indexes.length === 0), c);
  const code = ["compte.js", "functions/index.js"].map((f) => fs.readFileSync(path.join(RACINE, f), "utf8")).join("\n");
  for (const { fieldPath } of l) assert.doesNotMatch(code, new RegExp(`(where|orderBy)\\(\\s*["'\`]${fieldPath}`), fieldPath + " : une recherche par ce champ échouerait");
});

test("Firebase : même version préchargée par les pages et chargée par compte.js", () => {
  const cdn = /const CDN = "([^"]+)"/.exec(fs.readFileSync(path.join(RACINE, "compte.js"), "utf8"))[1];
  for (const p of ["index.html", ...fs.readdirSync(path.join(RACINE, "outils")).filter((f) => f.endsWith(".html")).map((f) => "outils/" + f)])
    for (const m of fs.readFileSync(path.join(RACINE, p), "utf8").matchAll(/https:\/\/www\.gstatic\.com\/firebasejs\/[^"]*\//g)) assert.equal(m[0], cdn, p);
});

test("feuilles de style : accolades fermées, aucun bloc sans sélecteur", () => {
  const feuilles = [];
  (function parcourir(d) {
    for (const e of fs.readdirSync(path.join(RACINE, d), { withFileTypes: true })) {
      const f = d ? d + "/" + e.name : e.name;
      if (/^(\.|functions|android-app|tests|node_modules)/.test(f)) continue;
      if (e.isDirectory()) parcourir(f);
      else if (f.endsWith(".css")) feuilles.push([f, fs.readFileSync(path.join(RACINE, f), "utf8")]);
      else if (f.endsWith(".html")) for (const m of fs.readFileSync(path.join(RACINE, f), "utf8").matchAll(/<style>([\s\S]*?)<\/style>/g)) feuilles.push([f, m[1]]);
    }
  })("");
  assert.ok(feuilles.length > 15);
  for (const [f, brut] of feuilles) {
    // commentaires et chaînes neutralisés, lignes gardées
    const t = brut.replace(/\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, (x) => x.replace(/[^\n]/g, "_"));
    let prof = 0, debut = 0;
    for (let i = 0; i < t.length; i++) {
      const c = t[i], ici = () => f + " ligne " + t.slice(0, i).split("\n").length;
      if (c === "{") { assert.ok(t.slice(debut, i).replace(/_/g, " ").trim(), "bloc sans sélecteur : " + ici()); prof++; debut = i + 1; }
      else if (c === "}") { prof--; debut = i + 1; assert.ok(prof >= 0, "accolade fermante en trop : " + ici()); }
      else if (c === ";") debut = i + 1;
    }
    assert.equal(prof, 0, "accolade non fermée : " + f);
  }
});

test("icônes : connues pour chaque outil et chaque matière", async () => {
  const { OUTILS, ICONES_DE_MATIERES } = await import("../outils.js"), { iconeConnue } = await import("../icones-matieres.js");
  for (const [nom, [cle, teinte]] of Object.entries(ICONES_DE_MATIERES)) assert.ok(iconeConnue(cle) && teinte >= 0 && teinte <= 360, nom + " : icône ou teinte inconnue");
  for (const o of OUTILS) assert.ok(o.icone ? iconeConnue(o.icone) : ICONES_DE_MATIERES[o.matiere], o.id + " : ni icône connue, ni matière avec une icône");
});

test("pages des outils : description, aperçu des liens partagés et lecteur des fiches", () => {
  assert.ok(fs.existsSync(path.join(RACINE, "icones/partage.jpg")));
  for (const f of ["index.html", ...fs.readdirSync(path.join(RACINE, "outils")).filter((x) => x.endsWith(".html")).map((x) => "outils/" + x)]) {
    const t = fs.readFileSync(path.join(RACINE, f), "utf8");
    assert.match(t, /<meta name="description" content="[^"]{20,}">/, f);
    assert.match(t, /<meta property="og:image" content="https:\/\/eopourlesnuls\.web\.app\/icones\/partage\.jpg">/, f);
    const app = /src="([\w-]+\/app\.js)/.exec(t);
    if (app && fs.readFileSync(path.join(RACINE, "outils", app[1]), "utf8").includes("creerLecture(")) assert.ok(t.indexOf("viscere/lecture.js") > 0 && t.indexOf("viscere/lecture.js") < t.indexOf(app[1]), f + " : viscere/lecture.js avant " + app[1]);
  }
});
