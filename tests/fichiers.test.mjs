// Fichiers du site : versions (?v=) à jour, liste hors connexion complète, aucun lien vers un fichier absent.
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
  for (const f of ["index.html", "style.css", "compte.js", "outils/revision.html", "outils/contenu.html", "outils/3d/three.min.js", "polices/inter-latin.woff2", "outils/cranien/crane.bin"]) assert.ok(noms.has(f), f);
  for (const f of ["sw.js", "firestore.rules", "CLAUDE.md", "functions/index.js", "journal.json"]) assert.ok(!noms.has(f), f + " ne doit pas y être");
  assert.equal(l.externes.length, 3);
  assert.ok(l.taille > 5e6 && l.taille < 20e6, "taille inattendue : " + l.taille);
});

test("pages : aucun fichier local manquant (src, href, import)", () => {
  const manquants = [];
  for (const p of ["index.html", "404.html", ...fs.readdirSync(path.join(RACINE, "outils")).filter((f) => f.endsWith(".html")).map((f) => "outils/" + f)]) {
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
