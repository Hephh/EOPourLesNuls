/* T.O.G. : les huit gestes 3D de l'épaule et un geste de chaque autre partie du corps, au téléphone et sur ordinateur (poses des 51 gestes d'anim3d-suite.js : parcours-tog-poses.mjs). Le moteur tait ses erreurs de pose pour ne pas bloquer la page : elles sont rendues visibles ici. */
import fs from "node:fs";
import path from "node:path";
import { RACINE, dit, err, fermer, page, photo } from "./banc.mjs";

const GESTES = {
  p1: ["e1-denoyautage", "e1-gh-dd", "e1-gh-pv", "e1-scap-pv", "e1-scap-dl", "ba-si-pv", "ge-tire-fesse", "ch-talo-nav", "lo-rolling"],
  p2: ["ep-gh-levier", "ep-gh-locomotive", "ep-sc-clavicule", "co-flex-ext", "po-rc-circ"],
};
const source = fs.readFileSync(path.join(RACINE, "outils/tog/anim3d.js"), "utf8");
const bavard = source.replace(/catch \(e\) \{ \/\*[^*]*\*\/ \}/g, "catch (e) { console.error('pose', e.message); }").replace(".catch(() => { promesseEpaule = null; })", ".catch((e) => { promesseEpaule = null; console.error('maillage', e.message); })");
dit("tog : erreurs de pose et de maillage rendues visibles", bavard.split("'pose'").length === 3 && bavard.includes("'maillage'"));

for (const [ecran, l, h, theme] of [["téléphone", 360, 780, "clair"], ["ordinateur", 1440, 900, "sombre"]])
  for (const [annee, ids] of Object.entries(GESTES))
    for (const id of ids) {
      const p = await page({ l, h, theme, reduit: true, quand: null, url: "outils/revision.html" });
      await p.context().route(/tog\/anim3d\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: bavard }));
      let maillage = 0;
      p.on("response", (r) => { if (/epaule\.bin/.test(r.url()) && r.ok()) maillage++; });
      p.erreurs.length = 0;
      await p.goto(new URL(`tog.html?annee=${annee}#t-${id}`, p.url()).href);
      const nom = `tog : ${id}, ${ecran}`, cadre = p.locator(`#t-${id} .v3d-cadre`);
      const pret = await p.locator(`#t-${id} .v3d-temps input`).waitFor({ timeout: 40000 }).then(() => true, () => false);
      dit(nom + ", geste affiché avec son maillage", pret && maillage === 1, `maillage ${maillage}`);
      if (pret) {
        await cadre.scrollIntoViewIfNeeded();
        const images = new Set(), legendes = new Set();
        for (const t of [0, 250, 500, 750]) {
          // Position redemandée à chaque essai : la page se redessine une fois, à l'arrivée des fiches publiées, et l'animation repart alors de zéro.
          const poser = () => p.locator(`#t-${id} .v3d-temps input`).evaluate((c, t) => { c.value = t; c.dispatchEvent(new Event("input")); }, t),
            image = () => p.locator(`#t-${id} canvas.v3d`).evaluate((c) => c.toDataURL());
          let vue = "";
          for (let n = 0; n < 20 && (!vue || images.has(vue)); n++) {
            await poser();
            await p.waitForTimeout(250);
            vue = await image();
          }
          images.add(vue);
          legendes.add(await p.locator(`#t-${id} .anim-leg`).textContent());
          await photo(p, `${id}-${l}-${t}`);
        }
        dit(nom + ", le geste bouge et change d'étape", images.size === 4 && legendes.size > 1, `${images.size} images, ${legendes.size} étapes`);
        await p.locator(`#t-${id} [data-a="detail"]`).click();
        await p.waitForTimeout(300);
        await photo(p, `${id}-${l}-gros-plan`);
        const avant = await p.locator(`#t-${id} .v3d-temps input`).inputValue();
        await p.locator(`#t-${id} [data-a="lecture"]`).click();
        await p.waitForTimeout(1200);
        dit(nom + ", lecture", (await p.locator(`#t-${id} .v3d-temps input`).inputValue()) !== avant);
        dit(nom + ", rien ne sort de l'écran", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      dit(nom + ", sans erreur", !err(p).length, err(p).join(" | "));
      await p.context().close();
    }
await fermer();
