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
  // tous les fichiers de la liste : coupé à 98 %, le serveur laissait parfois un module sans tout son code
  const attendus = JSON.parse(fs.readFileSync(liste, "utf8")).fichiers.map(([f]) => f),
    gardes = () =>
      p.evaluate(async (l) => {
        const vus = new Set();
        for (const k of await caches.keys())
          for (const { url } of await (await caches.open(k)).keys()) {
            const { pathname, search } = new URL(url);
            vus.add(pathname.slice(1)).add(pathname.slice(1) + search);
          }
        return l.filter((f) => vus.has(f)).length;
      }, attendus);
  let n = 0;
  for (const t = Date.now(); Date.now() - t < 60000 && n < attendus.length; n = await gardes()) await p.waitForTimeout(500);
  dit("site gardé", n === attendus.length, `${n} fichiers sur ${attendus.length}`);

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
