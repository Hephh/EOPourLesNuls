// Test de la répétition espacée et de la fusion entre deux appareils (progression.js). Lancer : node --test tests/*.test.mjs
// Une erreur ici = de la progression effacée chez un membre.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fusion3, fusionModule, correctif, egal, repeter, fusionMaitrises, fusionNotes } from "../progression.js";

const dans = (auj) => (n) => { const d = new Date(auj + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
test("révision espacée : réussie à chaque échéance, une question revient après 2, 4, 7, 15 puis 30 jours", () => {
  let e = null, auj = "2026-12-22"; const ecarts = [];
  for (let i = 0; i < 6; i++) { e = repeter(e, true, auj, dans(auj)); ecarts.push((Date.parse(e.d) - Date.parse(auj)) / 864e5); auj = e.d; }
  assert.deepEqual(ecarts, [2, 4, 7, 15, 30, 30]);
});
test("série refaite plusieurs fois le même jour : l'échéance ne s'éloigne pas", () => {
  const auj = "2026-12-22"; let e = repeter(null, true, auj, dans(auj));
  for (let i = 0; i < 4; i++) e = repeter(e, true, auj, dans(auj));
  assert.deepEqual(e, { b: 1, d: "2026-12-24" });
});
test("question manquée : demain, même réussie quelques minutes après ; en retard et réussie : elle avance", () => {
  const auj = "2026-12-22"; let e = repeter({ b: 4, d: "2026-12-20" }, false, auj, dans(auj)); assert.deepEqual(e, { b: 0, d: "2026-12-23" });
  e = repeter(e, true, auj, dans(auj)); assert.deepEqual(e, { b: 0, d: "2026-12-23" });
  assert.deepEqual(repeter({ b: 2, d: "2026-12-01" }, true, auj, dans(auj)), { b: 3, d: "2026-12-29" });
});

const base = { t: 100, b: ["b1", "b2"], f: { c1: { b: 1, d: "2026-12-20" }, c2: { b: 2, d: "2026-12-22" } }, qbest: 10, ex: [{ d: "2026-12-01", s: 5, n: 10 }] };

test("deux séances sur deux appareils : tout est gardé", () => {
  const tel = { ...base, t: 300, b: ["b1", "b2", "b9"], f: { ...base.f, c1: { b: 2, d: "2026-12-24" } }, ex: [...base.ex, { d: "2026-12-21", s: 8, n: 10 }] };
  const pc = { ...base, t: 200, b: ["b1", "b2", "b3", "b4"], f: { ...base.f, c3: { b: 1, d: "2026-12-23" } }, qbest: 14, ex: [...base.ex, { d: "2026-12-20", s: 7, n: 10 }] };
  const r = fusionModule(base, tel, pc);
  assert.deepEqual([...r.b].sort(), ["b1", "b2", "b3", "b4", "b9"]);
  assert.deepEqual(r.f, { c1: { b: 2, d: "2026-12-24" }, c2: { b: 2, d: "2026-12-22" }, c3: { b: 1, d: "2026-12-23" } });
  assert.equal(r.qbest, 14);
  assert.deepEqual(r.ex.map((x) => x.s), [5, 7, 8], "examens blancs réunis, dans l'ordre des dates");
  assert.ok(r.t > 300, "l'état fusionné est repris par la page ouverte");
});

test("examens blancs datés à la française : dans l'ordre des dates, pas des chiffres", () => {
  const e = (d, s) => ({ d, s, n: 10 });
  assert.deepEqual(fusionModule({ ex: [] }, { t: 2, ex: [e("22/12/2026", 1), e("03/01/2027", 4)] }, { t: 1, ex: [e("30/11/2026", 0), e("28/12/2026", 3)] }).ex.map((x) => x.s), [0, 1, 3, 4]);
});

test("un bloc décoché reste décoché, même si l'autre appareil a avancé", () => {
  const r = fusionModule(base, { ...base, t: 300, b: ["b2"] }, { ...base, t: 400, b: ["b1", "b2", "b5"] });
  assert.deepEqual([...r.b].sort(), ["b2", "b5"]);
});

test("même carte notée des deux côtés : la version la plus récente, en entier", () => {
  const a = { ...base, t: 300, f: { ...base.f, c1: { b: 0, d: "2026-12-23" } } }, b = { ...base, t: 200, f: { ...base.f, c1: { b: 2, d: "2026-12-28" } } };
  assert.deepEqual(fusionModule(base, a, b).f.c1, { b: 0, d: "2026-12-23" });
  assert.deepEqual(fusionModule(base, b, a).f.c1, { b: 0, d: "2026-12-23" }, "même résultat quel que soit le sens");
});

test("un seul côté a changé : ce côté, sans rien réécrire", () => {
  const tel = { ...base, t: 300, b: ["b1", "b2", "b9"] };
  assert.deepEqual(fusionModule(base, tel, base), tel);
  assert.deepEqual(fusionModule(base, base, tel).b, tel.b);
});

test("clés rendues dans un autre ordre par Firestore : pas de faux conflit", () => {
  const compte = { f: { c2: { d: "2026-12-22", b: 2 }, c1: { d: "2026-12-20", b: 1 } }, qbest: 10, ex: [{ n: 10, s: 5, d: "2026-12-01" }], b: ["b1", "b2"], t: 999 };
  assert.ok(egal(fusionModule(base, { ...base, t: 300, f: { ...base.f, c1: { b: 3, d: "2026-12-28" } } }, compte).f.c1, { b: 3, d: "2026-12-28" }));
});

test("première synchronisation sans base connue : réunion des deux", () => {
  const r = fusionModule(null, { t: 5, b: ["x"], q: { q1: 1 } }, { t: 9, b: ["y"], q: { q2: 0 } });
  assert.deepEqual([...r.b].sort(), ["x", "y"]);
  assert.deepEqual(r.q, { q1: 1, q2: 0 });
});

test("tirage T.O.G. : une technique tirée sur un appareil n'est pas remise dans le sac par l'autre", () => {
  const b = { t: 1, tir: { sac: ["1", "2", "3", "4"], n: 1 } };
  assert.deepEqual(fusionModule(b, { t: 5, tir: { sac: ["2", "3", "4"], n: 1 } }, { t: 4, tir: { sac: ["1", "2", "3"], n: 3 } }).tir, { sac: ["2", "3"], n: 3 });
});

test("listes de nombres (M.E.) et fiches : jamais mélangées", () => {
  assert.deepEqual(fusion3({ q: { a: [1, 100, 1] } }, { q: { a: [2, 200, 2] } }, { q: { a: [0, 150, 2], b: [1, 1, 1] } }, true), { q: { a: [2, 200, 2], b: [1, 1, 1] } });
});

test("correctif : seulement ce qui a changé, applicable sans toucher au reste", () => {
  const etat = { ...base, t: 300, b: ["b1", "b2", "b9"], f: { c1: { b: 2, d: "2026-12-24" }, c3: { b: 1, d: "2026-12-23" } } };
  assert.deepEqual(correctif(base, etat).sort((x, y) => String(x[0]).localeCompare(String(y[0]))), [
    [["b"], "ajouter", ["b9"]],
    [["f", "c1"], "poser", { b: 2, d: "2026-12-24" }],
    [["f", "c2"], "retirer"],
    [["f", "c3"], "poser", { b: 1, d: "2026-12-23" }],
    [["t"], "poser", 300],
  ]);
  assert.deepEqual(correctif(base, { ...base, b: ["b2"] }), [[["b"], "oter", ["b1"]]]);
  assert.deepEqual(correctif(base, { ...base, b: ["b2", "b7"] }), [[["b"], "poser", ["b2", "b7"]]]);
  assert.deepEqual(correctif(base, structuredClone(base)), []);
});

test("hasard : deux appareils qui n'ajoutent que du nouveau ne perdent jamais rien", () => {
  let g = 7; const hasard = (n) => (g = (g * 48271) % 2147483647) % n;
  for (let k = 0; k < 400; k++) {
    const B = { t: 1, b: [], f: {}, q: {} };
    for (let i = 0; i < hasard(8); i++) { B.b.push("b" + i); B.f["c" + i] = { b: hasard(5), d: "2026-12-1" + hasard(9) }; B.q["q" + i] = hasard(2); }
    const appareil = (p, t) => { const s = structuredClone(B); s.t = t; for (let i = 0; i < hasard(9); i++) { s.b.push(p + i); s.f[p + i] = { b: 1, d: "2026-12-30" }; s.q[p + i] = 1; } return s; };
    const x = appareil("x", 10 + hasard(50)), y = appareil("y", 10 + hasard(50)), r = fusionModule(B, x, y);
    for (const s of [x, y]) { for (const i of s.b) assert.ok(r.b.includes(i)); for (const [i, v] of Object.entries(s.f)) assert.deepEqual(r.f[i], v); for (const [i, v] of Object.entries(s.q)) assert.equal(r.q[i], v); }
    assert.ok(egal({ ...fusionModule(B, y, x), t: 0, b: 0 }, { ...r, t: 0, b: 0 }), "même résultat des deux côtés");
  }
});

test("maîtrise : le pourcentage tiré de l'état le plus récent, sauf remise à zéro ou valeur illisible", () => {
  const tel = { "physio-sn": [60, 200], tog: [30, 50] }, pc = { "physio-sn": [40, 100], cranien: [12, 80], tog: [35, 90] };
  assert.deepEqual(fusionMaitrises({}, tel, pc), { "physio-sn": [60, 200], tog: [35, 90], cranien: [12, 80] });
  assert.deepEqual(fusionMaitrises({}, pc, tel), { "physio-sn": [60, 200], tog: [35, 90], cranien: [12, 80] }); // même résultat dans les deux sens
  assert.deepEqual(fusionMaitrises({}, tel, pc, (id) => (id === "tog" ? 100 : 0)), { "physio-sn": [60, 200], cranien: [12, 80] });
  assert.deepEqual(fusionMaitrises({}, { a: [150, 3], b: "x", c: [5] }, { d: [NaN, 1], e: [0, 1] }), { e: [0, 1] });
  // même date (carte devenue à revoir avec le temps) : la valeur recalculée gagne, les deux appareils s'accordent
  assert.deepEqual(fusionMaitrises({ a: [40, 9] }, { a: [40, 9] }, { a: [38, 9] }), { a: [38, 9] });
  assert.deepEqual(fusionMaitrises({ a: [40, 9] }, { a: [38, 9] }, { a: [40, 9] }), { a: [38, 9] });
});

test("notes personnelles : la dernière modification l'emporte, aucun texte perdu, suppression suivie", () => {
  const n = (x, d) => ({ x, d, i: "Titre", a: "outils/a.html" }), base = { a: n("Un", 1), b: n("Deux", 1), c: n("Trois", 1) };
  // ajout de chaque côté, modification d'un seul côté, suppression d'un seul côté
  assert.deepEqual(fusionNotes(base, { a: n("Un bis", 5), b: base.b, c: base.c, x: n("Ici", 6) }, { a: base.a, c: base.c, y: n("Ailleurs", 7) }), { a: n("Un bis", 5), c: base.c, x: n("Ici", 6), y: n("Ailleurs", 7) });
  // modifiée des deux côtés : le plus récent d'abord, l'autre à la suite
  const r = fusionNotes(base, { a: n("Depuis le téléphone", 9) }, { a: n("Depuis l'ordinateur", 8), b: base.b, c: base.c });
  assert.equal(r.a.x, "Depuis le téléphone\n\nDepuis l'ordinateur");
  assert.ok(r.a.d > 9 && !r.b && !r.c, "le résultat est plus récent que les deux ; b et c supprimées ici, inchangées là-bas");
  // l'une reprend déjà l'autre : pas de doublon ; modifiée d'un côté, supprimée de l'autre : gardée
  assert.equal(fusionNotes(base, { a: n("Un, complété", 9) }, { a: n("Un, compl", 8) }).a.x, "Un, complété");
  assert.equal(fusionNotes(base, {}, { a: n("Modifiée ailleurs", 9) }).a.x, "Modifiée ailleurs");
  assert.ok(fusionNotes({}, { a: n("x".repeat(1400), 2) }, { a: n("y".repeat(1400), 1) }).a.x.length <= 1500);
});
