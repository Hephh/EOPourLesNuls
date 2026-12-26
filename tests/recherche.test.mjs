// Recherche dans les cours : calculs de outils/trouver.js, sur des exemples et sur l'index réel (outils/recherche.json).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { analyser, carte, chercher, distance, EQUIVALENCES, extrait, morceaux, preparer, racine, reperer, simple, variantes } from "../outils/trouver.js";

const RACINE = path.join(import.meta.dirname, ".."), index = JSON.parse(fs.readFileSync(path.join(RACINE, "outils/recherche.json"), "utf8"));
const reel = Object.entries(index).flatMap(([m, l]) => l.map(([k, ch, id, t, x, a]) => preparer({ m, k, ch, id, t, x, a, c: m + " " + ch })));
const petit = [
  { t: "Nerf axillaire", x: "Naît du plexus brachial (C5-C6). Innerve le deltoïde et le petit rond." }, { t: "Deltoïde", x: "Muscle de l'épaule. Innervation : nerf axillaire. Abduction du bras." },
  { t: "Tête de l'ulna", x: "Extrémité distale, articulaire avec le radius." }, { t: "Os occipitaux", x: "Biseau interne de la suture lambdoïde." }, { t: "Clavicule", x: "Os long en S, du sternum à la scapula." },
  { t: "Électrophorèse", x: "Les β-globulines migrent après les α2. Ion Ca²⁺, gaz CO₂." }, { t: "Sterno-cléido-mastoïdien", x: "Nerf accessoire (XI)." }, { t: "Vertèbre C7", x: "Processus épineux long. À distinguer de T1." },
].map((e) => preparer({ c: "", ...e }));
const titres = (q, l = petit) => chercher(l, q).l.map(({ e }) => e.t);

test("texte comparable : accents, ligatures, exposants, lettres grecques ; même résultat signe par signe sur tous les cours", () => {
  assert.equal(simple("Œdème : l'épiphyse, CO₂ & β2-µg"), "oedeme l epiphyse co2 beta 2 mu g");
  for (const e of reel) for (const s of [e.t, e.x]) assert.equal(carte(s).n.trim(), simple(s), s.slice(0, 80));
});

test("mots cherchés : petits mots écartés, élisions, pluriel et féminin, sigles et chiffres romains tels quels", () => {
  assert.deepEqual(analyser("Quels sont les muscles de l'épaule ?").mots.map((w) => w.m), ["muscles", "epaule"]);
  assert.deepEqual(analyser("nerf VII").mots.map((w) => w.exact), [false, true]);
  assert.equal(racine("occipitaux"), racine("occipitale"));
  assert.equal(racine("nerfs"), racine("nerf") + "");
  assert.equal(racine("veineuse"), racine("veineux"));
  assert.ok(analyser("les des").mots.length, "une recherche faite seulement de petits mots reste possible");
});

test("recherche : tous les mots, titre d'abord, pluriels, ordre libre", () => {
  assert.deepEqual(titres("deltoïde"), ["Deltoïde", "Nerf axillaire"]);
  assert.equal(titres("quel nerf innerve le deltoide").length, 2);
  assert.deepEqual(titres("occipital"), ["Os occipitaux"]);
  assert.deepEqual(titres("beta globuline"), ["Électrophorèse"]);
  assert.deepEqual(titres("CO2"), ["Électrophorèse"]);
  assert.deepEqual(titres("C7"), ["Vertèbre C7"]);
  assert.deepEqual(titres("C70"), []);
  assert.deepEqual(titres(""), []);
});

test("ancienne et nouvelle nomenclature : l'une trouve l'autre", () => {
  const r = chercher(petit, "cubitus");
  assert.deepEqual([r.l[0].e.t, r.aussi], ["Tête de l'ulna", ["ulna"]]);
  assert.deepEqual(titres("omoplate"), ["Clavicule"]);
  assert.deepEqual(variantes("nerf circonflexe").map((v) => v[0]), ["nerf axillaire"]);
  const vus = new Set();
  for (const g of EQUIVALENCES) for (const x of g) { assert.ok(!vus.has(simple(x)), "expression en double : " + x); vus.add(simple(x)); }
});

test("faute de frappe corrigée, mots collés séparés, mot absent signalé", () => {
  assert.equal(chercher(petit, "claviclue").corrige, "clavicule");
  assert.equal(chercher(petit, "sternocleidomastoidien").l[0].e.t, "Sterno-cléido-mastoïdien");
  assert.equal(chercher(petit, "deltoïde").corrige, "");
  const r = chercher(petit, "deltoïde xylophone");
  assert.deepEqual([r.absents, r.l[0].e.t], [["xylophone"], "Deltoïde"]);
  assert.ok(chercher(petit, "clavicule axillaire").proche, "aucun passage ne réunit les deux mots");
  assert.deepEqual([distance("nerf", "nerf"), distance("nefr", "nerf"), distance("ner", "nerf"), distance("abcdef", "uvwxyz")], [0, 1, 1, 3]);
});

test("affichage : texte intact une fois découpé, mot entier surligné, extrait autour des mots", () => {
  const t = petit[1].x, mots = chercher(petit, "innervation axillaires").mots;
  assert.equal(morceaux(t, mots).map((m) => m[0]).join(""), t);
  assert.deepEqual(morceaux(t, mots).filter((m) => m[1]).map((m) => m[0]), ["Innervation", "axillaire"]);
  const long = "Début sans rapport. ".repeat(20) + "Le nerf vague innerve le larynx. " + "Fin. ".repeat(40), x = extrait(long, chercher([preparer({ t: "", x: long, c: "" })], "larynx").mots, 120);
  assert.match(x, /larynx/);
  assert.ok(x.length < 130 && x.startsWith("… ") && x.endsWith(" …"), x);
  assert.deepEqual(reperer("C7 et C70", [{ r: "c7", exact: true }]), [[0, 2]]);
});

test("index réel : chaque entrée est complète, et un terme du lexique se trouve par son nom", () => {
  assert.ok(reel.length > 4000);
  for (const e of reel) assert.ok(/^[fldratq]$/.test(e.k) && e.id && e.t, JSON.stringify([e.m, e.k, e.id, e.t]));
  const termes = reel.filter((e) => e.k === "l"), manques = [];
  for (let i = 0; i < termes.length; i += 9) { const r = chercher(reel, termes[i].t).l.slice(0, 5); if (!r.some(({ e }) => e.k === "l" && simple(e.t) === simple(termes[i].t))) manques.push(termes[i].m + " : " + termes[i].t); }
  assert.deepEqual(manques, []);
});
