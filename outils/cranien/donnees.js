/* =====================================================================
   Ostéopathie crânienne (P2, M. Fabre) : contenu du module.
   Sources (avec l'accord de l'enseignant) : Prezi « Approche crânienne » (2026), polycopiés Occiput, Temporal, Sphénoïde,
   Nerfs crâniens II, III-IV-VI et VIII, Anatomie des MTR, Mobilité MTR/Sacrum, Sinus veineux, Whiplash Injury ; liste des
   techniques 2025-2026 (P2 : 18 à 34, sans la 22). Rien n'est recopié en entier : fiches reformulées.
   Écarts entre les sources : « À vérifier » (v), jamais corrigés en silence. Ce qui manque dans les sources est signalé (manque).
   Identifiants (techniques, questions) : jamais réutilisés ni changés (clés de progression).
   ===================================================================== */
window.CRANIEN = (() => {
  const H = {};

  /* ---------- os, chapitres des techniques ---------- */
  H.groupes = [
    { id: "occiput", nom: "Occiput", td: "TD 14", os: "occipital" },
    { id: "temporal", nom: "Temporal", td: "TD 15 et 16", os: "temporal-d" },
    { id: "sphenoide", nom: "Sphénoïde", td: "TD 17", os: "sphenoide" },
  ];

  /* ---------- rappels communs (axes, mouvements) ---------- */
  const AX = {
    occ: "Occiput, flexion/extension : axe transversal au niveau du bord supérieur de la SSB, à l'aplomb de l'apophyse jugulaire.",
    occRE: "Occiput, RE/RI relatives : deux axes verticaux passant par le centre des fosses occipitales.",
    sph: "Sphénoïde, flexion/extension : axe transversal passant par le corps, en avant et en bas de la selle turcique (Prezi : à l'aplomb des processus clinoïdes antérieurs, à l'horizontale de la selle).",
    tmp: "Temporal, RE/RI : axe oblique en avant, en haut et en dedans (grand axe du rocher), de la surface jugulaire au sommet de la pyramide pétreuse ; mobilité dépendante des pivots SS et CSM.",
    tmpRA: "Temporal, RA/RP : axe globalement transversal passant par le conduit auditif externe (CAE).",
    par: "Pariétal, RE/RI : axe globalement antéro-postérieur passant par les points de changement de biseau PFP et POP.",
  };
  const MV = {
    occ: "Occiput en flexion : apophyse basilaire en avant et en haut, trou occipital qui s'élève, masses latérales en avant, Lambda en bas et légèrement en arrière, écaille en avant et en bas.",
    occRE: "Occiput en RE relative : angles latéraux en avant et en dehors, diamètre transversal de l'écaille augmenté (malléabilité).",
    tmp: "Temporal en RE : écaille en dehors, en avant et en bas ; mastoïde en dedans, en arrière et en haut ; axe SS-CSM en bas, en avant et en dehors.",
    sph: "Sphénoïde en flexion : synchondrose qui s'élève, partie antérieure en bas, selle turcique qui monte, petites ailes en avant et en bas, grandes ailes en avant, légèrement en bas et en dehors, apophyses ptérygoïdes en arrière et en dehors.",
    par: "Pariétal en RE : suture sagittale qui s'efface, angle antéro-inférieur en dehors et en avant, angle postéro-inférieur en dehors et en arrière.",
  };
  const IN = {
    occ: ["Inspir MRP : flexion de la SSB, occiput en flexion et en RE relative.", "Expir MRP : extension, RI relative."],
    tmp: ["Inspir MRP : flexion de la SSB ; l'apophyse basilaire s'élève et amène le temporal en RE par la pétro-basilaire.", "Expir MRP : extension de la SSB, temporal en RI."],
    sph: ["Inspir MRP : flexion du sphénoïde, grandes ailes en RE.", "Expir MRP : extension, grandes ailes en RI."],
    par: ["Inspir MRP : RE des pariétaux.", "Expir MRP : RI des pariétaux."],
  };

  /* points « À vérifier » communs à plusieurs fiches : { t: texte, src: [[source, adresse]] } */
  const V = {
    ssb: { t: "SSB ossifiée « entre 19 et 25 ans » : valeur du cours. Les études par scanner trouvent une fusion complète plus tôt, vers 17 ans ou entre 18 et 20 ans selon les populations",
      src: [["Can et coll., 2014", "https://doi.org/10.1097/SCS.0000000000000847"], ["Sinanoglu et coll., 2016", "https://doi.org/10.1016/j.legalmed.2015.11.004"]] },
    vji: { t: "Veine jugulaire interne, « 95 % du retour veineux » : vrai surtout en position couchée. Debout, les veines vertébrales assurent l'essentiel du drainage de l'encéphale",
      src: [["Valdueza et coll., 2000", "https://doi.org/10.1016/s0140-6736(99)04804-7"]] },
  };

  /* ---------- 16 techniques (P2) : les 7 points clés ----------
     axes, biseau, sutures, points, technique { patient, praticien, rep (repérage), mains, real, variantes [{ t, l }] }, rotation, inspi ;
     rem : remarques ; v : à vérifier ; manque : ce que les sources ne décrivent pas ; video : vidéo de l'école sur le Padlet (Premium) ;
     cr : points craniométriques de la nomenclature concernés par la technique (doigts posés dessus ou geste sur la suture qu'ils bornent), seuls repères de la planche ;
     d3 : vue 3D { vue, sut (paires d'os), pts (repères), axes, anim }. */
  H.techniques = [
    {
      n: 18, g: "occiput", titre: "Diagnostic et traitement Flexion/Extension et RE/RI", court: "F/E et RE/RI de l'occiput",
      axes: [AX.occ, AX.occRE, AX.sph],
      biseau: [
        "Lambdoïde (vue occiput) : de Lambda à la partie moyenne, biseau interne : l'occiput recouvre le pariétal ; de la partie moyenne à Astérion, biseau externe : le pariétal recouvre l'occiput.",
        "Occipito-mastoïdienne (vue occiput) : d'Astérion au pivot CSM, biseau externe : le temporal recouvre l'occiput ; du CSM à la surface jugulaire, biseau interne : l'occiput recouvre le temporal.",
        "SSB : synchondrose, sans biseau (ossifiée entre 19 et 25 ans).",
      ],
      sutures: ["Synchondrose sphéno-basilaire (SSB)", "Lambdoïde", "Occipito-mastoïdiennes", "Pétro-basilaires et pétro-jugulaires"],
      points: ["Lambda", "Astérion", "Inion", "Basion et opisthion (trou occipital)", "Pivot CSM"],
      technique: {
        patient: "Décubitus dorsal, nez au zénith, membres inférieurs allongés, talons sur la table.",
        praticien: "Assis à la tête du sujet.",
        mains: ["Prise occipito-sphénoïdale, ou prise par la voûte."],
        real: [
          "But : tester la dynamique de flexion/extension de la SSB.",
          "Test : percevoir un mouvement de flexion, puis un retour vers l'extension.",
          "Dysfonction : asymétrie d'amplitude d'un paramètre par rapport à l'autre ; flexion plus ample que l'extension = dysfonction de flexion (restriction d'extension).",
          "Normalisation : emmener l'occiput et les grandes ailes du sphénoïde dans la restriction (technique directe) ou dans la dysfonction (technique indirecte).",
        ],
      },
      rotation: [MV.occ, MV.occRE],
      inspi: IN.occ,
      manque: "Test du paramètre RE/RI de l'occiput : non détaillé dans le Prezi (seulement le principe de la mobilité relative dans le polycopié).",
      v: [V.ssb],
      cr: ["lambda", "inion", "asterion-d", "basion", "opisthion"],
      d3: { vue: "lat-d", sut: [["occipital", "sphenoide"], ["occipital", "parietal-d"], ["occipital", "temporal-d"]], pts: ["lambda", "asterion-d", "inion", "basion", "opisthion", "csm-d"], axes: ["occ", "sph"] },
    },
    {
      n: 19, g: "occiput", titre: "Libération suture lambdoïde", court: "Lambdoïde", video: true,
      axes: [AX.occ, AX.par],
      biseau: [
        "Vue occiput : de Lambda au point de changement de biseau (partie moyenne de la suture, POP), biseau interne : l'occiput recouvre le pariétal.",
        "Du POP à Astérion, biseau externe : le pariétal recouvre l'occiput.",
      ],
      sutures: ["Lambdoïde (occipito-pariétale) : bord supérieur de l'écaille occipitale et bord postérieur des pariétaux, de Lambda à Astérion."],
      points: ["Lambda", "POP : point occipito-pariétal, changement de biseau au milieu de la suture", "Astérion"],
      technique: {
        mains: ["Majeurs des deux mains de part et d'autre du point occipito-pariétal (POP)."],
        real: [
          "Même principe que la suture coronale (Prezi) : de part et d'autre du point de changement de biseau, déprimer légèrement l'os recouvert et tracter l'os qui recouvre.",
          "Entre Lambda et le POP : déprimer le pariétal, tracter l'occiput.",
          "Entre le POP et Astérion : déprimer l'occiput, tracter le pariétal.",
        ],
      },
      rotation: [MV.par, MV.occ],
      inspi: ["Inspir MRP : flexion de l'occiput, RE des pariétaux.", "Expir MRP : extension, RI."],
      rem: ["Coronale, pour comparaison : en dedans du PFP, déprimer légèrement le pariétal et tracter le frontal vers l'avant ; en dehors du PFP, déprimer légèrement le frontal et tracter le pariétal en arrière."],
      v: ["Détail des deux portions déduit du principe de la coronale et des biseaux du polycopié : le Prezi indique seulement « même principe que pour la suture coronale »."],
      cr: ["lambda", "asterion-d", "asterion-g"],
      d3: { vue: "dos", sut: [["occipital", "parietal-d"], ["occipital", "parietal-g"]], pts: ["lambda", "pop-d", "pop-g", "asterion-d", "asterion-g"], axes: ["par"]  },
    },
    {
      n: 20, g: "occiput", titre: "Libération Astérion", court: "Astérion", video: true,
      axes: [AX.tmp, AX.par, AX.occ],
      biseau: [
        "Lambdoïde, du POP à Astérion : le pariétal recouvre l'occiput (biseau externe de l'occiput).",
        "Occipito-mastoïdienne, d'Astérion au CSM : le temporal recouvre l'occiput (biseau interne du temporal).",
        "Pariéto-mastoïdienne : biseau non précisé dans les polycopiés.",
      ],
      sutures: ["Lambdoïde (portion inférieure)", "Pariéto-mastoïdienne", "Occipito-mastoïdienne (portion supérieure)"],
      points: ["Astérion : jonction de l'angle postéro-inférieur du pariétal, de l'occiput et de la mastoïde du temporal", "POP et CSM, de part et d'autre"],
      technique: {
        rep: "Repérage : un pouce vertical sur la suture occipito-mastoïdienne, pulpe vers le haut du patient ; l'autre pouce horizontal le long de la pariéto-mastoïdienne, pulpe vers l'arrière ; les deux pulpes se rejoignent sur Astérion.",
        mains: ["Une main temporale en prise papillon, ou en appui sur la mastoïde par l'éminence thénar.", "Pulpe du pouce de la main céphalique au contact de l'angle postéro-inférieur du pariétal."],
        real: ["Déprimer légèrement le pariétal, puis le tracter vers le haut, le dedans et l'arrière, en maintenant le temporal en rotation externe."],
      },
      rotation: ["Temporal maintenu en RE (mastoïde en dedans, en arrière et en haut).", "Pariétal tracté vers le haut, le dedans et l'arrière."],
      inspi: ["Temporal en RE : position d'inspir MRP (flexion de la SSB).", "Expir MRP : RI."],
      rem: ["Face endocrânienne de l'angle postéro-inférieur du pariétal : sillon du sinus sigmoïde. Astérion est donc une zone fondamentale du drainage des sinus veineux du crâne.", "Même fiche que la libération mastoïde/pariétal (25) dans le Prezi."],
      cr: ["asterion-d"],
      d3: { vue: "lat-d", zoom: 1.5, sut: [["occipital", "parietal-d"], ["parietal-d", "temporal-d", "pm"], ["occipital", "temporal-d", "om"]], pts: ["asterion-d", "pop-d", "csm-d", "mastoide-d"], axes: ["tmp"]  },
    },
    {
      n: 21, g: "occiput", titre: "Étalement de la base (X)", court: "Étalement de la base", video: true,
      axes: [AX.occ, AX.occRE],
      biseau: [
        "Occipito-mastoïdienne : au-dessus du CSM, le temporal recouvre l'occiput ; en dessous, l'occiput recouvre le temporal.",
        "Pétro-basilaire : languette occipitale (rail plein) et rainure temporale (rail creux), orientées en avant et en dedans.",
      ],
      sutures: ["Occipito-mastoïdiennes droite et gauche", "Pétro-jugulaires et pétro-basilaires", "Base occipitale"],
      points: ["Mastoïdes (repère des index)", "Pivot CSM", "Foramen jugulaire (TDP) : sortie du X"],
      technique: {
        praticien: "À la tête du patient.",
        mains: ["Pulpe des index en dedans et en arrière des mastoïdes.", "Majeurs, annulaires et auriculaires au contact de l'occiput."],
        real: ["Les index « étalent » transversalement la base du crâne.", "Les autres doigts cherchent à « étaler » l'écaille occipitale vers l'arrière."],
      },
      rotation: ["Base étalée transversalement par les index ; écaille occipitale étalée vers l'arrière.", MV.occRE],
      inspi: ["Rappel : en inspir MRP (flexion, RE relative), le diamètre transversal de l'écaille augmente ; en expir, il diminue."],
      rem: ["Technique pédiatrique dans le Prezi.", "Le X (nerf vague) sort du crâne par la partie antérieure du foramen jugulaire, entre le rocher et l'occiput, avec le IX, le XI et le sinus pétreux inférieur."],
      cr: [],
      d3: { vue: "bas", sut: [["occipital", "temporal-d"], ["occipital", "temporal-g"]], pts: ["mastoide-d", "mastoide-g", "jugulaire-d", "jugulaire-g", "basion", "opisthion"]  },
    },
    {
      n: 23, g: "temporal", titre: "Diagnostic et traitement RE/RI et RA/RP", court: "RE/RI et RA/RP du temporal",
      axes: [AX.tmp, AX.tmpRA, AX.occ],
      biseau: [
        "Bord libre de l'écaille : biseau aux dépens de la table interne en haut et en arrière (l'écaille recouvre le pariétal), aux dépens de la table externe à son extrémité antéro-inférieure (la grande aile recouvre l'écaille).",
        "Pivots de changement de biseau : SS (sphéno-squameuse) et CSM (occipito-mastoïdienne).",
      ],
      sutures: ["Occipito-mastoïdienne", "Pétro-basilaire et pétro-jugulaire", "Pariéto-squameuse et pariéto-mastoïdienne", "Sphéno-squameuse et sphéno-pétreuse", "Temporo-zygomatique"],
      points: ["Conduit auditif externe (axe RA/RP)", "Pivots SS et CSM", "Surface jugulaire et apex pétreux (axe RE/RI)", "Astérion et Ptérion"],
      technique: {
        mains: ["Main céphalique en coupe transversale de l'occiput.", "Main caudale en prise papillon du temporal."],
        real: [
          "Se caler sur les mouvements de l'occiput en flexion/extension.",
          "Tester la mobilité du temporal en RE / RA / glissement antérieur, puis en RI / RP / glissement postérieur.",
          "Traitement direct ou indirect possible.",
        ],
      },
      rotation: [MV.tmp, "RA : mastoïde en arrière, apophyse zygomatique en bas, écaille en avant (RP : l'inverse). RA/RP présentes pendant la marche ; chaînes croisées : iliaque en RA, thorax en RP, temporal en RA."],
      inspi: IN.tmp,
      cr: ["asterion-d", "pterion-d"],
      d3: { vue: "lat-d", pts: ["cae-d", "ss-d", "csm-d", "jug-temporal-d", "apex-d", "mastoide-d"], axes: ["tmp", "ra"] },
    },
    {
      n: 24, g: "temporal", titre: "Libération suture pariéto-squameuse", court: "Pariéto-squameuse", video: true,
      axes: [AX.tmp, AX.par],
      biseau: ["Biseau interne du temporal : le bord libre de l'écaille, taillé aux dépens de la table interne, recouvre le pariétal."],
      sutures: ["Pariéto-squameuse : bord supérieur de l'écaille temporale et bord inférieur du pariétal, de la région de Ptérion à l'incisure pariétale (début de la pariéto-mastoïdienne)."],
      points: ["Ptérion (en avant)", "Astérion (en arrière, par la pariéto-mastoïdienne)"],
      technique: {
        mains: ["Temporal en prise papillon.", "Bord ulnaire de la main, éminence thénar ou pulpe des doigts le long du bord inférieur du pariétal, au-dessus de la suture."],
        real: ["Légère supination de la main temporale.", "Traction du pariétal vers le haut."],
        variantes: [{ t: "Variante", l: ["Prise transversale de l'occiput, éminence thénar sur la mastoïde du temporal.", "Même déroulement."] }],
      },
      rotation: ["Écaille temporale décollée par la supination de la main temporale ; pariétal tracté vers le haut.", MV.tmp],
      inspi: ["Inspir MRP : temporal et pariétal en RE.", "Expir MRP : RI."],
      cr: ["pterion-d", "asterion-d"],
      d3: { vue: "lat-d", sut: [["parietal-d", "temporal-d", "psq"]], pts: ["pterion-d", "asterion-d"]  },
    },
    {
      n: 25, g: "temporal", titre: "Libération mastoïde/pariétal", court: "Mastoïde/pariétal", video: true,
      axes: [AX.tmp, AX.par],
      biseau: ["Pariéto-mastoïdienne : biseau non précisé dans les polycopiés.", "À Astérion se rejoignent la lambdoïde (le pariétal recouvre l'occiput) et l'occipito-mastoïdienne (le temporal recouvre l'occiput)."],
      sutures: ["Pariéto-mastoïdienne : bord supérieur de la région mastoïdienne et angle postéro-inférieur du pariétal."],
      points: ["Astérion (extrémité postérieure)", "Mastoïde"],
      technique: {
        mains: ["Une main temporale en prise papillon, ou en appui sur la mastoïde par l'éminence thénar.", "Pulpe du pouce de la main céphalique au contact de l'angle postéro-inférieur du pariétal."],
        real: ["Déprimer légèrement le pariétal, puis le tracter vers le haut, le dedans et l'arrière, en maintenant le temporal en rotation externe."],
      },
      rotation: ["Temporal maintenu en RE.", "Pariétal tracté vers le haut, le dedans et l'arrière."],
      inspi: ["Temporal en RE : position d'inspir MRP.", "Expir MRP : RI."],
      rem: ["Même fiche que la libération d'Astérion (20) dans le Prezi (« Pariéto-mastoïdienne / Asterion »).", "Sillon du sinus sigmoïde à la face endocrânienne de l'angle postéro-inférieur du pariétal."],
      cr: ["asterion-d"],
      d3: { vue: "lat-d", zoom: 1.5, sut: [["parietal-d", "temporal-d", "pm"]], pts: ["asterion-d", "mastoide-d"], axes: ["tmp"]  },
    },
    {
      n: 26, g: "temporal", titre: "Libération suture occipito-mastoïdienne (verticale et horizontale)", court: "Occipito-mastoïdienne", video: true,
      axes: [AX.occ, AX.tmp],
      biseau: [
        "Vue temporal : au-dessus du pivot CSM, biseau interne : le temporal recouvre l'occiput ; en dessous, biseau externe : l'occiput recouvre le temporal.",
        "Vue occiput : d'Astérion au CSM, biseau externe ; du CSM à la surface jugulaire, biseau interne.",
      ],
      sutures: ["Occipito-mastoïdienne : bras vertical (d'Astérion au CSM) et bras horizontal (du CSM vers la surface jugulaire)."],
      points: ["Astérion", "CSM (pivot condylo-squamo-mastoïdien) : changement de biseau", "Surface jugulaire"],
      technique: {
        variantes: [
          { t: "Bras horizontal", l: ["Main occipitale en coupe transversale, main temporale en prise papillon.", "Traction transversale controlatérale de l'occiput.", "Écarter la mastoïde par une pronation de la main temporale."] },
          { t: "Bras vertical", l: ["Main occipitale en coupe transversale, main temporale en prise papillon.", "Dégager l'occiput par une inclinaison ulnaire de la main occipitale.", "Écarter la mastoïde par une supination de la main temporale."] },
          { t: "Technique directe", l: ["Suture biseautée avec changement de biseau.", "Majeurs sur chaque os au niveau du point de changement de biseau ; index et annulaires face à face de part et d'autre de la suture.", "Déprimer légèrement le temporal sur la portion horizontale et l'occiput sur la portion verticale.", "Relâcher les densités/résistances en tractant les berges perpendiculairement à la suture."] },
        ],
      },
      rotation: [MV.tmp, MV.occ],
      inspi: IN.tmp,
      cr: ["asterion-d"],
      d3: { vue: "lat-d", zoom: 1.4, sut: [["occipital", "temporal-d", "om"]], pts: ["asterion-d", "csm-d", "jug-temporal-d"]  },
    },
    {
      n: 27, g: "temporal", titre: "Libération du foramen jugulaire (TDP)", court: "Foramen jugulaire (TDP)", video: true,
      axes: [AX.occ, AX.tmp],
      biseau: ["Occipito-mastoïdienne, du CSM à la surface jugulaire : l'occiput recouvre le temporal.", "Pétro-jugulaire en « boule d'attelage » : surface volumineuse sur le processus jugulaire de l'occiput, creusée sur le temporal."],
      sutures: ["Pétro-jugulaire (en dehors du foramen)", "Pétro-basilaire (en dedans et en avant)", "Occipito-mastoïdienne (bras horizontal)"],
      points: ["Foramen jugulaire (trou déchiré postérieur, TDP) : entre le rocher du temporal et l'occiput", "Surface jugulaire", "Pivot CSM"],
      technique: {},
      contenu: ["Partie postérieure : veine jugulaire interne (environ 95 % du retour veineux de la tête).", "Partie antérieure : IX, X, XI et sinus pétreux inférieur ; aussi l'artère méningée postérieure.", "Le XII sort par le canal condylien antérieur, pas par le TDP."],
      rotation: [MV.tmp, MV.occ],
      inspi: IN.tmp,
      rem: ["Whiplash : dysfonctions crânio-sacrées OM / TDP citées dans le polycopié."],
      manque: "Prise et réalisation non décrites dans le Prezi ni dans les polycopiés : démonstration du TD.",
      v: [V.vji],
      cr: [],
      d3: { vue: "bas", zoom: 1.4, sut: [["occipital", "temporal-d", "pj"]], pts: ["jugulaire-d", "csm-d", "apex-d", "basion"]  },
    },
    {
      n: 28, g: "temporal", titre: "Libération suture pétro-jugulaire", court: "Pétro-jugulaire", video: true,
      axes: [AX.tmpRA, AX.tmp, AX.occ],
      biseau: ["« Boule d'attelage » : surface articulaire volumineuse sur le processus jugulaire de l'occiput, plutôt creusée sur le temporal."],
      sutures: ["Pétro-jugulaire : processus jugulaire de l'occiput et surface jugulaire du temporal, en dehors du foramen jugulaire."],
      points: ["Surface jugulaire", "Conduit auditif externe (axe des rotations antérieure et postérieure)"],
      technique: {
        mains: ["Main occipitale en coupe transversale.", "Main temporale en prise papillon."],
        real: ["Traction transversale controlatérale de l'occiput.", "Chercher les zones de densité/résistance sur de légers mouvements de rotation antérieure et/ou postérieure autour du conduit auditif externe, et de bascule médiale et/ou latérale (prono-supination de la main temporale)."],
      },
      rotation: ["RA/RP autour du CAE ; bascules médiale et latérale.", MV.tmp],
      inspi: IN.tmp,
      rem: ["Une seule vidéo de l'école pour la pétro-jugulaire et la pétro-basilaire."],
      cr: [],
      d3: { vue: "bas", zoom: 1.4, sut: [["occipital", "temporal-d", "pj"]], pts: ["jug-temporal-d", "cae-d"], axes: ["ra"]  },
    },
    {
      n: 29, g: "temporal", titre: "Libération suture pétro-basilaire", court: "Pétro-basilaire", video: true,
      axes: [AX.tmp, AX.occ],
      biseau: ["Relation languette (occiput) / rainure (temporal) : rail plein occipital, rail creux temporal, orientés en avant et en dedans."],
      sutures: ["Pétro-basilaire : bord postéro-interne du rocher et bord latéral de l'apophyse basilaire."],
      points: ["Sommet (apex) de la pyramide pétreuse", "Surface jugulaire"],
      technique: {
        mains: ["Main occipitale en prise transversale.", "Main temporale en prise papillon."],
        real: ["Traction transversale controlatérale de l'occiput.", "Chercher la densité/résistance sur des glissements du temporal vers l'avant et le dedans, et/ou vers l'arrière et le dehors."],
      },
      rotation: ["En flexion, l'apophyse basilaire s'élève et amène le temporal en RE par cette suture.", MV.tmp],
      inspi: IN.tmp,
      rem: ["Une seule vidéo de l'école pour la pétro-jugulaire et la pétro-basilaire."],
      cr: [],
      d3: { vue: "endo", zoom: 1.6, sut: [["occipital", "temporal-d", "pb"]], pts: ["apex-d", "basion", "ssb"]  },
    },
    {
      n: 30, g: "sphenoide", titre: "Diagnostic et traitement Flexion/Extension", court: "F/E du sphénoïde",
      axes: [AX.sph, AX.occ],
      biseau: [
        "Grande aile, bord externe (vue sphénoïde) : moitié supérieure de l'échancrure de l'écaille, biseau externe (l'écaille temporale recouvre) ; moitié inférieure, biseau interne, plus large et fortement dentelé (la grande aile recouvre).",
        "Petite aile : bord antérieur taillé aux dépens de la face inférieure, articulé avec le frontal et la lame criblée de l'ethmoïde.",
        "SSB : synchondrose.",
      ],
      sutures: ["SSB", "Sphéno-squameuses, sphéno-pariétales", "Fronto-sphénoïdale (surface en L de la grande aile)", "Sphéno-pétreuses (ligament de Grüber)"],
      points: ["Processus clinoïdes antérieurs et selle turcique (repères de l'axe)", "Ptérion", "Point SS"],
      technique: {
        patient: "Décubitus dorsal, nez au zénith, membres inférieurs allongés, talons sur la table.",
        praticien: "Assis à la tête du sujet.",
        mains: ["Prise occipito-sphénoïdale, ou prise par la voûte."],
        real: [
          "But : tester la dynamique de flexion/extension de la SSB.",
          "Test : percevoir un mouvement de flexion, puis un retour vers l'extension.",
          "Dysfonction : asymétrie d'amplitude ; flexion plus ample que l'extension = dysfonction de flexion (restriction d'extension).",
          "Normalisation : emmener l'occiput et les grandes ailes du sphénoïde dans la restriction (directe) ou dans la dysfonction (indirecte).",
        ],
      },
      rotation: [MV.sph, "Grandes ailes en RE : freinées en flexion par la surface en L du frontal, entraînées en bas, en avant et en dehors par l'écaille temporale en RE."],
      inspi: IN.sph,
      cr: ["pterion-d"],
      d3: { vue: "lat-d", sut: [["occipital", "sphenoide"]], pts: ["ssb", "selle", "clinoide-ant-d", "pterion-d"], axes: ["sph", "occ"] },
    },
    {
      n: 31, g: "sphenoide", titre: "Libération suture sphéno-squameuse", court: "Sphéno-squameuse",
      axes: [AX.sph, AX.tmp],
      biseau: [
        "Vue temporal : au-dessus du point SS, biseau interne : le temporal recouvre la grande aile ; en dessous, biseau externe : la grande aile recouvre le temporal.",
        "Vue sphénoïde : moitié supérieure de l'échancrure de la grande aile, biseau externe ; moitié inférieure, biseau interne, plus large et fortement dentelé.",
      ],
      sutures: ["Sphéno-squameuse : bord antérieur de l'écaille temporale et échancrure courbe du bord externe de la grande aile."],
      points: ["Point SS (sphéno-squameux) : changement de biseau, juste en avant de la racine antérieure de l'apophyse zygomatique du temporal", "Ptérion (extrémité supérieure)"],
      technique: {
        mains: ["Pulpe de l'index et du majeur de la main temporale au plus près de la suture.", "Pulpe de l'index de la main sphénoïdale sur la grande aile."],
        real: ["Augmenter progressivement l'appui du majeur sur le temporal et de l'index sur le sphénoïde.", "Chercher une densité/résistance en tractant doucement la suture."],
        variantes: [{ t: "Variante", l: ["Prise unilatérale du sphénoïde, prise papillon du temporal.", "Traction du sphénoïde vers l'avant et le dedans, avec une supination de la main temporale."] }],
      },
      rotation: ["Grande aile en flexion/RE : en avant, légèrement en bas et en dehors.", MV.tmp],
      inspi: ["Inspir MRP : grande aile et temporal en RE (l'axe SS-CSM se déplace en bas, en avant et en dehors).", "Expir MRP : RI."],
      cr: ["pterion-d"],
      d3: { vue: "lat-d", zoom: 1.4, sut: [["sphenoide", "temporal-d", "ssq"]], pts: ["ss-d", "pterion-d", "cae-d"]  },
    },
    {
      n: 32, g: "sphenoide", titre: "Libération sphéno-pétro-basilaire", court: "Sphéno-pétro-basilaire", video: true,
      axes: [AX.sph, AX.tmp, AX.occ],
      biseau: ["Sphéno-pétreuse : apex du rocher face au dos de la selle turcique, réunis par le ligament de Grüber (pas de biseau).", "Pétro-basilaire : languette occipitale, rainure temporale."],
      sutures: ["Sphéno-pétreuse (apex pétreux, dos de la selle, ligament de Grüber)", "Pétro-basilaire", "SSB"],
      points: ["Apex pétreux", "Dos de la selle et processus clinoïdes postérieurs", "SSB"],
      technique: {
        rep: "Apophyse ptérygoïde (face externe de l'aile externe) : majeur ou annulaire muni d'un doigtier sur l'arcade dentaire supérieure, suivie vers l'arrière jusqu'à la dernière molaire, puis orienté vers l'arrière, le haut et le dedans jusqu'au contact osseux. Zone sensible : ganglion sphéno-palatin juste au-dessus (fosse ptérygo-palatine).",
        mains: ["Main temporale en prise papillon.", "Main sphénoïdale en prise unilatérale : pulpe de l'index sur la grande aile, auriculaire ou annulaire intrabuccal au plus près de l'aile externe de l'apophyse ptérygoïde."],
        real: ["Maintenir le sphénoïde en avant.", "Tracter le temporal vers l'arrière et le dehors, suivant l'axe de la pyramide pétreuse, à la recherche de densités/résistances (mise en tension du ligament de Grüber)."],
      },
      rotation: ["Sphénoïde maintenu en avant, temporal tracté vers l'arrière et le dehors dans l'axe du rocher.", MV.tmp],
      inspi: ["Inspir MRP : flexion du sphénoïde, RE du temporal.", "Expir MRP : extension, RI."],
      rem: ["Le VI passe sous le ligament de Grüber, sur l'apex du rocher (syndrome de Gradenigo, pointe du rocher : V + VI)."],
      cr: [],
      d3: { vue: "endo", zoom: 1.6, sut: [["sphenoide", "temporal-d", "sp"], ["occipital", "temporal-d", "pb"], ["occipital", "sphenoide"]], pts: ["apex-d", "selle", "ssb"]  },
    },
    {
      n: 33, g: "sphenoide", titre: "Libération fente sphénoïdale (petite aile/grande aile)", court: "Fente sphénoïdale", video: true,
      axes: [AX.sph],
      biseau: ["Fente entre deux parties du même os (petite aile en haut, grande aile en bas) : ni suture ni biseau.", "Petite aile : bord antérieur taillé aux dépens de la face inférieure (frontal, lame criblée)."],
      sutures: ["Fente sphénoïdale (fissure orbitaire supérieure), entre la petite et la grande aile.", "Voisine : fronto-sphénoïdale (lame orbitaire du frontal et petite aile)."],
      points: ["Fente sphénoïdale, au fond de l'orbite", "Canal optique et processus clinoïde antérieur, en dedans"],
      technique: {},
      contenu: ["III, IV, VI, V1 (ophtalmique) et veines ophtalmiques.", "III : partie interne de la fente, dans l'anneau de Zinn ; IV : partie externe, en dehors de l'anneau ; VI : dans l'anneau de Zinn."],
      rotation: ["Flexion : petites ailes en avant et en bas ; grandes ailes en avant, légèrement en bas et en dehors (RE)."],
      inspi: IN.sph,
      rem: ["Syndrome de la fente sphénoïdale (Rochon-Duvigneaud) : III, IV, VI, V1.", "Polycopié III-IV-VI : traitement ostéopathique par la fente sphénoïdale, la fronto-sphénoïdale (lame horizontale, petite aile), la pétro-sphénoïdale et la paroi du sinus caverneux."],
      manque: "Prise et réalisation non décrites dans le Prezi ni dans les polycopiés : démonstration du TD.",
      cr: [],
      d3: { vue: "face", zoom: 1.8, pts: ["fente-d", "fente-g", "clinoide-ant-d", "clinoide-ant-g"], seul: ["sphenoide"]  },
    },
    {
      n: 34, g: "sphenoide", titre: "Libération Ptérion", court: "Ptérion",
      axes: [AX.sph, AX.par, AX.tmp],
      biseau: ["De la profondeur à la superficie : frontal, pariétal, sphénoïde, temporal (F/P/S/T) : le temporal recouvre les trois autres, le frontal est le plus profond.", "Sphéno-squameuse au-dessus du point SS : le temporal recouvre la grande aile."],
      sutures: ["Sphéno-pariétale", "Fronto-sphénoïdale", "Coronale (extrémité inférieure)", "Sphéno-squameuse et pariéto-squameuse"],
      points: ["Ptérion : jonction du frontal, de l'angle antéro-inférieur du pariétal, de la grande aile du sphénoïde et de l'écaille temporale"],
      technique: {
        rep: "Repérage : pouce de la main céphalique vertical contre le bord postérieur du pilier orbitaire externe, pouce de la main caudale horizontal sur l'apophyse zygomatique du temporal ; les orienter dans la bissectrice de l'angle droit (45°) : pouce céphalique sur la grande aile, pouce caudal sur l'angle antéro-inférieur du pariétal ; en glissant, perception de la suture sphéno-pariétale.",
        mains: ["Pulpe des quatre premiers doigts sur chacun des os de Ptérion."],
        real: ["Repérage précis de Ptérion.", "Pression progressive sur chacun des os, de la profondeur à la superficie (F/P/S/T).", "« Étaler » ensuite les doigts pour cibler l'action mécanique sur les sutures de Ptérion."],
        variantes: [{ t: "Variante sphéno-pariétale", l: ["Prise en coupe transversale de l'occiput, pulpe du pouce sur la grande aile du sphénoïde.", "Pulpe de l'autre pouce sur l'angle antéro-inférieur du pariétal.", "Appuyer légèrement sur le pariétal, puis tracter les pouces dans des directions opposées."] }],
      },
      rotation: ["Grande aile, pariétal et temporal en RE (angle antéro-inférieur du pariétal en dehors et en avant)."],
      inspi: ["Inspir MRP : RE de la grande aile, du pariétal et du temporal.", "Expir MRP : RI."],
      v: ["Variante sphéno-pariétale : le Prezi indique « appuyer légèrement sur le pariétal » dans la partie Sphénoïde et « sur le sphénoïde » dans la partie Pariétal."],
      cr: ["pterion-d"],
      d3: { vue: "lat-d", zoom: 1.5, sut: [["sphenoide", "parietal-d"], ["frontal", "sphenoide"], ["frontal", "parietal-d"], ["sphenoide", "temporal-d", "ssq"], ["parietal-d", "temporal-d", "psq"]], pts: ["pterion-d", "ss-d"]  },
    },
  ];
  H.techniques.forEach((t) => (t.id = String(t.n)));

  /* ---------- 7 points clés : ordre et noms ---------- */
  H.cles = [["axes", "Axes"], ["biseau", "Biseau"], ["sutures", "Sutures"], ["points", "Points craniométriques"], ["technique", "Technique"], ["rotation", "Rotation"], ["inspi", "Inspi / expi"]];

  /* ---------- biseaux : qui recouvre qui (jeu « Qui recouvre qui ? ») ----------
     s : suture, p : portion, a : os qui recouvre, b : os recouvert, src : vue du polycopié. */
  H.biseaux = [
    { id: "b1", s: "Lambdoïde", p: "de Lambda au POP (partie moyenne)", a: "occiput", b: "pariétal", src: "Occiput : biseau interne" },
    { id: "b2", s: "Lambdoïde", p: "du POP à Astérion", a: "pariétal", b: "occiput", src: "Occiput : biseau externe" },
    { id: "b3", s: "Occipito-mastoïdienne", p: "d'Astérion au CSM", a: "temporal", b: "occiput", src: "Occiput : biseau externe ; temporal : biseau interne" },
    { id: "b4", s: "Occipito-mastoïdienne", p: "du CSM à la surface jugulaire", a: "occiput", b: "temporal", src: "Occiput : biseau interne ; temporal : biseau externe" },
    { id: "b5", s: "Pariéto-squameuse", p: "sur toute sa longueur", a: "temporal", b: "pariétal", src: "Temporal : biseau interne" },
    { id: "b6", s: "Sphéno-squameuse", p: "au-dessus du point SS", a: "temporal", b: "sphénoïde", src: "Temporal : biseau interne ; grande aile : biseau externe" },
    { id: "b7", s: "Sphéno-squameuse", p: "en dessous du point SS", a: "sphénoïde", b: "temporal", src: "Temporal : biseau externe ; grande aile : biseau interne" },
    { id: "b8", s: "Ptérion", p: "temporal et sphénoïde", a: "temporal", b: "sphénoïde", src: "F/P/S/T de la profondeur à la superficie" },
    { id: "b9", s: "Ptérion", p: "sphénoïde et pariétal", a: "sphénoïde", b: "pariétal", src: "F/P/S/T de la profondeur à la superficie" },
    { id: "b10", s: "Ptérion", p: "pariétal et frontal", a: "pariétal", b: "frontal", src: "F/P/S/T de la profondeur à la superficie" },
  ];

  /* ---------- points craniométriques et repères (3D : clé du repère) ---------- */
  H.points = [
    { id: "bregma", nom: "Bregma", d: "Union des sutures coronale et sagittale (fontanelle antérieure, en losange, ossifiée vers 24 mois).", k: "bregma" },
    { id: "lambda", nom: "Lambda", d: "Union des sutures sagittale et lambdoïde.", k: "lambda" },
    { id: "pterion", nom: "Ptérion", d: "Jonction du frontal, du pariétal, de la grande aile du sphénoïde et du temporal (F/P/S/T de la profondeur à la superficie).", k: "pterion-d" },
    { id: "asterion", nom: "Astérion", d: "Jonction du pariétal, de l'occiput et de la mastoïde du temporal.", k: "asterion-d" },
    { id: "inion", nom: "Inion", d: "Protubérance occipitale externe (ligament cervical postérieur).", k: "inion" },
    { id: "nasion", nom: "Nasion", d: "Union du frontal et des os nasaux, sur la ligne médiane.", k: "nasion" },
    { id: "basion", nom: "Basion", d: "Bord antérieur du trou occipital (foramen magnum).", k: "basion" },
    { id: "opisthion", nom: "Opisthion", d: "Bord postérieur du trou occipital.", k: "opisthion" },
    { id: "pfp", nom: "PFP", d: "Point fronto-pariétal : changement de biseau de la coronale, à l'union du tiers interne et des deux tiers externes.", k: "pfp-d" },
    { id: "pop", nom: "POP", d: "Point occipito-pariétal : changement de biseau à la partie moyenne de la lambdoïde.", k: "pop-d" },
    { id: "ss", nom: "Point SS", d: "Changement de biseau de la sphéno-squameuse, juste en avant de la racine antérieure de l'apophyse zygomatique.", k: "ss-d" },
    { id: "csm", nom: "Pivot CSM", d: "Point condylo-squamo-mastoïdien : changement de biseau de l'occipito-mastoïdienne.", k: "csm-d" },
    { id: "cae", nom: "Conduit auditif externe", d: "Repère de l'axe de RA/RP du temporal.", k: "cae-d" },
    { id: "apex", nom: "Apex pétreux", d: "Sommet de la pyramide pétreuse, face au dos de la selle (ligament de Grüber) ; extrémité de l'axe de RE/RI du temporal.", k: "apex-d" },
    { id: "jugulaire", nom: "Surface jugulaire", d: "Articulation pétro-jugulaire, en dehors du foramen jugulaire ; extrémité de l'axe de RE/RI du temporal.", k: "jugulaire-d" },
    { id: "selle", nom: "Selle turcique", d: "Creux de la face supérieure du corps du sphénoïde (hypophyse) ; l'axe du sphénoïde passe en avant et en dessous.", k: "selle" },
    { id: "clinoide", nom: "Processus clinoïde antérieur", d: "Repère de l'axe du sphénoïde (à son aplomb) ; attache de la petite circonférence de la tente du cervelet.", k: "clinoide-ant-d" },
    { id: "ssb", nom: "SSB", d: "Synchondrose sphéno-basilaire : union du corps du sphénoïde et de l'apophyse basilaire de l'occiput.", k: "ssb" },
    { id: "mastoide", nom: "Mastoïde", d: "Apophyse du temporal, en arrière du conduit auditif externe ; en RE : en dedans, en arrière et en haut.", k: "mastoide-d" },
    { id: "fente", nom: "Fente sphénoïdale", d: "Entre petite et grande aile : III, IV, VI, V1 et veines ophtalmiques.", k: "fente-d" },
  ];

  /* questions tirées des repères et des changements de biseau (jeux « Les quatre repères », « Point mystère », « Le mot juste », « Points de bascule ») :
     identifiants jamais changés */
  H.reperes = [["r1", "inion"], ["r2", "nasion"], ["r3", "basion"], ["r4", "opisthion"], ["r5", "bregma"], ["r6", "lambda"], ["r7", "pterion"], ["r8", "asterion"]];
  H.pivots = [["r9", "Lambdoïde", "POP"], ["r10", "Occipito-mastoïdienne", "CSM"], ["r11", "Sphéno-squameuse", "Point SS"]];

  /* ---------- foramens : qu'est-ce qui y passe ? ---------- */
  H.foramens = [
    { id: "f1", nom: "Canal optique", c: "II et artère ophtalmique", os: "Sphénoïde (entre les racines de la petite aile)" },
    { id: "f2", nom: "Fente sphénoïdale", c: "III, IV, VI, V1 et veines ophtalmiques", os: "Sphénoïde (petite et grande aile)" },
    { id: "f3", nom: "Trou grand rond", c: "V2 (nerf maxillaire)", os: "Grande aile du sphénoïde" },
    { id: "f4", nom: "Trou ovale", c: "V3 (nerf mandibulaire)", os: "Grande aile du sphénoïde" },
    { id: "f5", nom: "Trou petit rond", c: "Artère méningée moyenne", os: "Grande aile du sphénoïde" },
    { id: "f6", nom: "Méat (conduit) auditif interne", c: "VII, VII bis et VIII", os: "Rocher du temporal" },
    { id: "f7", nom: "Trou stylo-mastoïdien", c: "VII", os: "Temporal" },
    { id: "f8", nom: "Foramen jugulaire (TDP)", c: "Veine jugulaire interne ; IX, X, XI ; sinus pétreux inférieur", os: "Entre l'occiput et le rocher" },
    { id: "f9", nom: "Canal condylien antérieur", c: "XII (grand hypoglosse)", os: "Occiput" },
    { id: "f10", nom: "Trou occipital", c: "Bulbe, méninges, artères vertébrales (35 × 30 mm)", os: "Occiput" },
  ];

  /* ---------- théorie : chapitres ---------- */
  H.theorie = [
    { id: "bases", nom: "Repères essentiels", blocs: [
      { t: "Biseau : qui recouvre qui", h: `<p><b>Biseau interne</b> : bord taillé aux dépens de la table interne. L'os <b>recouvre</b> son voisin.</p><p><b>Biseau externe</b> : bord taillé aux dépens de la table externe. L'os <b>est recouvert</b>.</p><p>Point de changement de biseau : l'os qui recouvre d'un côté du point est recouvert de l'autre côté (PFP, POP, SS, CSM).</p><p>Libération d'une suture biseautée (coronale, OM directe) : déprimer légèrement l'os recouvert, tracter l'os qui recouvre, perpendiculairement à la suture.</p>`, fig: "biseau" },
      { t: "Inspir et expir MRP", h: `<ul><li><b>Inspir MRP</b> = flexion de la SSB : occiput et sphénoïde en flexion, os pairs (temporaux, pariétaux, grandes ailes) en <b>RE</b>.</li><li><b>Expir MRP</b> = extension : os pairs en <b>RI</b>.</li><li>Le sphénoïde et l'occiput tournent chacun autour de leur propre axe transversal ; la SSB s'élève en flexion.</li><li>Sacrum en inspir : flexion (base en arrière, apex en avant), autour d'un axe transverse en S2.</li></ul>` },
      { t: "Les axes", h: `<table><thead><tr><th>Os</th><th>Mouvement</th><th>Axe</th></tr></thead><tbody><tr><td>Occiput</td><td>F/E</td><td>Transversal, bord supérieur de la SSB, à l'aplomb de l'apophyse jugulaire</td></tr><tr><td>Occiput</td><td>RE/RI relatives</td><td>Deux axes verticaux par le centre des fosses occipitales</td></tr><tr><td>Sphénoïde</td><td>F/E</td><td>Transversal par le corps, en avant et en bas de la selle (aplomb des clinoïdes antérieures)</td></tr><tr><td>Temporal</td><td>RE/RI</td><td>Oblique en avant, en haut, en dedans : surface jugulaire → apex pétreux</td></tr><tr><td>Temporal</td><td>RA/RP</td><td>Transversal par le conduit auditif externe</td></tr><tr><td>Pariétal</td><td>RE/RI</td><td>Antéro-postérieur par PFP et POP</td></tr><tr><td>Frontal (hémi-frontaux)</td><td>RE/RI</td><td>Verticaux par les bosses frontales</td></tr></tbody></table>` },
      { t: "Diagnostic d'une dysfonction", h: `<ul><li>Dysfonction : asymétrie d'amplitude d'un paramètre par rapport à l'autre.</li><li>Flexion plus ample que l'extension : <b>dysfonction de flexion</b> = restriction d'extension.</li><li><b>Technique directe</b> : emmener dans la restriction. <b>Technique indirecte</b> : emmener dans la dysfonction.</li><li>Libérations : chercher la densité/résistance, puis attendre le relâchement.</li></ul>` },
      { t: "Ptérion et Astérion", h: `<p><b>Ptérion</b> : frontal, pariétal, sphénoïde, temporal ; de la profondeur à la superficie F/P/S/T. Repéré par deux pouces à 45° (pilier orbitaire externe, apophyse zygomatique).</p><p><b>Astérion</b> : pariétal, occiput, temporal (mastoïde). Repéré par deux pouces le long de l'occipito-mastoïdienne et de la pariéto-mastoïdienne. Face endocrânienne : sillon du sinus sigmoïde (drainage veineux).</p>` },
    ] },
    { id: "occiput", nom: "Occiput", blocs: [
      { t: "Description", h: `<ul><li>Os impair et symétrique de l'étage postérieur : apophyse basilaire (en avant), masses latérales et condyles, écaille.</li><li>Trou occipital : 35 × 30 mm, entre basion (en avant) et opisthion (en arrière) ; la dure-mère adhère à son pourtour.</li><li>Condyles articulés avec l'atlas (grand axe oblique en avant et en dedans) ; canal condylien antérieur : XII.</li><li>Apophyse jugulaire : articulée avec la surface jugulaire du temporal (pétro-jugulaire).</li></ul>` },
      { t: "Trou déchiré postérieur (foramen jugulaire)", h: `<ul><li>Entre l'occiput et le rocher du temporal.</li><li>Partie postérieure : veine jugulaire interne.</li><li>Partie antérieure : IX, X, XI et sinus pétreux inférieur ; aussi l'artère méningée postérieure.</li></ul>` },
      { t: "Endocrâne et membranes", h: `<ul><li>Protubérance occipitale interne : sinus latéraux horizontalement (grande circonférence de la tente du cervelet sur leurs lèvres) ; sinus longitudinal supérieur vers le haut (faux du cerveau) ; crête occipitale interne vers le bas (faux du cervelet).</li><li>Le sinus longitudinal supérieur se continue le plus souvent (70 %) par le sinus latéral droit.</li><li>Inion (protubérance externe) : ligament cervical postérieur.</li></ul>` },
      { t: "Biseaux", h: `<ul><li>Lambdoïde : de Lambda à la partie moyenne, biseau interne (l'occiput recouvre) ; de la partie moyenne à Astérion, biseau externe (l'occiput est recouvert).</li><li>Occipito-mastoïdienne : d'Astérion au pivot CSM, biseau externe ; du CSM à la surface jugulaire, biseau interne.</li></ul>` },
      { t: "Mobilité", h: `<p>Os de la ligne centrale : flexion/extension et mobilité relative en RE/RI ; coordonne la RE/RI des pariétaux et des temporaux.</p><p><b>Axe de F/E</b> : transversal au niveau du bord supérieur de la SSB, à l'aplomb de l'apophyse jugulaire.</p><p><b>Flexion</b> : apophyse basilaire en avant et en haut, trou occipital qui s'élève, masses latérales en avant, Lambda en bas et légèrement en arrière, écaille en avant et en bas.</p><p><b>RE relative</b> (deux axes verticaux par le centre des fosses occipitales) : angles latéraux en avant et en dehors, diamètre transversal augmenté. Écaille malléable en flexion/RE.</p>` },
      { t: "Ossification", h: `<ul><li>Nombreux points d'ossification : vulnérabilité aux lésions intra-osseuses de la naissance (techniques pédiatriques : platy-basia, parties condylaires, écaille).</li><li>SSB : ossifiée entre 19 et 25 ans.</li></ul>`, v: V.ssb },
    ] },
    { id: "temporal", nom: "Temporal", blocs: [
      { t: "Description", h: `<ul><li>Écaille, rocher (pyramide pétreuse), région mastoïdienne, os tympanal ; apophyse zygomatique (extrémité antérieure biseautée aux dépens du bord inférieur, articulée avec le malaire).</li><li>Cinq os articulés : occiput, pariétal, sphénoïde, malaire, mandibule (cavité glénoïde et condyle).</li><li>Conduit auditif interne : VII, VII bis, VIII. Trou stylo-mastoïdien : VII.</li><li>Veine jugulaire interne : environ 95 % du retour veineux. Carotide interne : deux tiers du sang de l'encéphale.</li></ul>`, v: V.vji },
      { t: "Articulations et biseaux", h: `<ul><li>Bord libre de l'écaille : biseau aux dépens de la table interne en haut et en arrière (pariétal), de la table externe à l'extrémité antéro-inférieure (grande aile).</li><li><b>Pariéto-squameuse</b> : biseau interne (le temporal recouvre le pariétal).</li><li><b>Occipito-mastoïdienne</b> : au-dessus du CSM, biseau interne ; en dessous, biseau externe.</li><li><b>Sphéno-squameuse</b> : au-dessus du point SS, biseau interne ; en dessous, biseau externe.</li><li><b>Pétro-basilaire</b> : languette occipitale, rainure temporale (rails orientés en avant et en dedans).</li><li><b>Pétro-jugulaire</b> : « boule d'attelage ».</li><li>Avec le sphénoïde : apex pétreux et dos de la selle turcique.</li></ul>` },
      { t: "Mobilité propre : RE/RI", h: `<p>Os de la périphérie dont la RE/RI dépend de l'occiput. Axe oblique en avant, en haut et en dedans, par la surface jugulaire et le sommet de la pyramide pétreuse ; mobilité dépendante des pivots SS et CSM.</p><p>En flexion, l'apophyse basilaire s'élève et amène le temporal en RE par la pétro-basilaire.</p><ul><li>Écaille en RE : en dehors, en avant et en bas.</li><li>Mastoïde en RE : en dedans, en arrière et en haut.</li><li>Axe SS-CSM en RE : en bas, en avant et en dehors (influence la grande aile, le frontal, le malaire, le maxillaire).</li></ul>` },
      { t: "Mobilité relative : RA/RP", h: `<p>Axe transversal passant par le conduit auditif externe.</p><ul><li>RA : mastoïde en arrière, apophyse zygomatique en bas, écaille en avant.</li><li>Présentes pendant la marche, superposées à la RE/RI ; chaînes croisées : iliaque en RA, thorax en RP, temporal en RA.</li></ul><p>Malléabilité : en RE, l'écaille est freinée (voûte, tente du cervelet) ; le rocher va plus vite et la concavité de l'écaille augmente.</p>` },
    ] },
    { id: "sphenoide", nom: "Sphénoïde", blocs: [
      { t: "Description", h: `<ul><li>Corps : sinus sphénoïdal, selle turcique (hypophyse), processus clinoïdes antérieurs (bord libre de la tente) et postérieurs (bord osseux).</li><li>Petites ailes : bord antérieur taillé aux dépens de la face inférieure (frontal, lame criblée) ; canal optique entre leurs racines : II et artère ophtalmique.</li><li>Grandes ailes : trou grand rond (V2), trou ovale (V3), trou petit rond (artère méningée moyenne) ; face exocrânienne à Ptérion.</li><li>Apophyses ptérygoïdes : ailes interne et externe ; articulées avec le palatin en avant ; canal vidien.</li></ul>` },
      { t: "Fente sphénoïdale", h: `<p>Entre petite et grande aile : III, IV, VI, V1 et veines ophtalmiques. III en dedans (anneau de Zinn), IV en dehors de l'anneau, VI dans l'anneau.</p>` },
      { t: "Grande aile : biseaux", h: `<p>Bord externe : surface frontale en L, angle antéro-inférieur du pariétal, échancrure courbe pour l'écaille temporale.</p><ul><li>Moitié supérieure de l'échancrure : biseau externe (recouverte par l'écaille).</li><li>Moitié inférieure : biseau interne, plus large et fortement dentelé (recouvre l'écaille).</li></ul>` },
      { t: "Mobilité", h: `<p>Axe transversal par le corps, en avant et en bas de la selle turcique.</p><p><b>Flexion</b> : synchondrose qui s'élève, partie antérieure en bas, selle qui monte, petites ailes en avant et en bas, grandes ailes en avant, légèrement en bas et en dehors, apophyses ptérygoïdes en arrière et en dehors.</p><p><b>Grandes ailes en RE</b> : freinées par la surface en L du frontal (la flexion est déviée en RE), entraînées par l'écaille temporale en RE. Malléabilité : lignes de force spiralées.</p>` },
      { t: "Ossification", h: `<p>Prezi : 12 noyaux d'ossification d'origine cartilagineuse (base) et 4 membraneux (voûte et face).</p>`, v: "Polycopié : 14 points d'ossification ; Prezi : 12 + 4 noyaux." },
    ] },
    { id: "nerfs", nom: "Nerfs crâniens II, III, IV, VI, VIII", blocs: [
      { t: "Nerf optique (II)", h: `<ul><li>Rétine → nerf → chiasma → bandelette → corps genouillés. Environ 1 million de fibres, 5 cm.</li><li>Quatre portions : intra-bulbaire, intra-orbitaire (≈ 3 cm), intra-canalaire (5 mm), intracrânienne (1 cm).</li><li>Canal optique (petite aile) : dure-mère fixée au périoste ; névrite canalaire (traumatisme, sinusite sphénoïdale).</li><li>Chiasma sur la tente de l'hypophyse : fibres nasales croisées, temporales directes, maculaires mixtes.</li><li>Hémianopsie bitemporale : chiasma (tumeur hypophysaire). Hémianopsie latérale homonyme controlatérale : bandelette.</li><li>Réflexe photomoteur direct et consensuel ; accommodation-convergence.</li><li>Traitement ostéopathique : tente du cervelet, petite aile du sphénoïde, orbite.</li></ul>` },
      { t: "Oculomoteur (III)", h: `<ul><li>Droit supérieur, droit interne, droit inférieur, petit oblique, releveur de la paupière ; parasympathique (Edinger-Westphal) vers le ganglion ciliaire (sphincter de la pupille, muscle ciliaire).</li><li>Origine : pédoncule cérébral ; entre artères cérébrale postérieure et cérébelleuse supérieure ; partie haute de la paroi latérale du sinus caverneux ; fente sphénoïdale, partie interne (anneau de Zinn).</li><li>Paralysie : ptosis, strabisme divergent, mydriase, diplopie croisée.</li></ul>` },
      { t: "Trochléaire (IV)", h: `<ul><li>Le plus grêle, le plus long trajet intracrânien ; grand oblique.</li><li>Origine : face postérieure de l'isthme, derrière les tubercules quadrijumeaux ; croise son homologue.</li><li>Entre pédoncule et petite circonférence de la tente ; paroi externe du sinus caverneux, sous le III et au-dessus de V1 ; fente sphénoïdale, partie externe, hors de l'anneau de Zinn.</li><li>Paralysie : tête inclinée, diplopie.</li></ul>`, v: "Polycopié : « strabisme convergent » dans la paralysie du IV (manuels : déviation verticale)." },
      { t: "Abducens (VI)", h: `<ul><li>Moteur pur du droit externe ; noyau dans la protubérance ; origine apparente au sillon ponto-bulbaire, en dedans du VII.</li><li>Sous le sinus pétreux supérieur, sur l'apex du rocher, sous le ligament de Grüber ; dans le sinus caverneux, entre la carotide interne (en dedans) et V1 (en dehors) ; anneau de Zinn.</li><li>Paralysie : strabisme convergent, diplopie horizontale directe.</li></ul>` },
      { t: "Syndromes", h: `<table><thead><tr><th>Syndrome</th><th>Siège</th><th>Nerfs</th></tr></thead><tbody><tr><td>Foix</td><td>Paroi externe du sinus caverneux</td><td>III, IV, VI, V1 (± V2)</td></tr><tr><td>Rochon-Duvigneaud</td><td>Fente sphénoïdale</td><td>III, IV, VI, V1</td></tr><tr><td>Rollet</td><td>Apex orbitaire</td><td>II, III, IV, VI, V1</td></tr><tr><td>Jacob</td><td>Pétro-sphénoïdal</td><td>II, III, IV, V1</td></tr><tr><td>Gradenigo</td><td>Pointe du rocher</td><td>V, VI</td></tr></tbody></table><p>Traitement ostéopathique (III, IV, VI) : dure-mère (manchon intra-orbitaire, tente), fente sphénoïdale, fronto-sphénoïdale, pétro-sphénoïdale, paroi du sinus caverneux.</p>` },
      { t: "Vestibulo-cochléaire (VIII)", h: `<ul><li>Seul nerf crânien sans trajet extracrânien : cochléaire (audition) et vestibulaire (équilibre).</li><li>Conduit auditif interne → angle ponto-cérébelleux, avec VII et VII bis (pédicule acoustico-facial) ; entrée à la partie la plus latérale du sillon bulbo-protubérantiel.</li><li>Vestibule : crêtes ampullaires des trois canaux semi-circulaires (rotations), macules de l'utricule (horizontale) et du saccule (verticale) ; ganglion de Scarpa.</li><li>Tests : voix chuchotée, montre, Rinne (diapason 512 ou 1024 Hz), Weber (vertex) ; Romberg, index, marche aveugle de Babinski-Weill, nystagmus.</li><li>Weber latéralisé : vers l'oreille atteinte (transmission) ou vers l'oreille saine (perception). Rinne négatif : transmission.</li><li>Traitement ostéopathique : temporal (V-spread), dure-mère (fosse postérieure, tente), trompes d'Eustache.</li></ul>`, v: "Polycopié : « Rinne positif → surdité de perception » (Rinne positif aussi chez le sujet normal)." },
    ] },
    { id: "mtr", nom: "Membranes, sinus et sacrum", blocs: [
      { t: "Dure-mère", h: `<ul><li>Rachidienne : du trou occipital à S2, prolongée par le ligament coccygien ; lien entre coupe crânienne et coupe pelvienne.</li><li>Crânienne : faux du cerveau, tente du cervelet, faux du cervelet, tente de l'hypophyse, tente du bulbe olfactif.</li><li>Tente du cervelet : grande circonférence (protubérance occipitale interne, sinus latéraux, bord du rocher, clinoïdes postérieures) ; petite circonférence (clinoïdes antérieures), qui délimite le foramen ovale de Pacchioni (tronc cérébral).</li><li>Innervation : V1 en sus-tentoriel ; nerfs cervicaux supérieurs et X en sous-tentoriel.</li></ul>` },
      { t: "MTR en inspir MRP", h: `<ul><li>Fulcrum de Sutherland (nom donné par Magoun) : suspendu au sinus droit.</li><li>Faux du cerveau entraînée en arrière et en bas par l'occiput ; crista galli en arrière et en haut ; recul de la suture métopique.</li><li>La faux descend et donne un crédit de longueur à la tente, repris par la RE des temporaux ; la tente s'étale transversalement.</li><li>Foramen magnum en avant et en haut : la dure-mère rachidienne s'élève et met le sacrum en flexion.</li></ul>` },
      { t: "Sacrum", h: `<ul><li>Mobilité involontaire, par la dure-mère insérée sur S2.</li><li>Axe transverse à l'extrémité de la crête sacrée de S2.</li><li>Inspir MRP : flexion, base en arrière, apex en avant.</li></ul>` },
      { t: "Sinus veineux", h: `<ul><li>Groupe postéro-supérieur : longitudinal supérieur et inférieur, ampoule de Galien, sinus droit, pressoir (torcular), latéraux, sigmoïdes, occipitaux.</li><li>Groupe antéro-inférieur : sinus caverneux ; paroi externe : III, IV, V1, V2 ; dans le sinus : VI et carotide interne. Efférents : pétreux supérieur et inférieur.</li><li>Retour par la veine jugulaire interne (environ 95 %).</li></ul>` },
      { t: "Whiplash injury", h: `<ul><li>Triade : fixation sacrée avec impaction de l'OAA ; dérèglement neuroendocrinien ; déphasage psycho-social.</li><li>Deux phases : projection vers le point d'impact (hyperflexion, condyles en arrière sur l'atlas), puis rebond (hyperextension, condyles en avant).</li><li>Le rachis cervical supporte environ 50 G en flexion et 5 G en extension ; décélérations automobiles ≤ 25 G : l'hyperextension est la plus traumatisante.</li><li>Dysfonctions sacrées, crânio-sacrées (OM / TDP, temporaux, occiput et 4e ventricule), hydrodynamiques, viscérales ; charnières OAA, C7/D1, D12/L1, L5/S1.</li></ul>` },
    ] },
  ];

  /* ---------- QCM : « * » devant une proposition = exacte ; e = explication ---------- */
  const Q = (id, ch, q, o, e) => ({ id, ch, q, o, e });
  H.qcm = [
    Q("q1", "bases", "Un os dont le bord est taillé en biseau interne (aux dépens de la table interne) :", ["*Recouvre l'os voisin", "Est recouvert par l'os voisin", "N'a pas de changement de biseau", "Est toujours soudé"], "Biseau interne : l'os recouvre ; biseau externe : l'os est recouvert."),
    Q("q2", "bases", "L'inspir MRP correspond à :", ["*La flexion de la SSB", "*La RE des os pairs", "L'extension de la SSB", "La RI des os pairs"], ""),
    Q("q3", "bases", "Ptérion, de la profondeur à la superficie :", ["*Frontal, pariétal, sphénoïde, temporal", "Temporal, sphénoïde, pariétal, frontal", "Sphénoïde, frontal, temporal, pariétal", "Pariétal, frontal, temporal, sphénoïde"], "F/P/S/T : le temporal est le plus superficiel."),
    Q("q4", "bases", "Dysfonction de flexion de la SSB :", ["*Amplitude de flexion plus grande que celle d'extension", "*Équivaut à une restriction d'extension", "Amplitude d'extension plus grande", "Absence totale de mouvement"], ""),
    Q("q5", "bases", "Technique directe :", ["*Emmener dans la restriction", "Emmener dans la dysfonction", "Comprimer la SSB", "Toujours en expir"], "Indirecte : dans la dysfonction."),
    Q("q6", "bases", "Axe de RE/RI du pariétal :", ["*Antéro-postérieur, par PFP et POP", "Vertical, par la bosse pariétale", "Transversal, par Bregma", "Oblique, par Astérion et Bregma"], ""),
    Q("q7", "bases", "Point de changement de biseau de la coronale (PFP) :", ["*À l'union du tiers interne et des deux tiers externes", "À Bregma", "Au milieu de la suture", "À Ptérion"], ""),
    Q("q8", "bases", "Hémi-frontaux : axes de RE/RI", ["*Verticaux, par les bosses frontales", "Transversal, par la glabelle", "Antéro-postérieur, par la métopique", "Oblique, par Ptérion"], ""),
    Q("q10", "occiput", "Axe de flexion/extension de l'occiput :", ["*Transversal, au niveau du bord supérieur de la SSB, à l'aplomb de l'apophyse jugulaire", "Transversal, par le corps du sphénoïde", "Deux axes verticaux par les fosses occipitales", "Oblique, de la surface jugulaire à l'apex"], ""),
    Q("q11", "occiput", "Pendant la flexion de l'occiput :", ["*L'apophyse basilaire va en avant et en haut", "*Lambda va en bas et légèrement en arrière", "*Les masses latérales vont en avant", "Le trou occipital s'abaisse"], "Le trou occipital s'élève."),
    Q("q12", "occiput", "Lambdoïde, de Lambda à la partie moyenne (vue occiput) :", ["*Biseau interne : l'occiput recouvre le pariétal", "Biseau externe : le pariétal recouvre l'occiput", "Pas de biseau", "Biseau interne : le pariétal recouvre l'occiput"], ""),
    Q("q13", "occiput", "Occipito-mastoïdienne, d'Astérion au pivot CSM (vue occiput) :", ["*Biseau externe", "Biseau interne", "Synchondrose", "Languette et rainure"], "Le temporal recouvre l'occiput au-dessus du CSM."),
    Q("q14", "occiput", "Dimensions du trou occipital :", ["*35 × 30 mm", "25 × 20 mm", "45 × 40 mm", "50 × 30 mm"], ""),
    Q("q15", "occiput", "Le XII sort du crâne par :", ["*Le canal condylien antérieur", "Le foramen jugulaire", "Le trou stylo-mastoïdien", "Le trou ovale"], ""),
    Q("q16", "occiput", "Le foramen jugulaire (TDP) est compris entre :", ["*L'occiput et le rocher du temporal", "Le sphénoïde et le temporal", "L'occiput et le sphénoïde", "Le pariétal et le temporal"], ""),
    Q("q17", "occiput", "Partie postérieure du foramen jugulaire :", ["*Veine jugulaire interne", "IX, X, XI", "Carotide interne", "XII"], "Partie antérieure : IX, X, XI et sinus pétreux inférieur."),
    Q("q18", "occiput", "Insertions dure-mériennes sur l'occiput :", ["*Faux du cerveau (lèvres du sinus longitudinal supérieur)", "*Grande circonférence de la tente du cervelet (sinus latéraux)", "*Faux du cervelet (crête occipitale interne)", "Tente de l'hypophyse"], ""),
    Q("q19", "occiput", "RE/RI relatives de l'occiput : axes", ["*Deux axes verticaux par le centre des fosses occipitales", "Un axe transversal par la SSB", "Un axe antéro-postérieur par l'inion", "L'axe du rocher"], ""),
    Q("q20", "occiput", "En RE relative de l'occiput :", ["*Les angles latéraux vont en avant et en dehors", "*Le diamètre transversal de l'écaille augmente", "Les angles latéraux se rapprochent", "Lambda monte"], ""),
    Q("q21", "occiput", "Ossification de la SSB :", ["*Entre 19 et 25 ans", "À la naissance", "Vers 2 ans", "Vers 50 ans"], "Valeur du cours. À vérifier : fusion complète entre 17 et 20 ans d'après les études par scanner."),
    Q("q22", "occiput", "Le sinus longitudinal supérieur se continue le plus souvent par :", ["*Le sinus latéral droit", "Le sinus latéral gauche", "Le sinus droit", "Le sinus caverneux"], "Environ 70 % des cas."),
    Q("q30", "temporal", "Axe de RE/RI du temporal :", ["*Oblique en avant, en haut et en dedans, de la surface jugulaire au sommet du rocher", "Transversal par le conduit auditif externe", "Vertical par la mastoïde", "Antéro-postérieur par l'apophyse zygomatique"], ""),
    Q("q31", "temporal", "Axe de RA/RP du temporal :", ["*Transversal, par le conduit auditif externe", "Oblique, dans le grand axe du rocher", "Vertical, par la mastoïde", "Par SS et CSM"], ""),
    Q("q32", "temporal", "En RE, l'écaille temporale va :", ["*En dehors, en avant et en bas", "En dedans, en arrière et en haut", "En dehors, en arrière et en haut", "En dedans, en avant et en bas"], ""),
    Q("q33", "temporal", "En RE, la mastoïde va :", ["*En dedans, en arrière et en haut", "En dehors, en avant et en bas", "En dehors, en arrière et en bas", "En dedans, en avant et en haut"], ""),
    Q("q34", "temporal", "Suture pariéto-squameuse :", ["*Biseau interne du temporal : l'écaille recouvre le pariétal", "Biseau externe du temporal : le pariétal recouvre l'écaille", "Changement de biseau au point SS", "Synchondrose"], ""),
    Q("q35", "temporal", "Sphéno-squameuse au-dessus du point SS (vue temporal) :", ["*Biseau interne : le temporal recouvre la grande aile", "Biseau externe : la grande aile recouvre le temporal", "Pas de biseau", "Biseau interne : la grande aile recouvre le temporal"], "En dessous du SS : biseau externe."),
    Q("q36", "temporal", "Occipito-mastoïdienne au-dessus du CSM (vue temporal) :", ["*Biseau interne", "Biseau externe", "Synchondrose", "Boule d'attelage"], ""),
    Q("q37", "temporal", "Pétro-basilaire :", ["*Languette occipitale (rail plein), rainure temporale (rail creux)", "*Rails orientés en avant et en dedans", "Languette temporale, rainure occipitale", "Rails orientés en arrière et en dehors"], ""),
    Q("q38", "temporal", "Pétro-jugulaire « boule d'attelage » :", ["*Surface volumineuse sur le processus jugulaire de l'occiput", "*Surface plutôt creusée sur le temporal", "Surface volumineuse sur le temporal", "Synchondrose"], ""),
    Q("q39", "temporal", "Nombre d'os articulés avec le temporal :", ["*5", "3", "4", "7"], "Occiput, pariétal, sphénoïde, malaire, mandibule."),
    Q("q40", "temporal", "Le conduit auditif interne livre passage à :", ["*VII", "*VII bis", "*VIII", "IX"], ""),
    Q("q41", "temporal", "En RA, le temporal :", ["*Mastoïde en arrière", "*Apophyse zygomatique en bas", "*Écaille en avant", "Mastoïde en avant"], ""),
    Q("q42", "temporal", "Chaînes croisées pendant la marche : iliaque en RA →", ["*Thorax en RP et temporal en RA", "Thorax en RA et temporal en RP", "Thorax en RP et temporal en RP", "Aucune relation"], ""),
    Q("q43", "temporal", "En flexion, l'apophyse basilaire amène le temporal en RE par :", ["*La suture pétro-basilaire", "La suture pariéto-squameuse", "La sphéno-squameuse", "Le ligament de Grüber"], ""),
    Q("q44", "temporal", "Point SS : situé", ["*Juste en avant de la racine antérieure de l'apophyse zygomatique", "À Ptérion", "À Astérion", "Sur le conduit auditif externe"], ""),
    Q("q45", "temporal", "La veine jugulaire interne assure environ :", ["*95 % du retour veineux", "50 %", "70 %", "30 %"], "Valeur du cours. À vérifier : vrai surtout en position couchée ; debout, les veines vertébrales prennent le relais."),
    Q("q46", "temporal", "Pendant la RE, l'axe SS-CSM se déplace :", ["*En bas, en avant et en dehors", "En haut, en arrière et en dedans", "En haut et en dehors", "Il ne bouge pas"], ""),
    Q("q50", "sphenoide", "Axe de flexion/extension du sphénoïde :", ["*Transversal, par le corps, en avant et en bas de la selle turcique", "Transversal, par le bord supérieur de la SSB", "Vertical, par la selle", "Oblique, par les grandes ailes"], "Prezi : à l'aplomb des clinoïdes antérieures, à l'horizontale de la selle."),
    Q("q51", "sphenoide", "Pendant la flexion du sphénoïde :", ["*La synchondrose s'élève", "*La partie antérieure va en bas", "*Les apophyses ptérygoïdes vont en arrière et en dehors", "La selle turcique descend"], "La selle monte."),
    Q("q52", "sphenoide", "Le trou ovale livre passage à :", ["*V3", "V2", "Artère méningée moyenne", "V1"], "Grand rond : V2 ; petit rond : artère méningée moyenne."),
    Q("q53", "sphenoide", "Contenu de la fente sphénoïdale :", ["*III", "*IV", "*VI", "*V1", "II"], "Et les veines ophtalmiques ; le II passe par le canal optique."),
    Q("q54", "sphenoide", "Le canal optique contient :", ["*Le II", "*L'artère ophtalmique", "Le III", "La veine ophtalmique"], ""),
    Q("q55", "sphenoide", "Grande aile, moitié supérieure de l'échancrure de l'écaille (vue sphénoïde) :", ["*Biseau externe", "Biseau interne", "Synchondrose", "Pas d'articulation"], "Moitié inférieure : biseau interne, plus large et fortement dentelé."),
    Q("q56", "sphenoide", "La RE des grandes ailes dépend :", ["*Du frontal (surface en L) qui freine la flexion", "*Du temporal en RE (écaille en bas, en avant, en dehors)", "Du pariétal seul", "De la mandibule"], ""),
    Q("q57", "sphenoide", "Ligament de Grüber :", ["*Entre l'apex du rocher et le dos de la selle", "*Le VI passe dessous", "Entre les clinoïdes antérieures", "Le IV passe dessous"], ""),
    Q("q58", "sphenoide", "Palpation de l'apophyse ptérygoïde : zone sensible car", ["*Le ganglion sphéno-palatin est juste au-dessus", "Le nerf optique est au contact", "La carotide interne est au contact", "Le VIII est au contact"], "Fosse ptérygo-palatine."),
    Q("q59", "sphenoide", "En flexion, les grandes ailes vont :", ["*En avant, légèrement en bas et en dehors", "En arrière et en haut", "En dedans", "En arrière et en dehors"], ""),
    Q("q60", "techniques", "OM, bras horizontal (26) : la main temporale", ["*Fait une pronation pour écarter la mastoïde", "Fait une supination", "Reste passive", "Comprime la mastoïde"], "Avec une traction transversale controlatérale de l'occiput."),
    Q("q61", "techniques", "OM, bras vertical (26) :", ["*Inclinaison ulnaire de la main occipitale", "*Supination de la main temporale", "Pronation de la main temporale", "Compression des deux os"], ""),
    Q("q62", "techniques", "OM, technique directe : sur la portion verticale, on déprime", ["*L'occiput", "Le temporal", "Le pariétal", "Les deux os"], "Sur la portion horizontale : le temporal."),
    Q("q63", "techniques", "Libération d'Astérion (20) : le pariétal est tracté", ["*Vers le haut, le dedans et l'arrière", "Vers le bas et l'avant", "Vers le dehors", "Vers l'avant et le dedans"], "Temporal maintenu en rotation externe."),
    Q("q64", "techniques", "Pariéto-squameuse (24) :", ["*Supination de la main temporale", "*Traction du pariétal vers le haut", "Pronation de la main temporale", "Traction du pariétal vers le bas"], ""),
    Q("q65", "techniques", "Sphéno-pétro-basilaire (32) :", ["*Sphénoïde maintenu en avant", "*Temporal tracté vers l'arrière et le dehors dans l'axe du rocher", "Temporal tracté vers l'avant et le dedans", "Sphénoïde tracté vers l'arrière"], "Mise en tension du ligament de Grüber."),
    Q("q66", "techniques", "Libération de Ptérion (34) :", ["*Pression progressive de la profondeur à la superficie", "*Puis « étaler » les doigts sur les sutures", "Pression de la superficie à la profondeur", "Traction unique du temporal"], ""),
    Q("q67", "techniques", "Étalement de la base (21) : les index se placent", ["*En dedans et en arrière des mastoïdes", "Sur les piliers orbitaires", "Sur Bregma", "Sur les grandes ailes"], "Les autres doigts sur l'occiput : écaille étalée vers l'arrière."),
    Q("q68", "techniques", "Test de flexion/extension (18, 30) : position du patient", ["*Décubitus dorsal, nez au zénith, talons sur la table", "Assis", "Procubitus", "Décubitus latéral"], ""),
    Q("q69", "techniques", "Pétro-jugulaire (28) : mouvements testés", ["*Rotations antérieure et postérieure autour du CAE", "*Bascules médiale et latérale", "Glissements vers l'avant et le dedans", "Compression de la SSB"], ""),
    Q("q70", "techniques", "Pétro-basilaire (29) : glissements du temporal", ["*Vers l'avant et le dedans", "*Vers l'arrière et le dehors", "Vers le haut", "Vers le bas"], ""),
    Q("q71", "techniques", "Sphéno-squameuse (31) : point repère", ["*Changement de biseau juste en avant de la racine antérieure de l'apophyse zygomatique", "Ptérion", "CSM", "Astérion"], ""),
    Q("q72", "techniques", "Lambdoïde (19) : position des majeurs", ["*De part et d'autre du point occipito-pariétal", "Sur Lambda", "Sur Astérion", "Sur l'inion"], ""),
    Q("q73", "techniques", "Diagnostic du temporal (23) : la main céphalique", ["*Prend l'occiput en coupe transversale", "Prend le temporal en papillon", "Est sur le frontal", "Est sur le sacrum"], "Main caudale en prise papillon."),
    Q("q74", "techniques", "Numéro de la libération d'Astérion :", ["*20", "25", "34", "19"], "25 : mastoïde/pariétal ; 34 : Ptérion ; 19 : lambdoïde."),
    Q("q75", "techniques", "Technique 22 (libération du X au trigone carotidien) :", ["*N'est pas au programme demandé ici", "Fait partie du temporal", "Est la même que l'étalement de la base", "Concerne le sphénoïde"], ""),
    Q("q80", "nerfs", "Nerf optique :", ["*Environ 1 million de fibres", "*Environ 5 cm", "*Quatre portions", "Trajet extracrânien nul"], ""),
    Q("q81", "nerfs", "Hémianopsie bitemporale : lésion", ["*Du chiasma", "De la bandelette", "Du nerf optique", "Du cortex occipital"], "Exemple : tumeur hypophysaire."),
    Q("q82", "nerfs", "Le III innerve :", ["*Le droit supérieur", "*Le droit interne", "*Le releveur de la paupière", "Le grand oblique", "Le droit externe"], "Grand oblique : IV ; droit externe : VI."),
    Q("q83", "nerfs", "Paralysie du III :", ["*Ptosis", "*Strabisme divergent", "*Mydriase", "Myosis"], ""),
    Q("q84", "nerfs", "Le IV :", ["*Le plus grêle des nerfs crâniens", "*Le plus long trajet intracrânien", "*Origine à la face postérieure du tronc cérébral", "Innerve le droit externe"], ""),
    Q("q85", "nerfs", "Syndrome de Gradenigo (pointe du rocher) :", ["*V et VI", "III et IV", "II et III", "VII et VIII"], ""),
    Q("q86", "nerfs", "Le VIII :", ["*Seul nerf crânien sans trajet extracrânien", "*Passe par le conduit auditif interne", "Sort par le foramen jugulaire", "Est purement moteur"], ""),
    Q("q87", "nerfs", "Weber latéralisé vers l'oreille atteinte :", ["*Surdité de transmission", "Surdité de perception", "Audition normale", "Atteinte vestibulaire"], ""),
    Q("q88", "nerfs", "Macule de l'utricule :", ["*Horizontale", "Verticale", "Dans les canaux semi-circulaires", "Dans la cochlée"], "Saccule : verticale."),
    Q("q89", "nerfs", "Dans le sinus caverneux (et non dans sa paroi) :", ["*VI", "*Carotide interne", "III", "V2"], "Paroi externe : III, IV, V1, V2."),
    Q("q90", "mtr", "Dure-mère rachidienne :", ["*Du trou occipital à S2", "*Prolongée par le ligament coccygien", "Du trou occipital à L2", "Libre de toute insertion"], ""),
    Q("q91", "mtr", "Fulcrum de Sutherland :", ["*Suspendu au sinus droit", "*Nommé ainsi par Magoun", "Situé sur la selle turcique", "Nommé par Still"], ""),
    Q("q92", "mtr", "En inspir MRP, la faux du cerveau :", ["*Est entraînée en arrière et en bas", "*Donne un crédit de longueur à la tente", "Monte", "Se raccourcit"], "Crédit repris par la RE des temporaux."),
    Q("q93", "mtr", "Sacrum en inspir MRP :", ["*Flexion : base en arrière, apex en avant", "Extension : base en avant", "Aucun mouvement", "Base en haut"], "Axe transverse en S2."),
    Q("q94", "mtr", "Innervation de la dure-mère sus-tentorielle :", ["*V1", "X", "Nerfs cervicaux supérieurs", "VII"], "Sous-tentorielle : cervicaux supérieurs et X."),
    Q("q95", "mtr", "Petite circonférence de la tente du cervelet :", ["*Attachée aux clinoïdes antérieures", "*Délimite le foramen ovale de Pacchioni", "Attachée à la protubérance occipitale interne", "Contient le sinus latéral"], ""),
    Q("q96", "mtr", "Whiplash : triade", ["*Fixation sacrée et impaction de l'OAA", "*Dérèglement neuroendocrinien", "*Déphasage psycho-social", "Fracture du rachis"], ""),
    Q("q97", "mtr", "Accélérations supportées par le rachis cervical :", ["*Environ 50 G en flexion", "*Environ 5 G en extension", "50 G en extension", "5 G en flexion"], "Décélérations automobiles ≤ 25 G : l'hyperextension est la plus traumatisante."),
  ];
  H.chQcm = [["bases", "Repères"], ["occiput", "Occiput"], ["temporal", "Temporal"], ["sphenoide", "Sphénoïde"], ["techniques", "Techniques"], ["nerfs", "Nerfs crâniens"], ["mtr", "MTR, sinus, sacrum"]];

  /* ---------- lexique ---------- */
  H.lexique = [
    ["Biseau interne", "Bord taillé aux dépens de la table interne : l'os recouvre son voisin."],
    ["Biseau externe", "Bord taillé aux dépens de la table externe : l'os est recouvert par son voisin."],
    ["Changement de biseau", "Point d'une suture où l'os qui recouvre devient recouvert (PFP, POP, SS, CSM)."],
    ["SSB", "Synchondrose sphéno-basilaire : union du corps du sphénoïde et de l'apophyse basilaire de l'occiput, ossifiée entre 19 et 25 ans."],
    ["Synchondrose", "Union de deux os par du cartilage (SSB)."],
    ["MRP", "Mécanisme respiratoire primaire : alternance d'inspir (flexion, RE) et d'expir (extension, RI)."],
    ["Inspir MRP", "Phase de flexion de la SSB : os pairs en RE, sacrum en flexion."],
    ["Expir MRP", "Phase d'extension de la SSB : os pairs en RI."],
    ["RE / RI", "Rotation externe / interne des os pairs (temporaux, pariétaux, grandes ailes, hémi-frontaux)."],
    ["RA / RP", "Rotation antérieure / postérieure du temporal autour d'un axe transversal par le conduit auditif externe (marche)."],
    ["PFP", "Point fronto-pariétal : changement de biseau de la coronale (union du tiers interne et des deux tiers externes)."],
    ["POP", "Point occipito-pariétal : changement de biseau à la partie moyenne de la lambdoïde."],
    ["Point SS", "Point sphéno-squameux : changement de biseau de la sphéno-squameuse, juste en avant de la racine antérieure de l'apophyse zygomatique."],
    ["CSM", "Pivot condylo-squamo-mastoïdien : changement de biseau de l'occipito-mastoïdienne."],
    ["Ptérion", "Jonction frontal, pariétal, grande aile du sphénoïde, temporal (F/P/S/T)."],
    ["Astérion", "Jonction pariétal, occiput, temporal (mastoïde)."],
    ["Bregma", "Union des sutures coronale et sagittale."],
    ["Lambda", "Union des sutures sagittale et lambdoïde."],
    ["Inion", "Protubérance occipitale externe."],
    ["Basion", "Bord antérieur du trou occipital."],
    ["Opisthion", "Bord postérieur du trou occipital."],
    ["CAE", "Conduit auditif externe : repère de l'axe de RA/RP du temporal."],
    ["TDP", "Trou déchiré postérieur (foramen jugulaire) : entre l'occiput et le rocher ; VJI en arrière, IX, X, XI et sinus pétreux inférieur en avant."],
    ["Fente sphénoïdale", "Fissure orbitaire supérieure, entre petite et grande aile : III, IV, VI, V1, veines ophtalmiques."],
    ["Canal optique", "Entre les racines de la petite aile : II et artère ophtalmique."],
    ["Ligament de Grüber", "Ligament pétro-sphénoïdal, de l'apex du rocher au dos de la selle ; le VI passe dessous."],
    ["Pétro-basilaire", "Suture entre rocher et apophyse basilaire : languette occipitale, rainure temporale, orientées en avant et en dedans."],
    ["Pétro-jugulaire", "Articulation en « boule d'attelage » : processus jugulaire de l'occiput (volumineux) et surface jugulaire du temporal (creusée)."],
    ["Surface en L", "Surface frontale de la grande aile, articulée avec le frontal ; freine la flexion de la grande aile et la dévie en RE."],
    ["Fulcrum de Sutherland", "Point d'appui des MTR, suspendu au sinus droit (nom donné par Magoun)."],
    ["MTR", "Membranes de tension réciproque : faux du cerveau, tente du cervelet, faux du cervelet, dure-mère rachidienne."],
    ["Tente du cervelet", "Cloison dure-mérienne entre cerveau et cervelet : grande circonférence (occiput, sinus latéraux, rocher, clinoïdes postérieures), petite circonférence (clinoïdes antérieures)."],
    ["Foramen ovale de Pacchioni", "Orifice délimité par la petite circonférence de la tente et la gouttière basilaire : passage du tronc cérébral."],
    ["Sinus caverneux", "Sinus veineux latéral à la selle : III, IV, V1, V2 dans la paroi externe ; VI et carotide interne dans le sinus."],
    ["Anneau de Zinn", "Anneau tendineux commun des muscles droits de l'œil, à la partie interne de la fente sphénoïdale."],
    ["Densité / résistance", "Barrière perçue lors d'une libération ; la technique attend son relâchement."],
    ["Technique directe", "Emmener l'os dans la restriction."],
    ["Technique indirecte", "Emmener l'os dans la dysfonction (sens de la facilité)."],
    ["Whiplash injury", "Blessure en coup de fouet : accélération ou décélération brusque avec rebond, dysfonctions durables."],
    ["Malléabilité", "Capacité de déformation d'un os (écaille occipitale, grandes ailes) qui accompagne la RE/RI."],
  ];

  /* ---------- inspir ou expir : mouvements (i = inspir MRP, e = expir MRP) ---------- */
  H.phases = [
    ["ie1", "Apophyse basilaire de l'occiput en avant et en haut", "i"],
    ["ie2", "Trou occipital qui s'abaisse", "e"],
    ["ie3", "Lambda en bas et légèrement en arrière", "i"],
    ["ie4", "Écaille temporale en dehors, en avant et en bas", "i"],
    ["ie5", "Mastoïde en dehors, en avant et en bas", "e"],
    ["ie6", "Mastoïde en dedans, en arrière et en haut", "i"],
    ["ie7", "Selle turcique qui monte", "i"],
    ["ie8", "Petites ailes du sphénoïde en arrière et en haut", "e"],
    ["ie9", "Grandes ailes en avant, légèrement en bas et en dehors", "i"],
    ["ie10", "Apophyses ptérygoïdes en avant et en dedans", "e"],
    ["ie11", "Suture sagittale qui s'efface", "i"],
    ["ie12", "Angles latéraux de l'occiput en arrière et en dedans", "e"],
    ["ie13", "Diamètre transversal de l'écaille occipitale augmenté", "i"],
    ["ie14", "Sacrum : base en arrière, apex en avant", "i"],
    ["ie15", "Faux du cerveau entraînée en arrière et en bas", "i"],
    ["ie16", "Synchondrose sphéno-basilaire qui s'abaisse", "e"],
    ["ie17", "Axe SS-CSM en bas, en avant et en dehors", "i"],
    ["ie18", "Crista galli en avant et en bas", "e"],
  ];
  H.nomPhase = { i: "Inspir MRP (flexion, RE)", e: "Expir MRP (extension, RI)" };

  /* ---------- toutes les questions sous une même forme (revision.html : « À revoir », « Mes erreurs ») ----------
     { id, ch, q, o: [[texte, juste, pourquoi]], e, multi } ; les identifiants ne changent jamais. */
  H.titre = "Ostéopathie crânienne";
  H.chapitres = Object.fromEntries(H.chQcm);
  const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  H.questions = () => {
    const L = [];
    for (const q of H.qcm) {
      const o = q.o.map((t) => [t.replace(/^\*/, ""), t.charAt(0) === "*", ""]);
      L.push({ id: q.id, ch: q.ch, q: q.q, o, e: q.e || "", multi: o.filter((x) => x[1]).length > 1 });
    }
    for (const b of H.biseaux) L.push({ id: b.id, ch: "bases", q: `${b.s}, ${b.p} : quel os recouvre l'autre ?`, o: [[maj(b.a), true, ""], [maj(b.b), false, ""]], e: b.src });
    for (const [id, k] of H.reperes) {
      const p = H.points.find((x) => x.id === k), i = H.reperes.findIndex((x) => x[1] === k), groupe = H.reperes.slice(i < 4 ? 0 : 4, i < 4 ? 4 : 8);
      L.push({ id, ch: "bases", q: `Repère crânien : ${p.d.replace(/\.$/, "")}`, o: [[p.nom, true, ""]].concat(groupe.filter((x) => x[1] !== k).map((x) => [H.points.find((y) => y.id === x[1]).nom, false, ""])), e: "" });
    }
    for (const [id, s, p] of H.pivots) L.push({ id, ch: "bases", q: `${s} : repère où le biseau change`, o: [[p, true, ""]].concat(H.pivots.filter((x) => x[0] !== id).map((x) => [x[2], false, ""])),
      e: H.biseaux.filter((b) => b.s === s).map((b) => `${maj(b.p)} : ${b.a} sur ${b.b}`).join(". ") });
    H.foramens.forEach((f, i, F) => L.push({ id: f.id, ch: "nerfs", q: `${f.nom} : contenu`, o: [[f.c, true, ""]].concat([3, 5, 7].map((j) => [F[(i + j) % F.length].c, false, ""])), e: f.os }));
    for (const t of H.techniques) {
      const autres = H.techniques.filter((x) => x !== t && x.g === t.g);
      const k = autres.length ? H.techniques.indexOf(t) % autres.length : 0;
      const pieges = autres.slice(k).concat(autres.slice(0, k)).slice(0, 3);
      L.push({ id: "n" + t.n, ch: "techniques", q: `Technique ${t.n} : intitulé`, o: [[t.titre, true, ""]].concat(pieges.map((x) => [x.titre, false, ""])), e: H.groupes.find((g) => g.id === t.g).nom + " · " + H.groupes.find((g) => g.id === t.g).td });
    }
    for (const [id, p, ph] of H.phases) L.push({ id, ch: "bases", q: `${p} : phase du MRP`, o: [[H.nomPhase.i, ph === "i", ""], [H.nomPhase.e, ph === "e", ""]], e: "" });
    return L;
  };

  /* ---------- crédits ---------- */
  return H;
})();
