/* Anatomie musculo-squelettique (P2, S1) : planches à légender et schémas en étapes.
   Planches : calculées à partir du modèle anatomique en trois dimensions BodyParts3D (The Database Center for Life Science, CC BY 4.0) par lancer
   de rayons, hors du site ; images dans img/ (pl-<id>.webp, mu-<id>.webp : un muscle seul). Crédit dans À propos ▸ Contenus seulement.
   Chaque point visé a été vérifié : structure visible sous le point relue dans le modèle (muscles, os du carpe), repère osseux contrôlé sur l'image
   agrandie et, pour les surfaces articulaires et les insertions, par le contact entre les deux structures. Retouche d'une cible : refaire ce contrôle.
   H.planches[id] = { t: titre, ch: chapitre, an: sujets liés, l: légende, kt, kv: mots acceptés pour le titre et la vue (bonus du sujet blanc),
   w, h: cadre (viewBox), img: [fichier depuis outils/, x, y, largeur, hauteur],
   cibles: [{ n: nom, a: autres réponses acceptées, p: [x, y] point visé, c: [x, y] case }] } ; les dix premières cibles servent au sujet blanc.
   H.svgPlanche(id, o) : image, traits et cases (o.num(i) : autre texte de case, o.classe(i) : classe en plus, o.cibles : indices affichés).
   Schémas de principe, sans dessin anatomique : { l: légende, svg, pas: [[titre, texte], …] } ; data-on="1 2" = mis en valeur à ces étapes,
   data-seul="3" = visible à cette étape seulement. Trajets « traj-… » : jeux.js. */
(function () {
"use strict";
const H = window.ANATMSQ;
if (!H) return;

const PL = (H.planches = {});
const planche = (id, o) => { PL[id] = Object.assign({ id }, o); };
/* taille des images de muscles seuls : [largeur, hauteur] */
H.images = {"abd1": [550, 541], "abd5": [341, 550], "add1": [493, 550], "anc": [341, 550], "bic": [341, 550], "bra": [341, 550], "brr": [341, 550], "cb": [341, 550], "cerc": [341, 550], "cext": [372, 550], "cf1": [550, 426], "cf5": [341, 550], "cp": [518, 550], "dan": [382, 550], "del": [429, 550], "dia": [550, 484], "ecd": [341, 550], "eii": [341, 550], "els": [341, 550], "euc": [341, 550], "ev": [341, 550], "fcp": [341, 550], "fcs": [341, 550], "frc": [341, 550], "fuc": [341, 550], "gdo": [341, 550], "gdp": [469, 550], "gpe": [474, 550], "gro": [510, 550], "ice": [341, 550], "iod": [510, 550], "iop": [522, 550], "ise": [550, 536], "labd": [341, 550], "lco": [341, 550], "lerc": [341, 550], "lext": [341, 550], "lfp": [341, 550], "lom": [476, 550], "lp": [341, 550], "mul": [341, 550], "obi": [550, 505], "obs": [428, 550], "opp1": [550, 430], "opp5": [341, 550], "pdp": [514, 550], "ppe": [341, 550], "pro": [504, 550], "rho": [341, 550], "rp": [341, 550], "sca": [341, 550], "scl": [550, 412], "scm": [341, 550], "scom": [382, 550], "scp": [341, 550], "set": [341, 550], "ssc": [466, 550], "sse": [550, 412], "sup": [341, 550], "trap": [341, 550], "tri": [341, 550]};
/* image posée sur le fond clair de la planche : multiply efface le blanc */
const IMG = ([f, x, y, w, h]) => `<image href="${f}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" style="mix-blend-mode:multiply"/>`;
H.svgPlanche = function (id, o) {
  const p = PL[id], r = 10.5;
  o = o || {};
  const rang = H.ordrePlanche(id), sym = (i) => (o.num ? o.num(i) : String(rang.indexOf(i) + 1)), l = p.cibles.map((c, i) => i).filter((i) => !o.cibles || o.cibles.includes(i));
  const traits = l.map((i) => { const c = p.cibles[i]; return `<g class="pl-l${o.classe ? " " + o.classe(i) : ""}" data-i="${i}"><path class="pl-tr" d="M${c.c[0]},${c.c[1]} L${c.p[0]},${c.p[1]}"/><circle class="pl-pt" cx="${c.p[0]}" cy="${c.p[1]}" r="2.3"/></g>`; }).join("");
  const cases = l.map((i) => { const c = p.cibles[i]; return `<g class="pl-c${o.classe ? " " + o.classe(i) : ""}" data-i="${i}" transform="translate(${c.c[0]} ${c.c[1]})"><circle r="${r}"/><text y="3.9">${sym(i)}</text></g>`; }).join("");
  return `<svg class="pl-svg" viewBox="0 0 ${p.w} ${p.h}" role="img" aria-label="${o.muet ? "Schéma à légender" : p.t}"><rect class="pl-f" width="${p.w}" height="${p.h}"/>${IMG(p.img)}<g class="pl-rep">${traits}${cases}</g></svg>`;
};
/* ordre de lecture des cases : colonne de gauche de haut en bas, puis colonne de droite */
H.ordrePlanche = (id) => {
  const p = PL[id];
  return p.cibles.map((c, i) => i).sort((a, b) => { const A = p.cibles[a].c, B = p.cibles[b].c; return (A[0] > p.w / 2) - (B[0] > p.w / 2) || A[1] - B[1]; });
};

/* « Avant-bras droit, vue antérieure : plan superficiel » → ["Avant-bras droit : plan superficiel", "Vue antérieure"] */
H.titreVue = (p) => {
  const m = /^(.*?),?\s*\b(vue [^:,(]+|coupe [^:,(]+)(.*)$/i.exec(p.t);
  return m ? [(m[1] + " " + m[3]).replace(/\s+/g, " ").trim(), m[2].trim().replace(/^./, (c) => c.toUpperCase())] : [p.t, p.t];
};

/* ================================================================= planches */
planche("avb-post", { t: "Avant-bras droit, vue postérieure", ch: "loge-post", an: ["a10"], kt: "avant bras|membre supérieur|bras", kv: "postérieure|arrière|dorsale",
  l: "Muscles superficiels de la loge postérieure et de la loge latérale. Même vue et mêmes structures que le schéma du sujet blanc de janvier 2027.",
  w: 358, h: 473, img: ["anat-msq/img/pl-avb-post.webp", 81.0, 8.0, 196, 457.4],
  cibles: [
    { n: "Triceps brachial", a: ["triceps"], p: [123.4, 38.5], c: [17.0, 47.4] },
    { n: "Brachio-radial", a: ["long supinateur"], p: [162.0, 30.7], c: [17.0, 21.9] },
    { n: "Long extenseur radial du carpe", a: ["LERC", "premier radial"], p: [195.6, 149.1], c: [341.0, 149.1] },
    { n: "Court extenseur radial du carpe", a: ["CERC", "deuxième radial"], p: [201.0, 249.1], c: [341.0, 249.1] },
    { n: "Anconé", p: [148.5, 124.3], c: [17.0, 124.3] },
    { n: "Fléchisseur ulnaire du carpe", a: ["FUC", "cubital antérieur"], p: [124.1, 178.9], c: [17.0, 178.9] },
    { n: "Extenseur des doigts", a: ["extenseur commun des doigts", "ECD"], p: [182.4, 211.8], c: [341.0, 211.8] },
    { n: "Extenseur ulnaire du carpe", a: ["EUC", "cubital postérieur"], p: [160.3, 224.3], c: [17.0, 224.3] },
    { n: "Extenseur du petit doigt", a: ["extenseur propre du V", "extenseur propre du petit doigt"], p: [174.3, 296.6], c: [17.0, 296.6] },
    { n: "Long abducteur du pouce", a: ["long abducteur du I"], p: [202.7, 334.6], c: [341.0, 334.6] }] });

planche("avb-ant", { t: "Avant-bras droit, vue antérieure : plan superficiel", ch: "loge-ant", an: ["a4", "a5"], kt: "avant bras|membre supérieur|bras", kv: "antérieure|avant|ventrale|palmaire",
  l: "Quatre muscles épitrochléens en éventail, de dehors en dedans : rond pronateur, fléchisseur radial du carpe, long palmaire, fléchisseur ulnaire du carpe. En dehors, le brachio-radial.",
  w: 358, h: 481, img: ["anat-msq/img/pl-avb-ant.webp", 81.0, 8.0, 196, 465.2],
  cibles: [
    { n: "Biceps brachial", a: ["biceps"], p: [212.8, 27.7], c: [341.0, 27.7] },
    { n: "Brachial", a: ["brachial antérieur"], p: [233.9, 53.9], c: [341.0, 53.9] },
    { n: "Rond pronateur", a: ["pronator teres"], p: [200.0, 135.3], c: [341.0, 128.8] },
    { n: "Brachio-radial", a: ["long supinateur"], p: [159.0, 138.8], c: [17.0, 138.8] },
    { n: "Fléchisseur radial du carpe", a: ["FRC", "grand palmaire"], p: [186.6, 259.6], c: [341.0, 259.6] },
    { n: "Long palmaire", a: ["petit palmaire"], p: [236.6, 147.8], c: [341.0, 154.3] },
    { n: "Fléchisseur superficiel des doigts", a: ["FCS", "fléchisseur commun superficiel des doigts"], p: [160.0, 256.8], c: [17.0, 256.8] },
    { n: "Fléchisseur ulnaire du carpe", a: ["FUC", "cubital antérieur"], p: [239.0, 214.7], c: [341.0, 214.7] },
    { n: "Long fléchisseur du pouce", a: ["long fléchisseur du I"], p: [142.1, 367.2], c: [17.0, 367.2] },
    { n: "Carré pronateur", a: ["pronator quadratus"], p: [130.7, 412.4], c: [17.0, 412.4] }] });

planche("avb-ant-moy", { t: "Avant-bras droit, vue antérieure : plan moyen", ch: "loge-ant", an: ["a16"], kt: "avant bras|membre supérieur|bras", kv: "antérieure|avant|ventrale|palmaire",
  l: "Muscles superficiels retirés, sauf le rond pronateur : le fléchisseur superficiel des doigts occupe tout le plan moyen.",
  w: 358, h: 350, img: ["anat-msq/img/pl-avb-ant-moy.webp", 94.0, 8.0, 170, 334.0],
  cibles: [
    { n: "Brachial", a: ["brachial antérieur"], p: [218.7, 26.0], c: [341.0, 26.0] },
    { n: "Supinateur", a: ["court supinateur"], p: [189.0, 82.1], c: [341.0, 77.6] },
    { n: "Rond pronateur", p: [198.9, 98.5], c: [341.0, 103.1] },
    { n: "Fléchisseur superficiel des doigts", a: ["FCS", "fléchisseur commun superficiel des doigts"], p: [201.9, 166.9], c: [341.0, 166.9] },
    { n: "Long extenseur radial du carpe", a: ["LERC", "premier radial"], p: [175.9, 75.5], c: [17.0, 75.5] },
    { n: "Long fléchisseur du pouce", a: ["long fléchisseur du I"], p: [171.7, 235.6], c: [17.0, 235.6] },
    { n: "Carré pronateur", p: [163.0, 277.5], c: [17.0, 277.5] },
    { n: "Opposant du pouce", a: ["opposant du I"], p: [157.3, 317.1], c: [17.0, 317.1] }] });

planche("avb-ant-prof", { t: "Avant-bras droit, vue antérieure : plan profond", ch: "loge-ant", an: ["a1", "a6"], kt: "avant bras|membre supérieur|bras", kv: "antérieure|avant|ventrale|palmaire",
  l: "Fléchisseur profond des doigts sur l'ulna, long fléchisseur du pouce sur le radius, carré pronateur au tiers inférieur, supinateur autour du col du radius.",
  w: 358, h: 386, img: ["anat-msq/img/pl-avb-ant-prof.webp", 94.0, 8.0, 170, 370.0],
  cibles: [
    { n: "Brachial", a: ["brachial antérieur"], p: [219.9, 27.2], c: [341.0, 21.5] },
    { n: "Supinateur", a: ["court supinateur"], p: [188.7, 86.6], c: [17.0, 86.6] },
    { n: "Fléchisseur profond des doigts", a: ["FCP", "fléchisseur commun profond des doigts"], p: [204.0, 167.8], c: [341.0, 167.8] },
    { n: "Long fléchisseur du pouce", a: ["long fléchisseur du I"], p: [175.0, 219.1], c: [17.0, 219.1] },
    { n: "Carré pronateur", p: [163.0, 277.5], c: [17.0, 277.5] },
    { n: "Opposant du pouce", a: ["opposant du I"], p: [157.3, 317.1], c: [17.0, 317.1] },
    { n: "Adducteur du pouce", a: ["adducteur du I"], p: [138.4, 350.7], c: [17.0, 350.7] },
    { n: "Opposant du petit doigt", a: ["opposant du V"], p: [192.6, 336.3], c: [341.0, 336.3] },
    { n: "Radius", p: [199.5, 71.6], c: [341.0, 72.5] },
    { n: "Humérus", p: [246.0, 42.2], c: [341.0, 47.0] }] });

planche("avb-post-prof", { t: "Avant-bras droit, vue postérieure : plan profond", ch: "loge-post", an: ["a7", "a13"], kt: "avant bras|membre supérieur|bras", kv: "postérieure|arrière|dorsale",
  l: "Muscles superficiels postérieurs retirés. De haut en bas : supinateur, long abducteur du pouce, court extenseur du pouce, long extenseur du pouce, extenseur de l'index.",
  w: 358, h: 405, img: ["anat-msq/img/pl-avb-post-prof.webp", 91.0, 8.0, 176, 389.2],
  cibles: [
    { n: "Triceps brachial", a: ["triceps"], p: [125.1, 17.3], c: [17.0, 17.3] },
    { n: "Anconé", p: [145.6, 76.3], c: [17.0, 76.3] },
    { n: "Supinateur", a: ["court supinateur"], p: [160.8, 114.2], c: [17.0, 114.2] },
    { n: "Long extenseur radial du carpe", a: ["LERC", "premier radial"], p: [186.6, 102.4], c: [341.0, 102.4] },
    { n: "Fléchisseur ulnaire du carpe", a: ["FUC", "cubital antérieur"], p: [131.0, 141.5], c: [17.0, 141.5] },
    { n: "Court extenseur radial du carpe", a: ["CERC", "deuxième radial"], p: [181.6, 172.5], c: [341.0, 172.5] },
    { n: "Long abducteur du pouce", a: ["long abducteur du I"], p: [172.3, 211.9], c: [17.0, 211.9] },
    { n: "Long extenseur du pouce", a: ["long extenseur du I"], p: [164.6, 244.5], c: [17.0, 244.5] },
    { n: "Court extenseur du pouce", a: ["court extenseur du I"], p: [188.5, 273.7], c: [341.0, 273.7] },
    { n: "Extenseur de l'index", a: ["extenseur propre du II", "extenseur propre de l'index"], p: [171.4, 285.5], c: [17.0, 281.0] },
    { n: "Ulna", a: ["cubitus"], p: [166.7, 302.0], c: [17.0, 306.5] }] });

planche("bras-ant", { t: "Bras droit, vue antérieure", ch: "bras", an: ["b7", "b9"], kt: "bras|membre supérieur", kv: "antérieure|avant|ventrale",
  l: "Deltoïde et pectoraux retirés. Le biceps couvre le brachial ; le coraco-brachial partage le tendon du chef court.",
  w: 358, h: 322, img: ["anat-msq/img/pl-bras-ant.webp", 66.0, 8.0, 226, 306.1],
  cibles: [
    { n: "Processus coracoïde", a: ["coracoïde"], p: [194.4, 22.1], c: [341.0, 14.5] },
    { n: "Clavicule", p: [276.6, 29.6], c: [341.0, 40.0] },
    { n: "Subscapulaire", a: ["sous-scapulaire"], p: [214.2, 59.5], c: [341.0, 65.5] },
    { n: "Coraco-brachial", p: [164.0, 84.5], c: [17.0, 84.5] },
    { n: "Grand rond", a: ["teres major"], p: [179.7, 100.4], c: [341.0, 100.4] },
    { n: "Biceps brachial, chef long", a: ["chef long du biceps", "long biceps"], p: [120.5, 165.9], c: [17.0, 156.1] },
    { n: "Biceps brachial, chef court", a: ["chef court du biceps", "court biceps"], p: [142.7, 171.8], c: [17.0, 181.6] },
    { n: "Brachial", a: ["brachial antérieur"], p: [130.9, 241.0], c: [17.0, 241.0] },
    { n: "Brachio-radial", a: ["long supinateur"], p: [88.2, 288.9], c: [17.0, 300.9] },
    { n: "Rond pronateur", p: [111.6, 287.3], c: [17.0, 275.4] }] });

planche("bras-post", { t: "Bras droit, vue postérieure", ch: "bras", an: ["b8"], kt: "bras|membre supérieur", kv: "postérieure|arrière|dorsale",
  l: "Deltoïde retiré. Le chef long du triceps passe entre le petit rond et le grand rond ; le chef médial est caché par les deux autres.",
  w: 358, h: 322, img: ["anat-msq/img/pl-bras-post.webp", 66.0, 8.0, 226, 306.1],
  cibles: [
    { n: "Supra-épineux", a: ["sus-épineux"], p: [133.8, 32.1], c: [17.0, 32.1] },
    { n: "Infra-épineux", a: ["sous-épineux"], p: [141.6, 74.9], c: [17.0, 74.9] },
    { n: "Petit rond", a: ["teres minor"], p: [202.6, 55.0], c: [341.0, 55.0] },
    { n: "Grand rond", a: ["teres major"], p: [167.4, 113.1], c: [17.0, 113.1] },
    { n: "Triceps brachial, chef long", a: ["chef long du triceps", "long triceps"], p: [211.7, 160.3], c: [341.0, 156.5] },
    { n: "Triceps brachial, chef latéral", a: ["vaste latéral", "vaste externe"], p: [240.5, 178.2], c: [341.0, 182.0] },
    { n: "Anconé", p: [245.3, 281.4], c: [341.0, 256.6] },
    { n: "Long extenseur radial du carpe", a: ["LERC", "premier radial"], p: [277.3, 299.3], c: [341.0, 282.1] },
    { n: "Fléchisseur ulnaire du carpe", a: ["FUC", "cubital antérieur"], p: [231.0, 305.0], c: [17.0, 305.0] },
    { n: "Extenseur des doigts", a: ["ECD", "extenseur commun des doigts"], p: [263.9, 307.1], c: [341.0, 307.6] }] });

planche("coude-ant", { t: "Coude droit, vue antérieure : os", ch: "coude-os", an: ["b1", "b3"], kt: "coude", kv: "antérieure|avant|ventrale",
  l: "Articulation légèrement ouverte pour montrer les surfaces. De dedans en dehors sur l'humérus : trochlée, zone conoïde, capitulum.",
  w: 358, h: 266, img: ["anat-msq/img/pl-coude-ant.webp", 81.0, 8.0, 196, 250.4],
  cibles: [
    { n: "Trochlée", a: ["trochlée humérale"], p: [190.4, 93.6], c: [341.0, 104.7] },
    { n: "Capitulum", a: ["condyle huméral", "condyle"], p: [130.7, 91.9], c: [17.0, 84.4] },
    { n: "Épicondyle médial", a: ["épitrochlée"], p: [252.8, 81.0], c: [341.0, 79.2] },
    { n: "Épicondyle latéral", a: ["épicondyle"], p: [118.1, 62.4], c: [17.0, 58.9] },
    { n: "Fossette coronoïdienne", a: ["fosse coronoïdienne", "fossette sus-trochléenne", "fossette supra-trochléenne"], p: [187.8, 63.1], c: [341.0, 53.7] },
    { n: "Fossette radiale", a: ["fosse radiale", "fossette sus-condylienne", "fossette supra-condylienne"], p: [136.7, 53.1], c: [17.0, 33.4] },
    { n: "Tête radiale", a: ["tête du radius"], p: [135.7, 126.1], c: [17.0, 135.4] },
    { n: "Tubérosité radiale", a: ["tubérosité bicipitale", "tubérosité du radius"], p: [144.3, 187.1], c: [17.0, 187.1] },
    { n: "Processus coronoïde", a: ["apophyse coronoïde", "coronoïde"], p: [180.5, 130.0], c: [341.0, 130.2] },
    { n: "Col du radius", a: ["col radial"], p: [133.4, 153.9], c: [17.0, 160.9] },
    { n: "Zone conoïde", a: ["zone capitulo-trochléenne", "gouttière capitulo-trochléenne"], p: [157.9, 95.2], c: [17.0, 109.9] },
    { n: "Tubérosité ulnaire", a: ["tubercule du brachial", "tubérosité de l'ulna"], p: [175.2, 176.5], c: [341.0, 176.5] }] });

planche("coude-post", { t: "Coude droit, vue postérieure : os", ch: "coude-os", an: ["b1"], kt: "coude", kv: "postérieure|arrière|dorsale",
  l: "En extension, l'olécrâne entre dans la fossette olécranienne. Le nerf ulnaire glisse derrière l'épicondyle médial.",
  w: 358, h: 248, img: ["anat-msq/img/pl-coude-post.webp", 81.0, 8.0, 196, 232.5],
  cibles: [
    { n: "Fossette olécranienne", a: ["fosse olécranienne", "fossette olécrânienne"], p: [165.6, 50.5], c: [17.0, 42.2] },
    { n: "Olécrâne", a: ["olécrane"], p: [166.6, 93.6], c: [17.0, 93.2] },
    { n: "Épicondyle médial", a: ["épitrochlée"], p: [104.9, 81.0], c: [17.0, 67.7] },
    { n: "Épicondyle latéral", a: ["épicondyle"], p: [236.9, 71.0], c: [341.0, 71.0] },
    { n: "Sillon du nerf ulnaire", a: ["gouttière du nerf ulnaire", "gouttière épitrochléo-olécranienne"], p: [131.4, 98.5], c: [17.0, 118.7] },
    { n: "Tête radiale", a: ["tête du radius"], p: [223.6, 130.0], c: [341.0, 129.2] },
    { n: "Col du radius", a: ["col radial"], p: [222.9, 153.9], c: [341.0, 154.7] },
    { n: "Processus coronoïde", a: ["apophyse coronoïde", "coronoïde"], p: [148.7, 142.6], c: [17.0, 144.2] },
    { n: "Trochlée", a: ["trochlée humérale"], p: [196.4, 98.5], c: [341.0, 98.5] }] });

planche("ulna-sup", { t: "Extrémité supérieure de l'ulna droite, vue latérale", ch: "coude-os", an: ["b3"], kt: "ulna|cubitus", kv: "latérale|externe|dehors",
  l: "Le « crochet » de l'ulna : olécrâne en arrière, processus coronoïde en avant, incisure trochléaire entre les deux, incisure radiale sur le côté.",
  w: 358, h: 289, img: ["anat-msq/img/pl-ulna-sup.webp", 91.0, 8.0, 176, 272.7],
  cibles: [
    { n: "Olécrâne", a: ["olécrane"], p: [135.4, 54.2], c: [17.0, 54.2] },
    { n: "Bec olécranien", a: ["bec de l'olécrâne", "bec olécrânien"], p: [181.5, 27.5], c: [341.0, 27.5] },
    { n: "Incisure trochléaire", a: ["grande cavité sigmoïde", "incisure trochléaire de l'ulna"], p: [177.9, 86.6], c: [17.0, 86.6] },
    { n: "Bec coronoïdien", a: ["bec du coronoïde"], p: [234.2, 102.5], c: [341.0, 102.5] },
    { n: "Incisure radiale", a: ["petite cavité sigmoïde", "incisure radiale de l'ulna"], p: [175.8, 137.8], c: [17.0, 137.8] },
    { n: "Processus coronoïde", a: ["apophyse coronoïde", "coronoïde"], p: [225.5, 133.5], c: [341.0, 133.5] },
    { n: "Tubérosité ulnaire", a: ["tubercule du brachial", "tubérosité de l'ulna"], p: [203.9, 198.4], c: [341.0, 198.4] },
    { n: "Crête supinatrice", a: ["crête du supinateur", "insertion du supinateur"], p: [149.8, 198.4], c: [17.0, 198.4] }] });

planche("avb-inf", { t: "Radius et ulna droits, vue inférieure", ch: "avb-os", an: ["a14"], kt: "radius|avant bras|poignet", kv: "inférieure|bas|dessous",
  l: "Extrémités inférieures vues d'en bas, face dorsale en haut de l'image, radius à droite. Le radius seul répond au carpe ; le ligament triangulaire recouvre la tête de l'ulna.",
  w: 358, h: 196, img: ["anat-msq/img/pl-avb-inf.webp", 54.0, 29.4, 250, 137.2],
  cibles: [
    { n: "Processus styloïde de l'ulna", a: ["styloïde ulnaire", "processus styloïde ulnaire"], p: [84.6, 71.1], c: [17.0, 60.7] },
    { n: "Tête de l'ulna", a: ["tête ulnaire"], p: [116.5, 112.7], c: [17.0, 137.2] },
    { n: "Insertion du ligament triangulaire", a: ["ligament triangulaire", "fossette du ligament triangulaire"], p: [96.2, 91.1], c: [17.0, 86.2] },
    { n: "Incisure ulnaire du radius", a: ["petite cavité sigmoïde du radius", "incisure ulnaire"], p: [155.1, 91.9], c: [17.0, 111.7] },
    { n: "Surface pour le lunatum", a: ["lunatum", "surface articulaire du lunatum"], p: [179.0, 115.5], c: [341.0, 134.8] },
    { n: "Surface pour le scaphoïde", a: ["scaphoïde", "surface articulaire du scaphoïde"], p: [248.4, 108.6], c: [341.0, 109.3] },
    { n: "Processus styloïde du radius", a: ["styloïde radiale", "processus styloïde radial"], p: [288.7, 94.7], c: [341.0, 83.8] },
    { n: "Tubercule dorsal du radius", a: ["tubercule de Lister", "tubercule dorsal"], p: [230.1, 45.5], c: [341.0, 32.8] },
    { n: "Gouttière du long extenseur du pouce", a: ["long extenseur du pouce"], p: [218.4, 54.9], c: [341.0, 58.3] },
    { n: "Gouttière de l'extenseur des doigts", a: ["extenseur des doigts"], p: [172.1, 64.4], c: [17.0, 35.2] }] });

planche("ru-ant", { t: "Radius et ulna droits, vue antérieure", ch: "avb-os", an: ["a15"], kt: "radius|avant bras|ulna", kv: "antérieure|avant|ventrale",
  l: "Avant-bras en supination : les deux diaphyses sont parallèles, unies par la membrane interosseuse. Tête du radius en haut, tête de l'ulna en bas.",
  w: 358, h: 423, img: ["anat-msq/img/pl-ru-ant.webp", 104.0, 8.0, 150, 407.4],
  cibles: [
    { n: "Olécrâne", a: ["olécrane"], p: [227.0, 26.7], c: [341.0, 26.7] },
    { n: "Tête radiale", a: ["tête du radius"], p: [189.0, 51.1], c: [17.0, 47.0] },
    { n: "Processus coronoïde", a: ["apophyse coronoïde", "coronoïde"], p: [222.5, 59.3], c: [341.0, 53.8] },
    { n: "Col du radius", a: ["col radial"], p: [189.0, 68.3], c: [17.0, 72.5] },
    { n: "Tubérosité radiale", a: ["tubérosité bicipitale", "tubérosité du radius"], p: [196.2, 92.2], c: [341.0, 104.8] },
    { n: "Tubérosité ulnaire", a: ["tubercule du brachial", "tubérosité de l'ulna"], p: [216.1, 86.4], c: [341.0, 79.3] },
    { n: "Membrane interosseuse", a: ["ligament interosseux"], p: [175.4, 267.6], c: [17.0, 267.6] },
    { n: "Tête de l'ulna", a: ["tête ulnaire"], p: [174.5, 387.2], c: [17.0, 380.3] },
    { n: "Processus styloïde de l'ulna", a: ["styloïde ulnaire", "processus styloïde ulnaire"], p: [181.7, 402.6], c: [341.0, 402.6] },
    { n: "Processus styloïde du radius", a: ["styloïde radiale", "processus styloïde radial"], p: [118.3, 398.9], c: [17.0, 405.8] }] });

planche("ru-post", { t: "Radius et ulna droits, vue postérieure", ch: "avb-os", an: ["a15"], kt: "radius|avant bras|ulna", kv: "postérieure|arrière|dorsale",
  l: "Mêmes os, vus de l'arrière : le bord postérieur de l'ulna est palpable sur toute sa longueur.",
  w: 358, h: 423, img: ["anat-msq/img/pl-ru-post.webp", 104.0, 8.0, 150, 407.4],
  cibles: [
    { n: "Olécrâne", a: ["olécrane"], p: [131.9, 28.5], c: [17.0, 28.5] },
    { n: "Tête radiale", a: ["tête du radius"], p: [169.9, 53.8], c: [341.0, 53.8] },
    { n: "Col du radius", a: ["col radial"], p: [169.0, 70.1], c: [17.0, 70.1] },
    { n: "Membrane interosseuse", a: ["ligament interosseux"], p: [181.7, 267.6], c: [341.0, 267.6] },
    { n: "Tête de l'ulna", a: ["tête ulnaire"], p: [186.2, 388.1], c: [17.0, 382.6] },
    { n: "Processus styloïde de l'ulna", a: ["styloïde ulnaire", "processus styloïde ulnaire"], p: [177.2, 402.6], c: [17.0, 408.1] },
    { n: "Processus styloïde du radius", a: ["styloïde radiale", "processus styloïde radial"], p: [239.7, 398.9], c: [341.0, 404.9] },
    { n: "Tubercule dorsal du radius", a: ["tubercule de Lister", "tubercule dorsal"], p: [222.5, 385.4], c: [341.0, 379.4] }] });

planche("carpe-ant", { t: "Carpe droit, vue antérieure", ch: "poignet", an: ["m6", "m7"], kt: "carpe|poignet|main", kv: "antérieure|avant|palmaire",
  l: "Les huit os du carpe en deux rangées. Pisiforme et hamulus de l'hamatum bordent le canal carpien en dedans, scaphoïde et trapèze en dehors.",
  w: 358, h: 247, img: ["anat-msq/img/pl-carpe-ant.webp", 68.0, 8.0, 222, 230.7],
  cibles: [
    { n: "Scaphoïde", a: ["os scaphoïde"], p: [188.4, 81.1], c: [17.0, 62.7] },
    { n: "Lunatum", a: ["semi-lunaire", "os lunatum"], p: [227.9, 86.3], c: [341.0, 74.0] },
    { n: "Triquetrum", a: ["pyramidal", "os triquetrum"], p: [240.2, 96.5], c: [341.0, 99.5] },
    { n: "Pisiforme", a: ["os pisiforme"], p: [251.5, 108.6], c: [341.0, 125.0] },
    { n: "Trapèze", a: ["os trapèze"], p: [168.3, 99.1], c: [17.0, 88.2] },
    { n: "Trapézoïde", a: ["os trapézoïde"], p: [182.7, 119.1], c: [17.0, 139.2] },
    { n: "Capitatum", a: ["grand os", "os capitatum"], p: [204.0, 104.2], c: [17.0, 113.7] },
    { n: "Hamatum", a: ["os crochu", "os hamatum"], p: [228.7, 117.1], c: [341.0, 150.5] },
    { n: "Radius", p: [189.9, 38.8], c: [341.0, 23.0] },
    { n: "Ulna", a: ["cubitus"], p: [245.9, 51.1], c: [341.0, 48.5] }] });

planche("carpe-post", { t: "Carpe droit, vue postérieure", ch: "poignet", an: ["m7"], kt: "carpe|poignet|main", kv: "postérieure|arrière|dorsale",
  l: "Face dorsale, convexe : le pisiforme n'est pas visible, il est en avant du triquetrum.",
  w: 358, h: 247, img: ["anat-msq/img/pl-carpe-post.webp", 68.0, 8.0, 222, 230.7],
  cibles: [
    { n: "Scaphoïde", a: ["os scaphoïde"], p: [177.3, 89.4], c: [341.0, 77.5] },
    { n: "Lunatum", a: ["semi-lunaire", "os lunatum"], p: [125.5, 85.3], c: [17.0, 69.3] },
    { n: "Triquetrum", a: ["pyramidal", "os triquetrum"], p: [108.8, 102.7], c: [17.0, 94.8] },
    { n: "Trapèze", a: ["os trapèze"], p: [197.4, 98.9], c: [341.0, 103.0] },
    { n: "Trapézoïde", a: ["os trapézoïde"], p: [181.2, 120.7], c: [341.0, 128.5] },
    { n: "Capitatum", a: ["grand os", "os capitatum"], p: [155.3, 112.5], c: [17.0, 120.3] },
    { n: "Hamatum", a: ["os crochu", "os hamatum"], p: [125.7, 122.5], c: [17.0, 145.8] },
    { n: "Radius", p: [168.6, 45.0], c: [341.0, 45.0] },
    { n: "Ulna", a: ["cubitus"], p: [111.9, 51.1], c: [17.0, 43.8] }] });

planche("main-os", { t: "Squelette de la main droite, vue antérieure", ch: "main-os", an: [], kt: "main", kv: "antérieure|avant|palmaire",
  l: "Le pouce n'a que deux phalanges. Les métacarpiens se comptent de dehors en dedans.",
  w: 358, h: 333, img: ["anat-msq/img/pl-main-os.webp", 76.0, 8.0, 206, 316.9],
  cibles: [
    { n: "Scaphoïde", a: ["os scaphoïde"], p: [193.2, 58.5], c: [17.0, 47.1] },
    { n: "Capitatum", a: ["grand os", "os capitatum"], p: [205.2, 76.4], c: [341.0, 54.1] },
    { n: "Pisiforme", a: ["os pisiforme"], p: [241.1, 76.6], c: [341.0, 79.6] },
    { n: "Premier métacarpien", a: ["M1", "1er métacarpien"], p: [160.6, 87.2], c: [17.0, 98.1] },
    { n: "Cinquième métacarpien", a: ["M5", "5e métacarpien"], p: [238.1, 139.5], c: [341.0, 139.5] },
    { n: "Phalange proximale du pouce", a: ["première phalange du pouce", "P1 du pouce"], p: [118.5, 141.7], c: [17.0, 141.7] },
    { n: "Phalange distale du pouce", a: ["deuxième phalange du pouce", "P2 du pouce"], p: [102.3, 183.5], c: [17.0, 183.5] },
    { n: "Phalange proximale de l'annulaire", a: ["phalange proximale", "première phalange", "P1"], p: [221.4, 205.3], c: [341.0, 205.3] },
    { n: "Phalange moyenne de l'annulaire", a: ["phalange moyenne", "deuxième phalange", "P2"], p: [219.0, 265.7], c: [341.0, 265.7] },
    { n: "Phalange distale de l'annulaire", a: ["phalange distale", "troisième phalange", "P3"], p: [217.2, 296.7], c: [341.0, 296.7] },
    { n: "Hamatum", a: ["os crochu", "os hamatum"], p: [224.0, 86.0], c: [341.0, 105.1] },
    { n: "Trapèze", a: ["os trapèze"], p: [177.7, 72.1], c: [17.0, 72.6] }] });

planche("main-pal", { t: "Main droite, vue antérieure : muscles", ch: "main-musc", an: ["m3", "m5"], kt: "main", kv: "antérieure|avant|palmaire",
  l: "Aponévrose palmaire retirée. Les tendons fléchisseurs sortent du canal carpien sous le rétinaculum ; les lombricaux naissent sur ceux du fléchisseur profond.",
  w: 358, h: 305, img: ["anat-msq/img/pl-main-pal.webp", 71.0, 8.0, 216, 288.7],
  cibles: [
    { n: "Rétinaculum des fléchisseurs", a: ["ligament annulaire antérieur du carpe", "rétinaculum"], p: [224.0, 60.2], c: [341.0, 49.6] },
    { n: "Court abducteur du pouce", a: ["court abducteur du I"], p: [174.2, 53.1], c: [17.0, 53.1] },
    { n: "Court fléchisseur du pouce", a: ["court fléchisseur du I"], p: [187.4, 71.6], c: [341.0, 75.1] },
    { n: "Adducteur du pouce", a: ["adducteur du I"], p: [144.6, 129.6], c: [17.0, 121.1] },
    { n: "Abducteur du petit doigt", a: ["abducteur du V"], p: [258.9, 125.2], c: [341.0, 126.1] },
    { n: "Court fléchisseur du petit doigt", a: ["court fléchisseur du V"], p: [239.8, 94.5], c: [341.0, 100.6] },
    { n: "Lombricaux", a: ["lombrical"], p: [179.7, 163.9], c: [341.0, 163.9] },
    { n: "Interosseux dorsaux", a: ["interosseux dorsal"], p: [142.2, 151.9], c: [17.0, 146.6] },
    { n: "Fléchisseur profond des doigts", a: ["FCP", "fléchisseur commun profond des doigts"], p: [122.3, 264.2], c: [17.0, 264.2] },
    { n: "Long fléchisseur du pouce", a: ["long fléchisseur du I"], p: [103.8, 158.4], c: [17.0, 172.1] }] });

planche("main-prof", { t: "Main droite, vue antérieure : plan profond", ch: "main-musc", an: ["m4", "m10", "m12"], kt: "main", kv: "antérieure|avant|palmaire",
  l: "Tendons retirés : opposants, adducteur du pouce et muscles interosseux.",
  w: 358, h: 316, img: ["anat-msq/img/pl-main-prof.webp", 73.0, 8.0, 212, 300.5],
  cibles: [
    { n: "Carré pronateur", p: [223.2, 41.3], c: [341.0, 41.3] },
    { n: "Opposant du pouce", a: ["opposant du I"], p: [173.7, 135.4], c: [17.0, 135.4] },
    { n: "Adducteur du pouce, faisceau oblique", a: ["adducteur oblique"], p: [158.2, 167.4], c: [17.0, 167.4] },
    { n: "Adducteur du pouce, faisceau transverse", a: ["adducteur transverse"], p: [165.0, 200.4], c: [17.0, 200.4] },
    { n: "Opposant du petit doigt", a: ["opposant du V"], p: [236.9, 168.6], c: [341.0, 168.6] },
    { n: "Interosseux dorsaux", a: ["interosseux dorsal"], p: [229.8, 210.8], c: [341.0, 205.5] },
    { n: "Interosseux palmaires", a: ["interosseux palmaire"], p: [212.0, 225.6], c: [341.0, 231.0] },
    { n: "Radius", p: [172.8, 90.8], c: [17.0, 90.8] },
    { n: "Pisiforme", p: [240.5, 129.1], c: [341.0, 129.1] }] });

planche("tabatiere", { t: "Tabatière anatomique droite, vue latérale", ch: "loge-post", an: ["a11"], kt: "tabatière|poignet|main", kv: "latérale|externe|radiale|postéro latérale",
  l: "Entre les tendons du long abducteur et du court extenseur, en avant, et celui du long extenseur du pouce, en arrière, l'artère radiale passe sur le scaphoïde et le trapèze.",
  w: 358, h: 236, img: ["anat-msq/img/pl-tabatiere.webp", 61.0, 8.0, 236, 219.7],
  cibles: [
    { n: "Long abducteur du pouce", a: ["long abducteur du I"], p: [192.1, 126.0], c: [341.0, 113.8] },
    { n: "Court extenseur du pouce", a: ["court extenseur du I"], p: [228.3, 168.7], c: [341.0, 164.8] },
    { n: "Long extenseur du pouce", a: ["long extenseur du I"], p: [197.1, 153.5], c: [17.0, 181.2] },
    { n: "Artère radiale", p: [175.3, 127.3], c: [17.0, 130.2] },
    { n: "Long extenseur radial du carpe", a: ["LERC", "premier radial"], p: [169.6, 150.9], c: [17.0, 155.7] },
    { n: "Court extenseur radial du carpe", a: ["CERC", "deuxième radial"], p: [149.1, 102.9], c: [17.0, 79.2] },
    { n: "Trapèze", a: ["os trapèze"], p: [180.0, 132.3], c: [341.0, 139.3] },
    { n: "Scaphoïde", a: ["os scaphoïde"], p: [166.9, 119.2], c: [341.0, 88.3] },
    { n: "Premier interosseux dorsal", a: ["interosseux dorsal"], p: [198.7, 207.8], c: [341.0, 215.8] },
    { n: "Extenseur des doigts", a: ["ECD", "extenseur commun des doigts"], p: [126.0, 116.6], c: [17.0, 104.7] },
    { n: "Premier métacarpien", a: ["M1", "1er métacarpien"], p: [249.3, 176.3], c: [341.0, 190.3] }] });

planche("arteres", { t: "Artères du membre supérieur droit, vue antérieure", ch: "nerfs", an: ["n5", "n6"], kt: "artère|membre supérieur", kv: "antérieure|avant|ventrale",
  l: "Une seule artère change de nom : subclavière, axillaire, brachiale ; elle se divise ensuite en radiale et ulnaire, réunies par deux arcades.",
  w: 358, h: 476, img: ["anat-msq/img/pl-arteres.webp", 83.0, 8.0, 192, 459.5],
  cibles: [
    { n: "Artère subclavière", a: ["subclavière", "sous-clavière", "artère sous-clavière"], p: [264.5, 38.8], c: [341.0, 31.0] },
    { n: "Artère axillaire", a: ["axillaire"], p: [223.9, 48.6], c: [341.0, 56.5] },
    { n: "Artère brachiale", a: ["brachiale", "humérale", "artère humérale"], p: [172.7, 136.7], c: [17.0, 136.7] },
    { n: "Artère radiale", a: ["radiale"], p: [121.9, 298.5], c: [17.0, 298.5] },
    { n: "Artère ulnaire", a: ["ulnaire", "cubitale", "artère cubitale"], p: [148.0, 296.8], c: [341.0, 296.8] },
    { n: "Arcade palmaire superficielle", a: ["arcade superficielle"], p: [134.8, 396.1], c: [17.0, 405.8] },
    { n: "Arcade palmaire profonde", a: ["arcade profonde"], p: [118.2, 390.0], c: [17.0, 380.3] },
    { n: "Humérus", p: [169.0, 104.5], c: [17.0, 104.5] }] });

planche("arcades", { t: "Arcades palmaires droites, vue antérieure", ch: "nerfs", an: ["n5", "n6"], kt: "arcade|artère|main", kv: "antérieure|avant|palmaire",
  l: "L'arcade superficielle descend plus bas que la profonde. L'artère radiale passe par le dos du poignet avant de former l'arcade profonde.",
  w: 358, h: 338, img: ["anat-msq/img/pl-arcades.webp", 68.0, 8.0, 222, 322.2],
  cibles: [
    { n: "Artère radiale", a: ["radiale"], p: [181.3, 34.8], c: [17.0, 34.8] },
    { n: "Artère ulnaire", a: ["ulnaire", "cubitale", "artère cubitale"], p: [239.6, 32.5], c: [341.0, 32.5] },
    { n: "Arcade palmaire profonde", a: ["arcade profonde"], p: [193.3, 127.7], c: [341.0, 127.7] },
    { n: "Arcade palmaire superficielle", a: ["arcade superficielle"], p: [219.5, 169.4], c: [341.0, 161.2] },
    { n: "Artère digitale palmaire commune", a: ["artère digitale commune", "digitale commune"], p: [207.6, 178.4], c: [341.0, 186.7] },
    { n: "Artère digitale palmaire propre", a: ["artère digitale propre", "digitale propre"], p: [232.9, 260.0], c: [341.0, 260.0] },
    { n: "Pisiforme", p: [243.4, 98.9], c: [341.0, 98.9] },
    { n: "Premier métacarpien", a: ["M1", "1er métacarpien"], p: [157.7, 109.1], c: [17.0, 109.1] }] });

planche("sensitif", { t: "Territoires sensitifs de la main droite, vues palmaire et dorsale", ch: "nerfs", an: ["n4"], kt: "main|sensitif", kv: "palmaire|dorsale",
  l: "À gauche, face palmaire ; à droite, face dorsale. La limite dorsale entre nerf radial et nerf ulnaire varie d'une personne à l'autre. L'avant-bras dépend d'autres nerfs.",
  w: 358, h: 224, img: ["anat-msq/img/pl-sensitif.webp", 34.0, 8.0, 290, 208.3],
  cibles: [
    { n: "Nerf médian, face palmaire", a: ["nerf médian", "médian"], p: [97.9, 78.0], c: [17.0, 78.0] },
    { n: "Nerf ulnaire, face palmaire", a: ["nerf ulnaire", "ulnaire"], p: [145.2, 113.6], c: [17.0, 113.6] },
    { n: "Nerf radial, face dorsale", a: ["nerf radial", "radial"], p: [262.3, 79.6], c: [341.0, 79.6] },
    { n: "Nerf ulnaire, face dorsale", a: ["nerf ulnaire", "ulnaire"], p: [212.3, 113.9], c: [341.0, 113.9] },
    { n: "Nerf médian, face dorsale", a: ["nerf médian", "médian"], p: [260.1, 194.2], c: [341.0, 194.2] }] });

planche("atlas", { t: "Atlas (C1), vue supérieure", ch: "rachis", an: ["t3", "t8"], kt: "atlas|C1", kv: "supérieure|dessus|haut",
  l: "Arrière en haut de l'image. Un anneau, sans corps ni processus épineux.",
  w: 358, h: 190, img: ["anat-msq/img/pl-atlas.webp", 54.0, 22.5, 250, 145.0],
  cibles: [
    { n: "Tubercule postérieur", a: ["tubercule postérieur de l'atlas"], p: [179.6, 35.3], c: [341.0, 35.3] },
    { n: "Arc postérieur", a: ["arc postérieur de l'atlas"], p: [148.4, 49.2], c: [17.0, 45.4] },
    { n: "Sillon de l'artère vertébrale", a: ["artère vertébrale"], p: [121.5, 70.3], c: [17.0, 70.9] },
    { n: "Surface articulaire supérieure", a: ["cavité glénoïde", "surface pour le condyle occipital", "facette articulaire supérieure", "masse latérale"], p: [126.8, 103.1], c: [17.0, 96.4] },
    { n: "Foramen transversaire", a: ["trou transversaire"], p: [98.4, 111.9], c: [17.0, 121.9] },
    { n: "Processus transverse", a: ["apophyse transverse", "transverse"], p: [286.2, 111.4], c: [341.0, 114.2] },
    { n: "Foramen vertébral", a: ["canal vertébral", "trou vertébral"], p: [179.0, 93.3], c: [341.0, 88.7] },
    { n: "Arc antérieur", a: ["arc antérieur de l'atlas"], p: [209.6, 137.8], c: [341.0, 139.7] },
    { n: "Tubercule antérieur", a: ["tubercule antérieur de l'atlas"], p: [179.0, 152.5], c: [17.0, 152.5] }] });

planche("axis", { t: "Axis (C2), vue antérieure", ch: "rachis", an: ["t3"], kt: "axis|C2", kv: "antérieure|avant|ventrale",
  l: "La dent monte dans l'anneau de l'atlas ; les processus articulaires supérieurs sont de part et d'autre, sur le corps.",
  w: 358, h: 200, img: ["anat-msq/img/pl-axis.webp", 54.0, 8.0, 250, 183.9],
  cibles: [
    { n: "Dent de l'axis", a: ["dent", "odontoïde", "processus odontoïde"], p: [179.0, 25.2], c: [341.0, 25.2] },
    { n: "Facette articulaire antérieure de la dent", a: ["facette pour l'arc antérieur", "facette antérieure de la dent"], p: [180.4, 53.8], c: [341.0, 53.8] },
    { n: "Processus articulaire supérieur", a: ["surface articulaire supérieure", "facette articulaire supérieure"], p: [116.5, 85.2], c: [17.0, 85.2] },
    { n: "Corps de l'axis", a: ["corps", "corps vertébral"], p: [179.0, 130.2], c: [341.0, 130.2] },
    { n: "Processus transverse", a: ["apophyse transverse", "transverse"], p: [73.4, 155.8], c: [17.0, 153.3] },
    { n: "Processus articulaire inférieur", a: ["surface articulaire inférieure", "facette articulaire inférieure"], p: [266.5, 163.6], c: [341.0, 163.6] },
    { n: "Processus épineux", a: ["apophyse épineuse", "épineuse"], p: [168.4, 176.3], c: [17.0, 178.8] }] });

planche("axis-post", { t: "Axis (C2), vue postéro-latérale", ch: "rachis", an: ["t3"], kt: "axis|C2", kv: "postérieure|postéro latérale|arrière",
  l: "Le ligament transverse de l'atlas glisse en arrière de la dent. Processus épineux massif et bifide.",
  w: 358, h: 261, img: ["anat-msq/img/pl-axis-post.webp", 66.0, 8.0, 226, 244.6],
  cibles: [
    { n: "Dent de l'axis", a: ["dent", "odontoïde", "processus odontoïde"], p: [191.6, 26.8], c: [341.0, 26.8] },
    { n: "Surface pour le ligament transverse", a: ["ligament transverse", "facette articulaire postérieure de la dent", "facette postérieure de la dent"], p: [186.0, 45.7], c: [17.0, 45.7] },
    { n: "Processus articulaire supérieur", a: ["surface articulaire supérieure", "facette articulaire supérieure"], p: [251.8, 102.2], c: [341.0, 102.2] },
    { n: "Corps de l'axis", a: ["corps", "corps vertébral"], p: [179.0, 121.0], c: [17.0, 118.9] },
    { n: "Foramen transversaire", a: ["trou transversaire"], p: [253.8, 146.6], c: [341.0, 143.9] },
    { n: "Processus transverse", a: ["apophyse transverse", "transverse"], p: [273.4, 166.7], c: [341.0, 169.4] },
    { n: "Lame", a: ["lame vertébrale"], p: [191.6, 176.2], c: [17.0, 176.2] },
    { n: "Processus articulaire inférieur", a: ["surface articulaire inférieure", "facette articulaire inférieure"], p: [222.9, 195.1], c: [341.0, 195.1] },
    { n: "Processus épineux", a: ["apophyse épineuse", "épineuse"], p: [106.2, 221.4], c: [17.0, 221.4] },
    { n: "Foramen vertébral", a: ["canal vertébral", "trou vertébral"], p: [141.3, 142.3], c: [17.0, 144.4] }] });

planche("vc-sup", { t: "Cinquième vertèbre cervicale, vue supérieure", ch: "rachis", an: ["t7"], kt: "cervicale|C5|vertèbre", kv: "supérieure|dessus|haut",
  l: "Arrière en haut de l'image. Trois caractères propres : foramen transversaire, uncus, processus épineux court et bifide.",
  w: 358, h: 209, img: ["anat-msq/img/pl-vc-sup.webp", 61.0, 8.0, 236, 193.0],
  cibles: [
    { n: "Corps vertébral", a: ["corps", "plateau supérieur"], p: [181.6, 154.8], c: [17.0, 164.7] },
    { n: "Uncus", a: ["processus unciforme", "processus uncinatus", "crochet"], p: [224.1, 136.5], c: [341.0, 120.4] },
    { n: "Foramen transversaire", a: ["trou transversaire"], p: [113.4, 142.3], c: [17.0, 139.2] },
    { n: "Tubercule antérieur", a: ["tubercule antérieur du processus transverse"], p: [261.6, 162.2], c: [341.0, 171.4] },
    { n: "Tubercule postérieur", a: ["tubercule postérieur du processus transverse"], p: [283.9, 139.1], c: [341.0, 145.9] },
    { n: "Processus articulaire supérieur", a: ["surface articulaire supérieure", "facette articulaire supérieure"], p: [105.6, 103.7], c: [17.0, 88.2] },
    { n: "Lame", a: ["lame vertébrale"], p: [207.8, 86.7], c: [341.0, 86.7] },
    { n: "Processus épineux", a: ["apophyse épineuse", "épineuse"], p: [176.4, 32.9], c: [17.0, 32.9] },
    { n: "Foramen vertébral", a: ["canal vertébral", "trou vertébral"], p: [176.4, 105.0], c: [17.0, 113.7] }] });

planche("vt-sup", { t: "Sixième vertèbre thoracique, vue supérieure", ch: "rachis", an: ["t30"], kt: "thoracique|vertèbre|T6|dorsale", kv: "supérieure|dessus|haut",
  l: "Arrière en haut de l'image. Canal vertébral petit et rond, processus transverses à facette costale.",
  w: 358, h: 216, img: ["anat-msq/img/pl-vt-sup.webp", 61.0, 8.0, 236, 199.6],
  cibles: [
    { n: "Corps vertébral", a: ["corps"], p: [181.6, 139.1], c: [341.0, 139.1] },
    { n: "Foramen vertébral", a: ["canal vertébral", "trou vertébral"], p: [182.9, 82.7], c: [341.0, 89.0] },
    { n: "Pédicule", p: [148.8, 84.0], c: [17.0, 92.6] },
    { n: "Processus transverse", a: ["apophyse transverse", "transverse"], p: [105.6, 39.5], c: [17.0, 67.1] },
    { n: "Processus articulaire supérieur", a: ["surface articulaire supérieure", "facette articulaire supérieure"], p: [224.9, 54.7], c: [341.0, 63.5] },
    { n: "Lame", a: ["lame vertébrale"], p: [171.1, 53.1], c: [341.0, 38.0] },
    { n: "Processus épineux", a: ["apophyse épineuse", "épineuse"], p: [188.7, 30.0], c: [17.0, 16.1] },
    { n: "Facette costale transversaire", a: ["facette costale du processus transverse", "surface pour le tubercule costal"], p: [78.3, 37.4], c: [17.0, 41.6] }] });

planche("vt-lat", { t: "Sixième vertèbre thoracique, vue latérale", ch: "rachis", an: ["t30"], kt: "thoracique|vertèbre|T6|dorsale", kv: "latérale|profil|côté",
  l: "Avant à gauche de l'image. Deux facettes costales sur le corps : la supérieure pour la côte de même numéro, l'inférieure pour la suivante.",
  w: 358, h: 240, img: ["anat-msq/img/pl-vt-lat.webp", 61.0, 8.0, 236, 223.7],
  cibles: [
    { n: "Corps vertébral", a: ["corps"], p: [113.4, 95.8], c: [17.0, 95.8] },
    { n: "Facette costale supérieure", a: ["demi-facette costale supérieure", "facette pour la côte de même numéro"], p: [167.2, 70.4], c: [17.0, 70.3] },
    { n: "Facette costale inférieure", a: ["demi-facette costale inférieure"], p: [175.1, 121.3], c: [17.0, 121.3] },
    { n: "Pédicule", p: [193.4, 74.9], c: [341.0, 81.6] },
    { n: "Processus articulaire supérieur", a: ["surface articulaire supérieure", "facette articulaire supérieure"], p: [201.3, 31.1], c: [341.0, 30.6] },
    { n: "Processus transverse", a: ["apophyse transverse", "transverse", "facette costale transversaire"], p: [235.4, 70.9], c: [341.0, 56.1] },
    { n: "Processus articulaire inférieur", a: ["surface articulaire inférieure", "facette articulaire inférieure"], p: [224.1, 133.9], c: [341.0, 133.9] },
    { n: "Processus épineux", a: ["apophyse épineuse", "épineuse"], p: [274.7, 175.8], c: [341.0, 175.8] },
    { n: "Incisure vertébrale inférieure", a: ["échancrure inférieure", "incisure inférieure"], p: [200.0, 98.5], c: [341.0, 107.1] }] });

planche("k5", { t: "Arc costal de K5, vue supéro-latérale droite", ch: "thorax", an: ["t1"], kt: "K5|côte|arc costal|cinquième côte", kv: "supérieure|latérale|supéro latérale",
  l: "De l'arrière vers l'avant : tête (T4, T5 et disque), tubercule (processus transverse de T5), corps, cartilage costal, sternum.",
  w: 358, h: 291, img: ["anat-msq/img/pl-k5.webp", 61.0, 8.0, 236, 275.3],
  cibles: [
    { n: "Tête de la côte", a: ["tête de K5", "tête costale"], p: [152.3, 69.9], c: [17.0, 84.3] },
    { n: "Tubercule costal", a: ["tubercule de la côte", "tubercule de K5"], p: [128.1, 67.8], c: [17.0, 58.8] },
    { n: "Processus transverse de T5", a: ["transverse de T5", "processus transverse"], p: [129.7, 59.9], c: [17.0, 33.3] },
    { n: "Corps de T4", a: ["T4", "corps vertébral de T4"], p: [176.4, 60.4], c: [341.0, 57.3] },
    { n: "Disque T4-T5", a: ["disque intervertébral", "disque"], p: [176.4, 79.6], c: [341.0, 82.8] },
    { n: "Corps de T5", a: ["T5", "corps vertébral de T5"], p: [172.4, 88.8], c: [17.0, 109.8] },
    { n: "Corps de la côte", a: ["corps de K5", "corps costal"], p: [87.2, 170.6], c: [17.0, 170.6] },
    { n: "Cinquième cartilage costal", a: ["cartilage costal", "5e cartilage costal"], p: [214.4, 253.2], c: [341.0, 253.2] },
    { n: "Corps du sternum", a: ["sternum"], p: [259.0, 175.8], c: [341.0, 175.8] },
    { n: "Manubrium sternal", a: ["manubrium"], p: [231.4, 110.3], c: [341.0, 110.3] }] });

planche("k1", { t: "Première côte droite, vue supérieure", ch: "thorax", an: ["t2", "t15"], kt: "première côte|K1|1re côte|côte", kv: "supérieure|dessus|haut",
  l: "Arrière en haut de l'image, bord médial à droite. Le tubercule de Lisfranc sépare le sillon de la veine, en avant, de celui de l'artère, en arrière.",
  w: 358, h: 304, img: ["anat-msq/img/pl-k1.webp", 66.0, 8.0, 226, 288.3],
  cibles: [
    { n: "Tête de la côte", a: ["tête de K1", "tête costale"], p: [274.9, 62.0], c: [341.0, 62.0] },
    { n: "Tubercule costal", a: ["tubercule de la côte", "tubercule de K1"], p: [216.7, 27.6], c: [341.0, 27.6] },
    { n: "Insertion du scalène moyen", a: ["scalène moyen"], p: [143.8, 83.3], c: [17.0, 83.3] },
    { n: "Sillon de l'artère subclavière", a: ["sillon artériel", "artère subclavière", "gouttière de l'artère subclavière"], p: [137.6, 115.5], c: [17.0, 115.5] },
    { n: "Tubercule de Lisfranc", a: ["tubercule du scalène antérieur", "scalène antérieur", "insertion du scalène antérieur"], p: [146.9, 144.9], c: [17.0, 144.0] },
    { n: "Sillon de la veine subclavière", a: ["sillon veineux", "veine subclavière", "gouttière de la veine subclavière"], p: [133.8, 175.0], c: [17.0, 169.5] },
    { n: "Insertion du dentelé antérieur", a: ["dentelé antérieur", "grand dentelé"], p: [89.1, 188.8], c: [17.0, 195.0] },
    { n: "Insertion du subclavier", a: ["subclavier", "extrémité antérieure"], p: [141.3, 262.9], c: [17.0, 262.9] }] });

planche("diaphragme", { t: "Diaphragme, vue inférieure", ch: "thorax", an: ["t16", "t17"], kt: "diaphragme", kv: "inférieure|bas|dessous",
  l: "Avant en haut de l'image, côté droit du corps à gauche. Le pilier droit descend plus bas que le gauche.",
  w: 358, h: 279, img: ["anat-msq/img/pl-diaphragme.webp", 54.0, 8.0, 250, 263.3],
  cibles: [
    { n: "Foramen de la veine cave", a: ["foramen de la veine cave inférieure", "orifice de la veine cave inférieure", "orifice de la veine cave", "veine cave inférieure"], p: [166.5, 106.6], c: [17.0, 106.6] },
    { n: "Hiatus œsophagien", a: ["orifice œsophagien", "œsophage", "hiatus oesophagien"], p: [186.8, 130.2], c: [341.0, 130.2] },
    { n: "Hiatus aortique", a: ["orifice aortique", "aorte"], p: [186.2, 142.4], c: [17.0, 141.8] },
    { n: "Pilier droit", a: ["pilier droit du diaphragme"], p: [170.7, 173.6], c: [17.0, 167.3] },
    { n: "Pilier gauche", a: ["pilier gauche du diaphragme"], p: [194.3, 162.2], c: [341.0, 162.2] },
    { n: "Centre phrénique", a: ["centre tendineux"], p: [209.6, 99.7], c: [341.0, 99.7] },
    { n: "Partie costale", a: ["faisceaux costaux", "partie costale du diaphragme"], p: [108.2, 185.8], c: [17.0, 192.8] },
    { n: "Douzième côte", a: ["K12", "12e côte"], p: [232.1, 221.1], c: [341.0, 221.1] },
    { n: "Processus xiphoïde", a: ["appendice xiphoïde", "xiphoïde", "sternum"], p: [179.0, 39.1], c: [341.0, 39.1] }] });

planche("cou-ant", { t: "Muscles profonds du cou, vue antérieure", ch: "cou", an: ["t13", "t15"], kt: "cou|cervical|rachis", kv: "antérieure|avant|ventrale",
  l: "Côté droit du corps, à gauche de l'image : long de la tête et scalènes. Côté gauche : long du cou.",
  w: 358, h: 239, img: ["anat-msq/img/pl-cou-ant.webp", 61.0, 8.0, 236, 223.4],
  cibles: [
    { n: "Atlas", a: ["C1"], p: [197.1, 43.9], c: [341.0, 43.9] },
    { n: "Long de la tête", a: ["long du crâne"], p: [157.8, 72.8], c: [17.0, 72.8] },
    { n: "Long du cou", a: ["longus colli"], p: [189.8, 126.3], c: [341.0, 122.9] },
    { n: "Scalène antérieur", p: [136.0, 158.0], c: [17.0, 155.6] },
    { n: "Scalène moyen", p: [135.5, 123.4], c: [17.0, 123.4] },
    { n: "Scalène postérieur", p: [111.3, 178.7], c: [17.0, 181.1] },
    { n: "Première côte", a: ["K1"], p: [244.6, 217.8], c: [341.0, 199.4] },
    { n: "Deuxième côte", a: ["K2"], p: [286.5, 225.6], c: [341.0, 224.9] },
    { n: "Disque intervertébral", a: ["disque", "DIV"], p: [176.4, 157.7], c: [341.0, 148.4] },
    { n: "Septième vertèbre cervicale", a: ["C7"], p: [178.7, 169.0], c: [341.0, 173.9] }] });

planche("cou-post", { t: "Muscles profonds de la nuque, vue postérieure", ch: "cou", an: ["t12"], kt: "cou|nuque|cervical|rachis", kv: "postérieure|arrière|dorsale",
  l: "Trapèze et splénius de la tête retirés. Le semi-épineux de la tête forme le relief vertical de la nuque.",
  w: 358, h: 275, img: ["anat-msq/img/pl-cou-post.webp", 79.0, 8.0, 200, 258.7],
  cibles: [
    { n: "Occipital", a: ["occiput", "os occipital", "C0"], p: [110.7, 25.3], c: [17.0, 25.3] },
    { n: "Semi-épineux de la tête", a: ["grand complexus"], p: [148.6, 51.5], c: [17.0, 50.9] },
    { n: "Longissimus de la tête", a: ["petit complexus"], p: [162.7, 73.9], c: [341.0, 73.9] },
    { n: "Axis", a: ["C2"], p: [117.0, 75.9], c: [17.0, 76.4] },
    { n: "Semi-épineux du cou", a: ["transversaire épineux"], p: [140.6, 151.0], c: [17.0, 143.5] },
    { n: "Élévateur de la scapula", a: ["angulaire", "élévateur"], p: [197.3, 210.3], c: [341.0, 210.3] },
    { n: "Splénius du cou", a: ["splénius"], p: [145.8, 246.3], c: [17.0, 246.3] },
    { n: "Scapula", a: ["omoplate"], p: [251.7, 249.7], c: [341.0, 249.7] },
    { n: "Septième vertèbre cervicale", a: ["C7"], p: [109.2, 161.4], c: [17.0, 169.0] }] });

planche("ss-occ", { t: "Muscles sous-occipitaux droits, vue postérieure", ch: "cou", an: ["t10", "t11"], kt: "sous occipital|occiput|nuque|cou", kv: "postérieure|arrière|dorsale",
  l: "Quatre muscles courts entre l'occiput, l'atlas et l'axis. Trois d'entre eux limitent le triangle de l'artère vertébrale.",
  w: 358, h: 196, img: ["anat-msq/img/pl-ss-occ.webp", 54.0, 26.9, 250, 142.2],
  cibles: [
    { n: "Petit droit postérieur de la tête", a: ["petit droit postérieur"], p: [199.6, 60.2], c: [17.0, 64.6] },
    { n: "Grand droit postérieur de la tête", a: ["grand droit postérieur"], p: [226.2, 72.2], c: [341.0, 78.7] },
    { n: "Oblique supérieur de la tête", a: ["petit oblique", "oblique supérieur"], p: [244.0, 59.7], c: [341.0, 53.2] },
    { n: "Oblique inférieur de la tête", a: ["grand oblique", "oblique inférieur"], p: [221.8, 123.8], c: [341.0, 123.8] },
    { n: "Atlas", a: ["C1"], p: [137.3, 106.1], c: [17.0, 106.1] },
    { n: "Axis", a: ["C2"], p: [154.0, 138.0], c: [17.0, 138.0] },
    { n: "Occipital", a: ["occiput", "os occipital", "C0"], p: [145.7, 43.6], c: [17.0, 39.1] }] });

planche("dos", { t: "Muscles superficiels du dos, vue postérieure", ch: "cou", an: ["t27", "e12"], kt: "dos|trapèze|épaule", kv: "postérieure|arrière|dorsale",
  l: "Côté droit. Le trapèze couvre le haut du grand dorsal, qui s'enroule autour du grand rond pour gagner l'humérus.",
  w: 358, h: 418, img: ["anat-msq/img/pl-dos.webp", 81.0, 8.0, 196, 402.4],
  cibles: [
    { n: "Trapèze, faisceau supérieur", a: ["trapèze supérieur"], p: [110.2, 117.8], c: [17.0, 117.8] },
    { n: "Trapèze, faisceau moyen", a: ["trapèze moyen"], p: [107.3, 148.5], c: [17.0, 148.5] },
    { n: "Trapèze, faisceau inférieur", a: ["trapèze inférieur"], p: [128.4, 198.6], c: [17.0, 198.6] },
    { n: "Deltoïde", p: [213.8, 191.2], c: [341.0, 185.2] },
    { n: "Infra-épineux", a: ["sous-épineux"], p: [175.0, 206.7], c: [341.0, 210.7] },
    { n: "Grand rond", a: ["teres major"], p: [189.3, 234.1], c: [341.0, 236.2] },
    { n: "Grand dorsal", a: ["latissimus dorsi"], p: [146.3, 338.8], c: [17.0, 338.8] },
    { n: "Triceps brachial", a: ["triceps"], p: [218.8, 281.0], c: [341.0, 281.0] },
    { n: "Sterno-cléido-occipito-mastoïdien", a: ["SCOM", "sterno-cléido-mastoïdien"], p: [127.5, 80.8], c: [17.0, 80.8] }] });

planche("epaule-post", { t: "Épaule droite, vue postérieure", ch: "epaule", an: ["e8", "e6"], kt: "épaule|scapula", kv: "postérieure|arrière|dorsale",
  l: "Deltoïde et trapèze retirés. Entre petit rond, grand rond, chef long du triceps et humérus s'ouvrent les espaces axillaires.",
  w: 358, h: 241, img: ["anat-msq/img/pl-epaule-post.webp", 63.0, 8.0, 232, 224.9],
  cibles: [
    { n: "Clavicule", p: [73.0, 58.0], c: [17.0, 47.3] },
    { n: "Supra-épineux", a: ["sus-épineux"], p: [137.8, 62.0], c: [17.0, 72.8] },
    { n: "Acromion", p: [209.7, 44.1], c: [341.0, 40.4] },
    { n: "Infra-épineux", a: ["sous-épineux"], p: [146.3, 118.3], c: [17.0, 118.3] },
    { n: "Petit rond", a: ["teres minor"], p: [220.8, 96.7], c: [341.0, 91.4] },
    { n: "Grand rond", a: ["teres major"], p: [180.1, 167.8], c: [17.0, 167.8] },
    { n: "Triceps brachial, chef long", a: ["chef long du triceps", "long triceps"], p: [234.4, 212.7], c: [341.0, 216.9] },
    { n: "Triceps brachial, chef latéral", a: ["vaste latéral", "vaste externe"], p: [266.6, 195.6], c: [341.0, 191.4] },
    { n: "Humérus", p: [229.0, 108.9], c: [341.0, 116.9] },
    { n: "Épine de la scapula", a: ["épine", "épine de l'omoplate"], p: [167.3, 64.9], c: [341.0, 65.9] }] });

planche("epaule-ant", { t: "Épaule droite, vue antérieure", ch: "epaule", an: ["e6"], kt: "épaule|scapula", kv: "antérieure|avant|ventrale",
  l: "Deltoïde et pectoraux retirés : le subscapulaire tapisse la face antérieure de la scapula.",
  w: 358, h: 215, img: ["anat-msq/img/pl-epaule-ant.webp", 66.0, 8.0, 226, 198.7],
  cibles: [
    { n: "Processus coracoïde", a: ["coracoïde"], p: [176.3, 41.0], c: [17.0, 40.1] },
    { n: "Clavicule", p: [273.8, 48.3], c: [341.0, 58.4] },
    { n: "Subscapulaire", a: ["sous-scapulaire"], p: [199.7, 83.7], c: [341.0, 83.9] },
    { n: "Coraco-brachial", p: [139.6, 114.9], c: [17.0, 116.6] },
    { n: "Biceps brachial, chef court", a: ["chef court du biceps", "court biceps"], p: [119.8, 191.6], c: [17.0, 174.7] },
    { n: "Biceps brachial, chef long", a: ["chef long du biceps", "long biceps"], p: [92.5, 192.6], c: [17.0, 200.2] },
    { n: "Grand rond", a: ["teres major"], p: [159.4, 133.4], c: [17.0, 142.1] },
    { n: "Triceps brachial, chef long", a: ["chef long du triceps", "long triceps"], p: [156.8, 96.9], c: [17.0, 91.1] },
    { n: "Supra-épineux", a: ["sus-épineux"], p: [193.7, 43.1], c: [341.0, 32.9] },
    { n: "Humérus", p: [128.4, 69.4], c: [17.0, 65.6] }] });

planche("pectoral", { t: "Région pectorale droite, vue antérieure", ch: "epaule", an: ["e5"], kt: "pectoral|thorax|épaule", kv: "antérieure|avant|ventrale",
  l: "Trois faisceaux du grand pectoral convergent vers la lèvre latérale du sillon intertuberculaire de l'humérus.",
  w: 358, h: 226, img: ["anat-msq/img/pl-pectoral.webp", 66.0, 8.0, 226, 210.4],
  cibles: [
    { n: "Clavicule", p: [249.9, 42.5], c: [341.0, 32.0] },
    { n: "Deltoïde", p: [143.7, 47.5], c: [17.0, 47.5] },
    { n: "Grand pectoral, faisceau claviculaire", a: ["chef claviculaire"], p: [202.1, 47.0], c: [341.0, 57.5] },
    { n: "Grand pectoral, faisceau sterno-costal", a: ["chef sterno-costal"], p: [213.0, 107.8], c: [341.0, 107.8] },
    { n: "Grand pectoral, faisceau abdominal", a: ["chef abdominal"], p: [213.0, 198.9], c: [341.0, 198.9] },
    { n: "Sternum", p: [272.0, 138.7], c: [341.0, 138.7] },
    { n: "Biceps brachial", a: ["biceps"], p: [107.8, 170.6], c: [17.0, 177.0] },
    { n: "Dentelé antérieur", a: ["grand dentelé"], p: [165.0, 157.9], c: [17.0, 151.5] }] });

planche("scapula-post", { t: "Scapula et humérus droits, vue postérieure", ch: "epaule", an: ["e1"], kt: "scapula|omoplate|épaule", kv: "postérieure|arrière|dorsale",
  l: "L'épine sépare les fosses supra-épineuse et infra-épineuse et se termine par l'acromion.",
  w: 358, h: 249, img: ["anat-msq/img/pl-scapula-post.webp", 63.0, 8.0, 232, 233.0],
  cibles: [
    { n: "Acromion", p: [230.2, 70.2], c: [341.0, 47.3] },
    { n: "Épine de la scapula", a: ["épine de l'omoplate", "épine"], p: [184.8, 97.4], c: [341.0, 123.8] },
    { n: "Fosse supra-épineuse", a: ["fosse sus-épineuse"], p: [158.4, 93.5], c: [17.0, 107.3] },
    { n: "Fosse infra-épineuse", a: ["fosse sous-épineuse"], p: [158.9, 153.2], c: [341.0, 149.3] },
    { n: "Angle inférieur", a: ["angle inférieur de la scapula", "pointe de la scapula"], p: [166.7, 233.0], c: [17.0, 233.0] },
    { n: "Bord latéral", a: ["bord axillaire", "bord externe", "bord latéral de la scapula"], p: [193.1, 173.9], c: [17.0, 176.3] },
    { n: "Bord médial", a: ["bord spinal", "bord interne", "bord médial de la scapula"], p: [126.2, 153.2], c: [17.0, 150.8] },
    { n: "Processus coracoïde", a: ["coracoïde"], p: [190.5, 83.2], c: [341.0, 72.8] },
    { n: "Clavicule", p: [171.9, 70.7], c: [17.0, 56.3] },
    { n: "Tubercule majeur", a: ["trochiter", "tubercule majeur de l'humérus"], p: [256.1, 93.5], c: [341.0, 98.3] },
    { n: "Angle supérieur", a: ["angle supérieur de la scapula", "angle supéro-médial"], p: [145.4, 81.1], c: [17.0, 81.8] },
    { n: "Diaphyse de l'humérus", a: ["humérus", "diaphyse humérale"], p: [260.0, 168.7], c: [341.0, 174.8] }] });

/* ================================================================= schémas de fiche tirés des planches */
const S = (H.schemas = {});
for (const [id, p] of Object.entries(PL)) S[id] = { l: p.l, svg: H.svgPlanche(id), planche: id };

/* ================================================================= schémas de principe : briques */
const f1 = (n) => Math.round(n * 10) / 10;
const svg = (w, h, corps, titre) => `<svg class="ms-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${titre}">${corps}</svg>`;
const T = (x, y, t, c, a) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a || "middle"}"${c ? ` class="${c}"` : ""}>${t}</text>`;
const seul = (n, corps) => `<g data-seul="${n}">${corps}</g>`;
/* pointe de flèche dessinée : pas de marqueur partagé entre schémas */
const FL = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), p = (d) => `${f1(x2 - 8 * Math.cos(a + d))},${f1(y2 - 8 * Math.sin(a + d))}`; return `<path class="ms-fl${c ? " " + c : ""}" d="M${f1(x1)},${f1(y1)} L${f1(x2)},${f1(y2)} M${p(0.5)} L${f1(x2)},${f1(y2)} L${p(-0.5)}"/>`; };

/* ---------- disque intervertébral : le noyau fuit du côté opposé au pincement ----------
   Coupe de profil de principe : avant à gauche. tilt : inclinaison du plateau du haut (degrés), n : déplacement du noyau. */
function disque(tilt, n, h, ecr) {
  const cx = 170, H0 = 60, w = 118, plat = (y, a, sens) => { const t = Math.tan((a * Math.PI) / 180) * (w / 2); return `M${cx - w / 2},${f1(y + t)} L${cx + w / 2},${f1(y - t)} L${cx + w / 2},${f1(y - t + sens * H0)} Q${cx},${f1(y + sens * (H0 - 5))} ${cx - w / 2},${f1(y + t + sens * H0)} Z`; };
  const yh = 122 - h / 2, yb = 122 + h / 2, g = (a) => Math.tan((a * Math.PI) / 180) * (w / 2);
  const anneau = `M${cx - w / 2},${f1(yh + g(tilt))} Q${f1(cx - w / 2 - 7 - ecr)},${f1((yh + g(tilt) + yb) / 2)} ${cx - w / 2},${yb} L${cx + w / 2},${yb} Q${f1(cx + w / 2 + 7 + ecr)},${f1((yh - g(tilt) + yb) / 2)} ${cx + w / 2},${f1(yh - g(tilt))} Z`;
  const eN = (yb - yh) * 0.40;
  return `<path class="ms-os" d="${plat(yh, tilt, -1)}"/><path class="ms-os" d="${plat(yb, 0, 1)}"/><path class="ms-an" d="${anneau}"/><ellipse class="ms-noy" cx="${cx + n}" cy="${f1((yh + yb) / 2 - (n / (w / 2)) * g(tilt) / 2)}" rx="${f1(20 + ecr * 1.6)}" ry="${f1(eN - ecr * 0.35)}"/>`;
}
S.disque = { l: "Schéma de principe, de profil : avant à gauche, arrière à droite (étape 4 : de face). Le noyau, incompressible, se déplace du côté opposé au pincement.",
  svg: svg(340, 250, T(60, 124, "Avant", "ms-t") + T(284, 124, "Arrière", "ms-t")
    + seul("1", disque(0, 0, 32, 0) + T(170, 246, "Au repos", "ms-tt"))
    + seul("2", disque(-9, 15, 34, 0) + FL(112, 24, 92, 40, "a") + FL(170, 122, 198, 122, "n") + T(170, 246, "Flexion", "ms-tt"))
    + seul("3", disque(9, -15, 34, 0) + FL(228, 24, 248, 40, "a") + FL(170, 122, 142, 122, "n") + T(170, 246, "Extension", "ms-tt"))
    + seul("4", `<rect class="ms-fond" x="22" y="108" width="300" height="26"/>` + disque(-9, 15, 34, 0) + T(56, 124, "Côté incliné", "ms-t") + T(288, 124, "Côté opposé", "ms-t") + FL(112, 24, 92, 40, "a") + FL(170, 122, 198, 122, "n") + T(170, 246, "Inclinaison", "ms-tt"))
    + seul("5", disque(0, 0, 24, 6) + FL(170, 2, 170, 26, "a") + FL(148, 122, 122, 122, "n") + FL(192, 122, 218, 122, "n") + T(170, 246, "Compression", "ms-tt")), "Disque intervertébral pendant les mouvements"),
  pas: [["Au repos", "Le <b>noyau pulpeux</b>, sous pression, écarte les deux plateaux. L'<b>anneau fibreux</b>, tendu autour de lui, les retient."],
    ["Flexion", "Le corps du dessus bascule en avant : disque <b>pincé en avant</b>, noyau repoussé <b>en arrière</b>, fibres postérieures tendues."],
    ["Extension", "Disque <b>pincé en arrière</b>, noyau repoussé <b>en avant</b>, fibres antérieures tendues."],
    ["Inclinaison", "Disque pincé du côté de l'inclinaison, noyau repoussé du <b>côté opposé</b>, dont les fibres se tendent."],
    ["Compression", "Le noyau s'aplatit et transmet la charge à l'anneau, tendu dans toutes les directions. En charge prolongée, le disque perd de l'eau et de la hauteur."]] };

/* ---------- rachis cervical inférieur : rotation et inclinaison du même côté ---------- */
const FAC = (x, dy, c) => `<g transform="translate(${x} ${dy})"><path class="ms-os${c ? " " + c : ""}" d="M-34,-46 L30,-46 L30,-8 L-18,34 L-34,20 Z"/></g>`;
const FACB = (x) => `<path class="ms-os2" d="M${x - 26},${134} L${x + 34},${82} L${x + 34},${176} L${x - 26},${176} Z"/>`;
const cote = (x, dx, dy, t) => FACB(x) + `<g transform="translate(${dx} ${dy})"><path class="ms-os" d="M${x - 34},${38} L${x + 26},${38} L${x + 26},${80} L${x - 34},${132} Z"/></g>` + T(x, 200, t, "ms-tt");
S.couple = { l: "Schéma de principe : facettes d'un même étage vues de profil, avant à gauche. En haut, la vertèbre du dessus ; en bas, celle du dessous.",
  svg: svg(340, 232, T(18, 60, "Avant", "ms-t", "start")
    + seul("1", cote(96, 0, 0, "Côté droit") + cote(250, 0, 0, "Côté gauche") + T(170, 226, "Position neutre", "ms-t"))
    + seul("2", cote(96, 0, 0, "Côté droit") + cote(250, -22, 19 * -1 + 0, "Côté gauche").replace("translate(-22 -19)", "translate(-16 -14)") + T(170, 226, "Rotation à droite : à gauche, la facette avance et monte", "ms-t") + FL(276, 40, 246, 14, "a"))
    + seul("3", cote(96, 14, 12, "Côté droit") + cote(250, -16, -14, "Côté gauche") + FL(276, 40, 246, 14, "a") + FL(66, 20, 94, 44, "n") + T(170, 226, "À droite, la facette recule et descend", "ms-t"))
    + seul("4", cote(96, 14, 12, "Côté droit : plus bas") + cote(250, -16, -14, "Côté gauche : plus haut") + `<path class="ms-pl" d="M58,150 L292,96"/>` + T(170, 226, "Vertèbre tournée à droite et inclinée à droite", "ms-t")), "Rotation et inclinaison couplées du rachis cervical inférieur"),
  pas: [["Position neutre", "Facettes obliques <b>en bas et en arrière</b>, à 45°. De chaque côté, un seul glissement est possible, le long de cette pente."],
    ["Rotation à droite : côté gauche", "La facette gauche de la vertèbre du dessus glisse <b>en avant</b> ; la pente l'oblige à <b>monter</b>."],
    ["Rotation à droite : côté droit", "La facette droite glisse <b>en arrière</b> ; la pente l'oblige à <b>descendre</b>."],
    ["Résultat", "Plus haute à gauche, plus basse à droite : la vertèbre s'<b>incline à droite</b> en même temps qu'elle tourne à droite. Rotation et inclinaison sont du <b>même côté</b>, indissociables."]] };

/* ---------- rotation entre l'atlas et l'axis ---------- */
S.rotation = { l: "Atlas (couleur os) sur l'axis (bleu), vus d'en haut : arrière en haut de l'image, côté droit du corps à gauche. Rotation calculée autour de la dent.",
  svg: svg(340, 274, `<rect class="pl-f" width="340" height="274" rx="10"/>` + seul("1", `<image href="anat-msq/img/rotation0.webp" x="0" y="0" width="340" height="274" style="mix-blend-mode:multiply"/>`) + seul("2 3", `<image href="anat-msq/img/rotation1.webp" x="0" y="0" width="340" height="274" style="mix-blend-mode:multiply"/>`), "Rotation de l'atlas autour de la dent de l'axis"),
  pas: [["Position neutre", "La <b>dent</b> de l'axis est tenue dans un anneau : <b>arc antérieur</b> de l'atlas en avant, <b>ligament transverse</b> en arrière (non dessiné)."],
    ["Rotation à droite", "L'anneau tourne autour de la dent, qui sert de <b>pivot</b>. La masse latérale <b>gauche</b> de l'atlas avance, la <b>droite</b> recule."],
    ["Limites", "Tension des <b>ligaments alaires</b> et des capsules. Environ 35 à 40° de chaque côté : près de la moitié de la rotation du cou."]] };

/* ---------- abduction de l'épaule en trois temps (silhouette de principe) ---------- */
const bras = (bA, sA, inc) => { const r = Math.PI / 180, ox = 150, oy = 96, cx = ox + 4, cy = oy; const L = 74, a = (bA + inc) * r, sx = Math.sin(a), cyy = Math.cos(a);
  return `<g transform="rotate(${-inc} 104 210)"><path class="ms-tronc" d="M104,214 L104,62"/><circle class="ms-tete" cx="104" cy="42" r="17"/><g transform="rotate(${-sA} 138 104)"><path class="ms-sca" d="M150,90 L120,84 L128,146 Z"/></g><path class="ms-bras" d="M150,96 L${f1(150 + L * Math.sin(bA * r))},${f1(96 + L * Math.cos(bA * r))}"/><circle class="ms-art" cx="150" cy="96" r="5"/></g>`; };
S.abduction = { l: "Silhouette de principe, vue de dos : colonne, scapula droite et bras droit. Angles arrondis.",
  svg: svg(340, 236, seul("1", bras(0, 0, 0) + T(270, 110, "0°", "ms-tt")) + seul("2", bras(60, 0, 0) + T(270, 60, "60°", "ms-tt") + T(270, 78, "gléno-humérale", "ms-t")) + seul("3", bras(120, 40, 0) + T(270, 110, "120°", "ms-tt") + T(270, 128, "+ scapula", "ms-t")) + seul("4", bras(172, 44, 8) + T(270, 110, "180°", "ms-tt") + T(270, 128, "+ rachis", "ms-t")), "Abduction de l'épaule en trois temps"),
  pas: [["Départ", "Bras le long du corps. Plan frontal, axe antéro-postérieur."],
    ["De 0 à 60°", "Articulation <b>gléno-humérale</b>. Couple <b>supra-épineux et deltoïde</b>. La tête humérale roule vers le haut et glisse vers le bas."],
    ["De 60 à 120°", "La <b>scapula</b> tourne : sonnette latérale, par le couple <b>trapèze et dentelé antérieur</b>. La rotation latérale du bras dégage le tubercule majeur."],
    ["De 120 à 180°", "Le <b>rachis</b> termine le mouvement : inclinaison du côté opposé pour un bras, lordose pour les deux."]] };
})();
