// Séances sur mesure (outils/seance.js), index des questions et de la recherche (outils/banque.json, outils/recherche.json).
// node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { avancement, bilanGroupe, candidats, choisir, coder, decoder, duree, horloge, parChapitre, pointsFaibles } from "../outils/seance.js";
const require = createRequire(import.meta.url), RACINE = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const INDEX = require("../.github/index.js");

const index = { a: { q: { un: ["a1", "a2", "a3", "a4"], deux: ["b1", "b2"] }, a: new Set(["a1", "b2"]) }, b: { q: { x: ["x1"] }, a: new Set() } };
const choix = new Map([["a", new Set(["un", "deux"])], ["b", new Set(["x"])]]);
const rev = { "a|a1": { o: "a", q: "a1", ch: "un", j: true, d: "2027-01-20" }, "a|a2": { o: "a", q: "a2", ch: "un", j: false, d: "2027-01-02" } };
let g = 3; const alea = () => (g = (g * 48271) % 2147483647) / 2147483647;
const ids = (l) => l.map((x) => x.q).sort().join();

test("séance : filtres de questions", () => {
  assert.equal(ids(candidats(index, choix, { revisions: rev })), "a1,a2,a3,a4,b1,b2,x1");
  assert.equal(ids(candidats(index, choix, { revisions: rev, filtre: "neuves" })), "a3,a4,b1,b2,x1");
  assert.equal(ids(candidats(index, choix, { revisions: rev, filtre: "manquees" })), "a2");
  assert.equal(ids(candidats(index, choix, { revisions: rev, filtre: "marquees", marques: new Set(["a|b1", "z|a1"]) })), "b1");
  assert.equal(ids(candidats(index, choix, { revisions: rev, annales: true })), "a1,b2");
  assert.equal(ids(candidats(index, new Map([["a", new Set(["deux"])], ["inconnu", new Set(["un"])]]), {})), "b1,b2");
});

test("séance : tirage réparti entre les chapitres, questions manquées d'abord, jamais deux fois la même", () => {
  const l = candidats(index, choix, { revisions: rev });
  for (let k = 0; k < 40; k++) {
    const r = choisir(l, 3, { jour: "2027-01-05", alea });
    assert.equal(new Set(r.map((x) => x.o + x.ch)).size, 3, "un chapitre oublié");
    assert.ok(r.some((x) => x.q === "a2"), "la question manquée passe en premier dans son chapitre");
    assert.equal(ids(choisir(l, 0, { alea })), "a1,a2,a3,a4,b1,b2,x1");
    assert.equal(choisir(l, 99, { alea }).length, 7);
    const x = choisir(l, 4, { examen: true, alea });
    assert.equal(new Set(x.map((y) => y.o + y.q)).size, 4);
  }
  assert.deepEqual(choisir([], 10, { alea }), []);
});

test("séance : partage par adresse", () => {
  const l = [{ o: "hematologie", q: "pl1" }, { o: "anat-msq", q: "mu-cb-O" }, { o: "hematologie", q: "c-sep-m" }];
  const c = coder(l);
  assert.equal(c, "hematologie.pl1.c-sep-m~anat-msq.mu-cb-O");
  assert.equal(encodeURIComponent(c), c, "adresse sans caractère à coder");
  assert.deepEqual(decoder(c), [l[0], l[2], l[1]]);
  assert.deepEqual(decoder("hematologie.pl1.pl1~<script>.x~a.<b>"), [{ o: "hematologie", q: "pl1" }]);
  assert.deepEqual(decoder(""), []);
});

test("séance : bilan par chapitre et points faibles", () => {
  const l = [{ o: "a", ch: "un" }, { o: "a", ch: "un" }, { o: "b", ch: "x" }];
  assert.deepEqual(parChapitre(l, [true, true, null]), [{ o: "b", ch: "x", n: 1, ok: 0 }, { o: "a", ch: "un", n: 2, ok: 2 }]);
  const r = {}; for (const [q, j] of [["a1", 1], ["a2", 0], ["a3", 0], ["a4", 1]]) r["a|" + q] = { o: "a", q, ch: "un", j: !!j };
  assert.deepEqual(pointsFaibles(index, r), [{ o: "a", ch: "un", vues: 4, justes: 2, total: 4 }]);
  assert.deepEqual(pointsFaibles(index, r, { garder: () => false }), []);
  assert.deepEqual(pointsFaibles(index, { "a|a1": r["a|a1"] }), [], "trop peu de réponses pour conclure");
  assert.equal(horloge(725) + " " + horloge(3725), "12:05 1:02:05");
  assert.equal(duree(45) + ", " + duree(725) + ", " + duree(3900), "45 s, 12 min, 1 h 05");
});

test("index à jour (sinon : node .github/versions.js) et complet", async () => {
  assert.deepEqual(INDEX.mettreAJour(true), []);
  const { OUTILS } = await import("../outils.js"), banque = JSON.parse(fs.readFileSync(path.join(RACINE, "outils/banque.json"), "utf8")), rech = JSON.parse(fs.readFileSync(path.join(RACINE, "outils/recherche.json"), "utf8"));
  const sources = fs.readFileSync(path.join(RACINE, "outils/banque.js"), "utf8");
  for (const o of OUTILS) {
    const id = /^tog/.test(o.id) ? "tog" : o.id;
    if (id === "qcm-hemato-exemple") continue; // modèle à copier, privé
    assert.ok(rech[id] && rech[id].length > 10, id + " : absent de la recherche (MODULES de .github/index.js)");
    if (id === "tog") continue;
    assert.ok(banque[id] && Object.values(banque[id].q).some(Boolean), id + " : absent de la banque");
    assert.match(sources, new RegExp('\\n  "?' + id + '"?: \\["'), id + " : absent de SOURCES (outils/banque.js)");
    // chapitres : ceux de outils.js (catégories que l'administrateur peut masquer)
    const cats = (o.categories || []).map(([c]) => c);
    if (cats.length) for (const [c] of banque[id].c) assert.ok(cats.includes(c), id + " : chapitre sans catégorie dans outils.js, " + c);
  }
  for (const [m, l] of Object.entries(rech)) {
    assert.equal(new Set(l.map((e) => e[0] + e[2])).size, l.length, m + " : entrée en double");
    for (const e of l) assert.ok(/^[flaqtdr]$/.test(e[0]) && e[3] && !/<\/?[a-z]|\[\[/i.test(e[3] + e[4]), m + " : " + e[2]);
  }
  // le bloc de cours lié à chaque question existe
  for (const [m, x] of Object.entries(banque)) for (const [ch, f] of Object.entries(x.f || {})) {
    assert.equal(f.split(" ").length, x.q[ch].split(" ").length, m + "/" + ch);
    for (const n of f.split(" ")) assert.ok(n === "-" || x.b[n], m + "/" + ch + " : bloc " + n);
  }
});

test("avancement d'un outil et résultats du groupe", () => {
  const index = { a: { q: { x: ["1", "2"], y: ["3"] } } }, rev = (q, ch, n, ok) => ({ o: "a", q, ch, n, ok, j: ok > 0 });
  assert.deepEqual(avancement(index, "a", { "a|1": rev("1", "x", 1, 1), "a|2": rev("2", "x", 2, 0) }), { total: 3, justes: 1, manquees: 1, neuves: 1 });
  assert.deepEqual(avancement(index, "absent", {}), { total: 0, justes: 0, manquees: 0, neuves: 0 });
  const groupe = [{ k1: rev("1", "x", 2, 2), k2: rev("2", "x", 2, 0) }, { k1: rev("1", "x", 1, 1), k2: rev("2", "x", 2, 1) }, { k2: rev("2", "x", 1, 0) }, undefined, { k3: { o: "a", q: "3", ch: "y" } }];
  const r = bilanGroupe(groupe, 2);
  assert.deepEqual(r.questions.map((x) => [x.q, x.membres, x.essais, x.justes]), [["2", 3, 5, 1], ["1", 2, 3, 3]], "la moins réussie d'abord, trois membres au plus une fois chacun");
  assert.deepEqual(r.chapitres.map((x) => [x.ch, x.membres, x.essais, x.justes]), [["x", 3, 8, 4]], "un membre compte une fois par chapitre");
});
