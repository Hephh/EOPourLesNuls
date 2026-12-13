/* Anatomie du SNC (P2) : planches à légender. Schémas du cours et des sujets de M. Tibessart, publiés avec l'accord de l'enseignant
   (13/12/2026) ; aucun dessin anatomique fait pour ce site. Légendes et lettres d'origine remplacées par des cases ; chaque point visé
   a été vérifié sur l'image agrandie et comparé au corrigé du cours ; toute retouche d'une cible : refaire ce contrôle et la mesure
   (cases dans le cadre, sans chevauchement, aucun trait sur une autre case).
   H.planches[id] = { t: titre, ch: chapitre, cr: crédit, sym: symboles des cases (sinon 1, 2, 3…), ordre: ordre de lecture des cases
   (sinon : ordre de sym, ou colonne de gauche de haut en bas puis colonne de droite), an: questions d'annales liées, src: origine,
   l: légende, v: notes [[type, texte]] (verif, corr, memo), r: rayon des cases, w, h: cadre (viewBox),
   img: [fichier depuis outils/, x, y, largeur, hauteur], cibles: [{ n: nom, a: autres réponses acceptées, p: [x, y] point visé, c: [x, y] case }] }.
   H.svgPlanche(id, o) dessine l'image, les traits et les cases (o.num(i) : autre texte de case, o.classe(i) : classe en plus).
   Chaque planche est aussi un schéma de fiche (H.schemas[id]) et un jeu (jeux.js : légender, repérer). Style : section 10 de style.css. */
(function () {
"use strict";
const H = window.ANATSNC2;
if (!H) return;

const COURS = { n: "cours d'anatomie du SNC (P2) de M. Tibessart (EOP)", m: "reproduit avec l'accord de l'enseignant, légendes remplacées par des cases" };
H.credits = { COURS };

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
/* ordre de lecture des cases : ordre donné, ou ordre des symboles du cours, ou colonne de gauche de haut en bas puis colonne de droite */
H.ordrePlanche = (id) => {
  const p = PL[id];
  if (p.ordre) return p.ordre.slice();
  if (p.sym) return p.cibles.map((c, i) => i);
  return p.cibles.map((c, i) => i).sort((a, b) => { const A = p.cibles[a].c, B = p.cibles[b].c; return (A[0] > p.w / 2) - (B[0] > p.w / 2) || A[1] - B[1]; });
};

/* ---------- moelle épinière ---------- */
planche("metamere", { t: "Métamère médullaire", ch: "moelle", cr: COURS, an: ["s1q1"], src: "Sujet d'entraînement, question 1 ; schémas du cours",
  sym: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q"],
  l: "Coupe transversale de la moelle avec un métamère, face postérieure en haut : substance grise en H et cordons de substance blanche, racine dorsale et son ganglion spinal, racine ventrale, nerf spinal et ses deux branches. Au sujet d'entraînement : huit cases sur dix-sept.",
  w: 358, h: 216.3, img: ["anat-snc-p2/img/metamere.webp", 0, 0, 358, 216.3],
  cibles: [
    { n: "Branche postérieure (dorsale) du nerf spinal", a: ["branche postérieure", "branche dorsale", "rameau dorsal", "rameau postérieur"], p: [15.9, 136.5], c: [15.9, 136.5] },
    { n: "Branche antérieure (ventrale) du nerf spinal", a: ["branche antérieure", "branche ventrale", "rameau ventral", "rameau antérieur"], p: [59.5, 175.2], c: [59.5, 175.2] },
    { n: "Nerf spinal (rachidien)", a: ["nerf spinal", "nerf rachidien", "tronc du nerf spinal", "nerf mixte"], p: [84.2, 165.0], c: [84.2, 165.0] },
    { n: "Substance grise", p: [95.7, 127.7], c: [95.7, 127.7] },
    { n: "Corne antérieure (ventrale)", a: ["corne antérieure", "corne ventrale"], p: [119.8, 189.1], c: [119.8, 189.1] },
    { n: "Canal de l'épendyme", a: ["canal épendymaire", "canal central", "épendyme"], p: [155.1, 200.6], c: [155.1, 200.6] },
    { n: "Sillon médian antérieur (fissure médiane antérieure)", a: ["sillon médian antérieur", "fissure médiane antérieure", "sillon antérieur", "fissure médiane ventrale"], p: [178.4, 200.1], c: [178.4, 200.1] },
    { n: "Cordon antérieur", a: ["cordon ventral", "funicule antérieur"], p: [253.5, 203.9], c: [253.5, 203.9] },
    { n: "Commissure blanche antérieure", a: ["commissure blanche"], p: [290.2, 176.3], c: [290.2, 176.3] },
    { n: "Racine ventrale (antérieure)", a: ["racine ventrale", "racine antérieure", "racine motrice"], p: [308.6, 162.5], c: [308.6, 162.5] },
    { n: "Cordon latéral", a: ["funicule latéral"], p: [305.7, 45.6], c: [305.7, 45.6] },
    { n: "Cordon postérieur", a: ["cordon dorsal", "funicule postérieur"], p: [247.0, 13.6], c: [247.0, 13.6] },
    { n: "Sillon médian postérieur", a: ["sillon postérieur", "sillon médian dorsal"], p: [209.4, 24.5], c: [209.4, 24.5] },
    { n: "Commissure grise", a: ["commissures grises"], p: [175.4, 19.9], c: [175.4, 19.9] },
    { n: "Corne postérieure (dorsale)", a: ["corne postérieure", "corne dorsale"], p: [142.6, 30.4], c: [142.6, 30.4] },
    { n: "Racine dorsale (postérieure)", a: ["racine dorsale", "racine postérieure", "racine sensitive"], p: [86.1, 49.0], c: [86.1, 49.0] },
    { n: "Ganglion spinal (rachidien)", a: ["ganglion spinal", "ganglion rachidien", "ganglion de la racine dorsale", "ganglion sensitif"], p: [31.6, 93.4], c: [31.6, 93.4] }] });

planche("moelle-h", { t: "Moelle épinière : coupe horizontale", ch: "moelle", cr: COURS, src: "Schémas à légender du cours",
  l: "Coupe horizontale de la moelle, face postérieure en haut : à gauche les cordons de substance blanche, à droite les cornes de substance grise.",
  v: [["verif", "Corne latérale : sur le schéma du cours, la flèche s'arrête dans la substance blanche. La corne latérale (végétative) est une petite saillie latérale de la substance grise, présente seulement de T1 à L2."]],
  w: 358, h: 204.2, img: ["anat-snc-p2/img/moelle-horizontale.webp", 0, 0, 358, 204.2],
  cibles: [
    { n: "Sillon médian postérieur", a: ["sillon postérieur"], p: [101.5, 17.2], c: [87.2, 16.1] },
    { n: "Cordon postérieur", a: ["cordon dorsal", "funicule postérieur"], p: [64.3, 53.4], c: [50.5, 53.4] },
    { n: "Cordon latéral", a: ["funicule latéral"], p: [64.3, 99.8], c: [50.5, 99.8] },
    { n: "Cordon antérieur (ventral)", a: ["cordon ventral", "funicule antérieur"], p: [70.0, 151.5], c: [56.2, 153.8] },
    { n: "Substance blanche", p: [51.9, 178.1], c: [51.9, 192.2] },
    { n: "Canal de l'épendyme (canal central)", a: ["canal épendymaire", "épendyme"], p: [145.4, 173.8], c: [140.0, 186.5] },
    { n: "Sillon médian antérieur (fissure médiane antérieure)", a: ["sillon antérieur", "sillon médian antérieur", "fissure médiane"], p: [212.8, 171.5], c: [221.5, 182.4] },
    { n: "Substance grise", p: [307.2, 179.6], c: [307.2, 193.3] },
    { n: "Corne antérieure (ventrale)", a: ["corne ventrale", "corne antérieure"], p: [285.7, 141.4], c: [299.2, 144.2] },
    { n: "Corne latérale", a: ["corne intermédio-latérale"], p: [287.4, 100.7], c: [301.2, 99.8] },
    { n: "Corne postérieure (dorsale)", a: ["corne dorsale", "corne postérieure"], p: [275.7, 56.2], c: [289.0, 52.6] },
    { n: "Cloison névroglique (septum médian postérieur)", a: ["cloison névroglique", "septum médian postérieur", "septum postérieur", "septum médian"], p: [247.0, 20.4], c: [258.1, 12.2] }] });

planche("faisceaux", { t: "Faisceaux de la moelle", ch: "moelle", cr: COURS, src: "Schémas à légender du cours",
  sym: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15"],
  l: "Coupe de la moelle, face postérieure en haut : faisceaux ascendants (cordons postérieurs, spino-cérébelleux, spino-thalamiques) et descendants (cortico-spinaux, voies extra-pyramidales) repérés sur la moitié droite.",
  w: 358, h: 274.6, img: ["anat-snc-p2/img/faisceaux.webp", 0, 0, 358, 274.6],
  cibles: [
    { n: "Faisceau gracile (de Goll)", a: ["gracile", "faisceau de Goll", "Goll", "faisceau grêle"], p: [191.8, 37.9], c: [191.8, 37.9] },
    { n: "Faisceau cunéiforme (de Burdach)", a: ["cunéiforme", "faisceau de Burdach", "Burdach"], p: [226.8, 52.0], c: [226.8, 52.0] },
    { n: "Faisceau spino-cérébelleux dorsal", a: ["spino-cérébelleux dorsal", "spino-cérébelleux postérieur", "faisceau de Flechsig", "Flechsig", "spino-cérébelleux direct"], p: [298.0, 69.9], c: [298.0, 69.9] },
    { n: "Faisceau cortico-spinal latéral (pyramidal croisé)", a: ["cortico-spinal latéral", "pyramidal croisé", "faisceau pyramidal croisé", "faisceau pyramidal latéral"], p: [274.3, 92.7], c: [274.3, 92.7] },
    { n: "Faisceau spino-thalamique latéral", a: ["spino-thalamique latéral"], p: [299.3, 116.8], c: [299.3, 116.8] },
    { n: "Faisceau spino-cérébelleux ventral", a: ["spino-cérébelleux ventral", "spino-cérébelleux antérieur", "faisceau de Gowers", "Gowers", "spino-cérébelleux croisé"], p: [298.7, 146.9], c: [298.7, 146.9] },
    { n: "Faisceau rubro-spinal", a: ["rubro-spinal", "faisceau de von Monakow", "Monakow"], p: [270.4, 127.0], c: [270.4, 127.0] },
    { n: "Faisceau spino-tectal", a: ["spino-tectal", "spino-tectique"], p: [250.5, 160.4], c: [250.5, 160.4] },
    { n: "Faisceau cortico-spinal antérieur (pyramidal direct)", a: ["cortico-spinal antérieur", "pyramidal direct", "faisceau pyramidal direct", "faisceau de Türck", "faisceau pyramidal antérieur"], p: [155.3, 200.8], c: [155.3, 200.8] },
    { n: "Faisceau olivo-spinal", a: ["olivo-spinal", "faisceau de Helweg", "Helweg"], p: [325.9, 188.0], c: [325.9, 188.0] },
    { n: "Faisceau spino-olivaire", a: ["spino-olivaire"], p: [293.2, 207.2], c: [293.2, 207.2] },
    { n: "Faisceau tecto-spinal", a: ["tecto-spinal"], p: [181.2, 229.7], c: [181.2, 229.7] },
    { n: "Faisceau réticulo-spinal", a: ["réticulo-spinal"], p: [343.2, 224.6], c: [343.2, 224.6] },
    { n: "Faisceau vestibulo-spinal", a: ["vestibulo-spinal"], p: [204.0, 262.4], c: [204.0, 262.4] },
    { n: "Faisceau spino-thalamique antérieur", a: ["spino-thalamique antérieur", "spino-thalamique ventral"], p: [299.6, 261.1], c: [299.6, 261.1] }] });

/* ---------- voie pyramidale ---------- */
planche("capsule", { t: "Somatotopie de la capsule interne", ch: "motricite", cr: COURS, src: "Schémas à légender du cours",
  sym: ["1", "2", "3", "4", "F", "G", "H"], r: 10,
  l: "Coupe horizontale du cerveau, face antérieure en haut. À gauche, les faisceaux qui traversent la capsule ; le faisceau pyramidal occupe le bras postérieur, membre supérieur en avant et membre inférieur en arrière (MS, tronc, MI). À droite, les trois segments de la capsule interne.",
  w: 358, h: 330.1, img: ["anat-snc-p2/img/capsule-interne.webp", 3, 0, 355, 330.1],
  cibles: [
    { n: "Faisceau fronto-pontin", a: ["fronto-pontin", "faisceau fronto-pontique", "fronto-pontique", "faisceau d'Arnold"], p: [47.2, 107.1], c: [30.4, 98.4] },
    { n: "Faisceau géniculé (cortico-nucléaire)", a: ["géniculé", "faisceau cortico-nucléaire", "cortico-nucléaire", "faisceau cortico-bulbaire"], p: [50.3, 125.2], c: [32.9, 130.8] },
    { n: "Faisceau pyramidal (cortico-spinal)", a: ["pyramidal", "faisceau cortico-spinal", "voie pyramidale"], p: [28.5, 155.1], c: [14.2, 155.1] },
    { n: "Faisceau temporo-pontin", a: ["temporo-pontin", "temporo-pontique", "pariéto-temporo-pontin"], p: [29.8, 182.5], c: [16.1, 182.5] },
    { n: "Bras antérieur de la capsule interne", a: ["bras antérieur", "segment antérieur"], p: [219.1, 102.8], c: [203.5, 99.6] },
    { n: "Genou de la capsule interne", a: ["genou"], p: [214.8, 127.5], c: [202.3, 127.5] },
    { n: "Bras postérieur de la capsule interne", a: ["bras postérieur", "segment postérieur"], p: [213.5, 155.1], c: [201.1, 153.2] }] });

planche("decussation", { t: "Voies motrices dans le tronc cérébral", ch: "motricite", cr: COURS, src: "Schémas à légender du cours",
  sym: ["A", "B", "C", "d", "e", "f", "g"],
  l: "Tronc cérébral vu de face. Dans le pédoncule cérébral : 1/5 de fibres cortico-pontiques en dedans, 3/5 de fibres géniculées et pyramidales, 1/5 de fibres cortico-pontiques en dehors. Les fibres géniculées quittent la voie pour les noyaux moteurs des nerfs crâniens ; le faisceau pyramidal croise en majorité dans le bas du bulbe.",
  w: 358, h: 449.5, img: ["anat-snc-p2/img/decussation.webp", 0, 0, 358, 449.5],
  cibles: [
    { n: "Faisceau géniculé (cortico-nucléaire)", a: ["géniculé", "faisceau cortico-nucléaire", "cortico-nucléaire", "faisceau cortico-bulbaire", "cortico-bulbaire", "voie géniculée"], p: [222.0, 85.3], c: [222.0, 85.3] },
    { n: "Faisceau pyramidal (cortico-spinal)", a: ["pyramidal", "faisceau cortico-spinal", "cortico-spinal", "voie pyramidale"], p: [252.6, 89.7], c: [252.6, 89.7] },
    { n: "Faisceau cortico-pontique (cortico-pontin)", a: ["cortico-pontique", "cortico-pontin", "faisceau cortico-pontin", "voie cortico-pontique"], p: [288.6, 99.7], c: [288.6, 99.7] },
    { n: "Faisceau pyramidal croisé (cortico-spinal latéral)", a: ["pyramidal croisé", "faisceau cortico-spinal latéral", "cortico-spinal latéral", "faisceau pyramidal latéral"], p: [132.3, 428.1], c: [132.3, 428.1] },
    { n: "Faisceau pyramidal direct (cortico-spinal antérieur)", a: ["pyramidal direct", "faisceau cortico-spinal antérieur", "cortico-spinal antérieur", "faisceau pyramidal antérieur", "faisceau de Türck"], p: [187.0, 424.1], c: [187.0, 424.1] },
    { n: "Décussation motrice (des pyramides)", a: ["décussation motrice", "décussation pyramidale", "décussation des pyramides", "décussation"], p: [306.3, 314.7], c: [306.3, 314.7] },
    { n: "Neurones ponto-cérébelleux (noyaux du pont)", a: ["neurones ponto-cérébelleux", "neurone ponto-cérébelleux", "ponto-cérébelleux", "noyaux du pont", "noyaux pontiques"], p: [341.1, 188.4], c: [341.1, 188.4] }] });

/* ---------- voies extra-pyramidales ---------- */
planche("voies-motrices", { t: "Voies motrices de la moelle", ch: "extrapyr", cr: COURS, src: "Schémas à légender du cours",
  sym: ["A", "B", "C", "1", "2", "3", "4", "5"], r: 9,
  l: "Deux segments de moelle en perspective. Lettres : faisceaux du cordon latéral ; chiffres : faisceaux du cordon antérieur, du plus médian au plus latéral.",
  w: 358, h: 455.4, img: ["anat-snc-p2/img/voies-motrices.webp", 0, 0, 358, 455.4],
  cibles: [
    { n: "Faisceau pyramidal croisé (cortico-spinal latéral)", a: ["pyramidal croisé", "faisceau cortico-spinal latéral", "cortico-spinal latéral", "faisceau pyramidal latéral"], p: [134.5, 14.0], c: [134.5, 14.0] },
    { n: "Faisceau réticulo-spinal latéral (inhibiteur)", a: ["réticulo-spinal latéral", "faisceau réticulo-spinal latéral", "réticulo-spinal bulbaire"], p: [136.6, 46.3], c: [136.6, 46.3] },
    { n: "Faisceau rubro-spinal", a: ["rubro-spinal", "faisceau de von Monakow", "Monakow"], p: [13.6, 59.6], c: [13.6, 59.6] },
    { n: "Faisceau pyramidal direct (cortico-spinal antérieur)", a: ["pyramidal direct", "faisceau cortico-spinal antérieur", "cortico-spinal antérieur", "faisceau pyramidal antérieur", "faisceau de Türck"], p: [280.7, 88.0], c: [280.7, 88.0] },
    { n: "Faisceau réticulo-spinal médian (facilitateur)", a: ["réticulo-spinal médian", "réticulo-spinal médial", "faisceau réticulo-spinal médian", "réticulo-spinal pontique"], p: [305.9, 100.8], c: [305.9, 100.8] },
    { n: "Faisceau tecto-spinal", a: ["tecto-spinal"], p: [317.9, 118.0], c: [317.9, 118.0] },
    { n: "Faisceau vestibulo-spinal", a: ["vestibulo-spinal"], p: [321.3, 138.9], c: [321.3, 138.9] },
    { n: "Faisceau olivo-spinal", a: ["olivo-spinal", "faisceau de Helweg"], p: [327.1, 160.1], c: [327.1, 160.1] }] });

/* ---------- artères ---------- */
planche("carotide", { t: "Artère carotide interne", ch: "arteres", cr: COURS, src: "Schémas à légender du cours",
  l: "Système carotidien vu de profil : la carotide commune se divise en carotide externe (face) et carotide interne, sans collatérale au cou ; dans le crâne, l'artère ophtalmique puis les branches terminales.",
  w: 358, h: 382.3, img: ["anat-snc-p2/img/carotide.webp", 0, 0, 358, 382.3],
  cibles: [
    { n: "Artère cérébrale moyenne (sylvienne)", a: ["cérébrale moyenne", "artère sylvienne", "sylvienne", "ACM"], p: [102.1, 50.0], c: [19.1, 50.0] },
    { n: "Artère cérébrale antérieure", a: ["cérébrale antérieure", "ACA"], p: [93.4, 106.4], c: [19.1, 106.4] },
    { n: "Artère ophtalmique", a: ["ophtalmique"], p: [105.6, 165.5], c: [19.1, 165.5] },
    { n: "Artère carotide interne", a: ["carotide interne", "ACI"], p: [105.6, 277.2], c: [19.1, 277.2] },
    { n: "Artère carotide externe", a: ["carotide externe", "ACE"], p: [151.2, 320.2], c: [19.1, 320.2] },
    { n: "Artère carotide commune (primitive)", a: ["carotide commune", "carotide primitive", "ACC"], p: [208.1, 363.6], c: [19.1, 363.6] }] });

planche("vertebro", { t: "Système vertébro-basilaire", ch: "arteres", cr: COURS, src: "Schémas à légender du cours",
  l: "Face antérieure du tronc cérébral : les deux artères vertébrales s'unissent au sillon bulbo-pontique en tronc basilaire, qui se termine au sillon ponto-pédonculaire en deux artères cérébrales postérieures.",
  w: 358, h: 296.4, img: ["anat-snc-p2/img/vertebro-basilaire.webp", 0, 0, 358, 296.4],
  cibles: [
    { n: "Artères cérébrales postérieures", a: ["cérébrales postérieures", "artère cérébrale postérieure", "cérébrale postérieure", "ACP"], p: [54.7, 29.8], c: [15.7, 29.8] },
    { n: "Artère cérébelleuse supérieure", a: ["cérébelleuse supérieure"], p: [54.4, 65.6], c: [15.7, 65.6] },
    { n: "Artères pontines (protubérantielles)", a: ["pontines", "artère pontine", "artères pontiques", "artères du pont", "protubérantielles", "artères protubérantielles"], p: [42.9, 106.9], c: [15.7, 106.9] },
    { n: "Artère labyrinthique", a: ["labyrinthique", "artère auditive interne"], p: [57.4, 154.7], c: [15.7, 152.8] },
    { n: "Artère basilaire (tronc basilaire)", a: ["basilaire"], p: [68.8, 180.3], c: [15.7, 177.0] },
    { n: "Artère cérébelleuse antéro-inférieure (inféro-antérieure)", a: ["cérébelleuse antéro-inférieure", "cérébelleuse inféro-antérieure", "cérébelleuse moyenne", "AICA"], p: [83.6, 203.6], c: [15.7, 204.6] },
    { n: "Artères vertébrales", a: ["artère vertébrale", "vertébrales", "vertébrale"], p: [99.0, 255.4], c: [15.7, 255.4] },
    { n: "Artère cérébelleuse postéro-inférieure (inféro-postérieure)", a: ["cérébelleuse postéro-inférieure", "cérébelleuse inféro-postérieure", "PICA"], p: [269.2, 212.1], c: [304.2, 212.1] },
    { n: "Rameau méningé postérieur", a: ["rameau méningé", "artère méningée postérieure", "méningée postérieure"], p: [245.6, 250.1], c: [304.2, 250.1] }] });

planche("willis", { t: "Polygone de Willis", ch: "arteres", cr: COURS, src: "Schémas à légender du cours",
  l: "Polygone de Willis projeté sur une tête vue de dessus, arrière en haut et nez en bas : la droite du patient est à gauche de l'image. Préciser le côté de chaque artère.",
  v: [["corr", "Le corrigé qui circule écrit « artère cérébrale droite » et « gauche » (cases 2 et 6) : ce sont les artères cérébrales postérieures. Il écrit aussi « artère carotide droite » et « gauche » (cases 3 et 7) : à ce niveau, carotides internes."]],
  w: 358, h: 329.2, img: ["anat-snc-p2/img/polygone-willis.webp", 0, 0, 358, 329.2],
  cibles: [
    { n: "Tronc basilaire (artère basilaire)", a: ["tronc basilaire", "artère basilaire", "basilaire"], p: [32.0, 22.1], c: [11.5, 22.1] },
    { n: "Artère cérébrale postérieure droite", a: ["cérébrale postérieure droite", "ACP droite"], p: [32.0, 75.8], c: [11.5, 75.8] },
    { n: "Artère carotide interne droite", a: ["carotide interne droite", "artère carotide droite", "carotide droite", "ACI droite"], p: [32.0, 128.2], c: [11.5, 128.2] },
    { n: "Artère cérébrale moyenne droite", a: ["cérébrale moyenne droite", "sylvienne droite", "artère sylvienne droite", "ACM droite"], p: [32.0, 201.4], c: [11.5, 201.4] },
    { n: "Artère cérébrale antérieure droite", a: ["cérébrale antérieure droite", "ACA droite"], p: [32.0, 269.5], c: [11.5, 269.5] },
    { n: "Artère cérébrale postérieure gauche", a: ["cérébrale postérieure gauche", "ACP gauche"], p: [326.0, 75.8], c: [346.5, 75.8] },
    { n: "Artère carotide interne gauche", a: ["carotide interne gauche", "artère carotide gauche", "carotide gauche", "ACI gauche"], p: [326.0, 128.2], c: [346.5, 128.2] },
    { n: "Artère cérébrale moyenne gauche", a: ["cérébrale moyenne gauche", "sylvienne gauche", "artère sylvienne gauche", "ACM gauche"], p: [326.0, 201.4], c: [346.5, 201.4] },
    { n: "Artère cérébrale antérieure gauche", a: ["cérébrale antérieure gauche", "ACA gauche"], p: [326.0, 269.5], c: [346.5, 269.5] }] });

/* ---------- veines ---------- */
planche("sinus", { t: "Veines et sinus de la dure-mère", ch: "veines", cr: COURS, src: "Schémas à légender du cours",
  l: "Coupe sagittale du crâne, face antérieure à gauche : sinus de la faux du cerveau, veines profondes jusqu'à l'ampoule de Galien, torcular, sinus latéral et jugulaire interne ; en avant, sinus caverneux et ses afférences.",
  ordre: [0, 1, 2, 3, 4, 5, 6, 7, 16, 15, 14, 13, 12, 11, 10, 9, 8],
  w: 358, h: 325.3, img: ["anat-snc-p2/img/sinus-veineux.webp", 28, 4, 302, 261.3],
  cibles: [
    { n: "Sinus longitudinal supérieur (sagittal supérieur)", a: ["sinus longitudinal supérieur", "sinus sagittal supérieur", "longitudinal supérieur", "SLS"], p: [28.0, 42.8], c: [14.0, 44.4] },
    { n: "Sinus longitudinal inférieur (sagittal inférieur)", a: ["sinus longitudinal inférieur", "sinus sagittal inférieur", "longitudinal inférieur", "SLI"], p: [28.0, 103.0], c: [14.0, 106.1] },
    { n: "Veine basilaire (de Rosenthal)", a: ["veine basilaire", "veine de Rosenthal"], p: [28.0, 146.5], c: [14.0, 146.5] },
    { n: "Veine ophtalmique supérieure", a: ["ophtalmique supérieure"], p: [28.0, 204.2], c: [14.0, 210.3] },
    { n: "Veine angulaire", a: ["angulaire"], p: [36.1, 265.3], c: [25.5, 280.3] },
    { n: "Sinus sphéno-pariétal", a: ["sphéno-pariétal", "sinus de Breschet"], p: [91.3, 265.3], c: [77.5, 289.7] },
    { n: "Sinus caverneux", a: ["caverneux"], p: [118.5, 265.3], c: [107.6, 299.1] },
    { n: "Sinus pétreux supérieur", a: ["pétreux supérieur"], p: [152.4, 265.3], c: [143.3, 308.5] },
    { n: "Veine cérébrale interne", a: ["cérébrale interne"], p: [329.4, 22.2], c: [344.0, 12.3] },
    { n: "Ampoule de Galien (grande veine cérébrale)", a: ["ampoule de Galien", "veine de Galien", "grande veine cérébrale"], p: [330.0, 86.7], c: [344.0, 80.6] },
    { n: "Sinus droit", p: [330.0, 130.3], c: [344.0, 126.9] },
    { n: "Torcular (confluent des sinus)", a: ["torcular", "pressoir d'Hérophile", "torcular Herophili", "confluent des sinus"], p: [330.0, 164.2], c: [344.0, 162.0] },
    { n: "Veine occipitale", p: [325.0, 212.6], c: [344.0, 210.1] },
    { n: "Sinus latéral (sinus transverse)", a: ["sinus latéral", "sinus transverse"], p: [330.0, 224.7], c: [344.0, 234.6] },
    { n: "Sinus occipital postérieur", a: ["occipital postérieur"], p: [330.0, 255.1], c: [344.0, 259.0] },
    { n: "Veine jugulaire interne", a: ["jugulaire interne", "VJI"], p: [257.3, 265.3], c: [344.0, 304.7] },
    { n: "Sinus pétreux inférieur", a: ["pétreux inférieur"], p: [183.8, 265.3], c: [189.7, 308.5] }] });

/* les planches servent aussi de schémas de fiche (légende en liste) */
const S = (H.schemas = {});
for (const [id, p] of Object.entries(PL)) S[id] = { l: p.l, cr: p.cr, v: p.v, svg: H.svgPlanche(id), planche: id };
})();
