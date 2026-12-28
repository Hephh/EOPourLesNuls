// Barre sous les questions de chaque module : marquer, revoir le cours, noter, signaler.
import { dit, err, fermer, page, photo } from "./banc.mjs";

/* ---------- Douze modules ---------- */
{
  const LANCER = {
    hematologie: 1,
    "physio-sn": 1,
    "anat-snc": 1,
    "anat-snc-p2": 1,
    "physio-endoc": 1,
    "anat-msq": 1,
    "histoire-concept": 1,
    biophysique: 1,
    cranien: 1,
    duodenum: 1,
    estomac: 1,
    "me-revision": 1,
  };
  async function un(m, l, theme) {
    const vis = m === "duodenum" || m === "estomac",
      p = await page({ l, h: l < 700 ? 780 : 900, theme, url: `outils/${m}.html#${vis ? "quiz" : "qcm"}`, attente: 900 });
    p.setDefaultTimeout(5000);
    const k = `${m} ${l}`;
    if (!vis) {
      await p.evaluate(() => {
        const b = document.querySelector('[data-act="q-go"], [data-act="qcm-go"], [data-act="launch"]');
        if (b) b.click();
      });
      await p.waitForTimeout(400);
    }
    const marq = p.locator('.q-outils [data-q-act="marquer"]:visible');
    const avant = await marq.count();
    if (!avant) {
      dit(
        k + " barre avant réponse",
        false,
        await p.evaluate(() =>
          [...document.querySelectorAll("button[data-act]")]
            .filter((e) => e.offsetParent)
            .map((e) => e.dataset.act + ":" + e.textContent.trim().slice(0, 20))
            .slice(0, 14)
            .join(" · "),
        ),
      );
      await photo(p, "bq-" + m);
      await p.context().close();
      return;
    }
    dit(k + " barre avant réponse", avant === 1 && !(await p.locator(".q-cours").count()));
    const id = await p.locator(".q-outils").getAttribute("data-q");
    await marq.click();
    dit(k + " marquée", (await marq.getAttribute("aria-pressed")) === "true" && (await p.evaluate((x) => !!JSON.parse(localStorage.getItem("marques")).m[x], m + "|" + id)), id);
    await p.locator(".opt:visible:not([disabled])").first().click();
    await p.waitForTimeout(150);
    await p.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((e) => e.offsetParent && !e.disabled && /^Valider$/.test(e.textContent.trim()));
      if (b) b.click();
    });
    await p.waitForTimeout(700);
    const lien = p.locator(".q-cours:visible");
    const ok = await lien.count();
    dit(k + " revoir le cours", ok === 1, ok ? (await lien.innerText()).replace(/\n/g, " | ") + " → " + (await lien.getAttribute("href")).split("/outils/")[1] : "");
    await p.locator(".q-outils").scrollIntoViewIfNeeded();
    await photo(p, "bq-" + m);
    await p.locator('[data-q-act="signaler"]:visible').click();
    await p.waitForTimeout(300);
    dit(
      k + " signaler prérempli",
      (await p.locator(".fb-question").isVisible()) && (await p.locator("#fb-titre").textContent()) === "Signaler une question",
      (await p.locator(".fb-question").innerText()).replace(/\n/g, " ").slice(0, 90),
    );
    if (m === "hematologie") {
      await photo(p, "bq-signaler");
      await p.locator(".fb-dlg textarea").fill("La proposition C est aussi juste.");
      await p.locator(".fb-envoyer").click();
      await p.waitForTimeout(500);
      dit(
        k + " retour envoyé",
        (await p.locator(".fb-merci").isVisible()) &&
          (await p.evaluate(() =>
            Object.entries(window.__DB__()).some(([c, v]) => c.startsWith("retours/") && /proposition C/.test(v.texte) && v.type === "erreur" && /revision\.html\?q=/.test(v.url)),
          )),
      );
    }
    await p.locator('.fb-dlg [data-fb="fermer"]:visible').first().click();
    await p.waitForTimeout(350);
    if (ok) {
      const titre = (await p.locator(".q-cours b").textContent()).split(" : ").pop(); // ostéopathie crânienne : « Temporal : Mobilité propre »
      await lien.click();
      await p.waitForTimeout(800);
      const r = await p.evaluate((t) => {
        const n = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
        // plusieurs passages portent parfois le même titre (« Dysfonctions ») : l'un d'eux à l'écran suffit ; un lien vers un chapitre entier (#cat-…) ouvre sa page, sans titre propre
        const e = [...document.querySelectorAll("h2,h3,summary,b,.lc-t,[class*=titre]")].filter((x) => x.offsetParent && t && n(x.textContent).includes(n(t))).map((x) => Math.round(x.getBoundingClientRect().top)),
          chapitre = location.hash.startsWith("#cat-") && document.querySelector(`.dview[data-ch="${location.hash.slice(5)}"]`);
        return { h: location.hash, hauts: e, vu: !!chapitre?.offsetParent || e.some((y) => y > -60 && y < innerHeight) };
      }, titre);
      dit(k + " bon passage affiché", !titre || r.vu, `${r.h} à ${r.hauts.join(", ")}px`);
      await photo(p, "bq-" + m + "-cours");
      await p.goBack();
      await p.waitForTimeout(500);
      dit(k + " série retrouvée", (await p.locator(".q-outils:visible").count()) === 1 && (await p.locator(".q-outils:visible").getAttribute("data-q")) === id);
    }
    dit(k + " sans erreur ni débordement", !err(p).length && !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), err(p).join(" | "));
    await p.context().close();
  }
  const f = Object.keys(LANCER).filter((m) => !process.argv[2] || process.argv[2].split(",").includes(m));
  let i = 0;
  await Promise.all(
    [0, 1, 2, 3].map(async () => {
      while (i < f.length) {
        const n = i++,
          m = f[n];
        await un(m, n % 3 === 1 ? 1440 : 360, n % 2 ? "sombre" : "clair").catch((e) => console.log("ÉCHEC", m, e.message.split("\n").slice(0, 2).join(" ")));
      }
    }),
  );
}
await fermer();
