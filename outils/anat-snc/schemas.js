/* Anatomie du SNC : planches à légender. Illustrations publiées sous licence libre et schémas du cours (accord de l'enseignant, 07/12/2026) ; aucun dessin
   anatomique fait pour ce site : Servier Medical Art (CC BY-SA 3.0), Patrick J. Lynch (CC BY 2.5),
   Blausen Medical (CC BY 3.0), légendes d'origine retirées. Chaque point visé a été vérifié sur l'image agrandie ;
   toute retouche d'une cible : refaire ce contrôle.
   H.planches[id] = { t: titre, ch: chapitre, cr: crédit, sym: symboles des cases (sinon 1, 2, 3…), an: annales liées,
   src: origine dans le cours, l: légende, w, h: cadre (viewBox), img: [fichier depuis outils/, x, y, largeur, hauteur],
   cibles: [{ n: nom, a: autres réponses acceptées, p: [x, y] point visé, c: [x, y] case }] }.
   H.svgPlanche(id, o) dessine l'image, les traits et les cases, numérotées dans l'ordre de lecture (H.ordrePlanche :
   colonne de gauche de haut en bas, puis colonne de droite ; o.num(i) : autre texte de case, o.classe(i) : classe en plus du trait et de la case) ;
   chaque planche est aussi un schéma de fiche (H.schemas[id]) et un jeu (jeux.js : légender, repérer). Style : section 10 de style.css. */
(function () {
"use strict";
const H = window.ANATSNC;
if (!H) return;

const SERVIER = { n: "Servier Medical Art", u: "https://smart.servier.com/", l: "CC BY-SA 3.0", lu: "https://creativecommons.org/licenses/by-sa/3.0/deed.fr", m: "légendes ajoutées" };
const LYNCH = { n: "Patrick J. Lynch (Wikimedia Commons)", u: "https://commons.wikimedia.org/wiki/File:Brain_human_normal_inferior_view_with_labels_en.svg", l: "CC BY 2.5", lu: "https://creativecommons.org/licenses/by/2.5/deed.fr", m: "légendes d'origine retirées, repères ajoutés" };
const BLAUSEN = { n: "Blausen Medical (Wikimedia Commons)", u: "https://commons.wikimedia.org/wiki/File:Blausen_0896_Ventricles_Brain.png", l: "CC BY 3.0", lu: "https://creativecommons.org/licenses/by/3.0/deed.fr", m: "recadrage, légendes d'origine retirées, repères ajoutés" };
/* schémas du cours et des sujets du CC, publiés avec l'accord de l'enseignant (07/12/2026) : lettres d'origine effacées, cases ajoutées */
const COURS = { n: "cours d'anatomie du SNC de M. Tibessart (EOP)", m: "reproduit avec l'accord de l'enseignant, lettres remplacées par des cases" };
H.credits = { SERVIER, LYNCH, BLAUSEN, COURS };

const PL = (H.planches = {});
const planche = (id, o) => { PL[id] = Object.assign({ id }, o); };
H.svgPlanche = function (id, o) {
  const p = PL[id], r = p.r || 10.5;
  o = o || {};
  const rang = H.ordrePlanche(id), sym = (i) => (o.num ? o.num(i) : p.sym ? p.sym[i] : String(rang.indexOf(i) + 1));
  const [f, x, y, w, h] = p.img;
  const image = `<image href="${f}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  const traits = p.cibles.map((c, i) => `<g class="pl-l${o.classe ? " " + o.classe(i) : ""}" data-i="${i}"><path class="pl-tr" d="M${c.c[0]},${c.c[1]} L${c.p[0]},${c.p[1]}"/><circle class="pl-pt" cx="${c.p[0]}" cy="${c.p[1]}" r="2.3"/></g>`).join("");
  const cases = p.cibles.map((c, i) => `<g class="pl-c${o.classe ? " " + o.classe(i) : ""}" data-i="${i}" transform="translate(${c.c[0]} ${c.c[1]})"><circle r="${r}"/><text y="3.9">${sym(i)}</text></g>`).join("");
  return `<svg class="pl-svg" viewBox="0 0 ${p.w} ${p.h}" role="img" aria-label="${p.t}">${image}<g class="pl-rep">${traits}${cases}</g></svg>`;
};
/* numéros des cases dans l'ordre de lecture : colonne de gauche de haut en bas, puis colonne de droite */
H.ordrePlanche = (id) => { const p = PL[id]; return p.cibles.map((c, i) => i).sort((a, b) => { const A = p.cibles[a].c, B = p.cibles[b].c; return (A[0] > p.w / 2) - (B[0] > p.w / 2) || A[1] - B[1]; }); };

planche("coupe-h", { t: "Coupe horizontale du cerveau", ch: "noyaux", cr: SERVIER, an: ["s1q1"], src: "Sujet 1, question 1 ; schéma d'entraînement 2",
  l: "Coupe horizontale (transversale) passant par les noyaux gris centraux, face antérieure en haut. Au CC, le plan de coupe est aussi à nommer.",
  w: 358, h: 352.0, img: ["anat-snc/img/coupe-horizontale.webp", 48, 8, 262, 336.0],
  cibles: [
    { n: "Ventricule latéral : corne frontale", a: ["corne frontale", "corne antérieure", "ventricule latéral"], p: [200.8, 106.2], c: [334, 106.2] },
    { n: "Thalamus", p: [157.2, 204.5], c: [24, 209.8] },
    { n: "Troisième ventricule (V3)", a: ["V3", "troisième ventricule", "3e ventricule"], p: [179.0, 208.6], c: [24, 234.8] },
    { n: "Ventricule latéral : corne occipitale", a: ["corne occipitale", "corne postérieure", "carrefour"], p: [228.1, 242.2], c: [334, 253.5] },
    { n: "Tête du noyau caudé", a: ["tête du noyau caudé", "noyau caudé"], p: [142.2, 125.4], c: [24, 125.4] },
    { n: "Putamen", p: [240.4, 144.5], c: [334, 144.5] },
    { n: "Pallidum (globus pallidus)", a: ["pallidum", "globus pallidus", "pâle"], p: [218.6, 179.9], c: [334, 179.9] },
    { n: "Capsule interne : bras postérieur", a: ["capsule interne", "bras postérieur"], p: [146.8, 184.8], c: [24, 184.8] },
    { n: "Queue du noyau caudé", a: ["queue du noyau caudé", "queue"], p: [239.3, 228.5], c: [334, 228.5] }] });

planche("capsule", { t: "Capsule interne et noyaux gris centraux", ch: "noyaux", cr: SERVIER, src: "Schéma d'entraînement 5",
  l: "Même coupe : la capsule interne dessine un V ouvert en dehors (bras antérieur, genou, bras postérieur), entre noyau caudé et thalamus en dedans et noyau lenticulaire en dehors.",
  w: 358, h: 352.0, img: ["anat-snc/img/coupe-horizontale.webp", 48, 8, 262, 336.0],
  cibles: [
    { n: "Cortex cérébral", a: ["cortex", "substance grise", "écorce"], p: [72.6, 164.1], c: [24, 184.5] },
    { n: "Noyau caudé (tête)", a: ["noyau caudé", "caudé"], p: [209.0, 122.6], c: [334, 122.6] },
    { n: "Noyau lenticulaire", a: ["noyau lenticulaire", "lenticulaire"], p: [129.9, 171.7], c: [24, 209.5] },
    { n: "Thalamus", p: [200.8, 204.5], c: [334, 204.5] },
    { n: "Capsule interne : bras antérieur", a: ["bras antérieur"], p: [218.3, 134.9], c: [334, 147.6] },
    { n: "Capsule interne : genou", a: ["genou"], p: [151.7, 159.5], c: [24, 159.5] },
    { n: "Capsule interne : bras postérieur", a: ["bras postérieur"], p: [146.8, 184.8], c: [24, 234.5] }] });

planche("ventricules", { t: "Ventricules cérébraux (vue latérale)", ch: "tronc", cr: BLAUSEN, an: ["s2q2"], src: "Sujet 1, question 2 ; sujet 2, question 2",
  l: "Système ventriculaire vu de profil, face antérieure à gauche : ventricules latéraux, foramen interventriculaire, V3, aqueduc, V4, canal central.",
  w: 388, h: 319.7, img: ["anat-snc/img/ventricules.webp", 48, 8, 300, 303.7],
  cibles: [
    { n: "Corne frontale du ventricule latéral", a: ["corne frontale", "corne antérieure"], p: [123.9, 141.4], c: [24, 141.4] },
    { n: "Corps du ventricule latéral", a: ["corps", "ventricule latéral"], p: [188.3, 118.4], c: [373.8, 37.9] },
    { n: "Corne occipitale du ventricule latéral", a: ["corne occipitale", "corne postérieure"], p: [278.1, 140.5], c: [319.5, 149.7] },
    { n: "Corne temporale du ventricule latéral", a: ["corne temporale", "corne inférieure"], p: [179.1, 200.3], c: [24, 200.3] },
    { n: "Foramen interventriculaire (de Monro)", a: ["foramen interventriculaire", "monro", "trou de monro"], p: [160.7, 145.1], c: [373.8, 73.2] },
    { n: "Troisième ventricule (V3)", a: ["V3", "troisième ventricule", "3e ventricule"], p: [187.0, 148.8], c: [373.8, 121.2] },
    { n: "Aqueduc cérébral (de Sylvius)", a: ["aqueduc", "sylvius"], p: [229.3, 190.2], c: [373.8, 160.7] },
    { n: "Quatrième ventricule (V4)", a: ["V4", "quatrième ventricule", "4e ventricule"], p: [234.8, 222.0], c: [373.8, 201.2] },
    { n: "Canal central (de l'épendyme)", a: ["canal central", "canal de l'épendyme", "épendyme"], p: [235.3, 275.3], c: [373.8, 236.2] }] });

planche("sagittal", { t: "Coupe sagittale médiane de l'encéphale", ch: "cerveau", cr: SERVIER, src: "Schéma d'entraînement 7",
  l: "Coupe sagittale médiane, face antérieure à droite : télencéphale, diencéphale, tronc cérébral et cervelet.",
  w: 382, h: 275.0, img: ["physio-sn/img/encephale-sagittal.webp", 48, 8, 286, 259.0],
  cibles: [
    { n: "Cortex cérébral", a: ["cortex", "substance grise"], p: [154.1, 39.8], c: [24, 39.8] },
    { n: "Corps calleux", p: [206.9, 83.5], c: [358, 83.5] },
    { n: "Fornix (trigone)", a: ["fornix", "trigone"], p: [210.7, 107.1], c: [358, 108.5] },
    { n: "Thalamus", p: [183.1, 116.8], c: [24, 116.8] },
    { n: "Hypothalamus", p: [205.3, 144.6], c: [358, 144.6] },
    { n: "Chiasma optique", a: ["chiasma"], p: [224.0, 156.6], c: [358, 169.6] },
    { n: "Hypophyse", a: ["hypophyse", "glande pituitaire"], p: [223.6, 173.2], c: [358, 194.6] },
    { n: "Mésencéphale (pédoncules cérébraux)", a: ["mésencéphale", "pédoncule"], p: [194.2, 157.4], c: [24, 157.4] },
    { n: "Pont (protubérance annulaire)", a: ["pont", "protubérance", "métencéphale"], p: [191.0, 186.0], c: [358, 219.6] },
    { n: "Bulbe rachidien (moelle allongée)", a: ["bulbe", "moelle allongée", "myélencéphale"], p: [178.3, 222.5], c: [24, 222.5] },
    { n: "Moelle épinière", a: ["moelle épinière", "moelle"], p: [174.3, 255.1], c: [24, 255.1] },
    { n: "Cervelet", p: [133.0, 191.5], c: [24, 191.5] }] });

planche("lobes", { t: "Lobes du cerveau (face latérale)", ch: "lobes", cr: SERVIER, src: "Cours 2 ; sujet 2, question 7",
  l: "Hémisphère droit vu de profil, face antérieure à droite : lobes et grands sillons de la face latérale.",
  w: 386, h: 217.8, img: ["anat-snc/img/lobes.webp", 48, 8, 290, 201.8],
  cibles: [
    { n: "Lobe frontal", a: ["frontal"], p: [268.4, 83.4], c: [362, 83.4] },
    { n: "Lobe pariétal", a: ["pariétal"], p: [158.2, 42.8], c: [24, 42.8] },
    { n: "Lobe occipital", a: ["occipital"], p: [82.8, 95.0], c: [24, 95.0] },
    { n: "Lobe temporal", a: ["temporal"], p: [187.2, 136.8], c: [24, 136.8] },
    { n: "Sillon central (scissure de Rolando)", a: ["sillon central", "rolando", "scissure centrale"], p: [208.7, 37.0], c: [362, 37.0] },
    { n: "Sillon latéral (scissure de Sylvius)", a: ["sillon latéral", "sylvius", "scissure latérale"], p: [244.0, 114.7], c: [362, 114.7] },
    { n: "Cervelet", p: [100.2, 165.8], c: [24, 165.8] },
    { n: "Tronc cérébral", a: ["tronc cérébral", "tronc"], p: [166.9, 183.2], c: [24, 190.8] }] });

planche("nerfs", { t: "Nerfs crâniens : origine apparente", ch: "nerfs", cr: LYNCH, sym: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"], src: "Schéma d'entraînement 9",
  l: "Base de l'encéphale, face antérieure en haut : origine apparente des douze paires crâniennes. Le IV sort de la face postérieure du tronc cérébral et contourne le pédoncule.",
  w: 382, h: 356.8, img: ["anat-snc/img/base-cerveau.webp", 48, 8, 286, 340.8],
  cibles: [
    { n: "Nerf olfactif (I)", a: ["olfactif", "I"], p: [176.5, 65.8], c: [24, 65.8] },
    { n: "Nerf optique (II)", a: ["optique", "II"], p: [214.2, 118.7], c: [358, 118.7] },
    { n: "Nerf oculomoteur (III)", a: ["oculomoteur commun", "oculomoteur", "moteur oculaire commun", "III"], p: [166.8, 145.7], c: [24, 145.7] },
    { n: "Nerf trochléaire (IV)", a: ["trochléaire", "pathétique", "IV"], p: [165.1, 159.9], c: [24, 170.7] },
    { n: "Nerf trijumeau (V)", a: ["trijumeau", "V"], p: [249.2, 165.8], c: [358, 165.8] },
    { n: "Nerf abducens (VI)", a: ["abducens", "oculomoteur externe", "moteur oculaire externe", "VI"], p: [166.3, 196.9], c: [24, 196.9] },
    { n: "Nerf facial (VII)", a: ["facial", "VII"], p: [237.7, 201.4], c: [358, 201.4] },
    { n: "Nerf vestibulo-cochléaire (VIII)", a: ["vestibulo-cochléaire", "cochléo-vestibulaire", "auditif", "acoustique", "stato-acoustique", "VIII"], p: [140.4, 209.9], c: [24, 221.9] },
    { n: "Nerf glosso-pharyngien (IX)", a: ["glosso-pharyngien", "glossopharyngien", "IX"], p: [236.6, 225.4], c: [358, 226.4] },
    { n: "Nerf vague (X)", a: ["vague", "pneumogastrique", "X"], p: [237.0, 233.7], c: [358, 251.4] },
    { n: "Nerf accessoire (XI)", a: ["accessoire", "spinal", "spinal accessoire", "XI"], p: [165.1, 254.1], c: [24, 271.9] },
    { n: "Nerf hypoglosse (XII)", a: ["hypoglosse", "grand hypoglosse", "XII"], p: [162.2, 234.1], c: [24, 246.9] }] });

planche("base", { t: "Base de l'encéphale", ch: "tronc", cr: LYNCH, src: "Schéma d'entraînement 6",
  l: "Face inférieure de l'encéphale : lobes frontal et temporal, région du plancher du V3 (chiasma, tige pituitaire, tubercules mamillaires), pont, bulbe, cervelet.",
  w: 382, h: 356.8, img: ["anat-snc/img/base-cerveau.webp", 48, 8, 286, 340.8],
  cibles: [
    { n: "Lobe frontal (face orbitaire)", a: ["frontal", "face orbitaire"], p: [242.9, 67.4], c: [358, 67.4] },
    { n: "Bulbe olfactif", a: ["bulbe olfactif", "olfactif"], p: [176.4, 65.8], c: [24, 65.8] },
    { n: "Chiasma optique", a: ["chiasma"], p: [190.8, 136.2], c: [358, 136.2] },
    { n: "Tige pituitaire (infundibulum)", a: ["tige pituitaire", "infundibulum", "tige de l'hypophyse"], p: [190.8, 151.1], c: [358, 161.2] },
    { n: "Tubercules mamillaires", a: ["mamillaire"], p: [185.7, 165.3], c: [24, 165.3] },
    { n: "Lobe temporal", a: ["temporal"], p: [85.8, 174.7], c: [24, 190.3] },
    { n: "Pont (protubérance annulaire)", a: ["pont", "protubérance"], p: [193.1, 184.8], c: [358, 186.2] },
    { n: "Bulbe rachidien (moelle allongée)", a: ["bulbe", "moelle allongée"], p: [192.4, 238.2], c: [358, 238.2] },
    { n: "Cervelet", p: [118.9, 284.7], c: [24, 284.7] }] });

planche("meninges", { t: "Méninges et enveloppes du cerveau", ch: "enveloppes", cr: SERVIER, src: "Cours 1 ; sujet 2, question 8",
  l: "Coupe frontale du sommet du crâne : de dehors en dedans, peau, os, dure-mère, arachnoïde, espace sous-arachnoïdien (LCR), pie-mère, cortex.",
  w: 396, h: 227.7, img: ["physio-sn/img/meninges-crane.webp", 48, 8, 300, 211.7],
  cibles: [
    { n: "Peau du crâne (cuir chevelu)", a: ["peau", "cuir chevelu"], p: [182.2, 32.2], c: [24, 32.2] },
    { n: "Os du crâne", a: ["os", "crâne", "voûte"], p: [101.3, 95.5], c: [24, 65.2] },
    { n: "Dure-mère", a: ["dure"], p: [84.7, 128.8], c: [24, 190.2] },
    { n: "Arachnoïde", p: [156.3, 117.2], c: [24, 140.2] },
    { n: "Espace sous-arachnoïdien (LCR)", a: ["sous-arachnoïdien", "LCR"], p: [173.8, 130.5], c: [24, 215.2] },
    { n: "Pie-mère", a: ["pie"], p: [153.8, 127.2], c: [24, 165.2] },
    { n: "Cortex : substance grise", a: ["cortex", "substance grise"], p: [276.3, 142.2], c: [372, 142.2] },
    { n: "Substance blanche", a: ["substance blanche"], p: [308.8, 174.7], c: [372, 174.7] },
    { n: "Faux du cerveau", a: ["faux"], p: [216.3, 193.0], c: [372, 199.7] },
    { n: "Sinus veineux (sagittal supérieur)", a: ["sinus"], p: [180.5, 110.5], c: [24, 115.2] },
    { n: "Granulations arachnoïdiennes", a: ["granulation", "pacchioni"], p: [191.3, 107.2], c: [24, 90.2] }] });

planche("moelle", { t: "Moelle épinière : coupe transversale", ch: "enveloppes", cr: SERVIER, src: "Cours 1",
  l: "Substance grise centrale en H (cornes postérieures sensitives, cornes antérieures motrices) et substance blanche périphérique en cordons.",
  w: 386, h: 202.1, img: ["physio-sn/img/moelle-coupe.webp", 48, 8, 290, 186.1],
  cibles: [
    { n: "Sillon médian postérieur", a: ["sillon médian postérieur"], p: [193.0, 22.5], c: [362, 22.5] },
    { n: "Fissure médiane antérieure", a: ["fissure médiane antérieure", "sillon médian antérieur"], p: [193.0, 183.6], c: [362, 183.6] },
    { n: "Corne postérieure (dorsale)", a: ["corne postérieure", "corne dorsale"], p: [135.0, 77.3], c: [24, 77.3] },
    { n: "Corne antérieure (ventrale)", a: ["corne antérieure", "corne ventrale"], p: [141.4, 136.9], c: [24, 152.3] },
    { n: "Commissure grise", a: ["commissure grise"], p: [193.0, 108.7], c: [362, 108.7] },
    { n: "Canal central (de l'épendyme)", a: ["canal central", "épendyme"], p: [193.0, 113.5], c: [24, 127.3] },
    { n: "Cordon postérieur", a: ["cordon postérieur"], p: [164.0, 40.2], c: [24, 40.2] },
    { n: "Cordon latéral", a: ["cordon latéral"], p: [68.9, 96.6], c: [24, 102.3] },
    { n: "Cordon antérieur", a: ["cordon antérieur"], p: [160.8, 169.1], c: [24, 177.3] }] });

planche("neurone", { t: "Neurone", ch: "bases", cr: SERVIER, src: "Cours 1 ; sujet 2, question 5",
  l: "Neurone multipolaire : dendrites et corps cellulaire (réception), axone myélinisé (conduction), boutons terminaux (libération des neurotransmetteurs).",
  w: 396, h: 175.2, img: ["physio-sn/img/neurone.webp", 48, 8, 300, 159.2],
  cibles: [
    { n: "Dendrites", a: ["dendrite"], p: [153.8, 128.8], c: [24, 149.7] },
    { n: "Corps cellulaire", a: ["corps cellulaire", "soma"], p: [173.8, 74.7], c: [24, 74.7] },
    { n: "Noyau", p: [139.7, 79.7], c: [24, 99.7] },
    { n: "Cône d'implantation", a: ["cône"], p: [186.3, 82.2], c: [24, 124.7] },
    { n: "Gaine de myéline", a: ["myéline"], p: [202.2, 87.2], c: [372, 132.2] },
    { n: "Axone", p: [240.5, 82.2], c: [372, 82.2] },
    { n: "Nœud de Ranvier", a: ["ranvier", "noeud"], p: [269.0, 82.2], c: [372, 107.2] },
    { n: "Bouton terminal (synapse)", a: ["bouton", "synapse", "terminaison"], p: [335.5, 51.3], c: [372, 51.3] }] });

planche("mesencephale", { t: "Mésencéphale : coupe transversale", ch: "tronc", cr: SERVIER, src: "Cours 3 ; schéma d'entraînement 4",
  l: "Coupe transversale du mésencéphale, face antérieure en haut : pédoncules cérébraux, substance noire, tegmentum, aqueduc du mésencéphale.",
  w: 376, h: 198.0, img: ["anat-snc/img/mesencephale.webp", 48, 8, 280, 182.0],
  cibles: [
    { n: "Pédoncule cérébral", a: ["pédoncule"], p: [80.1, 51.8], c: [24, 51.8] },
    { n: "Fosse interpédonculaire", a: ["interpédonculaire"], p: [188.0, 51.8], c: [352, 51.8] },
    { n: "Substance noire (locus niger)", a: ["substance noire", "locus niger"], p: [107.8, 80.9], c: [24, 80.9] },
    { n: "Tegmentum (calotte)", a: ["tegmentum", "calotte"], p: [188.0, 107.2], c: [352, 107.2] },
    { n: "Aqueduc du mésencéphale (de Sylvius)", a: ["aqueduc", "sylvius"], p: [188.0, 148.6], c: [24, 148.6] }] });

planche("glie", { t: "Cellules gliales du SNC", ch: "bases", cr: SERVIER, src: "Cours 1 ; QCM posé en cours",
  l: "Névroglie du SNC : astrocytes et oligodendrocytes (macroglie), microglie, épendymocytes. Les cellules de Schwann appartiennent au SNP.",
  w: 386, h: 259.3, img: ["physio-sn/img/glie-snc.webp", 48, 8, 290, 243.3],
  cibles: [
    { n: "Astrocyte", p: [120.5, 61.2], c: [24, 61.2] },
    { n: "Oligodendrocyte", p: [265.5, 61.2], c: [362, 61.2] },
    { n: "Microglie (cellule microgliale)", a: ["microglie", "microglial"], p: [120.5, 183.6], c: [24, 183.6] },
    { n: "Épendymocyte", a: ["épendymocyte", "épendymaire"], p: [265.5, 183.6], c: [362, 183.6] }] });

/* ---------- schémas du cours (accord de l'enseignant) ---------- */
planche("cours-coupe-h", { t: "Coupe horizontale du cerveau (schéma du cours)", ch: "noyaux", cr: COURS, src: "Schémas d'entraînement du cours",
  l: "Coupe horizontale du cerveau, face antérieure en haut : cortex, noyaux gris centraux, capsule interne et thalamus.",
  w: 366, h: 263.8, img: ["anat-snc/img/cours-coupe-h.webp", 48, 8.0, 270, 247.8],
  sym: ["A", "B", "C", "D", "E", "F", "G", "H"],
  cibles: [
    { n: "Cortex cérébral", a: ["cortex", "substance grise corticale"], p: [278.6, 20.2], c: [342, 20.2] },
    { n: "Noyau caudé (tête)", a: ["noyau caudé", "tête du noyau caudé", "caudé"], p: [289.1, 69.7], c: [342, 69.7] },
    { n: "Noyau lenticulaire", a: ["lenticulaire", "putamen et pallidum"], p: [271.9, 88.6], c: [342, 93.7] },
    { n: "Claustrum (avant-mur)", a: ["claustrum", "avant-mur", "avant mur"], p: [299.7, 126.3], c: [342, 126.3] },
    { n: "Thalamus", p: [296.3, 196.3], c: [342, 196.3] },
    { n: "Capsule interne : bras antérieur", a: ["bras antérieur", "bras antérieur de la capsule interne"], p: [60.2, 99.1], c: [24, 99.1] },
    { n: "Capsule interne : genou", a: ["genou", "genou de la capsule interne"], p: [60.8, 121.3], c: [24, 123.1] },
    { n: "Capsule interne : bras postérieur", a: ["bras postérieur", "bras postérieur de la capsule interne"], p: [61.9, 148.0], c: [24, 148.0] }] });

planche("cours-tc", { t: "Tronc cérébral, face antérieure (schéma du cours)", ch: "tronc", cr: COURS, src: "Schémas d'entraînement du cours",
  l: "Tronc cérébral et diencéphale vus de face antérieure : région hypophysaire, pédoncules, bulbe.",
  w: 358, h: 291.8, img: ["anat-snc/img/cours-tc.webp", 48, 8.0, 262, 275.8],
  sym: ["a", "b", "c", "d", "e", "f", "g", "h", "i"],
  cibles: [
    { n: "Tige pituitaire (infundibulum)", a: ["tige pituitaire", "infundibulum", "tige de l'hypophyse", "tige de la glande hypophyse"], p: [149.5, 25.1], c: [24, 25.1] },
    { n: "Chiasma optique", a: ["chiasma"], p: [74.5, 30.1], c: [24, 49.1] },
    { n: "Bandelette optique (tractus optique)", a: ["bandelette optique", "bandelettes optiques", "tractus optique"], p: [65.1, 53.2], c: [24, 73.1] },
    { n: "Pédoncule cérébral", a: ["pédoncules cérébraux"], p: [66.2, 65.4], c: [24, 97.1] },
    { n: "Tubercule mamillaire", a: ["tubercules mamillaires", "corps mamillaire", "corps mamillaires", "mamillaire"], p: [223.4, 53.2], c: [334, 53.2] },
    { n: "Pyramide bulbaire", a: ["pyramide", "pyramides", "pyramide de la moelle allongée"], p: [68.4, 154.7], c: [24, 154.7] },
    { n: "Olive bulbaire", a: ["olive", "olives", "olive de la moelle allongée"], p: [64.0, 179.5], c: [24, 179.5] },
    { n: "Sillon médian antérieur (fissure médiane)", a: ["sillon médian antérieur", "fissure médiane", "fissure médiane antérieure", "sillon médian"], p: [71.7, 215.4], c: [24, 215.4] },
    { n: "Décussation pyramidale", a: ["décussation", "décussation des pyramides", "décussation motrice"], p: [72.3, 240.2], c: [24, 240.2] }] });

planche("cours-sagittal", { t: "Coupe sagittale de la tête (sujet 2)", ch: "cerveau", cr: COURS, an: ["s2q1"], src: "Sujet 2, question 1",
  l: "Coupe sagittale de la tête, face antérieure à gauche : encéphale, sinus de la face et tente du cervelet.",
  w: 366, h: 212.4, img: ["anat-snc/img/cours-sagittal.webp", 48, 8.0, 270, 196.4],
  sym: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m"],
  cibles: [
    { n: "Hypothalamus", p: [78.4, 27.9], c: [24, 27.9] },
    { n: "Chiasma optique", a: ["chiasma"], p: [78.4, 58.9], c: [24, 58.9] },
    { n: "Hypophyse", a: ["glande pituitaire"], p: [78.4, 85.5], c: [24, 85.5] },
    { n: "Sinus frontal", p: [78.4, 110.3], c: [24, 110.3] },
    { n: "Pédoncules cérébraux (mésencéphale)", a: ["pédoncules cérébraux", "pédoncule cérébral", "mésencéphale"], p: [78.4, 157.9], c: [24, 151.9] },
    { n: "Pont (protubérance annulaire)", a: ["pont", "protubérance", "protubérance annulaire"], p: [78.4, 181.7], c: [24, 175.9] },
    { n: "Bulbe rachidien (moelle allongée)", a: ["bulbe", "bulbe rachidien", "moelle allongée"], p: [78.4, 202.2], c: [24, 199.9] },
    { n: "Cortex cérébral", a: ["cortex"], p: [300.3, 20.7], c: [342, 20.7] },
    { n: "Troisième ventricule (V3)", a: ["V3", "troisième ventricule", "3e ventricule"], p: [300.3, 59.4], c: [342, 59.4] },
    { n: "Corps calleux", p: [300.3, 89.9], c: [342, 89.9] },
    { n: "Sinus sphénoïdal", p: [300.3, 122.5], c: [342, 122.5] },
    { n: "Tente du cervelet", a: ["tente"], p: [300.3, 153.0], c: [342, 153.0] },
    { n: "Cervelet", p: [300.3, 183.9], c: [342, 183.9] }] });

planche("cours-mediale", { t: "Face médiale de l'hémisphère : lobes et sillons (schéma du cours)", ch: "cerveau", cr: COURS, src: "Schémas d'entraînement du cours",
  l: "Face médiale de l'hémisphère cérébral droit, face antérieure à droite : lobes, sillons central et calcarin, circonvolutions.",
  w: 366, h: 199.3, img: ["anat-snc/img/cours-mediale.webp", 48, 8.0, 270, 183.3],
  sym: ["A", "B", "SC", "C", "D", "e", "f", "g", "h"],
  cibles: [
    { n: "Lobe occipital", p: [72.7, 97.6], c: [24, 120.5] },
    { n: "Lobe pariétal", p: [138.2, 23.0], c: [24, 23.0] },
    { n: "Sillon central (de Rolando)", a: ["sillon central", "rolando", "scissure centrale", "scissure de Rolando"], p: [187.6, 23.5], c: [342, 23.5] },
    { n: "Lobe frontal", p: [268.0, 33.3], c: [342, 47.5] },
    { n: "Lobe temporal", p: [225.5, 181.5], c: [342, 181.5] },
    { n: "Sillon calcarin", a: ["calcarin", "scissure calcarine", "sillon calcarine"], p: [121.2, 110.0], c: [24, 144.5] },
    { n: "Cunéus (O6)", a: ["cunéus", "cuneus", "O6"], p: [99.7, 96.5], c: [24, 96.5] },
    { n: "Précunéus (P1, lobule quadrilatère)", a: ["précunéus", "precuneus", "lobule quadrilatère", "P1"], p: [127.0, 56.3], c: [24, 56.3] },
    { n: "Lobule paracentral (gyrus précentral)", a: ["lobule paracentral", "gyrus précentral", "paracentral", "aire motrice primaire"], p: [206.3, 38.5], c: [342, 71.5] }] });

planche("cours-mediale-2", { t: "Face médiale de l'hémisphère : système limbique (schéma du cours)", ch: "lobes", cr: COURS, src: "Schémas d'entraînement du cours",
  l: "Même face médiale : corps calleux, gyrus cingulaire, V3 et face inférieure du lobe temporal.",
  w: 366, h: 199.3, img: ["anat-snc/img/cours-mediale.webp", 48, 8.0, 270, 183.3],
  sym: ["i", "j", "k", "m", "H", "T5", "T4"],
  cibles: [
    { n: "Corps calleux", p: [202.2, 77.8], c: [342, 66.8] },
    { n: "Gyrus cingulaire", a: ["cingulaire", "gyrus du cingulum"], p: [217.2, 58.0], c: [342, 42.8] },
    { n: "Uncus", p: [243.9, 136.1], c: [342, 114.8] },
    { n: "Troisième ventricule (V3)", a: ["V3", "troisième ventricule", "3e ventricule"], p: [195.9, 106.5], c: [342, 90.8] },
    { n: "Hippocampe", p: [231.0, 139.9], c: [342, 138.8] },
    { n: "Gyrus parahippocampique (T5)", a: ["parahippocampique", "T5", "5e circonvolution temporale", "cinquième circonvolution temporale"], p: [227.2, 150.8], c: [342, 162.8] },
    { n: "Gyrus fusiforme (T4)", a: ["T4", "fusiforme", "4e circonvolution temporale", "quatrième circonvolution temporale", "occipito-temporal latéral"], p: [226.9, 160.5], c: [342, 186.8] }] });

planche("cours-ventricules", { t: "Système ventriculaire (sujet 1)", ch: "tronc", cr: COURS, an: ["s1q2"], src: "Sujet 1, question 2", sym: ["1", "2", "3", "4", "5", "6", "7"], r: 17.5,
  l: "Système ventriculaire en projection sur le cerveau, face antérieure à gauche (numéros du sujet).",
  w: 339.4, h: 349.5, img: ["anat-snc/img/cours-ventricules.webp", 8, 8, 323.4, 333.5],
  cibles: [
    { n: "Foramen interventriculaire (de Monro)", a: ["foramen interventriculaire", "monro", "trou de monro"], p: [110.2, 39.2], c: [110.2, 39.2] },
    { n: "Corps du ventricule latéral", a: ["corps", "ventricule latéral", "corps du VL"], p: [200.1, 39.2], c: [200.1, 39.2] },
    { n: "Corne frontale du ventricule latéral", a: ["corne frontale", "corne antérieure"], p: [65.3, 307.4], c: [65.3, 307.4] },
    { n: "Troisième ventricule (V3)", a: ["V3", "troisième ventricule", "3e ventricule"], p: [110.2, 307.4], c: [110.2, 307.4] },
    { n: "Corne temporale du ventricule latéral", a: ["corne temporale", "corne inférieure"], p: [155.1, 307.4], c: [155.1, 307.4] },
    { n: "Aqueduc cérébral (de Sylvius)", a: ["aqueduc", "sylvius"], p: [200.1, 307.4], c: [200.1, 307.4] },
    { n: "Corne occipitale du ventricule latéral", a: ["corne occipitale", "corne postérieure"], p: [244.9, 307.4], c: [244.9, 307.4] }] });

/* les planches servent aussi de schémas de fiche (légende en liste) */
const S = (H.schemas = {});
for (const [id, p] of Object.entries(PL)) S[id] = { l: p.l, cr: p.cr, svg: H.svgPlanche(id), planche: id };
})();
