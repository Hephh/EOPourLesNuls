/* ======================= LISTE DES OUTILS =======================
   Une entrée par outil. C'est le seul endroit à modifier pour qu'un
   outil apparaisse sur l'accueil, la recherche et le profil.
   - id      : nom du fichier sans « .html » (clé des scores et favoris)
   - annee   : "P1" … "P5" (l'année dont la page l'affiche)
   - matiere : même orthographe pour tous les outils d'une matière
   - fichier : chemin relatif depuis l'accueil
   - icone (facultatif) : icône de l'outil (icones-matieres.js), sinon celle de sa matière ; emoji : seulement si l'admin en choisit un autre
   - categories (facultatif) : [id, nom] des catégories internes de l'outil,
     que l'admin peut masquer depuis Admin ▸ Organisation
   - lienCategorie (facultatif) : fin d'adresse qui ouvre une catégorie (suivie de son id)
   - chapitresTog (facultatif) : année des chapitres de T.O.G. listés sous l'outil (CHAPITRES_TOG)
   - agenda (facultatif) : cours du calendrier liés à l'outil (bouton « Réviser » de la fiche d'un cours), expressions sur le texte sans
     accents ni majuscules : matiere = nom dans HyperPlanning, note = contenu de la séance (prioritaire : « Duodénum pratique »)
   - beta (facultatif) : outil en validation, visible seulement sur la version bêta
   - prive (facultatif) : outil privé, visible seulement par l'administrateur (site et bêta) ;
     « Pas encore ouvert » pour les autres comptes, absent de l'accueil, de la recherche et des révisions */
export const OUTILS = [
  {
    id: "qcm-hemato-exemple",
    icone: "goutte",
    titre: "QCM Hématologie — exemple",
    annee: "P1",
    matiere: "Hématologie",
    type: "QCM · 7 questions",
    description: "Réponses multiples, correction expliquée, erreurs à refaire.",
    fichier: "outils/qcm-hemato-exemple.html",
    emoji: "🩸",
    prive: true
  },
  {
    id: "hematologie",
    titre: "Hématologie",
    annee: "P1",
    matiere: "Hématologie",
    type: "Fiches, cas cliniques, 203 questions",
    description: "Programme du contrôle continu : dix fiches illustrées, cas cliniques (tableau, cartes réflexes, rappel actif), QCM et choix unique, examen blanc, cartes et lexique.",
    fichier: "outils/hematologie.html",
    onglets: [["resume", "Résumé"], ["fiches", "Fiches"], ["cas", "Cas"], ["qcm", "QCM"], ["cartes", "Cartes"], ["lexique", "Lexique"]],
    emoji: "🩸",
    agenda: { matiere: "hemato", note: "hemato" },
    categories: [["plasma", "Plasma"], ["proprietes", "Propriétés et usages"], ["plasmapherese", "Plasmaphérèse"], ["hematopoiese", "Hématopoïèse"], ["globule-rouge", "Globule rouge"], ["anemies", "Anémies et transfusion"], ["dons", "Produits sanguins et don"], ["leucocytes", "Leucocytes"], ["hemostase", "Hémostase"], ["organes", "Organes et clinique"]],
    lienCategorie: "#fiches/"
  },
  {
    id: "anat-snc",
    titre: "Anatomie du SNC",
    annee: "P1",
    matiere: "Anatomie",
    type: "CC blanc, schémas, jeux, 218 questions",
    description: "Préparation du CC : résumé du cours, sujets corrigés et sujets inédits en 30 minutes, dix-huit schémas à légender (dont ceux du cours, trois niveaux), nerfs crâniens en jeux, fiches, QCM, cartes et lexique.",
    fichier: "outils/anat-snc.html",
    onglets: [["resume", "Résumé"], ["fiches", "Fiches"], ["annales", "Annales"], ["qcm", "QCM"], ["jeux", "Jeux"], ["cartes", "Cartes"], ["lexique", "Lexique"]],
    emoji: "🧠",
    agenda: { matiere: "anat\\w*\\.? ?(du )?snc" },
    categories: [["bases", "Organisation du système nerveux"], ["embryo", "Embryologie du SNC"], ["enveloppes", "Crâne, méninges et moelle épinière"], ["cerveau", "Cerveau : faces et sillons"], ["lobes", "Lobes et aires corticales"], ["diencephale", "Diencéphale et troisième ventricule"], ["noyaux", "Substance blanche et noyaux gris"], ["tronc", "Tronc cérébral, cervelet et ventricules"], ["nerfs", "Nerfs crâniens"]],
    lienCategorie: "#fiches/"
  },
  {
    id: "me-revision",
    titre: "Révision M.E.",
    annee: "P2",
    matiere: "M.E.",
    type: "Fiche, cartes, 61 QCM",
    description: "Coude, épaule, poignet-main, rachis thoracique et côtes : fiche en blocs, cartes et QCM d'annales, avec un parcours guidé.",
    fichier: "outils/me-revision.html",
    onglets: [["parcours", "Parcours"], ["fiche", "Fiche"], ["cartes", "Cartes"], ["qcm", "QCM"], ["lexique", "Lexique"]],
    emoji: "🦴",
    agenda: { matiere: "^m\\.? ?e\\.?$|modeles? explicatif" },
    categories: [["coude", "Coude"], ["epaule", "Épaule"], ["poignet", "Poignet-main"], ["thorax", "Rachis thoracique"], ["cotes", "Côtes"], ["bases", "Bases d'arthrologie"]],
    lienCategorie: "#cat-"
  },
  {
    id: "physio-sn",
    titre: "Physiologie du SN",
    annee: "P2",
    matiere: "Physiologie",
    type: "Annales, fiches, 164 questions",
    description: "Préparation du partiel : 15 questions d'annales avec réponses modèles et sujet complet noté, fiches illustrées (potentiel d'action, synapse, moelle, réflexes), QCM, cartes et lexique.",
    fichier: "outils/physio-sn.html",
    onglets: [["resume", "Résumé"], ["fiches", "Fiches"], ["annales", "Annales"], ["qcm", "QCM"], ["cartes", "Cartes"], ["lexique", "Lexique"]],
    emoji: "🧠",
    agenda: { matiere: "physio\\w*\\.? ?(du )?sn\\b|systeme nerveux" },
    categories: [["organisation", "Organisation du système nerveux"], ["cellules", "Neurones et gliocytes"], ["signaux", "Signaux électriques du neurone"], ["synapse", "Synapses et neurotransmetteurs"], ["moelle", "Moelle épinière et nerfs spinaux"], ["reflexes", "Réflexes et arcs réflexes"], ["encephale", "Encéphale"]],
    lienCategorie: "#fiches/"
  },
  {
    id: "physio-endoc",
    titre: "Endocrinien, urinaire, reproduction",
    annee: "P2",
    matiere: "Physiologie endocrinienne",
    type: "45 annales, fiches, jeux, 286 questions",
    description: "Préparation de l'examen : 45 questions d'annales avec réponses rédigées, sujet blanc, fiches courtes (hormones, rein, miction, appareils génitaux, cycle), 19 schémas à légender, onze jeux, QCM, cartes et lexique.",
    fichier: "outils/physio-endoc.html",
    onglets: [["resume", "Résumé"], ["fiches", "Fiches"], ["annales", "Annales"], ["qcm", "QCM"], ["jeux", "Jeux"], ["cartes", "Cartes"], ["lexique", "Lexique"]],
    emoji: "🧪",
    agenda: { matiere: "physio.*(endoc|\\buri|\\buro|genit|reprod|mascu|femi)|endocrin" },
    categories: [["hormones", "Hormones : définition et classes"], ["action", "Mode d'action et régulation des hormones"], ["glandes", "Hypothalamus, hypophyse et glandes"], ["rein", "Rein : anatomie et vascularisation"], ["nephron", "Néphron et formation de l'urine"], ["fonctions", "Fonctions du rein, aldostérone et ADH"], ["miction", "Urine et miction"], ["masculin", "Appareil génital masculin"], ["spermato", "Spermatogenèse et testostérone"], ["feminin", "Ovaires, trompes et utérus"], ["ovogenese", "Ovogenèse, fécondation et nidation"], ["cycle", "Cycle de reproduction"]],
    lienCategorie: "#fiches/"
  },
  {
    id: "biophysique",
    titre: "Biophysique",
    annee: "P2",
    matiere: "Biophysique",
    type: "P1 et P2, 163 QCM, examen blanc",
    description: "Questions du partiel : P2 (énergie, travail et puissance ; ondes ; chaleur) et sujet de P1, révisables ensemble ou séparément. QCM corrigés, examen blanc, tableaux à connaître, questions à rédiger et cartes.",
    fichier: "outils/biophysique.html",
    onglets: [["resume", "Résumé"], ["annales", "Annales"], ["qcm", "QCM"], ["cartes", "Cartes"], ["lexique", "Lexique"]],
    emoji: "⚛️",
    agenda: { matiere: "biophysique" },
    categories: [["energie", "Énergie, travail et puissance (P2)"], ["ondes", "Ondes (P2)"], ["chaleur", "Chaleur (P2)"], ["histoire", "Histoire des sciences (P1)"], ["calcul", "Kit de survie en calcul (P1)"], ["mouvement", "Mouvements, forces et couples (P1)"], ["grandeurs", "Grandeurs fondamentales (P1)"]],
    lienCategorie: "#resume/"
  },
  {
    id: "anat-msq",
    titre: "Anatomie musculo-squelettique",
    annee: "P2",
    matiere: "Anatomie musculo-squelettique",
    type: "Sujets blancs, 94 sujets, 553 questions",
    description: "Préparation de l'examen du S1 : sujets blancs à la disposition de janvier 2027 (rédaction, QCM de 15 propositions, schéma à légender), 94 sujets corrigés, 62 muscles, 39 planches, fiches courtes, onze jeux, cartes et lexique.",
    fichier: "outils/anat-msq.html",
    onglets: [["resume", "Résumé"], ["fiches", "Fiches"], ["annales", "Annales et sujets blancs"], ["qcm", "QCM"], ["jeux", "Jeux"], ["cartes", "Cartes"], ["lexique", "Lexique"]],
    emoji: "💪",
    agenda: { matiere: "anat.*(msq|muscul|squelet|membre|sup\\b|rachis|thorax)|myologie|arthrologie|osteologie|cinesiologie" },
    categories: [["bras", "Muscles du bras"], ["coude-os", "Os du coude"], ["coude", "Articulation et mouvements du coude"], ["avb-os", "Radius, ulna et leurs moyens d'union"], ["pronosup", "Pronation et supination"], ["loge-ant", "Avant-bras : loge antérieure"], ["loge-post", "Avant-bras : loges latérale et postérieure"], ["poignet", "Carpe et poignet"], ["main-os", "Os de la main"], ["main-art", "Articulations et mouvements de la main"], ["main-musc", "Muscles et aponévroses de la main"], ["nerfs", "Nerfs et artères du membre supérieur"], ["rachis", "Rachis cervical et thoracique"], ["thorax", "Côtes, thorax et diaphragme"], ["cou", "Muscles et fascias du cou"], ["epaule", "Épaule et fosse axillaire"]],
    lienCategorie: "#fiches/"
  },
  {
    id: "anat-snc-p2",
    titre: "Anatomie du SNC",
    annee: "P2",
    matiere: "Anatomie",
    type: "CC blanc, schémas, dix jeux, 213 questions",
    description: "Préparation du CC : voies motrices et sensitives, vascularisation de l'encéphale ; sujet d'entraînement corrigé et sujets inédits en 15 minutes, dix schémas du cours à légender (trois niveaux), dix jeux, fiches, QCM au format CC, cartes et lexique.",
    fichier: "outils/anat-snc-p2.html",
    onglets: [["resume", "Résumé"], ["fiches", "Fiches"], ["annales", "Annales"], ["qcm", "QCM"], ["jeux", "Jeux"], ["cartes", "Cartes"], ["lexique", "Lexique"]],
    emoji: "🧠",
    agenda: { matiere: "anat\\w*\\.? ?(du )?snc" },
    categories: [["moelle", "Moelle épinière : métamère et faisceaux"], ["motricite", "Motricité et voie pyramidale"], ["extrapyr", "Voies extra-pyramidales"], ["sensibilite", "Voies de la sensibilité"], ["arteres", "Artères de l'encéphale"], ["territoires", "Territoires artériels"], ["veines", "Veines et sinus de la dure-mère"], ["rappels", "Rappels : tronc cérébral et nerfs crâniens"]],
    lienCategorie: "#fiches/"
  },
  {
    id: "duodenum",
    titre: "Duodénum",
    annee: "P2",
    matiere: "Viscéral",
    type: "Fiche, cartes, quiz",
    description: "Mobilité, chyme, sécrétine et CCK, enzymes, repas sans féculent, fructose : fiche illustrée, cartes et quiz, avec digestion et clinique en complément.",
    fichier: "outils/duodenum.html",
    onglets: [["plan", "Parcours"], ["apprendre", "Apprendre"], ["fiche", "Fiche"], ["digestion", "Digestion", [["glucides", "Glucides"], ["lipides", "Lipides"], ["proteines", "Protéines"], ["fibres", "Fibres"], ["carboxylation", "Carboxylation"], ["lexique", "Lexique"]]], ["clinique", "Clinique"], ["cartes", "Cartes"], ["quiz", "Quiz"]],
    emoji: "🍽️",
    icone: "duodenum",
    agenda: { matiere: "visceral", note: "duoden" },
    apprendre: true,
    categories: [["mobilite", "Anatomie et mobilité"], ["physiologie", "Chyme, hormones et enzymes"], ["alimentation", "Alimentation"], ["fructose", "Foie et fructose"], ["digestion", "Digestion des nutriments"], ["clinique", "Clinique"]],
    lienCategorie: "#cat-"
  },
  {
    id: "estomac",
    titre: "Estomac",
    annee: "P2",
    matiere: "Viscéral",
    type: "Pratique : fiche, techniques, cartes, quiz",
    description: "Mobilité, indications, repérage et palpation, tests, moyens d'union et les 7 techniques, avec la place du praticien.",
    fichier: "outils/estomac.html",
    onglets: [["plan", "Parcours"], ["apprendre", "Apprendre"], ["fiche", "Fiche"], ["techniques", "Techniques"], ["cartes", "Cartes"], ["quiz", "Quiz"]],
    emoji: "🫃",
    icone: "estomac",
    agenda: { matiere: "visceral", note: "estomac" },
    apprendre: true,
    categories: [["mobilite", "Mobilité"], ["indications", "Indications et contre-indications"], ["reperage", "Repérage et palpation"], ["tests", "Tests"], ["ligaments", "Moyens d'union"], ["techniques", "Techniques"]],
    lienCategorie: "#cat-"
  },
  /* T.O.G. : une ligne par année, comme M.E. ; tout se passe dans outils/tog.html?annee=p1|p2 : parties du corps à cocher,
     onglets Techniques (fiches, animations et vidéos Premium), Apprendre (séance guidée) et Tirage (comme à l'examen pratique).
     Un chapitre ajouté depuis la page (admin) apparaît dans la page de son année, sans ligne de plus sur l'accueil. */
  {
    id: "tog-p1",
    titre: "Révision T.O.G.",
    annee: "P1",
    matiere: "T.O.G.",
    type: "47 techniques, animations 3D, tirage au sort",
    description: "Bassin et hanche, genou, cheville et pied, rachis lombaire, épaule : fiches, séance guidée et tirage au sort comme à l'examen pratique, sur les parties du corps choisies.",
    fichier: "outils/tog.html?annee=p1",
    onglets: [["techniques", "Techniques"], ["apprendre", "Apprendre"], ["tirage", "Tirage"]],
    chapitresTog: "P1",
    emoji: "🤲",
    agenda: { matiere: "\\btog\\b|palpation" }
  },
  {
    id: "tog",
    titre: "Révision T.O.G.",
    annee: "P2",
    matiere: "T.O.G.",
    type: "24 techniques, animations 3D, tirage au sort",
    description: "Épaule, coude, poignet et main, thorax et rachis dorsal : fiches, séance guidée et tirage au sort comme à l'examen pratique, avec la P1 en option.",
    fichier: "outils/tog.html?annee=p2",
    onglets: [["techniques", "Techniques"], ["apprendre", "Apprendre"], ["tirage", "Tirage"]],
    chapitresTog: "P2",
    emoji: "🤲",
    agenda: { matiere: "\\btog\\b|palpation" }
  },
  {
    id: "cranien",
    titre: "Ostéopathie crânienne",
    annee: "P2",
    matiere: "Crânien",
    type: "16 techniques, crâne en 3D, tirage, 136 questions",
    description: "Techniques 18 à 34 (occiput, temporal, sphénoïde) avec leurs 7 points clés : axes, biseaux, sutures, points craniométriques, technique, rotation, inspir et expir. Tirage au sort à balayer, crâne en 3D animé, théorie, jeux et QCM.",
    fichier: "outils/cranien.html",
    onglets: [["techniques", "Techniques"], ["tirage", "Tirage"], ["3d", "Crâne 3D"], ["theorie", "Théorie"], ["jeux", "Jeux"], ["qcm", "QCM"]],
    emoji: "💆",
    agenda: { matiere: "cervico-?cephal|cranien" }
  },
  {
    id: "histoire-concept",
    titre: "Histoire et concept",
    annee: "P2",
    matiere: "Histoire et concept",
    type: "Annales par cœur, sujet blanc, 136 questions",
    description: "Les 23 questions d'annales, dont 12 tombées deux fois, et leurs réponses à savoir par cœur en trois étapes ; sujet blanc rédigé, essentiel de chaque chapitre, fiches courtes, frise des dates, personnes et citations, cartes, QCM et lexique.",
    fichier: "outils/histoire-concept.html",
    onglets: [["resume", "Résumé"], ["annales", "Annales"], ["fiches", "Fiches"], ["frise", "Frise"], ["cartes", "Cartes"], ["qcm", "QCM"], ["lexique", "Lexique"]],
    emoji: "📜",
    agenda: { matiere: "histoire|concepts? (de l.)?osteo" },
    categories: [["still", "Andrew Taylor Still"], ["siecle", "Le siècle stillien"], ["principes", "Le concept et les cinq principes"], ["sutherland", "Sutherland et ses élèves"], ["littlejohn", "Littlejohn et Wernham"], ["europe", "L'ostéopathie en Europe et en France"], ["loi", "La loi et la profession"], ["fluides", "Fluides du corps et mécanisme respiratoire primaire"], ["crac", "Le crac articulaire"]],
    lienCategorie: "#fiches/"
  },
];

/* Chapitres de T.O.G. (tog/techniques.js et techniques-p1.js) : [id, nom, année], pour les liens directs de l'accueil. */
export const CHAPITRES_TOG = [
  ["bassin", "Bassin et hanche", "P1"], ["genou", "Genou", "P1"], ["cheville", "Cheville et pied", "P1"], ["lombaire", "Rachis lombaire", "P1"], ["epaule-p1", "Épaule, 1re partie", "P1"],
  ["epaule", "Épaule, 2e partie", "P2"], ["coude", "Coude", "P2"], ["poignet", "Poignet et main", "P2"], ["thorax", "Thorax et rachis dorsal", "P2"],
];

/* Années affichées sur l'accueil, dans l'ordre. verrou : true = bulle grisée avec un cadenas.
   Valeurs de départ : dès que l'admin publie l'organisation (Admin ▸ Organisation), c'est elle qui compte. */
export const ANNEES = [
  { id: "p1", nom: "P1", sous: "1re année" },
  { id: "p2", nom: "P2", sous: "2e année" },
  { id: "p3", nom: "P3", sous: "3e année" },
  { id: "p4", nom: "P4", sous: "4e année" },
  { id: "p5", nom: "P5", sous: "5e année" },
  { id: "sopk", nom: "SOPK", sous: "Bientôt", verrou: true },
];

/* Icône et teinte (0 à 360) de chaque matière : les mêmes partout (cours, recherche, révisions, calendrier). Icônes : icones-matieres.js.
   Une matière créée dans l'admin prend l'icône, l'emoji ou l'image choisis là-bas, et une teinte tirée de son nom. */
export const ICONES_DE_MATIERES = {
  "Hématologie": ["sang", 352],
  "Anatomie": ["cerveau", 262],
  "Anatomie musculo-squelettique": ["rachis", 20],
  "Physiologie": ["neurone", 205],
  "Physiologie endocrinienne": ["reins", 40],
  "Embryologie": ["embryon", 312],
  "Biophysique": ["atome", 188],
  "Viscéral": ["estomac", 334],
  "M.E.": ["articulation", 226],
  "T.O.G.": ["main", 158],
  "Crânien": ["crane", 285],
  "Histoire et concept": ["livre", 84],
};

/* Emoji d'origine des matières (repris dans l'organisation publiée) : l'icône ci-dessus s'affiche à sa place tant que l'admin n'en choisit pas un autre. */
export const MATIERES = {
  "Hématologie": "🩸",
  "Anatomie": "🦴",
  "Anatomie musculo-squelettique": "💪",
  "Physiologie": "🫀",
  "Physiologie endocrinienne": "🧪",
  "Embryologie": "🧬",
  "Biophysique": "⚛️",
  "Viscéral": "🫁",
  "M.E.": "🦴",
  "T.O.G.": "🤲",
  "Crânien": "💆",
  "Histoire et concept": "📜",
};

/* Nom complet et enseignant d'une matière (facultatif), affichés en tête de la matière. */
export const INFOS_MATIERES = {
  "Physiologie endocrinienne": { nom: "Physiologie endocrinienne, urinaire et reproduction" },
  "M.E.": { nom: "Modèles explicatifs", prof: "M. Boucherat" },
  "T.O.G.": { nom: "Palpation, mobilisation et TOG", prof: "M. Alcoulombre" },
  "Crânien": { nom: "Ostéopathie crânienne", prof: "M. Fabre" },
  "Histoire et concept": { nom: "Histoire et concept de l'ostéopathie", prof: "Ph. Lasserre" },
};
