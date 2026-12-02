/* =====================================================================
   T.O.G. (P2) — contenu de départ des techniques (palpation, mobilisation et TOG).
   Rédigé à partir des polycopiés du cours (épaule 2/2, coude, poignet et main, thorax 1/2 - rachis dorsal),
   reformulé et structuré pour réviser : installation, prises, réalisation (dans l'ordre), action, points d'attention.
   L'admin corrige ou complète ce contenu depuis la page (site/techniques, via compte.js) : ce fichier n'est que la base.
   Les id ne changent jamais (clés de progression et des vidéos).
   pos : installation du patient (dd décubitus dorsal, pv procubitus, assis fond de table, chaise face à la table).
   vf : [affirmation, vraie ?, explication] ; pq : [question « pourquoi », réponse] ; repere : image pour s'en souvenir ;
   resume : une ligne pour l'antisèche. Vidéo de démonstration de l'école de chaque technique : tog/videos-padlet.js.
   ===================================================================== */
window.TOG_BASE = {
  // Padlet de la promo P2, section TOG (lien général ; la vidéo de chaque technique est dans tog/videos-padlet.js)
  padlet: "https://padlet.com/EOParis/p2-npolc175r5iopod0/slideshow/section/376764959?locale=fr",
  chapitres: [
    { id: "epaule", nom: "Épaule, 2e partie", annee: "P2", partie: "epaule", emoji: "💪", source: "Polycopié Épaule (partie 2 sur 2)" },
    { id: "coude", nom: "Coude", annee: "P2", partie: "coude", emoji: "🦾", source: "Polycopié Coude" },
    { id: "poignet", nom: "Poignet et main", annee: "P2", partie: "poignet", emoji: "✋", source: "Polycopié Poignet et main" },
    { id: "thorax", nom: "Thorax et rachis dorsal", annee: "P2", partie: "thorax", emoji: "🦴", source: "Polycopié Thorax (partie 1 sur 2) : rachis dorsal" }
  ],
  techniques: [
    /* ---------------- Épaule ---------------- */
    {
      id: "ep-gh-levier", ch: "epaule", titre: "Abduction avec bras de levier", art: "Gléno-humérale", type: "Mobilisation", pos: "assis", groupe: "Gléno-humérale",
      patient: "Assis en fond de table.",
      praticien: "Assis du côté traité, sur une fesse, derrière le patient, un pied au sol. Le patient pose son coude et son avant-bras sur l'épaule antérieure du praticien.",
      mains: ["Doigts entrelacés, les deux mains sur le moignon de l'épaule, en dehors de l'acromion."],
      temps: [
        "Amener l'épaule du patient en abduction.",
        "En même temps, appuyer vers le bas avec les mains sur le moignon de l'épaule.",
        "Pour cela, reporter son poids vers l'arrière.",
        "Travailler en rythme : on « berce » le patient."
      ],
      action: "Mobilisation de l'articulation gléno-humérale.",
      pieges: ["Le mouvement vient du report du poids du praticien vers l'arrière.", "Technique rythmique : bercer, sans à-coups."],
      repere: "Le bras du patient monte (abduction) pendant que vos mains appuient vers le bas sur le moignon de l'épaule.",
      resume: "Assis fond de table ; praticien assis derrière sur une fesse, coude du patient sur son épaule ; mains entrelacées sur le moignon : abduction + appui vers le bas en reculant, en berçant.",
      vf: [
        ["Le praticien est debout derrière le patient.", false, "Il est assis du côté traité, sur une fesse, un pied au sol."],
        ["Pendant l'abduction, les mains du praticien appuient vers le bas.", true, "Pression vers le bas sur le moignon de l'épaule, en dehors de l'acromion."]
      ],
      pq: [["D'où vient la force de la technique ?", "Du report du poids du praticien vers l'arrière, qui produit à la fois l'abduction et l'appui vers le bas."]]
    },
    {
      id: "ep-gh-locomotive", ch: "epaule", titre: "Manivelle « locomotive »", art: "Gléno-humérale", type: "Mobilisation", pos: "dd", groupe: "Gléno-humérale",
      patient: "Décubitus dorsal, au bord de la table.",
      praticien: "Debout du côté traité, à hauteur de l'épaule, le regard tourné vers les pieds du patient (caudal).",
      mains: [
        "Main interne : glissée sous l'épaule (face postérieure), paume vers le plafond.",
        "Main externe : saisit le poignet en « col de cygne », pouce sur la face dorsale de la main."
      ],
      temps: [
        "Placer l'épaule à 90° d'abduction et le coude à 90° de flexion.",
        "Faire des circumductions externes de l'épaule (vers l'arrière).",
        "Désynchroniser les deux mains : quand le coude descend vers le sol, la main interne remonte l'épaule vers le plafond.",
        "Ce couple de forces donne un mouvement de bielle, comme une locomotive."
      ],
      action: "Mobilisation de l'articulation gléno-humérale.",
      pieges: ["Circumductions externes (vers l'arrière), pas internes.", "Les deux mains travaillent à contretemps : coude vers le sol, épaule vers le plafond."],
      repere: "La bielle d'une locomotive : une main fait tourner le bras, l'autre pousse l'épaule à contretemps.",
      resume: "DD bord de table ; debout, regard caudal ; main interne sous l'épaule, main externe au poignet en col de cygne ; 90°/90° : circumductions externes, l'épaule monte quand le coude descend.",
      vf: [
        ["La main externe saisit le poignet en « col de cygne ».", true, "Pouce sur la face dorsale de la main."],
        ["On réalise des circumductions internes de l'épaule.", false, "Circumductions externes, vers l'arrière."],
        ["Quand le coude se postériorise, la main interne antériorise l'épaule.", true, "C'est ce décalage qui crée le mouvement de bielle."]
      ],
      pq: [["Pourquoi parle-t-on de « locomotive » ?", "Les deux mains travaillent à contretemps (coude vers le sol, épaule vers le plafond) : ce couple de forces donne un mouvement de bielle."]]
    },
    {
      id: "ep-sc-clavicule", ch: "epaule", titre: "Mobilisation de la clavicule", art: "Sterno-claviculaire", type: "Mobilisation", pos: "dd", groupe: "Sterno-claviculaire",
      patient: "Décubitus dorsal, au bord de la table.",
      praticien: "Debout du côté traité, à hauteur de l'épaule, en légère fente céphalique ouverte vers le patient.",
      mains: [
        "Le patient pose sa main sur l'épaule interne du praticien.",
        "Main externe : maintient la main du patient sur l'épaule du praticien ; le patient peut alors relâcher sa prise.",
        "Main interne : crochète délicatement la clavicule par sa face postérieure, avec la pulpe des doigts."
      ],
      temps: [
        "Traction antérieure du membre supérieur (vers le plafond) en se redressant sur ses appuis ; la main interne suit et soulève la clavicule (lift).",
        "Sans perdre cette traction, circumductions externes (surtout) et internes (un peu) pour mobiliser la clavicule."
      ],
      action: "Mobilisation de la clavicule et de l'articulation sterno-claviculaire, et dans une moindre mesure de l'acromio-claviculaire.",
      pieges: ["Crocheter la clavicule délicatement, avec la pulpe des doigts.", "Garder la traction pendant les circumductions.", "Circumductions externes ++, internes +/−."],
      repere: "Lever puis tourner : on soulève l'épaule vers le plafond, puis on dessine des cercles sans relâcher.",
      resume: "DD bord de table ; debout en fente céphalique ; main du patient sur votre épaule ; doigts qui crochètent la clavicule par derrière : traction vers le plafond (lift), puis circumductions, externes surtout.",
      vf: [
        ["On commence par les circumductions, puis on ajoute la traction.", false, "D'abord la traction antérieure (lift), puis les circumductions sans la perdre."],
        ["Les circumductions externes sont privilégiées.", true, "Externes (++) plus qu'internes (+/−)."],
        ["La technique agit aussi un peu sur l'acromio-claviculaire.", true, "Action principale sur la sterno-claviculaire, moindre sur l'acromio-claviculaire."]
      ]
    },

    /* ---------------- Coude ---------------- */
    {
      id: "co-circum", ch: "coude", titre: "Circumductions du coude", art: "Huméro-ulnaire et huméro-radiale", type: "Mobilisation", pos: "dd", groupe: "Huméro-ulnaire et huméro-radiale",
      patient: "Assis ou en décubitus dorsal.",
      praticien: "Debout du côté traité, en dedans du coude, en légère fente.",
      mains: [
        "Main interne en dedans du coude, main externe en dehors : les deux mains enserrent le coude.",
        "Les pouces se rejoignent au pli du coude."
      ],
      temps: [
        "Fléchir très légèrement le coude pour le déverrouiller.",
        "Mobiliser par des circumductions internes et externes."
      ],
      action: "Mobilisation des articulations huméro-ulnaire et huméro-radiale ; ouverture des compartiments interne et externe du coude.",
      pieges: ["Déverrouiller d'abord le coude par une très légère flexion."],
      repere: "Les deux pouces se donnent rendez-vous au pli du coude.",
      resume: "Assis ou DD ; debout en dedans du coude ; mains qui enserrent le coude, pouces au pli : très légère flexion pour déverrouiller, puis circumductions.",
      vf: [
        ["On mobilise le coude verrouillé en extension complète.", false, "On le déverrouille d'abord par une très légère flexion."],
        ["Cette technique ouvre les compartiments interne et externe du coude.", true, "En plus de mobiliser les articulations huméro-ulnaire et huméro-radiale."]
      ]
    },
    {
      id: "co-flex-ext", ch: "coude", titre: "Flexions-extensions du coude", art: "Huméro-ulnaire et huméro-radiale", type: "Mobilisation", pos: "dd", groupe: "Huméro-ulnaire et huméro-radiale",
      patient: "Décubitus dorsal, au bord de la table, membre supérieur sorti de la table.",
      praticien: "Debout du côté traité, en fente céphalique ouverte vers le patient, à hauteur du coude.",
      mains: [
        "Main externe : face postérieure du coude, prise à 3 doigts : index sur l'olécrâne, pouce sur l'interligne externe (sous l'épicondyle externe), majeur sur l'interligne interne (sous l'épicondyle interne).",
        "Main interne : saisit l'avant-bras au-dessus du poignet."
      ],
      temps: [
        "Enchaîner des flexions et des extensions du coude.",
        "Accompagner en se déplaçant d'avant en arrière sur ses appuis.",
        "Bien aller chercher l'extension."
      ],
      action: "Mobilisation des articulations huméro-ulnaire et huméro-radiale.",
      pieges: ["Le mouvement vient des appuis : rester mobile d'avant en arrière.", "Insister sur l'extension."],
      repere: "La prise à 3 doigts : l'index sur la pointe du coude (olécrâne), le pouce et le majeur dans les deux interlignes.",
      resume: "DD bord de table, bras hors table ; fente céphalique ; prise à 3 doigts derrière le coude, autre main au-dessus du poignet : flexions-extensions, bien jusqu'en extension.",
      vf: [
        ["Dans la prise à 3 doigts, l'index est sur l'olécrâne.", true, "Le pouce est sur l'interligne externe, le majeur sur l'interligne interne."],
        ["Le membre supérieur reste posé sur la table.", false, "Il est sorti de la table."]
      ]
    },
    {
      id: "co-tr-post", ch: "coude", titre: "Postériorisation de la tête radiale", art: "Radio-ulnaire supérieure", type: "Mobilisation", pos: "dd", groupe: "Tête radiale (radio-ulnaire supérieure)",
      patient: "Décubitus dorsal, bras en supination posé sur la table.",
      praticien: "Debout du côté traité, en dehors du coude, en fente céphalique ouverte vers le patient.",
      mains: [
        "Main interne : saisit l'avant-bras au-dessus du poignet, pouce sur la face dorsale, les autres doigts en avant.",
        "Main externe : son bord ulnaire dans le pli du coude ; la tête du 5e métacarpien (M5) contre la face antérieure de la tête radiale, après avoir récliné les tissus ; le pouce est en arrière."
      ],
      temps: [
        "Partir d'une position d'extension-supination.",
        "Aller vers la flexion-pronation : la main externe se retrouve comprimée dans le pli du coude et appuie sur la face antérieure de la tête radiale, ce qui la pousse en arrière.",
        "Travailler en rythme, mobile sur ses appuis."
      ],
      action: "Postériorisation de la tête radiale : corrige une dysfonction de tête radiale antérieure.",
      pieges: ["S'aider du contre-appui de la table.", "Ne pas dépasser 90° de pronation, sinon on perd la face antérieure de la tête radiale."],
      repere: "Postérioriser, c'est pousser par devant : la main coincée dans le pli du coude chasse la tête radiale vers l'arrière quand le coude se ferme en pronation.",
      resume: "DD bras en supination ; debout en dehors du coude ; M5 contre l'avant de la tête radiale, dans le pli du coude : extension-supination → flexion-pronation (90° au plus), en rythme.",
      vf: [
        ["On part de flexion-pronation pour aller vers l'extension-supination.", false, "C'est l'inverse : extension-supination → flexion-pronation."],
        ["On peut dépasser 90° de pronation pour plus d'efficacité.", false, "Au-delà, on perd le contact sur la face antérieure de la tête radiale."],
        ["Cette technique corrige une tête radiale antérieure.", true, "On la postériorise."]
      ],
      pq: [["Pourquoi ne pas dépasser 90° de pronation ?", "Pour garder le contact sur la face antérieure de la tête radiale."]]
    },
    {
      id: "co-tr-ant", ch: "coude", titre: "Antériorisation de la tête radiale", art: "Radio-ulnaire supérieure", type: "Mobilisation", pos: "dd", groupe: "Tête radiale (radio-ulnaire supérieure)",
      patient: "Assis ou en décubitus dorsal.",
      praticien: "Debout en légère fente, du côté traité, en dehors du coude.",
      mains: [
        "Main caudale : sa dernière commissure dans la grande commissure du patient, prise pouce-index sur l'extrémité inférieure du radius.",
        "Main céphalique : face postérieure du coude, prise à 3 doigts : index sur l'olécrâne, pouce sur la face postérieure de la tête radiale, majeur sur l'épicondyle interne."
      ],
      temps: [
        "Partir d'une position de flexion-supination.",
        "Aller vers l'extension-pronation ; pendant l'extension, le pouce appuie sur la tête radiale pour l'antérioriser.",
        "En fin d'extension, ajouter une petite inclinaison ulnaire du poignet avec la main caudale.",
        "Travail rythmique."
      ],
      action: "Antériorisation de la tête radiale : corrige une dysfonction de tête radiale postérieure.",
      pieges: ["Pas d'hyperextension du coude en fin de mouvement : faire butée avec sa crête iliaque."],
      repere: "Le pouce placé derrière la tête radiale la pousse vers l'avant quand le coude s'ouvre en pronation.",
      resume: "Assis ou DD ; debout en dehors du coude ; prise à 3 doigts derrière le coude (pouce derrière la tête radiale), autre main au radius distal : flexion-supination → extension-pronation + inclinaison ulnaire, sans hyperextension.",
      vf: [
        ["Cette technique corrige une tête radiale postérieure.", true, "On l'antériorise."],
        ["Le pouce de la main céphalique est placé devant la tête radiale.", false, "Il est sur sa face postérieure, pour la pousser en avant."],
        ["La crête iliaque du praticien peut servir de butée contre l'hyperextension.", true, "Le coude ne doit pas partir en hyperextension en fin de mouvement."]
      ],
      pq: [["Comment éviter l'hyperextension du coude en fin de mouvement ?", "En faisant butée avec sa crête iliaque."]]
    },
    {
      id: "co-mio", ch: "coude", titre: "Membrane interosseuse", art: "Membrane interosseuse de l'avant-bras", type: "Étirement", pos: "dd", groupe: "Membrane interosseuse",
      patient: "Décubitus dorsal, bras allongé en supination sur la table.",
      praticien: "Debout du côté traité, en fente céphalique ouverte vers le patient, à l'aplomb du poignet et en dehors de celui-ci.",
      mains: [
        "Les deux mains à l'extrémité inférieure de l'avant-bras : main externe sur le radius, main interne sur l'ulna.",
        "Éminences thénar et pouces placés dans la longueur, sur la face antérieure des deux os.",
        "Les autres doigts en arrière, dans l'espace interosseux, pointés vers le plafond."
      ],
      temps: [
        "Supination des deux mains et pression vers la table, pour écarter les deux os et étirer la membrane.",
        "Tenir jusqu'à sentir un relâchement.",
        "Recommencer quelques centimètres plus haut, et ainsi de suite sur les deux tiers inférieurs de l'avant-bras."
      ],
      action: "Étirement de la membrane interosseuse de l'avant-bras.",
      pieges: ["Utiliser le poids du corps (coudes tendus) et le contre-appui de la table.", "Attention aux ongles, à la face postérieure de l'avant-bras."],
      repere: "Les pouces écartent le radius et l'ulna par devant pendant que les doigts tiennent par derrière.",
      resume: "DD bras en supination ; fente céphalique à l'aplomb du poignet ; pouces et thénars devant radius et ulna, doigts derrière : supination des mains + pression vers la table, tenir jusqu'au relâchement, remonter (deux tiers inférieurs).",
      vf: [
        ["On traite tout l'avant-bras, jusqu'au coude.", false, "Les deux tiers inférieurs de l'avant-bras."],
        ["Les coudes du praticien restent tendus.", true, "On travaille avec le poids du corps."]
      ]
    },

    /* ---------------- Poignet et main ---------------- */
    {
      id: "po-rui", ch: "poignet", titre: "Radio-ulnaire inférieure : glissements antéropostérieurs", art: "Radio-ulnaire inférieure", type: "Mobilisation", pos: "dd", groupe: "Radio-ulnaire inférieure",
      patient: "Assis, ou mieux en décubitus dorsal, avant-bras en pronation sur la table (l'appui aide à fixer l'un des deux os).",
      praticien: "Debout du côté traité, en fente céphalique, à hauteur du poignet.",
      mains: [
        "Main externe : prise en gâchette (pouce-index) sur l'extrémité inférieure de l'ulna, au-dessus de la styloïde.",
        "Main interne : même prise sur l'extrémité inférieure du radius.",
        "Pouces en arrière, index en avant."
      ],
      temps: [
        "Écarter légèrement les deux os pour les mettre en tension.",
        "Fixer un os et faire glisser l'autre d'avant en arrière, puis inverser.",
        "Finir par des cisaillements : les deux os bougent l'un par rapport à l'autre, toujours d'avant en arrière."
      ],
      action: "Mobilisation de l'articulation radio-ulnaire inférieure.",
      pieges: ["En décubitus dorsal, s'aider du contre-appui de la table."],
      repere: "Deux gâchettes, un os chacune : on fixe l'un, on fait glisser l'autre, puis on cisaille.",
      resume: "DD (ou assis), avant-bras en pronation sur la table ; gâchettes sur l'ulna et le radius distaux, pouces derrière : mise en tension, glissements AP d'un os sur l'autre, puis cisaillements.",
      vf: [["Les pouces sont en avant, les index en arrière.", false, "Pouces en arrière (postérieurs), index en avant."]]
    },
    {
      id: "po-rc-glis", ch: "poignet", titre: "Radio-carpienne : glissements de la 1re rangée", art: "Radio-carpienne", type: "Mobilisation", pos: "dd", groupe: "Radio-carpienne et médio-carpienne",
      patient: "Assis ou en décubitus dorsal, avant-bras en pronation.",
      praticien: "Debout du côté traité, en légère fente, à hauteur du poignet.",
      mains: [
        "Main céphalique : sa grande commissure à l'extrémité inférieure de l'avant-bras, au-dessus des styloïdes ; prise par le dedans, pouce en arrière, index en avant.",
        "Main caudale : en miroir, sur la première rangée du carpe.",
        "Les deux mains sont en contact."
      ],
      temps: [
        "La main céphalique fixe le radius et l'ulna, en prenant appui sur son abdomen ou son EIAS.",
        "La main caudale fait glisser la première rangée d'avant en arrière, en cisaillement."
      ],
      action: "Mobilisation globale de l'articulation radio-carpienne.",
      pieges: ["Bien fixer l'avant-bras (appui sur l'abdomen ou l'EIAS)."],
      repere: "La main du haut fait l'étau sur l'avant-bras, la main du bas fait coulisser le carpe.",
      resume: "Assis ou DD, pronation ; mains en miroir et en contact : la céphalique au-dessus des styloïdes fixe (appui abdomen/EIAS), la caudale sur la 1re rangée fait des glissements AP en cisaillement."
    },
    {
      id: "po-rc-circ", ch: "poignet", titre: "Radio-carpienne : circumductions de la 1re rangée", art: "Radio-carpienne et intercarpiennes", type: "Mobilisation", pos: "dd", groupe: "Radio-carpienne et médio-carpienne",
      patient: "Assis, ou mieux en décubitus dorsal, avant-bras en pronation.",
      praticien: "Debout du côté traité, en légère fente, à hauteur du poignet.",
      mains: [
        "Les deux mains prennent la première rangée du carpe en pouce-index.",
        "Pouces répartis au mieux sur la face dorsale des os de la rangée.",
        "Index fléchis, placés en travers de la face palmaire de ces os.",
        "Ne pas déborder de la rangée proximale."
      ],
      temps: [
        "Légère traction sur la première rangée (plus facile en décubitus dorsal qu'en position assise).",
        "Puis circumductions internes et externes, en insistant sur la flexion-extension."
      ],
      action: "Mobilisation globale de la première rangée du carpe et de ses os ; action sur les articulations radio-carpienne et intercarpiennes.",
      pieges: ["Rester sur la rangée proximale.", "Insister sur les paramètres de flexion-extension."],
      resume: "DD (ou assis), pronation ; deux prises pouce-index sur la 1re rangée (pouces dorsaux, index palmaires en travers) : légère traction, puis circumductions, surtout en flexion-extension.",
      vf: [["Le décubitus dorsal facilite la traction par rapport à la position assise.", true, "D'où « idéalement en décubitus dorsal »."]]
    },
    {
      id: "po-mc-glis", ch: "poignet", titre: "Médio-carpienne : glissements de la 2e rangée", art: "Médio-carpienne", type: "Mobilisation", pos: "dd", groupe: "Radio-carpienne et médio-carpienne",
      patient: "Comme pour la première rangée : assis ou en décubitus dorsal, avant-bras en pronation.",
      praticien: "Debout du côté traité, en légère fente, à hauteur du poignet.",
      mains: [
        "Même placement que pour la première rangée, décalé d'un cran : la main céphalique fixe la rangée proximale.",
        "La main caudale tient la rangée distale."
      ],
      temps: ["Mêmes principes et mêmes paramètres que pour la première rangée : la main caudale fait glisser la deuxième rangée d'avant en arrière, en cisaillement."],
      action: "Mobilisation de l'articulation médio-carpienne.",
      resume: "Comme la 1re rangée, un cran plus bas : la main céphalique fixe la rangée proximale, la caudale fait glisser la rangée distale (AP, en cisaillement)."
    },
    {
      id: "po-mc-circ", ch: "poignet", titre: "Médio-carpienne : circumductions de la 2e rangée", art: "Médio-carpienne", type: "Mobilisation", pos: "dd", groupe: "Radio-carpienne et médio-carpienne",
      patient: "Comme pour la première rangée : assis ou en décubitus dorsal, avant-bras en pronation.",
      praticien: "Debout du côté traité, en légère fente, à hauteur du poignet.",
      mains: ["Même prise pouce-index que pour la première rangée, mais sur la rangée distale."],
      temps: ["Mêmes principes : légère traction, puis circumductions internes et externes en insistant sur la flexion-extension."],
      action: "Mobilisation de la deuxième rangée du carpe et de l'articulation médio-carpienne.",
      resume: "Comme la 1re rangée en circumductions, mais les prises sont sur la rangée distale."
    },
    {
      id: "po-carpe-compr", ch: "poignet", titre: "Carpe en compression et circumductions (« bras de fer »)", art: "Carpe (technique globale)", type: "Technique globale", pos: "chaise", groupe: "Carpe : techniques globales",
      patient: "Assis sur une chaise, face à la table ; coude du côté traité fléchi et posé sur la table, comme pour un bras de fer.",
      praticien: "Assis sur une chaise, face à la table et au patient.",
      mains: [
        "Les deux coudes du praticien, fléchis, en appui sur la table.",
        "Éminences thénar placées d'avant en arrière sur le carpe, pour enserrer les deux rangées, sans déborder sur les métacarpes.",
        "Les autres doigts entrelacés (pas les pouces)."
      ],
      temps: [
        "Resserrer les mains : les éminences thénar se rapprochent et compriment le carpe d'avant en arrière.",
        "Sans perdre la compression, décrire des mouvements en lemniscate (en 8)."
      ],
      action: "Mobilisation globale du carpe.",
      variante: "Patient en décubitus dorsal, coude fléchi en appui sur la table ; praticien debout du côté traité, en fente, au niveau du poignet ; même prise, sans poser les coudes sur la table.",
      pieges: ["Ne pas déborder sur les métacarpes.", "Garder la compression pendant les huit."],
      repere: "Un bras de fer où les mains du praticien serrent le carpe et dessinent des 8.",
      resume: "Assis face à face, coudes sur la table (bras de fer) ; thénars devant et derrière le carpe, doigts entrelacés sauf les pouces : compression AP, puis lemniscates (en 8).",
      vf: [
        ["Les pouces sont entrelacés avec les autres doigts.", false, "Tous les doigts sauf les pouces."],
        ["La lemniscate est un mouvement en 8.", true, "Réalisée sans perdre la compression du carpe."]
      ]
    },
    {
      id: "po-carpe-ouv", ch: "poignet", titre: "Carpe en ouverture (canal carpien)", art: "Carpe (technique globale)", type: "Technique globale", pos: "dd", groupe: "Carpe : techniques globales",
      patient: "Assis ou en décubitus dorsal, avant-bras en supination.",
      praticien: "Debout du côté traité, en légère fente, à hauteur du poignet.",
      mains: [
        "Main externe : sa dernière commissure dans la première commissure de la main du patient.",
        "Main interne : en miroir, dans la dernière commissure de la main du patient.",
        "Pouces sur la face palmaire du carpe, aux bords interne et externe du canal carpien.",
        "Index sur la face dorsale du carpe."
      ],
      temps: [
        "Supination des deux mains tout en écartant les pouces : on ouvre le canal carpien par l'avant.",
        "Les index servent de point d'appui en arrière."
      ],
      action: "Ouverture du canal carpien.",
      variante: "Si la position est douloureuse, même technique sans glisser ses commissures dans celles du patient (au prix d'une technique moins puissante).",
      repere: "Les pouces écartent les bords du canal carpien, les index tiennent le dos du carpe.",
      resume: "Assis ou DD, supination ; commissures du praticien dans celles du patient ; pouces aux bords du canal carpien, index dorsaux : supination des mains en écartant les pouces.",
      vf: [
        ["L'avant-bras du patient est en pronation.", false, "En supination : on travaille sur la face palmaire du carpe."],
        ["Les index servent de point d'appui postérieur.", true, "Ils sont sur la face dorsale du carpe."]
      ]
    },
    {
      id: "po-tm", ch: "poignet", titre: "Trapézo-métacarpienne", art: "Trapézo-métacarpienne", type: "Mobilisation", pos: "dd", groupe: "Main et doigts",
      patient: "Assis ou en décubitus dorsal, avant-bras en position neutre de prono-supination.",
      praticien: "Debout du côté traité, en légère fente, à hauteur du poignet.",
      mains: [
        "Main céphalique : prise pouce-index sur le trapèze, d'avant en arrière.",
        "Main caudale : prise en gâchette sur M1, pouce dans la longueur.",
        "Index côté palmaire, pouces côté dorsal, de part et d'autre de l'interligne, presque en contact."
      ],
      temps: [
        "Plaquer la face dorsale de la main du patient contre son abdomen ou son EIAS, pour mieux fixer le trapèze.",
        "Traction dans l'axe du premier métacarpien.",
        "Puis circumductions internes et externes."
      ],
      action: "Mobilisation et décompression de l'articulation trapézo-métacarpienne.",
      resume: "Assis ou DD, prono-supination neutre ; trapèze en pouce-index, M1 en gâchette, pouces qui se touchent presque sur l'interligne ; main plaquée sur l'abdomen ou l'EIAS : traction de M1, puis circumductions.",
      vf: [["L'avant-bras est en pronation complète.", false, "En position neutre de prono-supination."]]
    },
    {
      id: "po-meta", ch: "poignet", titre: "Métacarpes en « touches de piano »", art: "Carpo-métacarpiennes et intermétacarpiennes", type: "Mobilisation", pos: "dd", groupe: "Main et doigts",
      patient: "Assis ou en décubitus dorsal, avant-bras en pronation.",
      praticien: "Face au patient, debout du côté traité, en légère fente, à hauteur de la main.",
      mains: [
        "Les deux mains sur deux métacarpes voisins (le premier métacarpien n'est pas concerné).",
        "Prise en gâchette sur la moitié distale des métacarpes.",
        "Index fléchis côté palmaire, pouces côté dorsal, dans la longueur."
      ],
      temps: [
        "Fixer un métacarpe et mobiliser son voisin en flexion-extension (touches de piano).",
        "Inverser.",
        "Finir par un cisaillement."
      ],
      action: "Mobilisation des articulations carpo-métacarpiennes et intermétacarpiennes.",
      repere: "Des touches de piano : une touche tenue, la voisine qui s'enfonce et remonte.",
      resume: "Assis ou DD, pronation ; gâchettes sur deux métacarpes voisins (pas M1), moitié distale : l'un fixé, l'autre en flexion-extension, inverser, puis cisaillement.",
      vf: [["Cette technique mobilise aussi le premier métacarpien.", false, "Le premier métacarpien n'est pas concerné : il a sa propre technique (trapézo-métacarpienne)."]]
    },
    {
      id: "po-doigts", ch: "poignet", titre: "Doigts : MCP, IPP et IPD", art: "Métacarpo-phalangiennes et interphalangiennes", type: "Mobilisation", pos: "dd", groupe: "Main et doigts",
      patient: "Assis ou en décubitus dorsal, avant-bras en pronation.",
      praticien: "Debout du côté traité, en légère fente, en dedans ou en dehors de la main selon l'articulation à mobiliser (latérale ou médiale), là où c'est le plus pratique.",
      mains: [
        "Main céphalique : prise en gâchette d'avant en arrière sur l'os proximal, au plus près de l'interligne.",
        "Main caudale : même prise sur l'os distal, d'avant en arrière ou latéro-médiale selon le mouvement voulu."
      ],
      temps: [
        "Plaquer la main du patient contre son abdomen ou son EIAS, pour mieux fixer l'os proximal.",
        "Mobiliser l'os distal : tractions-compressions, rotations, translations antéropostérieures ou latéro-médiales."
      ],
      action: "Mobilisation des articulations MCP, IPP et IPD.",
      resume: "Assis ou DD, pronation ; gâchette sur l'os proximal (fixé, main plaquée sur l'abdomen ou l'EIAS) et sur l'os distal : tractions-compressions, rotations, translations AP ou latéro-médiales."
    },

    /* ---------------- Thorax et rachis dorsal ---------------- */
    {
      id: "th-rolling", ch: "thorax", titre: "Rolling dorsal en procubitus", art: "Rachis thoracique", type: "Mobilisation", pos: "pv", groupe: "En procubitus",
      patient: "Procubitus, au milieu de la table, pieds dépassant de la table.",
      praticien: "Debout à hauteur de la région lombaire, en légère fente vers la table.",
      mains: [
        "Main caudale : posée en travers sur le sacrum.",
        "Main céphalique : à plat, en travers sur le rachis dorsal ; pouce sur l'épineuse de T12, du côté du praticien."
      ],
      temps: [
        "Balancer le sacrum en rythme (balancier) ; garder ce rythme pendant toute la technique.",
        "Le pouce accompagne T12 pour l'articuler, au même rythme que la main caudale.",
        "Remonter étage par étage jusqu'à T1 : la technique est à levier inférieur, donc toujours de bas en haut.",
        "Faire les deux côtés ; souvent enchaîné après un rolling lombaire."
      ],
      action: "Mobilisation vertébrale spécifique, relâchement global de la région thoracique, détente du patient, diagnostic de la mobilité vertébrale.",
      pieges: ["Toujours de bas en haut (levier inférieur).", "Pour les étages hauts, la main caudale peut monter du sacrum vers la région thoraco-lombaire."],
      repere: "On berce par le bassin : la main du bas donne le rythme, le pouce du haut remonte les épineuses de T12 à T1.",
      resume: "Procubitus, pieds hors table ; debout à hauteur des lombaires ; main caudale en travers du sacrum (balancier), pouce sur l'épineuse de T12 : rythme synchrone, de T12 à T1, des deux côtés.",
      vf: [
        ["On mobilise de T1 vers T12.", false, "De bas en haut (T12 → T1) : la technique est à levier inférieur."],
        ["La main caudale peut se rapprocher de la région thoraco-lombaire pour les étages hauts.", true, "Elle quitte alors le sacrum pour faciliter la mobilisation."],
        ["Le rolling dorsal sert aussi au diagnostic de la mobilité vertébrale.", true, "En plus de mobiliser et de détendre."]
      ],
      pq: [["Pourquoi mobiliser de bas en haut ?", "Parce que la technique est à levier inférieur : le mouvement part du bassin."]]
    },
    {
      id: "th-ms-mob", ch: "thorax", titre: "Rachis dorsal via le membre supérieur (procubitus)", art: "Rachis thoracique, de T1 à T9 environ", type: "Mobilisation", pos: "pv", groupe: "En procubitus",
      patient: "Procubitus, au bord de la table pour laisser l'épaule libre, pieds dépassant de la table.",
      praticien: "Debout du côté traité, plaqué contre le tronc du patient, en fente avant prononcée ouverte vers l'intérieur. Il place l'épaule du patient à 90° d'abduction, bras dans le plan de la table, coude à 90° de flexion, avant-bras pendant.",
      mains: [
        "Main externe : à cheval sur la tête humérale et l'acromion ; l'avant-bras s'est d'abord glissé en berceau sous le bras du patient.",
        "Main interne : sur T1, pouce contre l'épineuse, sur sa face externe du côté du praticien."
      ],
      temps: [
        "Avec son corps, faire des circumductions uniquement postérieures de l'épaule, au-delà de la barrière motrice, pour mobiliser le rachis dorsal.",
        "Le pouce accompagne le mouvement, d'abord sur T1, puis descend jusqu'à T9 environ.",
        "Garder le bras du patient dans le plan de la table."
      ],
      action: "Mobilisation des vertèbres thoraciques.",
      pieges: ["Circumductions postérieures seulement.", "Le bras reste dans le plan de la table.", "Le mouvement vient du corps du praticien."],
      repere: "Même installation pour trois techniques (rachis, paravertébraux, trapèze) : seule la main interne change de place.",
      resume: "Procubitus bord de table, épaule à 90°/90°, avant-bras pendant ; debout plaqué au tronc, fente avant ; avant-bras en berceau, main sur tête humérale et acromion, pouce sur l'épineuse de T1 : circumductions postérieures, de T1 à T9.",
      vf: [
        ["On descend de T1 jusqu'à T12.", false, "Jusqu'à T9 environ."],
        ["Les circumductions de l'épaule sont uniquement postérieures.", true, "Et elles dépassent la barrière motrice pour mobiliser le rachis."]
      ]
    },
    {
      id: "th-paravert", ch: "thorax", titre: "Étirement des paravertébraux controlatéraux via le membre supérieur", art: "Muscles paravertébraux thoraciques", type: "Étirement", pos: "pv", groupe: "En procubitus",
      patient: "Procubitus, au bord de la table pour laisser l'épaule libre, pieds dépassant de la table.",
      praticien: "Même installation que la mobilisation du rachis via le membre supérieur : plaqué au tronc, fente avant prononcée ouverte vers l'intérieur, épaule du patient à 90° d'abduction, coude à 90°, avant-bras pendant.",
      mains: [
        "Main externe : à cheval sur la tête humérale et l'acromion, avant-bras en berceau sous le bras.",
        "Main interne : sur les paravertébraux dorsaux du côté opposé au praticien, éminence thénar en dedans de la masse musculaire."
      ],
      temps: [
        "Circumductions uniquement postérieures de l'épaule, au-delà de la barrière motrice, pour mobiliser le thorax.",
        "Ajouter une traction vers l'extérieur par la prise sur le bras, pendant que la main interne repousse la masse musculaire en sens inverse : on étire.",
        "Travailler de haut en bas, la main interne descendant peu à peu.",
        "Garder le bras dans le plan de la table."
      ],
      action: "Étirement des muscles paravertébraux thoraciques.",
      pieges: ["Ce sont les paravertébraux du côté opposé au praticien.", "De haut en bas."],
      resume: "Même installation (90°/90°, avant-bras en berceau) ; thénar en dedans des paravertébraux controlatéraux : circumductions postérieures + traction du bras vers l'extérieur, la main repousse les muscles en sens inverse ; de haut en bas.",
      vf: [
        ["On étire les paravertébraux du côté du praticien.", false, "Ceux du côté opposé (controlatéraux)."],
        ["La mobilisation se fait de haut en bas.", true, "La main interne glisse peu à peu vers le bas."]
      ]
    },
    {
      id: "th-trapeze", ch: "thorax", titre: "Étirement du trapèze supérieur en procubitus", art: "Trapèze, faisceau supérieur", type: "Étirement", pos: "pv", groupe: "En procubitus",
      patient: "Procubitus, au bord de la table pour laisser l'épaule libre, pieds dépassant ; tête tournée de préférence du côté opposé au praticien.",
      praticien: "Même installation : plaqué au tronc, fente avant prononcée ouverte vers l'intérieur, épaule du patient à 90° d'abduction, coude à 90°, avant-bras pendant.",
      mains: [
        "Main externe : à cheval sur la tête humérale et l'acromion, avant-bras en berceau sous le bras.",
        "Main interne : empaume le faisceau supérieur du trapèze, talon de la main en arrière, doigts en avant."
      ],
      temps: [
        "Circumductions uniquement postérieures de l'épaule pour mobiliser la ceinture scapulaire.",
        "La main interne s'y oppose en repoussant la masse musculaire vers le haut et vers l'avant, en rythme, en respectant les tissus.",
        "Ce couple de forces étire le muscle.",
        "Garder le bras dans le plan de la table."
      ],
      action: "Étirement du faisceau supérieur du trapèze.",
      pieges: ["Respecter les tissus : rythme, sans brutalité."],
      resume: "Même installation, tête tournée à l'opposé ; main interne qui empaume le trapèze supérieur (talon derrière, doigts devant) : circumductions postérieures, la main repousse le muscle vers le haut et l'avant.",
      vf: [
        ["La tête du patient est tournée de préférence vers le praticien.", false, "De préférence du côté opposé au praticien."],
        ["La main interne repousse le trapèze vers le haut et vers l'avant.", true, "Elle s'oppose aux circumductions : ce couple de forces étire le muscle."]
      ]
    },
    {
      id: "th-ext", ch: "thorax", titre: "Rachis dorsal en extension, procubitus", art: "Rachis thoracique, de T1 à T9 environ", type: "Mobilisation", pos: "pv", groupe: "En procubitus",
      patient: "Procubitus, centré sur la table ; il tient ses coudes, sort les avant-bras de la table et pose le front dessus.",
      praticien: "Debout à la tête du patient, décalé d'un côté, en fente caudale. Son avant-bras céphalique saisit les avant-bras du patient et les repose sur sa cuisse céphalique.",
      mains: [
        "Main céphalique : maintient les avant-bras du patient sur la cuisse céphalique du praticien.",
        "Main caudale : talon de la main sur l'épineuse de T2, doigts dirigés vers les pieds."
      ],
      temps: [
        "Se redresser sur son membre inférieur céphalique : le rachis dorsal part en extension.",
        "En même temps, appuyer sur T2 vers l'avant et vers le bas (antéro-caudal) pour articuler T1, en rythme.",
        "Descendre étage par étage jusqu'à T9 environ.",
        "Uniquement en extension."
      ],
      action: "Mobilisation du rachis dorsal en extension, idéale contre les hypercyphoses.",
      pieges: ["Technique physique mais puissante : utiliser le corps et les appuis au sol.", "Les avant-bras du patient restent toujours posés sur la cuisse céphalique du praticien."],
      repere: "La cuisse du praticien sert de support : en se redressant, il soulève le haut du tronc pendant que le talon de la main appuie sur les épineuses.",
      resume: "Procubitus centré, front sur les avant-bras sortis de la table ; debout à la tête, décalé, fente caudale, avant-bras du patient sur votre cuisse ; talon de la main sur T2 : se redresser (extension) + pression antéro-caudale, de T1 à T9.",
      vf: [
        ["La technique se fait en flexion et en extension.", false, "Uniquement en extension."],
        ["Pour articuler T1, on appuie sur l'épineuse de T2.", true, "Pression antéro-caudale sur T2."],
        ["Elle est indiquée contre les hypercyphoses.", true, "Elle travaille le rachis dorsal en extension."]
      ]
    },
    {
      id: "th-assis", ch: "thorax", titre: "Rachis dorsal assis : inclinaisons et rotations", art: "Rachis thoracique", type: "Mobilisation", pos: "assis", groupe: "Assis",
      patient: "Assis en fond de table, mains sur les épaules, coudes superposés.",
      praticien: "Debout derrière le patient, décalé d'un côté, genou externe posé sur la table contre le bassin du patient, l'autre pied au sol ; assez proche pour que le patient puisse s'appuyer sur lui, ce qui est indispensable pour contrôler le mouvement.",
      mains: [
        "Main externe : saisit l'épaule opposée du patient, l'avant-bras glissé entre ses coudes (ou sous les deux coudes).",
        "Main interne : sur T12, éminence hypothénar contre la transverse du côté opposé au praticien."
      ],
      temps: [
        "Le patient se redresse, puis s'appuie latéralement contre le praticien pour relâcher ses muscles spinaux.",
        "Extension : soulever les coudes du patient avec l'avant-bras externe.",
        "Inclinaison du côté du praticien : laisser venir le patient vers soi.",
        "Rotation du côté du praticien : avancer la transverse opposée avec l'appui de la main interne.",
        "Retour à la position neutre ; enchaîner ces temps pour obtenir une circumduction.",
        "Une fois T12 assez mobilisée, remonter d'un étage, et ainsi de suite."
      ],
      action: "Mobilisations globales du rachis dorsal.",
      variante: "Praticien assis sur la table, un pied au sol, toujours plaqué contre le patient.",
      pieges: ["Le patient doit pouvoir s'appuyer contre le praticien : indispensable pour contrôler le mouvement.", "Respecter l'ordre : extension, inclinaison, rotation, retour au neutre."],
      repere: "E, I, R, N : Extension, Inclinaison vers soi, Rotation vers soi, Neutre ; puis on monte d'un étage.",
      resume: "Assis fond de table, mains sur les épaules, coudes superposés ; derrière, genou sur la table, patient appuyé contre vous ; avant-bras entre ses coudes, hypothénar sur la transverse opposée de T12 : extension, inclinaison et rotation vers vous, neutre ; puis l'étage au-dessus.",
      vf: [
        ["L'inclinaison se fait du côté opposé au praticien.", false, "Du côté du praticien : il laisse venir le patient vers lui."],
        ["L'éminence hypothénar est sur la transverse du côté opposé au praticien.", true, "C'est elle qui avance pour donner la rotation."],
        ["On commence à T12, puis on remonte.", true, "Étage par étage, vers le haut."]
      ],
      pq: [["Pourquoi le patient doit-il s'appuyer contre le praticien ?", "Pour relâcher ses muscles spinaux et permettre au praticien de contrôler le mouvement."]]
    }
  ]
};
