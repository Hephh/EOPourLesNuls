/* Anatomie musculo-squelettique (P2, S1) : onglet « Jeux ». Script classique chargé avant app.js :
   window.creerJeux(o) → { vueJeux, correspond, caseProche, enCours }. Moteur repris de physio-endoc/jeux.js. Onze jeux :
   Schémas : 1. Légender une planche (Facile : étiquettes à placer ; Moyen : Su ou Pas su ; Difficile : écrire le nom, accents et petites
   fautes tolérés, comme au sujet blanc), 2. Repérer. Muscles et réponses : 3. Quel est ce muscle ? (image du muscle seul, 15 secondes),
   4. Qui suis-je ? (indices un à un), 5. Réponse à trous (mots-clés à replacer). Parcours : 6. Trajets (nerfs, artères) et 7. Dans l'ordre
   (os du carpe, plans, tendons, ligaments, arc costal) : choisir l'étape suivante, le trajet se dessine. Défis rapides : 8. Tri express,
   9. Memory, 10. Vrai ou faux chrono (propositions du module), 11. Mot mystère (terme du lexique lettre par lettre).
   Vies, points, chrono, étoiles et record par jeu ; erreurs reprises en fin de partie. Données reprises des muscles (muscles.js), des
   propositions (donnees.js) et des fiches (fiches.js) : toute retouche se vérifie contre elles. Résultats dans l'état du module (S.j =
   { clé: { b: meilleur %, p: record, n: parties, d: date } }), synchronisé avec le compte ; une reprise ne compte pas. Rien ne dépend du
   survol ; animations coupées si mouvement réduit ou data-anim="off" ; quitter l'onglet arrête une partie minutée. */
(function () {
"use strict";
const H = window.ANATMSQ;
if (!H || !H.muscles) return;

/* ---------- données ---------- */
/* Trajets et ordres : { id, fam: "tra" | "cha", ch, t, cl: couleur (mot : nerf ou artère ; inf : ordre), sens, qui: ce qui avance,
   niv: étages [[nom, ordonnée]], e: rappel de fin, n: [[station, abscisse, ordonnée, pièges]] } ; cadre 340 × 330.
   La première station est donnée ; les pièges sont plausibles mais faux à cette étape. Schémas de principe, pas des dessins anatomiques. */
const TRAJETS = [
  { id: "median", fam: "tra", ch: "nerfs", t: "Nerf médian", cl: "sen", sens: "De l'aisselle à la main", qui: "Nerf médian", niv: [["Aisselle", 22], ["Coude", 96], ["Avant-bras", 186], ["Main", 294]],
    e: "Deux passages serrés : entre les chefs du rond pronateur, puis dans le canal carpien.",
    n: [["Faisceaux latéral et médial du plexus brachial", 200, 20],
      ["Gouttière bicipitale médiale, en dedans de l'artère brachiale", 238, 70, ["Gouttière bicipitale latérale, contre le brachio-radial", "Gouttière épitrochléo-olécranienne"]],
      ["Entre les deux chefs du rond pronateur", 200, 112, ["Entre les deux chefs du fléchisseur ulnaire du carpe", "Entre les deux faisceaux du supinateur"]],
      ["Sous l'arcade du fléchisseur superficiel des doigts", 238, 152, ["Sous l'arcade du fléchisseur ulnaire du carpe", "Sous le brachio-radial"]],
      ["Entre fléchisseurs superficiel et profond des doigts", 200, 194, ["Entre fléchisseur profond et carré pronateur", "Entre brachio-radial et artère radiale"]],
      ["Entre les tendons du fléchisseur radial du carpe et du long palmaire", 238, 234, ["En dehors du pisiforme", "Dans la gouttière du pouls, contre l'artère radiale"]],
      ["Canal carpien", 200, 272, ["Canal ulnaire (loge de Guyon)", "Tabatière anatomique"]],
      ["Muscles thénariens, lombricaux 1 et 2", 238, 312, ["Interosseux et muscles hypothénariens", "Lombricaux 3 et 4"]]] },
  { id: "ulnaire", fam: "tra", ch: "nerfs", t: "Nerf ulnaire", cl: "sen", sens: "De l'aisselle à la main", qui: "Nerf ulnaire", niv: [["Aisselle", 22], ["Bras", 70], ["Coude", 124], ["Avant-bras", 194], ["Main", 288]],
    e: "Aucune branche au bras. Derrière l'épicondyle médial, le nerf est sous la peau : palpable et exposé.",
    n: [["Faisceau médial du plexus brachial", 200, 20],
      ["Cloison intermusculaire médiale", 238, 68, ["Cloison intermusculaire latérale", "Muscle coraco-brachial"]],
      ["Gouttière épitrochléo-olécranienne", 200, 112, ["Gouttière bicipitale médiale", "Gouttière bicipitale latérale"]],
      ["Entre les deux chefs du fléchisseur ulnaire du carpe", 238, 152, ["Entre les deux chefs du rond pronateur", "Entre les deux faisceaux du supinateur"]],
      ["Sur le fléchisseur profond, sous le fléchisseur ulnaire du carpe", 200, 196, ["Sous le brachio-radial", "Sur le carré pronateur, contre l'os"]],
      ["Canal ulnaire (loge de Guyon), en dehors du pisiforme", 238, 248, ["Canal carpien", "En dedans du pisiforme"]],
      ["Branche profonde : contourne l'hamulus de l'hamatum", 200, 282, ["Branche profonde : traverse le supinateur", "Branche profonde : suit l'arcade palmaire superficielle"]],
      ["Interosseux, lombricaux 3 et 4, adducteur du pouce", 238, 312, ["Opposant du pouce, lombricaux 1 et 2", "Extenseurs des doigts"]]] },
  { id: "radial", fam: "tra", ch: "nerfs", t: "Nerf radial", cl: "sen", sens: "De l'aisselle à l'avant-bras", qui: "Nerf radial", niv: [["Aisselle", 24], ["Bras", 104], ["Coude", 206], ["Avant-bras", 292]],
    e: "Branche superficielle : sensitive, sous le brachio-radial, puis dos de la main. Branche profonde : motrice.",
    n: [["Faisceau postérieur du plexus brachial", 200, 20],
      ["Entre chef long du triceps et humérus, sous le grand rond", 238, 72, ["Espace axillaire latéral, sous le petit rond", "Entre biceps et brachial"]],
      ["Sillon du nerf radial, derrière l'humérus", 200, 106, ["Sillon intertuberculaire", "Gouttière épitrochléo-olécranienne"]],
      ["Cloison intermusculaire latérale", 238, 146, ["Cloison intermusculaire médiale", "Muscle coraco-brachial"]],
      ["Gouttière bicipitale latérale, entre brachial et brachio-radial", 200, 188, ["Gouttière bicipitale médiale", "Entre les deux chefs du rond pronateur"]],
      ["Division en avant de l'épicondyle latéral", 238, 228, ["Division en arrière de l'épicondyle médial", "Division au poignet"]],
      ["Branche profonde : entre les deux faisceaux du supinateur", 200, 270, ["Branche profonde : sous le brachio-radial", "Branche profonde : entre les chefs du fléchisseur ulnaire du carpe"]],
      ["Loge postérieure de l'avant-bras", 238, 310, ["Loge antérieure de l'avant-bras", "Éminence thénar"]]] },
  { id: "muscut", fam: "tra", ch: "nerfs", t: "Nerf musculo-cutané", cl: "sen", sens: "De l'aisselle à l'avant-bras", qui: "Nerf musculo-cutané", niv: [["Aisselle", 40], ["Bras", 140], ["Coude", 232], ["Avant-bras", 304]],
    e: "Trois muscles : coraco-brachial, biceps brachial, brachial. Ensuite, le nerf n'est plus que sensitif.",
    n: [["Faisceau latéral du plexus brachial", 206, 30],
      ["Muscle coraco-brachial, qu'il perfore", 238, 98, ["Entre les deux chefs du rond pronateur", "Cloison intermusculaire latérale"]],
      ["Entre biceps et brachial", 206, 164, ["Entre brachial et humérus", "Entre brachial et brachio-radial"]],
      ["En dehors du tendon du biceps", 238, 232, ["En dedans du tendon du biceps", "Entre les deux faisceaux du supinateur"]],
      ["Nerf cutané latéral de l'avant-bras", 206, 302, ["Nerf cutané médial de l'avant-bras", "Nerf interosseux antérieur"]]] },
  { id: "axillaire", fam: "tra", ch: "epaule", t: "Nerf axillaire", cl: "sen", sens: "Du plexus au deltoïde", qui: "Nerf axillaire", niv: [["Aisselle", 70], ["Col huméral", 204], ["Épaule", 300]],
    e: "Exposé dans la luxation antéro-inférieure de l'épaule et la fracture du col chirurgical.",
    n: [["Faisceau postérieur du plexus brachial", 206, 28],
      ["En avant du subscapulaire, derrière l'artère axillaire", 238, 96, ["En avant du petit pectoral", "Dans le sillon du nerf radial"]],
      ["Espace axillaire latéral, avec l'artère circonflexe humérale postérieure", 206, 164, ["Espace axillaire médial, avec l'artère circonflexe de la scapula", "Espace huméro-tricipital inférieur, avec l'artère profonde du bras"]],
      ["En arrière du col chirurgical de l'humérus", 238, 232, ["En avant du col chirurgical de l'humérus", "Autour du col de la scapula"]],
      ["Deltoïde et petit rond", 206, 302, ["Supra-épineux et infra-épineux", "Grand rond et grand dorsal"]]] },
  { id: "artere", fam: "tra", ch: "nerfs", t: "Du cou à l'arcade profonde", cl: "mot", sens: "Artère subclavière, puis voie radiale", qui: "Sang", niv: [["Épaule", 30], ["Bras", 92], ["Avant-bras", 168], ["Poignet et main", 280]],
    e: "L'artère radiale forme l'arcade profonde, l'artère ulnaire l'arcade superficielle.",
    n: [["Artère subclavière", 236, 16],
      ["Artère axillaire", 262, 50, ["Artère brachiale", "Artère thyroïdienne inférieure"]],
      ["Artère brachiale", 236, 88, ["Artère ulnaire", "Artère interosseuse commune"]],
      ["Artère radiale, sous le brachio-radial", 262, 136, ["Artère radiale, sous le fléchisseur ulnaire du carpe", "Artère axillaire"]],
      ["Gouttière du pouls", 236, 184, ["Canal carpien", "Canal ulnaire (loge de Guyon)"]],
      ["Tabatière anatomique", 262, 226, ["Éminence hypothénar", "Canal carpien"]],
      ["Premier espace interosseux, d'arrière en avant", 236, 268, ["Quatrième espace interosseux", "Premier espace interosseux, d'avant en arrière"]],
      ["Arcade palmaire profonde", 262, 310, ["Arcade palmaire superficielle", "Artère interosseuse commune"]]] },
  { id: "vertebrale", fam: "tra", ch: "rachis", t: "Artère vertébrale", cl: "mot", sens: "De l'artère subclavière au crâne", qui: "Sang", niv: [["Crâne", 34], ["Atlas", 112], ["Cou", 210], ["Base du cou", 304]],
    e: "Elle entre en C6, pas en C7 : la proposition K du sujet blanc de janvier 2027 est inexacte.",
    n: [["Artère subclavière", 206, 310],
      ["Foramen transversaire de C6", 238, 250, ["Foramen transversaire de C7", "Sillon de l'artère subclavière sur la 1re côte"]],
      ["Foramens transversaires de C5 à C2", 206, 188, ["Foramens intervertébraux de C5 à C2", "Canal vertébral de C5 à C2"]],
      ["Foramen transversaire de C1", 238, 132, ["Foramen magnum", "Canal carotidien"]],
      ["Sillon de l'arc postérieur de l'atlas", 206, 84, ["Fossette de l'arc antérieur de l'atlas", "Dent de l'axis"]],
      ["Foramen magnum", 238, 32, ["Foramen déchiré", "Canal carotidien"]]] },
  { id: "carotide", fam: "tra", ch: "cou", t: "Artère carotide interne", cl: "mot", sens: "Du cou au cerveau", qui: "Sang", niv: [["Crâne", 74], ["Base du crâne", 164], ["Cou", 272]],
    e: "Aucune branche au cou : c'est ce qui la distingue de la carotide externe.",
    n: [["Division de la carotide commune, en regard de C4", 206, 314],
      ["Sinus carotidien", 238, 272, ["Sinus caverneux", "Gouttière du pouls"]],
      ["Gaine carotidienne, devant C3, C2 et C1", 206, 226, ["Foramens transversaires de C6 à C1", "Défilé des scalènes"]],
      ["Canal carotidien de l'os temporal", 238, 178, ["Foramen magnum", "Foramen jugulaire"]],
      ["Sinus caverneux", 206, 132, ["Sinus carotidien", "Sinus sigmoïde"]],
      ["Dure-mère, en dedans du processus clinoïde antérieur", 238, 88, ["Dure-mère du foramen magnum", "Tente du cervelet"]],
      ["Artère ophtalmique, puis cérébrales antérieure et moyenne", 206, 38, ["Artère basilaire, puis cérébrales postérieures", "Artère faciale, puis maxillaire"]]] },
  { id: "carpe", fam: "cha", ch: "poignet", t: "Os du carpe", cl: "inf", sens: "Première rangée, puis deuxième, de dehors en dedans", qui: "Os", niv: [["1re rangée", 82], ["2e rangée", 246]],
    e: "Le scaphoïde et le trapèze sont du côté du pouce, le pisiforme et l'hamatum du côté du petit doigt.",
    n: [["Scaphoïde", 132, 40],
      ["Lunatum", 182, 66, ["Capitatum", "Trapézoïde"]],
      ["Triquetrum", 232, 92, ["Pisiforme", "Hamatum"]],
      ["Pisiforme", 282, 118, ["Trapèze", "Capitatum"]],
      ["Trapèze", 132, 204, ["Trapézoïde", "Hamatum"]],
      ["Trapézoïde", 182, 230, ["Capitatum", "Lunatum"]],
      ["Capitatum", 232, 256, ["Hamatum", "Scaphoïde"]],
      ["Hamatum", 282, 282, ["Triquetrum", "Pisiforme"]]] },
  { id: "plans", fam: "cha", ch: "loge-ant", t: "Loge antérieure de l'avant-bras", cl: "inf", sens: "De la profondeur à la surface, puis de dehors en dedans", qui: "Muscle", niv: [["1er plan", 36], ["2e plan", 92], ["3e plan", 148], ["4e plan, superficiel", 250]],
    e: "De la profondeur à la surface : 1, 2, 1, puis 4 muscles.",
    n: [["Carré pronateur", 206, 34],
      ["Fléchisseur profond des doigts et long fléchisseur du pouce", 238, 90, ["Fléchisseur superficiel des doigts", "Rond pronateur"]],
      ["Fléchisseur superficiel des doigts", 206, 146, ["Long palmaire", "Fléchisseur radial du carpe"]],
      ["Rond pronateur", 238, 205, ["Fléchisseur ulnaire du carpe", "Long palmaire"]],
      ["Fléchisseur radial du carpe", 206, 238, ["Fléchisseur ulnaire du carpe", "Long palmaire"]],
      ["Long palmaire", 238, 274, ["Fléchisseur ulnaire du carpe", "Carré pronateur"]],
      ["Fléchisseur ulnaire du carpe", 206, 310, ["Brachio-radial", "Extenseur ulnaire du carpe"]]] },
  { id: "tendons", fam: "cha", ch: "avb-os", t: "Tendons du dos du poignet", cl: "inf", sens: "De dehors en dedans, du radius à l'ulna", qui: "Tendons", niv: [["Radius", 118], ["Entre les deux os", 244], ["Ulna", 300]],
    e: "Long extenseur du pouce : seul dans sa gouttière, il limite la tabatière anatomique en arrière.",
    n: [["Long abducteur et court extenseur du pouce", 206, 28],
      ["Long et court extenseurs radiaux du carpe", 238, 76, ["Long extenseur du pouce", "Extenseur des doigts"]],
      ["Long extenseur du pouce", 206, 124, ["Extenseur ulnaire du carpe", "Extenseur du petit doigt"]],
      ["Extenseur des doigts et extenseur de l'index", 238, 172, ["Extenseur ulnaire du carpe", "Extenseur du petit doigt"]],
      ["Extenseur du petit doigt", 206, 234, ["Extenseur ulnaire du carpe", "Brachio-radial"]],
      ["Extenseur ulnaire du carpe", 238, 300, ["Fléchisseur ulnaire du carpe", "Brachio-radial"]]] },
  { id: "ligaments", fam: "cha", ch: "rachis", t: "Ligaments du rachis", cl: "inf", sens: "D'avant en arrière", qui: "Élément", niv: [["En avant", 58], ["Canal vertébral", 158], ["En arrière", 260]],
    e: "Le ligament longitudinal antérieur limite l'extension ; tous ceux qui sont en arrière du noyau du disque limitent la flexion.",
    n: [["Ligament longitudinal antérieur", 206, 24],
      ["Corps vertébraux et disques", 238, 72, ["Moelle spinale", "Ligaments jaunes"]],
      ["Ligament longitudinal postérieur", 206, 118, ["Ligament supra-épineux", "Ligaments interépineux"]],
      ["Dure-mère et moelle spinale", 238, 162, ["Processus épineux", "Ligaments interépineux"]],
      ["Ligaments jaunes", 206, 215, ["Ligament supra-épineux", "Corps vertébraux et disques"]],
      ["Ligaments interépineux", 238, 256, ["Ligament longitudinal antérieur", "Ligament supra-épineux"]],
      ["Ligament supra-épineux, ou nuchal au cou", 206, 306, ["Ligament longitudinal postérieur", "Ligaments jaunes"]]] },
  { id: "k5", fam: "cha", ch: "thorax", t: "Arc costal de K5", cl: "inf", sens: "De la vertèbre au sternum", qui: "Élément", niv: [["Vertèbre", 26], ["Côte", 130], ["Cartilage, sternum", 296]],
    e: "Quatre articulations : costo-corporéale, costo-transversaire, chondro-costale, chondro-sternale.",
    n: [["Corps de T4 et de T5, disque T4-T5", 206, 22],
      ["Tête de la côte : articulation costo-corporéale", 238, 84, ["Tubercule : articulation costo-transversaire", "Angle de la côte"]],
      ["Col de la côte", 206, 114, ["Angle de la côte", "Extrémité antérieure"]],
      ["Tubercule : articulation costo-transversaire", 238, 144, ["Extrémité antérieure : articulation chondro-costale", "Angle de la côte"]],
      ["Angle, puis corps de la côte", 206, 174, ["5e cartilage costal", "Corps du sternum"]],
      ["Extrémité antérieure : articulation chondro-costale", 238, 204, ["Tubercule : articulation costo-transversaire", "Corps du sternum : articulation chondro-sternale"]],
      ["5e cartilage costal", 206, 258, ["4e cartilage costal", "Manubrium sternal"]],
      ["Corps du sternum : articulation chondro-sternale", 238, 308, ["Manubrium sternal : articulation chondro-sternale", "Processus xiphoïde"]]] }
];

/* Qui suis-je ? : { n: nom, ch, c: [[critère, indice]] du plus vague au plus précis } ; muscles : tirés de muscles.js */
const duMuscle = (m) => ({ n: m.n, ch: m.ch, mu: m.id, c: [["Situation", m.lo], ["Innervation", m.c.I], ["Fonction", m.c.F], ["Terminaison", m.c.T], ["Origine", m.c.O]].filter((x) => x[1]) });
const groupe = (...chs) => H.muscles.filter((m) => chs.includes(m.ch)).map(duMuscle);
const OS = [
  { n: "Scaphoïde", ch: "poignet", c: [["Région", "Première rangée du carpe"], ["Situation", "Le plus latéral de sa rangée"], ["Rapport", "Échancrure latérale pour l'artère radiale"], ["Insertion", "Tubercule : court abducteur du pouce"]] },
  { n: "Lunatum", ch: "poignet", c: [["Région", "Première rangée du carpe"], ["Forme", "Croissant concave en bas"], ["Face supérieure", "Radius en dehors, ligament triangulaire en dedans"], ["Face inférieure", "Coiffe la tête du capitatum"]] },
  { n: "Triquetrum", ch: "poignet", c: [["Région", "Première rangée du carpe"], ["Forme", "Pyramide à base latérale"], ["Face supérieure", "Ligament triangulaire"], ["Face antérieure", "Porte le pisiforme"]] },
  { n: "Pisiforme", ch: "poignet", c: [["Région", "Première rangée du carpe"], ["Forme", "Arrondi"], ["Rapport", "Gouttière latérale pour l'artère et le nerf ulnaires"], ["Insertion", "Fléchisseur ulnaire du carpe"]] },
  { n: "Trapèze (os)", ch: "poignet", c: [["Région", "Deuxième rangée du carpe"], ["Relief", "Une crête antérieure"], ["Insertion", "Opposant du pouce"], ["Face inférieure", "En selle, pour le premier métacarpien"]] },
  { n: "Trapézoïde", ch: "poignet", c: [["Région", "Deuxième rangée du carpe"], ["Forme", "Coin à sommet antérieur"], ["Face inférieure", "Deuxième métacarpien"], ["Situation", "Entre trapèze et capitatum"]] },
  { n: "Capitatum", ch: "poignet", c: [["Région", "Deuxième rangée du carpe"], ["Parties", "Tête, col et corps"], ["Taille", "Le plus volumineux du carpe"], ["Mouvement", "L'axe d'abduction du poignet passe par sa tête"]] },
  { n: "Hamatum", ch: "poignet", c: [["Région", "Deuxième rangée du carpe"], ["Situation", "Le plus médial de sa rangée"], ["Face inférieure", "Quatrième et cinquième métacarpiens"], ["Relief", "Un crochet, l'hamulus"]] },
  { n: "Premier métacarpien", ch: "main-os", c: [["Région", "Métacarpe"], ["Taille", "Court et volumineux"], ["Insertion", "Long abducteur du pouce"], ["Base", "En selle, face au trapèze"]] },
  { n: "Deuxième métacarpien", ch: "main-os", c: [["Région", "Métacarpe"], ["Base", "Fourchue : trapèze, trapézoïde, capitatum"], ["Taille", "Le plus long"], ["Insertions", "Fléchisseur radial et long extenseur radial du carpe"]] },
  { n: "Troisième métacarpien", ch: "main-os", c: [["Région", "Métacarpe"], ["Base", "Face au capitatum"], ["Relief", "Processus styloïde, en arrière et en dehors"], ["Rôle", "Sur l'axe de la main"]] },
  { n: "Cinquième métacarpien", ch: "main-os", c: [["Région", "Métacarpe"], ["Taille", "Très court"], ["Base", "Face à l'hamatum, tubercule médial"], ["Insertion", "Extenseur ulnaire du carpe"]] },
  { n: "Radius", ch: "avb-os", c: [["Région", "Avant-bras"], ["Mouvement", "Mobile pendant la pronation et la supination"], ["Extrémité inférieure", "Répond au scaphoïde et au lunatum"], ["Extrémité supérieure", "Une tête creusée d'une cupule"]] },
  { n: "Ulna", ch: "avb-os", c: [["Région", "Avant-bras"], ["Mouvement", "Supposée fixe pendant la pronation et la supination"], ["Extrémité inférieure", "Une tête et un processus styloïde"], ["Extrémité supérieure", "Olécrâne et processus coronoïde"]] },
  { n: "Atlas", ch: "rachis", c: [["Région", "Rachis cervical"], ["Forme", "Un anneau, sans corps ni processus épineux"], ["Arc postérieur", "Sillon de l'artère vertébrale"], ["Masses latérales", "Portent les condyles de l'occipital"]] },
  { n: "Axis", ch: "rachis", c: [["Région", "Rachis cervical"], ["Insertion", "Processus épineux : oblique inférieur de la tête"], ["Mouvement", "Pivot de la rotation de la tête"], ["Relief", "Une dent, au-dessus du corps"]] },
  { n: "Première côte", ch: "thorax", c: [["Région", "Thorax"], ["Sillons", "Veine subclavière en avant, artère en arrière"], ["Insertions", "Scalènes antérieur et moyen"], ["Relief", "Tubercule de Lisfranc"]] }
];
const ARTICULATIONS = [
  { n: "Huméro-ulnaire", ch: "coude", c: [["Type", "Trochléenne"], ["Région", "Coude"], ["Surfaces", "Trochlée et incisure trochléaire"]] },
  { n: "Huméro-radiale", ch: "coude", c: [["Type", "Énarthrose"], ["Rôle", "Suit les deux autres articulations de sa cavité"], ["Région", "Coude"], ["Surfaces", "Capitulum et cupule de la tête radiale"]] },
  { n: "Radio-ulnaire supérieure", ch: "coude", c: [["Type", "Trochoïde"], ["Mouvement", "Pronation et supination"], ["Moyens d'union", "Ligaments annulaire et carré"], ["Surfaces", "Tête radiale et incisure radiale de l'ulna"]] },
  { n: "Radio-ulnaire inférieure", ch: "avb-os", c: [["Type", "Trochoïde"], ["Mouvement", "Pronation et supination"], ["Moyen d'union", "Ligament triangulaire"], ["Surfaces", "Tête de l'ulna et incisure ulnaire du radius"]] },
  { n: "Radio-carpienne", ch: "poignet", c: [["Type", "Condylienne"], ["Région", "Poignet"], ["Mouvement", "Flexion 50°, extension 35°"], ["Surfaces", "Radius et ligament triangulaire, face à la première rangée"]] },
  { n: "Médio-carpienne", ch: "poignet", c: [["Région", "Poignet"], ["Mouvement", "Flexion 35°, extension 50°"], ["Type", "Arthrodie en dehors, condylienne en dedans"], ["Surfaces", "Première et deuxième rangées du carpe"]] },
  { n: "Trapézo-métacarpienne", ch: "main-art", c: [["Région", "Main"], ["Type", "Toroïde, en selle"], ["Mouvement", "Deux axes et une rotation automatique"], ["Surfaces", "Trapèze et premier métacarpien"]] },
  { n: "Métacarpo-phalangienne", ch: "main-art", c: [["Type", "Condylienne"], ["Région", "Main"], ["Mouvement", "Latéralité en extension seulement"], ["Surfaces", "Tête d'un métacarpien et base de P1"]] },
  { n: "Interphalangienne", ch: "main-art", c: [["Type", "Trochléenne"], ["Région", "Main"], ["Mouvement", "Flexion et extension, aucune latéralité"], ["Surfaces", "Deux phalanges d'un même doigt"]] },
  { n: "Gléno-humérale", ch: "epaule", c: [["Type", "Énarthrose"], ["Moyens d'union actifs", "Coiffe des rotateurs"], ["Mouvement", "Trois degrés de liberté"], ["Surfaces", "Tête humérale et cavité glénoïdale, avec son labrum"]] },
  { n: "Atlanto-axoïdienne médiane", ch: "rachis", c: [["Type", "Trochoïde"], ["Région", "Cou"], ["Mouvement", "Près de la moitié de la rotation du cou"], ["Surfaces", "Dent de l'axis, arc antérieur et ligament transverse"]] },
  { n: "Costo-corporéale", ch: "thorax", c: [["Région", "Thorax"], ["Type", "Double arthrodie"], ["Os", "Une côte et deux vertèbres"], ["Surfaces", "Tête de la côte et corps vertébraux"]] },
  { n: "Costo-transversaire", ch: "thorax", c: [["Région", "Thorax"], ["Particularité", "Absente pour K11 et K12"], ["Os", "Une côte et une seule vertèbre"], ["Surfaces", "Tubercule de la côte et processus transverse"]] }
];
const PAQUETS = [["mbras", "Muscles du bras et de l'épaule", groupe("bras", "epaule")], ["mavb", "Muscles de l'avant-bras", groupe("loge-ant", "loge-post")], ["mmain", "Muscles de la main", groupe("main-musc")], ["mtronc", "Muscles du cou et du tronc", groupe("cou", "rachis", "thorax")], ["os", "Os", OS], ["art", "Articulations", ARTICULATIONS]];

/* Tri express : classements [élément, catégorie, précision] */
const NERFS = ["Nerf médian", "Nerf ulnaire", "Nerf radial", "Nerf musculo-cutané"];
const CLASSES = [
  { id: "nerf", ch: "nerfs", t: "Quel nerf pour ce muscle", cats: ["Médian", "Ulnaire", "Radial", "Musculo-cut."], n: 14,
    l: H.muscles.filter((m) => ["bras", "loge-ant", "loge-post", "main-musc"].includes(m.ch)).map((m) => [m.n, NERFS.findIndex((x) => (m.c.I || "").replace(/, branche superficielle$/, "") === x)]).filter((x) => x[1] >= 0) },
  { id: "loge", ch: "loge-post", t: "Quelle loge de l'avant-bras", cats: ["Antérieure", "Latérale", "Postérieure"], n: 14,
    l: H.muscles.filter((m) => /^Avant-bras, loge/.test(m.lo)).map((m) => [m.n, ["antérieure", "latérale", "postérieure"].findIndex((x) => m.lo.includes("loge " + x))]) },
  { id: "epicondyles", ch: "coude-os", t: "Épicondyle médial ou latéral", cats: ["Médial", "Latéral"], l: [
      ["Rond pronateur", 0], ["Fléchisseur radial du carpe", 0], ["Long palmaire", 0], ["Fléchisseur ulnaire du carpe", 0], ["Fléchisseur superficiel des doigts", 0], ["Gouttière du nerf ulnaire", 0, "Face postérieure."],
      ["Court extenseur radial du carpe", 1], ["Extenseur des doigts", 1], ["Extenseur du petit doigt", 1], ["Extenseur ulnaire du carpe", 1], ["Supinateur", 1, "Faisceau superficiel."], ["Anconé", 1, "Face postérieure."]] },
  { id: "osbras", ch: "coude-os", t: "Humérus, radius ou ulna", cats: ["Humérus", "Radius", "Ulna"], n: 14, l: [
      ["Trochlée", 0], ["Capitulum", 0], ["Fossette olécranienne", 0], ["Fossette radiale", 0, "Elle reçoit la tête radiale en flexion."], ["Fossette coronoïdienne", 0], ["Sillon du nerf radial", 0], ["Sillon intertuberculaire", 0],
      ["Tubérosité radiale", 1], ["Cupule", 1], ["Incisure ulnaire", 1, "Elle porte le nom de l'os qu'elle reçoit."], ["Styloïde la plus basse", 1], ["Courbure pronatrice", 1],
      ["Incisure trochléaire", 2], ["Olécrâne", 2], ["Processus coronoïde", 2], ["Incisure radiale", 2, "Elle porte le nom de l'os qu'elle reçoit."], ["Fosse bicipitale", 2], ["Tête en bas", 2]] },
  { id: "prosup", ch: "pronosup", t: "Pronation ou supination", cats: ["Pronation", "Supination"], n: 14, l: [
      ["Paume vers le bas", 0], ["Pouce en dedans", 0], ["Diaphyses croisées", 0], ["Amplitude de 85°", 0], ["Carré pronateur", 0], ["Rond pronateur", 0], ["Nerf médian", 0], ["Tête radiale : grand diamètre", 0],
      ["Paume vers le haut", 1], ["Pouce en dehors", 1], ["Diaphyses parallèles", 1], ["Amplitude de 90°", 1], ["Supinateur", 1], ["Biceps brachial", 1], ["Nerfs radial et musculo-cutané", 1], ["Freinée par la membrane interosseuse", 1]] },
  { id: "rangees", ch: "poignet", t: "Première ou deuxième rangée du carpe", cats: ["Première", "Deuxième"], l: [
      ["Scaphoïde", 0], ["Lunatum", 0], ["Triquetrum", 0], ["Pisiforme", 0], ["Condyle carpien", 0], ["Répond au radius", 0],
      ["Trapèze", 1], ["Trapézoïde", 1], ["Capitatum", 1], ["Hamatum", 1], ["Hamulus", 1], ["Répond aux métacarpiens", 1]] },
  { id: "canal", ch: "main-musc", t: "Dans le canal carpien ou en dehors", cats: ["Dedans", "Dehors"], l: [
      ["Nerf médian", 0], ["Tendons du fléchisseur superficiel des doigts", 0], ["Tendons du fléchisseur profond des doigts", 0], ["Tendon du long fléchisseur du pouce", 0],
      ["Nerf ulnaire", 1], ["Artère ulnaire", 1], ["Tendon du long palmaire", 1, "En avant du rétinaculum."], ["Tendon du fléchisseur radial du carpe", 1, "Dans son propre tunnel."], ["Artère radiale", 1]] },
  { id: "interosseux", ch: "main-musc", t: "Interosseux ou lombricaux", cats: ["Dorsaux", "Palmaires", "Lombricaux"], l: [
      ["Écartent les doigts", 0], ["Naissent de deux métacarpiens", 0], ["Deux pour le 3e doigt", 0], ["Les plus volumineux", 0],
      ["Rapprochent les doigts", 1], ["Naissent d'un seul métacarpien", 1], ["Aucun pour le 3e doigt", 1], ["Un pour le 5e doigt, côté latéral", 1],
      ["Naissent de tendons", 2], ["1er et 2e : nerf médian", 2], ["Bord latéral du tendon extenseur", 2]] },
  { id: "types", ch: "main-art", t: "Quel type d'articulation", cats: ["Trochoïde", "Trochléenne", "Condylienne", "Énarthrose"], l: [
      ["Radio-ulnaire supérieure", 0], ["Radio-ulnaire inférieure", 0], ["Atlanto-axoïdienne médiane", 0], ["Huméro-ulnaire", 1], ["Interphalangienne proximale", 1], ["Interphalangienne distale", 1],
      ["Radio-carpienne", 2], ["Métacarpo-phalangienne", 2], ["Gléno-humérale", 3], ["Huméro-radiale", 3]] },
  { id: "plexus", ch: "nerfs", t: "Quel faisceau du plexus brachial", cats: ["Latéral", "Médial", "Postérieur"], l: [
      ["Nerf musculo-cutané", 0], ["Racine latérale du nerf médian", 0], ["Racine médiale du nerf médian", 1], ["Nerf ulnaire", 1], ["Nerf cutané médial du bras", 1], ["Nerf cutané médial de l'avant-bras", 1], ["Nerf axillaire", 2], ["Nerf radial", 2]] },
  { id: "tubercules", ch: "epaule", t: "Quel relief de l'humérus", cats: ["Tub. majeur", "Tub. mineur", "Sillon"], l: [
      ["Supra-épineux", 0, "Facette supérieure."], ["Infra-épineux", 0, "Facette moyenne."], ["Petit rond", 0, "Facette inférieure."], ["Coraco-huméral, faisceau postérieur", 0],
      ["Subscapulaire", 1], ["Coraco-huméral, faisceau antérieur", 1], ["Grand pectoral", 2, "Lèvre latérale."], ["Grand dorsal", 2, "Fond du sillon."], ["Grand rond", 2, "Lèvre médiale."]] },
  { id: "vertebres", ch: "rachis", t: "Vertèbre cervicale ou thoracique", cats: ["Cervicale", "Thoracique"], l: [
      ["Foramen transversaire", 0], ["Uncus", 0], ["Processus épineux bifide", 0], ["Canal triangulaire et large", 0], ["Facettes à 45°", 0], ["Deux tubercules transversaires", 0],
      ["Demi-facettes costales", 1], ["Processus épineux long et très oblique", 1], ["Canal petit, presque rond", 1], ["Facettes presque frontales", 1], ["Facette pour le tubercule costal", 1], ["Corps aussi large qu'épais", 1]] },
  { id: "cotes", ch: "thorax", t: "Vraie, fausse ou flottante", cats: ["Vraie", "Fausse", "Flottante"], l: [
      ["K1", 0], ["K5", 0], ["K7", 0], ["Son propre cartilage sur le sternum", 0], ["K8", 1], ["K9", 1], ["K10", 1], ["Cartilage uni à celui du dessus", 1], ["K11", 2], ["K12", 2], ["Sans articulation costo-transversaire", 2]] },
  { id: "orifices", ch: "thorax", t: "Quel orifice du diaphragme", cats: ["T8", "T10", "T12"], l: [
      ["Veine cave inférieure", 0], ["Dans le centre phrénique", 0], ["Nerf phrénique droit", 0], ["Œsophage", 1], ["Nerfs vagues", 1], ["Contour musculaire", 1, "Fibres du pilier droit."], ["Aorte", 2], ["Conduit thoracique", 2], ["Ligament arqué médian", 2]] }
];
const PAIRES = [
  { id: "noms", cols: ["Ancien nom", "Nom actuel"], ch: "loge-post", t: "Muscles : ancien et nouveau nom", l: [["Long supinateur", "Brachio-radial"], ["Court supinateur", "Supinateur"], ["Grand palmaire", "Fléchisseur radial du carpe"], ["Petit palmaire", "Long palmaire"], ["Cubital antérieur", "Fléchisseur ulnaire du carpe"], ["Cubital postérieur", "Extenseur ulnaire du carpe"], ["Premier radial", "Long extenseur radial du carpe"], ["Deuxième radial", "Court extenseur radial du carpe"], ["Palmaire cutané", "Court palmaire"], ["Grand dentelé", "Dentelé antérieur"], ["Angulaire de l'omoplate", "Élévateur de la scapula"], ["Sous-épineux", "Infra-épineux"], ["Sus-épineux", "Supra-épineux"], ["Grand complexus", "Semi-épineux de la tête"]] },
  { id: "nomsos", cols: ["Ancien nom", "Nom actuel"], ch: "poignet", t: "Os : ancien et nouveau nom", l: [["Grand os", "Capitatum"], ["Os crochu", "Hamatum"], ["Semi-lunaire", "Lunatum"], ["Pyramidal", "Triquetrum"], ["Cubitus", "Ulna"], ["Omoplate", "Scapula"], ["Condyle huméral", "Capitulum"], ["Épitrochlée", "Épicondyle médial"], ["Grande cavité sigmoïde", "Incisure trochléaire"], ["Petite cavité sigmoïde", "Incisure radiale"], ["Apophyse odontoïde", "Dent de l'axis"], ["Coulisse bicipitale", "Sillon intertuberculaire"]] },
  { id: "termin", cols: ["Muscle", "Terminaison"], ch: "loge-ant", t: "Muscle et terminaison", l: [["Biceps brachial", "Tubérosité radiale"], ["Brachial", "Tubérosité ulnaire"], ["Triceps brachial", "Olécrâne"], ["Brachio-radial", "Base de la styloïde radiale"], ["Rond pronateur", "Milieu du radius, en dehors"], ["Fléchisseur radial du carpe", "Base de M2, en avant"], ["Court extenseur radial du carpe", "Base de M3, en arrière"], ["Extenseur ulnaire du carpe", "Base de M5"], ["Fléchisseur ulnaire du carpe", "Pisiforme"], ["Fléchisseur superficiel des doigts", "Phalange moyenne"], ["Fléchisseur profond des doigts", "Phalange distale"], ["Long abducteur du pouce", "Base de M1"]] },
  { id: "nerfs", cols: ["Muscle", "Nerf"], ch: "nerfs", t: "Muscle et nerf", l: [["Deltoïde", "Axillaire"], ["Supra-épineux", "Suprascapulaire"], ["Grand dorsal", "Thoraco-dorsal"], ["Dentelé antérieur", "Thoracique long"], ["Rhomboïdes", "Dorsal de la scapula"], ["Trapèze", "Accessoire (XI)"], ["Diaphragme", "Phrénique"], ["Grand pectoral", "Pectoraux"], ["Carré pronateur", "Médian"], ["Adducteur du pouce", "Ulnaire"], ["Supinateur", "Radial"], ["Brachial", "Musculo-cutané"]] },
  { id: "signes", cols: ["Signe", "Nerf lésé"], ch: "nerfs", t: "Signe et nerf lésé", l: [["Main tombante", "Radial"], ["Griffe ulnaire", "Ulnaire"], ["Opposition du pouce perdue", "Médian"], ["Flexion du coude faible", "Musculo-cutané"], ["Moignon de l'épaule insensible", "Axillaire"], ["Scapula décollée du thorax", "Thoracique long"], ["Trapèze paralysé", "Accessoire (XI)"]] },
  { id: "amplitudes", cols: ["Mouvement", "Amplitude"], ch: "pronosup", t: "Mouvement et amplitude", l: [["Coude : flexion active", "145°"], ["Coude : flexion passive", "160°"], ["Pronation", "85°"], ["Supination", "90°"], ["Poignet : abduction", "15°"], ["Poignet : adduction", "45°"], ["Épaule : abduction totale", "180°"], ["Coude : valgus physiologique", "170°"]] },
  { id: "coude", cols: ["Repère", "Valeur"], ch: "coude", t: "Le coude en chiffres", l: [["Arc de la trochlée", "330°"], ["Arc de l'incisure trochléaire", "190°"], ["Arc du capitulum", "180°"], ["Palette et diaphyse", "45°"], ["Ligament latéral interne", "160 kg"], ["Ligament latéral externe", "100 kg"], ["Biceps : efficacité maximale", "90°"]] },
  { id: "liens", cols: ["Ligament", "Repère"], ch: "coude", t: "Ligament et repère", l: [["Annulaire", "Cravate la tête radiale"], ["Carré, de Denucé", "Incisure radiale et col du radius"], ["Triangulaire", "Sous la tête de l'ulna"], ["Faisceau de Bardinet", "Face médiale de l'olécrâne"], ["Jaune", "Entre deux lames"], ["Transverse de l'atlas", "Derrière la dent de l'axis"], ["Alaires", "Dent et condyles de l'occipital"], ["Nuchal", "De l'occiput à C7"], ["Longitudinal antérieur", "Limite l'extension du rachis"], ["Coraco-huméral", "Suspend la tête humérale"]] }
];

/* Réponse à trous : { r: réponse d'annale, k: mots-clés } → morceaux de texte et trous [{ t }] ou [{ i, m }] ; un trou = un mot-clé
   présent dans la réponse, étendu au mot entier. Au plus « max » trous. */
const plat = (s) => [...s].map((c) => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()).join("");
function trouer(r, k, max) {
  const p = plat(r), pris = [];
  const essai = (v) => {
    const x = plat(v);
    let i = p.indexOf(x);
    while (i >= 0) {
      let a = i, b = i + x.length;
      const court = x.length <= 4;
      while (a > 0 && /[\p{L}\p{N}-]/u.test(p[a - 1])) a--;
      while (b < p.length && /[\p{L}\p{N}⁺⁻]/u.test(p[b])) b++;
      if (!(court && (a < i || b > i + x.length + 1)) && !pris.some(([c, d]) => a < d && b > c)) { pris.push([a, b]); return true; }
      i = p.indexOf(x, i + 1);
    }
    return false;
  };
  for (const m of k) {
    const n = /^(\d):(.*)$/.exec(m);
    if (n) for (const it of n[2].split("|")) it.split("/").some(essai);
    else m.split("|").some(essai);
  }
  let l = pris.filter(([a, b]) => b - a > 1).sort((x, y) => x[0] - y[0]);
  while (l.length > max) l.splice(Math.floor(Math.random() * l.length), 1);
  const out = [];
  let q = 0;
  l.forEach(([a, b]) => { if (a > q) out.push({ t: r.slice(q, a) }); out.push({ m: r.slice(a, b) }); q = b; });
  if (q < r.length) out.push({ t: r.slice(q) });
  return out;
}

/* Schémas des fiches tirés des mêmes données : chaque trajet sur la carte des étages, stations numérotées et légende en liste ;
   schéma de principe, pas un dessin anatomique. Enregistrés dans H.schemas avant l'affichage. */
(function () {
  if (!H.schemas) return;
  const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const W = 340, DY = 8;
  for (const v of TRAJETS) {
    /* échelle verticale plus grande quand les stations sont nombreuses : les numéros restent séparés */
    const KY = v.n.length > 8 ? 0.98 : 0.8, HT = Math.round(330 * KY + DY + 6), Y = (y) => Math.round((y * KY + DY) * 10) / 10;
    const bandes = v.niv.map(([t, y], i) => {
      const y0 = i ? (v.niv[i - 1][1] + y) / 2 : 0, y1 = i < v.niv.length - 1 ? (y + v.niv[i + 1][1]) / 2 : 334;
      return `<rect class="cb${i % 2 ? " imp" : ""}" x="0" y="${Y(y0)}" width="${W}" height="${Math.round((y1 - y0) * KY * 10) / 10}"/><text class="cn" x="8" y="${Y(y) + 4}">${e(t)}</text>`;
    }).join("");
    const p = v.n.map((x) => [x[1], Y(x[2])]);
    const trace = `<polyline class="tr tr-${v.cl}" points="${p.map((q) => q.join(",")).join(" ")}"/>` + p.map((q, i) => `<g class="nn nn-${v.cl}"><circle cx="${q[0]}" cy="${q[1]}" r="8"/><text x="${q[0]}" y="${q[1] + 3.6}">${i + 1}</text></g>`).join("");
    H.schemas["traj-" + v.id] = { l: v.t + " : " + v.sens.charAt(0).toLowerCase() + v.sens.slice(1) + ". Schéma de principe.",
      svg: `<div class="jx-carte fc"><svg class="jx-carte-svg" viewBox="0 0 ${W} ${HT}" role="img" aria-label="${e(v.t)}">${bandes}${trace}</svg></div><ol class="fc-leg fc-${v.cl}">${v.n.map((x) => `<li>${e(x[0])}</li>`).join("")}</ol>` };
  }
})();

/* ---------- moteur ---------- */
window.creerJeux = function (o) {
const { $, esc, pl, shuf, toast, vibrer, sansAccent, S, save, vu, lier } = o;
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
try { const n = localStorage.getItem("anat-msq-niveau"); if (/^[fmd]$/.test(n || "")) niveau = n; } catch (e) {}
/* région affichée dans la liste des planches (H.parties) */
let region = "";
try { region = localStorage.getItem("anat-msq-region") || ""; } catch (e) {}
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
function candidats(t, cibles, seul) {
  const x = norm(t);
  if (!x) return [0, []];
  let b = 0, ids = [];
  cibles.forEach((c, i) => {
    if (seul && !seul.includes(i)) return;
    const s = Math.max(0, ...formesDe(c).map((f) => score(x, f)));
    if (s > b) { b = s; ids = [i]; } else if (s && s === b) ids.push(i);
  });
  return [b, ids];
}
/* ex aequo accepté quand le nom exact est donné à deux cibles (« nerf médian », face palmaire et face dorsale) */
const correspond = (t, cibles, i, seul) => { const [b, ids] = candidats(t, cibles, seul); return ids.includes(i) && (ids.length === 1 || b >= 3000); };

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


/* résultats : b = meilleur pourcentage, p = record de points (jeux à points) */
function noter(k, pct, pts) {
  const e = S.j[k] || { b: 0, n: 0, d: "" };
  e.b = Math.max(e.b, Math.round(pct)); e.n++; e.d = new Date().toLocaleDateString("sv-SE");
  if (pts != null) e.p = Math.max(e.p || 0, Math.round(pts));
  S.j[k] = e;
  save();
  try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  return e;
}
const meilleur = (k) => (S.j[k] ? S.j[k].b : null);
const recordDe = (k) => (S.j[k] && S.j[k].p ? S.j[k].p : null);
const resultat = (k) => (recordDe(k) != null ? recordDe(k) + " pts" : meilleur(k) != null ? meilleur(k) + " %" : "");
const badge = (k) => (resultat(k) ? `<span class="jx-best" title="Meilleur résultat">${resultat(k)}</span>` : "");

/* icônes au trait des jeux */
const ICO = {
  route: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h6.5a3 3 0 0 1 0 6h-5a3 3 0 0 0 0 6H16"/>',
  ordre: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5l1.5-1v5M4 9h3M4 15.2c.3-.8 2.8-1 2.8.4 0 1-2.8 1.8-2.8 3.4h3"/>',
  cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  question: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.9-1.1 1.6v.6"/><path d="M12 17.2v.1"/>',
  tri: '<path d="M4 13l2.4-8h11.2L20 13"/><path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5h-5l-1 2h-4l-1-2z"/>',
  cartes: '<rect x="3" y="7" width="11" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>',
  chrono: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2.4M9.5 2.5h5M18.5 6.5l1.5-1.5"/>',
  lettres: '<rect x="2.5" y="6" width="5.6" height="8" rx="1.2"/><rect x="9.2" y="6" width="5.6" height="8" rx="1.2"/><path d="M16.4 16.5h5.1M2.5 18.5h12.3"/>',
  coeur: '<path d="M12 20.3s-7.6-4.5-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.7-7.6 10.2-7.6 10.2z"/>',
  trous: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11"/><rect x="7.6" y="10.1" width="3" height="3.8" rx="1"/><path d="M18 18h2"/>',
  bras: '<path d="M5 21V9.5C5 6 7 3.5 9.5 3.5c1.8 0 2.5 1.2 2.5 2.5 0 1.5-1 2.2-2 2.7"/><path d="M5 14c1.8-2.5 4.3-3.5 7-3.3 4 .2 7 2.7 7 6.3v4"/><path d="M9.5 18.5c1.5-1 3-1.3 4.5-1"/>',
  etoile: '<path d="M12 3.3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.7l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>'
};
const icone = (k, cl) => `<svg class="${cl || "jx-ico"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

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
}
const puce = (act, v, t, k) => `<button type="button" class="jx-chip" data-act="${act}" data-v="${v}">${esc(t)}${resultat(k) ? `<small>${resultat(k)}</small>` : ""}</button>`;
/* carte d'un jeu : icône, titre, règle en une ligne ; un seul paquet = toute la carte se touche, plusieurs = une puce par paquet */
function carteJeu(ic, titre, regle, o) {
  const tete = `<span class="jx-g-ic" aria-hidden="true">${icone(ic)}</span><span class="jx-g-t"><b>${titre}</b><small>${regle}</small></span>`;
  if (o.paquets) return o.paquets.length ? `<div class="jx-g jx-g-p"><div class="jx-g-h">${tete}</div><div class="jx-chips">${o.paquets.map(([v, t, k]) => puce(o.act, v, t, k)).join("")}</div></div>` : "";
  return `<button type="button" class="jx-g" data-act="${o.act}"${o.v ? ` data-v="${o.v}"` : ""}><span class="jx-g-h">${tete}</span>${badge(o.k)}</button>`;
}
const section = (id, titre, sous, corps) => (corps ? `<section class="jx-sec" aria-labelledby="${id}"><h3 id="${id}">${titre}</h3>${sous ? `<p class="sub">${sous}</p>` : ""}<div class="jx-gs">${corps}</div></section>` : "");
function menu() {
  const toutes = Object.values(P).filter((p) => vu(p.ch));
  const regions = H.parties.map(([, nom, chs, l]) => [l, nom, toutes.filter((p) => chs.includes(p.ch))]).filter((x) => x[2].length);
  const [reg, , pls] = regions.find((x) => x[0] === region) || regions[0] || ["", "", []];
  const n = Object.values(S.j).reduce((s, e) => s + (e.n || 0), 0);
  const traj = (f) => TRAJETS.filter((x) => x.fam === f && vu(x.ch)).map((x) => [x.id, x.t, "traj:" + x.id]);
  const tris = CLASSES.filter((c) => vu(c.ch)), mems = PAIRES.filter((c) => vu(c.ch));
  const quis = PAQUETS.filter(([, , l]) => l.filter((x) => vu(x.ch)).length >= 6);
  const themes = Object.entries(H.themes).filter(([k]) => casTrous(k).length >= 3);
  return `<div class="fhead"><h2>Jeux</h2><p>${n ? pl(n, "partie jouée", "parties jouées") + " · record gardé pour chaque jeu" : "Onze jeux · record gardé pour chacun"}</p></div>
  ${pls.length ? `<section class="jx-sec" id="jx-schemas" aria-labelledby="jx-t1"><div class="jx-sec-t"><h3 id="jx-t1">Schémas à légender</h3>
    <div class="seg" role="group" aria-label="Niveau">${Object.entries(NIV).map(([k, t]) => `<button type="button" data-act="j-niv" data-v="${k}" aria-pressed="${niveau === k}">${t}</button>`).join("")}</div></div>
    <p class="aide">${AIDE_NIV[niveau]}</p>
    <div class="jx-chips jx-reg" role="group" aria-label="Région">${regions.map(([l, nom, x]) => `<button type="button" class="jx-chip p-${l}" data-act="j-region" data-v="${l}" aria-pressed="${l === reg}">${esc(nom)}<small>${x.length}</small></button>`).join("")}</div>
    <ul class="jx-pls">${pls.map((p) => `<li id="jx-pl-${p.id}"><button type="button" class="jx-pl" data-act="j-leg" data-id="${p.id}"><span class="jx-mini" aria-hidden="true"><img src="${p.img[0]}" alt="" loading="lazy" decoding="async"></span><span class="jx-pl-t"><b>${esc(H.titreVue(p)[0])}</b><small>${esc(H.titreVue(p)[1])} · ${pl(p.cibles.length, "repère")}</small></span>${badge("leg-" + niveau + ":" + p.id)}</button><button type="button" class="jx-rep" data-act="j-rep" data-id="${p.id}" aria-label="Repérer : ${esc(p.t)}">${icone("cible")}<span>Repérer</span>${meilleur("rep:" + p.id) != null ? `<small>${meilleur("rep:" + p.id)} %</small>` : ""}</button></li>`).join("")}</ul>
    <button class="jx-tout" type="button" data-act="j-rep-tout"><span class="jx-g-ic" aria-hidden="true">${icone("cible")}</span><span class="jx-g-t"><b>Repérer sur tous les schémas</b><small>12 questions tirées de toutes les planches${meilleur("rep:tout") != null ? " · meilleur résultat " + meilleur("rep:tout") + " %" : ""}</small></span></button>
    </section>` : ""}
  ${section("jx-t2", "Muscles et réponses", "", carteJeu("bras", "Quel est ce muscle ?", "Un muscle en rouge sur le squelette : 15 secondes pour le nommer", { act: "j-img", paquets: LOTS.filter(([, , c]) => musclesDe(c).length >= 6).map(([v, t]) => [v, t, "img:" + v]) })
    + carteJeu("question", "Qui suis-je ?", "Des indices un à un : trouver le plus tôt possible", { act: "j-qui", paquets: quis.map(([v, t]) => [v, t, "qui:" + v]) })
    + carteJeu("trous", "Réponse à trous", "Replacer les mots-clés dans les réponses rédigées", { act: "j-trous", paquets: themes.map(([k, t]) => [k, t, "trous:" + k]) })
)}
  ${section("jx-t3", "Parcours", "", carteJeu("route", "Trajets", "Nerfs et artères : choisir la station suivante", { act: "j-traj", paquets: traj("tra") })
    + carteJeu("ordre", "Dans l'ordre", "Os, plans, tendons, ligaments : trouver l'élément suivant", { act: "j-traj", paquets: traj("cha") }))}
  ${section("jx-t4", "Défis rapides", "", carteJeu("tri", "Tri express", "Ranger chaque carte avant qu'elle ne tombe", { act: "j-tri", paquets: tris.map((x) => [x.id, x.t, "tri:" + x.id]) })
    + carteJeu("cartes", "Memory", "Retourner les cartes deux par deux et retrouver les paires", { act: "j-mem", paquets: mems.map((x) => [x.id, x.t, "mem:" + x.id]) })
    + carteJeu("chrono", "Vrai ou faux chrono", "Soixante secondes pour un maximum de bonnes réponses", { act: "j-vf", k: "vf" })
    + carteJeu("lettres", "Mot mystère", "Retrouver le terme du lexique, lettre par lettre", { act: "j-mot", k: "mot" }))}`;
}

/* ---------- partie : en-tête, vies, points, chrono, fin ---------- */
function tete(titre, sous, prog) {
  return `<div class="jx-tete"><button class="ib" type="button" data-act="j-quitter" aria-label="Retour aux jeux"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="jx-tt"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</div><span class="jx-prog" id="jx-prog">${prog || ""}</span></div>`;
}
const consigne = (t) => `<p class="sub jx-consigne">${t}</p>`;
/* bandeau de jeu : vies (cœurs), points ; chrono en barre si la partie est minutée */
function hud() {
  const vies = G.max ? `<span class="jx-vies" role="img" aria-label="${pl(G.vies, "vie")} sur ${G.max}">${Array.from({ length: G.max }, (_, i) => icone("coeur", i < G.vies ? "on" : "")).join("")}</span>` : "<span></span>";
  return `<div class="jx-hud" id="jx-hud">${vies}<span class="jx-hud-d">${G.minute ? `<span class="jx-chr" id="jx-sec" aria-hidden="true"></span>` : ""}<span class="jx-pts" id="jx-pts"><b>${G.pts}</b> pts</span></span></div>${G.minute ? `<div class="jx-temps" id="jx-temps" role="timer" aria-label="Temps restant"><i></i></div>` : ""}`;
}
/* état seulement : l'affichage suit (rendre ou majHud), puis l'effet (plus, choc) */
function gagner(n) { G.pts += n; }
function perdre() { if (G.max) G.vies = Math.max(0, G.vies - 1); }
function majHud() { const h = $("jx-hud"); if (h) h.outerHTML = hud().replace(/<div class="jx-temps"[\s\S]*$/, ""); }
function plus(n) { if (!n || !animOk()) return; const p = $("jx-pts"); if (p) p.insertAdjacentHTML("beforeend", `<span class="jx-plus" aria-hidden="true">+${n}</span>`); }
function choc() { const v = document.querySelector("#v-jeux .jx-vies"); if (v && animOk()) { v.classList.remove("choc"); void v.offsetWidth; v.classList.add("choc"); } }
/* chrono d'une partie : barre qui se vide (et secondes) ; arrêté à chaque réponse, au départ du jeu ou à la fin */
let tFin = 0, tTic = 0;
const reste = () => (G && G.tFin ? Math.max(0, G.tFin - Date.now()) : 0);
function lancerChrono(ms, fini) {
  arreterChrono();
  G.tTotal = ms; G.tFin = Date.now() + ms;
  const g = G;
  tFin = setTimeout(() => { if (G === g && G.tFin) { G.tFin = 0; clearInterval(tTic); fini(); } }, ms);
  tTic = setInterval(() => majChrono(false), 250);
  majChrono(true);
}
function arreterChrono() {
  clearTimeout(tFin); clearInterval(tTic);
  if (!G) return;
  const b = document.querySelector("#jx-temps i");
  if (b && G.tTotal) { b.style.transition = "none"; b.style.transform = `scaleX(${reste() / G.tTotal})`; }
  G.tFin = 0;
}
function majChrono(depart) {
  if (!G || !G.tFin) return;
  const r = reste(), s = $("jx-sec"), b = document.querySelector("#jx-temps i");
  if (s) s.textContent = Math.ceil(r / 1000) + " s";
  if (b && (depart || !b.dataset.on)) {
    b.style.transition = "none"; b.style.transform = `scaleX(${r / G.tTotal})`; void b.offsetWidth;
    b.style.transition = `transform ${r}ms linear`; b.style.transform = "scaleX(0)"; b.dataset.on = "1";
  }
  if (b) b.parentElement.classList.toggle("fin", r < G.tTotal * 0.25);
}
/* écran d'accueil d'un jeu minuté : la règle d'abord, le chrono ne part qu'au bouton */
const intro = (regles) => `<div class="jx-intro"><ul>${regles.map(([ic, t]) => `<li>${icone(ic)}<span>${t}</span></li>`).join("")}</ul><button class="btn btn-primary jx-go" type="button" data-act="j-go">Commencer</button></div>`;
const etoiles = (pct) => { const n = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0; return `<p class="jx-etoiles" role="img" aria-label="${n} étoile${n > 1 ? "s" : ""} sur 3">${[0, 1, 2].map((i) => icone("etoile", i < n ? "on" : "")).join("")}</p>`; };
/* fin de partie : résultat noté une seule fois (la fin peut être redessinée), sauf pour une reprise des erreurs ;
   o = { titre, big, note, autres, pts (jeux à points), pct } ; G.faux = erreurs [{ q, r }] listées à reprendre */
function fin(bons, total, k, o) {
  if (G.finHtml) return G.finHtml;
  o = o || {};
  arreterChrono();
  const pct = o.pct != null ? o.pct : total ? (100 * bons) / total : 0;
  const avant = recordDe(k), e = G.reprise ? null : noter(k, pct, o.pts);
  if (G.reprise) try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  G.fini = true;
  const faux = G.faux || [], record = e && o.pts != null && o.pts > 0 && (avant == null || o.pts > avant);
  const liste = faux.length ? `<div class="jx-arep"><h4>À reprendre</h4><ul>${faux.map((x) => `<li><span>${esc(x.q)}</span><b>${esc(x.r)}</b></li>`).join("")}</ul></div>` : "";
  const repr = faux.length && G.reprenable ? `<button class="btn btn-primary" type="button" data-act="j-reprendre">Reprendre les erreurs</button>` : "";
  G.finHtml = `<div class="jx-fin" role="status"><h3>${o.titre || (G.reprise ? "Reprise terminée" : "Partie terminée")}</h3>${o.pts != null || o.etoiles ? etoiles(pct) : ""}<p class="big">${o.big || (o.pts != null ? `${o.pts}<small> pts</small>` : `${bons}<small> / ${total}</small>`)}</p>${record ? `<p class="jx-record">Nouveau record</p>` : ""}<p class="sub">${o.note ? o.note + " " : ""}${Math.round(pct)} %${e ? (o.pts != null ? ` · record : ${e.p} pts` : ` · meilleur résultat : ${e.b} %`) : " · reprise non comptée"}</p>${liste}<div class="btns">${repr}<button class="btn${repr ? "" : " btn-primary"}" type="button" data-act="j-rejouer">${G.reprise ? "Partie complète" : "Rejouer"}</button>${o.autres || ""}<button class="btn" type="button" data-act="j-quitter">Autres jeux</button></div></div>`;
  return G.finHtml;
}
function rendre() {
  const h = $("v-jeux");
  if (!G) { h.innerHTML = menu(); return; }
  h.innerHTML = `<div class="jx-jeu jeu-${G.k}">${({ leg: corpsLeg, rep: corpsRep, trous: corpsTrous, traj: corpsTraj, img: corpsImg, qui: corpsQui, tri: corpsTri, mem: corpsMem, vf: corpsVf, mot: corpsMot })[G.k]()}</div>`;
  apresRendu();
  if (G && G.tFin) majChrono(true);
  if (lier) lier(h);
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
const credit = () => ""; // crédits : À propos ▸ Contenus seulement
const montrerFb = () => { const fb = document.querySelector("#v-jeux .fb"); if (fb) fb.scrollIntoView({ block: "nearest", behavior: animOk() ? "smooth" : "auto" }); };

/* ---------- 1. schémas à légender ---------- */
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
  const visible = (i) => (G.niv === "f" ? G.etat[i] === "ok" : !!G.etat[i]);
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

/* ---------- 2. repérer ---------- */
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


/* ---------- carte des étages (trajets et chaînes) ----------
   Schéma de principe, pas un dessin anatomique : bandes des étages ; le trajet se trace de station en station. */
const W = 340, KY = 0.78, DY = 6, HT = Math.round(330 * KY + DY + 6);
const Y = (y) => Math.round((y * KY + DY) * 10) / 10;
function bandes(niv) {
  return niv.map(([t, y], i) => {
    const y0 = i ? (niv[i - 1][1] + y) / 2 : 0, y1 = i < niv.length - 1 ? (y + niv[i + 1][1]) / 2 : 334;
    return `<rect class="cb${i % 2 ? " imp" : ""}" x="0" y="${Y(y0)}" width="${W}" height="${Math.round((y1 - y0) * KY * 10) / 10}"/><text class="cn" x="8" y="${Y(y) + 4}">${esc(t)}</text>`;
  }).join("");
}
const jeton = ([x, y], cl, goutte) => (goutte
  ? `<path class="jt jt-${cl}" d="M${x} ${y - 11}c4.2 5.2 6.8 8.4 6.8 11.6a6.8 6.8 0 0 1-13.6 0c0-3.2 2.6-6.4 6.8-11.6z"/>`
  : `<circle class="jt-h jt-${cl}" cx="${x}" cy="${y}" r="12.5"/><circle class="jt jt-${cl}" cx="${x}" cy="${y}" r="7"/>`);
/* c = { niv, goutte, label, traces: [{ pts: [[x, y]], cl, anim: dernier segment tracé, jeton }] } */
function carte(c) {
  const traces = c.traces.map((t) => {
    const p = t.pts.map(([x, y]) => [x, Y(y)]), pts = (l) => l.map((q) => q.join(",")).join(" ");
    const fixe = t.anim ? p.slice(0, -1) : p;
    const ligne = (fixe.length > 1 ? `<polyline class="tr tr-${t.cl}" points="${pts(fixe)}"/>` : "")
      + (t.anim && p.length > 1 ? `<line class="tr tr-${t.cl} neuf" x1="${p[p.length - 2][0]}" y1="${p[p.length - 2][1]}" x2="${p[p.length - 1][0]}" y2="${p[p.length - 1][1]}" pathLength="1"/>` : "");
    return ligne + p.map((q) => `<circle class="nd nd-${t.cl}" cx="${q[0]}" cy="${q[1]}" r="4"/>`).join("") + (t.jeton && p.length ? jeton(p[p.length - 1], t.cl, c.goutte) : "");
  }).join("");
  return `<svg class="jx-carte-svg" viewBox="0 0 ${W} ${HT}" role="img" aria-label="${esc(c.label || "Carte des étages")}">${bandes(c.niv)}${traces}</svg>`;
}

/* ---------- 5. réponse à trous ----------
   Réponse d'une annale dont les mots-clés sont cachés ; banque de mots = mots cachés et trois intrus du même thème. */
const MAX_TROUS = 7, NB_TROUS = 6;
function casTrous(th) { return H.cas.filter((c) => c.id[0] === th && vu(c.ch) && c.qs.reduce((s, q) => s + trouer(q.r, q.k, 9).filter((x) => x.m).length, 0) >= 2); }
function preparerTrous(c) {
  let reste = MAX_TROUS;
  const parts = c.qs.map((q, i) => { const l = trouer(q.r, q.k, Math.max(1, Math.min(4, reste - (c.qs.length - 1 - i)))); reste -= l.filter((x) => x.m).length; return { q: c.qs.length > 1 ? q.q : "", l }; });
  const trous = [];
  for (const p of parts) for (const x of p.l) if (x.m) { x.i = trous.length; trous.push(x.m); }
  /* un mot caché encore lisible ailleurs dans la réponse est remplacé par des points */
  const caches = trous.filter((t) => t.length > 4).map(plat);
  for (const p of parts) for (const x of p.l) if (x.t) x.t = x.t.split(/([\p{L}\p{N}-]+)/u).map((w) => (caches.includes(plat(w)) ? "…" : w)).join("");
  const texte = plat(c.qs.map((q) => q.r + " " + q.k.join(" ")).join(" "));
  const intrus = shuf(H.cas.filter((x) => x.id[0] === c.id[0] && x.id !== c.id).flatMap((x) => x.qs.flatMap((q) => trouer(q.r, q.k, 9).filter((y) => y.m && y.m.length > 3).map((y) => y.m)))).filter((t, i, l) => !texte.includes(plat(t)) && l.findIndex((z) => plat(z) === plat(t)) === i).slice(0, 3);
  return { c, parts, trous, banque: shuf([...trous, ...intrus].map((t, i) => ({ t, i }))) };
}
function reponseTrous(th, items) {
  if (!H.themes[th]) return;
  const l = items || shuf(casTrous(th)).slice(0, NB_TROUS);
  if (!l.length) return;
  G = { k: "trous", th, items: l.map(preparerTrous), n: 0, pts: 0, ok: 0, total: 0, faux: [], reprise: !!items, reprenable: true };
  nouveauTrous();
  rendre();
}
function nouveauTrous() { G.mis = {}; G.cour = 0; G.valide = false; }
const memeMot = (a, b) => plat(a) === plat(b);
function corpsTrous() {
  const N = G.items.length, t = "Réponse à trous", sous = esc(H.themes[G.th]) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.n >= N) return tete(t, sous, N + " / " + N) + fin(G.ok, G.total, "trous:" + G.th, { titre: "Réponses complétées", pts: G.pts, note: `${G.ok} ${G.ok > 1 ? "mots-clés bien placés" : "mot-clé bien placé"} sur ${G.total}.` });
  const it = G.items[G.n], v = G.valide, plein = Object.keys(G.mis).length === it.trous.length;
  const mot = (x) => { const w = G.mis[x.i], b = w == null ? null : it.banque.find((y) => y.i === w), juste = b && memeMot(b.t, x.m);
    return `<button type="button" class="tr-b${b ? " mis" : ""}${v ? (juste ? " bon" : " faux") : G.cour === x.i ? " cour" : ""}" data-act="j-trou" data-k="${x.i}"${v ? " disabled" : ""} aria-label="${b ? "Trou " + (x.i + 1) + " : " + esc(b.t) : "Trou " + (x.i + 1) + ", vide"}">${b ? esc(b.t) : x.i + 1}</button>${v && !juste ? `<b class="tr-c">${esc(x.m)}</b>` : ""}`; };
  const texte = it.parts.map((p) => `${p.q ? `<p class="tr-q">${esc(p.q)}</p>` : ""}<p class="tr-t">${p.l.map((x) => (x.m ? mot(x) : esc(x.t))).join("")}</p>`).join("");
  const bons = it.trous.filter((m, i) => { const b = it.banque.find((y) => y.i === G.mis[i]); return b && memeMot(b.t, m); }).length;
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + (G.n === 0 && !v && !Object.keys(G.mis).length ? consigne("Toucher un mot : il se place dans le trou en couleur. Toucher un trou rempli pour le vider.") : "")
    + `<div class="tr-z"><p class="jx-q">${esc(it.c.en || it.c.qs[0].q)}</p><div class="tr-r">${texte}</div></div>
    ${v ? `<div class="fb ${bons === it.trous.length ? "bien" : "mal"}" aria-live="polite"><b>${bons} mot${bons > 1 ? "s" : ""}-clé${bons > 1 ? "s" : ""} sur ${it.trous.length}${G.gain ? " · +" + G.gain + " pts" : ""}</b></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Réponse suivante" : "Voir le résultat"}</button></div>`
      : `<div class="tr-pied">${plein ? `<p>Toucher un trou pour changer un mot.</p><button class="btn btn-primary" type="button" data-act="j-trous-v">Valider</button>` : `<div class="jx-pool" role="group" aria-label="Mots à placer">${it.banque.filter((b) => !Object.values(G.mis).includes(b.i)).map((b) => `<button type="button" class="jx-et" data-act="j-mot-b" data-k="${b.i}">${esc(b.t)}</button>`).join("")}</div>`}</div>`}`;
}
function placerMot(k) {
  const it = G.items[G.n];
  if (!it || G.valide || Object.values(G.mis).includes(k)) return;
  if (G.cour == null || G.mis[G.cour] != null) G.cour = it.trous.findIndex((_, i) => G.mis[i] == null);
  if (G.cour < 0) return;
  G.mis[G.cour] = k;
  const s = it.trous.findIndex((_, i) => i > G.cour && G.mis[i] == null);
  G.cour = s >= 0 ? s : it.trous.findIndex((_, i) => G.mis[i] == null);
  rendre();
}
function toucherTrou(k) { if (G.valide) return; if (G.mis[k] != null) delete G.mis[k]; G.cour = k; rendre(); }
function validerTrous() {
  const it = G.items[G.n];
  if (!it || G.valide || Object.keys(G.mis).length < it.trous.length) return;
  G.valide = true; G.gain = 0;
  it.trous.forEach((m, i) => { const b = it.banque.find((y) => y.i === G.mis[i]); G.total++; if (memeMot(b.t, m)) { G.ok++; G.gain += 10; } });
  const tout = G.gain === 10 * it.trous.length;
  if (tout) G.gain += 5; else G.faux.push({ it: it.c, q: it.c.sc, r: it.trous.join(", ") });
  G.pts += G.gain;
  vibrer(tout);
  rendre(); plus(G.gain);
  montrerFb();
}

/* ---------- 6 et 7. trajets, dans l'ordre ---------- */
function trajet(id) {
  const set = TRAJETS.find((x) => x.id === id);
  if (!set) return;
  G = { k: "traj", set, fait: 1, vies: 3, max: 3, pts: 0, ok1: 0, faux: [], perdu: false, neuf: false };
  optsTraj();
  rendre();
}
function optsTraj() {
  const n = G.set.n[G.fait];
  G.rate = [];
  G.opts = n ? shuf([n[0], ...(n[3] || []).slice(0, 2)]) : [];
}
function corpsTraj() {
  const s = G.set, N = s.n.length - 1, fait = Math.min(G.fait, s.n.length), fini = G.fait >= s.n.length || G.perdu, tra = s.fam === "tra";
  const pts = s.n.slice(0, fait).map((x) => [x[1], x[2]]);
  const manque = G.perdu ? s.n.slice(fait - 1).map((x) => [x[1], x[2]]) : [];
  const svg = carte({ niv: s.niv, goutte: false, label: s.t + " : " + pl(fait, "station atteinte", "stations atteintes"),
    traces: [...(manque.length > 1 ? [{ pts: manque, cl: "manque" }] : []), { pts, cl: s.cl, anim: G.neuf, jeton: !G.perdu }] });
  const choix = fini ? "" : `${G.fait === 1 ? consigne("Choisir la suite ; une erreur coûte une vie.") : ""}<p class="jx-station"><span>${esc(s.qui)}</span><b>${esc(s.n[fait - 1][0])}</b></p><p class="jx-q">${tra ? "Station suivante ?" : "Élément suivant ?"}</p>
    <div class="opts jx-choix">${G.opts.map((t, k) => `<button class="opt${G.rate.includes(t) ? " fausse" : ""}" type="button" data-act="j-tr" data-k="${k}"${G.rate.includes(t) ? " disabled" : ""}><span class="k">${"ABC"[k]}</span><span>${esc(t)}</span></button>`).join("")}</div>`;
  const bilan = fini ? `<p class="jx-rappel" data-lex>${esc(s.e)}</p>` + fin(G.ok1, N, "traj:" + s.id, { titre: G.perdu ? "Plus de vies" : tra ? "Trajet complet" : "Ordre complet", pts: G.pts, note: "Étapes trouvées du premier coup." }) : "";
  return tete(tra ? "Trajets" : "Dans l'ordre", esc(s.t) + " · " + esc(s.sens), Math.min(G.fait - 1, N) + " / " + N) + hud()
    + `<div class="jx-traj"><figure class="jx-carte">${svg}</figure><div class="jx-traj-p">${choix}${bilan}
    <ol class="jx-etapes" aria-label="Étapes">${s.n.map((x, i) => (i < fait ? `<li class="${i === fait - 1 && !fini ? "cour" : "oui"}">${esc(x[0])}</li>` : G.perdu ? `<li class="manque">${esc(x[0])}</li>` : "")).join("")}</ol></div></div>`;
}
function choisirTraj(k) {
  if (G.perdu || G.fait >= G.set.n.length) return;
  const t = G.opts[k], n = G.set.n[G.fait];
  if (t == null || G.rate.includes(t)) return;
  if (t === n[0]) {
    const premier = !G.rate.length, gain = premier ? 10 : 3;
    if (premier) { G.ok1++; gagner(gain); } else G.pts += gain;
    G.fait++; G.neuf = true;
    vibrer(true);
    optsTraj();
    rendre(); plus(gain);
  } else {
    G.rate.push(t);
    vibrer(false);
    const q = "Après « " + G.set.n[G.fait - 1][0] + " »";
    if (!G.faux.some((x) => x.q === q)) G.faux.push({ q, r: n[0] });
    perdre();
    if (G.vies <= 0) G.perdu = true;
    G.neuf = false;
    rendre(); choc();
  }
}

/* ---------- 3. quel est ce muscle ? ----------
   Image d'un muscle seul (img/mu-<id>.webp), quatre noms ; les trois autres viennent de la même région. Après la réponse, carte courte. */
const DUREE_IMG = 15000;
const LOTS = [["bras", "Bras et avant-bras", ["bras", "loge-ant", "loge-post"]], ["main", "Main", ["main-musc"]], ["epaule", "Épaule", ["epaule"]], ["tronc", "Cou et tronc", ["cou", "rachis", "thorax"]]];
const musclesDe = (chs) => H.muscles.filter((m) => chs.includes(m.ch) && vu(m.ch) && H.images && H.images[m.id]);
function quelMuscle(lot, items) {
  const x = LOTS.find((y) => y[0] === lot);
  if (!x) return;
  const tous = musclesDe(x[2]);
  /* pièges : même groupe d'abord (même loge), puis même chapitre, puis même lot */
  const pres = (m) => shuf(tous.filter((y) => y !== m)).sort((a, b) => (a.lo.split(",").slice(0, 2).join() === m.lo.split(",").slice(0, 2).join() ? 0 : a.ch === m.ch ? 1 : 2) - (b.lo.split(",").slice(0, 2).join() === m.lo.split(",").slice(0, 2).join() ? 0 : b.ch === m.ch ? 1 : 2)).slice(0, 3);
  const l = items || shuf(tous).slice(0, 10).map((m) => ({ m, o: shuf([m, ...pres(m)]) }));
  G = { k: "img", lot, t: x[1], items: l, n: 0, vies: 3, max: 3, pts: 0, ok: 0, rep: null, faux: [], reprise: !!items, reprenable: true, intro: true, minute: true };
  /* images suivantes prêtes avant leur tour : le chrono ne court pas pendant un chargement */
  l.forEach((it) => { const i = new Image(); i.src = "anat-msq/img/mu-" + it.m.id + ".webp"; });
  rendre();
}
function corpsImg() {
  const N = G.items.length, t = "Quel est ce muscle ?", sous = esc(G.t) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.intro) return tete(t, sous, "") + intro([["bras", "Un seul muscle est en rouge sur le squelette : choisir son nom."], ["chrono", "15 secondes par muscle, points en plus pour la rapidité."], ["coeur", "Trois vies : une erreur ou un temps écoulé en coûte une."]]);
  if (G.n >= N) return tete(t, sous, N + " / " + N) + fin(G.ok, N, "img:" + G.lot, { titre: G.vies <= 0 ? "Plus de vies" : "Muscles terminés", pts: G.pts, note: "Reconnus." });
  const it = G.items[G.n], r = G.rep, ok = r != null && it.o[r] === it.m, c = it.m.c;
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-img"><div class="jx-img-v">${H.imageMuscle(it.m.id, "mu-q")}</div><div class="jx-img-d"><div class="opts">${it.o.map((x, k) => `<button class="opt${r == null ? "" : x === it.m ? " juste" : k === r ? " fausse" : " terne"}" type="button" data-act="j-im" data-k="${k}"${r == null ? "" : " disabled"}><span class="k">${"ABCD"[k]}</span><span>${esc(x.n)}</span></button>`).join("")}</div>
    ${r == null ? "" : `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" + (G.gain ? " · +" + G.gain + " pts" : "") : r < 0 ? "Temps écoulé" : "Faux"}</b><p class="jx-nm">${esc(it.m.n)}</p><dl>${[["Origine", c.O], ["Terminaison", c.T], ["Fonction", c.F], ["Innervation", c.I]].filter((x) => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N && G.vies > 0 ? "Muscle suivant" : "Voir le résultat"}</button></div>`}</div></div>`;
}
function repondreImg(k) {
  if (!G || G.k !== "img" || G.rep != null || G.intro || G.n >= G.items.length) return;
  const it = G.items[G.n], ms = reste();
  arreterChrono();
  G.rep = k; G.gain = 0;
  const ok = it.o[k] === it.m;
  if (ok) { G.gain = 10 + Math.round(ms / 1000); gagner(G.gain); G.ok++; }
  else { perdre(); G.faux.push({ it, q: it.m.lo, r: it.m.n }); }
  vibrer(ok);
  rendre(); if (ok) plus(G.gain); else choc();
  montrerFb();
}

/* ---------- 4. qui suis-je ? ---------- */
const QUI = Object.fromEntries(PAQUETS.map(([id, t, l]) => [id, { t, l }]));
function quiSuisJe(p, items) {
  if (!QUI[p]) return;
  const tous = QUI[p].l.filter((x) => vu(x.ch));
  G = { k: "qui", p, tous, items: items || shuf(tous).slice(0, 8), n: 0, pts: 0, ok: 0, faux: [], reprise: !!items, reprenable: true };
  manche();
  rendre();
}
function manche() {
  const it = G.items[G.n];
  if (!it) return;
  G.vus = 1; G.rate = []; G.etat = ""; G.pot = 5; G.gain = 0;
  G.opts = shuf([it, ...shuf(G.tous.filter((x) => x.n !== it.n)).sort((a, b) => (b.ch === it.ch) - (a.ch === it.ch)).slice(0, 3)]); // même chapitre d'abord : pièges proches
}
function corpsQui() {
  const N = G.items.length, t = "Qui suis-je ?", sous = esc(QUI[G.p].t) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.n >= N) return tete(t, sous, N + " / " + N) + fin(G.ok, N, "qui:" + G.p, { pts: G.pts, pct: (100 * G.pts) / (5 * N), note: pl(G.ok, "élément trouvé", "éléments trouvés") + "." });
  const it = G.items[G.n], fini = !!G.etat, vus = fini ? it.c.length : G.vus;
  const pot = fini ? (G.etat === "trouve" ? "+" + G.gain + " pts" : "0 pt") : pl(G.pot, "point") + " en jeu";
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + (G.n === 0 && !fini && G.vus === 1 && !G.rate.length ? consigne("Deviner dès que possible : chaque indice en plus coûte un point, chaque erreur deux.") : "")
    + `<div class="jx-myst${fini ? " ouverte " + G.etat : ""}"><div class="jx-myst-t">${fini ? `<b>${esc(it.n)}</b>` : `${icone("question", "jx-myst-ic")}<b>Élément mystère</b>`}<span class="jx-pot">${pot}</span></div>
    <ol class="jx-indices">${it.c.slice(0, vus).map(([l, x], i) => `<li class="${i === vus - 1 && !fini && i ? "neuf" : ""}"><span>${esc(l)}</span><b>${esc(x)}</b></li>`).join("")}</ol>${fini && it.mu ? H.imageMuscle(it.mu, "mu-r") : ""}</div>
    <div class="opts jx-qui-o">${G.opts.map((x, k) => `<button class="opt${fini ? (x.n === it.n ? " juste" : G.rate.includes(k) ? " fausse" : " terne") : G.rate.includes(k) ? " fausse" : ""}" type="button" data-act="j-qui-r" data-k="${k}"${fini || G.rate.includes(k) ? " disabled" : ""}><span class="k">${"ABCD"[k]}</span><span>${esc(x.n)}</span></button>`).join("")}</div>
    <div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Élément suivant" : "Voir le résultat"}</button>` : G.vus < it.c.length ? `<button class="btn" type="button" data-act="j-indice">Indice suivant : −1 point</button>` : ""}</div>`;
}
function devinerQui(k) {
  if (G.etat) return;
  const it = G.items[G.n], x = G.opts[k];
  if (!x || G.rate.includes(k)) return;
  if (x.n === it.n) { G.etat = "trouve"; G.gain = G.pot; gagner(G.pot); G.ok++; vibrer(true); rendre(); plus(G.gain); return; }
  G.rate.push(k); G.pot -= 2; vibrer(false);
  if (G.pot <= 0) { G.pot = 0; G.etat = "perdu"; G.faux.push({ it, q: it.c.slice(0, 2).map((c) => c[1]).join(" · "), r: it.n }); }
  else if (G.vus < it.c.length) G.vus++;
  rendre();
}
function indiceQui() { const it = G.items[G.n]; if (G.etat || G.vus >= it.c.length) return; G.vus++; G.pot = Math.max(1, G.pot - 1); rendre(); }

/* ---------- 8. tri express ---------- */
function triExpress(id, items) {
  const set = CLASSES.find((x) => x.id === id);
  if (!set) return;
  G = { k: "tri", set, items: items || shuf(set.l).slice(0, set.n || 12), n: 0, vies: 3, max: 3, pts: 0, ok: 0, faux: [], bacs: set.cats.map(() => []), reprise: !!items, reprenable: true, intro: true, minute: true, duree: 8000, rep: null };
  rendre();
}
const bacsTri = (fini) => `<div class="jx-bins n${G.set.cats.length}" role="group" aria-label="Catégories">${G.set.cats.map((c, k) => `<button type="button" class="jx-bin${G.rep && G.rep.bon === k ? " bon" : ""}${G.rep && G.rep.choisi === k && G.rep.choisi !== G.rep.bon ? " mauvais" : ""}" data-act="j-bac" data-k="${k}"${fini || G.rep ? " disabled" : ""}><b>${esc(c)}</b><small>${G.bacs[k].length}</small></button>`).join("")}</div>`
  + (fini && G.bacs.some((b) => b.length) ? `<div class="jx-bacs">${G.set.cats.map((x, k) => `<div class="jx-bac-l"><b>${esc(x)}</b><p>${G.bacs[k].map(esc).join(", ") || "…"}</p></div>`).join("")}</div>` : "");
function corpsTri() {
  const s = G.set, N = G.items.length, t = "Tri express", sous = esc(s.t) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.intro) return tete(t, sous, "") + intro([["tri", "Une carte descend : toucher sa catégorie avant qu'elle n'arrive en bas."], ["chrono", "Les cartes accélèrent à chaque bonne réponse ; points en plus pour la rapidité."], ["coeur", "Trois vies : une erreur ou une carte tombée en coûte une."]]);
  if ((G.n >= N || G.vies <= 0) && !G.rep) return tete(t, sous, Math.min(G.n, N) + " / " + N) + fin(G.ok, N, "tri:" + s.id, { titre: G.vies <= 0 ? "Plus de vies" : "Tout est rangé", pts: G.pts, note: "Bien rangées." }) + bacsTri(true);
  const r = G.rep;
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-chute${r ? " " + r.cl : ""}" id="jx-chute"><p class="jx-tombe" style="--duree:${G.duree}ms">${esc(G.items[G.n][0])}</p>${r ? `<p class="jx-tri-fb ${r.cl}" role="status">${r.txt}</p>` : ""}</div>` + bacsTri(false);
}
function trier(k) {
  if (!G || G.k !== "tri" || G.rep || G.intro || G.n >= G.items.length) return;
  const it = G.items[G.n], [t, c, pr] = it, ms = reste(), ok = k === c;
  arreterChrono();
  const quoi = esc(G.set.cats[c]) + (pr ? ". " + esc(pr) : "");
  G.bacs[c].push(t);
  if (ok) { G.gain = 10 + Math.ceil((5 * ms) / G.duree); gagner(G.gain); G.ok++; G.duree = Math.max(3500, G.duree - 350); G.rep = { cl: "ok", bon: c, choisi: k, txt: "Juste : " + quoi }; }
  else { perdre(); G.faux.push({ it, q: t, r: G.set.cats[c] + (pr ? " · " + pr : "") }); G.rep = { cl: "ko", bon: c, choisi: k, txt: (k < 0 ? "Carte tombée" : "Faux") + " : " + quoi }; }
  vibrer(ok);
  rendre(); if (ok) plus(G.gain); else choc();
  const g = G;
  setTimeout(() => {
    if (G !== g) return;
    G.n++; G.rep = null;
    rendre();
    if (G.n < G.items.length && G.vies > 0) lancerChrono(G.duree, () => trier(-1));
  }, ok ? 700 : 1600);
}

/* ---------- 9. memory ---------- */
function memory(id) {
  const set = PAIRES.find((x) => x.id === id);
  if (!set) return;
  const l = shuf(set.l).slice(0, 6);
  G = { k: "mem", set, l, cartes: shuf(l.flatMap((p, i) => [{ i, c: 0, t: p[0] }, { i, c: 1, t: p[1] }])), ouv: [], trouve: [], coups: 0, debut: 0, fin: 0, verrou: false, pts: 0 };
  rendre();
}
const tempsMem = () => (G.debut ? Math.round(((G.fin || Date.now()) - G.debut) / 1000) : 0);
function corpsMem() {
  const s = G.set, n = G.l.length, fini = G.trouve.length >= n;
  let bilan = "";
  if (fini) {
    const sec = tempsMem(), pts = Math.max(10, 100 - (G.coups - n) * 6 - Math.floor(sec / 10));
    bilan = fin(n, G.coups, "mem:" + s.id, { titre: "Toutes les paires", pts, pct: (100 * n) / G.coups, note: pl(G.coups, "coup") + " en " + sec + " s." });
  }
  return tete("Memory", esc(s.t), G.trouve.length + " / " + n)
    + `<div class="jx-hud"><span class="jx-mem-c" id="jx-coups">${pl(G.coups, "coup")}</span><span class="jx-hud-d"><span class="jx-chr" id="jx-mem-t">${tempsMem()} s</span></span></div>`
    + (fini ? bilan : consigne(`Retourner deux cartes : ${esc(s.cols[0].toLowerCase())} et ${esc(s.cols[1].toLowerCase())} qui vont ensemble.`))
    + `<div class="jx-mem" role="group" aria-label="Cartes">${G.cartes.map((x, k) => { const tr = G.trouve.includes(x.i), ou = tr || G.ouv.includes(k); return `<button type="button" class="jx-mc c${x.c}${ou ? " ouverte" : ""}${tr ? " trouvee" : ""}" data-act="j-mc" data-k="${k}" aria-label="${ou ? esc(s.cols[x.c] + " : " + x.t) : "Carte " + (k + 1) + ", face cachée"}"${tr ? " disabled" : ""}><span class="dos" aria-hidden="true">${icone("cartes")}</span><span class="face"><small>${esc(s.cols[x.c])}</small><span>${esc(x.t)}</span></span></button>`; }).join("")}</div>`;
}
function retourner(k) {
  const x = G.cartes[k];
  if (!x || G.verrou || G.ouv.includes(k) || G.trouve.includes(x.i)) return;
  const el = (j) => document.querySelector(`#v-jeux .jx-mc[data-k="${j}"]`);
  const ouvrir = (j) => { const e = el(j); if (e) { e.classList.add("ouverte"); e.setAttribute("aria-label", G.set.cols[G.cartes[j].c] + " : " + G.cartes[j].t); } };
  if (!G.debut) { G.debut = Date.now(); const g = G; G.tMem = setInterval(() => { if (G !== g) return; const t = $("jx-mem-t"); if (t) t.textContent = tempsMem() + " s"; }, 1000); }
  G.ouv.push(k); ouvrir(k);
  if (G.ouv.length < 2) return;
  G.coups++;
  const c = $("jx-coups"); if (c) c.textContent = pl(G.coups, "coup");
  const [a, b] = G.ouv;
  if (G.cartes[a].i === G.cartes[b].i) {
    G.trouve.push(x.i); G.ouv = [];
    [a, b].forEach((j) => { const e = el(j); if (e) { e.classList.add("trouvee"); e.disabled = true; } });
    vibrer(true);
    if (G.trouve.length >= G.l.length) { G.fin = Date.now(); clearInterval(G.tMem); rendre(); }
    return;
  }
  G.verrou = true; vibrer(false);
  [a, b].forEach((j) => { const e = el(j); if (e) e.classList.add("rate"); });
  const g = G;
  setTimeout(() => {
    if (G !== g) return;
    [a, b].forEach((j) => { const e = el(j); if (e) { e.classList.remove("ouverte", "rate"); e.setAttribute("aria-label", "Carte " + (j + 1) + ", face cachée"); } });
    G.ouv = []; G.verrou = false;
  }, 950);
}

/* ---------- 10. vrai ou faux chrono ---------- */
function cartesVF() {
  const l = [];
  for (const q of H.qcm) if (vu(q.ch) && /:\s*$/.test(q.q)) for (const o of q.o) if (!/^(aucune|toutes|tous|les deux)\b/i.test(o[0]) && o[0].length < 120) l.push({ ctx: q.q, q: o[0], v: !!o[1], e: o[2] || "" });
  for (const p of H.props) if (p.v !== null && vu(p.ch) && p.t.length < 150) l.push({ ctx: "", q: p.t, v: !!p.v, e: p.e || "" });
  const v = shuf(l.filter((x) => x.v)), f = shuf(l.filter((x) => !x.v)), out = [];
  for (let i = 0; i < 48 && (v.length || f.length); i++) out.push((i % 2 ? f : v).pop() || (i % 2 ? v : f).pop());
  return shuf(out.filter(Boolean));
}
function vraiFaux() {
  G = { k: "vf", items: cartesVF(), n: 0, nb: 0, pts: 0, ok: 0, faux: [], intro: true, minute: true, rep: null, termine: false };
  rendre();
}
function corpsVf() {
  const t = "Vrai ou faux chrono";
  if (G.intro) return tete(t, "", "") + intro([["chrono", "Soixante secondes pour juger un maximum d'affirmations."], ["cartes", "Glisser la carte à droite pour vrai, à gauche pour faux, ou toucher les boutons."], ["etoile", "10 points par bonne réponse ; les erreurs sont corrigées à la fin."]]);
  if (G.termine || G.n >= G.items.length) return tete(t, "", pl(G.nb, "réponse")) + fin(G.ok, G.nb, "vf", { titre: G.n >= G.items.length ? "Paquet terminé" : "Temps écoulé", pts: G.pts, note: G.ok + " justes sur " + G.nb + "." });
  const it = G.items[G.n];
  return tete(t, "", pl(G.nb, "réponse")) + hud()
    + `<div class="jx-vfz"><div class="jx-vf-c" id="jx-vfc">${it.ctx ? `<p class="jx-vf-ctx">${esc(it.ctx)}</p>` : ""}<p class="jx-vf-t">${esc(it.q)}</p><span class="jx-vf-s g" aria-hidden="true">Faux</span><span class="jx-vf-s d" aria-hidden="true">Vrai</span></div>
    <div class="jx-vf-b"><button class="btn jx-faux" type="button" data-act="j-vf-r" data-v="0">Faux</button><button class="btn jx-vrai" type="button" data-act="j-vf-r" data-v="1">Vrai</button></div></div>`;
}
function jugerVf(v) {
  if (!G || G.k !== "vf" || G.rep || G.intro || G.termine || G.n >= G.items.length) return;
  const it = G.items[G.n], ok = (v === 1) === it.v;
  G.nb++; G.rep = ok ? "ok" : "ko";
  if (ok) { gagner(10); G.ok++; } else { perdre(); G.faux.push({ q: (it.ctx ? it.ctx + " " : "") + it.q, r: (it.v ? "Vrai" : "Faux") + (it.e ? " : " + it.e : "") }); }
  vibrer(ok);
  const c = $("jx-vfc");
  if (c) { c.classList.add(G.rep); if (animOk()) { c.style.transition = "transform .24s ease-in, opacity .24s ease-in"; c.style.transform = `translateX(${v ? 120 : -120}%) rotate(${v ? 10 : -10}deg)`; c.style.opacity = "0"; } }
  majHud(); if (ok) plus(10);
  const p = $("jx-prog"); if (p) p.textContent = pl(G.nb, "réponse");
  const g = G;
  setTimeout(() => { if (G !== g || G.termine) return; G.n++; G.rep = null; if (G.n >= G.items.length) arreterChrono(); rendre(); }, animOk() ? 250 : 120);
}

/* ---------- 11. mot mystère ---------- */
const MAX_RATES = 6;
const lettreDe = (ch) => ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
function motsMystere() {
  return H.lexique.filter((x) => vu(x.ch)).map((x) => {
    const nom = x.t.replace(/\s*\([^)]*\)/g, "").trim(), lettres = new Set([...lettreDe(nom)].filter((c) => /[A-Z]/.test(c)));
    let def = x.d;
    for (const w of nom.split(/[\s'’-]+/).filter((m) => m.length >= 4)) def = def.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "…");
    return { nom, ch: x.ch, def, lettres, n: [...lettreDe(nom)].filter((c) => /[A-Z]/.test(c)).length };
  }).filter((x) => /^[\p{L}' -]+$/u.test(x.nom) && x.n >= 5 && x.n <= 24 && x.nom.split(" ").length <= 3 && !/[A-Z].*[A-Z]/.test(x.nom.replace(/^./, "")));
}
function motMystere() {
  G = { k: "mot", items: shuf(motsMystere()).slice(0, 8), n: 0, pts: 0, ok: 0, faux: [] };
  nouveauMot();
  rendre();
}
function nouveauMot() { G.lettres = new Set(); G.rates = 0; G.etat = ""; G.gain = 0; }
function corpsMot() {
  const N = G.items.length, t = "Mot mystère";
  if (G.n >= N) return tete(t, "", N + " / " + N) + fin(G.ok, N, "mot", { pts: G.pts, pct: (100 * G.ok) / N, note: pl(G.ok, "mot trouvé", "mots trouvés") + "." });
  const it = G.items[G.n], fini = G.etat;
  const cases = it.nom.split(" ").map((m) => `<span class="jx-m">${[...m].map((ch) => { const l = lettreDe(ch); if (!/[A-Z]/.test(l)) return `<span class="sep">${esc(ch)}</span>`; const ok = G.lettres.has(l); return `<span class="lt${ok ? " vu" + (l === G.der && !fini ? " neuf" : "") : fini ? " manque" : ""}">${ok || fini ? esc(ch.toUpperCase()) : ""}</span>`; }).join("")}</span>`).join("");
  const essais = `<p class="jx-essais"><span class="jx-fus" role="img" aria-label="${pl(MAX_RATES - G.rates, "erreur permise", "erreurs permises")}">${Array.from({ length: MAX_RATES }, (_, i) => `<i class="${i < MAX_RATES - G.rates ? "on" : ""}"></i>`).join("")}</span><span>${pl(MAX_RATES - G.rates, "erreur permise", "erreurs permises")}</span></p>`;
  const clavier = `<div class="jx-clavier" role="group" aria-label="Lettres">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => { const u = G.lettres.has(l); return `<button type="button" class="${u ? (it.lettres.has(l) ? "bon" : "mauvais") : ""}" data-act="j-lettre" data-v="${l}"${u ? " disabled" : ""}>${l}</button>`; }).join("")}</div>`;
  const suite = fini ? `<div class="fb ${fini === "trouve" ? "bien" : "mal"}" aria-live="polite"><b>${fini === "trouve" ? "Trouvé · +" + G.gain + " pts" : "Mot manqué"}</b><p>${esc(it.nom)}.</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Mot suivant" : "Voir le résultat"}</button></div>` : clavier;
  return tete(t, esc(H.courts[it.ch] || ""), (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-mot">${G.n === 0 && !fini && !G.lettres.size ? consigne("Retrouver le terme défini, lettre par lettre ; six erreurs permises.") : ""}<p class="jx-def">${esc(it.def)}</p><div class="jx-cases" aria-live="polite">${cases}</div>${essais}${suite}</div>`;
}
function lettre(l) {
  if (!G || G.k !== "mot" || G.etat || G.n >= G.items.length || !/^[A-Z]$/.test(l) || G.lettres.has(l)) return;
  const it = G.items[G.n];
  G.lettres.add(l); G.der = l;
  if (it.lettres.has(l)) {
    vibrer(true);
    if ([...it.lettres].every((x) => G.lettres.has(x))) { G.etat = "trouve"; G.gain = 10 + (MAX_RATES - G.rates); gagner(G.gain); G.ok++; rendre(); plus(G.gain); return; }
  } else {
    G.rates++; vibrer(false);
    if (G.rates >= MAX_RATES) { G.etat = "perdu"; G.faux.push({ q: it.def.length > 110 ? it.def.slice(0, 108) + "…" : it.def, r: it.nom }); }
  }
  rendre();
}

/* ---------- actions ---------- */
function stopTout() { arreterChrono(); if (G && G.tMem) clearInterval(G.tMem); }
function relancer() {
  if (!G) return;
  const g = G;
  stopTout();
  if (g.k === "leg") legender(g.id, g.niv);
  else if (g.k === "rep") reperer(g.tout ? null : g.items[0][0]);
  else if (g.k === "trous") reponseTrous(g.th);
  else if (g.k === "traj") trajet(g.set.id);
  else if (g.k === "img") quelMuscle(g.lot);
  else if (g.k === "qui") quiSuisJe(g.p);
  else if (g.k === "tri") triExpress(g.set.id);
  else if (g.k === "mem") memory(g.set.id);
  else if (g.k === "vf") vraiFaux();
  else if (g.k === "mot") motMystere();
  scrollTo({ top: 0 });
}
function reprendre() {
  if (!G || !G.faux) return;
  const g = G, l = shuf(g.faux.map((x) => x.it).filter(Boolean));
  if (!l.length) return;
  stopTout();
  if (g.k === "img") quelMuscle(g.lot, l);
  else if (g.k === "trous") reponseTrous(g.th, l);
  else if (g.k === "qui") quiSuisJe(g.p, l);
  else if (g.k === "tri") triExpress(g.set.id, l);
  scrollTo({ top: 0 });
}
/* départ d'un jeu minuté, après l'écran de règle */
function demarrer() {
  if (!G || !G.intro) return;
  G.intro = false;
  rendre();
  if (G.k === "img") lancerChrono(DUREE_IMG, () => repondreImg(-1));
  else if (G.k === "tri") lancerChrono(G.duree, () => trier(-1));
  else if (G.k === "vf") lancerChrono(60000, () => { if (G && G.k === "vf") { G.termine = true; rendre(); } });
  scrollTo({ top: 0 });
}
function suivant() {
  if (G.k === "rep") { suivantRep(); return; }
  if (G.k === "trous") {
    if (!G.valide) return;
    G.n++; nouveauTrous(); rendre(); scrollTo({ top: 0 });
  } else if (G.k === "img") {
    if (G.rep == null) return;
    G.n = G.vies > 0 ? G.n + 1 : G.items.length; G.rep = null;
    rendre(); scrollTo({ top: 0 });
    if (G.n < G.items.length) lancerChrono(DUREE_IMG, () => repondreImg(-1));
  } else if (G.k === "qui") {
    if (!G.etat) return;
    G.n++; manche(); rendre(); scrollTo({ top: 0 });
  } else if (G.k === "mot") {
    if (!G.etat) return;
    G.n++; nouveauMot(); rendre(); scrollTo({ top: 0 });
  }
}
const OUVRIR = { "j-traj": (v) => trajet(v), "j-trous": (v) => reponseTrous(v), "j-img": (v) => quelMuscle(v), "j-qui": (v) => quiSuisJe(v), "j-tri": (v) => triExpress(v), "j-mem": (v) => memory(v), "j-vf": () => vraiFaux(), "j-mot": () => motMystere() };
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
  if (act === "j-niv") { niveau = b.dataset.v; try { localStorage.setItem("anat-msq-niveau", niveau); } catch (x) {} const y = scrollY; rendre(); scrollTo({ top: y }); return; }
  if (act === "j-region") { region = b.dataset.v; try { localStorage.setItem("anat-msq-region", region); } catch (x) {} const y = scrollY; rendre(); scrollTo({ top: y }); const c = document.querySelector(`[data-act="j-region"][data-v="${region}"]`); if (c) c.focus({ preventScroll: true }); return; }
  if (act === "j-leg") { legender(b.dataset.id, niveau); scrollTo({ top: 0 }); return; }
  if (act === "j-rep") { reperer(b.dataset.id); scrollTo({ top: 0 }); return; }
  if (act === "j-rep-tout") { reperer(null); scrollTo({ top: 0 }); return; }
  if (OUVRIR[act]) { stopTout(); OUVRIR[act](b.dataset.v); scrollTo({ top: 0 }); return; }
  if (!G) return;
  if (act === "j-quitter") { stopTout(); G = null; rendre(); scrollTo({ top: 0 }); }
  else if (act === "j-rejouer") relancer();
  else if (act === "j-reprendre") reprendre();
  else if (act === "j-go") demarrer();
  else if (act === "j-niveau") { niveau = b.dataset.v; try { localStorage.setItem("anat-msq-niveau", niveau); } catch (x) {} legender(G.id, niveau); scrollTo({ top: 0 }); }
  else if (act === "j-et") etiquette(+b.dataset.i);
  else if (act === "j-li") toucherLeg(+b.dataset.i);
  else if (act === "j-juge") juger(b.dataset.v);
  else if (act === "j-tout-voir") { G.rang.forEach((i) => { if (!G.etat[i]) G.etat[i] = "r"; }); G.cour = null; majLeg(); msg("Toutes les légendes sont affichées. « Tout masquer » pour recommencer."); }
  else if (act === "j-passer") valider(true);
  else if (act === "j-accepter") accepter();
  else if (act === "j-suivant") suivant();
  else if (act === "j-tr" && G.k === "traj") choisirTraj(+b.dataset.k);
  else if (act === "j-im" && G.k === "img") repondreImg(+b.dataset.k);
  else if (act === "j-trou" && G.k === "trous") toucherTrou(+b.dataset.k);
  else if (act === "j-mot-b" && G.k === "trous") placerMot(+b.dataset.k);
  else if (act === "j-trous-v" && G.k === "trous") validerTrous();
  else if (act === "j-qui-r" && G.k === "qui") devinerQui(+b.dataset.k);
  else if (act === "j-indice" && G.k === "qui") indiceQui();
  else if (act === "j-bac" && G.k === "tri") trier(+b.dataset.k);
  else if (act === "j-mc" && G.k === "mem") retourner(+b.dataset.k);
  else if (act === "j-vf-r" && G.k === "vf") jugerVf(+b.dataset.v);
  else if (act === "j-lettre" && G.k === "mot") lettre(b.dataset.v);
});
document.addEventListener("submit", (e) => { if (e.target.id === "jx-form") { e.preventDefault(); valider(false); } });
document.addEventListener("keydown", (e) => {
  if (!G || $("v-jeux").hidden) return;
  const g = e.target.closest && e.target.closest("#v-jeux .pl-c");
  if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (G.k === "leg") toucherLeg(+g.dataset.i); else if (G.k === "rep") toucherRep(+g.dataset.i); return; }
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (G.k === "vf" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); jugerVf(e.key === "ArrowRight" ? 1 : 0); }
  else if (G.k === "mot" && /^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); lettre(e.key.toUpperCase()); }
});
/* vrai ou faux : glisser la carte (droite = vrai, gauche = faux) */
let glisse = null;
document.addEventListener("pointerdown", (e) => {
  const c = e.target.closest && e.target.closest("#jx-vfc");
  if (!c || !G || G.k !== "vf" || G.rep) return;
  glisse = { x: e.clientX, id: e.pointerId, c, dx: 0 };
  try { c.setPointerCapture(e.pointerId); } catch (x) {}
});
document.addEventListener("pointermove", (e) => {
  if (!glisse || e.pointerId !== glisse.id) return;
  const dx = e.clientX - glisse.x;
  glisse.dx = dx;
  glisse.c.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
  glisse.c.classList.toggle("vers-d", dx > 40); glisse.c.classList.toggle("vers-g", dx < -40);
});
const lacher = (e) => {
  if (!glisse || e.pointerId !== glisse.id) return;
  const { dx, c } = glisse;
  glisse = null;
  if (e.type === "pointerup" && Math.abs(dx) > 70) jugerVf(dx > 0 ? 1 : 0);
  else { c.style.transform = ""; c.classList.remove("vers-d", "vers-g"); }
};
document.addEventListener("pointerup", lacher);
document.addEventListener("pointercancel", lacher);
/* quitter l'onglet Jeux arrête une partie minutée (pas de chrono qui tourne en arrière-plan) */
addEventListener("hashchange", () => { if (G && (G.tFin || G.tMem || G.minute) && !/^#jeux/.test(location.hash)) { stopTout(); G = null; } });

return { vueJeux, correspond, caseProche, enCours: () => !!G };
};
/* données exposées pour le contrôle des données (tests) */
H.jeux = { TRAJETS, PAQUETS, CLASSES, PAIRES, trouer };
})();
