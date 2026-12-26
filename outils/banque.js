/* Banque de questions commune à tous les modules (revision.js : « À revoir », erreurs, questions marquées, séances ; reviser.js : questions marquées).
   chargerQuestions([[outil, question]…]) : énoncés, propositions et corrections, sous une même forme, lus dans les données de chaque module.
   Nouveau module : ajouter ses fichiers à SOURCES (et à MODULES dans .github/index.js). Questions par chapitre sans charger les modules : index-banque.js. */
import { cleQ } from "./index-banque.js?v=b11130a5";
import * as C from "../compte.js?v=366c5938";

/** Outil : [variable globale, fichiers à lire dans l'ordre]. */
export const SOURCES = {
  "me-revision": ["CONTENT", "me-revision/content.js?v=b5606455", "me-revision/qcm.js?v=b107ab7d"],
  duodenum: ["DUODENUM", "duodenum/donnees.js?v=09f354dd"],
  estomac: ["ESTOMAC", "estomac/donnees.js?v=40da8740"],
  hematologie: ["HEMATO", "hematologie/donnees.js?v=582002c6", "hematologie/cas.js?v=84bb837b"],
  "physio-sn": ["PHYSIOSN", "physio-sn/donnees.js?v=0ab79f96", "physio-sn/annales.js?v=047cdb1f"],
  "anat-snc": ["ANATSNC", "anat-snc/donnees.js?v=07b18acf", "anat-snc/annales.js?v=1edbf326"],
  "anat-snc-p2": ["ANATSNC2", "anat-snc-p2/donnees.js?v=951986a0", "anat-snc-p2/annales.js?v=6bb7cfa5"],
  "physio-endoc": ["PHYSIOENDOC", "physio-endoc/donnees.js?v=31418cf5", "physio-endoc/annales.js?v=6a68f60d"],
  "anat-msq": ["ANATMSQ", "anat-msq/donnees.js?v=1f899be8", "anat-msq/muscles.js?v=74b0b3b9", "anat-msq/annales.js?v=1ddd5e5f"],
  "histoire-concept": ["HISTOIRE", "histoire-concept/donnees.js?v=3bca5d2c", "histoire-concept/annales.js?v=02735e44"],
  biophysique: ["BIOPHY", "biophysique/donnees.js?v=617722c6"],
  cranien: ["CRANIEN", "cranien/donnees.js?v=c0f07c67"],
};
const ICI = new URL("./", import.meta.url);

const scripts = new Map();
/** Script classique d'un module, chargé une seule fois ; false si le réseau manque (nouvel essai possible). */
function script(src) {
  if (!scripts.has(src)) scripts.set(src, new Promise((ok) => {
    const s = document.createElement("script");
    s.src = new URL(src, ICI).href;
    s.onload = () => ok(true);
    s.onerror = () => { scripts.delete(src); s.remove(); ok(false); };
    document.head.append(s);
  }));
  return scripts.get(src);
}
/** Données d'un module (variable globale), ou null. */
async function module(id) {
  const [globale, ...fichiers] = SOURCES[id];
  for (const f of fichiers) if (!(await script(f))) return null;
  return window[globale] || null;
}

/* Questions d'un module sous une même forme :
   { q, contexte, opts: [{ texte, bonne, pourquoi }], seul (une seule réponse), melange (propositions à mélanger), vf, ex, image, ch, chNom, source, outilNom, schema } */
function deMe(H, res, o) {
  const chs = Object.fromEntries((H.chapters || []).map((c) => [c.id, c.short || c.name]));
  for (const q of H.qcm || []) res.set(o + "|" + q.id, { q: q.q, opts: q.o.map(([texte, bonne, pourquoi]) => ({ texte, bonne: !!bonne, pourquoi: pourquoi || "" })), ex: q.ex || "", ch: q.ch, chNom: chs[q.ch] || "",
    source: q.src === "an" ? "Annale" + (q.ref ? " · " + q.ref.split(",")[0] : "") : q.src === "va" ? "Variante d'annale" : "Entraînement", outilNom: "Révision M.E." });
}
function deViscere(D, res, o) {
  // o[0] est la bonne réponse : propositions toujours mélangées
  for (const q of D.quiz || []) res.set(o + "|" + q.id, { q: q.q, opts: q.o.map((texte, k) => ({ texte, bonne: k === 0, pourquoi: "" })), seul: true, melange: true, ex: q.e || "", ch: q.ch, chNom: D.chapitres[q.ch] || "",
    source: q.g === "verif" ? "Point à vérifier" : "Entraînement", outilNom: D.titre });
}
function deModule(H, res, o) {
  for (const q of H.questions ? H.questions() : []) {
    const opts = q.o.map(([texte, bonne, pourquoi]) => ({ texte, bonne: !!bonne, pourquoi: pourquoi || "" })), vf = q.src === "props";
    const cas = q.cas ? (H.nomCas ? " · " + H.nomCas : o === "physio-sn" ? " · annale" : " · cas clinique") : "";
    res.set(o + "|" + q.id, { q: q.q, contexte: q.cas ? [q.cas.t, q.cas.sc].filter(Boolean).join(". ") : "", opts, vf, melange: !vf, seul: !q.multi && opts.filter((x) => x.bonne).length === 1,
      ex: [q.r && "Réponse attendue : " + q.r, q.e, q.m && "Mnémo : " + q.m].filter(Boolean).join("\n"), ch: q.ch, chNom: (H.courts || H.chapitres)[q.ch] || "",
      source: (vf ? "Exact ou non" : q.multi ? "QCM" : "Choix unique") + cas, outilNom: H.titre, schema: q.cas && q.cas.pl ? `${o}.html#annales/${q.cas.id}` : "" });
  }
}
/** Questions demandées, [[outil, question]…] → Map « outil|question ». Outil créé dans l'admin : contenu lu dans Firestore (ou sa copie sur l'appareil). */
export async function chargerQuestions(paires) {
  const res = new Map(), outils = [...new Set(paires.map((p) => p[0]))], cat = C.catalogueLocal() || { outils: {} };
  await Promise.all(outils.map(async (o) => {
    if (SOURCES[o]) {
      const H = await module(o);
      if (H) (o === "me-revision" ? deMe : H.quiz && !H.questions ? deViscere : deModule)(H, res, o);
    } else if (cat.outils?.[o]?.perso) {
      const d = await C.contenu(o);
      for (const q of d?.questions || []) res.set(o + "|" + cleQ(q.q), { q: q.q, opts: q.choix.map((texte, k) => ({ texte, bonne: q.bonnes.includes(k), pourquoi: "" })), ex: q.explication || "", image: q.image || "",
        ch: null, chNom: "", source: "QCM", outilNom: cat.outils[o].titre || "QCM" });
    }
  }));
  return res;
}
