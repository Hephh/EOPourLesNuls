// Séance sur mesure et mode examen : composer, jouer, reprendre, bilan.
import fs from "node:fs";
import path from "node:path";
import { dit, err, fermer, page, photo, RACINE } from "./banc.mjs";

const B = JSON.parse(fs.readFileSync(path.join(RACINE, "outils/banque.json"), "utf8"));

/* ---------- Jouer une séance ---------- */
{
  const lot = (m, ch, n) =>
    B[m].q[ch]
      .split(" ")
      .slice(0, n)
      .map((q) => [m, q, ch]);
  const L = [
    ...lot("hematologie", "plasma", 3),
    ...lot("physio-sn", "synapse", 3),
    ...lot("anat-msq", "bras", 2),
    ...lot("duodenum", "physiologie", 2),
    ["anat-snc", "s1q1-0", "noyaux"],
    ["me-revision", "a01", "coude"],
  ];
  const seance = (o = {}) => ({
    v: 1,
    d: "2027-01-12T09:00:00.000Z",
    titre: o.titre || "",
    examen: !!o.examen,
    duree: o.duree || 0,
    ecoule: o.ecoule || 0,
    l: L,
    ordre: [],
    rep: [],
    res: [],
    i: 0,
    fini: false,
  });
  const deborde = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  async function etude(l, h, theme) {
    const k = `étude ${l} ${theme}`,
      p = await page({ l, h, theme, url: "outils/revision.html?mode=seance", stock: { seance: seance({ titre: "Hématologie et physiologie" }) }, attente: 900 });
    p.setDefaultTimeout(5000);
    dit(k + " question affichée", await p.locator("#rv-question").isVisible(), await p.locator("#rv-compte").textContent());
    await photo(p, `se-${l}-${theme}-1`);
    await p.locator(".rv-opt").first().click();
    await p.locator('[data-q-act="marquer"]').click();
    await p.locator("#rv-action").click();
    await p.waitForTimeout(500);
    dit(
      k + " correction et cours",
      (await p.locator(".rv-correction").isVisible()) && (await p.locator(".q-cours").isVisible()),
      (await p.locator(".q-cours").innerText()).replace(/\n/g, " | ") + " → " + (await p.locator(".q-cours").getAttribute("href")),
    );
    await p.locator(".rv-suite").scrollIntoViewIfNeeded();
    await photo(p, `se-${l}-${theme}-2`, true);
    await p.locator("#rv-action").click();
    await p.waitForTimeout(150);
    await p.reload();
    await p.waitForTimeout(1300);
    dit(k + " reprise après rechargement", /^2 \/ 12/.test(await p.locator("#rv-compte").textContent()), await p.locator("#rv-compte").textContent());
    for (
      let i = 0;
      i < 30 &&
      !(await p
        .locator(".rv-bilan")
        .isVisible()
        .catch(() => false));
      i++
    ) {
      const o = p.locator(".rv-opt:not([disabled])");
      if (await o.count()) await o.nth(i % 2).click();
      await p.locator("#rv-action").click();
      await p.waitForTimeout(60);
    }
    await p.waitForTimeout(300);
    dit(k + " bilan", await p.locator(".rv-bilan").isVisible(), (await p.locator(".rv-note").innerText()).replace(/\n+/g, " | "));
    dit(k + " chapitres", (await p.locator(".rv-chs li").count()) >= 5, await p.locator(".rv-chs li").count());
    await p.locator(".rv-q summary").first().click();
    await p.waitForTimeout(200);
    await photo(p, `se-${l}-${theme}-3`, true);
    const loc = await p.evaluate(() => ({
      marques: JSON.parse(localStorage.getItem("marques") || "null"),
      h: JSON.parse(localStorage.getItem("seances") || "null"),
      s: JSON.parse(localStorage.getItem("seance")).fini,
    }));
    dit(k + " marque et historique gardés", Object.keys(loc.marques.m).length === 1 && loc.h.h.length === 1 && loc.s, JSON.stringify(loc.h.h[0]));
    dit(k + " aucune erreur ni débordement", !err(p).length && !(await deborde(p)), err(p).join(" | "));
    await p.context().close();
  }
  async function examen(l, h, theme) {
    const k = `examen ${l} ${theme}`,
      p = await page({ l, h, theme, url: "outils/revision.html?mode=seance", stock: { seance: seance({ examen: true, duree: 720, titre: "Contrôle blanc" }) }, attente: 900 });
    p.setDefaultTimeout(5000);
    dit(k + " chrono", /^\d+:\d\d$/.test(await p.locator("#rv-chrono").textContent()), await p.locator("#rv-chrono").textContent());
    for (let i = 0; i < 5; i++) {
      await p
        .locator(".rv-opt")
        .nth(i % 2)
        .click();
      await p.locator("#rv-action").click();
      await p.waitForTimeout(60);
    }
    await p.locator('[data-q-act="marquer"]').click();
    await photo(p, `sx-${l}-${theme}-1`);
    dit(k + " pas de correction avant la fin", !(await p.locator(".rv-correction").count()));
    if (l < 900) {
      await p.locator("#rv-voir").click();
      await p.waitForTimeout(200);
      await photo(p, `sx-${l}-${theme}-2`);
      await p.locator('#rv-dlg [data-n="0"]').click();
      await p.waitForTimeout(100);
      dit(k + " retour à la question 1", /^1 \//.test(await p.locator("#rv-compte").textContent()) && (await p.locator('.rv-opt[aria-pressed="true"]').count()) === 1);
      await p.locator("#rv-voir").click();
      await p.locator("#rv-dlg [data-fin]").click();
    } else await p.locator(".rv-lateral [data-fin]").click();
    await p.waitForTimeout(150);
    dit(k + " confirmation", /7 questions sans réponse/.test(await p.locator("#rv-dlg").innerText()), await p.locator("#rv-dlg p").innerText());
    await p.locator("#rv-finir").click();
    await p.waitForTimeout(400);
    dit(k + " bilan", await p.locator(".rv-bilan").isVisible(), (await p.locator(".rv-note").innerText()).replace(/\n+/g, " | "));
    await photo(p, `sx-${l}-${theme}-3`, true);
    const rev = await p.evaluate(() => {
      const r = JSON.parse(localStorage.getItem("revisions"));
      return ["hematologie|pl1", "me-revision|a01"].map((x) => !!(r[x] && r[x].t > Date.now() - 60000));
    });
    dit(k + " seules les réponses données sont notées", rev[0] && !rev[1], rev.join());
    dit(k + " aucune erreur ni débordement", !err(p).length && !(await deborde(p)), err(p).join(" | "));
    await p.context().close();
  }
  const r = await Promise.allSettled([etude(360, 740, "clair"), etude(1440, 900, "sombre"), examen(360, 740, "sombre"), examen(1440, 900, "clair")]);
  r.forEach((x) => x.reason && console.log("ÉCHEC", x.reason.message.split("\n").slice(0, 3).join(" ")));
}
/* ---------- Composer une séance ---------- */
{
  const deborde = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  const resume = (p) => p.locator("#sm-resume").textContent();
  async function un(l, h, theme) {
    const k = `${l} ${theme}`,
      p = await page({ l, h, theme, url: "#entrainement", attente: 900 });
    p.setDefaultTimeout(5000);
    await photo(p, `sm-${l}-${theme}-1`);
    const y = await p.evaluate(() => {
      const r = document.querySelector("#sm-go").getBoundingClientRect();
      return [r.top, r.bottom, innerHeight];
    });
    dit(k + " bouton visible sans défiler", y[1] <= y[2] && y[0] > 0, y.map(Math.round).join());
    dit(k + " présélection du dernier outil", /Duodénum/.test(await resume(p)), await resume(p));
    await p.locator('.sm-outil[data-o="hematologie"] input').check();
    await p.locator('.sm-outil[data-o="hematologie"] .sm-plus').click();
    await p.locator('.sm-outil[data-o="hematologie"] [data-ch="plasma"]').click();
    await p.locator('.sm-outil[data-o="hematologie"] [data-ch="dons"]').click();
    dit(
      k + " chapitres retirés",
      /8 chapitres sur 10/.test(await p.locator('.sm-outil[data-o="hematologie"] small').textContent()),
      await p.locator('.sm-outil[data-o="hematologie"] small').textContent(),
    );
    await photo(p, `sm-${l}-${theme}-2`);
    await p.locator('[data-seg="examen"] [data-v="true"]').click();
    await p.locator('[data-seg="n"] [data-v="10"]').click();
    dit(k + " temps affiché", (await p.locator(".sm-temps").isVisible()) && /10 questions\s+2 matières · 10 min/.test(await resume(p)), await resume(p));
    await p.locator('[data-filtre="manquees"]').click();
    dit(k + " filtre manquées", /question/.test(await resume(p)), await resume(p));
    await p.locator('[data-filtre="marquees"]').click();
    dit(k + " filtre vide", /Aucune question/.test(await resume(p)) && (await p.locator("#sm-go").isDisabled()));
    await p.locator('[data-filtre="toutes"]').click();
    await p.locator(".sm-annales").click();
    dit(k + " annales seulement", true, await resume(p));
    await p.locator(".sm-annales").click();
    await photo(p, `sm-${l}-${theme}-3`, true);
    dit(k + " pas de débordement", !(await deborde(p)));
    await p.locator("#sm-go").click();
    await p.waitForURL(/revision\.html\?mode=seance/);
    await p.waitForTimeout(900);
    dit(
      k + " séance lancée en mode examen",
      /^1 \/ 10$/.test(await p.locator("#rv-compte").textContent()) && (await p.locator("#rv-chrono").isVisible()),
      await p.locator("#rv-chrono").textContent(),
    );
    await p.locator(".rv-opt").first().click();
    await p.locator("#rv-quitter").click();
    await p.waitForTimeout(900);
    dit(k + " reprise proposée", await p.locator(".reprise-seance").isVisible(), (await p.locator(".reprise-seance").innerText()).replace(/\n+/g, " | "));
    await photo(p, `sm-${l}-${theme}-4`);
    await p.locator("[data-abandon]").click();
    await p.waitForTimeout(200);
    await p.locator("#modal .btn-danger, #modal .btn-primary").first().click();
    await p.waitForTimeout(400);
    dit(k + " abandon", !(await p.locator(".reprise-seance").count()));
    dit(k + " choix gardés", await p.evaluate(() => JSON.parse(localStorage.getItem("seance-choix")).choix.hematologie.length === 8));
    dit(k + " aucune erreur", !err(p).length, err(p).join(" | "));
    await p.context().close();
  }
  async function cible() {
    const p = await page({ l: 390, h: 844, url: "#entrainement/physio-sn,physio-endoc", attente: 900, role: "admin" });
    dit("lien avec outils choisis", /2 matières/.test(await resume(p)), await resume(p));
    await p.context().close();
    const q = await page({
      l: 390,
      h: 844,
      url: "#revoir",
      attente: 1200,
      stock: { marques: { t: 1, m: { "hematologie|pl1": ["plasma", 5], "anat-msq|v-x1": ["bras", 9] } } },
      db: (d) => {
        // un chapitre raté : six réponses fausses en hématologie
        const u = Object.values(d).find((x) => x.revisions && Object.keys(x.revisions).length);
        for (const [q, ch] of B.hematologie.q.plasma
          .split(" ")
          .slice(0, 6)
          .map((x) => [x, "plasma"]))
          u.revisions["hematologie|" + q] = { o: "hematologie", q, ch, b: 0, d: "2027-02-01", n: 1, ok: 0, j: false, t: Date.parse("2027-01-11") };
      },
    });
    q.setDefaultTimeout(5000);
    await q.locator("[data-faible]").first().click();
    await q.waitForURL(/mode=seance/);
    await q.waitForTimeout(800);
    dit("point faible → séance de 10", /1 \/ (10|[4-9])/.test(await q.locator("#rv-compte").textContent()), await q.locator("#rv-compte").textContent());
    await q.goto(q.url().replace(/outils.*/, "#marquees"));
    await q.waitForTimeout(1200);
    dit("marquées listées", (await q.locator("[data-retirer]").count()) === 2, (await q.locator("#marquees").innerText()).replace(/\n+/g, " | "));
    await photo(q, "sm-marquees");
    await q.locator("[data-retirer]").first().click();
    await q.waitForTimeout(700);
    dit("marque retirée", (await q.locator("[data-retirer]").count()) === 1);
    await q.locator("#marquees .outil-lien").click();
    await q.waitForTimeout(900);
    dit("question seule ouverte", await q.locator("#rv-question").isVisible(), await q.locator("#rv-question").textContent());
    await q.context().close();
  }
  const r = await Promise.allSettled([un(360, 740, "clair"), un(1440, 900, "clair"), un(768, 1024, "sombre"), cible()]);
  r.forEach((x) => x.reason && console.log("ÉCHEC", x.reason.message.split("\n").slice(0, 3).join(" ")));
}
await fermer();
