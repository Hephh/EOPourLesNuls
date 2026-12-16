/* Anatomie du SNC : onglet « Jeux ». Script classique chargé avant app.js : window.creerJeux(o) → { vueJeux, correspond, caseProche, NERFS }.
   Schémas à légender sur les planches de schemas.js (H.planches) : Facile (étiquettes à placer : toucher une étiquette puis sa case,
   ou l'inverse), Moyen (sans étiquettes : toucher une case affiche son nom, puis Su ou Pas su), Difficile (écrire le nom ; réponse
   tolérante : accents, articles, petites fautes de frappe, autres noms de c.a) ; Repérer (un nom est donné : toucher sa case).
   Nerfs crâniens : numéros et noms, fonctions, origine apparente, ordre de I à XII, classements, tableau à compléter.
   Classer, Associer, Remettre dans l'ordre, Vrai ou faux (affirmations tirées des QCM du module), Trouver l'intrus.
   Données des jeux (H.jeux, ci-dessous) reprises des fiches du module (fiches.js) : toute retouche se vérifie contre les fiches.
   Meilleur résultat de chaque jeu dans l'état du module (S.j = { clé: { b: %, n: parties, d: date } }), synchronisé avec le compte ;
   Compte.noterActivite() à la fin de chaque partie. Rien ne dépend du survol ; sur un schéma, la case touchée est la plus proche du doigt
   (zone d'environ 50 px), et chaque case se commande aussi au clavier. */
(function () {
"use strict";
const H = window.ANATSNC;
if (!H) return;

/* ---------- données ---------- */
/* Les 12 paires crâniennes (fiche « Les 12 paires crâniennes » et « Origines apparentes ») */
const NERFS = [
  { r: "I", court: "Olfactif", type: "Sensoriel", fct: "Odorat", em: "Bulbe olfactif, sous le lobe frontal", z: 0 },
  { r: "II", court: "Optique", type: "Sensoriel", fct: "Vision", em: "Chiasma optique (diencéphale)", z: 0 },
  { r: "III", court: "Oculomoteur", syn: "oculomoteur commun", type: "Moteur", fct: "Presque tous les muscles de l'œil, releveur de la paupière, contraction de la pupille", em: "Fosse interpédonculaire (mésencéphale)", z: 1 },
  { r: "IV", court: "Trochléaire", syn: "pathétique", type: "Moteur", fct: "Muscle oblique supérieur de l'œil", em: "Face postérieure du mésencéphale", z: 1 },
  { r: "V", court: "Trijumeau", type: "Mixte", fct: "Sensibilité de la face (V1, V2, V3) et mastication", em: "Face antéro-latérale du pont", z: 2 },
  { r: "VI", court: "Abducens", syn: "oculomoteur externe", type: "Moteur", fct: "Muscle droit latéral : œil en dehors", em: "Sillon bulbo-pontique, près de la ligne médiane", z: 3 },
  { r: "VII", court: "Facial", syn: "et VII bis, intermédiaire", type: "Mixte", fct: "Mimique ; VII bis : goût des 2/3 antérieurs de la langue, larmes, glandes submandibulaire et sublinguale", em: "Sillon bulbo-pontique, en dehors du VI", z: 3 },
  { r: "VIII", court: "Vestibulo-cochléaire", syn: "acoustique", type: "Sensoriel", fct: "Audition (cochlée) et équilibre (vestibule)", em: "Sillon bulbo-pontique, en dehors du VII", z: 3 },
  { r: "IX", court: "Glosso-pharyngien", type: "Mixte", fct: "Goût du 1/3 postérieur de la langue, pharynx (déglutition), parotide", em: "Sillon rétro-olivaire, en haut", z: 4 },
  { r: "X", court: "Vague", syn: "pneumogastrique", type: "Mixte", fct: "Grand nerf parasympathique : cœur, poumons, tube digestif ; larynx (voix), pharynx", em: "Sillon rétro-olivaire, sous le IX", z: 4 },
  { r: "XI", court: "Accessoire", syn: "spinal", type: "Moteur", fct: "Sterno-cléido-mastoïdien et trapèze (cou)", em: "Sillon rétro-olivaire et moelle cervicale haute", z: 4 },
  { r: "XII", court: "Hypoglosse", syn: "grand hypoglosse", type: "Moteur", fct: "Muscles de la langue", em: "Sillon pré-olivaire, entre pyramide et olive", z: 4 }
];
const nomNerf = (n) => n.court + (n.syn ? " (" + n.syn + ")" : "");
const ETAGES = ["Cerveau (bulbe olfactif, chiasma)", "Mésencéphale", "Pont", "Sillon bulbo-pontique", "Bulbe, autour de l'olive"];

/* Classer : { id, ch, t, sous, cats, l: [[élément, n° de catégorie, précision?]] } */
const CLASSES = [
  { id: "nc-type", ch: "nerfs", nerf: 1, t: "Sensoriel, moteur ou mixte", sous: "Les douze nerfs crâniens", cats: ["Sensoriel", "Moteur", "Mixte"],
    l: NERFS.map((n) => [n.r + " · " + n.court, ["Sensoriel", "Moteur", "Mixte"].indexOf(n.type), n.fct]) },
  { id: "nc-em", ch: "nerfs", nerf: 1, t: "Étage d'émergence", sous: "Origine apparente des douze nerfs", cats: ETAGES, l: NERFS.map((n) => [n.r + " · " + n.court, n.z, n.em]) },
  { id: "vesicules", ch: "embryo", t: "Vésicule d'origine", sous: "De la structure à sa vésicule", cats: ["Télencéphale", "Diencéphale", "Mésencéphale", "Métencéphale", "Myélencéphale"],
    l: [["Cortex cérébral", 0], ["Noyau caudé", 0, "Noyau sous-cortical du télencéphale."], ["Putamen", 0, "D'origine télencéphalique."], ["Ventricules latéraux", 0, "Dans les hémisphères."], ["Corps calleux", 0, "Commissure entre les deux hémisphères."],
      ["Thalamus", 1], ["Hypothalamus", 1], ["Épiphyse", 1, "Épithalamus."], ["Troisième ventricule", 1, "Cavité médiane du diencéphale."],
      ["Pédoncules cérébraux", 2], ["Substance noire", 2, "Dans le pédoncule cérébral, au-dessus du pont."], ["Aqueduc du mésencéphale", 2],
      ["Pont", 3], ["Cervelet", 3], ["Bulbe rachidien", 4, "Moelle allongée."]] },
  { id: "sg-sb", ch: "noyaux", t: "Substance grise ou blanche", sous: "Corps cellulaires ou fibres", cats: ["Substance grise", "Substance blanche"],
    l: [["Cortex cérébral", 0], ["Thalamus", 0], ["Noyau caudé", 0], ["Putamen", 0], ["Claustrum", 0], ["Cornes de la moelle", 0, "Le H central de la moelle."],
      ["Corps calleux", 1, "Fibres commissurales."], ["Capsule interne", 1, "Fibres de projection."], ["Capsule externe", 1], ["Corona radiata", 1, "Fibres de projection."], ["Fornix", 1, "Faisceau de fibres."], ["Cordons de la moelle", 1, "Autour du H de substance grise."]] },
  { id: "snc-snp", ch: "bases", t: "SNC ou SNP", sous: "Organes et cellules gliales", cats: ["SNC", "SNP"],
    l: [["Encéphale", 0], ["Moelle épinière", 0], ["Oligodendrocyte", 0, "Myéline du SNC."], ["Astrocyte", 0, "Barrière hémato-encéphalique."], ["Microglie", 0], ["Épendymocyte", 0, "Interface avec le LCR."],
      ["Nerfs crâniens", 1], ["Nerfs rachidiens", 1], ["Ganglions spinaux", 1], ["Plexus", 1], ["Cellule de Schwann", 1, "Myéline du SNP."]] },
  { id: "lobes", ch: "lobes", t: "Lobe de la structure", sous: "Gyri, sillons et aires", cats: ["Frontal", "Pariétal", "Temporal", "Occipital"],
    l: [["Gyrus précentral (M1)", 0], ["Aire de Broca", 0, "Pars triangularis et opercularis de F3."], ["Sillon olfactif", 0, "Face orbitaire."], ["F3", 0, "Gyrus frontal inférieur."],
      ["Gyrus postcentral (S1)", 1], ["Aire gustative primaire (G1)", 1, "Lobe pariétal selon le cours."], ["Gyrus supramarginal", 1, "Partie de P2."], ["Précunéus", 1, "Face interne."],
      ["Aire auditive primaire (A1)", 2, "Bord supérieur de T1."], ["Gyrus parahippocampique (T5)", 2, "Partie antérieure : aire olfactive primaire (O1)."], ["T1", 2, "Gyrus temporal supérieur."],
      ["Scissure calcarine (V1)", 3, "Aire visuelle primaire sur ses berges."], ["Cunéus (O6)", 3, "Face interne."], ["Gyrus lingual (O5)", 3]] }
];

/* Remettre dans l'ordre : { id, ch, t, sens, l: [éléments dans l'ordre], pref?: préfixes affichés une fois placés } */
const ORDRES = [
  { id: "nerfs", ch: "nerfs", nerf: 1, t: "Nerfs crâniens", sens: "De I à XII", l: NERFS.map((n) => n.court), pref: NERFS.map((n) => n.r) },
  { id: "lcr", ch: "tronc", t: "Trajet du LCR", sens: "Des ventricules latéraux à la moelle", l: ["Ventricule latéral", "Foramen interventriculaire (Monro)", "Troisième ventricule", "Aqueduc du mésencéphale (Sylvius)", "Quatrième ventricule", "Canal central de la moelle"] },
  { id: "plancher", ch: "diencephale", t: "Plancher du V3", sens: "D'avant en arrière", l: ["Chiasma optique", "Tige pituitaire (infundibulum)", "Tubercules mamillaires", "Tegmentum du mésencéphale", "Abouchement de l'aqueduc"] },
  { id: "meninges", ch: "enveloppes", t: "Enveloppes du cerveau", sens: "De dehors en dedans", l: ["Peau du crâne", "Os du crâne", "Dure-mère", "Arachnoïde", "Espace sous-arachnoïdien (LCR)", "Pie-mère", "Cortex cérébral"] },
  { id: "insula", ch: "noyaux", t: "De l'insula au V3", sens: "De dehors en dedans, en coupe horizontale", l: ["Cortex de l'insula", "Capsule extrême", "Claustrum", "Capsule externe", "Putamen", "Pallidum", "Capsule interne (bras postérieur)", "Thalamus", "Troisième ventricule"] },
  { id: "vesicules", ch: "embryo", t: "Les cinq vésicules", sens: "De l'extrémité crâniale vers la moelle", l: ["Télencéphale", "Diencéphale", "Mésencéphale", "Métencéphale", "Myélencéphale"] },
  { id: "neurulation", ch: "embryo", t: "Neurulation", sens: "Dans l'ordre chronologique", l: ["Plaque neurale (16e jour)", "Gouttière neurale", "Tube neural (fin de la 3e semaine)", "Fermeture du neuropore antérieur (24e jour)", "Fermeture du neuropore postérieur (27e jour)"] },
  { id: "tronc", ch: "tronc", t: "Tronc cérébral", sens: "De haut en bas", l: ["Mésencéphale", "Pont", "Bulbe rachidien"] },
  { id: "capsule", ch: "noyaux", t: "Capsule interne", sens: "D'avant en arrière", l: ["Bras antérieur", "Genou", "Bras postérieur"] },
  { id: "sillon-bp", ch: "nerfs", nerf: 1, t: "Sillon bulbo-pontique", sens: "De dedans en dehors", l: ["Abducens (VI)", "Facial (VII)", "Vestibulo-cochléaire (VIII)"] }
];

/* Associer : { id, ch, t, l: [[gauche, droite]] } ; une partie prend 6 paires au hasard */
const PAIRES = [
  { id: "aires", ch: "lobes", t: "Aires primaires", sous: "Aire et emplacement", l: [["M1, motrice", "Gyrus précentral"], ["S1, somesthésique", "Gyrus postcentral"], ["V1, visuelle", "Berges de la scissure calcarine"], ["A1, auditive", "Bord supérieur de T1"], ["O1, olfactive", "Gyrus parahippocampique (T5)"], ["G1, gustative", "Lobe pariétal"]] },
  { id: "fonctions", ch: "lobes", t: "Fonctions", sous: "Région et rôle", l: [["Aire de Broca", "Articulation de la parole"], ["Aire de Wernicke", "Compréhension du langage"], ["Lobe occipital", "Vision"], ["Gyrus précentral", "Mouvement volontaire"], ["Lobe pariétal", "Proprioception, orientation"], ["Système limbique", "Émotions, mémoire, motivation"], ["Corps strié", "Initiation du mouvement, tonus"]] },
  { id: "derives", ch: "embryo", t: "Vésicules et dérivés", sous: "Vésicule et ce qu'elle donne", l: [["Télencéphale", "Hémisphères cérébraux"], ["Diencéphale", "Thalamus, hypothalamus"], ["Mésencéphale", "Pédoncules cérébraux"], ["Métencéphale", "Pont et cervelet"], ["Myélencéphale", "Bulbe rachidien"]] },
  { id: "cavites", ch: "tronc", t: "Cavités", sous: "Partie du SNC et sa cavité", l: [["Hémisphères cérébraux", "Ventricules latéraux"], ["Diencéphale", "Troisième ventricule"], ["Mésencéphale", "Aqueduc cérébral"], ["Entre tronc cérébral et cervelet", "Quatrième ventricule"], ["Moelle épinière", "Canal central"]] },
  { id: "sillons", ch: "cerveau", t: "Sillons", sous: "Sillon et sa place", l: [["Sillon central (Rolando)", "Entre lobes frontal et pariétal"], ["Sillon latéral (Sylvius)", "Au-dessus du lobe temporal"], ["Sillon pariéto-occipital", "Entre lobes pariétal et occipital"], ["Scissure calcarine", "Face interne du lobe occipital"], ["Sillon cingulaire", "Suit le corps calleux"], ["Sillon interpariétal", "Sépare P1 et P2"]] },
  { id: "gyri", ch: "lobes", t: "Gyri numérotés", sous: "Numéro et nom", l: [["F3", "Gyrus frontal inférieur"], ["T1", "Gyrus temporal supérieur"], ["T5", "Gyrus parahippocampique"], ["P1", "Gyrus pariétal supérieur"], ["P2", "Gyrus pariétal inférieur"], ["O6", "Cunéus"], ["O5", "Gyrus lingual"], ["O4", "Gyrus fusiforme"]] },
  { id: "glie", ch: "bases", t: "Cellules gliales", sous: "Cellule et rôle", l: [["Oligodendrocyte", "Myéline du SNC"], ["Cellule de Schwann", "Myéline du SNP"], ["Astrocyte", "Barrière hémato-encéphalique"], ["Microglie", "Phagocytose"], ["Épendymocyte", "Interface avec le LCR"]] },
  { id: "capsule", ch: "noyaux", t: "Capsule interne", sous: "Segment et ses voisins", l: [["Bras antérieur", "Entre tête du noyau caudé et noyau lenticulaire"], ["Genou", "Au niveau du foramen interventriculaire"], ["Bras postérieur", "Entre thalamus et noyau lenticulaire"]] },
  { id: "nc-num", ch: "nerfs", nerf: 1, t: "Numéros et noms", sous: "Six nerfs au hasard", l: NERFS.map((n) => [n.r, nomNerf(n)]) },
  { id: "nc-fct", ch: "nerfs", nerf: 1, t: "Nerfs et fonctions", sous: "Six nerfs au hasard", l: NERFS.map((n) => [n.r + " · " + n.court, n.fct]) }
];

/* Trouver l'intrus : [consigne, chapitre, [éléments], n° de l'intrus, explication] */
const INTRUS = [
  ["Ganglions de la base (noyaux gris centraux)", "noyaux", ["Noyau caudé", "Putamen", "Claustrum", "Thalamus"], 3, "Le thalamus appartient au diencéphale ; les trois autres sont des noyaux sous-corticaux du télencéphale."],
  ["Méninges", "enveloppes", ["Dure-mère", "Arachnoïde", "Pie-mère", "Épendyme"], 3, "L'épendyme tapisse les cavités (ventricules, canal central) ; ce n'est pas une méninge."],
  ["Étages du tronc cérébral", "tronc", ["Mésencéphale", "Pont", "Bulbe rachidien", "Thalamus"], 3, "Le thalamus est diencéphalique : il est au-dessus du tronc cérébral."],
  ["Nerfs de la mobilité de l'œil", "nerfs", ["III", "IV", "VI", "V"], 3, "Le V donne la sensibilité de l'œil (V1), pas sa mobilité : DL6 OS4, le reste 3."],
  ["Nerfs crâniens sensoriels", "nerfs", ["I", "II", "VIII", "VII"], 3, "Le VII est mixte (mimique, goût des 2/3 antérieurs de la langue) ; I, II et VIII sont sensoriels."],
  ["Cellules gliales du SNC", "bases", ["Astrocyte", "Oligodendrocyte", "Microglie", "Cellule de Schwann"], 3, "La cellule de Schwann appartient au SNP."],
  ["Os de la base du crâne", "enveloppes", ["Ethmoïde", "Sphénoïde", "Occipital", "Pariétal"], 3, "Les pariétaux appartiennent exclusivement à la voûte."],
  ["Diencéphale", "diencephale", ["Thalamus", "Hypothalamus", "Épiphyse", "Pont"], 3, "Le pont dérive du métencéphale."],
  ["Système limbique", "lobes", ["Gyrus cingulaire", "Hippocampe", "Fornix", "Insula"], 3, "L'insula est un lobe au fond du sillon latéral, hors du système limbique."],
  ["Cavités du système ventriculaire", "tronc", ["Ventricule latéral", "Troisième ventricule", "Quatrième ventricule", "Sinus sagittal supérieur"], 3, "Le sinus sagittal supérieur est un sinus veineux de la dure-mère."],
  ["Dérivés du rhombencéphale", "embryo", ["Pont", "Cervelet", "Bulbe rachidien", "Pédoncules cérébraux"], 3, "Les pédoncules cérébraux sont mésencéphaliques."],
  ["Émergences au sillon bulbo-pontique", "nerfs", ["VI", "VII", "VIII", "V"], 3, "Le V émerge de la face antéro-latérale du pont."],
  ["Visibles sur la face latérale du cerveau", "lobes", ["Lobe frontal", "Lobe pariétal", "Lobe occipital", "Insula"], 3, "L'insula n'apparaît qu'en écartant les berges du sillon latéral."],
  ["Noyau lenticulaire", "noyaux", ["Putamen", "Pallidum externe", "Pallidum interne", "Noyau caudé"], 3, "Noyau lenticulaire = putamen + pallidum ; le noyau caudé s'y ajoute pour former le corps strié."]
];

H.jeux = { NERFS, CLASSES, ORDRES, PAIRES, INTRUS };

/* ---------- moteur ---------- */
window.creerJeux = function (o) {
const { $, esc, pl, shuf, toast, vibrer, sansAccent, S, save, vu } = o;
const P = H.planches;
const animOk = () => document.documentElement.dataset.anim !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
let G = null; // partie en cours
/* clavier du téléphone : la planche collée en haut rétrécit à la hauteur visible (--vvh) et le champ reste à l'écran */
if (window.visualViewport && !window.__vvJeux) {
  window.__vvJeux = 1;
  const vv = window.visualViewport;
  vv.addEventListener("resize", () => {
    document.documentElement.style.setProperty("--vvh", vv.height + "px");
    const a = document.activeElement;
    if (a && a.closest && a.closest(".jx-saisie")) requestAnimationFrame(() => {
      const bas = vv.offsetTop + vv.height - 12, f = a.closest(".jx-saisie").getBoundingClientRect();
      if (f.bottom > bas) scrollBy(0, Math.min(f.bottom - bas, f.top - vv.offsetTop - 60));
    });
  });
}
let niveau = "f";
try { const n = localStorage.getItem("anat-snc-niveau"); if (/^[fmd]$/.test(n || "")) niveau = n; } catch (e) {}
const NIV = { f: "Facile", m: "Moyen", d: "Difficile" };
const AIDE_NIV = { f: "Étiquettes à placer : toucher une étiquette, puis sa case (ou l'inverse).", m: "Sans étiquettes : toucher une case affiche son nom, puis indiquer Su ou Pas su.", d: "Écrire le nom de chaque case ; accents, articles et petites fautes de frappe tolérés." };

/* réponse écrite : la cible dont un nom correspond le mieux (nom exact, faute de frappe, nom contenu dans la réponse) ; ex aequo = ambigu */
const VIDES = /\b(le|la|les|l|du|de|des|d|un|une|et|au|aux|en)\b/g;
/* abréviations courantes des copies : « bras ant », « corne post », « lat. »… */
const ABREV = { ant: "anterieur", post: "posterieur", sup: "superieur", inf: "inferieur", lat: "lateral", med: "medial", ext: "externe", int: "interne" };
const norm = (s) => sansAccent(s).replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, " ").replace(VIDES, " ").replace(/\b(ant|post|sup|inf|lat|med|ext|int)\b/g, (a) => ABREV[a]).replace(/\s+/g, " ").trim();
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
const FORMES = new WeakMap();
function formesDe(c) {
  if (!FORMES.has(c)) {
    const n = c.n, l = [n, n.replace(/\s*\([^)]*\)/g, ""), ...(n.match(/\(([^)]*)\)/g) || []).map((x) => x.slice(1, -1)), ...(c.a || [])];
    FORMES.set(c, [...new Set(l.map(norm).filter(Boolean))]);
  }
  return FORMES.get(c);
}
function score(x, f) {
  if (x === f) return 3000 + f.length;
  const tol = f.length >= 10 ? 2 : f.length >= 5 ? 1 : 0;
  if (tol) { const d = lev(x, f); if (d <= tol) return 2000 + f.length - d; }
  if (f.length >= 4 && (" " + x + " ").includes(" " + f + " ")) return 1000 + f.length;
  return 0;
}
function meilleure(t, cibles, seul) {
  const x = norm(t);
  if (!x) return -1;
  let b = 0, ids = [];
  cibles.forEach((c, i) => {
    if (seul && !seul.includes(i)) return;
    const s = Math.max(0, ...formesDe(c).map((f) => score(x, f)));
    if (s > b) { b = s; ids = [i]; } else if (s && s === b) ids.push(i);
  });
  return ids.length === 1 ? ids[0] : -1;
}
const correspond = (t, cibles, i, seul) => meilleure(t, cibles, seul) === i;

/* case d'une planche la plus proche du point touché (case ou point visé), dans un rayon d'environ 26 unités du schéma */
function caseProche(svg, e, p, ok) {
  const m = svg.getScreenCTM && svg.getScreenCTM();
  if (!m || !e.clientX && !e.clientY) return -1;
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  let best = -1, dmin = Infinity;
  p.cibles.forEach((c, i) => {
    if (ok && !ok(i)) return;
    const d = Math.min(Math.hypot(pt.x - c.c[0], pt.y - c.c[1]), 1.4 * Math.hypot(pt.x - c.p[0], pt.y - c.p[1]));
    if (d < dmin) { dmin = d; best = i; }
  });
  return dmin <= 26 ? best : -1;
}

/* résultats */
function noter(k, pct) {
  const e = S.j[k] || { b: 0, n: 0, d: "" };
  e.b = Math.max(e.b, Math.round(pct)); e.n++; e.d = new Date().toLocaleDateString("sv-SE");
  S.j[k] = e;
  save();
  try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  return e.b;
}
const meilleur = (k) => (S.j[k] ? S.j[k].b : null);
const badge = (k) => (meilleur(k) != null ? `<span class="jx-best" title="Meilleur résultat">${meilleur(k)} %</span>` : "");

/* ---------- menu ---------- */
function vueJeux(arg) {
  const h = $("v-jeux");
  if (arg && arg[0] === "pl" && P[arg[1]] && vu(P[arg[1]].ch)) {
    history.replaceState(null, "", "#jeux");
    legender(arg[1], niveau);
    return;
  }
  if (G) { rendre(); return; }
  h.innerHTML = menu();
  if (arg && arg[0] === "nerfs" && $("jx-nerfs")) $("jx-nerfs").scrollIntoView({ block: "start" });
}
const carte = (act, data, titre, sous, k) => `<button type="button" class="jx-c" data-act="${act}"${data}><span><b>${titre}</b><small>${sous}</small></span>${k ? badge(k) : ""}</button>`;
function menu() {
  const pls = Object.values(P).filter((p) => vu(p.ch));
  const n = Object.values(S.j).reduce((s, e) => s + (e.n || 0), 0);
  const memo = ((H.fiches.nerfs && H.fiches.nerfs.blocs.find((b) => b.id === "nc-tableau")) || { n: [] }).n.filter((x) => x[0] === "memo");
  const cl = CLASSES.filter((c) => !c.nerf && vu(c.ch)), pa = PAIRES.filter((c) => !c.nerf && vu(c.ch)), or = ORDRES.filter((c) => !c.nerf && vu(c.ch));
  return `<div class="fhead"><h2>Jeux</h2><p>${n ? pl(n, "partie jouée", "parties jouées") : "Meilleur résultat gardé pour chaque jeu"}</p></div>
  <section class="jx-sec" id="jx-schemas" aria-labelledby="jx-t1"><div class="jx-sec-t"><h3 id="jx-t1">Schémas à légender</h3>
    <div class="seg" role="group" aria-label="Niveau">${Object.entries(NIV).map(([k, t]) => `<button type="button" data-act="j-niv" data-v="${k}" aria-pressed="${niveau === k}">${t}</button>`).join("")}</div></div>
    <p class="sub">${AIDE_NIV[niveau]}</p>
    <ul class="jx-pls">${pls.map((p) => `<li id="jx-pl-${p.id}"><button type="button" class="jx-pl" data-act="j-leg" data-id="${p.id}"><span class="jx-mini" aria-hidden="true"><img src="${p.img[0]}" alt="" loading="lazy" decoding="async"></span><span class="jx-pl-t"><b>${esc(p.t)}</b><small>${pl(p.cibles.length, "repère")}${(p.an || []).length ? " · tombé en annale" : ""}</small></span>${badge("leg-" + niveau + ":" + p.id)}</button><button type="button" class="btn btn-sm jx-rep" data-act="j-rep" data-id="${p.id}" aria-label="Repérer : ${esc(p.t)}">Repérer${meilleur("rep:" + p.id) != null ? `<small>${meilleur("rep:" + p.id)} %</small>` : ""}</button></li>`).join("")}</ul>
    <div class="btns"><button class="btn" type="button" data-act="j-rep-tout">Repérer sur tous les schémas : 12 questions${meilleur("rep:tout") != null ? " · " + meilleur("rep:tout") + " %" : ""}</button></div>
    <p class="fig-cr jx-credits">Illustrations : ${Object.values(H.credits || {}).map((c) => `<a href="${c.u}" target="_blank" rel="noopener">${esc(c.n)}</a> (licence <a href="${c.lu}" target="_blank" rel="noopener">${esc(c.l)}</a>)`).join(", ")} ; légendes d'origine retirées, repères ajoutés.</p></section>
  ${vu("nerfs") ? `<section class="jx-sec" id="jx-nerfs" aria-labelledby="jx-t2"><h3 id="jx-t2">Nerfs crâniens</h3><p class="sub">Numéro, nom, fonction et origine apparente des douze paires.</p>
    ${memo.length ? `<div class="notes jx-memo">${memo.map(([, t]) => `<p class="nt memo"><b>Mnémo</b><span>${t}</span></p>`).join("")}</div>` : ""}
    <div class="jx-cs">${carte("j-qz", ' data-v="nc-num"', "Numéros et noms", "VII ? Hypoglosse ? 12 questions", "nc-num")}${carte("j-qz", ' data-v="nc-fct"', "Fonctions", "De la fonction au nerf, 12 questions", "nc-fct")}${carte("j-qz", ' data-v="nc-em"', "Origine apparente", "Où émerge chaque nerf, 12 questions", "nc-em")}${carte("j-ord", ' data-v="nerfs"', "Dans l'ordre", "Les noms, de I à XII", "ord:nerfs")}${carte("j-cl", ' data-v="nc-type"', "Sensoriel, moteur ou mixte", "Classer les douze nerfs", "cl:nc-type")}${carte("j-cl", ' data-v="nc-em"', "Étage d'émergence", "Cerveau, mésencéphale, pont, bulbe", "cl:nc-em")}${carte("j-as", ' data-v="nc-fct"', "Nerfs et fonctions", "Associer six paires", "as:nc-fct")}${carte("j-ord", ' data-v="sillon-bp"', "Sillon bulbo-pontique", "De dedans en dehors", "ord:sillon-bp")}${carte("j-tab", "", "Tableau à compléter", "Révéler case par case : nom, type, fonction, origine", "")}${P.nerfs ? carte("j-leg", ' data-id="nerfs"', "Schéma : origine apparente", NIV[niveau] + ", base de l'encéphale", "leg-" + niveau + ":nerfs") : ""}</div></section>` : ""}
  ${cl.length ? `<section class="jx-sec" aria-labelledby="jx-t3"><h3 id="jx-t3">Classer</h3><div class="jx-cs">${cl.map((c) => carte("j-cl", ` data-v="${c.id}"`, esc(c.t), esc(c.sous), "cl:" + c.id)).join("")}</div></section>` : ""}
  ${pa.length ? `<section class="jx-sec" aria-labelledby="jx-t4"><h3 id="jx-t4">Associer</h3><div class="jx-cs">${pa.map((c) => carte("j-as", ` data-v="${c.id}"`, esc(c.t), esc(c.sous), "as:" + c.id)).join("")}</div></section>` : ""}
  ${or.length ? `<section class="jx-sec" aria-labelledby="jx-t5"><h3 id="jx-t5">Remettre dans l'ordre</h3><div class="jx-cs">${or.map((c) => carte("j-ord", ` data-v="${c.id}"`, esc(c.t), esc(c.sens), "ord:" + c.id)).join("")}</div></section>` : ""}
  <section class="jx-sec" aria-labelledby="jx-t6"><h3 id="jx-t6">Vrai ou faux, intrus</h3><div class="jx-cs">${carte("j-qz", ' data-v="vf"', "Vrai ou faux", "12 affirmations tirées des QCM du module", "vf")}${carte("j-qz", ' data-v="intrus"', "Trouver l'intrus", "8 séries de quatre", "intrus")}</div></section>`;
}

/* ---------- partie : en-tête, fin ---------- */
function tete(titre, sous, prog) {
  return `<div class="jx-tete"><button class="ib" type="button" data-act="j-quitter" aria-label="Retour aux jeux"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="jx-tt"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</div><span class="jx-prog" id="jx-prog">${prog || ""}</span></div>`;
}
/* fin de partie : résultat noté une seule fois (la fin peut être redessinée) ; o = { titre, big, note, autres } */
function fin(bons, total, k, o) {
  if (G.finHtml) return G.finHtml;
  o = o || {};
  const pct = total ? (100 * bons) / total : 0, b = noter(k, pct);
  G.fini = true;
  G.finHtml = `<div class="jx-fin" role="status"><h3>${o.titre || "Partie terminée"}</h3><p class="big">${o.big || `${bons}<small> / ${total}</small>`}</p><p class="sub">${o.note ? o.note + " " : ""}${Math.round(pct)} % · meilleur résultat : ${b} %</p><div class="btns"><button class="btn btn-primary" type="button" data-act="j-rejouer">Rejouer</button>${o.autres || ""}<button class="btn" type="button" data-act="j-quitter">Autres jeux</button></div></div>`;
  return G.finHtml;
}
function rendre() {
  const h = $("v-jeux");
  if (!G) { h.innerHTML = menu(); return; }
  h.innerHTML = `<div class="jx-jeu">${({ leg: corpsLeg, rep: corpsRep, qz: corpsQz, ord: corpsOrd, cl: corpsCl, as: corpsAs, tab: corpsTab })[G.k]()}</div>`;
  apresRendu();
}
function apresRendu() {
  const sv = document.querySelector("#v-jeux .pl-svg");
  if (sv) sv.querySelectorAll(".pl-c").forEach((g, k) => { if (g.classList.contains("pl-off")) return; g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", "Case " + (g.textContent.trim() || k + 1)); });
}
const svgJeu = () => document.querySelector("#v-jeux .pl-svg");
function msg(t) { const m = $("jx-msg"); if (m) m.innerHTML = t; }
function flash(i, cl) {
  const sv = svgJeu(); if (!sv) return;
  sv.querySelectorAll(`[data-i="${i}"]`).forEach((g) => { g.classList.remove(cl); g.getBoundingClientRect(); g.classList.add(cl); setTimeout(() => g.classList.remove(cl), cl === "indice" ? 2400 : 700); });
}
const credit = (p) => { const cr = p.cr; return !cr ? "" : `<small class="fig-cr">${cr.u ? `Illustration : <a href="${cr.u}" target="_blank" rel="noopener">${esc(cr.n)}</a>` : "Schéma : " + esc(cr.n)}${cr.l ? `, licence <a href="${cr.lu}" target="_blank" rel="noopener">${esc(cr.l)}</a>` : ""}${cr.m ? ", " + esc(cr.m) : ""}</small>`; };

/* ---------- schémas à légender ---------- */
function legender(id, niv) {
  const p = P[id], rang = H.ordrePlanche(id);
  G = { k: "leg", niv, id, p, rang, etat: {}, sel: null, cas: null, essais: {}, premier: 0, err: 0, pool: shuf(p.cibles.map((_, i) => i)), pos: 0, cour: null, dernier: null, saisies: {} };
  rendre();
  if (niv === "d") { const s = $("jx-saisie"); if (s && matchMedia("(pointer: fine)").matches) s.focus({ preventScroll: true }); }
}
const numDe = (p, rang) => (i) => (p.sym ? p.sym[i] : String(rang.indexOf(i) + 1));
const nom = (i) => esc(G.p.cibles[i].n);
function classeLeg(i) {
  const e = G.etat[i];
  if (G.niv === "f") return e === "ok" ? "ok" : G.cas === i ? "sel" : "";
  if (G.niv === "m") return (e === "s" ? "ok" : e === "p" ? "ko" : e === "r" ? "rev" : "") + (G.cour === i ? " on" : "");
  return (e === "ok" ? "ok" : e === "ko" ? "ko" : "") + (!G.fini && G.rang[G.pos] === i ? " cour on" : "");
}
function corpsLeg() {
  const p = G.p, num = numDe(p, G.rang), n = p.cibles.length;
  const fig = `<div class="jx-fig">${H.svgPlanche(p.id, { classe: classeLeg, num })}</div>`;
  return tete(esc(p.t), NIV[G.niv], progLeg()) + `<div class="jx-zone">${fig}<div class="jx-panneau"><p class="jx-msg" id="jx-msg" aria-live="polite">${msgLeg()}</p>${G.niv === "f" ? poolHtml() : G.niv === "m" ? revHtml() : formHtml() + retourHtml()}<div id="jx-fin">${G.fini ? finLeg() : ""}</div></div></div>${listeLeg(num, n)}${credit(p)}`;
}
function progLeg() {
  const n = G.p.cibles.length, e = Object.values(G.etat);
  if (G.niv === "f") return e.filter((x) => x === "ok").length + " / " + n;
  if (G.niv === "m") return e.filter((x) => x === "s" || x === "p").length + " / " + n;
  return Math.min(G.pos, n) + " / " + n;
}
function msgLeg() {
  if (G.fini) return "Schéma complet.";
  if (G.niv === "f") return G.sel != null ? `« ${nom(G.sel)} » : toucher sa case.` : G.cas != null ? `Case ${numDe(G.p, G.rang)(G.cas)} : choisir son étiquette.` : "Toucher une étiquette, puis sa case.";
  if (G.niv === "m") return G.cour == null ? "Toucher une case pour afficher son nom." : "";
  return "";
}
const poolHtml = () => `<div class="jx-pool" id="jx-pool" role="group" aria-label="Étiquettes">${G.pool.filter((i) => G.etat[i] !== "ok").map((i) => `<button type="button" class="jx-et" data-act="j-et" data-i="${i}" aria-pressed="${G.sel === i}">${nom(i)}</button>`).join("")}</div>`;
function revHtml() {
  const i = G.cour, num = numDe(G.p, G.rang);
  const e = i == null ? "" : G.etat[i];
  return `<div class="jx-rev" id="jx-rev">${i == null ? "" : `<p class="jx-rev-n"><span class="pl-n">${esc(num(i))}</span><b>${nom(i)}</b></p><div class="juge2"><button class="btn" type="button" data-act="j-juge" data-v="p" aria-pressed="${e === "p"}">Pas su</button><button class="btn" type="button" data-act="j-juge" data-v="s" aria-pressed="${e === "s"}">Su</button></div>`}</div>
    <div class="btns jx-petits"><button class="lienbtn" type="button" data-act="j-tout-voir">Tout révéler</button><button class="lienbtn" type="button" data-act="j-rejouer">Tout masquer</button></div>`;
}
/* niveau difficile : un seul champ, gardé d'une case à l'autre (le clavier du téléphone reste ouvert) */
function formHtml() {
  if (G.fini) return "";
  return `<form class="jx-saisie" id="jx-form" autocomplete="off"><label for="jx-saisie">Case ${esc(numDe(G.p, G.rang)(G.rang[G.pos]))}</label><div class="jx-saisie-l"><input id="jx-saisie" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="Nom de la structure"><button class="btn btn-primary" type="submit">Valider</button></div><button class="lienbtn" type="button" data-act="j-passer">Passer cette case</button></form>`;
}
function retourHtml() {
  const d = G.dernier, num = numDe(G.p, G.rang);
  if (!d) return `<p class="jx-ret" id="jx-ret" aria-live="polite"></p>`;
  const ok = G.etat[d.i] === "ok", t = d.t.trim();
  return `<p class="jx-ret ${ok ? "oui" : "non"}" id="jx-ret" aria-live="polite">Case ${esc(num(d.i))} : ${ok ? `juste, <b>${nom(d.i)}</b>.` : `${t ? `« ${esc(t)} », ` : ""}réponse : <b>${nom(d.i)}</b>.${t ? ` <button class="lienbtn" type="button" data-act="j-accepter">Compter juste</button>` : ""}`}</p>`;
}
function listeLeg(num, n) {
  const visible = (i) => (G.niv === "f" ? G.etat[i] === "ok" : G.niv === "m" ? !!G.etat[i] : !!G.etat[i]);
  return `<ol class="pl-leg jx-leg" id="jx-liste" aria-label="Légende">${G.rang.map((i) => `<li class="${G.etat[i] === "ok" || G.etat[i] === "s" ? "oui" : G.etat[i] === "ko" || G.etat[i] === "p" ? "non" : ""}"><button type="button" class="pl-li" data-act="j-li" data-i="${i}"${G.niv === "d" ? " disabled" : ""}><span class="pl-n">${esc(num(i))}</span><span class="pl-nom">${visible(i) ? nom(i) + (G.niv === "d" && G.saisies && G.saisies[i] && G.etat[i] === "ko" ? ` <small>(« ${esc(G.saisies[i])} »)</small>` : "") : `<span class="jx-voile" aria-label="Masqué"></span>`}</span></button></li>`).join("")}</ol>`;
}
/* mise à jour sans redessiner l'image */
function majLeg() {
  const sv = svgJeu();
  if (sv) sv.querySelectorAll(".pl-c, .pl-l").forEach((g) => { const i = +g.dataset.i; const base = g.classList.contains("pl-c") ? "pl-c" : "pl-l"; g.setAttribute("class", base + " " + classeLeg(i)); });
  const num = numDe(G.p, G.rang);
  $("jx-prog").textContent = progLeg();
  msg(msgLeg());
  const l = $("jx-liste"); if (l) l.outerHTML = listeLeg(num, G.p.cibles.length);
  if (G.niv === "f") { const z = $("jx-pool"); if (z) z.outerHTML = poolHtml(); }
  else if (G.niv === "m") { const z = $("jx-rev"); if (z) z.parentElement.querySelector(".jx-petits").remove(); if (z) z.outerHTML = revHtml(); }
  const z = $("jx-fin");
  if (G.fini && z && !z.firstChild) { z.innerHTML = finLeg(); z.scrollIntoView({ block: "nearest", behavior: animOk() ? "smooth" : "auto" }); }
}
function finLeg() {
  const n = G.p.cibles.length, k = "leg-" + G.niv + ":" + G.id;
  const bons = G.niv === "f" ? G.premier : Object.values(G.etat).filter((x) => x === (G.niv === "m" ? "s" : "ok")).length;
  const autres = G.niv === "f" ? `<button class="btn" type="button" data-act="j-niveau" data-v="m">Niveau moyen</button>` : G.niv === "m" ? `<button class="btn" type="button" data-act="j-niveau" data-v="d">Niveau difficile</button>` : "";
  return fin(bons, n, k, { titre: G.niv === "m" ? "Schéma revu" : "Schéma complet", note: G.niv === "f" ? "Placées du premier coup." : G.niv === "m" ? "Sues." : "Justes.", autres });
}
/* actions des schémas */
function toucherLeg(i) {
  if (G.fini && G.niv !== "m") return;
  if (G.niv === "f") {
    if (G.etat[i] === "ok") { msg(`Case ${esc(numDe(G.p, G.rang)(i))} : ${nom(i)}.`); return; }
    if (G.sel != null) { poser(G.sel, i); return; }
    G.cas = G.cas === i ? null : i;
    majLeg();
  } else if (G.niv === "m") {
    if (!G.etat[i]) G.etat[i] = "r";
    G.cour = i;
    majLeg();
  }
}
function etiquette(e) {
  if (G.cas != null) { poser(e, G.cas); return; }
  G.sel = G.sel === e ? null : e;
  majLeg();
}
function poser(e, i) {
  G.essais[e] = (G.essais[e] || 0) + 1;
  const num = numDe(G.p, G.rang);
  if (e === i) {
    G.etat[i] = "ok"; if (G.essais[e] === 1) G.premier++;
    G.sel = G.cas = null;
    vibrer(true);
    if (Object.keys(G.etat).length === G.p.cibles.length) G.fini = true;
    majLeg();
    if (!G.fini) msg(`Juste : case ${esc(num(i))}, ${nom(i)}.`);
    flash(i, "pulse");
  } else {
    G.err++;
    vibrer(false);
    G.cas = null; G.sel = e;
    majLeg();
    flash(i, "faux");
    msg(`Pas la case ${esc(num(i))}.${G.essais[e] >= 2 ? " Indice : la case qui clignote." : ""}`);
    if (G.essais[e] >= 2) flash(e, "indice");
  }
}
function juger(v) {
  if (G.cour == null) return;
  G.etat[G.cour] = v;
  const reste = G.rang.filter((i) => G.etat[i] !== "s" && G.etat[i] !== "p");
  G.cour = null;
  if (!reste.length) G.fini = true;
  majLeg();
  if (!G.fini) msg(`Encore ${pl(reste.length, "case")}. Toucher une case pour afficher son nom.`);
}
function valider(passer) {
  const inp = $("jx-saisie");
  if (!inp || G.fini) return;
  const t = passer ? "" : inp.value;
  if (!passer && !t.trim()) { inp.focus(); return; }
  const i = G.rang[G.pos], ok = !passer && correspond(t, G.p.cibles, i);
  G.etat[i] = ok ? "ok" : "ko";
  G.saisies[i] = t;
  G.dernier = { i, t };
  G.pos++;
  vibrer(ok);
  if (G.pos >= G.rang.length) { G.fini = true; $("jx-form").remove(); }
  else { $("jx-form").querySelector("label").textContent = "Case " + numDe(G.p, G.rang)(G.rang[G.pos]); inp.value = ""; }
  $("jx-ret").outerHTML = retourHtml();
  majLeg();
}
function accepter() {
  const d = G.dernier;
  if (!d || G.etat[d.i] === "ok") return;
  G.etat[d.i] = "ok";
  $("jx-ret").outerHTML = retourHtml();
  if (G.finHtml) { G.finHtml = ""; const z = $("jx-fin"); if (z) z.innerHTML = ""; }
  majLeg();
}

/* ---------- repérer ---------- */
function reperer(id) {
  const items = id ? shuf(P[id].cibles.map((_, i) => [id, i])) : shuf(Object.values(P).filter((p) => vu(p.ch)).flatMap((p) => p.cibles.map((_, i) => [p.id, i]))).slice(0, 12);
  G = { k: "rep", tout: !id, items, n: 0, ok: 0, essai: 0, res: null, jeton: 0 };
  rendre();
}
function classeRep(i) {
  const [, c] = G.items[G.n], r = G.res;
  return r && i === c ? (G.essai ? "rev on" : "ok on") : "";
}
function corpsRep() {
  if (G.n >= G.items.length) return tete(G.tout ? "Repérer : tous les schémas" : "Repérer : " + esc(P[G.items[0][0]].t), "", G.items.length + " / " + G.items.length) + fin(G.ok, G.items.length, "rep:" + (G.tout ? "tout" : G.items[0][0]));
  const [pid, c] = G.items[G.n], p = P[pid];
  return tete(G.tout ? "Repérer : tous les schémas" : "Repérer", esc(p.t), (G.n + 1) + " / " + G.items.length)
    + `<p class="jx-cible" id="jx-cible">Toucher : <b>${esc(p.cibles[c].n)}</b></p><div class="jx-zone"><div class="jx-fig">${H.svgPlanche(pid, { classe: classeRep, num: () => "" })}</div><div class="jx-panneau"><p class="jx-msg" id="jx-msg" aria-live="polite">${G.res === "ok" ? "Juste." : G.res === "vu" ? "Réponse : la case en couleur." : G.essai ? "Pas celle-ci : un autre essai." : ""}</p><div class="btns" id="jx-suite">${G.res ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < G.items.length ? "Suivante" : "Voir le résultat"}</button>` : ""}</div></div></div><div id="jx-cr">${credit(p)}</div>`;
}
function toucherRep(i) {
  if (G.res || G.n >= G.items.length) return;
  const [, c] = G.items[G.n];
  if (i === c) {
    if (!G.essai) G.ok++;
    G.res = "ok"; vibrer(true);
    rendreRep();
    const j = ++G.jeton;
    setTimeout(() => { if (G && G.k === "rep" && G.jeton === j && G.res === "ok") suivantRep(); }, 900);
  } else {
    G.essai++; vibrer(false);
    if (G.essai >= 2) G.res = "vu";
    rendreRep();
    flash(i, "faux");
  }
}
function rendreRep() {
  const sv = svgJeu();
  if (sv) sv.querySelectorAll(".pl-c, .pl-l").forEach((g) => { const base = g.classList.contains("pl-c") ? "pl-c" : "pl-l"; g.setAttribute("class", base + " " + classeRep(+g.dataset.i)); });
  const [pid, c] = G.items[G.n];
  msg(G.res === "ok" ? `Juste : ${esc(P[pid].cibles[c].n)}.` : G.res === "vu" ? `Réponse : la case en couleur.` : "Pas celle-ci : un autre essai.");
  $("jx-suite").innerHTML = G.res ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < G.items.length ? "Suivante" : "Voir le résultat"}</button>` : "";
}
function suivantRep() {
  const avant = G.items[G.n][0];
  G.n++; G.essai = 0; G.res = null; G.jeton++;
  if (G.n < G.items.length && G.items[G.n][0] === avant) {
    const [pid, c] = G.items[G.n];
    $("jx-cible").innerHTML = `Toucher : <b>${esc(P[pid].cibles[c].n)}</b>`;
    $("jx-cr").innerHTML = credit(P[pid]);
    $("jx-prog").textContent = (G.n + 1) + " / " + G.items.length;
    rendreRep(); msg(""); $("jx-suite").innerHTML = "";
  } else { rendre(); if (G.n >= G.items.length) scrollTo({ top: 0 }); }
}

/* ---------- questions (nerfs, vrai ou faux, intrus) ---------- */
const QZ = {
  "nc-num": ["Numéros et noms", () => shuf(NERFS).map((n) => {
    const opts = shuf([n, ...shuf(NERFS.filter((x) => x !== n)).slice(0, 3)]);
    return Math.random() < 0.5
      ? { ctx: "Nom du nerf", q: "Nerf " + n.r, o: opts.map(nomNerf), b: opts.indexOf(n), e: `${n.r} : ${nomNerf(n)}. ${n.type}.` }
      : { ctx: "Numéro du nerf", q: "Nerf " + nomNerf(n).replace(/^./, (c) => c.toLowerCase()), o: opts.map((x) => x.r), b: opts.indexOf(n), e: `${nomNerf(n)} : ${n.r}.`, court: 1 };
  })],
  "nc-fct": ["Fonctions", () => shuf(NERFS).map((n) => {
    const opts = shuf([n, ...shuf(NERFS.filter((x) => x !== n)).slice(0, 3)]);
    return { ctx: "Quel nerf ?", q: n.fct, o: opts.map((x) => x.r + " · " + x.court), b: opts.indexOf(n), e: `${n.r}, ${nomNerf(n)} : nerf ${n.type.toLowerCase()}.` };
  })],
  "nc-em": ["Origine apparente", () => shuf(NERFS).map((n) => {
    const autres = shuf([...new Set(NERFS.filter((x) => x !== n).map((x) => x.em))]).slice(0, 3), opts = shuf([n.em, ...autres]);
    return { ctx: "Origine apparente", q: "Nerf " + n.r + " : " + n.court.toLowerCase(), o: opts, b: opts.indexOf(n.em), e: `${n.r} : ${n.em}.` };
  })],
  vf: ["Vrai ou faux", () => {
    const l = [...H.qcm, ...H.cas.filter((c) => c.mq).map((c) => ({ ch: c.ch, q: c.mq.q, o: c.mq.o }))].filter((q) => vu(q.ch) && /:\s*$/.test(q.q))
      .flatMap((q) => q.o.filter((x) => !/^(aucune|toutes|tous|les deux)\b/i.test(x[0]) && x[0].length < 140).map((x) => ({ ctx: q.q, q: x[0], v: !!x[1], e: x[2] || "" })));
    const v = shuf(l.filter((x) => x.v)).slice(0, 6), f = shuf(l.filter((x) => !x.v)).slice(0, 12 - Math.min(6, v.length));
    return shuf([...v, ...f]).map((x) => ({ ctx: x.ctx, q: x.q, o: ["Vrai", "Faux"], b: x.v ? 0 : 1, e: (x.v ? "Vrai." : "Faux.") + (x.e ? " " + x.e : ""), vf: 1 }));
  }],
  intrus: ["Trouver l'intrus", () => shuf(INTRUS.filter((x) => vu(x[1]))).slice(0, 8).map(([t, , l, k, e]) => {
    const opts = shuf(l);
    return { ctx: "Trouver l'intrus", q: t, o: opts, b: opts.indexOf(l[k]), e };
  })]
};
function quiz(id) {
  const [t, f] = QZ[id];
  G = { k: "qz", id, t, items: f(), n: 0, ok: 0, rep: null };
  if (!G.items.length) { G = null; toast("Aucune question disponible"); rendre(); return; }
  rendre();
}
function corpsQz() {
  const N = G.items.length;
  if (G.n >= N) return tete(G.t, "", N + " / " + N) + fin(G.ok, N, G.id);
  const it = G.items[G.n], r = G.rep;
  const opts = it.o.map((x, k) => `<button class="opt${r == null ? "" : k === it.b ? " juste" : k === r ? " fausse" : " terne"}" type="button" data-act="j-opt" data-k="${k}"${r == null ? "" : " disabled"}><span class="k">${it.vf ? (k ? "F" : "V") : "ABCD"[k]}</span><span>${esc(x)}</span></button>`).join("");
  return tete(G.t, "", (G.n + 1) + " / " + N) + `<div class="jx-qz"><p class="etiq"><b>${esc(it.ctx)}</b></p><h3 class="qtxt">${esc(it.q)}</h3><div class="opts${it.court ? " jx-opts-c" : ""}${it.vf ? " jx-vf" : ""}">${opts}</div>
    ${r == null ? "" : `<div class="fb ${r === it.b ? "bien" : "mal"}" aria-live="polite"><b>${r === it.b ? "Juste" : "Faux"}</b><p data-lex>${esc(it.e)}</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Suivante" : "Voir le résultat"}</button></div>`}</div>`;
}

/* ---------- remettre dans l'ordre ---------- */
function ordre(id) {
  const set = ORDRES.find((x) => x.id === id);
  G = { k: "ord", set, reste: shuf(set.l.map((_, i) => i)), fait: [], err: 0 };
  if (set.l.length > 2) while (G.reste.every((v, i) => v === i)) G.reste = shuf(G.reste);
  rendre();
}
function corpsOrd() {
  const s = G.set, n = s.l.length, f = G.fait.length >= n;
  return tete(esc(s.t), esc(s.sens), G.fait.length + " / " + n) + `<p class="sub jx-consigne">Toucher les éléments dans l'ordre : ${esc(s.sens.replace(/^./, (c) => c.toLowerCase()))}.</p>
    <ol class="jx-ord" id="jx-ord">${s.l.map((x, i) => `<li class="${i < G.fait.length ? "oui" : ""}">${i < G.fait.length ? (s.pref ? `<span class="pl-n">${s.pref[i]}</span>` : "") + esc(x) : `<span class="jx-voile" aria-label="À trouver"></span>`}</li>`).join("")}</ol>
    <p class="jx-msg" id="jx-msg" aria-live="polite"></p>
    ${f ? fin(n, n + G.err, "ord:" + s.id, { titre: "Ordre complet", big: G.err ? pl(G.err, "erreur") : "Sans erreur" }) : `<div class="jx-pool" role="group" aria-label="Éléments à placer">${G.reste.filter((i) => !G.fait.includes(i)).map((i) => `<button type="button" class="jx-et" data-act="j-ord-et" data-i="${i}">${esc(s.l[i])}</button>`).join("")}</div>`}`;
}
function placerOrd(i, b) {
  if (i === G.fait.length) {
    G.fait.push(i); vibrer(true);
    rendre();
    msg(G.fait.length < G.set.l.length ? "Juste." : "");
  } else {
    G.err++; vibrer(false);
    b.classList.remove("faux"); void b.offsetWidth; b.classList.add("faux");
    msg(`Pas encore : élément suivant à trouver (${G.fait.length + 1}).`);
  }
}

/* ---------- classer ---------- */
function classer(id) {
  const set = CLASSES.find((x) => x.id === id);
  G = { k: "cl", set, ordre: shuf(set.l.map((_, i) => i)), n: 0, ok: 0, rep: null, bacs: set.cats.map(() => []) };
  rendre();
}
function corpsCl() {
  const s = G.set, N = s.l.length;
  if (G.n >= N) return tete(esc(s.t), "", N + " / " + N) + fin(G.ok, N, "cl:" + s.id) + bacs();
  const [t, c, pr] = s.l[G.ordre[G.n]], r = G.rep;
  return tete(esc(s.t), esc(s.sous), (G.n + 1) + " / " + N) + `<div class="jx-cl"><p class="jx-item">${esc(t)}</p>
    <div class="jx-cats${s.cats.length > 3 ? " n" + s.cats.length : ""}" role="group" aria-label="Catégories">${s.cats.map((x, k) => `<button type="button" class="btn jx-cat${r == null ? "" : k === c ? " juste" : k === r ? " fausse" : ""}" data-act="j-cat" data-k="${k}"${r == null ? "" : " disabled"}>${esc(x)}</button>`).join("")}</div>
    ${r == null ? `<p class="jx-msg" id="jx-msg" aria-live="polite"></p>` : `<div class="fb ${r === c ? "bien" : "mal"}" aria-live="polite"><b>${r === c ? "Juste" : "Faux"}</b><p>${esc(t)} : ${esc(s.cats[c])}.${pr ? " " + esc(pr) : ""}</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Suivant" : "Voir le résultat"}</button></div>`}</div>${bacs()}`;
}
const bacs = () => (G.bacs.some((b) => b.length) ? `<div class="jx-bacs">${G.set.cats.map((x, k) => `<div class="jx-bac"><b>${esc(x)}</b><p>${G.bacs[k].map((t) => esc(t)).join(", ") || "…"}</p></div>`).join("")}</div>` : "");

/* ---------- associer ---------- */
function associer(id) {
  const set = PAIRES.find((x) => x.id === id), l = shuf(set.l).slice(0, 6);
  G = { k: "as", set, l, g: shuf(l.map((_, i) => i)), d: shuf(l.map((_, i) => i)), sg: null, sd: null, fait: [], err: 0 };
  rendre();
}
function corpsAs() {
  const s = G.set, n = G.l.length, f = G.fait.length >= n;
  const col = (cote, ordre) => `<div class="jx-col" role="group" aria-label="${cote === "g" ? "Colonne de gauche" : "Colonne de droite"}">${ordre.map((i) => { const ok = G.fait.includes(i), sel = (cote === "g" ? G.sg : G.sd) === i; return `<button type="button" class="jx-as${ok ? " juste" : ""}" data-act="j-as-${cote}" data-i="${i}" aria-pressed="${sel}"${ok ? " disabled" : ""}>${esc(G.l[i][cote === "g" ? 0 : 1])}</button>`; }).join("")}</div>`;
  return tete(esc(s.t), esc(s.sous), G.fait.length + " / " + n) + (f ? fin(n, n + G.err, "as:" + s.id, { titre: "Associations terminées", big: G.err ? pl(G.err, "erreur") : "Sans erreur" }) : `<p class="sub jx-consigne">Toucher un élément de chaque colonne pour les associer.</p>`)
    + `<div class="jx-2col">${col("g", G.g)}${col("d", G.d)}</div><p class="jx-msg" id="jx-msg" aria-live="polite"></p>`;
}
function choisirAs(cote, i) {
  if (cote === "g") G.sg = G.sg === i ? null : i; else G.sd = G.sd === i ? null : i;
  if (G.sg != null && G.sd != null) {
    const a = G.sg, b = G.sd;
    G.sg = G.sd = null;
    if (a === b) { G.fait.push(a); vibrer(true); rendre(); msg(G.fait.length < G.l.length ? `Juste : ${esc(G.l[a][0])}, ${esc(G.l[a][1])}.` : ""); return; }
    G.err++; vibrer(false);
    rendre();
    document.querySelectorAll(`#v-jeux .jx-as[data-act="j-as-g"][data-i="${a}"], #v-jeux .jx-as[data-act="j-as-d"][data-i="${b}"]`).forEach((x) => { x.classList.add("faux"); setTimeout(() => x.classList.remove("faux"), 700); });
    msg("Ces deux éléments ne vont pas ensemble.");
    return;
  }
  document.querySelectorAll("#v-jeux .jx-as").forEach((x) => x.setAttribute("aria-pressed", String((x.dataset.act === "j-as-g" ? G.sg : G.sd) === +x.dataset.i)));
}

/* ---------- tableau des nerfs à compléter ---------- */
const COLS = [["nom", "Nom"], ["type", "Type"], ["fct", "Fonction"], ["em", "Origine apparente"]];
function tableau() { G = { k: "tab", vu: new Set() }; rendre(); }
function corpsTab() {
  const val = (n, c) => (c === "nom" ? nomNerf(n) : n[c]);
  return tete("Nerfs crâniens : tableau à compléter", "Toucher une case pour la révéler", G.vu.size + " / " + NERFS.length * COLS.length)
    + `<div class="btns jx-tab-b">${COLS.map(([c, t]) => `<button class="btn btn-sm" type="button" data-act="j-tab-col" data-c="${c}">Colonne ${t.toLowerCase()}</button>`).join("")}<button class="btn btn-sm" type="button" data-act="j-tab-rien">Tout masquer</button></div>
    <div class="jx-nfs">${NERFS.filter(() => vu("nerfs")).map((n) => `<div class="jx-nf"><span class="jx-nf-r">${n.r}</span><dl>${COLS.map(([c, t]) => { const k = n.r + ":" + c, v = G.vu.has(k); return `<div><dt>${t}</dt><dd>${v ? `<span data-lex>${esc(val(n, c))}</span>` : `<button type="button" class="jx-cache" data-act="j-tab-c" data-k="${k}" aria-label="${t} du nerf ${n.r} : révéler">Afficher</button>`}</dd></div>`; }).join("")}</dl></div>`).join("")}</div>`;
}

/* ---------- actions ---------- */
function relancer() {
  if (!G) return;
  const k = G.k;
  if (k === "leg") legender(G.id, G.niv);
  else if (k === "rep") reperer(G.tout ? null : G.items[0][0]);
  else if (k === "qz") quiz(G.id);
  else if (k === "ord") ordre(G.set.id);
  else if (k === "cl") classer(G.set.id);
  else if (k === "as") associer(G.set.id);
  else if (k === "tab") tableau();
  scrollTo({ top: 0 });
}
document.addEventListener("click", (e) => {
  if (!e.target.closest || !e.target.closest("#v-jeux")) return;
  const b = e.target.closest("[data-act]");
  if (!b) {
    /* toucher sur un schéma : case la plus proche */
    const sv = e.target.closest(".pl-svg");
    if (!sv || !G) return;
    if (G.k === "leg") { const i = caseProche(sv, e, G.p); if (i >= 0) toucherLeg(i); }
    else if (G.k === "rep" && G.n < G.items.length) { const i = caseProche(sv, e, P[G.items[G.n][0]]); if (i >= 0) toucherRep(i); }
    return;
  }
  const act = b.dataset.act;
  if (!/^j-/.test(act)) return;
  if (act === "j-niv") { niveau = b.dataset.v; try { localStorage.setItem("anat-snc-niveau", niveau); } catch (x) {} const y = scrollY; rendre(); scrollTo({ top: y }); return; }
  if (act === "j-leg") { legender(b.dataset.id, niveau); scrollTo({ top: 0 }); return; }
  if (act === "j-rep") { reperer(b.dataset.id); scrollTo({ top: 0 }); return; }
  if (act === "j-rep-tout") { reperer(null); scrollTo({ top: 0 }); return; }
  if (act === "j-qz") { quiz(b.dataset.v); scrollTo({ top: 0 }); return; }
  if (act === "j-ord") { ordre(b.dataset.v); scrollTo({ top: 0 }); return; }
  if (act === "j-cl") { classer(b.dataset.v); scrollTo({ top: 0 }); return; }
  if (act === "j-as") { associer(b.dataset.v); scrollTo({ top: 0 }); return; }
  if (act === "j-tab") { tableau(); scrollTo({ top: 0 }); return; }
  if (!G) return;
  if (act === "j-quitter") { G = null; rendre(); scrollTo({ top: 0 }); }
  else if (act === "j-rejouer") relancer();
  else if (act === "j-niveau") { niveau = b.dataset.v; try { localStorage.setItem("anat-snc-niveau", niveau); } catch (x) {} legender(G.id, niveau); scrollTo({ top: 0 }); }
  else if (act === "j-et") etiquette(+b.dataset.i);
  else if (act === "j-li") toucherLeg(+b.dataset.i);
  else if (act === "j-juge") juger(b.dataset.v);
  else if (act === "j-tout-voir") { G.rang.forEach((i) => { if (!G.etat[i]) G.etat[i] = "r"; }); G.cour = null; majLeg(); msg("Toutes les légendes sont affichées. « Tout masquer » pour recommencer."); }
  else if (act === "j-passer") valider(true);
  else if (act === "j-accepter") accepter();
  else if (act === "j-suivant") {
    if (G.k === "rep") suivantRep();
    else if (G.k === "qz" || G.k === "cl") { G.n++; G.rep = null; rendre(); scrollTo({ top: 0 }); }
  }
  else if (act === "j-opt" && G.k === "qz" && G.rep == null) { const k = +b.dataset.k, it = G.items[G.n]; G.rep = k; if (k === it.b) G.ok++; vibrer(k === it.b); rendre(); const fb = document.querySelector("#v-jeux .fb"); if (fb) fb.scrollIntoView({ block: "nearest", behavior: animOk() ? "smooth" : "auto" }); }
  else if (act === "j-ord-et" && G.k === "ord") placerOrd(+b.dataset.i, b);
  else if (act === "j-cat" && G.k === "cl" && G.rep == null) { const k = +b.dataset.k, [t, c] = G.set.l[G.ordre[G.n]]; G.rep = k; if (k === c) G.ok++; G.bacs[c].push(t); vibrer(k === c); rendre(); const fb = document.querySelector("#v-jeux .fb"); if (fb) fb.scrollIntoView({ block: "nearest", behavior: animOk() ? "smooth" : "auto" }); }
  else if (act === "j-as-g" || act === "j-as-d") choisirAs(act.slice(-1), +b.dataset.i);
  else if (act === "j-tab-c") { G.vu.add(b.dataset.k); rendreTab(); }
  else if (act === "j-tab-col") { NERFS.forEach((n) => G.vu.add(n.r + ":" + b.dataset.c)); rendreTab(); }
  else if (act === "j-tab-rien") { G.vu.clear(); rendreTab(); }
});
function rendreTab() { const y = scrollY; rendre(); scrollTo({ top: y }); }
document.addEventListener("submit", (e) => { if (e.target.id === "jx-form") { e.preventDefault(); valider(false); } });
document.addEventListener("keydown", (e) => {
  const g = e.target.closest && e.target.closest("#v-jeux .pl-c");
  if (!g || (e.key !== "Enter" && e.key !== " ") || !G) return;
  e.preventDefault();
  if (G.k === "leg") toucherLeg(+g.dataset.i); else if (G.k === "rep") toucherRep(+g.dataset.i);
});

return { vueJeux, correspond, caseProche, NERFS, nomNerf, enCours: () => !!G };
};
})();
