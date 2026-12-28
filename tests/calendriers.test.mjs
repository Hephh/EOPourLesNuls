// Calendrier chiffré du dépôt (.github/calendriers.js) : lisible avec la clé privée du compte de service seulement.
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
const { chiffrer, dechiffrer } = createRequire(import.meta.url)("../.github/calendriers.js");

test("aller-retour avec la bonne clé, refus avec une autre", () => {
  const paire = () => crypto.generateKeyPairSync("rsa", { modulusLength: 2048, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } });
  const a = paire(), b = paire(), o = { nom: "P1B", evenements: { hp1: { date: "2027-01-04", matiere: "Éveil" } } };
  const f = chiffrer(o, { k1: a.publicKey });
  assert.deepEqual(dechiffrer(f, { private_key_id: "k1", private_key: a.privateKey }), o);
  assert.throws(() => dechiffrer(f, { private_key_id: "k1", private_key: b.privateKey }));
});
test("aucun emploi du temps en clair dans .github/calendriers", () => {
  const d = new URL("../.github/calendriers/", import.meta.url);
  for (const f of fs.readdirSync(d)) assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(new URL(f, d)))).sort(), ["cles", "donnees", "iv", "sceau"], f);
});
