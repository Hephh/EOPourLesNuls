// Contenu fermé par l'administrateur : ni question isolée, ni séance partagée, ni séance reprise, ni révision ne le contournent.
import { dit, err, fermer, page } from "./banc.mjs";
import { organisation } from "./donnees.mjs";

const seance = { v: 1, d: "2027-01-12T08:00:00.000Z", titre: "Essai", examen: false, duree: 0, ecoule: 0, l: [["hematologie", "pl1", "plasma"], ["physio-sn", "og1", "organisation"]], ordre: [], rep: [], res: [], i: 0, fini: false };
const FERMETURES = [
  ["outil réservé", { verrous: { "o:hematologie": { comptes: true } } }],
  ["outil masqué", { verrous: { "o:hematologie": { comptes: true, cache: true } } }],
  ["chapitre masqué", { masques: { hematologie: ["plasma"] } }],
  ["chapitre réservé", { verrous: { "c:hematologie:plasma": { comptes: true } } }],
];
const ADRESSES = [["question seule", "?q=hematologie:pl1", {}, 0], ["séance partagée", "?s=hematologie.pl1~physio-sn.og1", {}, 1], ["séance reprise", "?mode=seance", { seance }, 1], ["questions marquées", "?mode=marquees", { marques: { t: 1, m: { "hematologie|pl1": ["plasma", 1], "physio-sn|og1": ["organisation", 2] } } }, 1]];
const taches = FERMETURES.flatMap((f) => ADRESSES.map((a) => [f, a]));
await Promise.all(Array.from({ length: 4 }, async () => {
  while (taches.length) {
    const [[fermeture, plus], [cas, adresse, stock, reste]] = taches.shift();
    const p = await page({ l: 390, h: 844, url: "outils/revision.html" + adresse, attente: 1300, stock, db: (d) => { d["site/catalogue"] = organisation(plus); } });
    const texte = await p.locator("body").innerText(), vue = await p.locator("#rv-question").innerText({ timeout: 500 }).catch(() => "");
    dit(`${fermeture}, ${cas}`, !/sérum correspond/i.test(texte) && (cas === "séance partagée" ? /1 question · Physiologie/.test(texte) : reste ? vue.length > 5 : !vue) && !err(p).length, (vue || texte.replace(/\s+/g, " ")).slice(0, 90) + " " + err(p).join(" "));
    await p.context().close();
  }
}));
await fermer();
