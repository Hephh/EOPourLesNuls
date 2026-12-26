// Site entier gardé sur l'appareil, puis serveur arrêté : recherche, passage du cours, séance, réponses et reprise doivent fonctionner.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { couper, dit, fermer, page, photo, RACINE, URL0 } from "./banc.mjs";

const liste = path.join(RACINE, "hors-ligne.json"),
  avant = fs.existsSync(liste); // écrite à la mise en ligne, jamais dans le dépôt
execSync("node .github/hors-ligne.js", { cwd: RACINE });
try {
  const p = await page({ l: 390, h: 844, url: "index.html#revoir", attente: 1000, sw: true, quand: null, reglages: { horsLigne: true } }),
    ctx = p.context();
  p.setDefaultTimeout(8000);
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await p.reload();
  const attendus = JSON.parse(fs.readFileSync(liste, "utf8")).fichiers.length,
    gardes = () =>
      p.evaluate(async () => {
        let n = 0;
        for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length;
        return n;
      });
  let n = 0;
  for (const t = Date.now(); Date.now() - t < 30000 && n < attendus * 0.98; n = await gardes()) await p.waitForTimeout(500);
  dit("site gardé", n >= attendus * 0.98, `${n} fichiers sur ${attendus}`);

  couper();
  await ctx.setOffline(true);
  await p.goto(URL0 + "index.html#recherche/albumine");
  await p.waitForSelector("a.res");
  await photo(p, "hl-recherche");
  await p.locator("a.res").first().click();
  await p.waitForURL(/outils\//);
  await p.waitForTimeout(1500);
  dit(
    "recherche puis passage du cours",
    await p.evaluate(() => document.body.innerText.length > 300 && (CSS.highlights.get("recherche")?.size || 0) > 0),
    p.url().split("/").pop(),
  );

  await p.goto(URL0 + "index.html#entrainement/hematologie");
  await p.waitForSelector("#sm-go");
  await p.locator("#sm-go").click();
  await p.waitForSelector(".rv-opt");
  await p.locator(".rv-opt").first().click();
  await p.locator("#rv-action").click();
  await p.waitForTimeout(500);
  await photo(p, "hl-seance");
  dit("séance corrigée", await p.locator(".q-outils").isVisible());
  dit(
    "réponse gardée",
    await p.evaluate(() => {
      const [o, q] = JSON.parse(localStorage.getItem("seance")).l[0];
      return !!JSON.parse(localStorage.getItem("revisions"))[o + "|" + q];
    }),
  );
  await p.goto(URL0 + "index.html#revoir");
  await p.waitForTimeout(1200);
  dit("reprise de la séance proposée", await p.locator(".reprise-seance").isVisible());
  const e = p.erreurs.filter((x) => /^ERREUR/.test(x));
  dit("aucune erreur de code", !e.length, e.join(" | "));
} catch (e) {
  console.log("ÉCHEC", e.message.split("\n").slice(0, 3).join(" "));
} finally {
  if (!avant) fs.rmSync(liste, { force: true });
  await fermer();
}
