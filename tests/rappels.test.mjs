// Test des rappels « Il reste 30, 20, 10 min » (functions/rappels.js). Lancer : node --test tests/*.test.mjs
// Une erreur ici = une notification à tort sur le téléphone de toute la promo (constaté le 22/12/2026 : « Vacances · fin à 20 h »).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { rappels, sansCours, instantParis } = createRequire(import.meta.url)("../functions/rappels.js");

const jour = (d) => [Date.parse(d + "T00:00:00Z") - 36e5 * 3, Date.parse(d + "T23:59:59Z")];
const heures = (l) => l.map((r) => new Date(r.t).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }) + " " + r.reste);

test("cours et TD : trois rappels à l'heure de Paris, en hiver comme en été", () => {
  const hiver = { "": { a: { date: "2027-01-05", debut: "08:30", fin: "12:30", type: "cours", matiere: "Sémio Physiopatho CP" } } };
  assert.deepEqual(heures(rappels(hiver, ...jour("2027-01-05"))), ["12:00 30", "12:10 20", "12:20 10"]);
  const ete = { "": { a: { date: "2027-06-10", debut: "13:30", fin: "17:30", type: "td", matiere: "Viscéral LPA" } } };
  assert.deepEqual(heures(rappels(ete, ...jour("2027-06-10"))), ["17:00 30", "17:10 20", "17:20 10"]);
  assert.equal(instantParis("2027-06-10", "17:30"), Date.parse("2027-06-10T15:30:00Z"));
});

test("vacances et jours fériés d'HyperPlanning (8 h – 20 h) : aucun rappel", () => {
  const cal = { "": {
    v: { date: "2026-12-22", debut: "08:00", fin: "20:00", type: "autre", matiere: "", titre: "Vacances" },
    f: { date: "2026-12-22", debut: "08:00", fin: "20:00", type: "cours", matiere: "Férié", titre: "", note: "Lundi de Pâques" },
    n: { date: "2026-12-22", debut: "08:00", fin: "20:00", type: "cours", matiere: "Férié".normalize("NFD") },
    j: { date: "2026-12-22", debut: "08:00", fin: "20:00", type: "autre", titre: "Jour férié" },
  } };
  assert.deepEqual(rappels(cal, ...jour("2026-12-22")), []);
});

test("une matière qui ressemble à un congé garde ses rappels", () => {
  for (const m of ["Pontage coronarien", "Physiologie", "Permanence Enseignante"]) assert.equal(sansCours({ matiere: m }), false, m);
  assert.equal(sansCours({ titre: "Pont" }), true);
});

test("cours annulé, CC, partiel, heure manquante ou cours trop court : pas de rappel en trop", () => {
  const e = (o) => ({ date: "2027-01-05", debut: "08:30", fin: "12:30", type: "cours", matiere: "Traumatologie", ...o });
  const cal = { "": { a: e({ etat: "annule" }), b: e({ type: "cc" }), c: e({ type: "partiel" }), d: e({ fin: "" }), f: null } };
  assert.deepEqual(rappels(cal, ...jour("2027-01-05")), []);
  assert.deepEqual(heures(rappels({ "": { a: e({ fin: "08:50" }) } }, ...jour("2027-01-05"))), ["08:40 10"], "cours de 20 min : seulement le dernier rappel");
});

test("intervalle : borne de départ exclue, borne de fin incluse (pas de doublon d'une minute à l'autre)", () => {
  const cal = { "": { a: { date: "2027-01-05", debut: "08:30", fin: "12:30", type: "cours", matiere: "ME" } } }, t = instantParis("2027-01-05", "12:00");
  assert.equal(rappels(cal, t - 60000, t).length, 1);
  assert.equal(rappels(cal, t, t + 60000).length, 0);
});
