/* Biophysique : lexique. Les mots de ce fichier sont soulignés dans le résumé, les annales, les corrections et les cartes ;
   un appui ouvre la définition (même bulle que la physiologie du SN : Définition, Plus simple, Autrement, Tout).
   { id, ch, t: terme, v: formes reconnues dans le texte, d: définition, m: mnémotechnique, s: plus simple, a: autrement }.
   Une forme n'appartient qu'à un terme. Sigles (majuscules) reconnus tels quels ; les autres mots acceptent la majuscule
   initiale et le pluriel en s. Les id ne changent jamais (liens #lexique/<id>). */
(function () {
"use strict";
const H = window.BIOPHY;
if (!H) return;
H.lexique = [
/* ------------------------------------------------------------ P2 · énergie */
{ id: "energie", ch: "energie", t: "Énergie", v: ["énergie"], d: "Capacité d'un système à produire un travail, de la chaleur ou un changement d'état. Grandeur non fondamentale (M·L²·T⁻²), exprimée en joules (J).", s: "Ce qui permet de faire bouger, chauffer ou transformer quelque chose.", a: "Une monnaie : elle change de forme (chimique, mécanique, thermique) mais le total se conserve." },
{ id: "cinetique", ch: "energie", t: "Énergie cinétique", v: ["énergie cinétique", "cinétique"], d: "Énergie liée au mouvement d'un corps : Ec = ½ m v² (J).", m: "Cinétique, comme cinéma : ce qui bouge.", s: "L'énergie de ce qui bouge ; elle quadruple quand la vitesse double." },
{ id: "potentielle", ch: "energie", t: "Énergie potentielle de pesanteur", v: ["énergie potentielle", "potentielle de position", "potentielle"], d: "Énergie liée à la position d'un corps dans le champ de pesanteur : Ep = m g h (J).", s: "L'énergie stockée par la hauteur : lever un bras la fait monter." },
{ id: "joule", ch: "energie", t: "Joule (J)", v: ["joule"], d: "Unité SI d'énergie et de travail : 1 J = 1 N·m = 1 kg·m²·s⁻². 1 kcal = 4,18 kJ.", s: "Soulever une pomme de 100 g d'un mètre : environ 1 J." },
{ id: "kcal", ch: "energie", t: "Kilocalorie (kcal)", v: ["kilocalorie", "kcal"], d: "Unité usuelle d'énergie en nutrition : 1 kcal = 4,18 kJ. Lipides ≈ 9 kcal/g, glucides et protides ≈ 4 kcal/g." },
{ id: "travail", ch: "energie", t: "Travail d'une force", v: ["travail mécanique", "travail utile", "travail"], d: "Énergie transférée par une force qui déplace son point d'application : W = F × d × cos θ (J). Nul si la force est perpendiculaire au déplacement ou s'il n'y a pas de déplacement.", m: "Pas de déplacement, pas de travail (mais une contraction isométrique coûte quand même de l'ATP).", s: "Ce que fournit une force quand elle fait avancer quelque chose dans son sens." },
{ id: "puissance", ch: "energie", t: "Puissance", v: ["puissance"], d: "Débit d'énergie : P = W / t = F × v. Unité : le watt (1 W = 1 J/s).", s: "La vitesse à laquelle l'énergie est dépensée ou fournie.", a: "Monter un escalier en marchant ou en courant : même travail, puissance différente." },
{ id: "watt", ch: "energie", t: "Watt (W)", v: ["watt"], d: "Unité SI de puissance : 1 W = 1 J/s. Corps au repos ≈ 80 – 100 W." },
{ id: "rendement", ch: "energie", t: "Rendement", v: ["rendement musculaire", "rendement"], d: "Rapport de l'énergie utile à l'énergie consommée. Muscle : ≈ 20 – 25 % ; le reste est dissipé en chaleur.", s: "La part de l'énergie qui sert vraiment ; le muscle en perd les trois quarts en chaleur." },
{ id: "atp", ch: "energie", t: "ATP", v: ["adénosine triphosphate", "ATP"], d: "Adénosine triphosphate : molécule qui fournit l'énergie de la contraction musculaire ; son hydrolyse libère ≈ 30 kJ/mol. Stock de quelques secondes, régénéré en permanence.", s: "La petite monnaie énergétique de la cellule." },
{ id: "metabolisme", ch: "energie", t: "Métabolisme de base", v: ["métabolisme de base"], d: "Dépense d'énergie minimale d'un sujet au repos, à jeun et à la neutralité thermique : ≈ 80 – 100 W chez l'adulte." },
{ id: "concentrique", ch: "energie", t: "Contraction concentrique", v: ["contraction concentrique", "concentrique"], d: "Le muscle se raccourcit en se contractant : travail moteur (positif)." },
{ id: "excentrique", ch: "energie", t: "Contraction excentrique", v: ["contraction excentrique", "excentrique"], d: "Le muscle s'allonge tout en se contractant (freinage) : travail résistant (négatif)." },
{ id: "isometrique", ch: "energie", t: "Contraction isométrique", v: ["contraction isométrique", "isométrique"], d: "Le muscle se contracte sans changer de longueur : travail mécanique nul, mais consommation d'ATP et production de chaleur." },
{ id: "aerobie", ch: "energie", t: "Voie aérobie", v: ["voie aérobie", "aérobie"], d: "Régénération de l'ATP par oxydation des glucides et des lipides en présence d'oxygène : puissance modérée, durée quasi illimitée." },
{ id: "lactique", ch: "energie", t: "Voie anaérobie lactique", v: ["anaérobie lactique", "voie lactique", "lactique"], d: "Régénération de l'ATP par la glycolyse sans oxygène, avec production de lactate : puissante, quelques minutes." },
{ id: "alactique", ch: "energie", t: "Voie anaérobie alactique", v: ["anaérobie alactique", "alactique"], d: "Régénération de l'ATP par la phosphocréatine : très puissante, environ 10 secondes (sprint, saut)." },

/* ------------------------------------------------------------ P2 · ondes */
{ id: "onde", ch: "ondes", t: "Onde mécanique", v: ["onde mécanique", "onde"], d: "Propagation d'une perturbation dans un milieu matériel, avec transport d'énergie mais sans transport de matière.", s: "Une vague passe, l'eau reste sur place.", a: "La ola dans un stade : la vague fait le tour, chaque spectateur reste à sa place." },
{ id: "transversale", ch: "ondes", t: "Onde transversale", v: ["onde transversale", "transversale"], d: "Le milieu vibre perpendiculairement à la direction de propagation (corde, onde de cisaillement)." },
{ id: "longitudinale", ch: "ondes", t: "Onde longitudinale", v: ["onde longitudinale", "longitudinale"], d: "Le milieu vibre dans la direction de propagation, par compressions et dilatations (son, ultrasons)." },
{ id: "frequence", ch: "ondes", t: "Fréquence", v: ["fréquence"], d: "Nombre d'oscillations par seconde : f = 1 / T, en hertz (Hz).", s: "Combien de fois par seconde ça vibre." },
{ id: "hertz", ch: "ondes", t: "Hertz (Hz)", v: ["hertz"], d: "Unité de fréquence : 1 Hz = 1 oscillation par seconde (s⁻¹)." },
{ id: "periode", ch: "ondes", t: "Période", v: ["période"], d: "Durée d'une oscillation complète : T = 1 / f, en secondes." },
{ id: "lambda", ch: "ondes", t: "Longueur d'onde", v: ["longueur d'onde"], d: "Distance parcourue par l'onde pendant une période : λ = v / f (m).", s: "La distance entre deux crêtes." },
{ id: "celerite", ch: "ondes", t: "Célérité", v: ["célérité", "vitesse de propagation"], d: "Vitesse de propagation d'une onde : v = λ × f. Elle dépend seulement du milieu (air ≈ 340 m/s, tissus mous ≈ 1 540 m/s).", m: "Le milieu fixe la célérité ; la source fixe la fréquence." },
{ id: "amplitude", ch: "ondes", t: "Amplitude", v: ["amplitude"], d: "Écart maximal de la grandeur qui oscille par rapport à sa position d'équilibre. L'énergie transportée est proportionnelle au carré de l'amplitude." },
{ id: "intensite", ch: "ondes", t: "Intensité d'une onde", v: ["intensité sonore", "intensité acoustique"], d: "Puissance transportée par unité de surface : I = P / S, en W/m²." },
{ id: "decibel", ch: "ondes", t: "Décibel (dB)", v: ["décibel", "dB"], d: "Niveau sonore : L = 10 log₁₀(I / I₀) avec I₀ = 10⁻¹² W/m². + 10 dB = intensité multipliée par 10 ; + 3 dB = doublée.", m: "+ 10 dB, × 10 ; + 3 dB, × 2." },
{ id: "resonance", ch: "ondes", t: "Résonance", v: ["résonance"], d: "Augmentation forte de l'amplitude d'un système excité à une fréquence proche de sa fréquence propre f₀.", s: "Pousser une balançoire au bon rythme : elle monte de plus en plus haut." },
{ id: "f0", ch: "ondes", t: "Fréquence propre", v: ["fréquence propre"], d: "Fréquence à laquelle un système oscille naturellement, fixée par sa masse et sa raideur : f₀ augmente avec la raideur et diminue avec la masse." },
{ id: "qualite", ch: "ondes", t: "Facteur de qualité (Q)", v: ["facteur de qualité"], d: "Mesure de l'amortissement d'un résonateur : Q élevé = peu amorti, résonance fine et longue (diapason ≈ 1 000) ; Q faible = très amorti (tissus biologiques ≈ 1 – 5)." },
{ id: "amortissement", ch: "ondes", t: "Amortissement", v: ["amortissement", "amorti"], d: "Perte progressive de l'énergie d'une oscillation (frottements, viscosité) : l'amplitude diminue." },
{ id: "battement", ch: "ondes", t: "Battement", v: ["battement"], d: "Variation lente de l'amplitude quand deux ondes de fréquences voisines se superposent ; fréquence du battement = |f₁ − f₂|.", a: "Deux diapasons à 440 et 442 Hz : le son « pulse » 2 fois par seconde." },
{ id: "synchronisation", ch: "ondes", t: "Synchronisation", v: ["synchronisation"], d: "Accord progressif des rythmes de plusieurs oscillateurs faiblement couplés (métronomes sur un même support)." },
{ id: "mrp", ch: "ondes", t: "MRP", v: ["MRP"], d: "Mécanisme respiratoire primaire : rythme crânien décrit en ostéopathie, ≈ 6 à 14 cycles par minute (0,1 – 0,23 Hz)." },

/* ------------------------------------------------------------ P2 · chaleur */
{ id: "chaleur", ch: "chaleur", t: "Chaleur", v: ["chaleur"], d: "Énergie échangée entre deux corps du fait de leur différence de température, du plus chaud vers le plus froid. En joules ; grandeur extensive.", s: "De l'énergie qui passe du chaud vers le froid." },
{ id: "temperature", ch: "chaleur", t: "Température", v: ["température"], d: "Grandeur d'état qui mesure l'agitation des particules d'un corps ; en kelvins (K) ou en degrés Celsius (°C) ; grandeur intensive.", s: "Le thermomètre dit l'état du corps, pas la quantité d'énergie qu'il contient." },
{ id: "kelvin", ch: "chaleur", t: "Kelvin (K)", v: ["kelvin"], d: "Unité SI de température absolue : T(K) = T(°C) + 273,15. Un écart de 1 K est égal à un écart de 1 °C." },
{ id: "extensive", ch: "chaleur", t: "Grandeur extensive", v: ["grandeur extensive", "extensive"], d: "Grandeur proportionnelle à la quantité de matière (masse, volume, chaleur) : elle s'additionne quand on réunit deux systèmes." },
{ id: "intensive", ch: "chaleur", t: "Grandeur intensive", v: ["grandeur intensive", "intensive"], d: "Grandeur indépendante de la quantité de matière (température, pression) : elle ne s'additionne pas." },
{ id: "c-massique", ch: "chaleur", t: "Chaleur massique", v: ["chaleur massique", "capacité thermique massique"], d: "Énergie nécessaire pour élever de 1 K la température de 1 kg d'un corps : Q = m c ΔT ; c en J·kg⁻¹·K⁻¹ (eau ≈ 4 180).", s: "L'eau chauffe et refroidit lentement : il lui faut beaucoup d'énergie." },
{ id: "conductivite", ch: "chaleur", t: "Conductivité thermique (λ)", v: ["conductivité thermique"], d: "Aptitude d'un matériau à conduire la chaleur, en W·m⁻¹·K⁻¹ : élevée pour les métaux, très faible pour l'air (isolant).", a: "Le métal paraît plus froid que le bois à la même température : il enlève plus vite la chaleur de la peau." },
{ id: "conduction", ch: "chaleur", t: "Conduction", v: ["conduction"], d: "Transfert de chaleur par contact direct, de proche en proche, sans déplacement de matière. ≈ 3 % des pertes au repos." },
{ id: "convection", ch: "chaleur", t: "Convection", v: ["convection"], d: "Transfert de chaleur par un fluide en mouvement (air, eau) au contact de la peau. ≈ 15 % des pertes au repos ; augmente avec le vent." },
{ id: "rayonnement", ch: "chaleur", t: "Rayonnement", v: ["rayonnement"], d: "Transfert de chaleur par ondes électromagnétiques (infrarouge), sans contact ni milieu matériel ; tout corps au-dessus de 0 K rayonne. Premier mode de perte au repos (≈ 60 %)." },
{ id: "evaporation", ch: "chaleur", t: "Évaporation", v: ["évaporation"], d: "Perte de chaleur par vaporisation de l'eau (sueur, respiration) : ≈ 22 % au repos, ≈ 80 % à l'effort. Seul mode efficace quand l'air est plus chaud que la peau." },
{ id: "thermoneutralite", ch: "chaleur", t: "Thermoneutralité", v: ["thermoneutralité"], d: "Zone de température ambiante où le corps maintient sa température centrale sans frisson ni sudation, avec une dépense minimale." },

/* ------------------------------------------------------------ P1 · histoire des sciences */
{ id: "falsifiabilite", ch: "histoire", t: "Falsifiabilité (réfutabilité)", v: ["falsifiabilité", "réfutabilité", "réfutable"], d: "Critère proposé par Karl Popper (1934) : une théorie n'est scientifique que si une expérience peut, en principe, la contredire.", s: "Une théorie scientifique doit pouvoir être prise en défaut.", a: "« Tous les cygnes sont blancs » est scientifique : un seul cygne noir suffit à la réfuter." },
{ id: "godel", ch: "histoire", t: "Théorème d'incomplétude de Gödel", v: ["théorème d'incomplétude", "Gödel"], d: "Dans un système formel cohérent assez riche pour contenir l'arithmétique, il existe des propositions vraies mais indémontrables : un tel système ne peut être à la fois complet et cohérent." },
{ id: "methode", ch: "histoire", t: "Méthode scientifique", v: ["méthode scientifique"], d: "Démarche observation, hypothèse, expérimentation, interprétation ; les hypothèses doivent pouvoir être réfutées par l'expérience." },

/* ------------------------------------------------------------ P1 · outils de calcul */
{ id: "scalaire", ch: "calcul", t: "Scalaire", v: ["scalaire"], d: "Grandeur entièrement décrite par un nombre (masse, température, énergie), par opposition à un vecteur." },
{ id: "vecteur", ch: "calcul", t: "Vecteur", v: ["vecteur"], d: "Objet décrit par une norme, une direction et un sens (force, vitesse, accélération).", s: "Une flèche : sa longueur, son orientation et le côté où elle pointe." },
{ id: "norme", ch: "calcul", t: "Norme d'un vecteur", v: ["norme"], d: "Longueur d'un vecteur ; pour une force, son intensité (en newtons)." },
{ id: "p-scalaire", ch: "calcul", t: "Produit scalaire", v: ["produit scalaire"], d: "A · B = ‖A‖ × ‖B‖ × cos θ : un nombre, nul si les vecteurs sont perpendiculaires. Sert à projeter une force sur un axe.", m: "Scalaire, cosinus : « ce qui va dans le même sens »." },
{ id: "p-vectoriel", ch: "calcul", t: "Produit vectoriel", v: ["produit vectoriel"], d: "A ∧ B : vecteur perpendiculaire au plan de A et B, de norme ‖A‖ × ‖B‖ × sin θ, sens donné par la règle de la main droite. Anticommutatif ; nul si A et B sont colinéaires. Sert à calculer un moment (couple).", m: "Vectoriel, sinus : « ce qui fait tourner »." },
{ id: "associativite", ch: "calcul", t: "Associativité", v: ["associative", "associativité"], d: "(a + b) + c = a + (b + c) : l'ordre des regroupements ne change pas le résultat." },
{ id: "commutativite", ch: "calcul", t: "Commutativité", v: ["commutative", "commutativité", "commutatif"], d: "a + b = b + a : l'ordre des termes ne change pas le résultat. Le produit vectoriel n'est pas commutatif (anticommutatif)." },
{ id: "distributivite", ch: "calcul", t: "Distributivité", v: ["distributive", "distributivité"], d: "a × (b + c) = a × b + a × c : multiplier une somme revient à multiplier chacun de ses termes." },
{ id: "rationnel", ch: "calcul", t: "Nombre rationnel (ℚ)", v: ["nombre rationnel", "rationnel"], d: "Quotient de deux entiers (b ≠ 0) : ⅓, 2,5, − 4. Son écriture décimale est finie ou périodique." },
{ id: "irrationnel", ch: "calcul", t: "Nombre irrationnel", v: ["irrationnel"], d: "Réel qui n'est pas un quotient d'entiers : √2, π ; écriture décimale infinie et non périodique." },
{ id: "decimal", ch: "calcul", t: "Nombre décimal", v: ["nombre décimal", "décimal"], d: "Nombre qui s'écrit avec un nombre fini de chiffres après la virgule (2,5) ; appartient à ℚ, donc à ℝ et à ℂ." },

/* ------------------------------------------------------------ P1 · mouvement */
{ id: "repere", ch: "mouvement", t: "Repère", v: ["repère"], d: "Point origine O et trois axes orientés (vecteurs unitaires) qui donnent la position d'un point par ses coordonnées." },
{ id: "referentiel", ch: "mouvement", t: "Référentiel", v: ["référentiel"], d: "Objet de référence par rapport auquel on étudie un mouvement, muni d'un repère d'espace et d'une horloge.", a: "Assis dans un train, on est immobile par rapport au wagon mais en mouvement par rapport au quai." },
{ id: "galileen", ch: "mouvement", t: "Référentiel galiléen", v: ["référentiel galiléen", "galiléen"], d: "Référentiel dans lequel le principe d'inertie est vérifié (le référentiel terrestre l'est à peu près pour des mouvements courts)." },
{ id: "trajectoire", ch: "mouvement", t: "Trajectoire", v: ["trajectoire"], d: "Ensemble des positions successives d'un point au cours du mouvement, dans un référentiel donné." },
{ id: "acceleration", ch: "mouvement", t: "Accélération", v: ["accélération"], d: "Variation de la vitesse par unité de temps, en m·s⁻² (vecteur)." },
{ id: "force", ch: "mouvement", t: "Force", v: ["force"], d: "Action mécanique capable de modifier le mouvement ou de déformer un corps ; décrite par un vecteur (norme, direction, sens) et un point d'application. Unité : le newton (N = kg·m·s⁻²)." },
{ id: "poids", ch: "mouvement", t: "Poids", v: ["poids"], d: "Force exercée par la pesanteur sur un corps : P = m × g (g ≈ 9,8 m/s²), en newtons ; à ne pas confondre avec la masse (kg)." },
{ id: "moment", ch: "mouvement", t: "Moment d'une force (couple)", v: ["moment d'une force", "couple"], d: "Effet de rotation d'une force autour d'un point O : M = OM ∧ F (N·m), M étant le point d'application. D'autant plus grand que le bras de levier est long.", s: "Ce qui fait tourner : la même force tourne plus fort loin de l'axe." },
{ id: "levier", ch: "mouvement", t: "Bras de levier", v: ["bras de levier"], d: "Distance perpendiculaire entre l'axe de rotation et la ligne d'action de la force ; moment = force × bras de levier.", a: "Une porte s'ouvre facilement par la poignée, difficilement près des gonds." },
{ id: "masse-centre", ch: "mouvement", t: "Centre de masse", v: ["centre de masse", "centre de gravité", "barycentre"], d: "Point où l'on peut considérer toute la masse du système concentrée ; point d'application du poids. Debout, chez l'adulte : en avant de S2 environ." },
{ id: "sustentation", ch: "mouvement", t: "Polygone de sustentation", v: ["polygone de sustentation"], d: "Surface au sol délimitée par le contour des points d'appui ; équilibre statique tant que la projection verticale du centre de masse y reste.", s: "La zone entre les pieds où le centre de masse doit tomber pour ne pas tomber soi-même." },
{ id: "inertie", ch: "mouvement", t: "Principe d'inertie", v: ["principe d'inertie", "inertie"], d: "1re loi de Newton : dans un référentiel galiléen, un corps soumis à des forces qui se compensent reste immobile ou garde un mouvement rectiligne uniforme." },
{ id: "pfd", ch: "mouvement", t: "Principe fondamental de la dynamique", v: ["principe fondamental de la dynamique", "PFD"], d: "2e loi de Newton : dans un référentiel galiléen, ΣF = m × a." },
{ id: "reciproques", ch: "mouvement", t: "Principe des actions réciproques", v: ["principe des actions réciproques", "actions réciproques", "action-réaction"], d: "3e loi de Newton : si A exerce une force sur B, B exerce sur A une force de même norme, même direction et sens opposé." },
{ id: "cartesiennes", ch: "mouvement", t: "Coordonnées cartésiennes", v: ["cartésiennes"], d: "Position donnée par (x, y, z) sur trois axes perpendiculaires : translations, mouvements complexes." },
{ id: "polaires", ch: "mouvement", t: "Coordonnées polaires", v: ["polaires"], d: "Position dans un plan donnée par une distance r et un angle θ : rotations dans un plan." },
{ id: "cylindriques", ch: "mouvement", t: "Coordonnées cylindriques", v: ["cylindriques"], d: "Coordonnées polaires (r, θ) plus une hauteur z : mouvements en spirale." },
{ id: "spheriques", ch: "mouvement", t: "Coordonnées sphériques", v: ["sphériques"], d: "Position donnée par une distance r et deux angles : mouvements sur une sphère (rotation d'une articulation sphéroïde)." },

/* ------------------------------------------------------------ P1 · grandeurs */
{ id: "grandeur", ch: "grandeurs", t: "Grandeur physique", v: ["grandeur physique", "grandeurs physiques"], d: "Propriété mesurable d'un phénomène, d'un objet ou d'un corps ; universelle. Sept grandeurs fondamentales, les autres en dérivent.", s: "Ce que l'on mesure (une longueur), pas la façon de l'exprimer (le mètre)." },
{ id: "unite", ch: "grandeurs", t: "Unité de mesure", v: ["unité de mesure"], d: "Référence utilisée pour exprimer une grandeur de façon quantitative ; dépend des cultures et des circonstances (mètre, pied, mile)." },
{ id: "si", ch: "grandeurs", t: "Système international (SI)", v: ["Système international"], d: "Système d'unités de référence : mètre, kilogramme, seconde, ampère, kelvin, mole, candela pour les sept grandeurs fondamentales." },
{ id: "mole", ch: "grandeurs", t: "Mole (mol)", v: ["mole"], d: "Unité SI de quantité de matière : 6,022 × 10²³ entités (nombre d'Avogadro). Symbole mol." },
{ id: "candela", ch: "grandeurs", t: "Candela (cd)", v: ["candela"], d: "Unité SI d'intensité lumineuse." },
{ id: "pression", ch: "grandeurs", t: "Pression", v: ["pression"], d: "Force par unité de surface : p = F / S, en pascals (1 Pa = 1 N/m² = kg·m⁻¹·s⁻²). Unités usuelles : mmHg, bar, atm." },
];
})();
