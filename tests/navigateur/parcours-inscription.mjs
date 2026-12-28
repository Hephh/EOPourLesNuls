/* Création d'un compte : groupe (calendrier) choisi sur l'écran d'inscription, gardé dans le compte, y compris en attente de validation. */
import { dit, err, fermer, page, photo } from "./banc.mjs";

const p1b = (mode) => (db) => {
  db["site/acces"].mode = mode;
  db["calendriers/p1b"] = { nom: "P1B", evenements: { a1: { date: "2027-01-12", debut: "13:30", fin: "17:30", type: "td", matiere: "Anatomie Palpatoire", prof: "", salle: "Fryette", titre: "", note: "", annee: "", serie: "", etat: "" } } };
};
const cal = (p) => p.evaluate(() => window.__DB__()["users/nouveau000000000001"]?.cal);
async function inscrire(o, groupe, nom) {
  const p = await page({ role: "personne", vierge: true, l: 360, h: 780, ...o });
  await p.click("#btn-bascule");
  if (groupe !== null) await p.click(`[data-groupe="${groupe}"]`);
  await photo(p, nom, true);
  await p.fill("#cx-nom", "Lou"); await p.fill("#cx-email", "lou@exemple.fr"); await p.fill("#cx-mdp", "secret1");
  await p.click('#form-email [type="submit"]');
  await p.waitForTimeout(1800);
  return p;
}
try {
  let p = await inscrire({ db: p1b("libre") }, "p1b", "inscription-tel");
  dit("P1B : calendrier affiché", (await p.locator(".cal-hero h1").textContent()) === "Calendrier P1B" && (await p.locator(".cal-page").textContent()).includes("Anatomie Palpatoire"));
  dit("P1B : titre de la page", /P1B/.test(await p.title()), await p.title());
  dit("P1B : gardé dans le compte", (await cal(p))?.id === "p1b", JSON.stringify(await cal(p)));
  dit("P1B : pas redemandé", !(await p.locator("[data-cal]").count()));
  dit("P1B : console", !err(p).length, err(p).join(" | "));
  await photo(p, "accueil-p1b-tel");
  p = await inscrire({ db: p1b("libre"), l: 1280, h: 900, theme: "sombre" }, "", "inscription-ordi-sombre");
  dit("P2B : gardé, pas redemandé", (await cal(p))?.id === "" && !(await p.locator("[data-cal]").count()));
  p = await inscrire({ db: p1b("libre") }, null, "inscription-sans-choix");
  dit("sans choix : demandé juste après", (await p.locator("[data-cal]").allTextContents()).join() === "P1B,P2B");
  await photo(p, "choix-apres");
  p = await inscrire({ db: p1b("invitation") }, "p1b", "inscription-invitation");
  dit("en attente de validation : choix gardé dans le compte", (await cal(p))?.id === "p1b" && /attente/.test(await p.locator("#vue").textContent()));
  // ancien compte Google rouvert depuis l'écran d'inscription : son calendrier ne change pas
  p = await page({ role: "personne", vierge: true, db: p1b("libre") });
  await p.click("#btn-bascule"); await p.click('[data-groupe="p1b"]'); await p.click("#btn-google");
  await p.waitForTimeout(1500);
  dit("ancien compte Google : calendrier inchangé", !/P1B/.test(await p.locator(".cal-hero h1").textContent()));
} catch (e) { dit("parcours interrompu", false, e.message); }
await fermer();
