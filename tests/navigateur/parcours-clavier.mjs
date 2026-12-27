// « Mes erreurs » de chaque QCM, et utilisation au clavier : lien d'évitement, recherche, fenêtres, animations réduites.
import { dit, err, fermer, page, photo } from "./banc.mjs";

/* ---------- « Mes erreurs » : lance une série avec les questions manquées, et elles seules ---------- */
const { default: BANQUE } = await import("../../outils/banque.json", { with: { type: "json" } });
const MODULES = ["hematologie", "physio-sn", "anat-snc", "anat-snc-p2", "physio-endoc", "anat-msq", "histoire-concept", "biophysique"];
async function erreurs(m, l, theme) {
  const ids = Object.values(BANQUE[m].q).join(" ").split(" ").slice(0, 5), manquees = ids.slice(0, 3);
  const revisions = Object.fromEntries(ids.map((q, i) => [m + "|" + q, { o: m, q, ch: null, b: 0, d: "2027-01-20", n: 1, ok: i < 3 ? 0 : 1, j: i >= 3, t: Date.parse("2027-01-11T10:00:00+01:00") }]));
  const p = await page({ l, h: l < 700 ? 780 : 900, theme, url: `outils/${m}.html#qcm`, vierge: true, stock: { revisions }, attente: 900, db: (db) => { for (const [k, v] of Object.entries(db)) if (k.startsWith("users/")) v.revisions = {}; } });
  p.setDefaultTimeout(5000);
  const b = p.locator('[data-act="erreurs"]:visible'), nom = `${m} ${l} « Mes erreurs »`;
  const texte = await b.textContent().catch(() => "absent");
  await b.click().catch(() => {});
  await p.waitForTimeout(400);
  const vu = await p.evaluate(() => ({ choix: [...document.querySelectorAll('[data-act="q-go"]')].some((e) => e.offsetParent), corps: document.querySelector("main").innerText, large: document.documentElement.scrollWidth - innerWidth }));
  dit(nom, /\(3\)/.test(texte) && !vu.choix && /\b1\s*(\/|sur)\s*3\b/.test(vu.corps) && vu.large <= 0 && !err(p).length, `${texte} | ${vu.corps.slice(0, 120).replace(/\s+/g, " ")} | ${err(p).slice(0, 2)}`);
  await photo(p, `erreurs-${m}-${l}`);
  await p.context().close();
}
const l = [[360, "clair"], [1440, "sombre"]].flatMap((t) => MODULES.map((m) => [m, ...t]));
await Promise.all(Array.from({ length: 4 }, async () => { while (l.length) await erreurs(...l.shift()); }));

/* ---------- Clavier ---------- */
const actif = (p) => p.evaluate(() => { const e = document.activeElement; return { id: e.id, skip: e.matches(".skip"), dedans: !!e.closest("#vue"), haut: e.getBoundingClientRect().top }; });
for (const [l, h, theme] of [[360, 780, "clair"], [1440, 900, "sombre"]]) {
  const p = await page({ l, h, theme, url: "#cours", tactile: false });
  dit(`${l} lien d'évitement caché au départ`, await p.evaluate(() => document.querySelector(".skip").getBoundingClientRect().bottom <= 0));
  await p.keyboard.press("Tab");
  const a = await actif(p);
  dit(`${l} lien d'évitement : première tabulation`, a.skip && a.haut >= 0, JSON.stringify(a));
  await photo(p, `evitement-${l}`);
  await p.keyboard.press("Enter");
  const b = await actif(p);
  dit(`${l} lien d'évitement : contenu choisi, page inchangée`, b.id === "vue" && (await p.evaluate(() => location.hash)) === "#cours", JSON.stringify(b));
  await p.keyboard.press("Tab");
  dit(`${l} tabulation suivante dans le contenu`, (await actif(p)).dedans);
  // Aucun élément choisi au clavier ne reste sous une barre fixe
  const caches = [];
  for (let i = 0; i < 40; i++) {
    const c = await p.evaluate(() => {
      const e = document.activeElement, r = e.getBoundingClientRect(), barre = (y) => document.elementFromPoint(r.left + r.width / 2, y)?.closest(".tabbar, .topbar");
      return e.closest("#vue") && r.height < innerHeight / 2 && (barre(r.top + 3) || barre(r.bottom - 3)) ? e.textContent.trim().slice(0, 30) : "";
    });
    if (c) caches.push(c);
    await p.keyboard.press("Tab");
  }
  dit(`${l} aucun élément choisi sous une barre`, !caches.length, caches.join(" | "));
  await p.keyboard.press("Control+k");
  await p.waitForTimeout(400);
  dit(`${l} recherche : champ choisi visible`, await p.evaluate(() => getComputedStyle(document.activeElement.closest(".palette-champ")).boxShadow !== "none"));
  await photo(p, `recherche-${l}`);
  dit(`${l} fenêtre : la page derrière ne défile pas`, await p.evaluate(() => getComputedStyle(document.querySelector("#modal")).overscrollBehaviorY === "contain"));
  dit(`${l} clavier sans erreur`, !err(p).length, err(p).join(" | "));
  await p.context().close();
}

/* ---------- « Réduire les animations » de l'appareil ---------- */
{
  const p = await page({ l: 360, h: 780, url: "#cours", reduit: true });
  dit("animations réduites partout", await p.evaluate(() => [...document.querySelectorAll("*")].every((e) => { const s = getComputedStyle(e); return Math.max(...s.transitionDuration.split(",").map(parseFloat)) < .01 && (s.animationName === "none" || parseFloat(s.animationDuration) < .01); })));
  await p.context().close();
}
await fermer();
