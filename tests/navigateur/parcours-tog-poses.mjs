/* T.O.G. : poses des 71 gestes 3D, mesurées sur tout le cycle (mains à portée, doigts et corps hors de la peau du patient, poignets et avant-bras
   dans les amplitudes humaines, aucun bras vrillé ni membre qui saute ; os mobilisé et flèches visibles dès l'ouverture). Geste refusé ici :
   `node tests/tog-poses/regler.mjs mains <id>`, puis `vue <id>` et `fleches <id>`, puis regarder l'image. */
import { mesurer, pourChaque, scenes } from "../tog-poses/regler.mjs";
import { dit, fermer } from "./banc.mjs";

const LIMITES = { ecart: 16, doigts: 18, corps: 36, poignet: 12, pronation: 100, vitesse: 450 };
const MINIMUM = { os: 25, fleche: 60 };
await pourChaque(scenes(), async (p, id) => {
  const m = await mesurer(p, id), trop = m && [...Object.keys(LIMITES).filter((k) => m[k] > LIMITES[k]), ...Object.keys(MINIMUM).filter((k) => !(m[k] >= MINIMUM[k])), ...(m.torsion ? ["torsion"] : [])];
  dit(`tog : pose de ${id}`, m && !trop.length && !p.erreurs.length, m ? trop.map((k) => `${k} ${m[k]}`).join(", ") + p.erreurs.join(" | ") : "scène absente " + p.erreurs.join(" | "));
  p.erreurs.length = 0;
}, 2);
await fermer();
