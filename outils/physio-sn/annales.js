/* Physiologie du SN : annales du contrôle continu (S1), reprises presque à l'identique d'une année à l'autre.
   Réponses rédigées à partir du corrigé qui circule et du cours, erreurs du corrigé corrigées (champ e, « Correction : »).
   { id, ch, t: titre, pts: barème (texte, absent s'il n'est pas connu), sc: thème, qs: [{ q, d: déclencheur (recto des cartes),
     r: réponse attendue, k: mots-clés (variantes séparées par « | »), o: [texte, bonne, pourquoi], e, m }], mq: question à
     plusieurs réponses { q, o, e } }. Les id ne changent jamais (clés de progression : <id>-0, <id>-1…, <id>-m). */
(function () {
"use strict";
const H = window.PHYSIOSN;
if (!H) return;
H.cas = [
{ id: "a1", ch: "organisation", t: "Question 1", pts: 3, sc: "Mission, masse, neurones et structures du système nerveux.",
  qs: [
  { q: "Quelle est la principale mission du système nerveux ?", d: "Mission principale du SN ?", r: "Maintenir l'homéostasie : garder les processus physiologiques dans des limites compatibles avec la vie (avec le système endocrinien).", k: ["homéostasie"],
    o: [["Maintenir l'homéostasie", 1], ["Produire des hormones", 0, "Système endocrinien."], ["Commander les mouvements volontaires", 0, "Mission secondaire."], ["Stocker la mémoire", 0, "Mission secondaire."]], m: "Homéo = semblable, stase = stable : garder le milieu intérieur stable." },
  { q: "Citer deux autres missions, « secondaires ».", d: "Deux missions secondaires du SN ?", r: "Deux parmi : les perceptions, les comportements, la mémoire, les mouvements volontaires.", k: ["perception|comportement|mémoire|mouvement", "perception|comportement|mémoire|mouvement"],
    o: [["Les perceptions et la mémoire", 1], ["La digestion et la respiration", 0, "Fonctions viscérales réglées, pas des missions du SN au sens du cours."], ["La production de sang", 0], ["La sécrétion d'insuline", 0]], m: "Petit Café, Même Matin : Perception, Comportement, Mémoire, Mouvement." },
  { q: "Combien pèse-t-il ?", d: "Masse du SN ?", r: "Environ 2 kg chez l'adulte, soit 3 % de la masse corporelle.", k: ["2 kg|2kg|deux kilo|2 kilo", "3 %|3%|3 pour"],
    o: [["Environ 2 kg, 3 % de la masse corporelle", 1], ["Environ 1,3 kg, 3 % de la masse", 0, "1,3 kg : l'encéphale seul."], ["Environ 5 kg", 0], ["Environ 500 g", 0]], e: "Correction : le corrigé qui circule écrit « 3 % du volume corporel » ; le livre parle de masse (poids)." },
  { q: "Combien compte-t-il de neurones ?", d: "Nombre de neurones ?", r: "Plusieurs milliards : environ 100 milliards dans l'encéphale (et 100 millions dans la moelle épinière).", k: ["milliard"],
    o: [["Environ 100 milliards", 1], ["Environ 100 millions", 0, "Moelle épinière seule (ou SN entérique)."], ["Environ 1 million", 0], ["Environ 10 000", 0]], e: "Valeur du cours. À vérifier : environ 86 milliards d'après les comptages récents." },
  { q: "Citer les différentes structures qui le composent.", d: "Structures du SN ?", r: "Encéphale, moelle épinière, nerfs crâniens et leurs ramifications, nerfs spinaux et leurs ramifications, ganglions, plexus entériques, récepteurs sensoriels.", k: ["encéphale", "moelle", "crânien", "spinaux|spinal|rachidien", "ganglion", "entérique", "récepteur"],
    o: [["Encéphale, moelle, nerfs crâniens et spinaux, ganglions, plexus entériques, récepteurs sensoriels", 1], ["Encéphale, moelle, hypophyse, thyroïde", 0, "Glandes endocrines."], ["Encéphale et moelle seulement", 0, "Seulement le SNC."], ["Nerfs, muscles et tendons", 0]], m: "Sept éléments : 2 centraux (encéphale, moelle), 2 sortes de nerfs, puis ganglions, plexus, récepteurs." } ],
  mq: { q: "À propos du système nerveux :", o: [["Sa mission principale est l'homéostasie", 1], ["Il pèse environ 2 kg", 1], ["Il comprend les ganglions et les récepteurs sensoriels", 1], ["Il pèse environ 10 % de la masse corporelle", 0, "3 %."], ["L'encéphale compte environ 100 millions de neurones", 0, "100 milliards ; 100 millions dans la moelle."]], e: "" } },

{ id: "a2", ch: "signaux", t: "Question 2", pts: 6, sc: "Signaux électriques et potentiel de repos.",
  qs: [
  { q: "Quels sont les deux grands types de signaux électriques qui parcourent le neurone ?", d: "Deux signaux électriques du neurone ?", r: "Les potentiels gradués (PG), pour les courtes distances, et les potentiels d'action (PA, ou influx nerveux), pour les courtes et les longues distances.", k: ["gradué|PG", "potentiel d'action|PA|influx"],
    o: [["Potentiels gradués et potentiels d'action", 1], ["Potentiels de repos et potentiels de membrane", 0], ["PPSE et PPSI seulement", 0, "Ce sont des potentiels gradués particuliers."], ["Courant continu et courant alternatif", 0]] },
  { q: "Expliquer brièvement comment un potentiel de repos de la membrane peut exister alors que les milieux intra- et extracellulaire sont électriquement neutres.", d: "Milieux neutres, et pourtant un potentiel de repos : pourquoi ?", rc: "Séparation de charges limitée au voisinage de la membrane : ions négatifs contre la face interne, positifs contre la face externe ; environ −70 mV.",
    r: "Faible accumulation d'ions négatifs dans le cytoplasme, juste contre la face interne de la membrane, et faible accumulation d'ions positifs dans le liquide extracellulaire, juste contre la face externe. Cette séparation de charges, limitée au voisinage de la membrane, est une énergie potentielle mesurée en millivolts (environ −70 mV) ; le reste des deux milieux reste neutre. Plus la répartition est inégale, plus le potentiel est grand.",
    k: ["négatif|anion", "interne", "positif|cation", "externe", "voisinage|proximité|contre la membrane|près de la membrane|adjacent", "séparation|énergie potentielle", "70"],
    o: [["Des charges opposées s'accumulent de part et d'autre de la membrane, seulement à son voisinage", 1], ["Tout le cytoplasme est chargé négativement", 0, "Il est neutre hors du voisinage de la membrane."], ["Les pompes produisent un courant d'électrons", 0, "Le courant biologique est fait d'ions."], ["Le liquide extracellulaire est entièrement positif", 0]],
    m: "Comme une pile : les charges sont rangées contre la membrane, pas dans tout le volume.", e: "Annoncé au partiel : « +++++ » dans les notes de cours." },
  { q: "Quelle loi régit la naissance d'un PA ?", d: "Loi de naissance du PA ?", r: "La loi du tout ou rien : le PA ne naît que si la dépolarisation atteint le seuil d'excitation (environ −55 mV), et il a alors toujours la même amplitude.", k: ["tout ou rien", "seuil|55"],
    o: [["La loi du tout ou rien", 1], ["La loi de Fick", 0, "Diffusion."], ["La loi d'Ohm", 0], ["La loi de Laplace", 0]] } ],
  mq: { q: "À propos du potentiel de repos et du PA :", o: [["Le potentiel de repos vaut en général −70 mV", 1], ["Le PA obéit à la loi du tout ou rien", 1], ["Le seuil d'excitation est d'environ −55 mV", 1], ["Le PG garde la même amplitude sur de longues distances", 0, "Il s'atténue."], ["Le cytoplasme est négatif dans tout son volume", 0]], e: "" } },

{ id: "a3", ch: "organisation", t: "Question 3", pts: 2, sc: "Système nerveux entérique.",
  qs: [
  { q: "Dans le SN entérique, donner un exemple d'information transmise par les neurones sensitifs.", d: "SNE : ce que détectent les neurones sensitifs ?", rc: "Étirement de la paroi digestive (mécanorécepteurs) et composition chimique du contenu, comme le pH (chimiorécepteurs).", r: "Les récepteurs de la paroi du tube digestif détectent l'étirement de la paroi (mécanorécepteurs) et les variations chimiques du contenu, comme le pH (chimiorécepteurs).", k: ["étirement|distension|étire", "chimique|pH|acid"],
    o: [["L'étirement de la paroi ou le pH du contenu", 1], ["La position du genou", 0, "Proprioception."], ["La lumière", 0], ["La pression artérielle", 0, "Barorécepteurs, SNA."]] },
  { q: "Donner deux exemples d'actions régies par les neurones moteurs du SN entérique.", d: "SNE : deux actions motrices ?", rc: "Contraction des muscles lisses (péristaltisme) ; sécrétions des organes digestifs (et cellules endocrines).", r: "La contraction des muscles lisses du tube digestif (péristaltisme, progression du bol alimentaire) ; les sécrétions des organes digestifs ; l'activité des cellules endocrines digestives.", k: ["muscle lisse|péristaltisme|contraction|motricité", "sécrétion|endocrine|glande"],
    o: [["Le péristaltisme et les sécrétions digestives", 1], ["La contraction des muscles squelettiques de l'abdomen", 0, "SN somatique."], ["Le rythme cardiaque", 0], ["La déglutition volontaire", 0]] },
  { q: "Quelle partie du SNA est la plus active dans le tube digestif ?", d: "Partie du SNA la plus active dans la digestion ?", r: "Le système nerveux parasympathique (repos et digestion).", k: ["parasympathique"],
    o: [["Le parasympathique", 1], ["Le sympathique", 0, "Actions d'urgence : il freine la digestion."], ["Le somatique", 0], ["Le SNC", 0]], m: "Para-sympa : la sieste après le repas." } ],
  mq: { q: "Le SN entérique :", o: [["Compte environ 100 millions de neurones", 1], ["Commande les muscles lisses digestifs", 1], ["Détecte les variations de pH", 1], ["Commande les muscles squelettiques de la paroi abdominale", 0], ["Dépend entièrement du SNC pour fonctionner", 0, "Il fonctionne de façon autonome."]], e: "" } },

{ id: "a4", ch: "signaux", t: "Question 4", pts: 5.5, sc: "Canaux ioniques de la membrane du neurone.",
  qs: [
  { q: "Citer les quatre types de canaux ioniques de la membrane du neurone, et expliquer brièvement le fonctionnement de chacun.", d: "Quatre canaux ioniques et leur fonctionnement ?", rc: "Fuite : ouverture au hasard. Voltage-dépendants : variation du potentiel. Ligand-dépendants : fixation d'une molécule. Mécanosensibles : stimulation mécanique.",
    r: "Canaux de fuite (fonction passive) : s'ouvrent et se ferment au hasard, de façon irrégulière et imprévisible. Canaux voltage-dépendants : s'ouvrent en réponse à une variation du potentiel de membrane. Canaux ligand-dépendants : s'ouvrent quand une molécule précise s'y fixe (neurotransmetteur, hormone, ion). Canaux mécanosensibles : s'ouvrent en réponse à une stimulation mécanique (étirement, pression, vibration).",
    k: ["fuite|passive", "voltage", "ligand", "mécano", "hasard|irrégulière|imprévisible|aléatoire", "potentiel de membrane|variation", "chimique|neurotransmetteur|molécule", "étirement|mécanique|pression"],
    o: [["Fuite, voltage-dépendants, ligand-dépendants, mécanosensibles", 1], ["Sodium, potassium, calcium, chlore", 0, "Classement par ion, pas par mode d'ouverture."], ["Fuite, voltage-dépendants, pompes, transporteurs", 0, "Les pompes ne sont pas des canaux."], ["Rapides, lents, ouverts, fermés", 0]], m: "« Faites Vite, Le Match » : Fuite, Voltage, Ligand, Mécano." },
  { q: "Pour trois d'entre eux, indiquer le phénomène électrique auquel ils participent.", d: "Canaux : lequel fait quel signal ?", rc: "Voltage-dépendants : PA. Ligand-dépendants et mécanosensibles : potentiels gradués.", r: "Voltage-dépendants : production et propagation des PA. Ligand-dépendants : potentiels gradués (postsynaptiques). Mécanosensibles : potentiels gradués (récepteurs).", k: ["voltage", "potentiel d'action|PA", "ligand", "mécano", "gradué|PG"],
    o: [["Voltage : PA ; ligand et mécano : PG", 1], ["Voltage : PG ; ligand : PA", 0, "Inversé."], ["Fuite : PA", 0, "Les canaux de fuite entretiennent le repos."], ["Tous : PA", 0]] } ],
  mq: { q: "Associations justes :", o: [["Canal voltage-dépendant : potentiel d'action", 1], ["Canal ligand-dépendant : potentiel postsynaptique", 1], ["Canal mécanosensible : potentiel gradué", 1], ["Canal de fuite : potentiel d'action", 0], ["Canal ligand-dépendant : s'ouvre à l'étirement", 0, "Mécanosensible."]], e: "" } },

{ id: "a5", ch: "cellules", t: "Question 5", pts: 4.5, sc: "Cellules gliales.",
  qs: [
  { q: "Citer les différents types de cellules gliales et leur localisation (SNC ou SNP).", d: "Six gliocytes et leur localisation ?", r: "SNC : astrocytes, oligodendrocytes, cellules microgliales, épendymocytes. SNP : neurolemmocytes (cellules de Schwann), cellules satellites.", k: ["astrocyte", "oligodendrocyte", "microgli", "épendymocyte", "Schwann|neurolemmocyte", "satellite"],
    o: [["SNC : astrocytes, oligodendrocytes, microglie, épendymocytes ; SNP : Schwann, satellites", 1], ["SNC : Schwann, satellites ; SNP : astrocytes, oligodendrocytes", 0, "Inversé."], ["SNC : astrocytes, Schwann ; SNP : microglie", 0], ["Tous dans le SNC", 0]], m: "« Ah Oui, Ma Équipe » dans le SNC ; les deux S dans le SNP." },
  { q: "Citer trois différences entre les neurones et les cellules gliales.", d: "Trois différences neurone / gliocyte ?", rc: "Pas de PA dans les gliocytes ; ils se divisent chez l'adulte ; plus petits mais 5 à 50 fois plus nombreux.", r: "Les gliocytes ne produisent ni ne transmettent de PA ; ils peuvent se diviser et se multiplier chez l'adulte ; ils sont plus petits mais 5 à 50 fois plus nombreux.", k: ["potentiel d'action|PA|excitable", "divis|multipli", "petit", "nombreu|50"],
    o: [["Pas de PA, divisions possibles, plus petits mais 5 à 50 fois plus nombreux", 1], ["Plus grands, moins nombreux, excitables", 0], ["Pas de noyau, pas de mitochondries", 0], ["Seulement dans le SNP", 0]] } ],
  mq: { q: "Les cellules gliales :", o: [["Sont 5 à 50 fois plus nombreuses que les neurones", 1], ["Peuvent se multiplier chez l'adulte", 1], ["Forment la moitié du volume du SNC", 1], ["Produisent des potentiels d'action", 0], ["Sont plus grandes que les neurones", 0]], e: "« 5 à 50 fois » : valeur du cours. À vérifier : à peu près autant que de neurones d'après les comptages récents." } },

{ id: "a6", ch: "organisation", t: "Question 6", pts: 2.5, sc: "Fonctions et divisions du système nerveux.",
  qs: [
  { q: "Toutes les tâches du SN se regroupent en trois fonctions fondamentales : lesquelles ?", d: "Trois fonctions du SN ?", r: "Fonction sensorielle, fonction intégrative, fonction motrice.", k: ["sensoriel|sensitive", "intégrat", "motrice"],
    o: [["Sensorielle, intégrative, motrice", 1], ["Sensorielle, hormonale, motrice", 0], ["Volontaire, autonome, entérique", 0, "Divisions du SNP."], ["Réflexe, consciente, inconsciente", 0]], m: "S-I-M : Sentir, Intégrer, Mouvoir." },
  { q: "En quels deux sous-systèmes le SN est-il divisé ?", d: "Deux sous-systèmes du SN ?", r: "Le système nerveux central (SNC) et le système nerveux périphérique (SNP).", k: ["central|SNC", "périphérique|SNP"],
    o: [["SNC et SNP", 1], ["Sympathique et parasympathique", 0, "Divisions du SNA."], ["Somatique et autonome", 0, "Divisions du SNP."], ["Encéphale et moelle", 0, "Composants du SNC."]] },
  { q: "Donner les parties qui composent l'un d'eux.", d: "Composition du SNC (ou du SNP) ?", r: "SNC : encéphale et moelle épinière. Ou SNP : nerfs crâniens et spinaux et leurs ramifications, ganglions, récepteurs sensoriels (et plexus entériques).", k: ["encéphale|crânien|ganglion", "moelle|récepteur|spinaux"],
    o: [["SNC : encéphale et moelle épinière", 1], ["SNC : encéphale et nerfs crâniens", 0, "Les nerfs crâniens sont dans le SNP."], ["SNP : moelle et ganglions", 0, "La moelle est dans le SNC."], ["SNP : encéphale et récepteurs", 0]] } ],
  mq: { q: "À propos des divisions du SN :", o: [["Le SNC comprend l'encéphale et la moelle épinière", 1], ["Les ganglions font partie du SNP", 1], ["Le SNP comprend les récepteurs sensoriels", 1], ["La moelle épinière fait partie du SNP", 0], ["Les nerfs crâniens font partie du SNC", 0]], e: "" } },

{ id: "a7", ch: "organisation", t: "Question 7", pts: 1.5, sc: "Nerfs.",
  qs: [
  { q: "Définir un nerf.", d: "Définition d'un nerf ?", rc: "Faisceau d'axones, avec tissu conjonctif et vaisseaux, hors de l'encéphale et de la moelle ; trajet et territoire précis.", r: "Faisceau de centaines à milliers d'axones, avec du tissu conjonctif et des vaisseaux sanguins, situé hors de l'encéphale et de la moelle épinière ; chaque nerf suit un trajet précis et innerve une région particulière du corps.", k: ["axone", "conjonctif|vaisseau", "ni dans|hors|en dehors|extérieur|pas dans", "trajet|région"],
    o: [["Faisceau d'axones, avec tissu conjonctif et vaisseaux, hors de l'encéphale et de la moelle", 1], ["Faisceau d'axones dans la moelle épinière", 0, "C'est un faisceau (tract) du SNC."], ["Amas de corps cellulaires hors du SNC", 0, "Ganglion."], ["Une seule fibre nerveuse", 0]] },
  { q: "Combien de paires de nerfs émergent du tronc cérébral, et combien de la moelle épinière ?", d: "Paires de nerfs : tronc cérébral ? moelle ?", r: "12 paires de nerfs crâniens émergent de l'encéphale (le cours dit : du tronc cérébral) ; 31 paires de nerfs spinaux émergent de la moelle épinière.", k: ["12|douze", "31|trente et un"],
    o: [["12 et 31", 1], ["31 et 12", 0, "Inversé."], ["10 et 33", 0], ["12 et 33", 0]], m: "12 mois, 31 jours.", e: "Précision : les nerfs I et II ne naissent pas du tronc cérébral ; réponse attendue : 12." } ],
  mq: { q: "À propos des nerfs :", o: [["Il existe 31 paires de nerfs spinaux", 1], ["Un nerf contient du tissu conjonctif et des vaisseaux", 1], ["Un nerf innerve une région précise", 1], ["Il existe 8 paires de nerfs crâniens", 0, "8 paires cervicales ; 12 crâniennes."], ["Un nerf se trouve dans la moelle", 0]], e: "" } },

{ id: "a8", ch: "organisation", t: "Question 8", pts: 3.75, sc: "SN somatique et SN autonome.",
  qs: [
  { q: "De quels éléments se compose le SN somatique ?", d: "Éléments du SN somatique ?", r: "De neurones sensitifs et de neurones moteurs.", k: ["sensitif", "moteur"],
    o: [["Neurones sensitifs et neurones moteurs", 1], ["Neurones sympathiques et parasympathiques", 0, "SNA."], ["Interneurones seulement", 0], ["Gliocytes seulement", 0]] },
  { q: "Quel est le rôle de chacun de ces éléments ?", d: "SN somatique : rôle des neurones sensitifs et moteurs ?", rc: "Sensitifs : informations des récepteurs somatiques vers le SNC. Moteurs : du SNC vers les muscles squelettiques seulement.", r: "Neurones sensitifs : transmettre au SNC les informations des récepteurs somatiques (peau, muscles, articulations, sens spéciaux). Neurones moteurs : conduire les influx du SNC vers les muscles squelettiques seulement.", k: ["récepteur", "SNC|central", "squelettique"],
    o: [["Sensitifs : récepteurs vers SNC ; moteurs : SNC vers muscles squelettiques", 1], ["Moteurs : vers muscles lisses et glandes", 0, "SNA."], ["Sensitifs : SNC vers muscles", 0], ["Moteurs : vers le cœur", 0]] },
  { q: "Quel est le point commun entre ce système et le SN autonome ? Et la différence ?", d: "SN somatique et SN autonome : point commun, différence ?", rc: "Commun : sous-systèmes du SNP, neurones sensitifs et moteurs. Différence : somatique = muscles squelettiques, volontaire ; autonome = muscles lisses, cœur, glandes, involontaire.", r: "Point commun : ce sont deux sous-systèmes du SNP, faits chacun de neurones sensitifs et moteurs. Différence : le SN somatique commande les muscles squelettiques, de façon volontaire ; le SN autonome commande muscles lisses, muscle cardiaque et glandes, de façon involontaire.", k: ["SNP|périphérique", "volontaire", "involontaire", "lisse|cardiaque|glande"],
    o: [["Deux sous-systèmes du SNP ; volontaire contre involontaire", 1], ["Deux parties du SNC", 0], ["Tous deux volontaires", 0], ["Tous deux sans neurones sensitifs", 0]], m: "Somatique = souhaité ; autonome = tout seul." } ],
  mq: { q: "Le SN autonome :", o: [["Fait partie du SNP", 1], ["Commande les muscles lisses, le cœur et les glandes", 1], ["A une activité involontaire", 1], ["Commande les muscles squelettiques", 0], ["Ne comprend pas de neurones sensitifs", 0, "Il en comprend (récepteurs des viscères et vaisseaux)."]], e: "" } },

{ id: "a9", ch: "cellules", t: "Question 9", pts: 5.5, sc: "Le neurone et la synapse.",
  qs: [
  { q: "Quelles sont les parties qui forment un neurone, et quelle est leur fonction ?", d: "Parties du neurone et leurs fonctions ?", rc: "Corps cellulaire : noyau, synthèses, survie. Dendrites : réception. Axone unique : émission, conduction de l'influx.", r: "Corps cellulaire : noyau et organites ; fabrique ce dont le neurone a besoin (protéines, neurotransmetteurs) et le maintient en vie. Dendrites : principales structures réceptrices. Axone, toujours unique : principale structure émettrice, conduit l'influx jusqu'aux terminaisons axonales.", k: ["corps cellulaire", "dendrite", "récept|reçoi", "axone", "émet|transmet|conduit|envoi"],
    o: [["Corps cellulaire, dendrites (réceptrices), axone (émetteur)", 1], ["Corps cellulaire, axone (récepteur), dendrites (émettrices)", 0, "Inversé."], ["Noyau, myéline, synapse", 0], ["Soma, glie, fente", 0]], m: "Dendrite = Demande ; Axone = Annonce." },
  { q: "Qu'est-ce qu'une synapse ?", d: "Définition d'une synapse ?", r: "Le point de communication entre deux neurones, ou entre un neurone et une cellule effectrice (muscle, glande).", k: ["communication|contact|jonction|transmission", "neurone", "effect|muscle|glande"],
    o: [["Point de communication entre deux neurones ou un neurone et une cellule effectrice", 1], ["Point de départ de l'axone", 0, "Cône d'implantation."], ["Interruption de la myéline", 0, "Nœud de Ranvier."], ["Regroupement de corps cellulaires", 0]] },
  { q: "Citer les trois types structuraux de neurones, avec un exemple de localisation ou de fonction pour chacun.", d: "Trois types structuraux de neurones, avec un exemple ?", rc: "Multipolaires : motoneurones. Bipolaires : rétine, oreille interne, aire olfactive. Unipolaires : ganglions spinaux.", r: "Multipolaires : la plupart des neurones du SNC, dont les motoneurones. Bipolaires : rétine, oreille interne, aire olfactive. Unipolaires : ganglions spinaux et crâniens (neurones sensitifs).", k: ["multipolaire", "bipolaire", "unipolaire", "rétine|oreille|olfact", "ganglion"],
    o: [["Multipolaires (SNC), bipolaires (rétine), unipolaires (ganglions spinaux)", 1], ["Multipolaires (rétine), bipolaires (ganglions), unipolaires (SNC)", 0], ["Sensitifs, moteurs, interneurones", 0, "Classement fonctionnel, pas structural."], ["Myélinisés, amyélinisés, mixtes", 0]] } ],
  mq: { q: "À propos du neurone :", o: [["L'axone est toujours unique", 1], ["Les dendrites sont les principales structures réceptrices", 1], ["Les neurones bipolaires se trouvent dans la rétine", 1], ["Les neurones unipolaires sont surtout dans le cortex", 0], ["Le corps cellulaire est la structure émettrice", 0]], e: "" } },

{ id: "a10", ch: "synapse", t: "Question 10", sc: "Du stimulus à la synapse.",
  qs: [
  { q: "Quel est le point commun entre un neurone et un myocyte ?", d: "Point commun neurone / myocyte ?", r: "Ce sont les deux types de cellules électriquement excitables : ils produisent des potentiels d'action.", k: ["excitab"],
    o: [["Tous deux électriquement excitables", 1], ["Tous deux se divisent chez l'adulte", 0], ["Tous deux myélinisés", 0], ["Tous deux sans noyau", 0]] },
  { q: "Lorsqu'un stimulus suffisant s'exerce sur le neurone, quel phénomène se produit ?", d: "Stimulus suffisant sur un neurone : que se passe-t-il ?", rc: "Potentiel gradué ; au seuil (environ −55 mV) à la zone gâchette, potentiel d'action par les canaux voltage-dépendants.", r: "Un potentiel gradué qui, s'il atteint le seuil d'excitation (environ −55 mV) à la zone gâchette, déclenche un potentiel d'action par l'ouverture des canaux voltage-dépendants.", k: ["gradué|PG", "seuil|55", "potentiel d'action|PA", "gâchette|cône|voltage"],
    o: [["Un PG puis, au seuil, un PA", 1], ["Une hyperpolarisation durable", 0], ["Une libération de neurotransmetteur directement par la dendrite", 0], ["Une division du neurone", 0]] },
  { q: "Jusqu'où se propage-t-il ?", d: "Jusqu'où se propage le PA ?", r: "Le long de l'axone, sans perdre d'amplitude, jusqu'aux terminaisons axonales (boutons terminaux), donc jusqu'à la synapse.", k: ["axone", "terminaison|bouton|synapse"],
    o: [["Jusqu'aux terminaisons axonales", 1], ["Jusqu'aux dendrites du même neurone", 0, "Sens unique, vers l'avant."], ["Seulement sur quelques micromètres", 0, "C'est le PG."], ["Jusqu'au noyau", 0]] },
  { q: "Que se passe-t-il à cette extrémité pour transmettre le phénomène au neurone suivant ?", d: "Au bouton terminal : comment le signal passe au neurone suivant ?", rc: "Entrée de Ca²⁺ → exocytose des vésicules → neurotransmetteur fixé sur les récepteurs postsynaptiques → PPSE ou PPSI.", r: "Le PA ouvre des canaux calciques voltage-dépendants : le Ca²⁺ entre et déclenche l'exocytose des vésicules synaptiques. Les neurotransmetteurs libérés dans la fente synaptique se fixent sur les récepteurs de la membrane postsynaptique (canaux ligand-dépendants), qui s'ouvrent : un potentiel postsynaptique naît, excitateur (PPSE) ou inhibiteur (PPSI).", k: ["calci|Ca", "exocytose|vésicule", "neurotransmetteur", "fente", "récepteur", "postsynaptique|PPSE|PPSI"],
    o: [["Entrée de Ca²⁺, exocytose, neurotransmetteurs fixés sur des récepteurs postsynaptiques", 1], ["Le PA saute directement par la fente", 0, "Seulement dans une synapse électrique."], ["Entrée de K⁺ qui libère la myéline", 0], ["Le neurotransmetteur entre dans le noyau du neurone suivant", 0]], m: "Ca²⁺ catapulte les vésicules." } ],
  mq: { q: "Dans une synapse chimique :", o: [["Le Ca²⁺ déclenche l'exocytose", 1], ["La fente mesure 20 à 50 nm", 1], ["La transmission se fait dans un seul sens", 1], ["Le signal reste électrique de bout en bout", 0], ["Les récepteurs sont sur la membrane présynaptique", 0, "Postsynaptique."]], e: "" } },

{ id: "a11", ch: "cellules", t: "Question 11", sc: "Fonctions des gliocytes, destruction des neurones, myéline.",
  qs: [
  { q: "Citer trois types de cellules gliales, avec deux fonctions pour chacun.", d: "Trois gliocytes, deux fonctions chacun ?", rc: "Astrocytes : BHE, soutien. Oligodendrocytes : myéline du SNC. Microglie : phagocytose, défense. Épendymocytes : LCR. Schwann : myéline du SNP, régénération. Satellites : soutien des ganglions.", r: "Astrocytes : barrière hémato-encéphalique (protection contre les substances du sang), soutien, maintien du milieu chimique propice aux influx. Oligodendrocytes : formation et entretien de la myéline du SNC, sur plusieurs axones. Microglie : phagocytose, défense. Épendymocytes : production du LCR et aide à sa circulation, barrière sang-LCR. Neurolemmocytes : myéline d'un segment d'axone dans le SNP, régénération. Cellules satellites : soutien des corps cellulaires des ganglions, régulation des échanges avec le liquide interstitiel.",
    k: ["astrocyte|oligodendrocyte|microgli|épendymocyte|Schwann|neurolemmocyte|satellite", "barrière|myéline|phagocyt|LCR|soutien|échange|régénér"],
    o: [["Astrocytes : BHE et soutien ; microglie : phagocytose et défense ; épendymocytes : LCR et barrière sang-LCR", 1], ["Astrocytes : myéline du SNP", 0, "Neurolemmocytes."], ["Microglie : production du LCR", 0, "Épendymocytes."], ["Satellites : phagocytose", 0, "Microglie."]] },
  { q: "Quand des neurones sont détruits, que se passe-t-il ?", d: "Neurones détruits : conséquences ?", rc: "Presque jamais remplacés, place comblée par les gliocytes. Réparation possible dans le SNP (corps cellulaire intact, Schwann), quasi nulle dans le SNC.", r: "Ils ne sont presque jamais remplacés : les gliocytes, qui peuvent se multiplier, comblent la place. SNP : un axone ou une dendrite myélinisés peuvent se réparer si le corps cellulaire est intact et si les cellules de Schwann restent actives. SNC : réparation quasi inexistante ; seule une petite neurogenèse persiste dans l'hippocampe.", k: ["glio|glie|gliale", "corps cellulaire", "Schwann|neurolemmocyte", "SNC|central"],
    o: [["Pas de remplacement ; les gliocytes comblent ; réparation possible dans le SNP si corps cellulaire intact et Schwann actives", 1], ["Les neurones voisins se divisent pour les remplacer", 0], ["Réparation complète dans le SNC", 0], ["La microglie se transforme en neurones", 0]] },
  { q: "Quels sont les deux types de cellules gliales qui fabriquent la myéline ?", d: "Deux gliocytes qui fabriquent la myéline ?", r: "Les oligodendrocytes (SNC) et les neurolemmocytes, ou cellules de Schwann (SNP).", k: ["oligodendrocyte", "Schwann|neurolemmocyte"],
    o: [["Oligodendrocytes et neurolemmocytes", 1], ["Astrocytes et satellites", 0], ["Microglie et épendymocytes", 0], ["Oligodendrocytes et astrocytes", 0]] },
  { q: "Quelle est leur différence principale ?", d: "Oligodendrocyte et neurolemmocyte : différence principale ?", rc: "Neurolemmocyte : un segment d'un seul axone, neurolemme qui guide la repousse. Oligodendrocyte : segments de plusieurs axones, sans neurolemme.", r: "Un neurolemmocyte myélinise un seul segment d'un seul axone (environ 1 mm) ; un oligodendrocyte myélinise, par une quinzaine de prolongements, des segments de plusieurs axones. Le neurolemmocyte forme en plus un neurolemme qui guide la repousse de l'axone ; l'oligodendrocyte n'en forme pas.", k: ["seul|un segment|1 segment|unique", "plusieurs", "neurolemme|repousse|régénér"],
    o: [["Un segment d'un seul axone, contre des segments de plusieurs axones", 1], ["L'un fait de la myéline blanche, l'autre grise", 0], ["L'oligodendrocyte est dans le SNP", 0], ["Le neurolemmocyte myélinise plusieurs axones", 0, "Inversé."]], m: "Schwann = Segment Seul ; Oligodendrocyte = Ombrelle." } ],
  mq: { q: "À propos de la myélinisation :", o: [["Le neurolemmocyte forme un neurolemme", 1], ["L'oligodendrocyte myélinise plusieurs axones", 1], ["Les nœuds de Ranvier sont des intervalles sans myéline", 1], ["La microglie fabrique de la myéline", 0], ["La myéline ralentit l'influx", 0]], e: "" } },

{ id: "a12", ch: "cellules", t: "Question 12", sc: "Substance blanche et substance grise.",
  qs: [
  { q: "Quelles sont les deux substances du SNC ?", d: "Deux substances du SNC ?", r: "La substance blanche (SB) et la substance grise (SG).", k: ["blanche", "grise"],
    o: [["Substance blanche et substance grise", 1], ["Substance noire et substance blanche", 0, "La substance noire est un noyau du mésencéphale."], ["Cortex et médulla", 0], ["LCR et myéline", 0]] },
  { q: "Que contiennent-elles ?", d: "Contenu de la SB et de la SG ?", rc: "SB : axones myélinisés. SG : corps cellulaires, dendrites, axones amyélinisés, terminaisons, gliocytes.", r: "SB : surtout des axones myélinisés (la myéline donne la couleur blanche). SG : corps cellulaires des neurones, dendrites, axones amyélinisés, terminaisons axonales et gliocytes.", k: ["myélinisé", "corps cellulaire", "dendrite", "amyélinisé", "glio|glie"],
    o: [["SB : axones myélinisés ; SG : corps cellulaires, dendrites, axones amyélinisés, gliocytes", 1], ["SB : corps cellulaires ; SG : axones myélinisés", 0, "Inversé."], ["SB : LCR ; SG : sang", 0], ["SB : gliocytes seulement", 0]] },
  { q: "Décrire brièvement leur disposition dans le SNC.", d: "Disposition de la SB et de la SG ?", rc: "Moelle : SG au centre en H, SB autour. Cerveau et cervelet : cortex gris en surface, SB dessous avec des noyaux gris.", r: "Moelle épinière : la SG, en forme de H ou de papillon, est au centre, entourée par la SB. Cerveau et cervelet : une mince couche de SG (cortex) recouvre la SB, dans laquelle se trouvent des îlots de SG (noyaux).", k: ["moelle", "H|papillon", "centr|entour", "cortex|mince|surface|enveloppe", "îlot|noyau"],
    o: [["Moelle : SG centrale en H ; cerveau : SG en surface et en îlots", 1], ["Moelle : SG en surface ; cerveau : SG au centre", 0, "Inversé."], ["SG partout en surface", 0], ["Pas de SG dans la moelle", 0]], m: "Moelle : papillon gris dedans ; cerveau : écorce grise dehors." } ],
  mq: { q: "À propos de la SB et de la SG :", o: [["La SB contient surtout des axones myélinisés", 1], ["La SG de la moelle a la forme d'un H", 1], ["Le cortex cérébral est fait de SG", 1], ["La SB contient les corps cellulaires", 0], ["Dans la moelle, la SG entoure la SB", 0]], e: "" } },

{ id: "a13", ch: "reflexes", t: "Question 13", sc: "Réflexe et arc réflexe : annoncé au partiel.",
  qs: [
  { q: "Donner la définition d'un réflexe.", d: "Définition d'un réflexe ?", r: "Une série d'actions rapides, automatiques et involontaires, déclenchée en réponse à un stimulus particulier.", k: ["rapide", "automatique", "involontaire", "stimulus"],
    o: [["Série d'actions rapides, automatiques et involontaires en réponse à un stimulus particulier", 1], ["Mouvement volontaire appris", 0], ["Toute contraction musculaire", 0], ["Réponse hormonale lente", 0]], m: "R-A-I : Rapide, Automatique, Involontaire." },
  { q: "Comment se nomme le trajet des influx nerveux lors d'un réflexe ?", d: "Nom du trajet des influx d'un réflexe ?", r: "L'arc réflexe.", k: ["arc"],
    o: [["L'arc réflexe", 1], ["La voie pyramidale", 0], ["Le faisceau spino-thalamique", 0], ["La décussation", 0]] },
  { q: "Citer les cinq éléments fonctionnels qui le composent, et les décrire très brièvement.", d: "Cinq éléments de l'arc réflexe, décrits ?", rc: "Récepteur, neurone sensitif (afférent), centre d'intégration (mono- ou polysynaptique), neurone moteur (efférent), effecteur.",
    r: "1. Récepteur sensoriel : extrémité distale d'un neurone sensitif (ou cellule spécialisée) ; le stimulus y fait naître un PG puis, au seuil, un PA. 2. Neurone sensitif (afférent) : conduit l'influx jusqu'à la substance grise de la moelle ou du tronc cérébral. 3. Centre d'intégration : une ou plusieurs régions de substance grise ; une seule synapse = arc monosynaptique, un ou plusieurs interneurones = arc polysynaptique. 4. Neurone moteur (efférent) : conduit l'influx du centre d'intégration vers l'effecteur. 5. Effecteur : partie du corps qui obéit à la commande motrice (muscle squelettique, muscle lisse, muscle cardiaque, glande).",
    k: ["récepteur", "sensitif|afférent", "intégration", "moteur|motoneurone|efférent", "effecteur", "substance grise|SG", "monosynaptique|polysynaptique|synapse"],
    o: [["Récepteur, neurone sensitif, centre d'intégration, neurone moteur, effecteur", 1], ["Stimulus, nerf, cerveau, muscle, réponse", 0], ["Récepteur, neurone moteur, cortex, neurone sensitif, effecteur", 0], ["Dendrite, axone, synapse, muscle, tendon", 0]], m: "« Raconte Ses Cent Mille Exploits »." } ],
  mq: { q: "À propos de l'arc réflexe :", o: [["Le centre d'intégration est dans la substance grise", 1], ["Un arc monosynaptique n'a qu'une synapse dans le centre d'intégration", 1], ["L'effecteur peut être une glande", 1], ["Le neurone sensitif est efférent", 0, "Afférent."], ["Tout réflexe est conscient", 0]], e: "" } },

{ id: "a14", ch: "reflexes", t: "Question 14", sc: "Réflexe myotatique : annoncé au partiel.",
  qs: [
  { q: "Quelle est la conséquence d'un réflexe myotatique lorsqu'on le recherche ?", d: "Conséquence du réflexe myotatique recherché ?", r: "La contraction du muscle squelettique en réponse à son étirement (par exemple, extension de la jambe à la percussion du tendon rotulien).", k: ["contract", "étir"],
    o: [["Le muscle étiré se contracte", 1], ["Le muscle étiré se relâche", 0, "Réflexe tendineux."], ["La jambe opposée se tend", 0, "Extension croisée."], ["Aucune réponse chez le sujet sain", 0]] },
  { q: "Quel est l'intérêt d'un réflexe pour l'organisme en général, et de celui-ci en particulier ?", d: "Intérêt d'un réflexe, et du réflexe myotatique ?", rc: "Homéostasie par une réponse rapide. Myotatique : rétablir la longueur du muscle, régler le tonus, prévenir l'étirement excessif.", r: "En général : maintenir l'homéostasie par une réponse rapide qui ramène un facteur contrôlé vers sa valeur cible (et, en clinique, renseigner sur l'état du système nerveux). Réflexe myotatique : rétablir la longueur du muscle modifiée par le stimulus, régler le tonus musculaire et prévenir les lésions par étirement excessif.", k: ["homéostasie|valeur|cible", "longueur", "tonus|lésion"],
    o: [["Homéostasie ; rétablir la longueur du muscle et régler le tonus", 1], ["Protéger le tendon contre la rupture", 0, "Réflexe tendineux."], ["Apprendre un geste", 0], ["Économiser de l'ATP", 0]], m: "Ramener la valeur cible : l'homéostasie en un geste." },
  { q: "Ce réflexe étant monosynaptique, décrire ses cinq principales étapes.", d: "Réflexe myotatique : les cinq étapes ?", rc: "Percussion → fuseaux étirés → neurone sensitif → une synapse avec le motoneurone dans la moelle → contraction du muscle étiré.",
    r: "1. La percussion du tendon étire légèrement le muscle (déséquilibre) et stimule les fuseaux neuromusculaires (récepteurs), qui détectent la variation de longueur (facteur contrôlé). 2. Les fuseaux génèrent des influx qui suivent le neurone sensitif jusqu'à la substance grise de la moelle (centre d'intégration). 3. Une seule synapse excite le motoneurone : si l'excitation suffit, des PA y naissent. 4. Les PA suivent l'axone du motoneurone jusqu'aux jonctions neuromusculaires du muscle étiré. 5. L'acétylcholine libérée déclenche un PA dans le muscle étiré (effecteur), qui se contracte : l'étirement initial diminue.",
    k: ["fuseau", "longueur", "sensitif", "substance grise|SG|moelle", "motoneurone|neurone moteur", "jonction", "acétylcholine|ACh", "contract"],
    o: [["Fuseaux neuromusculaires, neurone sensitif, synapse dans la SG, motoneurone, ACh et contraction", 1], ["Fuseaux neurotendineux, interneurone inhibiteur, relâchement", 0, "Réflexe tendineux."], ["Nocicepteurs, plusieurs segments, flexion", 0, "Réflexe de retrait."], ["Fuseaux, synapse dans la SB, contraction", 0, "La synapse se fait dans la substance grise."]],
    e: "Correction : le corrigé qui circule écrit « jusqu'à la SB de la ME » ; la synapse se fait dans la substance grise (SG)." } ],
  mq: { q: "À propos du réflexe myotatique :", o: [["Il est monosynaptique", 1], ["Il est ipsilatéral", 1], ["Ses récepteurs sont les fuseaux neuromusculaires", 1], ["Il relâche le muscle étiré", 0], ["Il ne s'accompagne d'aucune action sur les antagonistes", 0, "Innervation réciproque : les antagonistes se relâchent."]], e: "" } },

{ id: "a15", ch: "moelle", t: "Question 15", sc: "Liquide cérébrospinal.",
  qs: [
  { q: "Donner les trois fonctions principales du LCR dans l'homéostasie, avec une explication brève pour chacune.", d: "Trois fonctions du LCR, expliquées ?", rc: "Protection mécanique (amortit), protection chimique (milieu ionique stable), circulation (nutriments et déchets).", r: "Protection mécanique : coussin liquide qui amortit les secousses et évite que l'encéphale et la moelle heurtent les parois osseuses ; l'encéphale flotte dans la cavité crânienne. Protection chimique : milieu ionique stable, propice à la production des PA. Circulation : échanges de nutriments et de déchets entre le sang et le tissu nerveux.", k: ["mécanique|coussin|amort|choc", "chimique|ionique", "circulation|nutriment|déchet|échange"],
    o: [["Protection mécanique, protection chimique, circulation", 1], ["Production d'hormones, défense, thermorégulation", 0], ["Conduction de l'influx, myélinisation, nutrition", 0], ["Coagulation, transport d'O₂, immunité", 0]], m: "Un airbag, un aquarium, un livreur." } ],
  mq: { q: "Le LCR :", o: [["Amortit les chocs", 1], ["Maintient un milieu chimique propice aux PA", 1], ["Assure des échanges entre le sang et le tissu nerveux", 1], ["Circule dans l'espace sous-dural", 0, "Espace sous-arachnoïdien."], ["Est produit par la microglie", 0, "Par les épendymocytes."]], e: "" } }
];

/* Toutes les questions sous une même forme, pour la page et pour outils/revision.html :
   { id, ch, q, o: [texte, bonne, pourquoi], e, m, r, multi, src: "cours" | "cas", cas } (src « cas » = question d'annale) */
H.questions = function () {
  const multi = (o) => o.filter((x) => x[1]).length > 1;
  const l = H.qcm.map((q) => ({ id: q.id, ch: q.ch, q: q.q, o: q.o, e: q.e || "", m: "", r: "", multi: multi(q.o), src: "cours", cas: null }));
  for (const c of H.cas) {
    c.qs.forEach((x, i) => l.push({ id: c.id + "-" + i, ch: c.ch, q: x.q, o: x.o, e: x.e || "", m: x.m || "", r: x.r, multi: false, src: "cas", cas: c }));
    l.push({ id: c.id + "-m", ch: c.ch, q: c.mq.q, o: c.mq.o, e: c.mq.e || "", m: "", r: "", multi: true, src: "cas", cas: c });
  }
  return l;
};
/* Passages des fiches qui répondent à une annale : marqués dans la fiche (fond teinté et lien « Annale · Question N »).
   [bloc de la fiche, texte repéré, annale] ; « liste: » devant le texte = toute la liste ou le tableau qui le contient.
   Le texte est cherché dans la ligne, le paragraphe ou l'élément de liste le plus petit qui le contient. */
H.marques = [
  ["org-mission", "Mission principale", "a1"],
  ["org-mission", "Autres missions", "a1"],
  ["org-mission", "liste:les perceptions", "a1"],
  ["org-structures", "Environ 2 kg", "a1"],
  ["org-structures", "100 milliards de neurones", "a1"], ["org-structures", "100 milliards de neurones", "a7"],
  ["org-structures", "100 millions de neurones", "a1"], ["org-structures", "100 millions de neurones", "a7"],
  ["org-structures", "Et aussi", "a1"],
  ["org-structures", "Faisceau de centaines", "a7"],
  ["org-fonctions", "liste:Sensorielle", "a6"],
  ["org-divisions", "SNC = encéphale", "a6"],
  ["org-divisions", "SNP = tout le reste", "a6"],
  ["org-divisions", "liste:SN somatique (SNS)", "a8"],
  ["org-enterique", "Neurones sensitifs", "a3"],
  ["org-enterique", "Neurones moteurs", "a3"],
  ["org-enterique", "la plus active dans le tube digestif", "a3"],
  ["cel-neurone", "seules cellules électriquement excitables", "a10"],
  ["cel-neurone", "liste:Corps cellulaire", "a9"],
  ["cel-neurone", "Synapse : point de communication", "a9"],
  ["cel-classes", "Structural", "a9"],
  ["cel-glie", "Six types", "a5"],
  ["cel-glie", "Trois différences", "a5"],
  ["cel-glie", "liste:ne produisent ni ne transmettent", "a5"],
  ["cel-glie", "Après une lésion", "a11"],
  ["cel-glie-snc", "liste:Astrocyte", "a5"], ["cel-glie-snc", "liste:Astrocyte", "a11"],
  ["cel-glie-snp", "liste:Cellule satellite", "a5"], ["cel-glie-snp", "liste:Cellule satellite", "a11"],
  ["cel-myeline", "Neurolemmocyte : pendant", "a11"],
  ["cel-myeline", "Oligodendrocyte : une quinzaine", "a11"],
  ["cel-sbsg", "liste:Contient", "a12"],
  ["cel-reparation", "ne se divisent pas", "a11"],
  ["cel-reparation", "SNP : une dendrite", "a11"],
  ["cel-reparation", "SNC : réparation quasi inexistante", "a11"],
  ["sig-deux", "liste:Courte et longue", "a2"],
  ["sig-canaux", "liste:De fuite", "a4"],
  ["sig-repos", "faible accumulation d'ions négatifs", "a2"],
  ["sig-repos", "au voisinage de la membrane", "a2"],
  ["sig-pa", "Loi du tout ou rien", "a2"], ["sig-pa", "Loi du tout ou rien", "a10"],
  ["syn-def", "Point de communication entre deux neurones", "a9"],
  ["syn-chim", "liste:Le Ca²⁺ entre", "a10"],
  ["me-lcr", "liste:Protection mécanique", "a15"],
  ["rf-def", "Réflexe : série d'actions", "a13"],
  ["rf-arc", "Arc réflexe : trajet", "a13"],
  ["rf-arc", "liste:extrémité distale d'un neurone sensitif", "a13"],
  ["rf-myotatique", "en réponse à son étirement", "a14"],
  ["rf-myotatique", "liste:stimule les fuseaux neuromusculaires", "a14"],
  ["rf-myotatique", "Intérêt : rétablir", "a14"]
];
})();
