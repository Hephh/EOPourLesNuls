/* Pose et angle de vue des scènes 3D du T.O.G. écrites dans anim3d-suite.js. Résultats dans outils/tog/anim3d-reglages.js, jamais modifié à la main.
   node tests/tog-poses/regler.mjs mesurer [id,id]   → limites dépassées et vitesse, sans rien écrire (toutes les scènes par défaut)
   node tests/tog-poses/regler.mjs mains id,id [effort] [départs] → recalcule place, mains, coudes et doigts (30 s par scène ; effort 1, 2 départs)
   node tests/tog-poses/regler.mjs doigts id,id [effort] → ne reprend que les mains, sans déplacer le praticien
   node tests/tog-poses/regler.mjs vue id,id         → recalcule l'angle de vue (à refaire après « mains »)
   node tests/tog-poses/regler.mjs fleches id,id     → écarte les flèches des corps (à refaire après « vue »)
   « neuf » : repart de la scène écrite, sans les réglages déjà trouvés ; « prise » : cherche d'abord chaque main seule, dans des orientations très différentes. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const ICI = import.meta.dirname, OUTILS = path.join(ICI, "../../outils"), FICHIER = path.join(OUTILS, "tog/anim3d-reglages.js");
const { chromium } = createRequire(import.meta.url)("playwright");
// Scènes où le praticien est assis sur la table ou y pose un genou : son corps peut la toucher.
const ASSIS = /^ba-triple|^ba-si-pomp|^ge-fib|^ch-tire|^ch-tri|^ch-tfi|^ch-tt-pv|^lo-assis|^th-assis|^e1-denoyautage|^ep-gh-levier/;

export const scenes = () => [...fs.readFileSync(path.join(OUTILS, "tog/anim3d-suite.js"), "utf8").matchAll(/^D\['([^']+)'\] = /gm)].map((m) => m[1]);
const lire = () => Object.fromEntries([...fs.readFileSync(FICHIER, "utf8").matchAll(/^  '([^']+)': (\{.*\}),?$/gm)].map((m) => [m[1], JSON.parse(m[2])]));
const ecrire = (o) => fs.writeFileSync(FICHIER, `/* Réglages mesurés des scènes d'anim3d-suite.js, écrits par tests/tog-poses/regler.mjs : ne pas les modifier à la main.
   place = [x, z, orientation, inclinaison] du praticien ; D et G = ses mains (repère de l'appui) ; vue = caméra, point regardé et gros plan ; fleches = décalage de chaque flèche. */
export const REGLAGES = {\n${Object.keys(o).sort().map((k) => `  '${k}': ${JSON.stringify(o[k])}`).join(",\n")}\n};\n`);

/* Pages où le moteur 3D est chargé sans boucle d'affichage, ses fonctions internes accessibles et ses erreurs de scène visibles. */
export async function ouvrir(nombre = 4) {
  const serveur = http.createServer((q, r) => {
    const u = q.url.split("?")[0], f = path.join(OUTILS, u);
    if (u === "/") return r.setHeader("content-type", "text/html").end('<html><head><base href="/"></head><body></body></html>');
    if (!fs.existsSync(f)) return r.writeHead(404).end();
    let b = fs.readFileSync(f);
    if (u.endsWith("/anim3d.js")) {
      const s = b.toString();
      b = s.replace(/requestAnimationFrame\(boucle\)/g, "0").replace("catch (e) { fermer(v);", "catch (e) { console.error('scène', id, e.stack); fermer(v);")
        .replace("P.surface = peau;", "P.surface = peau; peau.userData.corps = P;")
        .replace(/\}\)\(\);\s*$/, "window.__T = { get T() { return T; }, get M() { return M; }, resoudre, POSES, moteur, dessiner, percee };\n})();");
      if (!b.includes("'scène'") || !b.includes("window.__T") || !b.includes("userData.corps")) throw Error("anim3d.js a changé : adapter regler.mjs");
    }
    r.setHeader("content-type", u.endsWith(".js") ? "text/javascript" : "application/octet-stream").end(b);
  }).listen(0);
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const pages = await Promise.all(Array.from({ length: nombre }, async () => {
    const p = await nav.newPage();
    p.erreurs = [];
    p.on("console", (m) => m.type() === "error" && p.erreurs.push(m.text().slice(0, 300)));
    p.on("pageerror", (e) => p.erreurs.push(e.message));
    await p.goto(`http://localhost:${serveur.address().port}/`);
    for (const url of ["/tog/anim.js", "/tog/anim3d.js"]) await p.addScriptTag({ url });
    for (const f of ["bras", "mains", "vue", "vitesse", "fleches", "visible"]) await p.addScriptTag({ path: path.join(ICI, f + "-page.js") });
    return p;
  }));
  return { pages, fermer: async () => { await nav.close(); serveur.close(); } };
}
export async function pourChaque(ids, faire, nombre) {
  const { pages, fermer } = await ouvrir(nombre), file = [...ids];
  await Promise.all(pages.map(async (p) => { while (file.length) await faire(p, file.shift()); }));
  await fermer();
}
// La scène suivante montée dans la page prend ces réglages : le bras ou la jambe du patient, qui suit le praticien, est alors à sa vraie place.
const adopter = (p, id, reg) => p.evaluate(async ([id, reg]) => { const u = performance.getEntriesByType("resource").find((x) => x.name.includes("anim3d-reglages.js")).name, { REGLAGES } = await import(u); REGLAGES[id] = { ...REGLAGES[id], ...reg }; }, [id, reg]);
const regler = (p, id, o) => p.evaluate(([id, o]) => window.__regler(id, { ...o, pouces: Object.fromEntries(Object.entries(window.__T?.POSES || {}).map(([k, v]) => [k, v.p])) }), [id, { ...o, assis: ASSIS.test(id) }]);

/* Longueurs en mm : main à distance de son appui, enfoncement des doigts ou d'un avant-bras dans la peau ; poignet : degrés au-delà des amplitudes humaines. */
export async function mesurer(p, id) {
  const r = await regler(p, id, { mesurer: true });
  if (!r) return r;
  const b = bilan(r.avant), gros = Object.entries(r.reel).filter(([k]) => /^patient dans (tronc|tête|bras|avant-bras|cuisse|jambe|pied)/.test(k)).map(([, [h]]) => mm(h));
  return { ...b, corps: Math.max(b.corps, ...gros), reel: liste(r.reel), ...bras(await p.evaluate((id) => window.__bras(id), id)), ...await p.evaluate((id) => window.__vitesse(id), id), ...await p.evaluate((id) => window.__visible(id), id) };
}
// bras : degrés au-delà des amplitudes humaines, patient et praticien ; effort : posture du praticien (0 = coude près du corps, poignet dans l'axe) ; vide : bras du patient en l'air, sans appui (cm)
function bras(l) {
  const e = Object.entries(l).flatMap(([qui, r]) => Object.entries(r.exces).map(([angle, [d, t]]) => [Math.abs(d), `${qui} ${angle} ${d}° (${t})`])).sort((a, b) => b[0] - a[0]), max = (k) => Math.max(...Object.values(l).map((r) => r[k] || 0));
  return { bras: e[0]?.[0] || 0, ...(e.length && { forces: e.slice(0, 4).map((x) => x[1]).join(', ') }), effort: Math.round(10 * max('effort')) / 10, vide: max('vide') };
}
const mm = (x) => Math.round(x * 1000), liste = (o) => Object.entries(o).sort((a, b) => b[1][0] - a[1][0]).slice(0, 6).map(([k, [h, t]]) => `${k} ${mm(h)} (${t})`).join(', ');
function bilan(m) {
  return { ecart: mm(m.port), doigts: mm(m.pen), corps: mm(m.corps), poignet: Math.round(Math.max(...m.poignet)), pronation: Math.round(m.pron || 0), ...(m.lien && { lien: mm(m.lien) }), ...(m.table > 0.004 && { table: mm(m.table) }),
    pires: liste(m.pires) };
}

if (process.argv[1] === import.meta.filename) {
  const mots = process.argv.slice(2), neuf = mots.includes("neuf"), prise = mots.includes("prise") ? 40 : 0, [mode, liste, effort = 1, departs = 2] = mots.filter((x) => x !== "neuf" && x !== "prise"), ids = liste ? liste.split(",") : scenes();
  if (!["mesurer", "mains", "doigts", "vue", "fleches"].includes(mode) || (mode === "mains" && !liste)) { console.log("node tests/tog-poses/regler.mjs mesurer|mains|doigts|vue|fleches [id,id]"); process.exit(1); }
  if (neuf) { const o = lire(); for (const id of ids) delete o[id]; ecrire(o); }
  await pourChaque(ids, async (p, id) => {
    if (mode === "mesurer") return console.log(id.padEnd(19), JSON.stringify(await mesurer(p, id)));
    let suite = "vue réglée", change;
    if (mode === "mains" || mode === "doigts") {
      let r = await regler(p, id, { effort: +effort, departs: +departs, prise, doigts: mode === "doigts" });
      if (mode === "mains") { await adopter(p, id, r.reg); r = await regler(p, id, { effort: +effort, doigts: true }); }
      suite = JSON.stringify(bilan(r.apres)); change = (o) => ({ ...r.reg, ...(o?.vue && { vue: o.vue }), ...(o?.fleches && { fleches: o.fleches }) }); }
    else if (mode === "fleches") { const r = await p.evaluate((id) => window.__fleches(id, true), id); suite = r.note; change = ({ fleches, ...o }) => ({ ...o, ...(Object.keys(r.decalages).length && { fleches: r.decalages }) }); }
    else { const r = await p.evaluate((id) => window.__cadrer(id), id); change = (o) => ({ ...o, vue: r.vue }); }
    const o = lire(); o[id] = change(o[id]); ecrire(o);
    console.log(id.padEnd(19), suite, p.erreurs.splice(0).join(" | "));
  });
}
