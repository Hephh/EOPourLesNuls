// Recherche : fenêtre rapide, page de résultats, accès respectés, passages ouverts et mots surlignés.
import { dit, err, fermer, page, photo } from "./banc.mjs";
import { organisation } from "./donnees.mjs";

/* ---------- Fenêtre et page ---------- */
{
  async function un(l, h, theme) {
    const k = `${l} ${theme}`,
      tel = l < 700,
      p = await page({ l, h, theme, url: "index.html#cours", attente: 900 });
    p.setDefaultTimeout(5000);
    await p.locator(tel ? "#ouvrir-recherche" : "#recherche-k").click();
    dit(k + " champ prêt tout de suite", await p.evaluate(() => document.activeElement?.id === "pal-q"));
    await p.waitForSelector(".palette-item");
    await photo(p, `rch-vide-${l}`);
    await p.keyboard.type("plasma", { delay: 25 });
    await p.waitForSelector(".palette-item.res");
    await p.waitForTimeout(250);
    await photo(p, `rch-pal-${l}`);
    dit(k + " groupes", (await p.locator(".palette-groupe").allTextContents()).join(" · "));
    if (!tel) {
      await p.keyboard.press("ArrowDown");
      await p.keyboard.press("ArrowDown");
      dit(k + " flèches", (await p.locator(".palette-item.sel b").first().textContent()) + " / " + (await p.locator("#pal-q").getAttribute("aria-activedescendant")));
    }
    dit(
      k + " pas de débordement",
      !(await p.evaluate(
        () => document.documentElement.scrollWidth > innerWidth || document.querySelector(".palette-liste").scrollWidth > document.querySelector(".palette-liste").clientWidth,
      )),
    );
    // passage du cours : ouverture, puis retour sur la page de résultats
    const res = p.locator(".palette-item.res").nth(1),
      t = await res.locator("b").textContent(),
      href = await res.getAttribute("href");
    await res.click();
    await p.waitForURL(/outils\//);
    await p.waitForTimeout(900);
    dit(k + " passage ouvert", p.url().endsWith(href.replace("outils/", "")), t + " → " + href);
    await photo(p, `rch-passage-${l}`);
    await p.goBack();
    await p.waitForSelector("#champ");
    await p.waitForSelector(".res-liste");
    await p.waitForTimeout(300);
    dit(k + " retour sur les résultats", /#recherche\/plasma$/.test(p.url()) && (await p.locator("#champ").inputValue()) === "plasma");
    await photo(p, `rch-page-${l}`);
    await p.locator('[data-type="lexique"]').click();
    await p.waitForTimeout(150);
    dit(k + " filtre lexique", /#recherche\/plasma\/lexique$/.test(p.url()) && (await p.locator("#resultats .bloc").count()) === 1, await p.locator("#resultats h2").textContent());
    if (await p.locator("#rch-outil").count()) {
      await p.locator("#rch-outil").selectOption("hematologie");
      await p.waitForTimeout(150);
      dit(k + " filtre matière", /lexique\/hematologie$/.test(p.url()), await p.locator("#resultats h2").textContent());
      await photo(p, `rch-filtre-${l}`);
    }
    await p.locator("#champ").fill("claviclue");
    await p.waitForTimeout(400);
    dit(k + " faute corrigée", /clavicule/.test(await p.locator("#rch-etat").textContent()), (await p.locator("#rch-etat").textContent()).slice(0, 90));
    await photo(p, `rch-faute-${l}`);
    await p.locator("#champ").fill("zzzz");
    await p.waitForTimeout(300);
    dit(k + " aucun résultat", await p.locator("[data-manque]").isVisible());
    await photo(p, `rch-rien-${l}`);
    await p.locator("#champ").fill("deltoide");
    await p.waitForTimeout(400);
    const b = p.locator("[data-seance]");
    dit(k + " séance proposée", await b.isVisible(), await b.textContent());
    await b.click();
    await p.waitForURL(/revision\.html/);
    await p.waitForTimeout(700);
    dit(k + " séance ouverte", await p.locator(".rv-opt").first().isVisible(), await p.locator("h1").first().textContent());
    await photo(p, `rch-seance-${l}`);
    dit(k + " sans erreur", !err(p).length, err(p).join(" | "));
    await p.context().close();
  }
  const T = [
    [360, 780, "clair"],
    [1440, 900, "clair"],
    [390, 844, "sombre"],
  ];
  await Promise.all(T.map((x) => un(...x).catch((e) => console.log("ÉCHEC", x[0], e.message.split("\n").slice(0, 3).join(" ")))));
}
/* ---------- Accès, récentes, raccourcis ---------- */
{
  const taches = [
    async () => {
      const p = await page({ l: 360, h: 780, url: "index.html#recherche/claviclue", attente: 1100 });
      await photo(p, "r2-faute");
      dit("correction lisible", await p.evaluate(() => document.querySelector("#rch-etat").getBoundingClientRect().height > 15));
      await p.locator("#ouvrir-recherche").click();
      await p.waitForTimeout(300);
      await photo(p, "r2-champ");
      await p.keyboard.type("nerf vague", { delay: 20 });
      await p.waitForTimeout(400);
      await p.keyboard.press("Enter");
      await p.waitForTimeout(500);
      dit("Entrée au téléphone : page complète", /#recherche\/nerf%20vague$/.test(p.url()));
      await p.locator("#ouvrir-recherche").click();
      await p.waitForTimeout(300);
      dit("recherches récentes", (await p.locator("[data-rq]").allTextContents()).join(", ") === "nerf vague");
      await photo(p, "r2-recentes");
      await p.locator("[data-fermer]").click();
      await p.waitForTimeout(200);
      dit("Fermer", !(await p.evaluate(() => document.querySelector("#modal").open)));
      dit("sans erreur", !err(p).length, err(p).join("|"));
      await p.context().close();
    },
    async () => {
      // accès : contenu masqué, matière fermée, catégorie masquée
      const p = await page({
        l: 1280,
        h: 800,
        url: "index.html#recherche/albumine",
        attente: 1100,
        db: (d) => {
          d["site/catalogue"] = organisation({ verrous: { "o:hematologie": { comptes: true, cache: true } } });
        },
      });
      dit("outil masqué : aucun résultat d'hématologie", !(await p.locator("#resultats").innerText()).includes("Hématologie"), (await p.locator(".res").count()) + " lignes");
      await p.context().close();
      const q = await page({
        l: 1280,
        h: 800,
        url: "index.html#recherche/albumine",
        attente: 1100,
        db: (d) => {
          d["site/catalogue"] = organisation({ masques: { hematologie: ["plasma"] } });
        },
      });
      const t = await q.locator("#resultats").innerText();
      dit("chapitre masqué : absent", t.includes("Hématologie") && !t.includes("Le plasma sanguin"));
      await q.context().close();
    },
    async () => {
      const p = await page({ l: 1280, h: 800, url: "outils/anat-msq.html#fiches", attente: 900 });
      await p.keyboard.press("Control+k");
      await p.waitForURL(/index\.html#recherche/);
      await p.waitForTimeout(700);
      dit("Ctrl K depuis un module", await p.evaluate(() => document.activeElement.id === "champ"));
      await p.locator("#champ").fill("partiel");
      await p.waitForTimeout(700);
      await photo(p, "r2-partiel");
      dit("calendrier", (await p.locator("#t-rch-cal").count()) + " bloc", (await p.locator(".seance").allTextContents()).join(" | ").replace(/\s+/g, " ").slice(0, 200));
      await p.context().close();
    },
    async () => {
      const p = await page({ l: 1280, h: 800, url: "index.html#cours", attente: 900 });
      await p.keyboard.press("Control+k");
      await p.waitForTimeout(400);
      await p.keyboard.type("regl", { delay: 15 });
      await p.keyboard.press("Enter");
      await p.waitForTimeout(500);
      dit("saisie rapide puis Entrée", /#reglages$/.test(p.url()), p.url().split("#")[1]);
      await p.context().close();
    },
    async () => {
      const p = await page({ l: 390, h: 800, url: "index.html#recherche/oeil", attente: 1200, reglages: { economie: "on" } });
      dit("mode économie", (await p.locator(".res").count()) > 0);
      await p.context().close();
    },
  ];
  await Promise.all(taches.map((t) => t().catch((e) => console.log("ÉCHEC", e.message.split("\n").slice(0, 2).join(" ")))));
}
/* ---------- Chaque sorte de lien ---------- */
{
  // un exemple de chaque sorte de lien : [recherche, sorte, module]
  const CAS = [
    ["albumine", "cours", "hematologie"],
    ["albumine", "lexique", "hematologie"],
    ["myasthénie", "annales", "hematologie"],
    ["homéostasie", "cours", "physio-sn"],
    ["neurone", "annales", "physio-sn"],
    ["bulbe", "cours", "anat-snc"],
    ["bulbe", "annales", "anat-snc"],
    ["métamère", "lexique", "anat-snc-p2"],
    ["métamère", "annales", "anat-snc-p2"],
    ["cortisol", "cours", "physio-endoc"],
    ["cortisol", "annales", "physio-endoc"],
    ["deltoïde", "cours", "anat-msq"],
    ["deltoïde", "annales", "anat-msq"],
    ["Kirksville", "cours", "histoire-concept"],
    ["Kirksville", "annales", "histoire-concept"],
    ["énergie", "cours", "biophysique"],
    ["énergie", "annales", "biophysique"],
    ["énergie", "lexique", "biophysique"],
    ["Astérion", "techniques", "cranien"],
    ["biseau", "cours", "cranien"],
    ["biseau", "lexique", "cranien"],
    ["pancréas", "cours", "duodenum"],
    ["zymogène", "lexique", "duodenum"],
    ["hernie hiatale", "cours", "estomac"],
    ["clavicule", "techniques", "tog"],
    ["coude", "techniques", "tog-p1"],
    ["valgus", "cours", "me-revision"],
    ["valgus", "lexique", "me-revision"],
    ["albumine", "questions", "hematologie"],
    ["valgus", "questions", "me-revision"],
  ];
  const garde = process.argv[2];
  const f = CAS.filter((c) => !garde || c.join(" ").includes(garde));
  let i = 0;
  await Promise.all(
    [0, 1, 2, 3].map(async (n) => {
      const tel = n % 2 === 0;
      while (i < f.length) {
        const [q, type, o] = f[i++],
          k = `${o} · ${type} · ${q}`;
        let p;
        try {
          p = await page({
            l: tel ? 390 : 1280,
            h: tel ? 780 : 850,
            theme: n > 1 ? "sombre" : "clair",
            url: `index.html#recherche/${encodeURIComponent(q)}/${type}/${o}`,
            attente: 300,
          });
          p.setDefaultTimeout(15000);
          const a = p.locator("a.res").first();
          await a.waitFor();
          const titre = (await a.locator("b").textContent()).trim(),
            h = await a.getAttribute("href");
          await a.click();
          await p.waitForURL(/outils\//, { waitUntil: "commit" });
          const lire = () => p.evaluate((t) => {
            const s = (x) =>
                x
                  .normalize("NFD")
                  .replace(/[\u0300-\u036f]/g, "")
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, " ")
                  .trim(),
              but = s(t).slice(0, 40),
              e = [...document.querySelectorAll("h1,h2,h3,h4,summary,b,dt,p,li,span,td")]
                .filter((x) => x.getClientRects().length && s(x.textContent).includes(but))
                .sort((x, y) => x.textContent.length - y.textContent.length)[0],
              H = CSS.highlights?.get("recherche"),
              v = H ? [...H].map((x) => x.getBoundingClientRect()).filter((b) => b.width && b.top > 40 && b.bottom < innerHeight - 40).length : -1;
            return { t: e ? Math.round(e.getBoundingClientRect().top) : null, n: H ? H.size : -1, v, H: innerHeight, large: document.documentElement.scrollWidth > innerWidth };
          }, titre);
          // le mot peut être plus bas, ou dans une réponse d'annale masquée : le titre du bon passage à l'écran suffit
          const bon = (r) => (type === "questions" ? r.t !== null : r.n > 0 && (r.v > 0 || (r.t > 40 && r.t < r.H - 100))) && !r.large;
          // attendre le passage, pas un délai (un geste 3D ouvert dans la page voisine occupe tout le processeur), puis vérifier qu'il reste en place
          let r = null;
          for (let k = 0; k < 24 && !(r && bon(r)); k++) {
            await p.waitForTimeout(500);
            r = await lire();
          }
          await p.waitForTimeout(700);
          r = await lire();
          dit(
            k,
            bon(r) && !err(p).length,
            `« ${titre.slice(0, 40)} » → ${h.replace("outils/", "")} · titre à ${r.t} · surlignés ${r.n}, visibles ${r.v}${err(p).length ? " · " + err(p).join(" ") : ""}`,
          );
          await photo(p, "surl-" + o + "-" + type);
        } catch (e) {
          console.log("ÉCHEC", k, e.message.split("\n").slice(0, 2).join(" "));
        }
        await p?.context().close();
      }
    }),
  );
}
await fermer();
