/* T.O.G. : les huit gestes 3D de l'épaule et un geste de chaque autre partie du corps, au téléphone et sur ordinateur (poses des 71 gestes : parcours-tog-poses.mjs). Le moteur tait ses erreurs de pose pour ne pas bloquer la page : elles sont rendues visibles ici. */
import fs from "node:fs";
import path from "node:path";
import { RACINE, dit, err, fermer, page, photo } from "./banc.mjs";

const GESTES = {
  p1: ["e1-denoyautage", "e1-gh-dd", "e1-gh-pv", "e1-scap-pv", "e1-scap-dl", "ba-si-pv", "ge-tire-fesse", "ch-talo-nav", "lo-rolling"],
  p2: ["ep-gh-levier", "ep-gh-locomotive", "ep-sc-clavicule", "co-flex-ext", "po-rc-circ"],
};
const source = fs.readFileSync(path.join(RACINE, "outils/tog/anim3d.js"), "utf8");
const bavard = source.replace(/catch \(e\) \{ \/\*[^*]*\*\/ \}/g, "catch (e) { console.error('pose', e.message); }");
dit("tog : erreurs de pose et de préparation rendues visibles", bavard.split("'pose'").length === 4);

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
        if (id === "e1-gh-dd") {
          // demi-tour, en gros plan : le praticien est alors entre la caméra et l'épaule, son corps doit s'effacer (l'écran était noir)
          const b = await cadre.boundingBox(), y = b.y + b.height / 2;
          for (let i = 0; i < 2; i++) {
            await p.mouse.move(b.x + 200, y);
            await p.mouse.down();
            await p.mouse.move(b.x + 43, y, { steps: 6 });
            await p.mouse.up();
          }
          await p.waitForTimeout(600);
          await photo(p, `${id}-${l}-de-dos`);
          const sombre = await p.locator(`#t-${id} canvas.v3d`).evaluate((c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] + d[i + 1] + d[i + 2] < 150) n++; return Math.round((400 * n) / d.length); });
          dit(nom + ", vue de dos : l'épaule se voit à travers le praticien", sombre < 30, `${sombre} % de l'image cachés`);
        }
        dit(nom + ", rien ne sort de l'écran", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      dit(nom + ", sans erreur", !err(p).length, err(p).join(" | "));
      await p.context().close();
    }
await fermer();
