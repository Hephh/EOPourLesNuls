/* Physiologie endocrinienne, urinaire et reproduction (P2) : planches à légender et schémas en étapes.
   Planches : illustrations Servier Medical Art (CC BY 4.0) recadrées ou assemblées, dans img/ ; numéros et légendes françaises ajoutés ;
   crédit dans À propos ▸ Contenus seulement. Chaque point visé a été vérifié sur l'image agrandie ; toute retouche d'une cible :
   refaire ce contrôle et la mesure (cases dans le cadre, sans chevauchement, aucun trait sur une autre case).
   H.planches[id] = { t: titre, ch: chapitre, cr: crédit, an: annales liées, l: légende, w, h: cadre (viewBox),
   img: [fichier depuis outils/, x, y, largeur, hauteur], plus: SVG ajouté sous les repères,
   cibles: [{ n: nom, a: autres réponses acceptées, p: [x, y] point visé, c: [x, y] case }] }.
   H.svgPlanche(id, o) : image, traits et cases (o.num(i) : autre texte de case, o.classe(i) : classe en plus).
   Schémas fonctionnels (cellule, hormones, trajets de l'eau et du sel), sans dessin anatomique : { l: légende, svg } ou, en étapes,
   { l, svg, pas: [[titre, texte], …] } ; data-on="1 2" = mis en valeur à ces étapes, data-seul="3" = visible à cette étape seulement.
   Couleurs : section 2 de style.css (classes ph-). Trajets « traj-… » : jeux.js. */
(function () {
"use strict";
const H = window.PHYSIOENDOC;
if (!H) return;

const SERVIER = { n: "Servier Medical Art", u: "https://smart.servier.com/", l: "CC BY 4.0", lu: "https://creativecommons.org/licenses/by/4.0/deed.fr" };
H.credits = { SERVIER };

const PL = (H.planches = {});
const planche = (id, o) => { PL[id] = Object.assign({ id }, o); };
/* image posée sur le fond clair de la planche : multiply efface le blanc de l'illustration */
const IMG = ([f, x, y, w, h]) => `<image href="${f}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" style="mix-blend-mode:multiply"/>`;
H.svgPlanche = function (id, o) {
  const p = PL[id], r = p.r || 10.5;
  o = o || {};
  const rang = H.ordrePlanche(id), sym = (i) => (o.num ? o.num(i) : p.sym ? p.sym[i] : String(rang.indexOf(i) + 1));
  const traits = p.cibles.map((c, i) => `<g class="pl-l${o.classe ? " " + o.classe(i) : ""}" data-i="${i}"><path class="pl-tr" d="M${c.c[0]},${c.c[1]} L${c.p[0]},${c.p[1]}"/><circle class="pl-pt" cx="${c.p[0]}" cy="${c.p[1]}" r="2.3"/></g>`).join("");
  const cases = p.cibles.map((c, i) => `<g class="pl-c${o.classe ? " " + o.classe(i) : ""}" data-i="${i}" transform="translate(${c.c[0]} ${c.c[1]})"><circle r="${r}"/><text y="3.9">${sym(i)}</text></g>`).join("");
  return `<svg class="pl-svg" viewBox="0 0 ${p.w} ${p.h}" role="img" aria-label="${p.t}"><rect class="pl-f" width="${p.w}" height="${p.h}"/>${IMG(p.img)}${p.plus || ""}<g class="pl-rep">${traits}${cases}</g></svg>`;
};
/* ordre de lecture des cases : ordre donné, ou colonne de gauche de haut en bas puis colonne de droite */
H.ordrePlanche = (id) => {
  const p = PL[id];
  if (p.ordre) return p.ordre.slice();
  if (p.sym) return p.cibles.map((c, i) => i);
  return p.cibles.map((c, i) => i).sort((a, b) => { const A = p.cibles[a].c, B = p.cibles[b].c; return (A[0] > p.w / 2) - (B[0] > p.w / 2) || A[1] - B[1]; });
};

/* ================================================================= planches */
/* frise des jours sous l'endomètre : J1 = 15, J5 = 71,6, J14 = 174, J28 = 344 (repères de l'illustration d'origine) */
const FRISE = `<g class="pl-frise"><rect class="r" x="15" y="242" width="56" height="20" rx="5"/><rect class="p" x="74" y="242" width="96" height="20" rx="5"/><rect class="s" x="179" y="242" width="165" height="20" rx="5"/><circle cx="174.5" cy="252" r="3.6"/>`
  + `<text class="pl-t" x="43" y="256">règles</text><text class="pl-t" x="122" y="256">proliférative</text><text class="pl-t" x="261" y="256">sécrétoire</text>`
  + `<text class="pl-t" x="15" y="276">J1</text><text class="pl-t" x="71" y="276">J5</text><text class="pl-t" x="174.5" y="276">J14 : ovulation</text><text class="pl-t" x="338" y="276">J28</text></g>`;

planche("urinaire", { t: "Appareil urinaire", ch: "rein", cr: SERVIER, an: ["u8"],
  l: "Appareil urinaire de l'homme, vu de face : rein droit entier, rein gauche en coupe. Dans le corps, le rein droit est un peu plus bas que le gauche, sous le foie. L'urine descend du bassinet à la vessie par l'uretère, puis sort par l'urètre.",
  w: 358, h: 386.8, img: ["physio-endoc/img/appareil-urinaire.webp", 94, 6, 170, 372.8],
  cibles: [
    { n: "Rein droit", p: [116.4,50.7], c: [15,50.7] },
    { n: "Rein gauche (en coupe)", a: ["rein gauche"], p: [253.6,54.5], c: [343,61.6] },
    { n: "Bassinet (pelvis rénal)", a: ["bassinet","pelvis rénal","pyélon"], p: [225.2,45.1], c: [343,38.1] },
    { n: "Uretère", p: [160,162.6], c: [15,162.6] },
    { n: "Vessie", p: [187.2,209.2], c: [343,209.2] },
    { n: "Orifice de l'uretère", a: ["orifice urétéral","ostium urétéral","méat urétéral","abouchement de l'uretère"], p: [195.8,245.3], c: [343,245.3] },
    { n: "Prostate", p: [164.8,283.7], c: [15,283.7] },
    { n: "Urètre", p: [178.6,334.1], c: [343,334.1] }] });

planche("rein-coupe", { t: "Rein : coupe frontale", ch: "rein", cr: SERVIER, an: ["u4"],
  l: "Coupe frontale du rein : cortex en périphérie, médulla formée de pyramides séparées par les colonnes rénales. La papille, sommet de la pyramide, s'ouvre dans un calice mineur ; les calices confluent vers le bassinet, puis l'uretère.",
  w: 358, h: 366, img: ["physio-endoc/img/rein-coupe.webp", 69, 6, 220, 352],
  cibles: [
    { n: "Colonne rénale (de Bertin)", a: ["colonne rénale","colonne de Bertin","colonne"], p: [148.2,165.1], c: [15,165.1] },
    { n: "Pyramide rénale (de Malpighi)", a: ["pyramide rénale","pyramide de Malpighi","pyramide","médulla rénale","médulla"], p: [130.6,197.8], c: [15,194] },
    { n: "Capsule fibreuse", a: ["capsule rénale","capsule"], p: [76.7,213.7], c: [15,217.5] },
    { n: "Cortex rénal", a: ["cortex"], p: [103.5,248.9], c: [15,248.9] },
    { n: "Papille rénale", a: ["papille"], p: [220.4,87.3], c: [343,87.3] },
    { n: "Bassinet (pelvis rénal)", a: ["bassinet","pelvis rénal","pyélon"], p: [220.4,171.4], c: [343,171.4] },
    { n: "Sinus rénal (hile)", a: ["sinus rénal","hile rénal","hile du rein","hile"], p: [229.9,234.8], c: [343,234.8] },
    { n: "Calice mineur", a: ["petit calice","calice"], p: [197.8,264.7], c: [343,264.7] },
    { n: "Uretère", p: [276.7,308.7], c: [343,308.7] }] });

planche("rein-vaisseaux", { t: "Vaisseaux du rein", ch: "rein", cr: SERVIER, an: ["u1","u2"],
  l: "Reins en coupe, vus de face : l'artère rénale naît de l'aorte et se divise au hile en artères segmentaires, puis interlobaires (entre les pyramides), arquées (à la base des pyramides) et interlobulaires (dans le cortex). Les veines suivent le trajet inverse jusqu'à la veine cave inférieure.",
  w: 358, h: 280.9, img: ["physio-endoc/img/rein-vaisseaux.webp", 4, 32, 350, 214.9],
  ordre: [2, 3, 4, 6, 0, 5, 7, 1, 8],
  cibles: [
    { n: "Artère arquée", a: ["artères arquées","arquée","artère arciforme"], p: [31.7,103.1], c: [31.7,14] },
    { n: "Veine cave inférieure", a: ["VCI"], p: [158,53], c: [158,14] },
    { n: "Aorte abdominale", a: ["aorte"], p: [191.3,53], c: [191.3,14] },
    { n: "Artère rénale", p: [228,111.1], c: [228,14] },
    { n: "Artère segmentaire", a: ["artères segmentaires"], p: [281.5,108], c: [281.5,14] },
    { n: "Artère interlobulaire (radiée du cortex)", a: ["artère interlobulaire","artères interlobulaires","artère corticale radiée"], p: [319,73.3], c: [319,14] },
    { n: "Artère interlobaire", a: ["artères interlobaires"], p: [43.2,135.6], c: [43.2,266.9] },
    { n: "Veine rénale", p: [220.3,122.3], c: [215,266.9] },
    { n: "Uretère", p: [233.2,214], c: [238.5,266.9] }] });

planche("corpuscule", { t: "Corpuscule rénal", ch: "nephron", cr: SERVIER, an: ["u6"],
  l: "Corpuscule rénal en coupe : le glomérule, peloton de capillaires entre deux artérioles, est coiffé par la capsule de Bowman. Le filtrat passe dans la chambre glomérulaire, puis dans le tubule contourné proximal.",
  w: 358, h: 248.1, img: ["physio-endoc/img/corpuscule.webp", 49, 8, 260, 232.1],
  ordre: [0, 1, 3, 2, 4],
  cibles: [
    { n: "Artérioles afférente et efférente (pôle vasculaire)", a: ["artérioles","artériole afférente","artériole efférente","pôle vasculaire","artérioles glomérulaires","artérioles afférente et efférente"], p: [240.8,81.5], c: [343,81.5] },
    { n: "Capillaires glomérulaires (glomérule)", a: ["glomérule","capillaires glomérulaires","capillaire glomérulaire"], p: [194.6,135.4], c: [343,135.4] },
    { n: "Chambre glomérulaire (espace capsulaire)", a: ["chambre glomérulaire","espace capsulaire","espace de Bowman","chambre capsulaire"], p: [241.4,164.7], c: [343,164.7] },
    { n: "Capsule glomérulaire (de Bowman)", a: ["capsule de Bowman","capsule glomérulaire","feuillet pariétal"], p: [102,128.9], c: [15,128.9] },
    { n: "Début du tubule contourné proximal", a: ["tubule contourné proximal","TCP","pôle urinaire","tubule proximal"], p: [78.3,203], c: [15,203] }] });

planche("nephron", { t: "Segments du néphron", ch: "nephron", cr: SERVIER, an: ["u6"],
  l: "Segments du néphron, dans l'ordre du trajet du filtrat : corpuscule rénal, tubule contourné proximal (vert), anse du néphron (bleu), tubule contourné distal (rose), tubule collecteur (jaune).",
  w: 358, h: 321.8, img: ["physio-endoc/img/nephron-couleurs.webp", 29, 28, 300, 285.8],
  ordre: [0, 1, 2, 3, 4, 5, 6],
  cibles: [
    { n: "Glomérule", a: ["capillaires glomérulaires","peloton vasculaire"], p: [58.3,76], c: [15,73.7] },
    { n: "Capsule glomérulaire (de Bowman)", a: ["capsule de Bowman","capsule glomérulaire"], p: [44,94.8], c: [15,97.2] },
    { n: "Tubule contourné proximal", a: ["TCP","tubule proximal"], p: [130.3,62.5], c: [130.3,14] },
    { n: "Anse du néphron : branche descendante", a: ["branche descendante","anse descendante","branche descendante de l'anse de Henle"], p: [154.6,230.5], c: [109.6,230.5] },
    { n: "Anse du néphron : branche ascendante", a: ["branche ascendante","anse ascendante","branche ascendante de l'anse de Henle"], p: [206.8,230.5], c: [251.8,230.5] },
    { n: "Tubule contourné distal", a: ["TCD","tubule distal"], p: [254,90.3], c: [254,14] },
    { n: "Tubule collecteur", a: ["canal collecteur","conduit collecteur"], p: [306.1,238], c: [343,238] }] });

planche("nephron-vaisseaux", { t: "Néphron et ses vaisseaux", ch: "nephron", cr: SERVIER, an: ["u1","u6"],
  l: "Néphron et sa vascularisation : le glomérule est placé entre deux artérioles, puis le sang passe dans les capillaires péritubulaires, au contact des tubules, avant de rejoindre la veine interlobulaire.",
  w: 358, h: 403.7, img: ["physio-endoc/img/nephron-vaisseaux.webp", 59, 28, 240, 367.7],
  ordre: [4, 2, 1, 6, 0, 9, 3, 7, 5, 10, 8, 11],
  cibles: [
    { n: "Artériole efférente", a: ["efférente","artériole glomérulaire efférente"], p: [99.1,70.1], c: [15,70.1] },
    { n: "Glomérule", a: ["capillaires glomérulaires","capillaire glomérulaire"], p: [116.5,96.5], c: [15,96.5] },
    { n: "Artériole afférente", a: ["afférente","artériole glomérulaire afférente"], p: [109.1,129.6], c: [15,129.6] },
    { n: "Veine interlobulaire", a: ["veine radiée du cortex"], p: [66.7,161.7], c: [15,156.6] },
    { n: "Artère interlobulaire", a: ["artère radiée du cortex"], p: [82.4,175.1], c: [15,180.1] },
    { n: "Anse du néphron : branche descendante", a: ["branche descendante","anse descendante"], p: [191,248.6], c: [15,248.6] },
    { n: "Capsule glomérulaire (de Bowman)", a: ["capsule de Bowman","capsule glomérulaire"], p: [141.2,81.5], c: [141.2,14] },
    { n: "Tubule contourné proximal", a: ["TCP","tubule proximal"], p: [183.3,34], c: [183.3,14] },
    { n: "Tubule contourné distal", a: ["TCD","tubule distal"], p: [250.2,56.1], c: [343,55.4] },
    { n: "Capillaires péritubulaires", a: ["capillaire péritubulaire","réseau péritubulaire"], p: [263.2,78.1], c: [343,78.9] },
    { n: "Anse du néphron : branche ascendante", a: ["branche ascendante","anse ascendante"], p: [202.4,241.9], c: [343,241.9] },
    { n: "Tubule collecteur", a: ["canal collecteur","conduit collecteur"], p: [276.9,312.1], c: [343,312.1] }] });

planche("vessie", { t: "Vessie ouverte", ch: "miction", cr: SERVIER, an: ["u8"],
  l: "Vessie ouverte, vue de face : les deux orifices des uretères et l'orifice interne de l'urètre délimitent le trigone. Les uretères traversent la paroi en oblique : le muscle les comprime quand la vessie se remplit.",
  w: 358, h: 335.4, img: ["physio-endoc/img/vessie.webp", 79, 6, 200, 321.4],
  cibles: [
    { n: "Uretère", p: [116.9,63.1], c: [15,63.1] },
    { n: "Plis de la muqueuse", a: ["muqueuse","plis vésicaux","muqueuse vésicale"], p: [132.6,157.8], c: [15,157.8] },
    { n: "Orifice de l'uretère", a: ["orifice urétéral","ostium urétéral","méat urétéral"], p: [134.4,201.4], c: [15,201.4] },
    { n: "Sphincter lisse de l'urètre (interne)", a: ["sphincter lisse","sphincter interne","sphincter interne de l'urètre","sphincter urétral interne"], p: [167.2,264.6], c: [15,264.6] },
    { n: "Muscle détrusor", a: ["détrusor","paroi musculaire","muscle vésical"], p: [266.9,177.4], c: [343,177.4] },
    { n: "Trigone vésical", a: ["trigone"], p: [179,224.6], c: [343,224.6] },
    { n: "Orifice interne de l'urètre (col vésical)", a: ["col vésical","orifice interne de l'urètre","col de la vessie","ostium interne de l'urètre"], p: [177.9,256.7], c: [343,256.7] },
    { n: "Urètre", p: [179.4,288.1], c: [343,288.1] }] });

planche("genital-m", { t: "Appareil génital masculin", ch: "masculin", cr: SERVIER, an: ["m9"],
  l: "Appareil génital de l'homme, vue de trois quarts : le conduit déférent quitte l'épididyme, contourne la vessie et rejoint la vésicule séminale ; l'urètre traverse la prostate (partie prostatique), le périnée (partie membranacée), puis le corps spongieux.",
  w: 358, h: 368.2, img: ["physio-endoc/img/genital-m.webp", 64, 6, 230, 354.2],
  cibles: [
    { n: "Vessie", p: [144.5,121], c: [15,121] },
    { n: "Prostate", p: [153.7,156], c: [15,156] },
    { n: "Corps caverneux", p: [133,245.2], c: [15,245.2] },
    { n: "Gland du pénis", a: ["gland"], p: [121.5,318.8], c: [15,318.8] },
    { n: "Méat urétral (ostium externe de l'urètre)", a: ["méat urétral","ostium externe de l'urètre","méat urinaire","orifice externe de l'urètre"], p: [135.8,345.9], c: [15,345.9] },
    { n: "Uretère", p: [247.1,75], c: [343,75] },
    { n: "Vésicule séminale", a: ["vésicules séminales","glande séminale"], p: [227.3,104.4], c: [343,104.4] },
    { n: "Conduit déférent", a: ["canal déférent","déférent"], p: [254.4,139.4], c: [343,139.4] },
    { n: "Urètre membranacé", a: ["urètre, partie membranacée","partie membranacée de l'urètre"], p: [196.9,185.9], c: [343,185.4] },
    { n: "Corps spongieux (urètre spongieux)", a: ["corps spongieux","urètre spongieux","bulbe du pénis"], p: [208.9,208.4], c: [343,208.9] },
    { n: "Épididyme", p: [234.2,277.4], c: [343,277.2] },
    { n: "Testicule", p: [211.2,300.4], c: [343,300.7] }] });

planche("testicule", { t: "Testicule et épididyme", ch: "masculin", cr: SERVIER, an: ["m7","m8","m9"],
  l: "Testicule en coupe : les spermatozoïdes formés dans les tubules séminifères contournés passent par le rete testis, les canalicules efférents, puis l'épididyme (tête, corps, queue), où leur maturation se termine, avant le conduit déférent.",
  w: 358, h: 389.9, img: ["physio-endoc/img/testicule.webp", 96, 6, 165, 375.9],
  cibles: [
    { n: "Plexus pampiniforme (veines testiculaires)", a: ["plexus pampiniforme","veines testiculaires","plexus veineux pampiniforme"], p: [157.3,130], c: [15,130] },
    { n: "Conduit déférent", a: ["canal déférent","déférent"], p: [120.1,195.8], c: [15,188.4] },
    { n: "Canalicules efférents", a: ["conduits efférents","canaux efférents","conduit efférent"], p: [165.9,204.5], c: [15,211.9] },
    { n: "Rete testis", a: ["réseau testiculaire","rété testis"], p: [152.4,246.5], c: [15,246.5] },
    { n: "Corps de l'épididyme", a: ["corps épididymaire"], p: [119.7,286], c: [15,286] },
    { n: "Queue de l'épididyme", a: ["queue épididymaire"], p: [169.3,369.1], c: [15,369.1] },
    { n: "Cordon spermatique", a: ["cordon"], p: [193.7,54.9], c: [343,54.9] },
    { n: "Artère testiculaire", p: [183.2,111.2], c: [343,111.2] },
    { n: "Tête de l'épididyme", a: ["tête épididymaire"], p: [194.5,185.7], c: [343,185.7] },
    { n: "Tubules séminifères contournés", a: ["tubes séminifères contournés","tubules séminifères","TSC","tubes séminifères"], p: [220,246.5], c: [343,246.5] },
    { n: "Cavité de la tunique vaginale", a: ["tunique vaginale","vaginale"], p: [251.2,276.6], c: [343,276.6] },
    { n: "Albuginée", a: ["tunique albuginée"], p: [205,325.5], c: [343,325.5] }] });

planche("spermatogenese", { t: "Spermatogenèse et spermatozoïde", ch: "spermato", cr: SERVIER, an: ["m1","m8","f2"],
  l: "À gauche, les étapes de la spermatogenèse : mitoses des spermatogonies, puis méiose ; un spermatocyte I donne quatre spermatozoïdes. À droite, un spermatozoïde mûr.",
  w: 358, h: 372.3, img: ["physio-endoc/img/spermatogenese.webp", 72, 6, 215, 358.3],
  cibles: [
    { n: "Spermatogonies A (cellules souches)", a: ["spermatogonie A","spermatogonies A","spermatogonie","spermatogonies","cellules souches"], p: [107.8,28.2], c: [15,28.2] },
    { n: "Spermatogonie B", a: ["spermatogonies B"], p: [129.3,74.8], c: [15,74.8] },
    { n: "Spermatocyte I", a: ["spermatocyte primaire","spermatocyte de premier ordre"], p: [130.1,125], c: [15,125] },
    { n: "Spermatocytes II", a: ["spermatocyte II","spermatocyte secondaire","spermatocyte de deuxième ordre"], p: [105,165.5], c: [15,165.5] },
    { n: "Spermatides", a: ["spermatide"], p: [83.5,203.1], c: [15,203.1] },
    { n: "Spermatozoïdes en fin de formation", a: ["spermatozoïde","spermatozoïdes","spermiogenèse"], p: [86.3,281.9], c: [15,281.9] },
    { n: "Tête (acrosome et noyau)", a: ["tête","acrosome","noyau"], p: [259.8,46.1], c: [343,46.1] },
    { n: "Pièce intermédiaire (mitochondries)", a: ["pièce intermédiaire","mitochondries"], p: [262.3,124.3], c: [343,124.3] },
    { n: "Flagelle", a: ["queue"], p: [241.9,256.8], c: [343,256.8] }] });

planche("genital-f", { t: "Appareil génital féminin", ch: "feminin", cr: SERVIER, an: ["f5","f9"],
  l: "Appareil génital de la femme, vue de trois quarts : l'utérus, antéversé, repose sur la vessie ; l'ovaire est coiffé par les franges de la trompe et relié à l'utérus par son ligament propre.",
  w: 358, h: 315.1, img: ["physio-endoc/img/genital-f.webp", 56, 6, 245, 301.1],
  cibles: [
    { n: "Uretère", p: [109.1,47.3], c: [15,47.3] },
    { n: "Utérus", a: ["corps de l'utérus"], p: [156.4,150.6], c: [15,150.6] },
    { n: "Vessie", p: [138.7,200.8], c: [15,200.8] },
    { n: "Urètre", p: [193,269.3], c: [15,269.3] },
    { n: "Trompe utérine", a: ["trompe de Fallope","trompe","tube utérin"], p: [259.7,118.2], c: [343,112.6] },
    { n: "Franges de la trompe (pavillon)", a: ["franges","pavillon de la trompe","pavillon","infundibulum","fimbriae"], p: [270.3,145.3], c: [343,136.1] },
    { n: "Ovaire", p: [263.8,161.9], c: [343,159.6] },
    { n: "Ligament propre de l'ovaire", a: ["ligament ovarien","ligament utéro-ovarien"], p: [237.8,168.9], c: [343,183.1] },
    { n: "Col de l'utérus", a: ["col utérin","col","cervix"], p: [216.6,203.8], c: [343,206.6] },
    { n: "Vagin", p: [218.3,248], c: [343,248] }] });

planche("uterus", { t: "Utérus, trompes et ovaires", ch: "feminin", cr: SERVIER, an: ["f5","f6","f9","f14"],
  l: "Utérus, trompes et vagin ouverts, vus de face : la fécondation a lieu dans l'ampoule de la trompe, l'implantation dans l'endomètre.",
  w: 358, h: 273.6, img: ["physio-endoc/img/uterus.webp", 19, 28, 320, 239.6],
  ordre: [0, 10, 9, 8, 11, 6, 7, 1, 2, 3, 4, 5],
  cibles: [
    { n: "Fond de l'utérus (fundus)", a: ["fundus","fond utérin","fond de l'utérus"], p: [179,34.4], c: [179,14] },
    { n: "Isthme de la trompe", a: ["isthme"], p: [253.7,75.6], c: [253.7,14] },
    { n: "Ampoule de la trompe", a: ["ampoule","ampoule tubaire"], p: [327.6,81.3], c: [327.6,14] },
    { n: "Infundibulum et franges de la trompe", a: ["infundibulum","franges","pavillon","pavillon de la trompe"], p: [318.7,106.9], c: [327.6,141.1] },
    { n: "Ovaire", p: [294.6,116.9], c: [299.9,147.1] },
    { n: "Ligament propre de l'ovaire", a: ["ligament ovarien","ligament utéro-ovarien"], p: [256.5,97.7], c: [264.3,134.7] },
    { n: "Col de l'utérus", a: ["col utérin","col","cervix"], p: [198.6,172], c: [235.9,177.3] },
    { n: "Vagin", p: [180.8,220], c: [235.9,220] },
    { n: "Endomètre", a: ["muqueuse utérine"], p: [170.1,119.7], c: [102.6,163.1] },
    { n: "Myomètre", a: ["muscle utérin"], p: [141.7,104.4], c: [102.6,132.9] },
    { n: "Cavité utérine", a: ["cavité de l'utérus"], p: [179,88.4], c: [65.2,49.3] },
    { n: "Canal du col", a: ["canal cervical","endocol"], p: [179,157.8], c: [115,195.1] }] });

planche("ovaire", { t: "Ovaire : évolution d'un follicule", ch: "ovogenese", cr: SERVIER, an: ["f12","f15"],
  l: "Ovaire en coupe : les stades d'un même follicule sont réunis sur une seule image. Du follicule primordial au follicule mûr, puis ovulation ; le follicule rompu devient le corps jaune, puis le corps blanc.",
  w: 358, h: 251.7, img: ["physio-endoc/img/ovaire.webp", 9, 30, 340, 189.7],
  ordre: [2, 1, 0, 4, 5, 6, 7, 8, 3],
  cibles: [
    { n: "Follicule secondaire", a: ["follicules secondaires"], p: [105.9,47], c: [105.9,14] },
    { n: "Follicules primaires", a: ["follicule primaire"], p: [179.7,55.8], c: [179.7,14] },
    { n: "Follicules primordiaux", a: ["follicule primordial"], p: [219.5,69.8], c: [219.5,14] },
    { n: "Vaisseaux de la médulla", a: ["vaisseaux ovariens","artère et veine ovariennes","médulla"], p: [247,88.5], c: [247,14] },
    { n: "Follicule mûr (de De Graaf)", a: ["follicule mûr","follicule de De Graaf","follicule de Graaf","follicule mature"], p: [43,111.6], c: [43,237.7] },
    { n: "Ovocyte II libéré (ovulation)", a: ["ovocyte II","ovocyte secondaire","ovulation","ovocyte"], p: [81.1,208.2], c: [77.9,237.7] },
    { n: "Follicule rompu (corps hémorragique)", a: ["follicule rompu","corps hémorragique","corps rouge"], p: [98.1,169.4], c: [101.4,237.7] },
    { n: "Corps jaune", p: [198,164.3], c: [198,237.7] },
    { n: "Corps blanc", a: ["corpus albicans"], p: [252.1,129.3], c: [252.1,237.7] }] });

planche("fecondation", { t: "De l'ovulation à la nidation", ch: "ovogenese", cr: SERVIER, an: ["f6","f7","f8"],
  l: "De l'ovulation à la nidation : l'ovocyte II est capté par la trompe et fécondé dans l'ampoule ; le zygote se segmente en descendant vers l'utérus, puis le blastocyste s'implante dans l'endomètre.",
  w: 358, h: 310.7, img: ["physio-endoc/img/fecondation.webp", 29, 28, 300, 274.7],
  ordre: [4, 3, 0, 1, 2, 6, 7, 8, 5],
  cibles: [
    { n: "Fécondation (dans l'ampoule)", a: ["fécondation"], p: [49.7,108], c: [49.7,14] },
    { n: "Segmentation (stade 2 cellules)", a: ["segmentation","stade 2 cellules","deux cellules","zygote"], p: [82.3,103.7], c: [82.3,14] },
    { n: "Morula", p: [191.3,103.7], c: [191.3,14] },
    { n: "Ovocyte II", a: ["ovocyte secondaire","ovocyte"], p: [53.3,146], c: [15,143.9] },
    { n: "Ovulation", a: ["follicule rompu"], p: [71,165.3], c: [15,167.4] },
    { n: "Corps jaune", p: [85,186], c: [69,224.7] },
    { n: "Nidation (implantation du blastocyste)", a: ["nidation","implantation","blastocyste"], p: [291,140], c: [343,140] },
    { n: "Endomètre", a: ["muqueuse utérine"], p: [294,184.7], c: [343,184.7] },
    { n: "Myomètre", a: ["muscle utérin"], p: [242.3,174.7], c: [185.7,214.7] }] });

planche("endometre", { t: "Endomètre au cours du cycle", ch: "cycle", cr: SERVIER, an: ["f4","f13","f14"],
  l: "Endomètre du premier au vingt-huitième jour : la couche fonctionnelle est éliminée pendant les règles, puis reconstruite à partir de la couche basale ; ses glandes et ses artères spiralées se développent jusqu'à la fin du cycle.",
  w: 358, h: 282.3, img: ["physio-endoc/img/cycle-uterin.webp", 9, 30, 340, 202.3],
  plus: FRISE,
  ordre: [0, 1, 2, 3, 4, 5, 6],
  cibles: [
    { n: "Règles (couche fonctionnelle éliminée)", a: ["règles","menstruation","flux menstruel"], p: [52.5,98], c: [52.5,14] },
    { n: "Couche basale", a: ["basale"], p: [78.7,184.7], c: [73.6,142.2] },
    { n: "Myomètre", a: ["muscle utérin"], p: [121.2,195.9], c: [99.1,118.4] },
    { n: "Veine de l'endomètre", a: ["veine","veinule"], p: [170.8,142.2], c: [170.8,14] },
    { n: "Couche fonctionnelle", a: ["fonctionnelle"], p: [258.9,103.1], c: [256.7,14] },
    { n: "Glande utérine", a: ["glandes utérines","glandes endométriales","glande"], p: [281,98], c: [280.2,14] },
    { n: "Artère spiralée", a: ["artères spiralées","artériole spiralée","artérioles spiralées"], p: [300.7,103.1], c: [303.7,14] }] });

planche("hypophyse", { t: "Hypothalamus et hypophyse", ch: "glandes", cr: SERVIER, an: ["e1","e10","u11"],
  l: "Hypothalamus et hypophyse, vus de profil : l'adénohypophyse reçoit les hormones de l'hypothalamus par le système porte hypothalamo-hypophysaire ; la neurohypophyse reçoit l'ADH et l'ocytocine par les axones.",
  w: 358, h: 288, img: ["physio-endoc/img/hypophyse.webp", 54, 6, 250, 274],
  cibles: [
    { n: "Hypothalamus", p: [106.6,32.3], c: [15,32.3] },
    { n: "Artère hypophysaire supérieure", a: ["artère hypophysaire"], p: [152.7,73.8], c: [15,73.8] },
    { n: "Réseau capillaire primaire", a: ["plexus primaire","réseau primaire","plexus capillaire primaire"], p: [173.1,114.6], c: [15,114.6] },
    { n: "Veines portes hypophysaires", a: ["veine porte","veines portes","système porte","système porte hypothalamo-hypophysaire"], p: [167.8,145.8], c: [15,145.8] },
    { n: "Réseau capillaire secondaire", a: ["plexus secondaire","réseau secondaire","plexus capillaire secondaire"], p: [162.6,200.1], c: [15,198.2] },
    { n: "Adénohypophyse (lobe antérieur)", a: ["adénohypophyse","lobe antérieur","antéhypophyse"], p: [134.3,219.8], c: [15,221.7] },
    { n: "Neurones producteurs d'ADH et d'ocytocine", a: ["neurones hypothalamiques","neurones sécréteurs","neurones de l'hypothalamus","corps cellulaires"], p: [244.1,43.2], c: [343,43.2] },
    { n: "Infundibulum (tige pituitaire)", a: ["infundibulum","tige pituitaire","tige hypophysaire"], p: [189.2,145.8], c: [343,145.8] },
    { n: "Veine hypophysaire", a: ["veines hypophysaires"], p: [251.4,204], c: [343,200.2] },
    { n: "Neurohypophyse (lobe postérieur)", a: ["neurohypophyse","lobe postérieur","posthypophyse"], p: [235.3,219.8], c: [343,223.7] }] });

planche("thyroide", { t: "Thyroïde et parathyroïdes", ch: "glandes", cr: SERVIER, an: ["e3"],
  l: "Glande thyroïde vue de derrière : deux lobes réunis par l'isthme, et quatre petites glandes parathyroïdes sur la face postérieure.",
  w: 358, h: 234, img: ["physio-endoc/img/thyroide-arriere.webp", 64, 8, 230, 218],
  cibles: [
    { n: "Lobe de la thyroïde", a: ["lobe latéral","lobe latéral de la thyroïde","lobe thyroïdien"], p: [91.6,128.5], c: [15,128.5] },
    { n: "Glande parathyroïde", a: ["parathyroïde","glandes parathyroïdes","parathyroïdes"], p: [110.9,84.4], c: [15,84.4] },
    { n: "Isthme de la thyroïde", a: ["isthme"], p: [173.5,123], c: [343,123] },
    { n: "Lobe pyramidal", a: ["pyramide de Lalouette"], p: [171.2,42.5], c: [343,42.5] }] });

planche("surrenale", { t: "Glande surrénale", ch: "glandes", cr: SERVIER, an: ["e3","u9"],
  l: "En haut, la surrénale au pôle supérieur du rein, puis en coupe : cortex autour de la médulla. En bas, les couches grossies : sous la capsule, zones glomérulée (aldostérone), fasciculée (cortisol) et réticulée (androgènes), puis médulla (adrénaline, noradrénaline).",
  w: 358, h: 334.8, img: ["physio-endoc/img/surrenale.webp", 64, 6, 230, 320.8],
  cibles: [
    { n: "Glande surrénale", a: ["surrénale"], p: [117.3,29], c: [15,29] },
    { n: "Rein", p: [88.2,96.8], c: [15,96.8] },
    { n: "Zone fasciculée", a: ["fasciculée"], p: [164.8,234.5], c: [15,234.5] },
    { n: "Zone réticulée", a: ["réticulée"], p: [166.3,268.7], c: [15,268.7] },
    { n: "Médulla (médullosurrénale)", a: ["médulla","médullosurrénale"], p: [245.6,66.5], c: [343,66.5] },
    { n: "Cortex (corticosurrénale)", a: ["cortex","corticosurrénale"], p: [275.8,134.3], c: [343,134.3] },
    { n: "Capsule de la surrénale", a: ["capsule"], p: [209.3,165.8], c: [343,165.8] },
    { n: "Zone glomérulée", a: ["glomérulée"], p: [197.2,198.5], c: [343,198.5] }] });

planche("ilot", { t: "Pancréas : îlot et acinus", ch: "hormones", cr: SERVIER,
  l: "Pancréas grossi : l'îlot pancréatique (partie endocrine) libère ses hormones dans les capillaires ; les acinus (partie exocrine) déversent les enzymes digestives dans un conduit.",
  w: 358, h: 277.4, img: ["physio-endoc/img/ilot.webp", 64, 6, 230, 263.4],
  cibles: [
    { n: "Îlot pancréatique (de Langerhans)", a: ["îlot pancréatique","îlot de Langerhans","îlot","partie endocrine"], p: [186.2,169.5], c: [343,169.5] },
    { n: "Acinus (partie exocrine)", a: ["acinus","partie exocrine","cellules exocrines"], p: [240.8,95.8], c: [343,95.8] },
    { n: "Conduit excréteur", a: ["conduit","canal excréteur","conduit pancréatique"], p: [94.2,70], c: [15,70] },
    { n: "Capillaire sanguin", a: ["capillaire","vaisseau sanguin"], p: [121.5,160.2], c: [15,160.2] }] });


/* ================================================================= schémas de fiche tirés des planches */
const S = (H.schemas = {});
for (const [id, p] of Object.entries(PL)) S[id] = { l: p.l, cr: p.cr, v: p.v, svg: H.svgPlanche(id), planche: id };

/* ================================================================= schémas fonctionnels : briques */
const f1 = (n) => Math.round(n * 10) / 10;
const svg = (w, h, corps, titre) => `<svg class="ph-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${titre}">${corps}</svg>`;
const T = (x, y, t, c, a) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a || "middle"}"${c ? ` class="${c}"` : ""}>${t}</text>`;
const P = (d, c) => `<path class="${c}" d="${d}"/>`;
const C = (x, y, r, c) => `<circle class="${c}" cx="${f1(x)}" cy="${f1(y)}" r="${r}"/>`;
const E = (x, y, rx, ry, c) => `<ellipse class="${c}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const RC = (x, y, w, h, c, r) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r == null ? 10 : r}"/>`;
/* flèche ; c = couleur (e eau, s sel, h hormone, r rouge, v vert ; vide = encre) */
const F = (d, c) => `<path class="ph-f${c ? " " + c : ""}" d="${d}" marker-end="url(#ph-m${c ? "-" + c : ""})"/>`;
/* boîte centrée en (x, y) : première ligne en gras */
const B = (x, y, w, lignes, c) => { const h = lignes.length * 15 + 13; return RC(f1(x - w / 2), f1(y - h / 2), w, h, "ph-b " + (c || "")) + lignes.map((t, i) => T(x, y - h / 2 + 18 + i * 15, t, i ? "ts tm" : "ts2 tb")).join(""); };
const PIL = (x, y, w, t, c) => RC(f1(x - w / 2), y - 15, w, 30, "ph-b " + (c || ""), 15) + T(x, y + 4.5, t, "ts2 tb");
const NUM = (x, y, n) => `<g class="ph-n" data-on="${n}">${C(x, y, 10)}${T(x, y + 4.2, n)}</g>`.replace('class="undefined" ', "");
const on = (e, x) => `<g data-on="${e}">${x}</g>`, seul = (e, x) => `<g data-seul="${e}">${x}</g>`;
/* membrane : bicouche horizontale centrée en y, sans les intervalles [a, b] */
const MEMBRANE = (x0, x1, y, trous) => {
  let s = `<rect class="ph-mb" x="${x0}" y="${y - 11}" width="${x1 - x0}" height="22"/>`;
  for (let x = x0 + 5; x < x1; x += 9) {
    if ((trous || []).some(([a, b]) => x > a - 5 && x < b + 5)) continue;
    s += `<path class="ph-lip" d="M${f1(x)},${y - 6} V${y - 1} M${f1(x)},${y + 6} V${y + 1}"/>` + C(x, y - 8.5, 3.2, "ph-tete") + C(x, y + 8.5, 3.2, "ph-tete");
  }
  return s;
};
const HL = (x, y) => `<path class="ph-hl" d="M${x},${y - 8} l8,8 l-8,8 l-8,-8 Z"/>`; // hormone liposoluble : losange
const HH = (x, y) => C(x, y, 7, "ph-hh"); // hormone hydrosoluble : rond
/* double hélice horizontale */
const ADN = (x0, x1, y) => {
  let a = "", b = "", r = "";
  for (let x = x0; x <= x1; x += 4) { const s = Math.sin((x - x0) / 9) * 9; a += `${a ? "L" : "M"}${x},${f1(y + s)} `; b += `${b ? "L" : "M"}${x},${f1(y - s)} `; if ((x - x0) % 8 === 4) r += `M${x},${f1(y + s)} V${f1(y - s)} `; }
  return P(r, "ph-adn-b") + P(a, "ph-adn") + P(b, "ph-adn");
};

/* ---------- hormone liposoluble : quatre étapes ---------- */
S["act-lipo"] = { l: "Hormone liposoluble : elle traverse la membrane et règle l'expression des gènes.",
pas: [
  ["Diffusion", "L'hormone se détache de sa protéine de transport, passe du sang au liquide interstitiel, puis <b>traverse la bicouche lipidique</b> de la membrane plasmique."],
  ["Liaison au récepteur", "Dans la cellule cible, elle active son <b>récepteur</b>, dans le cytoplasme ou dans le noyau. Le complexe hormone-récepteur se fixe à l'ADN et modifie l'<b>expression des gènes</b>."],
  ["ARNm et protéines", "L'ADN est transcrit en <b>ARN messager</b>, qui quitte le noyau. Sur les <b>ribosomes</b>, il est traduit en nouvelles protéines, souvent des enzymes."],
  ["Réponse", "Les <b>nouvelles protéines</b> modifient l'activité de la cellule : c'est la réponse à l'hormone."]
],
svg: svg(360, 372, RC(0, 4, 360, 54, "ph-sang", 0) + RC(0, 117, 360, 251, "ph-cyto", 0) + T(352, 24, "sang", "ts tm", "end") + T(10, 82, "liquide interstitiel", "ts tm", "start")
  + MEMBRANE(0, 360, 106) + T(10, 136, "cytoplasme", "ts tm", "start")
  + E(150, 214, 128, 62, "ph-noy") + T(62, 188, "noyau", "ts tm", "start")
  + E(74, 32, 28, 16, "ph-prot") + HL(74, 32) + T(108, 28, "protéine", "ts", "start") + T(108, 42, "de transport", "ts", "start") + HL(238, 32) + T(252, 42, "hormone libre", "ts", "start")
  + on("1", F("M238,44 C240,90 214,132 184,163", "h") + HL(227, 106))
  + on("2 3", ADN(52, 248, 230)) + on("2", P("M152,176 h36 v14 a18,14 0 0 1 -36,0 Z", "ph-rec") + HL(170, 176) + T(195, 196, "récepteur", "ts tb", "start") + P("M170,204 V218", "ph-l"))
  + on("2 3", T(66, 256, "ADN", "ts tm", "start"))
  + on("3", T(222, 263, "ARNm", "ts tb", "end") + E(304, 281, 24, 9, "ph-rib") + E(304, 302, 28, 13, "ph-rib") + P("M196,242 q5,-7 10,0 t10,0 t10,0 t10,2 t10,8 t10,9 t10,10 t10,10 t10,6 t10,2 t10,0 t10,0 t10,0", "ph-arn") + T(306, 332, "ribosome", "ts tb"))
  + on("3 4", [[276, 312], [265, 319], [254, 325], [243, 330], [232, 335]].map(([x, y]) => C(x, y, 5.4, "ph-aa")).join("") + T(262, 352, "protéines", "ts tb"))
  + on("4", F("M222,341 H214", "") + PIL(108, 341, 204, "activité de la cellule modifiée", "v"))
  + NUM(262, 84, 1) + NUM(134, 182, 2) + NUM(344, 262, 3) + NUM(14, 316, 4), "Action d'une hormone liposoluble en quatre étapes") };

/* ---------- hormone hydrosoluble : quatre étapes ---------- */
const NIV = [[206, 198], [150, 262], [122, 178, 234, 290], [108, 136, 164, 192, 220, 248, 276, 304]], NY = [186, 214, 252, 290];
S["act-hydro"] = { l: "Hormone hydrosoluble : elle reste dehors, un second messager agit à sa place.",
pas: [
  ["Premier messager", "L'hormone, qui ne traverse pas la membrane, se lie à un <b>récepteur</b> : une protéine transmembranaire de la cellule cible."],
  ["Second messager", "Le récepteur activé fait apparaître un <b>second messager</b> dans le cytoplasme, souvent l'<b>AMP cyclique</b>."],
  ["Cascade", "Le second messager active des enzymes, qui en activent d'autres : la <b>cascade</b> multiplie l'effet à chaque étape. C'est l'<b>amplification</b>."],
  ["Réponse", "Les protéines modifiées donnent la <b>réponse</b> : synthèse, sécrétion, changement de perméabilité, contraction."]
],
svg: svg(360, 372, RC(0, 4, 360, 54, "ph-sang", 0) + RC(0, 117, 360, 251, "ph-cyto", 0) + T(352, 24, "sang", "ts tm", "end") + T(352, 82, "liquide interstitiel", "ts tm", "end")
  + MEMBRANE(0, 360, 106, [[70, 98]]) + T(352, 136, "cytoplasme", "ts tm", "end")
  + HH(120, 26) + HH(148, 40) + HH(176, 24) + T(192, 45, "hormone libre", "ts", "start")
  + on("1", F("M114,34 C104,44 92,52 86,66", "e") + P("M70,86 q14,12 28,0 V124 a14,8 0 0 1 -28,0 Z", "ph-rec") + HH(84, 83) + T(64, 92, "récepteur", "ts tb", "end"))
  + on("2", F("M90,136 C100,152 112,160 124,163", "") + PIL(212, 164, 178, "AMPc : second messager", "h"))
  + on("3", P("M206,182 L92,306 H320 Z", "ph-ampl") + NIV[1].map((x) => P(`M206,180 L${x},${NY[1]}`, "ph-l")).join("") + NIV[2].map((x, i) => P(`M${NIV[1][i >> 1]},${NY[1]} L${x},${NY[2]}`, "ph-l")).join("") + NIV[3].map((x, i) => P(`M${NIV[2][i >> 1]},${NY[2]} L${x},${NY[3]}`, "ph-l")).join("")
    + [1, 2, 3].map((n) => NIV[n].map((x) => C(x, NY[n], 8 - n, "ph-enz")).join("")).join("") + T(8, 240, "cascade", "ts tb", "start") + T(8, 255, "d'enzymes", "ts tb", "start"))
  + on("4", F("M206,308 V320", "") + PIL(206, 341, 180, "réponse de la cellule", "v"))
  + NUM(114, 84, 1) + NUM(318, 164, 2) + NUM(18, 218, 3) + NUM(92, 341, 4), "Action d'une hormone hydrosoluble en quatre étapes") };

/* ---------- système rénine-angiotensine-aldostérone : cinq étapes ---------- */
S.sraa = { l: "Du rein au rein : la chaîne qui relève le volume sanguin et la pression artérielle.",
pas: [
  ["Le rein libère la rénine", "Quand la <b>pression baisse</b> dans l'artère rénale, ou sous l'effet du système sympathique, le rein libère une enzyme : la <b>rénine</b>."],
  ["Angiotensine I", "La rénine transforme l'<b>angiotensinogène</b>, protéine produite par le <b>foie</b>, en <b>angiotensine I</b>, presque inactive."],
  ["Angiotensine II", "Surtout dans les <b>poumons</b>, l'<b>enzyme de conversion</b> transforme l'angiotensine I en <b>angiotensine II</b>, la forme active."],
  ["Trois effets", "L'angiotensine II <b>contracte les vaisseaux</b>, stimule la <b>corticosurrénale</b> et <b>freine la rénine</b> (rétro-inhibition)."],
  ["Aldostérone", "L'<b>aldostérone</b> fait réabsorber le sodium dans le tubule contourné distal ; l'eau suit. <b>Volume sanguin et pression artérielle remontent.</b>"]
],
svg: svg(360, 462, on("1", RC(30, 6, 300, 30, "ph-b r", 15) + T(180, 26, "Baisse de pression dans l'artère rénale", "ts tb") + F("M62,36 V58", "r") + B(62, 82, 112, ["Rein", "libère la rénine"], "u"))
  + on("2", F("M286,82 H270", "") + B(320, 82, 66, ["Foie"], "") + PIL(200, 82, 136, "Angiotensinogène", "") + F("M200,98 V146", "") + F("M70,106 C76,126 120,124 192,122", "u") + T(132, 116, "rénine", "ts tb") + PIL(200, 164, 128, "Angiotensine I", ""))
  + on("3", F("M200,180 V228", "") + B(312, 207, 92, ["Poumons", "enzyme", "de conversion"], "e") + F("M266,205 H208", "e"))
  + on("3 4", PIL(200, 246, 130, "Angiotensine II", "h"))
  + on("4", F("M265,250 C290,250 308,252 308,265", "r") + B(306, 288, 106, ["Vaisseaux", "vasoconstriction"], "r") + P("M134,246 H18 V112", "ph-frein") + P("M11,111 H25", "ph-frein-b") + T(26, 239, "freine la rénine", "ts tb", "start") + F("M156,262 C146,272 130,275 112,278", "h"))
  + on("4 5", B(82, 302, 134, ["Corticosurrénale", "stimulée"], "s"))
  + on("5", F("M96,326 C100,340 116,342 130,342", "s") + PIL(200, 342, 132, "Aldostérone", "s") + F("M200,358 V368", "") + B(200, 392, 176, ["Tubule distal", "Na⁺ réabsorbé, l'eau suit"], "e") + F("M200,414 V424", ""))
  + on("4 5", F("M308,310 V424", "r")) + on("5", RC(10, 428, 340, 30, "ph-b v", 15) + T(180, 448, "Volume sanguin et pression artérielle en hausse", "ts tb"))
  + NUM(16, 21, 1) + NUM(252, 124, 2) + NUM(178, 204, 3) + NUM(200, 276, 4) + NUM(60, 356, 5), "Système rénine-angiotensine-aldostérone en cinq étapes") };

/* ---------- bilan du néphron : six étapes sur la planche ---------- */
const NX = (x) => f1(29 + x * 0.375), NYY = (y) => f1(34 + y * 0.375);
const np = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) => NX(+x) + "," + NYY(+y));
const FP = (d, c) => `<path class="ph-f pl ${c}" d="${np(d)}" marker-end="url(#ph-p-${c})"/>`;
const TP = (x, y, t, a) => T(NX(x), NYY(y), t, "pl-t", a);
const HALO = (e, d) => seul(e, `<path class="ph-halo" d="${np(d)}"/>`);
S["nephron-pas"] = { l: "Trajet du filtrat dans le néphron : ce qui sort du tubule retourne au sang.",
pas: [
  ["Corpuscule rénal : filtration", "La pression du sang pousse l'eau et les petites molécules du glomérule vers la capsule. <b>20 % du plasma</b> est filtré ; les grosses protéines et les cellules restent dans le sang."],
  ["Tubule contourné proximal : l'essentiel", "Réabsorption <b>massive</b> : eau, sodium, chlore, bicarbonate, et <b>tout le glucose et tous les acides aminés</b>. Il reste 30 % du volume filtré."],
  ["Anse, branche descendante : l'eau", "La médulla est de plus en plus concentrée : l'<b>eau</b> quitte le tubule."],
  ["Anse, branche ascendante : le sel", "La paroi est <b>imperméable à l'eau</b>. Le <b>sodium et le chlore</b> sortent seuls : ils concentrent la médulla."],
  ["Tubule contourné distal : aldostérone", "Sous l'influence de l'<b>aldostérone</b>, le <b>sodium</b> est réabsorbé, en échange d'un ion <b>K⁺ ou H⁺</b>."],
  ["Tubule collecteur : ADH", "Avec l'<b>ADH</b>, les canaux à eau s'ouvrent : l'<b>eau</b> retourne au sang et l'urine est concentrée. Sans ADH, l'urine est abondante et claire."]
],
svg: `<svg class="pl-svg" viewBox="0 0 358 346" role="img" aria-label="Fonctions des segments du néphron en six étapes"><rect class="pl-f" width="358" height="346"/>`
  + seul("1", `<circle class="ph-halo-c" cx="${NX(98)}" cy="${NYY(124)}" r="39"/>`)
  + HALO("2", "M130,215 C142,240 165,243 185,240 C216,232 216,180 220,140 C224,102 246,93 270,93 C312,93 335,130 336,180 L336,358")
  + HALO("3", "M336,380 L336,665 C336,703 367,734 401,734") + HALO("4", "M409,734 C443,734 474,703 474,665 L474,240")
  + HALO("5", "M474,214 L474,170 C474,130 492,117 514,117 C552,119 560,165 602,165 C650,163 642,104 684,104") + HALO("6", "M738,66 L738,742")
  + IMG(["physio-endoc/img/nephron-couleurs.webp", 29, 34, 300, 285.8])
  + seul("1", FP("M100,142 L62,186", "i") + FP("M118,138 L160,156", "i") + TP(186, 132, "", "start") + TP(20, 330, "plasma filtré :", "start") + TP(20, 368, "20 %", "start"))
  + seul("2", FP("M270,68 L270,20", "e") + TP(270, 6, "eau, Na⁺, Cl⁻") + FP("M314,250 L262,290", "g") + TP(252, 300, "glucose,", "end") + TP(252, 336, "acides aminés", "end"))
  + seul("3", FP("M322,470 L256,470", "e") + TP(246, 480, "eau", "end") + FP("M322,580 L256,580", "e") + TP(246, 590, "eau", "end"))
  + seul("4", FP("M488,470 L554,470", "s") + TP(564, 480, "Na⁺", "start") + FP("M488,560 L554,560", "s") + TP(564, 570, "Cl⁻", "start") + TP(545, 800, "paroi imperméable à l'eau"))
  + seul("5", FP("M602,140 L602,66", "s") + TP(602, 50, "Na⁺") + FP("M516,36 L516,90", "k") + TP(498, 18, "K⁺ ou H⁺") + FP("M602,262 L602,196", "i") + RC(NX(602) - 44, NYY(262), 88, 24, "pl-tag", 12) + T(NX(602), NYY(262) + 16, "aldostérone", "pl-t"))
  + seul("6", FP("M716,440 L650,440", "e") + TP(640, 450, "eau", "end") + FP("M716,540 L650,540", "e") + TP(640, 550, "eau", "end") + FP("M640,330 L708,330", "i") + RC(NX(640) - 46, NYY(330) - 12, 46, 24, "pl-tag", 12) + T(NX(640) - 23, NYY(330) + 4, "ADH", "pl-t") + FP("M738,752 L738,804", "i") + TP(716, 806, "urine", "end"))
  + `</svg>` };

/* ---------- méiose : quatre gamètes ou un seul ---------- */
const X2 = (x, y, s, c) => `<path class="ph-chr ${c}" d="M${f1(x - s * 0.55)},${y - s} L${f1(x + s * 0.55)},${y + s} M${f1(x + s * 0.55)},${y - s} L${f1(x - s * 0.55)},${y + s}"/>`;
const X1 = (x, y, s, c) => `<path class="ph-chr ${c}" d="M${x},${y - s} V${y + s}"/>`;
S.meiose = { l: "Méiose : un spermatocyte I donne quatre gamètes, un ovocyte I n'en donne qu'un. Une seule paire de chromosomes est dessinée.",
svg: svg(360, 316, P("M178,8 V308", "ph-sep")
  + T(80, 16, "Spermatocyte I", "ts2 tb") + T(80, 32, "2n", "ts tm") + T(262, 16, "Ovocyte I", "ts2 tb") + T(262, 32, "2n", "ts tm")
  + C(80, 64, 22, "ph-cel b") + X2(72, 64, 9, "b") + X2(88, 64, 9, "r") + C(262, 68, 29, "ph-cel r") + X2(252, 68, 9, "b") + X2(272, 68, 9, "r")
  + F("M72,88 L54,120") + F("M88,88 L106,120") + F("M258,99 L256,116") + F("M286,87 L317,126")
  + PIL(178, 108, 72, "méiose I", "")
  + C(48, 142, 16, "ph-cel b") + X2(48, 142, 8, "b") + C(112, 142, 16, "ph-cel b") + X2(112, 142, 8, "r") + T(80, 178, "spermatocytes II, n", "ts tm")
  + C(256, 146, 27, "ph-cel r") + X2(256, 146, 9, "b") + T(256, 189, "ovocyte II, n", "ts tm") + C(328, 138, 10, "ph-cel r") + X2(328, 138, 5, "r") + T(328, 162, "globule", "ts tm") + T(328, 176, "polaire", "ts tm")
  + F("M40,186 L28,218") + F("M54,186 L59,218") + F("M106,186 L101,218") + F("M120,186 L132,218") + F("M256,195 V212") + F("M296,193 L320,224")
  + PIL(178, 208, 76, "méiose II", "")
  + [[24, "b"], [60, "b"], [100, "r"], [136, "r"]].map(([x, c]) => C(x, 236, 13, "ph-cel b") + X1(x, 236, 7, c)).join("")
  + C(256, 242, 27, "ph-cel r") + X1(256, 242, 9, "b") + C(328, 238, 10, "ph-cel r") + X1(328, 238, 5, "b")
  + T(80, 272, "4 spermatides,", "ts2 tb") + T(80, 289, "puis 4 spermatozoïdes", "ts2 tb") + T(256, 289, "1 ovule", "ts2 tb") + T(262, 306, "les globules dégénèrent", "ts tm"), "Méiose chez l'homme et chez la femme") };
})();
