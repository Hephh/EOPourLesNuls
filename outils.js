/* ======================= LISTE DES OUTILS =======================
   Une entrée par outil. C'est le seul endroit à modifier pour qu'un
   outil apparaisse sur l'accueil, la recherche et le profil.
   - id      : nom du fichier sans « .html » (clé des scores et favoris)
   - annee   : "P1" … "P5" (l'année dont la page l'affiche)
   - matiere : même orthographe pour tous les outils d'une matière
   - fichier : chemin relatif depuis l'accueil
   - categories (facultatif) : [id, nom] des catégories internes de l'outil,
     que l'admin peut masquer depuis Admin ▸ Organisation                 */
export const OUTILS = [
  {
    id: "qcm-hemato-exemple",
    titre: "QCM Hématologie — exemple",
    annee: "P1",
    matiere: "Hématologie",
    type: "QCM · 7 questions",
    description: "Réponses multiples, correction expliquée, erreurs à refaire.",
    fichier: "outils/qcm-hemato-exemple.html",
    emoji: "🩸"
  },
  {
    id: "me-revision",
    titre: "Révision M.E.",
    annee: "P2",
    matiere: "M.E.",
    type: "Fiche, cartes, 61 QCM",
    description: "Coude, épaule, poignet-main, rachis thoracique et côtes : fiche en blocs, cartes et QCM d'annales, avec un parcours guidé.",
    fichier: "outils/me-revision.html",
    emoji: "🦴",
    categories: [["coude", "Coude"], ["epaule", "Épaule"], ["poignet", "Poignet-main"], ["thorax", "Rachis thoracique"], ["cotes", "Côtes"], ["bases", "Bases d'arthrologie"]]
  },
  {
    id: "duodenum",
    titre: "Duodénum",
    annee: "P2",
    matiere: "Viscéral",
    type: "Fiche, cartes, quiz",
    description: "Mobilité, chyme, sécrétine et CCK, enzymes, repas sans féculent, fructose : fiche illustrée, cartes et quiz, avec digestion et clinique en complément.",
    fichier: "outils/duodenum.html",
    emoji: "🍽️",
    apprendre: true,
    categories: [["mobilite", "Anatomie et mobilité"], ["physiologie", "Chyme, hormones et enzymes"], ["alimentation", "Alimentation"], ["fructose", "Foie et fructose"], ["digestion", "Digestion des nutriments"], ["clinique", "Clinique"]]
  },
  {
    id: "estomac",
    titre: "Estomac",
    annee: "P2",
    matiere: "Viscéral",
    type: "Pratique : fiche, techniques, cartes, quiz",
    description: "Mobilité, indications, repérage et palpation, tests, moyens d'union et les 7 techniques, avec la place du praticien.",
    fichier: "outils/estomac.html",
    emoji: "🫃",
    apprendre: true,
    categories: [["mobilite", "Mobilité"], ["indications", "Indications et contre-indications"], ["reperage", "Repérage et palpation"], ["tests", "Tests"], ["ligaments", "Moyens d'union"], ["techniques", "Techniques"]]
  },
  /* T.O.G. : une seule page (outils/tog.html), un chapitre par ligne (?ch=…), plus le tirage au sort et la séance guidée
     de chaque année (?annee=p1|p2 : sélection de départ ; on y choisit ensuite années et parties du corps).
     D'autres chapitres s'ajoutent depuis la page elle-même (admin) : ils arrivent sur l'accueil par le catalogue. */
  {
    id: "tog-bassin",
    titre: "Bassin et hanche",
    annee: "P1",
    matiere: "T.O.G.",
    type: "Techniques, vidéos de l'école, tirage au sort",
    description: "Coxo-fémorale (circumductions, pompages en cuillère, tractions, rotations) et sacro-iliaque (procubitus, décubitus dorsal, volant).",
    fichier: "outils/tog.html?ch=bassin",
    emoji: "🦴"
  },
  {
    id: "tog-genou",
    titre: "Genou",
    annee: "P1",
    matiere: "T.O.G.",
    type: "Techniques, vidéos de l'école, tirage au sort",
    description: "Tire-fesse, essorage, patella, tête fibulaire et fémoro-tibiale en procubitus.",
    fichier: "outils/tog.html?ch=genou",
    emoji: "🦵"
  },
  {
    id: "tog-cheville",
    titre: "Cheville et pied",
    annee: "P1",
    matiere: "T.O.G.",
    type: "Techniques, vidéos de l'école, tirage au sort",
    description: "Tibio-fibulaire inférieure, tibio-tarsienne (décoaptations, tire-botte, triangle), sous-talienne, Chopart, cunéiformes, Lisfranc et métatarsiens.",
    fichier: "outils/tog.html?ch=cheville",
    emoji: "🦶"
  },
  {
    id: "tog-lombaire",
    titre: "Rachis lombaire",
    annee: "P1",
    matiere: "T.O.G.",
    type: "Techniques, vidéos de l'école, tirage au sort",
    description: "Rolling, mobilisations par la hanche, psoas, étirements des paravertébraux, décubitus latéral et position assise.",
    fichier: "outils/tog.html?ch=lombaire",
    emoji: "🧍"
  },
  {
    id: "tog-epaule-p1",
    titre: "Épaule",
    annee: "P1",
    matiere: "T.O.G.",
    type: "Techniques, vidéos de l'école, tirage au sort",
    description: "Dénoyautage, gléno-humérale en décubitus dorsal et ventral, scapula en décubitus ventral et latéral (1re partie).",
    fichier: "outils/tog.html?ch=epaule-p1",
    emoji: "💪"
  },
  {
    id: "tog-tirage-p1",
    titre: "Tirage au sort",
    annee: "P1",
    matiere: "T.O.G.",
    type: "Comme à l'examen pratique",
    description: "Des techniques tirées au hasard parmi les parties du corps choisies (P1, et P2 si vous le souhaitez), avec chrono et grille d'auto-évaluation.",
    fichier: "outils/tog.html?annee=p1#tirage",
    emoji: "🎲"
  },
  {
    id: "tog-p1",
    titre: "Apprendre les techniques",
    annee: "P1",
    matiere: "T.O.G.",
    type: "Séance guidée, répétition espacée",
    description: "Rappel actif, répétition mentale, vidéos de l'école et quiz, à la durée choisie, sur les parties du corps choisies.",
    fichier: "outils/tog.html?annee=p1#apprendre",
    emoji: "🧠"
  },
  {
    id: "tog-epaule",
    titre: "Épaule",
    annee: "P2",
    matiere: "T.O.G.",
    type: "Techniques, vidéos de l'école, tirage au sort",
    description: "Gléno-humérale (bras de levier, locomotive) et sterno-claviculaire : installation, prises, réalisation et action, avec la vidéo de l'école.",
    fichier: "outils/tog.html?ch=epaule",
    emoji: "💪"
  },
  {
    id: "tog-coude",
    titre: "Coude",
    annee: "P2",
    matiere: "T.O.G.",
    type: "Techniques, vidéos de l'école, tirage au sort",
    description: "Circumductions, flexions-extensions, tête radiale (postériorisation, antériorisation) et membrane interosseuse.",
    fichier: "outils/tog.html?ch=coude",
    emoji: "🦾"
  },
  {
    id: "tog-poignet",
    titre: "Poignet et main",
    annee: "P2",
    matiere: "T.O.G.",
    type: "Techniques, vidéos de l'école, tirage au sort",
    description: "Radio-ulnaire inférieure, rangées du carpe, carpe en compression et en ouverture, trapézo-métacarpienne, métacarpes et doigts.",
    fichier: "outils/tog.html?ch=poignet",
    emoji: "✋"
  },
  {
    id: "tog-thorax",
    titre: "Thorax et rachis dorsal",
    annee: "P2",
    matiere: "T.O.G.",
    type: "Techniques, animations, tirage au sort",
    description: "Rolling dorsal, mobilisations via le membre supérieur, paravertébraux, trapèze, extension en procubitus et position assise.",
    fichier: "outils/tog.html?ch=thorax",
    emoji: "🦴"
  },
  {
    id: "tog-tirage",
    titre: "Tirage au sort",
    annee: "P2",
    matiere: "T.O.G.",
    type: "Comme à l'examen pratique",
    description: "Des techniques tirées au hasard parmi les parties du corps choisies (P2, et P1 si vous le souhaitez), avec chrono et grille d'auto-évaluation, seul ou à deux.",
    fichier: "outils/tog.html?annee=p2#tirage",
    emoji: "🎲"
  },
  {
    id: "tog",
    titre: "Apprendre les techniques",
    annee: "P2",
    matiere: "T.O.G.",
    type: "Séance guidée, répétition espacée",
    description: "Rappel actif, répétition mentale, vidéos de l'école et quiz, à la durée choisie ; chaque technique revient juste avant d'être oubliée.",
    fichier: "outils/tog.html?annee=p2#apprendre",
    emoji: "🧠"
  },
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

/* Emoji des bulles de matières (sinon : emoji du 1er outil de la matière). */
export const MATIERES = {
  "Hématologie": "🩸",
  "Anatomie": "🦴",
  "Physiologie": "🫀",
  "Embryologie": "🧬",
  "Biophysique": "⚛️",
  "Viscéral": "🫁",
  "M.E.": "🦴",
  "T.O.G.": "🤲",
};

/* Nom complet et enseignant d'une matière (facultatif), affichés en tête de la matière. */
export const INFOS_MATIERES = {
  "M.E.": { nom: "Modèles explicatifs", prof: "M. Boucherat" },
  "T.O.G.": { nom: "Palpation, mobilisation et TOG", prof: "M. Alcoulombre" },
};
