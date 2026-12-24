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
  de("anat-msq", "ANATMSQ", "donnees", "muscles", "annales", "lexique", "schemas", "fiches", "jeux"),
  de("histoire-concept", "HISTOIRE", "donnees", "annales", "lexique", "fiches", "frise"),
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

test("contenu : histoire et concept (annales, frise, images)", () => {
  const H = charger(...["donnees", "annales", "lexique", "fiches", "frise"].map((f) => "histoire-concept/" + f + ".js")).HISTOIRE;
  const plat = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[-’']/g, " ");
  assert.equal(H.cas.filter((c) => c.f === 2).length, 12, "questions tombées deux fois");
  assert.equal(H.cas.filter((c) => c.f === 1).length, 11, "questions tombées une fois");
  for (const c of H.cas) {
    assert.match(c.id, /^[a-z]+\d+$/, c.id + " : identifiant");
    if (c.img) assert.ok(H.images[c.img], c.id + " : image " + c.img);
    for (const q of c.qs) {
      assert.ok(q.rc && q.d && q.k.length, c.id + " : réponse courte, recto ou mots-clés absents");
      assert.ok(!/[{}]/.test(q.r) && (q.tr.match(/\{[^{}]+\}/g) || []).length > 1, c.id + " : mots à cacher");
      for (const k of q.k) assert.ok(k.split("|").some((v) => plat(q.r).includes(plat(v))), c.id + " : mot-clé absent de la réponse, " + k);
      for (const [type, t] of q.n || []) { assert.ok(["verif", "corr", "hors"].includes(type), c.id); for (const m of t.matchAll(/href="([^"]*)"/g)) assert.match(m[1], /^https:\/\//, c.id); }
    }
  }
  const blocs = Object.values(H.fiches).flatMap((f) => f.blocs), cas = new Set(H.cas.map((c) => c.id));
  for (const b of blocs) { for (const a of b.an || []) assert.ok(cas.has(a), b.id + " : annale " + a); for (const s of b.s || []) assert.ok(H.images[s], b.id + " : image " + s); }
  for (const c of cas) assert.ok(blocs.some((b) => (b.an || []).includes(c)), c + " : aucune fiche liée");
  for (const ch of Object.keys(H.chapitres)) assert.ok(H.essentiel[ch] && H.fiches[ch], ch + " : essentiel ou fiches absents");
  assert.deepEqual(doublons([...H.frise, ...H.personnes, ...H.citations].map((x) => x.id)), []);
  assert.deepEqual(H.frise.map((e) => e.a), H.frise.map((e) => e.a).sort((x, y) => x - y), "frise dans l'ordre des dates");
  for (const e of H.frise) assert.ok(H.chapitres[e.ch] && (!e.an || cas.has(e.an)) && (!e.img || H.images[e.img]), e.id);
  for (const p of H.personnes) assert.ok(H.groupes[p.g] && (!p.p || fs.existsSync(OUTILS + "histoire-concept/img/p-" + p.p + ".webp")), p.id);
  for (const c of H.citations) assert.ok(c.qui === "cours" || H.personnes.some((p) => p.id === c.qui), c.id);
  for (const [k, i] of Object.entries(H.images)) assert.ok(i.alt && i.l && fs.existsSync(OUTILS + "histoire-concept/img/" + i.f), "image " + k);
});

test("outils : matière connue, et jamais celle que l'outil a quittée", async () => {
  const { OUTILS: liste, MATIERES } = await import("../outils.js"), matiere = Object.fromEntries(liste.map((o) => [o.id, o.matiere]));
  for (const o of liste) assert.ok(MATIERES[o.matiere], o.id + " : matière sans emoji dans MATIERES (" + o.matiere + ")");
  assert.notEqual(matiere["anat-msq"], matiere["anat-snc-p2"], "anatomie musculo-squelettique : matière à part de l'anatomie du SNC");
  const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const quittees = JSON.parse(/const MATIERES_QUITTEES = (\{.*\});/.exec(fs.readFileSync(OUTILS + "../compte.js", "utf8"))[1]);
  for (const [id, ancienne] of Object.entries(quittees)) { const o = liste.find((x) => x.id === id); assert.ok(o && "m-" + slug(o.annee + "-" + o.matiere) !== ancienne, id + " : MATIERES_QUITTEES vise sa matière actuelle"); }
});

test("contenu : anatomie musculo-squelettique (sujets blancs, sujets, planches, jeux)", () => {
  const H = charger(...["donnees", "muscles", "annales", "lexique", "schemas", "fiches", "jeux"].map((f) => "anat-msq/" + f + ".js")).ANATMSQ;
  const DOS = OUTILS + "anat-msq/", chs = Object.keys(H.chapitres), cas = Object.fromEntries(H.cas.map((c) => [c.id, c])), props = Object.fromEntries(H.props.map((p) => [p.id, p]));
  // sujets rédactionnels : 20 points, un bloc de fiche lié
  assert.deepEqual(doublons(H.cas.map((c) => c.id)), []);
  const blocs = Object.values(H.fiches).flatMap((f) => f.blocs);
  for (const c of H.cas) {
    assert.match(c.id, /^[bamnte]\d+$/, c.id + " : identifiant");
    assert.ok(chs.includes(c.ch) && H.genres[c.g] && texte(c.en), c.id + " : chapitre, genre ou énoncé");
    assert.equal(c.qs.reduce((s, q) => s + q.pt, 0), 20, c.id + " : points");
    for (const q of c.qs) assert.ok(texte(q.q) && texte(q.d) && texte(q.r) && q.k.length && q.pt * 2 % 1 === 0, c.id + " : partie incomplète");
    assert.ok(blocs.some((b) => (b.an || []).includes(c.id)), c.id + " : aucune fiche liée");
  }
  for (const b of blocs) { for (const a of b.an || []) assert.ok(cas[a], b.id + " : sujet " + a); for (const s of b.s || []) assert.ok(H.schemas[s], b.id + " : schéma " + s); }
  // propositions et sujets blancs à la disposition de janvier 2027
  assert.deepEqual(doublons(H.props.map((p) => p.id)), []);
  for (const p of H.props) assert.ok([0, 1, null].includes(p.v) && texte(p.t) && chs.includes(p.ch), p.id);
  assert.equal(H.sujets[0].qcm.join(), Array.from({ length: 15 }, (_, i) => "x" + (i + 1)).join(), "sujet de janvier : propositions A à O");
  for (const s of H.sujets) {
    assert.ok(s.red.length === 3 && s.red.every((id) => cas[id]) && new Set(s.red).size === 3, s.id + " : rédaction");
    assert.ok(s.qcm.length === 15 && new Set(s.qcm).size === 15 && s.qcm.every((id) => props[id]) && s.qcm.some((id) => props[id].v === 1), s.id + " : QCM");
    assert.ok(H.planches[s.pl]?.cibles.length >= 10, s.id + " : schéma");
  }
  // planches : image présente, repères dans le cadre, cases séparées
  for (const p of Object.values(H.planches)) {
    assert.ok(fs.existsSync(OUTILS + p.img[0]), "image " + p.img[0]);
    assert.ok(p.kt && p.kv, p.id + " : titre et vue acceptés");
    p.cibles.forEach((c, i) => {
      assert.ok(texte(c.n) && [c.p, c.c].every(([x, y]) => x >= 0 && y >= 0 && x <= p.w && y <= p.h), p.id + " : " + c.n);
      for (const d of p.cibles.slice(i + 1)) assert.ok(Math.hypot(c.c[0] - d.c[0], c.c[1] - d.c[1]) > 20, p.id + " : cases " + c.n + " et " + d.n);
    });
  }
  for (const id of Object.keys(H.images)) assert.ok(H.muscle[id] && fs.existsSync(DOS + "img/mu-" + id + ".webp"), "image de muscle " + id);
  for (const ch of chs) assert.ok(H.essentiel[ch]?.length && H.fiches[ch], ch + " : essentiel ou fiches absents");
  for (const t of H.lexique) assert.ok(!t.f || H.schemas[t.f], t.id + " : schéma " + t.f);
  // jeux
  for (const t of H.jeux.TRAJETS) t.n.forEach((x, i) => assert.ok(!i || (x[3].length === 2 && !x[3].includes(x[0])), t.id + " : pièges de l'étape " + i));
  for (const c of H.jeux.CLASSES) for (const [t, k] of c.l) assert.ok(k >= 0 && k < c.cats.length, c.id + " : " + t);
  for (const p of H.jeux.PAIRES) assert.ok(p.l.length >= 6 && new Set(p.l.map((x) => x[0])).size === p.l.length && new Set(p.l.map((x) => x[1])).size === p.l.length, p.id + " : paires");
  for (const [id, , l] of H.jeux.PAQUETS) assert.ok(l.length >= 8 && new Set(l.map((x) => x.n)).size === l.length, id);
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
