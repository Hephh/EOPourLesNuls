// Contenu des modules : identifiants uniques, au moins une réponse juste, chapitres existants, lexiques sans doublon.
// node --test tests/*.test.mjs (à relancer après toute retouche d'une question, d'une fiche ou d'un lexique)
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
const OUTILS = path.join(path.dirname(new URL(import.meta.url).pathname), "../outils/");

/** Exécute les scripts classiques d'un module dans une fausse page et rend son `window`. */
function charger(...fichiers) {
  const w = { document: { documentElement: { dataset: {} }, addEventListener() {}, querySelector: () => null }, localStorage: { getItem: () => null, setItem() {} }, console };
  w.window = w; vm.createContext(w);
  for (const f of fichiers) vm.runInContext(fs.readFileSync(OUTILS + f, "utf8"), w, { filename: f });
  return w;
}
const de = (dossier, nom, ...f) => [dossier, () => charger(...f.map((x) => dossier + "/" + x + ".js"))[nom]];
const MODULES = [
  de("hematologie", "HEMATO", "donnees", "cas", "lexique", "aides", "schemas", "fiches"),
  de("physio-sn", "PHYSIOSN", "donnees", "annales", "lexique", "schemas", "fiches"),
  de("anat-snc", "ANATSNC", "donnees", "annales", "lexique", "schemas", "fiches"),
  de("anat-snc-p2", "ANATSNC2", "donnees", "annales", "lexique", "schemas", "fiches"),
  de("physio-endoc", "PHYSIOENDOC", "donnees", "annales", "lexique", "schemas", "fiches"),
  de("biophysique", "BIOPHY", "donnees", "lexique"),
  de("cranien", "CRANIEN", "donnees"),
  de("duodenum", "DUODENUM", "donnees"),
  de("estomac", "ESTOMAC", "donnees"),
  de("me-revision", "CONTENT", "content", "qcm"),
];
const doublons = (l) => [...new Set(l.filter((x, i) => l.indexOf(x) !== i))];
const texte = (h) => String(h ?? "").replace(/<[^>]+>/g, "").trim();

for (const [nom, lire] of MODULES) test("contenu : " + nom, () => {
  const H = lire(), qs = typeof H.questions === "function" ? H.questions() : H.quiz || H.qcm;
  const chapitres = H.chapters ? H.chapters.map((c) => c.id) : Object.keys(H.chapitres);
  assert.ok(qs.length > 30, "questions introuvables");
  assert.deepEqual(doublons(qs.map((q) => q.id)), [], "identifiants de question en double (la progression les confondrait)");
  for (const q of qs) {
    // proposition = texte seul (modules viscéraux : la première est la bonne) ou [texte, juste, explication]
    const o = q.o.map((x, i) => (Array.isArray(x) ? [texte(x[0]), !!x[1]] : [texte(x), i === 0]));
    assert.ok(texte(q.q), q.id + " : énoncé vide");
    assert.ok(o.length > 1 && o.every((x) => x[0]), q.id + " : proposition vide ou seule");
    assert.ok(o.some((x) => x[1]), q.id + " : aucune réponse juste");
    assert.deepEqual(doublons(o.map((x) => x[0])), [], q.id + " : proposition en double");
    assert.ok(chapitres.includes(q.ch), q.id + " : chapitre inconnu " + q.ch);
  }
  for (const c of H.cartes || []) assert.ok(c.id && chapitres.includes(c.ch), "carte " + c.id);
  assert.deepEqual(doublons((H.cartes || []).map((c) => c.id)), [], "cartes en double");
  // lexique : un identifiant par terme, une forme n'appartient qu'à un seul terme
  const lex = Array.isArray(H.lexique) && H.lexique[0]?.v ? H.lexique : [];
  assert.deepEqual(doublons(lex.map((l) => l.id)), [], "termes en double");
  assert.deepEqual(doublons(lex.flatMap((l) => [...new Set(l.v)])), [], "forme commune à deux termes");
  // fiches : blocs uniques, notes d'un type connu, sources en https
  const blocs = Object.values(H.fiches || {}).flatMap((f) => f.blocs || []);
  assert.deepEqual(doublons(blocs.map((b) => b.id)), [], "blocs en double");
  for (const b of blocs) for (const [type, t] of b.n || []) {
    assert.ok(["memo", "piege", "verif", "corr", "hors"].includes(type) && texte(t), b.id + " : note " + type);
    for (const m of t.matchAll(/href="([^"]*)"/g)) assert.match(m[1], /^(https:\/\/|#)/, b.id);
  }
});

test("contenu : tog (techniques des deux années)", () => {
  const { chapitres, techniques } = charger("tog/techniques.js", "tog/techniques-p1.js").TOG_BASE;
  assert.ok(techniques.length > 60);
  assert.deepEqual(doublons(techniques.map((t) => t.id)), []);
  for (const t of techniques) {
    assert.ok(chapitres.some((c) => c.id === t.ch), t.id + " : chapitre " + t.ch);
    assert.ok(["dd", "pv", "dl", "assis", "chaise"].includes(t.pos), t.id + " : position " + t.pos);
    for (const c of ["titre", "patient", "praticien", "action", "resume"]) assert.ok(texte(t[c]), t.id + " : " + c + " vide");
    assert.ok(t.mains.length && t.temps.length, t.id + " : mains ou temps vides");
    for (const [enonce, juste, pourquoi] of t.vf || []) assert.ok(enonce && typeof juste === "boolean" && pourquoi, t.id + " : vrai ou faux");
  }
});
