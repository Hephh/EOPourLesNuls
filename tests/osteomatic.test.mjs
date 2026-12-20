// Contrôle de l'arbre d'OsteoMatic (osteomatic/arbre.js). Lancer : node --test tests/*.test.mjs
// Une référence cassée enverrait vers une fiche absente ; une technique jamais atteinte serait invisible dans l'anamnèse.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { NOEUDS, DEPART, COURS, ESTOMAC } from "../osteomatic/arbre.js";

const racine = new URL("../", import.meta.url);
const ctx = { window: {} };
ctx.window.window = ctx.window;
vm.createContext(ctx);
for (const f of ["outils/tog/techniques.js", "outils/tog/techniques-p1.js", "outils/cranien/donnees.js"]) vm.runInContext(readFileSync(new URL(f, racine), "utf8"), ctx);
const TOG = new Set(ctx.window.TOG_BASE.techniques.map((t) => t.id));
const CR = new Set(ctx.window.CRANIEN.techniques.map((t) => String(t.n)));
const ES = new Set(ESTOMAC.map((t) => t.id));
const existe = (ref) => {
  const [m, id] = ref.split(":");
  return m === "tog" ? TOG.has(id) : m === "cr" ? CR.has(id) : m === "es" ? ES.has(id) : false;
};

/* parcours : cibles de chaque nœud (texte = nœud, objet = résultat) */
const cibles = (n) => n.o ? n.o.map((o) => o.va || o.r).concat(n.nsp ? [n.nsp] : []) : [n.oui, n.non].concat(n.nsp ? [n.nsp] : []);
const resultats = [];
const vus = new Set();
function parcourir(id, chemin) {
  assert.ok(NOEUDS[id], `nœud inconnu : ${id} (depuis ${chemin.join(" › ")})`);
  assert.ok(!chemin.includes(id), `boucle : ${chemin.join(" › ")} › ${id}`);
  vus.add(id);
  for (const c of cibles(NOEUDS[id])) {
    if (typeof c === "string") parcourir(c, chemin.concat(id));
    else resultats.push([chemin.concat(id).join(" › "), c]);
  }
}
parcourir(DEPART, []);

test("chaque nœud est bien formé et atteint depuis le départ", () => {
  for (const [id, n] of Object.entries(NOEUDS)) {
    assert.ok(vus.has(id), `nœud jamais atteint : ${id}`);
    if (n.o) {
      assert.ok(n.c && n.o.length >= 2, `question à choix incomplète : ${id}`);
      for (const o of n.o) assert.ok(o.t && (!!o.va !== !!o.r), `option mal formée dans ${id} : ${o.t}`);
    } else {
      assert.ok(n.q && n.oui && n.non, `question Oui / Non incomplète : ${id}`);
    }
    for (const k of n.src || []) assert.ok(COURS[k], `source inconnue ${k} dans ${id}`);
  }
});

test("chaque résultat renvoie à des techniques et des fiches qui existent", () => {
  for (const [ou, r] of resultats) {
    assert.ok(Array.isArray(r.t), `résultat sans liste de techniques : ${ou}`);
    assert.ok(r.t.length || r.vide, `résultat vide sans explication : ${ou}`);
    for (const ref of r.t.concat(r.aussi || [])) assert.ok(existe(ref), `technique inconnue ${ref} : ${ou}`);
    for (const k of r.src || []) assert.ok(COURS[k], `source inconnue ${k} : ${ou}`);
    assert.ok(r.titre || r.t.length === 1, `titre manquant (plusieurs techniques) : ${ou}`);
  }
});

test("toutes les techniques du cours sont atteignables", () => {
  const atteintes = new Set(resultats.flatMap(([, r]) => r.t));
  const manque = [...[...TOG].map((id) => "tog:" + id), ...[...CR].map((n) => "cr:" + n), ...[...ES].map((id) => "es:" + id)].filter((ref) => !atteintes.has(ref));
  assert.deepEqual(manque, []);
  assert.equal(atteintes.size, TOG.size + CR.size + ES.size);
});
