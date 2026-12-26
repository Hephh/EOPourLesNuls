// Préparation d'un contrôle, enregistrement refusé, résultats du groupe (administration).
import fs from "node:fs";
import path from "node:path";
import { dit, err, fermer, page, photo, RACINE, URL0 } from "./banc.mjs";

/* ---------- Contrôle du calendrier ---------- */
{
  const ouvrir = async (o, sel) => {
    const p = await page({ url: "index.html", attente: 900, ...o });
    p.setDefaultTimeout(5000);
    const id = await p.evaluate(
      ([re]) =>
        Object.entries(JSON.parse(localStorage.getItem("calendrier") || "{}").evenements || JSON.parse(localStorage.getItem("calendrier") || "{}"))
          .filter(([, e]) => e.date >= "2027-01-12" && new RegExp(re).test(e.type + "|" + e.matiere + "|" + e.note))
          .sort((a, b) => (a[1].date < b[1].date ? -1 : 1))[0]?.[0],
      [sel],
    );
    if (!id) console.log("pas d'événement", sel);
    await p.evaluate((i) => {
      const b = document.createElement("button");
      b.dataset.test = i;
      document.body.append(b);
    }, id);
    return [p, id];
  };
  await Promise.all(
    [
      [{ l: 360, h: 780 }, "partiel", "prep-360"],
      [{ l: 1280, h: 850, theme: "sombre" }, "cc\\|Anatomie du SNC", "prep-1280"],
      [
        {
          l: 390,
          h: 800,
          db: (d) => {
            for (const e of Object.values(d["site/calendrier"].evenements)) if (e.type === "partiel") e.note = "";
          },
        },
        "partiel",
        "prep-vide",
      ],
      [
        {
          l: 360,
          h: 780,
          theme: "sombre",
          stock: {},
          db: (d) => {
            for (const e of Object.values(d["site/calendrier"].evenements)) if (e.type === "partiel") e.note = "Révision M.E. et duodénum";
          },
        },
        "partiel",
        "prep-duo",
      ],
    ]
      .map(async ([o, sel, nom]) => {
        const p = await page({ url: "index.html#recherche/" + (sel.startsWith("partiel") ? "examen" : "controle"), attente: 1300, ...o });
        p.setDefaultTimeout(5000);
        const s = p.locator(".seance").first();
        await s.click();
        await p.waitForTimeout(600);
        const t = (await p.locator(".cal-prep").innerText()).replace(/\s+/g, " ");
        dit(nom, /Préparation/.test(t), t);
        await photo(p, nom);
        const b = p.locator(".cal-prep .btn");
        const h = await b.getAttribute("href");
        await b.click();
        await p.waitForTimeout(900);
        dit(
          nom + " séance",
          p.url().endsWith(h) && !(await p.evaluate(() => document.querySelector("#modal").open)),
          h +
            " · " +
            (
              await p
                .locator(".sm-lancer, #sm-resume")
                .first()
                .innerText()
                .catch(() => "")
            )
              .replace(/\s+/g, " ")
              .slice(0, 90),
        );
        await photo(p, nom + "-s");
        dit(nom + " sans erreur", !err(p).length, err(p).join("|"));
        await p.context().close();
      })
      .map((x) => x.catch((e) => console.log("ÉCHEC", e.message.split("\n").slice(0, 2).join(" ")))),
  );
}
/* ---------- Enregistrement refusé ---------- */
{
  await Promise.all(
    [
      [360, 780, "clair"],
      [1280, 800, "sombre"],
    ]
      .map(async ([l, h, theme]) => {
        const p = await page({ l, h, theme, url: "outils/revision.html?q=hematologie:pl1", attente: 700, mock: { refusMembre: "invalid-argument" } });
        p.setDefaultTimeout(5000);
        await p.waitForSelector("#reseau-mot", { timeout: 6000 });
        dit(l + " message", true, await p.locator("#reseau-mot").innerText());
        await photo(p, "refus-" + l);
        await p.locator(".rv-opt").nth(1).click();
        await p.locator("#rv-action").click();
        await p.waitForTimeout(1900);
        dit(l + " réponse gardée ici", await p.evaluate(() => !!JSON.parse(localStorage.getItem("revisions"))["hematologie|pl1"]));
        await p.locator("#reseau-mot button").click();
        await p.waitForTimeout(300);
        dit(l + " signalement prêt", /non enregistrée.*invalid-argument/.test(await p.locator(".fb-dlg textarea").inputValue()), await p.locator(".fb-dlg textarea").inputValue());
        await p.locator('.fb-dlg [data-fb="fermer"]').first().click();
        await p.goto(URL0 + "index.html#profil");
        await p.waitForTimeout(1200);
        dit(l + " profil", await p.locator(".envoi-refuse").isVisible(), (await p.locator(".envoi-refuse").innerText()).replace(/\s+/g, " "));
        dit(l + " dit une seule fois", !(await p.locator("#reseau-mot").count()));
        await photo(p, "refus-profil-" + l);
        await p.evaluate(() => sessionStorage.setItem("mock-refus", "non"));
        await p.reload();
        await p.waitForTimeout(1500);
        await p.evaluate(() => {
          location.hash = "#cours";
        });
        await p.waitForTimeout(200);
        await p.evaluate(() => {
          location.hash = "#profil";
        });
        await p.waitForTimeout(300);
        dit(
          l + " rétabli",
          !(await p.locator(".envoi-refuse").count()) && (await p.evaluate(() => !!Object.values(window.__DB__()).find((d) => d.revisions && d.revisions["hematologie|pl1"]))),
        );
        {
          const e = err(p).filter((x) => !/synchro/i.test(x));
          dit(l + " sans autre erreur", !e.length, e.join("|"));
        } // les refus, eux, sont voulus
        await p.context().close();
      })
      .map((x) => x.catch((e) => console.log("ÉCHEC", e.message.split("\n").slice(0, 3).join(" ")))),
  );
}
/* ---------- Questions les plus manquées ---------- */
{
  const banque = JSON.parse(fs.readFileSync(path.join(RACINE, "outils/banque.json")));
  const remplir = (d) => {
    let g = 7;
    const al = () => (g = (g * 16807) % 2147483647) / 2147483647;
    const us = Object.keys(d).filter((k) => k.startsWith("users/"));
    us.forEach((u, i) => {
      const r = {};
      for (const o of ["hematologie", "physio-sn", "anat-msq", "anat-snc-p2", "anat-snc"])
        for (const [ch, s] of Object.entries(banque[o].q))
          s.split(" ").forEach((q, k) => {
            if (al() > 0.35) return;
            const dur = 0.35 + 0.6 * (((k * 7 + ch.length * 3) % 10) / 10),
              n = 1 + Math.floor(al() * 3);
            let ok = 0;
            for (let j = 0; j < n; j++) if (al() < dur) ok++;
            r[o + "|" + q] = { o, q, ch, b: 1, d: "2027-01-14", n, ok, j: ok > 0, t: 1.7e12 };
          });
      r["hematologie|supprimee"] = { o: "hematologie", q: "supprimee", ch: "plasma", b: 0, d: "2027-01-14", n: 3, ok: 0, j: false, t: 1.7e12 };
      d[u].revisions = r;
    });
  };
  await Promise.all(
    [
      [360, 780, "clair"],
      [1440, 950, "sombre"],
      [820, 1100, "clair"],
    ]
      .map(async ([l, h, theme]) => {
        const p = await page({ role: "admin", l, h, theme, url: "index.html#admin", attente: 1800, stock: { "admin-onglet": "apercu" }, db: remplir });
        p.setDefaultTimeout(6000);
        await p.waitForSelector(".adm-manquees:not([hidden])");
        await p.locator(".adm-manquees").scrollIntoViewIfNeeded();
        await p.waitForTimeout(250);
        const t = (await p.locator("#adm-manq .ligne").allInnerTexts()).map((x) => x.replace(/\s+/g, " "));
        dit(l + " cinq questions", t.length === 5 && !t.some((x) => /retirée/.test(x)), t[0]);
        await photo(p, "manq-" + l);
        await p.locator("#adm-manq-tout").click();
        await p.waitForTimeout(300);
        dit(l + " fenêtre", (await p.locator(".adm-manq-liste .ligne").count()) + " lignes");
        await photo(p, "manq-f-" + l);
        await p.locator('[data-v="chapitres"]').click();
        await p.locator(".adm-manq-choix select").selectOption("anat-msq");
        await p.waitForTimeout(200);
        dit(
          l + " chapitres d'une matière",
          (await p.locator(".adm-manq-liste .ligne").allInnerTexts()).every((x) => /musculo/.test(x)),
          (await p.locator(".adm-manq-liste .ligne").first().innerText()).replace(/\s+/g, " "),
        );
        await photo(p, "manq-c-" + l);
        await p.locator('[data-v="questions"]').click();
        const a = p.locator(".adm-manq-liste a").first(),
          q = await a.locator("b").innerText();
        await a.click();
        await p.waitForURL(/revision\.html\?q=/);
        await p.waitForTimeout(900);
        dit(l + " question ouverte", (await p.locator("#rv-question").innerText()).trim() === q.trim(), q.slice(0, 60));
        dit(l + " sans colonne vide", !(await p.locator(".rv-aside").count()));
        await photo(p, "manq-q-" + l);
        dit(l + " sans erreur", !err(p).length, err(p).join("|"));
        await p.context().close();
      })
      .map((x) => x.catch((e) => console.log("ÉCHEC", e.message.split("\n").slice(0, 3).join(" ")))),
  );
}
await fermer();
