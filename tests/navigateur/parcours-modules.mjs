// Chaque onglet de chaque module, au téléphone et sur ordinateur : erreurs, débordement, page vide.
import { OUTILS } from "../../outils.js";
import { dit, err, fermer, page } from "./banc.mjs";

const onglets = OUTILS.map((o) => (o.onglets || [["", ""]]).map(([v]) => o.fichier + (v ? "#" + v : "")).filter((u) => !u.endsWith("#3d")));
const taches = [[360, 780, "clair"], [1440, 900, "sombre"]].flatMap((t) => onglets.map((g) => [...t, g]));
await Promise.all(Array.from({ length: 4 }, async () => {
  while (taches.length) {
    const [l, h, theme, adresses] = taches.shift(), mal = [];
    const p = await page({ l, h, theme, role: "admin", url: adresses[0], attente: 600 });
    for (const [i, url] of adresses.entries()) {
      if (i) await p.evaluate((x) => { location.hash = x; }, url.split("#")[1]);
      await p.waitForTimeout(350);
      const r = await p.evaluate(() => ({ large: document.documentElement.scrollWidth - innerWidth, texte: document.body.innerText.trim().length })), e = err(p);
      if (r.large > 0 || r.texte < 150 || e.length) mal.push(`${url} ${r.large > 0 ? "déborde de " + r.large : ""} ${r.texte < 150 ? "page vide" : ""} ${e.slice(0, 2).join(" ")}`);
      p.erreurs.length = 0;
    }
    dit(`${adresses[0].split("#")[0]} ${l} ${theme} : ${adresses.length} onglets`, !mal.length, mal.join(" | "));
    await p.context().close();
  }
}));
await fermer();
