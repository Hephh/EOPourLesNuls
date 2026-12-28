// Test de l'import HyperPlanning (calendrier-ics.js). Lancer : node --test tests/*.test.mjs
// Un import « Remplacer » efface les événements de la période : une erreur de lecture effacerait de vrais cours.
import { test } from "node:test";
import assert from "node:assert/strict";
import { lireIcs } from "../calendrier-ics.js";

const ics = (...evs) => ["BEGIN:VCALENDAR", "VERSION:2.0", ...evs.flat(), "END:VCALENDAR"].join("\r\n");
const ev = (lignes) => ["BEGIN:VEVENT", ...lignes, "END:VEVENT"];

test("cours HyperPlanning : matière, enseignant, salle, heure de Paris (hiver et été)", () => {
  const r = lireIcs(ics(
    ev(["UID:Cours-123-Index-Education", "DTSTART:20261207T073000Z", "DTEND:20261207T093000Z", "SUMMARY:Physiologie - M. Durand - A12",
      "DESCRIPTION:Matière : Physiologie\\nEnseignant : M. Durand\\nSalle : A12"]),
    ev(["UID:Cours-124-Index-Education", "DTSTART:20260615T063000Z", "DTEND:20260615T083000Z", "SUMMARY:Viscéral", "DESCRIPTION:Matière : Viscéral\\nTD : Groupe B"]),
  ));
  assert.equal(r.length, 2);
  const [[id1, juin], [id2, dec]] = r; // triés par date
  assert.equal(id1, "hp124");
  assert.deepEqual([juin.date, juin.debut, juin.fin, juin.type], ["2026-06-15", "08:30", "10:30", "td"]);
  assert.equal(id2, "hp123");
  assert.deepEqual([dec.date, dec.debut, dec.fin, dec.matiere, dec.prof, dec.salle, dec.type], ["2026-12-07", "08:30", "10:30", "Physiologie", "M. Durand", "A12", "cours"]);
});

test("lignes repliées, caractères échappés, CC dans le mémo, examen, cours annulé", () => {
  const r = lireIcs(ics(
    ev(["UID:Cours-200", "DTSTART;TZID=Europe/Paris:20261208T090000", "DTEND;TZID=Europe/Paris:20261208T110000", "SUMMARY:Physio",
      "DESCRIPTION:Matière : Physiologie\\nMémo : - CC n°1\\, annales", " 1 à 15"]),
    ev(["UID:Cours-201", "DTSTART:20261215T080000Z", "DTEND:20261215T110000Z", "SUMMARY:EXAMEN", "DESCRIPTION:Matière : EXAMEN"]),
    ev(["UID:Cours-202", "STATUS:CANCELLED", "DTSTART:20261209T130000Z", "DTEND:20261209T150000Z", "DESCRIPTION:Matière : M.E."]),
    ev(["SUMMARY:sans date"]),
  ));
  assert.equal(r.length, 3, "un événement sans DTSTART est ignoré");
  const parId = Object.fromEntries(r);
  assert.equal(parId.hp200.type, "cc");
  assert.equal(parId.hp200.debut, "09:00", "heure locale (TZID) gardée telle quelle");
  assert.equal(parId.hp200.note, "CC n°1, annales1 à 15");
  assert.equal(parId.hp201.type, "partiel");
  assert.equal(parId.hp202.etat, "annule");
  assert.equal(parId.hp202.matiere, "M.E.");
});

test("TD dont le mémo dit « Partiel » : partiel, avec sa matière", () => {
  const [[, e]] = lireIcs(ics(ev(["UID:Cours-250", "DTSTART:20270427T113000Z", "DTEND:20270427T153000Z", "DESCRIPTION:Matière : TOG MS\\nTD : P1B\\nMémo : Partiel en Mitchell"])));
  assert.deepEqual([e.type, e.matiere], ["partiel", "TOG MS"]);
});

test("identifiants uniques même si deux cours ont le même numéro", () => {
  const r = lireIcs(ics(
    ev(["UID:Cours-300", "DTSTART:20261207T080000Z", "DESCRIPTION:Matière : A"]),
    ev(["UID:Cours-300", "DTSTART:20261208T080000Z", "DESCRIPTION:Matière : B"]),
  ));
  assert.deepEqual(r.map(([id]) => id).sort(), ["hp300", "hp300b"]);
});

test("vacances et jours fériés : journée entière, jamais un cours (sinon notification de fin de cours à 19 h 50)", () => {
  const r = Object.fromEntries(lireIcs(ics(
    ev(["UID:Cours-400", "DTSTART:20261222T070000Z", "DTEND:20261222T190000Z", "SUMMARY:Vacances", "DESCRIPTION:Matière : Vacances"]),
    ev(["UID:Cours-401", "DTSTART:20270329T060000Z", "DTEND:20270329T180000Z", "SUMMARY:Férié", "DESCRIPTION:Matière : Férié\\nMémo : Lundi de Pâques"]),
  )));
  for (const [id, titre, note] of [["hp400", "Vacances", ""], ["hp401", "Férié", "Lundi de Pâques"]])
    assert.deepEqual([r[id].type, r[id].debut, r[id].fin, r[id].matiere, r[id].titre, r[id].note], ["autre", "", "", "", titre, note]);
});
