// Pas de réseau ni de compte réel. Le rendu WebGL se contrôle en plus dans le navigateur.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { preparer } from "../.github/videos-tog.js";
import { valeur } from "../.github/videos-cranien.js";

function page(ch, id) {
  const ecoutes = {}, elements = {};
  const donnees = { techniques: { [id]: { padletVideo: "a".repeat(32) } },
    videos: { [id]: { lien: "https://example.org/prive" } }, padlet: {} };
  const document = {
    addEventListener() {}, querySelectorAll: () => [],
    getElementById: k => elements[k] ??= {
      addEventListener() {}, scrollIntoView() {}, querySelectorAll: () => [],
      replaceChildren() { this.innerHTML = ""; },
    },
  };
  const w = vm.createContext({
    document, URLSearchParams, location: { search: "?annee=p1&ch=" + ch, hash: "#t-" + id },
    localStorage: { getItem: k => k === "techniques" ? JSON.stringify(donnees) : null, setItem() {} },
    addEventListener: (k, f) => { ecoutes[k] = f; }, scrollTo() {},
  });
  w.window = w;
  for (const f of ["techniques", "techniques-p1", "videos-padlet", "anim3d", "app"]) {
    if (f === "app") w.TOG_3D.possible = () => true;
    vm.runInContext(readFileSync(new URL("../outils/tog/" + f + ".js", import.meta.url), "utf8"), w);
  }
  const post = w.TOG_PADLET.posts[id][1];
  donnees.padlet[post] = { video: "b".repeat(32), duree: 120 };
  return { w, donnees, post, html: () => elements["v-techniques"].innerHTML, async compte(premium) {
    w.Compte = { estAdmin: async () => false, estPremium: () => premium,
      chargerTechniques: async () => donnees, catalogueOuverture: async () => null };
    await ecoutes["compte-pret"]();
  } };
}

test("T.O.G. • chaque fiche d’épaule a une scène 3D et une publication, sans flux dans le catalogue", () => {
  const { w } = page("epaule-p1", "e1-gh-pv");
  const fiches = w.TOG_BASE.techniques.filter(t => t.ch === "epaule" || t.ch === "epaule-p1");
  assert.equal(fiches.length, 8);
  for (const t of fiches) {
    assert.ok(w.TOG_3D.existe(t.id), t.id);
    assert.ok(w.TOG_PADLET.posts[t.id], t.id);
  }
  for (const [id, post] of Object.entries(w.TOG_PADLET.posts)) {
    assert.equal(post.length, 2, id);
    assert.match(post[0], /^P[12]$/);
    assert.match(post[1], /^[a-zA-Z0-9]{16}$/);
  }
});

test("T.O.G. • droits inconnus, membre standard, Premium, retrait du droit et changement du post", async () => {
  for (const [ch, id] of [["epaule-p1", "e1-gh-pv"], ["bassin", "ba-circ-iliaque"]]) {
    const p = page(ch, id);
    const sansVideo = () => {
      assert.doesNotMatch(p.html(), /<iframe|<video|vidéo|example\.org|videodelivery|mediagci/i);
      assert.match(p.html(), /Voir sur Padlet/);
    };
    sansVideo();
    await p.compte(false);
    sansVideo();
    assert.ok(p.html().includes('data-anim="' + id + '"'));
    await p.compte(true);
    assert.match(p.html(), /<iframe src="https:\/\/mediagci\.padlet\.com\/1\/widget\?url=/);
    assert.doesNotMatch(p.html(), /media-padlet|autoplay=true/);
    assert.match(p.html(), /example\.org\/prive/);
    await p.compte(false);
    sansVideo();
    p.donnees.techniques[id].padlet = "https://padlet.com/ecole/p1/wish/nouvelle";
    await p.compte(true);
    assert.doesNotMatch(p.html(), /<iframe|mediagci/);
    assert.match(p.html(), /wish\/nouvelle/);
  }
});

test("T.O.G. • les huit fiches d’épaule réunissent lecteur et animation pour les Premium", async () => {
  const { w } = page("epaule", "ep-gh-levier");
  for (const { id, ch } of w.TOG_BASE.techniques.filter(t => t.ch === "epaule" || t.ch === "epaule-p1")) {
    const p = page(ch, id);
    await p.compte(false);
    assert.match(p.html(), /class="btn btn-primary media-padlet"/, id);
    assert.ok(p.html().includes("/wish/" + p.post), id);
    assert.ok(p.html().includes('data-anim="' + id + '"'), id);
    assert.doesNotMatch(p.html(), /<iframe|vidéo|mediagci|videodelivery/i, id);
    await p.compte(true);
    assert.match(p.html(), /class="media-duo">.*<iframe .*<\/iframe>.*data-anim=/s, id);
    assert.equal((p.html().match(/<iframe/g) || []).length, 1, id);
    assert.ok(p.html().includes('data-anim="' + id + '"'), id);
    assert.doesNotMatch(p.html(), /data-act="support"|href="https:\/\/padlet\.com|autoplay=true/, id);
  }
});

test("T.O.G. • migration atomique des anciennes vidéos sans modifier les fiches ni écraser les ajouts Premium", () => {
  const tech = { titre: "Test", padlet: "https://padlet.com/ecole/p1/wish/abc", padletVideo: "a".repeat(32), padletDuree: 73 };
  const avant = { updateTime: "version1", fields: { techniques: valeur({ test: tech }), videos: valeur({ test: { id: "upload" } }) } };
  const prive = { updateTime: "version2", fields: { videos: valeur({ complements: { autre: { lien: "https://example.org" } } }) } };
  const posts = [{ h: "autrePost", sid: "b".repeat(32), duree: 15 }];
  const [premium, site] = preparer(avant, prive, posts);
  assert.match(premium.update.name, /premium\/tog$/);
  assert.match(site.update.name, /site\/techniques$/);
  assert.equal(premium.currentDocument.updateTime, "version2");
  assert.equal(site.currentDocument.updateTime, "version1");
  assert.deepEqual(site.update.fields, { techniques: valeur({ test: { titre: tech.titre, padlet: tech.padlet } }) });
  assert.deepEqual(premium.update.fields.videos, valeur({
    complements: { autre: { lien: "https://example.org" }, test: { id: "upload" } },
    padlet: { abc: { video: tech.padletVideo, duree: 73 }, autrePost: { video: posts[0].sid, duree: 15 } },
  }));
  assert.deepEqual(preparer(site.update, premium.update, posts), []);
});

test("T.O.G. • maillage de l’épaule, poids normalisés et triangles valides pour les deux personnages", () => {
  const buf = readFileSync(new URL("../outils/tog/epaule.bin", import.meta.url));
  const n = buf.readUInt32LE(4), patient = buf.readUInt32LE(8), praticien = buf.readUInt32LE(12);
  assert.equal(buf.readUInt32LE(0), 1);
  assert.ok(n > 0 && n <= 65535);
  let offset = 16;
  for (let i = 0; i < n; i++) {
    const nb = buf[offset + 3];
    assert.ok(nb > 0 && nb <= 3);
    offset += 4;
    let somme = 0;
    for (let k = 0; k < nb; k++, offset += 8) {
      assert.ok(buf[offset] <= 46);
      somme += buf[offset + 1];
    }
    assert.equal(somme, 255);
  }
  for (const taille of [patient, praticien]) {
    assert.ok(taille > 0 && taille % 3 === 0);
    for (let i = 0; i < taille; i++, offset += 2) assert.ok(buf.readUInt16LE(offset) < n);
  }
  assert.equal(offset, buf.length);
});

test("T.O.G. • chaque technique a son animation 3D, et chaque scène ses réglages", async () => {
  const { w } = page("epaule-p1", "e1-gh-pv"), ids = [...w.TOG_BASE.techniques].map(t => t.id);
  assert.equal(ids.length, 71);
  assert.deepEqual(ids.filter(id => !w.TOG_3D.existe(id)), []);
  const suite = readFileSync(new URL("../outils/tog/anim3d-suite.js", import.meta.url), "utf8");
  const scenes = [...suite.matchAll(/^D\['([^']+)'\] = /gm)].map(m => m[1]);
  const { REGLAGES } = await import("../outils/tog/anim3d-reglages.js");
  assert.deepEqual([...scenes].sort(), [...ids].sort());
  assert.deepEqual([...w.TOG_3D.ids()].sort(), [...ids].sort());
  assert.deepEqual(Object.keys(REGLAGES).sort(), [...scenes].sort());
  for (const [id, r] of Object.entries(REGLAGES)) {
    assert.equal(r.place.length, 4, id);
    assert.ok([r.vue.cam, r.vue.cible, r.vue.detail].every(v => v.length === 3 && v.every(Number.isFinite)), id);
  }
});

test("T.O.G. • maillage du bas du corps, poids normalisés et triangles valides", () => {
  const buf = readFileSync(new URL("../outils/tog/jambes.bin", import.meta.url));
  const [version, n, ...tailles] = [0, 4, 8, 12, 16].map(o => buf.readUInt32LE(o));
  assert.equal(version, 1);
  assert.ok(n > 0 && n <= 65535);
  let offset = 20 + 6 * n + (n % 2 ? 2 : 0);
  for (let i = 0; i < n; i++) {
    let somme = 0;
    for (let k = 0; k < 4; k++) { assert.ok(buf[offset + 4 * i + k] <= 14); somme += buf[offset + 4 * n + 4 * i + k]; }
    assert.equal(somme, 255);
  }
  offset += 8 * n;
  for (const taille of tailles) {
    assert.ok(taille > 0 && taille % 3 === 0);
    for (let i = 0; i < taille; i++, offset += 2) assert.ok(buf.readUInt16LE(offset) < n);
  }
  assert.equal(offset, buf.length);
});
