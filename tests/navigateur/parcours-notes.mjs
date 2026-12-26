// Notes personnelles : tous les modules, questions, page « Mes notes », synchronisation, effacement.
import { dit, err, fermer, page, photo, URL0 } from "./banc.mjs";

/* ---------- Sous les blocs de cours ---------- */
{
  const U = {
    hematologie: "#fiches/plasma/pl-albumine",
    "physio-sn": "#fiches/moelle/me-role",
    "anat-snc": "#fiches/bases/org-divisions",
    "anat-snc-p2": "#fiches/moelle/me-metamere",
    "physio-endoc": "#fiches/hormones/ho-role",
    "anat-msq": "#fiches/bras/br-loges",
    "histoire-concept": "#fiches/still/st-vie",
    duodenum: "#anatomie",
    estomac: "#mobilite",
    "me-revision": "#fiche/coude-1",
    biophysique: "#resume/energie",
    cranien: "#theorie/bases/2",
    tog: "?annee=p2#t-ep-sc-clavicule",
    "cranien ": "#techniques/20",
  };
  const l = Object.entries(U).filter(([m]) => !process.argv[2] || m.trim().match(process.argv[2]));
  let i = 0;
  await Promise.all(
    [0, 1, 2, 3].map(async (k) => {
      while (i < l.length) {
        const j = i++,
          [m0, u] = l[j],
          m = m0.trim(),
          tel = j % 3 !== 1,
          p = await page({ l: tel ? 390 : 1280, h: tel ? 844 : 850, theme: j % 2 ? "sombre" : "clair", url: `outils/${m}.html${u}`, attente: 1100 });
        p.setDefaultTimeout(5000);
        try {
          const cible =
            {
              duodenum: "#anatomie > .mnote",
              estomac: "#mobilite > .mnote",
              "me-revision": "#b-coude-1 > .mnote",
              biophysique: "#rs-energie .mnote",
              tog: ".tech.ouverte .mnote",
              cranien: /tech/.test(u) ? ".cr-fiche > .mnote" : ".cr-chap > section:nth-of-type(2) > .mnote",
            }[m] || ".lect-corps > article:not([hidden]) > .mnote";
          const z = p.locator(cible).first();
          await z.locator("button").click();
          await p.keyboard.type("Note d'essai " + m + "\nsur deux lignes");
          await photo(p, "note-s-" + m + (/tech/.test(u) ? "2" : ""));
          await z.locator('[data-n="fin"]').click();
          const cle = await z.getAttribute("data-note");
          const n = await p.evaluate((c) => JSON.parse(localStorage.getItem("notes")).n[c], cle);
          await photo(p, "note-" + m + (/tech/.test(u) ? "2" : ""));
          await p.waitForTimeout(2300);
          const envoye = await p.evaluate((c) => {
            const d = window.__DB__();
            return Object.values(d).some((x) => x.modules?.notes?.n?.[c]);
          }, cle);
          await p.goto(URL0 + n.a);
          await p.waitForTimeout(1300);
          dit(m, n.x.startsWith("Note d'essai") && envoye && (await p.locator(cible).first().innerText()).includes("sur deux lignes"), `${cle} · « ${n.i} » · ${n.a}`);
          if (err(p).length) dit(m + " erreurs", false, err(p).join("|"));
          if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) dit(m + " déborde", false);
        } catch (e) {
          console.log("ÉCHEC", m, e.message.split("\n").slice(0, 2).join(" "));
        }
        await p.context().close();
      }
    }),
  );
}
/* ---------- Parcours complet ---------- */
{
  const N = {
    t: 1.8e12,
    n: {
      "hematologie|b:pl-albumine": {
        d: 1.7997e12,
        x: "Albumine = éponge : 80 % de la pression oncotique.\nValeur normale : 35 à 50 g/L.",
        i: "Albumine et pression oncotique",
        a: "outils/hematologie.html#fiches/plasma/pl-albumine",
      },
      "hematologie|q:pl1": { d: 1.7996e12, x: "Sérum = plasma sans fibrinogène.", i: "Le sérum correspond à :", a: "outils/revision.html?q=hematologie:pl1" },
      "tog|b:ep-sc-clavicule": { d: 1.7995e12, x: "Pouce sous la clavicule, pas dessus.", i: "Mobilisation de la clavicule", a: "outils/tog.html?annee=p2#t-ep-sc-clavicule" },
    },
  };
  await Promise.all(
    [
      async () => {
        // question : note sous la correction, revue à la fois suivante
        const p = await page({ l: 390, h: 844, url: "outils/revision.html?q=hematologie:pl1", attente: 700 });
        p.setDefaultTimeout(5000);
        dit("pas de note avant la correction", !(await p.locator('[data-q-act="note"]').count()));
        await p.locator(".rv-opt").first().click();
        await p.locator("#rv-action").click();
        await p.waitForTimeout(400);
        await p.locator('[data-q-act="note"]').click();
        await p.waitForSelector(".mnote textarea");
        await p.keyboard.type("Fibrinogène consommé. A B 1 2 m");
        await p.waitForTimeout(150);
        dit("touches de la saisie sans effet sur la question", (await p.locator(".mnote textarea").inputValue()) === "Fibrinogène consommé. A B 1 2 m");
        await photo(p, "nq-saisie");
        await p.keyboard.press("Control+Enter");
        await p.waitForTimeout(200);
        dit("note affichée", (await p.locator(".mnote-x").innerText()).startsWith("Fibrinogène"));
        await photo(p, "nq-lue");
        await p.reload();
        await p.waitForTimeout(900);
        await p.locator(".rv-opt").first().click();
        await p.locator("#rv-action").click();
        await p.waitForTimeout(400);
        dit("retrouvée à la correction suivante", await p.locator(".mnote-x").isVisible());
        dit("sans erreur", !err(p).length, err(p).join("|"));
        await p.context().close();
      },
      async () => {
        // page Mes notes, recherche, modification, suppression
        const p = await page({ l: 390, h: 844, url: "index.html#notes", attente: 1000, stock: { notes: N, modules: ["notes"] } });
        p.setDefaultTimeout(5000);
        dit("page des notes", (await p.locator(".note-l").count()) === 3, (await p.locator("h2").allTextContents()).join(" · "));
        await photo(p, "np-tel", true);
        await p.locator(".note-l .mnote-b").nth(1).click();
        await p.locator(".note-l textarea").fill("Texte changé");
        await p.locator('[data-n="fin"]').click();
        await p.waitForTimeout(200);
        dit("modifiée sur place", await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem("notes")).n).some((x) => x.x === "Texte changé")));
        await p.locator(".note-l .mnote-b").first().click();
        await p.locator('[data-n="suppr"]').click();
        dit("suppression confirmée en deux temps", (await p.locator('[data-n="suppr"]').innerText()) === "Confirmer la suppression");
        await p.locator('[data-n="suppr"]').click();
        await p.waitForTimeout(400);
        dit("supprimée", (await p.locator(".note-l").count()) === 2);
        await p.goto(URL0 + "index.html#recherche/pouce");
        await p.waitForSelector("a.res");
        dit("trouvée par la recherche", (await p.locator("#t-rch-notes").count()) === 1 && (await p.locator("a.res").first().innerText()).includes("Pouce sous"));
        await photo(p, "np-rch");
        dit("sans erreur (page)", !err(p).length, err(p).join("|"));
        await p.context().close();
      },
      async () => {
        const p = await page({ l: 1440, h: 900, theme: "sombre", url: "index.html#notes", attente: 1000, stock: { notes: N, modules: ["notes"] } });
        await photo(p, "np-ordi");
        await p.goto(URL0 + "index.html#revoir");
        await p.waitForTimeout(1200);
        await photo(p, "np-hub");
        dit("accueil des révisions", (await p.locator('a[href="#notes"]').innerText()).includes("3"));
        await p.context().close();
      },
      async () => {
        // note du compte reprise sur un appareil neuf ; remise à zéro : gardée ; observation : masquée
        const p = await page({
          l: 1280,
          h: 850,
          url: "index.html#notes",
          attente: 1500,
          db: (d) => {
            for (const k of Object.keys(d))
              if (/^users\//.test(k) && d[k].nom === "Camille Durand") d[k].modules = { notes: N, marques: { t: 1, m: { "hematologie|pl1": ["plasma", 5] } } };
          },
        });
        p.setDefaultTimeout(5000);
        await p.evaluate(() => {
          location.hash = "#cours";
        });
        await p.waitForTimeout(200);
        await p.evaluate(() => {
          location.hash = "#notes";
        });
        await p.waitForTimeout(400);
        dit("reprise du compte", (await p.locator(".note-l").count()) === 3);
        await p.evaluate(() => {
          location.hash = "#reglages";
        });
        await p.waitForTimeout(400);
        await p
          .locator('[data-action="reset"], [data-act="reset"], [data-reg="reset"]')
          .first()
          .click()
          .catch(async () => {
            await p.getByText("Réinitialiser ma progression").first().click();
          });
        await p.waitForTimeout(300);
        await p.locator("#modal .btn-danger").first().click();
        await p.waitForTimeout(900);
        const e = await p.evaluate(() => {
          const u = Object.values(window.__DB__()).find((d) => d.nom === "Camille Durand" && d.remise);
          return [
            Object.keys(JSON.parse(localStorage.getItem("notes"))?.n || {}).length,
            u && Object.keys(u.modules),
            Object.keys(JSON.parse(localStorage.getItem("revisions") || "{}")).length,
            localStorage.getItem("marques"),
          ];
        });
        dit("remise à zéro : notes gardées, le reste effacé", e[0] === 3 && e[1]?.join() === "notes" && !e[2] && !e[3], JSON.stringify(e));
        await p.evaluate(async () => {
          localStorage.setItem("recherches", '["secret"]');
          localStorage.setItem("seance", '{"v":1}');
        });
        await p.evaluate(async () => {
          const m =
            (await (await fetch("index.html")).text()).match(/compte\.js\?v=\w+/) ||
            (await (await fetch(document.querySelector('script[src*="appli.js"]').src)).text()).match(/compte\.js\?v=\w+/);
          const C = await import("./" + m[0]);
          await C.deconnexion(true);
        });
        await p.waitForTimeout(400);
        dit(
          "déconnexion : rien ne reste sur l'appareil",
          await p.evaluate(() => ["notes", "recherches", "seance", "revisions", "modules", "base:notes"].every((k) => localStorage.getItem(k) === null)),
        );
        await p.context().close();
      },
    ].map((f) => f().catch((e) => console.log("ÉCHEC", e.message.split("\n").slice(0, 3).join(" ")))),
  );
}
await fermer();
