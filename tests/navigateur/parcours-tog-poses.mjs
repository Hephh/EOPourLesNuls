/* T.O.G. : poses des 71 gestes 3D, mesurées sur tout le cycle (mains à portée, doigts et corps hors de la peau du patient et de la table ; épaules, coudes, avant-bras
   et poignets du patient comme du praticien dans les amplitudes humaines, bras du praticien sans effort, aucun bras du patient en l'air à côté de la table, aucun bras vrillé ni
   membre qui saute ; os mobilisé et flèches visibles dès l'ouverture). Geste refusé ici : `outils/tog/CLAUDE.md` ▸ « Bras au naturel », puis
   `node tests/tog-poses/regler.mjs mains <id>`, `vue <id>` et `fleches <id>`, puis regarder l'image. */
import { mesurer, pourChaque, scenes } from "../tog-poses/regler.mjs";
import { dit, fermer } from "./banc.mjs";

const LIMITES = { ecart: 16, doigts: 18, corps: 36, table: 10, poignet: 12, pronation: 100, bras: 3, effort: 8, vide: 2, vitesse: 450 };
const MINIMUM = { os: 25, fleche: 60 };
await pourChaque(scenes(), async (p, id) => {
  const m = await mesurer(p, id), trop = m && [...Object.keys(LIMITES).filter((k) => m[k] > LIMITES[k]), ...Object.keys(MINIMUM).filter((k) => !(m[k] >= MINIMUM[k])), ...(m.torsion ? ["torsion"] : [])];
  dit(`tog : pose de ${id}`, m && !trop.length && !p.erreurs.length, m ? trop.map((k) => `${k} ${m[k]}${k === "bras" ? ` (${m.forces})` : ""}`).join(", ") + p.erreurs.join(" | ") : "scène absente " + p.erreurs.join(" | "));
  p.erreurs.length = 0;
}, 2);
await fermer();
