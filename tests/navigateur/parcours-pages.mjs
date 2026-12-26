// Pages, fenêtres et formulaires des membres et de l'administrateur (scenarios.mjs) : erreurs, actions impossibles, débordements.
import { dit, err, fermer, page, photo } from "./banc.mjs";
import { SCENARIOS } from "./scenarios.mjs";

const l = SCENARIOS.filter(([nom]) => new RegExp(process.argv[2] || ".").test(nom));
await Promise.all(Array.from({ length: 5 }, async () => {
  while (l.length) {
    const [nom, options, actions = []] = l.shift(), p = await page(options), mal = [];
    p.setDefaultTimeout(5000);
    for (const a of actions) try { await a(p); } catch (e) { mal.push("action : " + e.message.split("\n")[0]); }
    await p.waitForTimeout(100);
    mal.push(...err(p));
    const large = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (large > 0) mal.push("déborde de " + large);
    await photo(p, nom);
    dit(nom, !mal.length, mal.slice(0, 3).join(" | "));
    await p.context().close();
  }
}));
await fermer();
