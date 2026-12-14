/* Petits dessins des points clés de la fiche (axes, sutures), générés hors du site par un script Playwright à partir du crâne 3D
   (mode gravure, img/ax-<n>.webp et img/su-<n>.webp, recadrées au dessin) : toute retouche d'une entrée demande de les régénérer.
   ax : axes du cours dessinés (clés de AXES de crane3d.js), dans l'ordre du point clé ; occRE : axes verticaux de RE/RI de l'occiput, non dessinés.
   bis : coupes de principe du point « Biseau » : id de H.biseaux (qui recouvre qui), lr (languette et rainure), boule (boule d'attelage), fpst (ptérion).
   su : sutures en couleur (paires [os, os, portion?] de crane3d.js), vue et zoom ; couleur i = --sut-(i+1), dans l'ordre de ordreSutures. */
window.CRANIEN_VG = {
  vueAxes: "endo",
  t: {
    18: { bis: ["b1", "b2", "b3", "b4"], ax: ["occ", "sph"], occRE: 1, su: { vue: "bas", sut: [["occipital", "sphenoide"], ["occipital", "temporal-d"], ["occipital", "temporal-g"], ["occipital", "parietal-d"], ["occipital", "parietal-g"]] } },
    19: { bis: ["b1", "b2"], ax: ["occ", "par"], su: { vue: "dos", sut: [["occipital", "parietal-d"], ["occipital", "parietal-g"]] } },
    20: { bis: ["b2", "b3"], ax: ["tmp", "par", "occ"], su: { vue: "lat-d", zoom: 1.5, sut: [["occipital", "parietal-d"], ["parietal-d", "temporal-d", "pm"], ["occipital", "temporal-d", "om"]] } },
    21: { bis: ["b3", "b4", "lr"], ax: ["occ"], occRE: 1, su: { vue: "bas", sut: [["occipital", "temporal-d", "om"], ["occipital", "temporal-g", "om"], ["occipital", "temporal-d", "pj"], ["occipital", "temporal-g", "pj"], ["occipital", "temporal-d", "pb"], ["occipital", "temporal-g", "pb"]] } },
    23: { bis: ["b5", "b6", "b7"], ax: ["tmp", "ra", "occ"], su: { vue: "lat-d", sut: [["occipital", "temporal-d", "om"], ["parietal-d", "temporal-d", "psq"], ["parietal-d", "temporal-d", "pm"], ["sphenoide", "temporal-d", "ssq"], ["temporal-d", "zygomatique-d"]] } },
    24: { bis: ["b5"], ax: ["tmp", "par"], su: { vue: "lat-d", sut: [["parietal-d", "temporal-d", "psq"]] } },
    25: { bis: ["b2", "b3"], ax: ["tmp", "par"], su: { vue: "lat-d", zoom: 1.5, sut: [["parietal-d", "temporal-d", "pm"]] } },
    26: { bis: ["b3", "b4"], ax: ["occ", "tmp"], su: { vue: "lat-d", zoom: 1.4, sut: [["occipital", "temporal-d", "om"]] } },
    27: { bis: ["b4", "boule"], ax: ["occ", "tmp"], su: { vue: "bas", zoom: 1.2, sut: [["occipital", "temporal-d", "pj"], ["occipital", "temporal-d", "pb"], ["occipital", "temporal-d", "om"]] } },
    28: { bis: ["boule"], ax: ["ra", "tmp", "occ"], su: { vue: "bas", zoom: 1.2, sut: [["occipital", "temporal-d", "pj"]] } },
    29: { bis: ["lr"], ax: ["tmp", "occ"], su: { vue: "endo", zoom: 1.3, sut: [["occipital", "temporal-d", "pb"]] } },
    30: { bis: ["b6", "b7"], ax: ["sph", "occ"], su: { vue: "lat-d", sut: [["sphenoide", "temporal-d", "ssq"], ["parietal-d", "sphenoide"], ["frontal", "sphenoide"]] } },
    31: { bis: ["b6", "b7"], ax: ["sph", "tmp"], su: { vue: "lat-d", zoom: 1.4, sut: [["sphenoide", "temporal-d", "ssq"]] } },
    32: { bis: ["lr"], ax: ["sph", "tmp", "occ"], su: { vue: "endo", zoom: 1.3, sut: [["sphenoide", "temporal-d", "sp"], ["occipital", "temporal-d", "pb"], ["occipital", "sphenoide"]] } },
    33: { ax: ["sph"] },
    34: { bis: ["fpst", "b6"], ax: ["sph", "par", "tmp"], su: { vue: "lat-d", zoom: 1.5, sut: [["sphenoide", "parietal-d"], ["frontal", "sphenoide"], ["frontal", "parietal-d"], ["sphenoide", "temporal-d", "ssq"], ["parietal-d", "temporal-d", "psq"]] } },
  },
};
/* généré par le script (taille des images, noms des sutures dans l'ordre des couleurs) : ne pas modifier à la main */
window.CRANIEN_VG.gen = {"dim":{"ax18":[514,640],"su18":[464,640],"ax19":[900,545],"su19":[557,577],"ax20":[900,545],"su20":[856,640],"ax21":[514,640],"su21":[464,640],"ax23":[514,640],"su23":[725,614],"ax24":[900,545],"su24":[725,614],"ax25":[900,545],"su25":[856,640],"ax26":[514,640],"su26":[799,640],"ax27":[514,640],"su27":[490,640],"ax28":[514,640],"su28":[490,640],"ax29":[514,640],"su29":[608,640],"ax30":[514,640],"su30":[725,614],"ax31":[514,640],"su31":[799,640],"ax32":[514,640],"su32":[608,640],"ax33":[828,362],"ax34":[900,545],"su34":[856,640]},"leg":{"18":["SSB","occipito-mastoïdienne","pétro-jugulaire","pétro-basilaire","lambdoïde"],"19":["lambdoïde"],"20":["lambdoïde","pariéto-mastoïdienne","occipito-mastoïdienne"],"21":["occipito-mastoïdienne","pétro-jugulaire","pétro-basilaire"],"23":["occipito-mastoïdienne","pariéto-squameuse","pariéto-mastoïdienne","sphéno-squameuse","temporo-zygomatique"],"24":["pariéto-squameuse"],"25":["pariéto-mastoïdienne"],"26":["occipito-mastoïdienne"],"27":["pétro-jugulaire","pétro-basilaire","occipito-mastoïdienne"],"28":["pétro-jugulaire"],"29":["pétro-basilaire"],"30":["sphéno-squameuse","sphéno-pariétale","fronto-sphénoïdale"],"31":["sphéno-squameuse"],"32":["sphéno-pétreuse","pétro-basilaire","SSB"],"34":["sphéno-pariétale","fronto-sphénoïdale","coronale","sphéno-squameuse","pariéto-squameuse"]}};
/* points craniométriques de la technique (champ cr) sur l'image des sutures : [clé, x, y, caché] en pixels de l'image */
window.CRANIEN_VG.gen.pt = {"18":[["lambda",227,557,1],["inion",231,599,1],["asterion-d",71,476,1],["basion",224,358,0],["opisthion",223,472,0]],"19":[["lambda",286,200,0],["asterion-d",471,418,0],["asterion-g",86,417,0]],"20":[["asterion-d",214,458,0]],"23":[["asterion-d",190,425,0],["pterion-d",489,331,0]],"24":[["pterion-d",489,331,0],["asterion-d",190,425,0]],"25":[["asterion-d",214,458,0]],"26":[["asterion-d",202,446,0]],"30":[["pterion-d",489,331,0]],"31":[["pterion-d",553,336,0]],"34":[["pterion-d",596,337,0]]};
