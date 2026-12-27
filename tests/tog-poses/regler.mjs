/* Pose et angle de vue des scènes 3D du T.O.G. écrites dans anim3d-suite.js. Résultats dans outils/tog/anim3d-reglages.js, jamais modifié à la main.
   node tests/tog-poses/regler.mjs mesurer [id,id]   → limites dépassées et vitesse, sans rien écrire (toutes les scènes par défaut)
   node tests/tog-poses/regler.mjs mains id,id [effort] [départs] → recalcule place, mains, coudes et doigts (30 s par scène ; effort 1, 2 départs)
   node tests/tog-poses/regler.mjs vue id,id         → recalcule l'angle de vue (à refaire après « mains »)
   « neuf » en dernier : repart de la scène écrite, sans les réglages déjà trouvés. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const ICI = import.meta.dirname, OUTILS = path.join(ICI, "../../outils"), FICHIER = path.join(OUTILS, "tog/anim3d-reglages.js");
const { chromium } = createRequire(import.meta.url)("playwright");
// Scènes où le praticien est assis sur la table ou y pose un genou : son corps peut la toucher.
const ASSIS = /^ba-triple|^ba-si-pomp|^ge-fib|^ch-tire|^ch-tri|^ch-tfi|^ch-tt-pv|^lo-assis|tire-fesse/;

export const scenes = () => [...fs.readFileSync(path.join(OUTILS, "tog/anim3d-suite.js"), "utf8").matchAll(/^D\['([^']+)'\] = /gm)].map((m) => m[1]);
const lire = async () => ({ ...(await import(`${FICHIER}?${Date.now()}`)).REGLAGES });
const ecrire = (o) => fs.writeFileSync(FICHIER, `/* Réglages mesurés des scènes d'anim3d-suite.js, écrits par tests/tog-poses/regler.mjs : ne pas les modifier à la main.
   place = [x, z, orientation, inclinaison] du praticien ; D et G = ses mains (repère de l'appui) ; vue = caméra, point regardé et gros plan. */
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
        .replace(/\}\)\(\);\s*$/, "window.__T = { get T() { return T; }, get M() { return M; }, resoudre, POSES, moteur };\n})();");
      if (!b.includes("'scène'") || !b.includes("window.__T")) throw Error("anim3d.js a changé : adapter regler.mjs");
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
    for (const f of ["mains", "vue", "vitesse"]) await p.addScriptTag({ path: path.join(ICI, f + "-page.js") });
    return p;
  }));
  return { pages, fermer: async () => { await nav.close(); serveur.close(); } };
}
export async function pourChaque(ids, faire, nombre) {
  const { pages, fermer } = await ouvrir(nombre), file = [...ids];
  await Promise.all(pages.map(async (p) => { while (file.length) await faire(p, file.shift()); }));
  await fermer();
}
const regler = (p, id, o) => p.evaluate(([id, o]) => window.__regler(id, { ...o, pouces: Object.fromEntries(Object.entries(window.__T?.POSES || {}).map(([k, v]) => [k, v.p])) }), [id, { ...o, assis: ASSIS.test(id) }]);

/* Longueurs en mm : main à distance de son appui, enfoncement des doigts ou d'un avant-bras dans la peau ; poignet : degrés au-delà des amplitudes humaines. */
export async function mesurer(p, id) {
  const r = await regler(p, id, { mesurer: true });
  return r && { ...bilan(r.avant), vitesse: await p.evaluate((id) => window.__vitesse(id), id) };
}
function bilan(m) {
  const mm = (x) => Math.round(x * 1000);
  return { ecart: mm(m.port), doigts: mm(m.pen), corps: mm(m.corps), poignet: Math.round(Math.max(...m.poignet)), pronation: Math.round(m.pron || 0) };
}

if (process.argv[1] === import.meta.filename) {
  const neuf = process.argv.at(-1) === "neuf", [mode, liste, effort = 1, departs = 2] = process.argv.slice(2).filter((x) => x !== "neuf"), ids = liste ? liste.split(",") : scenes();
  if (!["mesurer", "mains", "vue"].includes(mode) || (mode === "mains" && !liste)) { console.log("node tests/tog-poses/regler.mjs mesurer|mains|vue [id,id]"); process.exit(1); }
  const o = await lire();
  if (neuf) { for (const id of ids) delete o[id]; ecrire(o); }
  await pourChaque(ids, async (p, id) => {
    if (mode === "mesurer") return console.log(id.padEnd(19), JSON.stringify(await mesurer(p, id)));
    let suite = "vue réglée";
    if (mode === "mains") { const r = await regler(p, id, { effort: +effort, departs: +departs }); suite = JSON.stringify(bilan(r.apres)); o[id] = { ...r.reg, ...(o[id]?.vue && { vue: o[id].vue }) }; }
    else { const r = await p.evaluate((id) => window.__cadrer(id), id); o[id] = { ...o[id], vue: r.vue }; }
    ecrire(o);
    console.log(id.padEnd(19), suite, p.erreurs.splice(0).join(" | "));
  });
}
