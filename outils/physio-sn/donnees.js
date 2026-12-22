/* Physiologie du système nerveux (P2) : chapitres et QCM de cours.
   Chargé par outils/physio-sn.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   qcm : { id, ch, q, o: [[proposition, bonne (1/0), pourquoi]], e: explication }.
   Une seule bonne proposition : « choix unique » ; plusieurs : « QCM ». Les id ne changent jamais (progression).
   Les annales (annales.js) sont au cœur du module : l'enseignant les reprend presque à l'identique. */
window.PHYSIOSN = {
id: "physio-sn",
titre: "Physiologie du SN",
chapitres: {
  organisation: "Organisation du système nerveux",
  cellules: "Neurones et gliocytes",
  signaux: "Signaux électriques du neurone",
  synapse: "Synapses et neurotransmetteurs",
  moelle: "Moelle épinière et nerfs spinaux",
  reflexes: "Réflexes et arcs réflexes",
  encephale: "Encéphale (notes d'élèves)"
},
// noms courts (filtres)
courts: { organisation: "Organisation", cellules: "Neurones, glie", signaux: "Signaux", synapse: "Synapses", moelle: "Moelle", reflexes: "Réflexes", encephale: "Encéphale" },
// chapitres qui ont des questions d'annales
ccCas: ["organisation", "cellules", "signaux", "synapse", "moelle", "reflexes"]
};

(function () {
"use strict";
const H = window.PHYSIOSN;

H.qcm = [
/* ---- organisation ---- */
{ id: "og1", ch: "organisation", q: "La mission principale du système nerveux est :", o: [
  ["Le maintien de l'homéostasie", 1, ""], ["La production d'hormones", 0, "Rôle du système endocrinien, second système de l'homéostasie."],
  ["La commande des mouvements volontaires", 0, "C'est une mission secondaire."], ["La mémoire", 0, "Mission secondaire."]],
  e: "Homéostasie : maintien des processus physiologiques dans des limites compatibles avec la vie." },
{ id: "og2", ch: "organisation", q: "Missions du système nerveux citées dans le cours, en plus de l'homéostasie :", o: [
  ["Les perceptions", 1, ""], ["La mémoire", 1, ""], ["Les mouvements volontaires", 1, ""], ["La production des globules rouges", 0, "Rôle de la moelle osseuse rouge, pas du système nerveux."]],
  e: "Perceptions, comportements, mémoire, mouvements volontaires." },
{ id: "og3", ch: "organisation", q: "Le système nerveux d'un adulte pèse environ :", o: [
  ["2 kg, soit 3 % de la masse corporelle", 1, ""], ["1,3 kg, soit 10 % de la masse corporelle", 0, "1,3 kg : l'encéphale seul."], ["5 kg", 0, ""], ["500 g", 0, ""]], e: "" },
{ id: "og4", ch: "organisation", q: "Combien de paires de nerfs spinaux émergent de la moelle épinière ?", o: [
  ["31", 1, ""], ["12", 0, "Ce sont les paires de nerfs crâniens."], ["33", 0, "33 vertèbres environ, mais 31 paires de nerfs."], ["24", 0, ""]],
  e: "8 cervicales, 12 thoraciques, 5 lombaires, 5 sacrées, 1 coccygienne." },
{ id: "og5", ch: "organisation", q: "Un nerf :", o: [
  ["Est un faisceau de centaines à milliers d'axones", 1, ""], ["Contient du tissu conjonctif et des vaisseaux sanguins", 1, ""],
  ["Se trouve hors de l'encéphale et de la moelle épinière", 1, ""], ["Peut se trouver dans la moelle épinière", 0, "Dans le SNC, l'équivalent s'appelle un faisceau."]], e: "Chaque nerf a un trajet précis et innerve une région particulière." },
{ id: "og6", ch: "organisation", q: "Un ganglion est :", o: [
  ["Une petite masse de tissu nerveux, surtout des corps cellulaires, hors du SNC", 1, ""], ["Un regroupement d'axones dans la moelle", 0, "C'est un faisceau."],
  ["Un organe lymphatique", 0, "Confusion avec le ganglion lymphatique (nœud lymphatique)."], ["Une cellule gliale", 0, ""]], e: "" },
{ id: "og7", ch: "organisation", q: "Les trois fonctions fondamentales du système nerveux sont :", o: [
  ["Sensorielle, intégrative, motrice", 1, ""], ["Sensorielle, endocrine, motrice", 0, "Endocrine : autre système."], ["Centrale, périphérique, autonome", 0, "Ce sont des divisions, pas des fonctions."], ["Volontaire, involontaire, réflexe", 0, ""]], e: "" },
{ id: "og8", ch: "organisation", q: "Les interneurones :", o: [
  ["Assurent la fonction intégrative", 1, ""], ["Forment l'immense majorité des neurones", 1, ""], ["Conduisent l'influx vers les muscles", 0, "Rôle des neurones moteurs."], ["Sont surtout dans les ganglions", 0, "Ils sont surtout dans l'encéphale et la moelle."]], e: "" },
{ id: "og9", ch: "organisation", q: "Le SNC comprend :", o: [
  ["L'encéphale", 1, ""], ["La moelle épinière", 1, ""], ["Les nerfs crâniens", 0, "Ils font partie du SNP."], ["Les ganglions spinaux", 0, "SNP."]], e: "" },
{ id: "og10", ch: "organisation", q: "Le SN somatique :", o: [
  ["Comprend des neurones sensitifs et moteurs", 1, ""], ["Commande les muscles squelettiques seulement", 1, ""], ["A une activité motrice volontaire", 1, ""], ["Commande le muscle cardiaque", 0, "C'est le SN autonome."]], e: "" },
{ id: "og11", ch: "organisation", q: "Les neurones moteurs du SN autonome commandent :", o: [
  ["Les muscles lisses", 1, ""], ["Le muscle cardiaque", 1, ""], ["Les glandes", 1, ""], ["Les muscles squelettiques", 0, "SN somatique."]], e: "" },
{ id: "og12", ch: "organisation", q: "Dans le SN entérique, les neurones sensitifs détectent :", o: [
  ["L'étirement de la paroi digestive", 1, ""], ["Les variations chimiques du contenu, comme le pH", 1, ""], ["La position des articulations", 0, "Proprioception : SN somatique."], ["La lumière", 0, ""]], e: "Annale : un exemple suffit pour les neurones sensitifs." },
{ id: "og13", ch: "organisation", q: "Partie du SNA la plus active dans le tube digestif :", o: [
  ["Le parasympathique", 1, ""], ["Le sympathique", 0, "Il freine la digestion (actions d'urgence)."], ["Le SN somatique", 0, "Pas une partie du SNA."], ["Le SN entérique", 0, "Ce n'est pas une partie du SNA dans le cours."]], e: "Parasympathique : repos et digestion." },
{ id: "og14", ch: "organisation", q: "Sympathique et parasympathique :", o: [
  ["Forment la partie motrice du SNA", 1, ""], ["Ont en général des effets antagonistes", 1, ""], ["Le sympathique gère les actions d'urgence", 1, ""], ["Commandent les muscles squelettiques", 0, ""]], e: "" },
/* ---- cellules ---- */
{ id: "ce1", ch: "cellules", q: "Les seules cellules électriquement excitables, avec les neurones, sont :", o: [
  ["Les myocytes", 1, ""], ["Les astrocytes", 0, "Les gliocytes ne produisent pas de PA."], ["Les hépatocytes", 0, ""], ["Les globules rouges", 0, ""]], e: "Point commun neurone-myocyte : l'excitabilité électrique (annale)." },
{ id: "ce2", ch: "cellules", q: "À propos de l'axone :", o: [
  ["Il est toujours unique", 1, ""], ["C'est la structure émettrice du neurone", 1, ""], ["C'est la principale structure réceptrice", 0, "Ce sont les dendrites."], ["Il contient le noyau", 0, "Le noyau est dans le corps cellulaire."]], e: "" },
{ id: "ce3", ch: "cellules", q: "Les vésicules synaptiques se trouvent :", o: [
  ["Dans les boutons terminaux", 1, ""], ["Dans les dendrites", 0, ""], ["Dans la gaine de myéline", 0, ""], ["Dans la fente synaptique", 0, "Elles y libèrent leur contenu."]], e: "Elles contiennent les neurotransmetteurs." },
{ id: "ce4", ch: "cellules", q: "Neurones bipolaires : où les trouve-t-on ?", o: [
  ["Rétine", 1, ""], ["Oreille interne", 1, ""], ["Aire olfactive", 1, ""], ["Ganglions spinaux", 0, "Neurones unipolaires."]], e: "" },
{ id: "ce5", ch: "cellules", q: "Les neurones unipolaires se trouvent surtout :", o: [
  ["Dans les ganglions spinaux et crâniens", 1, ""], ["Dans le cortex cérébral", 0, "Surtout des multipolaires."], ["Dans la rétine", 0, "Bipolaires."], ["Dans la corne ventrale de la moelle", 0, "Motoneurones multipolaires."]], e: "Ce sont des neurones sensitifs." },
{ id: "ce6", ch: "cellules", q: "Différences entre gliocytes et neurones :", o: [
  ["Les gliocytes ne produisent pas de potentiels d'action", 1, ""], ["Les gliocytes peuvent se diviser chez l'adulte", 1, ""], ["Les gliocytes sont 5 à 50 fois plus nombreux", 1, ""], ["Les gliocytes sont plus grands", 0, "Ils sont plus petits."]], e: "Les trois différences demandées en annale. À vérifier : les comptages récents trouvent à peu près autant de gliocytes que de neurones." },
{ id: "ce7", ch: "cellules", q: "Gliocytes du SNC :", o: [
  ["Astrocytes", 1, ""], ["Oligodendrocytes", 1, ""], ["Épendymocytes", 1, ""], ["Cellules satellites", 0, "SNP, dans les ganglions."]], e: "Et la microglie : quatre types dans le SNC." },
{ id: "ce8", ch: "cellules", q: "Gliocytes du SNP :", o: [
  ["Neurolemmocytes (cellules de Schwann)", 1, ""], ["Cellules satellites", 1, ""], ["Microglie", 0, "SNC."], ["Oligodendrocytes", 0, "SNC."]], e: "" },
{ id: "ce9", ch: "cellules", q: "Acteurs principaux de la barrière hémato-encéphalique :", o: [
  ["Les astrocytes", 1, ""], ["Les épendymocytes", 0, "Ils forment la barrière sang-LCR."], ["La microglie", 0, ""], ["Les oligodendrocytes", 0, ""]], e: "" },
{ id: "ce10", ch: "cellules", q: "Gliocyte qui phagocyte microbes et débris :", o: [
  ["La microglie", 1, ""], ["L'astrocyte", 0, ""], ["La cellule satellite", 0, ""], ["L'épendymocyte", 0, ""]], e: "" },
{ id: "ce11", ch: "cellules", q: "Les épendymocytes :", o: [
  ["Tapissent les ventricules et le canal central de la moelle", 1, ""], ["Produisent le LCR et favorisent sa circulation", 1, ""], ["Portent des cils et des microvillosités", 1, ""], ["Forment la myéline du SNC", 0, "Oligodendrocytes."]], e: "" },
{ id: "ce12", ch: "cellules", q: "Gliocytes qui fabriquent de la myéline :", o: [
  ["Oligodendrocytes", 1, ""], ["Neurolemmocytes", 1, ""], ["Astrocytes", 0, ""], ["Cellules satellites", 0, ""]], e: "" },
{ id: "ce13", ch: "cellules", q: "Un neurolemmocyte :", o: [
  ["Myélinise un seul segment d'un seul axone", 1, ""], ["Forme un neurolemme qui guide la repousse", 1, ""], ["Peut envelopper jusqu'à 20 axones amyélinisés", 1, ""], ["Myélinise plusieurs axones à la fois", 0, "C'est l'oligodendrocyte."]], e: "" },
{ id: "ce14", ch: "cellules", q: "Les nœuds de Ranvier sont :", o: [
  ["Des intervalles sans myéline entre deux neurolemmocytes", 1, ""], ["Des renflements de myéline", 0, "La gaine y est interrompue."], ["Des synapses", 0, ""], ["Des corps cellulaires", 0, ""]], e: "" },
{ id: "ce15", ch: "cellules", q: "La substance blanche contient surtout :", o: [
  ["Des axones myélinisés", 1, ""], ["Des corps cellulaires", 0, "Substance grise."], ["Des dendrites", 0, "Substance grise."], ["Des terminaisons axonales", 0, "Substance grise."]], e: "" },
{ id: "ce16", ch: "cellules", q: "Dans la moelle épinière :", o: [
  ["La substance grise est au centre, en forme de H", 1, ""], ["La substance blanche entoure la substance grise", 1, ""], ["Le cortex gris est en surface", 0, "Disposition du cerveau et du cervelet."], ["Il n'y a pas de substance grise", 0, ""]], e: "" },
{ id: "ce17", ch: "cellules", q: "Un axone myélinisé lésé dans le SNP peut se réparer si :", o: [
  ["Le corps cellulaire est intact", 1, ""], ["Les cellules de Schwann restent actives", 1, ""], ["Les oligodendrocytes l'entourent", 0, "Ils freinent plutôt la repousse, dans le SNC."], ["La microglie se multiplie", 0, ""]], e: "Dans le SNC, la réparation est quasi inexistante." },
/* ---- signaux ---- */
{ id: "si1", ch: "signaux", q: "Signal électrique qui sert aux courtes et aux longues distances :", o: [
  ["Le potentiel d'action", 1, ""], ["Le potentiel gradué", 0, "Courtes distances seulement."], ["Le potentiel de repos", 0, "Ce n'est pas un signal."], ["Le potentiel postsynaptique", 0, "C'est un potentiel gradué."]], e: "" },
{ id: "si2", ch: "signaux", q: "Canaux qui produisent et propagent le potentiel d'action :", o: [
  ["Voltage-dépendants", 1, ""], ["Ligand-dépendants", 0, "Ils produisent des PG."], ["Mécanosensibles", 0, "PG."], ["De fuite", 0, "Ils entretiennent le potentiel de repos."]], e: "" },
{ id: "si3", ch: "signaux", q: "Canaux à l'origine des potentiels gradués :", o: [
  ["Ligand-dépendants", 1, ""], ["Mécanosensibles", 1, ""], ["Voltage-dépendants", 0, "PA."], ["De fuite", 0, ""]], e: "" },
{ id: "si4", ch: "signaux", q: "Les canaux de fuite :", o: [
  ["S'ouvrent et se ferment au hasard", 1, ""], ["Sont plus nombreux pour K⁺ que pour Na⁺", 1, ""], ["S'ouvrent quand un neurotransmetteur s'y fixe", 0, "Canaux ligand-dépendants."], ["Déclenchent le PA", 0, ""]], e: "" },
{ id: "si5", ch: "signaux", q: "Le potentiel de repos d'un neurone vaut en général :", o: [
  ["−70 mV", 1, ""], ["−55 mV", 0, "Seuil d'excitation."], ["+30 mV", 0, "Sommet du PA."], ["0 mV", 0, ""]], e: "De −40 à −90 mV selon les neurones." },
{ id: "si6", ch: "signaux", q: "Le potentiel de repos existe parce que :", o: [
  ["Des ions négatifs s'accumulent contre la face interne de la membrane", 1, ""], ["Des ions positifs s'accumulent contre la face externe", 1, ""], ["Tout le cytoplasme est chargé négativement", 0, "Seul le voisinage de la membrane est chargé ; le reste est neutre."], ["Le liquide extracellulaire est chargé positivement dans tout son volume", 0, "Il reste neutre hors du voisinage de la membrane."]], e: "Séparation de charges = énergie potentielle." },
{ id: "si7", ch: "signaux", q: "Répartition des ions au repos :", o: [
  ["Na⁺ plus concentré à l'extérieur", 1, ""], ["K⁺ plus concentré à l'intérieur", 1, ""], ["Na⁺ plus concentré à l'intérieur", 0, ""], ["K⁺ plus concentré à l'extérieur", 0, ""]], e: "Les pompes Na⁺/K⁺ font sortir 3 Na⁺ et entrer 2 K⁺." },
{ id: "si8", ch: "signaux", q: "La loi du tout ou rien signifie que :", o: [
  ["Le PA naît seulement si le seuil est atteint, et toujours avec la même amplitude", 1, ""], ["Le PA grandit avec la force du stimulus", 0, "C'est le cas du PG."], ["Le PA s'atténue avec la distance", 0, "PG."], ["Tous les neurones déclenchent ensemble", 0, ""]], e: "" },
{ id: "si9", ch: "signaux", q: "Seuil d'excitation de nombreux neurones :", o: [
  ["−55 mV", 1, ""], ["−70 mV", 0, "Repos."], ["−90 mV", 0, "Post-hyperpolarisation."], ["+30 mV", 0, ""]], e: "" },
{ id: "si10", ch: "signaux", q: "Pendant la dépolarisation du PA :", o: [
  ["Des canaux Na⁺ voltage-dépendants s'ouvrent", 1, ""], ["Le Na⁺ entre dans la cellule", 1, ""], ["Le potentiel passe de −55 à +30 mV", 1, ""], ["Le K⁺ entre dans la cellule", 0, "Le K⁺ sort, pendant la repolarisation."]], e: "" },
{ id: "si11", ch: "signaux", q: "La repolarisation est due à :", o: [
  ["La sortie de K⁺ par des canaux voltage-dépendants", 1, ""], ["L'entrée de Na⁺", 0, "Dépolarisation."], ["L'entrée de Ca²⁺", 0, "Rôle à la synapse."], ["La fermeture des canaux de fuite", 0, ""]], e: "" },
{ id: "si12", ch: "signaux", q: "La post-hyperpolarisation atteint environ :", o: [
  ["−90 mV", 1, ""], ["−70 mV", 0, ""], ["−55 mV", 0, ""], ["0 mV", 0, ""]], e: "La sortie de K⁺ se prolonge un peu." },
{ id: "si13", ch: "signaux", q: "Période réfractaire absolue :", o: [
  ["Aucun PA possible, même avec un stimulus très fort", 1, ""], ["Due à l'inactivation des canaux Na⁺", 1, ""], ["Un PA possible avec un stimulus plus fort que la normale", 0, "Période réfractaire relative."], ["Due à l'ouverture des canaux Ca²⁺", 0, ""]], e: "" },
{ id: "si14", ch: "signaux", q: "Un axone de gros diamètre :", o: [
  ["Conduit plus vite qu'un axone fin", 1, ""], ["A une période réfractaire absolue d'environ 0,4 ms", 1, ""], ["Peut produire jusqu'à 1 000 PA par seconde", 1, ""], ["Est toujours amyélinisé", 0, ""]], e: "" },
{ id: "si15", ch: "signaux", q: "Le PA ne se propage que dans un sens parce que :", o: [
  ["La membrane qu'il vient de quitter est en période réfractaire", 1, ""], ["Les canaux Na⁺ n'existent que vers l'avant", 0, ""], ["La myéline l'empêche de revenir", 0, ""], ["Le K⁺ le pousse", 0, ""]], e: "" },
{ id: "si16", ch: "signaux", q: "La conduction saltatoire :", o: [
  ["Concerne les axones myélinisés", 1, ""], ["Se fait de nœud de Ranvier en nœud de Ranvier", 1, ""], ["Consomme moins d'énergie que la conduction continue", 1, ""], ["Est plus lente que la conduction continue", 0, "Elle est plus rapide."]], e: "" },
{ id: "si17", ch: "signaux", q: "Les anesthésiques locaux (lidocaïne) agissent en :", o: [
  ["Bloquant les canaux Na⁺ voltage-dépendants", 1, ""], ["Bloquant la recapture de la dopamine", 0, "Cocaïne."], ["Bloquant la libération d'acétylcholine", 0, "Toxine botulique."], ["Ouvrant les canaux K⁺", 0, ""]], e: "" },
{ id: "si18", ch: "signaux", q: "Fibres C :", o: [
  ["Amyélinisées", 1, ""], ["Les plus fines (0,5 à 1,5 µm)", 1, ""], ["Conduisent la douleur lente", 1, ""], ["Les plus rapides", 0, "0,5 à 2 m/s : les plus lentes."]], e: "" },
{ id: "si19", ch: "signaux", q: "Fibres A :", o: [
  ["Myélinisées, 5 à 20 µm", 1, ""], ["Jusqu'à 130 m/s", 1, ""], ["Toucher, pression, position articulaire", 1, ""], ["Uniquement viscérales", 0, "Fibres B."]], e: "" },
{ id: "si20", ch: "signaux", q: "L'intensité d'un stimulus est codée par :", o: [
  ["La fréquence des PA", 1, ""], ["Le nombre de neurones sensitifs recrutés", 1, ""], ["L'amplitude des PA", 0, "Toujours la même : tout ou rien."], ["La vitesse de conduction", 0, ""]], e: "" },
/* ---- synapse ---- */
{ id: "sy1", ch: "synapse", q: "Synapses électriques :", o: [
  ["Passent par des jonctions communicantes (connexons)", 1, ""], ["Sont rapides et synchronisent des cellules", 1, ""], ["Sont nombreuses dans le muscle cardiaque", 1, ""], ["Utilisent des neurotransmetteurs", 0, "Synapses chimiques."]], e: "" },
{ id: "sy2", ch: "synapse", q: "À l'arrivée du PA dans le bouton terminal, l'ion qui déclenche l'exocytose est :", o: [
  ["Le calcium (Ca²⁺)", 1, ""], ["Le sodium (Na⁺)", 0, ""], ["Le potassium (K⁺)", 0, ""], ["Le chlorure (Cl⁻)", 0, ""]], e: "Canaux Ca²⁺ voltage-dépendants." },
{ id: "sy3", ch: "synapse", q: "La fente synaptique mesure :", o: [
  ["20 à 50 nm", 1, ""], ["20 à 50 µm", 0, "Mille fois trop."], ["1 mm", 0, ""], ["0,5 ms", 0, "C'est le délai synaptique."]], e: "" },
{ id: "sy4", ch: "synapse", q: "Un PPSE :", o: [
  ["Dépolarise la membrane postsynaptique", 1, ""], ["Rapproche du seuil", 1, ""], ["Est souvent dû à une entrée de Na⁺", 1, ""], ["Est un potentiel d'action", 0, "C'est un potentiel gradué."]], e: "" },
{ id: "sy5", ch: "synapse", q: "Un PPSI :", o: [
  ["Hyperpolarise la membrane", 1, ""], ["Peut être dû à une entrée de Cl⁻ ou à une sortie de K⁺", 1, ""], ["Rapproche du seuil", 0, "Il en éloigne."], ["Est dû à une entrée de Ca²⁺", 0, ""]], e: "" },
{ id: "sy6", ch: "synapse", q: "Le délai synaptique d'une synapse chimique est d'environ :", o: [
  ["0,5 ms", 1, ""], ["5 ms", 0, ""], ["50 ms", 0, ""], ["1 s", 0, ""]], e: "" },
{ id: "sy7", ch: "synapse", q: "Mécanismes d'élimination du neurotransmetteur :", o: [
  ["Diffusion", 1, ""], ["Dégradation enzymatique", 1, ""], ["Recapture", 1, ""], ["Exocytose", 0, "C'est la libération."]], e: "" },
{ id: "sy8", ch: "synapse", q: "L'acétylcholine est dégradée par :", o: [
  ["L'acétylcholinestérase", 1, ""], ["La monoamine oxydase", 0, "Enzyme des amines biogènes (hors cours)."], ["La pepsine", 0, ""], ["La « cholestérase »", 0, "Terme fautif d'une fiche d'élève."]], e: "" },
{ id: "sy9", ch: "synapse", q: "Sommation spatiale :", o: [
  ["Neurotransmetteur libéré en même temps par plusieurs boutons", 1, ""], ["Neurotransmetteur libéré plusieurs fois par un seul bouton", 0, "Sommation temporelle."], ["Addition de PA dans l'axone", 0, ""], ["Propagation dans l'espace", 0, ""]], e: "" },
{ id: "sy10", ch: "synapse", q: "Où se fait la sommation des potentiels postsynaptiques ?", o: [
  ["À la zone gâchette du neurone postsynaptique", 1, ""], ["Dans la fente synaptique", 0, ""], ["Dans le bouton terminal", 0, ""], ["Dans la gaine de myéline", 0, ""]], e: "" },
{ id: "sy11", ch: "synapse", q: "Principal neurotransmetteur excitateur du SNC :", o: [
  ["Le glutamate", 1, ""], ["Le GABA", 0, "Principal inhibiteur."], ["La glycine", 0, "Inhibitrice."], ["La substance P", 0, ""]], e: "" },
{ id: "sy12", ch: "synapse", q: "Le GABA :", o: [
  ["Est le principal inhibiteur du SNC", 1, ""], ["Concerne environ un tiers des synapses de l'encéphale", 1, ""], ["Est un acide aminé", 1, ""], ["Est une catécholamine", 0, ""]], e: "Les notes le placent « dans le SNP » : c'est le SNC." },
{ id: "sy13", ch: "synapse", q: "L'acétylcholine est :", o: [
  ["Excitatrice à la jonction neuromusculaire", 1, ""], ["Inhibitrice sur le muscle cardiaque", 1, ""], ["Impliquée dans l'attention et la mémoire", 1, ""], ["Une catécholamine", 0, ""]], e: "" },
{ id: "sy14", ch: "synapse", q: "Catécholamines :", o: [
  ["Adrénaline", 1, ""], ["Noradrénaline", 1, ""], ["Dopamine", 1, ""], ["Sérotonine", 0, "Amine biogène, mais pas une catécholamine."]], e: "" },
{ id: "sy15", ch: "synapse", q: "La sérotonine intervient dans :", o: [
  ["L'humeur", 1, ""], ["Le sommeil", 1, ""], ["L'appétit", 1, ""], ["La contraction des muscles squelettiques", 0, "Acétylcholine."]], e: "" },
{ id: "sy16", ch: "synapse", q: "Le monoxyde d'azote (NO) :", o: [
  ["N'est jamais stocké à l'avance", 1, ""], ["Joue un rôle dans la mémoire et l'apprentissage", 1, ""], ["Provoque une vasodilatation", 1, ""], ["Est stocké dans des vésicules", 0, ""]], e: "" },
{ id: "sy17", ch: "synapse", q: "Neuropeptide qui accentue la douleur :", o: [
  ["La substance P", 1, ""], ["Les enképhalines", 0, "Antidouleur."], ["Les endorphines", 0, "Antidouleur."], ["La CCK", 0, "Satiété."]], e: "" },
{ id: "sy18", ch: "synapse", q: "Associer : l'angiotensine II stimule…", o: [
  ["La soif", 1, ""], ["La satiété", 0, "CCK."], ["La douleur", 0, "Substance P."], ["L'éveil", 0, ""]], e: "" },
{ id: "sy19", ch: "synapse", q: "La cocaïne :", o: [
  ["Bloque la recapture de la dopamine", 1, ""], ["Bloque la libération d'acétylcholine", 0, "Toxine botulique."], ["Est un précurseur de la dopamine", 0, "L-dopa."], ["Bloque les canaux Na⁺", 0, "Effet anesthésique local, hors du cours."]], e: "" },
{ id: "sy20", ch: "synapse", q: "Traitement de la maladie de Parkinson cité dans le cours :", o: [
  ["La L-dopa (lévodopa)", 1, ""], ["La toxine botulique", 0, ""], ["Les amphétamines", 0, ""], ["Le GABA", 0, ""]], e: "Précurseur de la dopamine." },
{ id: "sy21", ch: "synapse", q: "Réseau neuronal en boucle, impliqué dans la respiration et la mémoire à court terme :", o: [
  ["Réverbérant", 1, ""], ["Divergent", 0, ""], ["Convergent", 0, ""], ["Parallèle à post-décharge", 0, "Calcul mathématique."]], e: "" },
{ id: "sy22", ch: "synapse", q: "Réseau où un neurone présynaptique stimule plusieurs neurones :", o: [
  ["Divergent", 1, ""], ["Convergent", 0, "L'inverse."], ["En série simple", 0, ""], ["Réverbérant", 0, ""]], e: "" },
/* ---- moelle ---- */
{ id: "mo1", ch: "moelle", q: "Les méninges, de dehors en dedans :", o: [
  ["Dure-mère, arachnoïde, pie-mère", 1, ""], ["Pie-mère, arachnoïde, dure-mère", 0, "Ordre inverse."], ["Arachnoïde, dure-mère, pie-mère", 0, ""], ["Dure-mère, pie-mère, arachnoïde", 0, ""]], e: "" },
{ id: "mo2", ch: "moelle", q: "Le LCR circule dans :", o: [
  ["L'espace sous-arachnoïdien", 1, ""], ["L'espace sous-dural", 0, "Liquide interstitiel."], ["La cavité épidurale", 0, "Graisse."], ["La pie-mère", 0, ""]], e: "" },
{ id: "mo3", ch: "moelle", q: "L'arachnoïde :", o: [
  ["Est avasculaire", 1, ""], ["A l'aspect d'une toile d'araignée", 1, ""], ["Adhère au tissu nerveux", 0, "C'est la pie-mère."], ["Descend seule jusqu'à S2", 0, "C'est la dure-mère qui est citée jusqu'à S2."]], e: "" },
{ id: "mo4", ch: "moelle", q: "Fonctions du LCR dans l'homéostasie :", o: [
  ["Protection mécanique", 1, ""], ["Protection chimique", 1, ""], ["Circulation (échanges nutriments-déchets)", 1, ""], ["Production des potentiels d'action", 0, "Il crée un milieu propice, il ne les produit pas."]], e: "Question 15 des annales." },
{ id: "mo5", ch: "moelle", q: "Chez l'adulte, la moelle épinière se termine au niveau :", o: [
  ["Du bord supérieur de L2", 1, ""], ["De S2", 0, "Fin de la dure-mère."], ["De L4", 0, "Chez le nouveau-né (L3-L4)."], ["Du coccyx", 0, "Atteint par le filum terminal."]], e: "" },
{ id: "mo6", ch: "moelle", q: "Le renflement cervical :", o: [
  ["S'étend de C4 à T1", 1, ""], ["Correspond aux membres supérieurs", 1, ""], ["S'étend de T9 à T12", 0, "Renflement lombaire."], ["Correspond aux membres inférieurs", 0, ""]], e: "" },
{ id: "mo7", ch: "moelle", q: "Le filum terminal :", o: [
  ["Est un prolongement de la pie-mère", 1, ""], ["Ancre la moelle au coccyx", 1, ""], ["Contient des neurones moteurs", 0, ""], ["Est la queue de cheval", 0, "La queue de cheval = racines nerveuses."]], e: "" },
{ id: "mo8", ch: "moelle", q: "La racine dorsale d'un nerf spinal :", o: [
  ["Contient uniquement des axones sensitifs", 1, ""], ["Porte le ganglion spinal", 1, ""], ["Contient surtout des axones moteurs", 0, "Racine ventrale."], ["Contient les corps des motoneurones", 0, "Corne ventrale."]], e: "" },
{ id: "mo9", ch: "moelle", q: "Cornes latérales de la moelle :", o: [
  ["Contiennent les noyaux moteurs autonomes", 1, ""], ["Présentes dans les segments thoraciques, lombaires supérieurs et sacrés", 1, ""], ["Sensitives", 0, "Cornes dorsales."], ["Présentes à tous les niveaux", 0, ""]], e: "" },
{ id: "mo10", ch: "moelle", q: "Le cordon dorsal (faisceaux gracile et cunéiforme) transporte :", o: [
  ["La proprioception", 1, ""], ["Le toucher discriminant", 1, ""], ["La vibration", 1, ""], ["La douleur et la température", 0, "Voie antérolatérale (spino-thalamique)."]], e: "" },
{ id: "mo11", ch: "moelle", q: "Les faisceaux spino-thalamiques transportent :", o: [
  ["La douleur", 1, ""], ["Le chaud et le froid", 1, ""], ["Le toucher grossier, la démangeaison", 1, ""], ["Les ordres moteurs volontaires", 0, "Voies cortico-spinales."]], e: "" },
{ id: "mo12", ch: "moelle", q: "Les voies motrices directes (pyramidales) :", o: [
  ["Comprennent les faisceaux cortico-spinaux", 1, ""], ["Commandent les mouvements volontaires précis", 1, ""], ["Croisent à 90 % dans les pyramides du bulbe", 1, ""], ["Comprennent le faisceau vestibulo-spinal", 0, "Voie indirecte."]], e: "" },
{ id: "mo13", ch: "moelle", q: "Voies motrices indirectes (extrapyramidales) :", o: [
  ["Rubro-spinale", 1, ""], ["Tecto-spinale", 1, ""], ["Vestibulo-spinale", 1, ""], ["Cortico-bulbaire", 0, "Voie directe."]], e: "Mouvements automatiques, tonus, posture, équilibre." },
/* ---- réflexes ---- */
{ id: "rf1", ch: "reflexes", q: "Un réflexe est une série d'actions :", o: [
  ["Rapides", 1, ""], ["Automatiques", 1, ""], ["Involontaires", 1, ""], ["Toujours conscientes", 0, ""]], e: "Déclenchée en réponse à un stimulus particulier." },
{ id: "rf2", ch: "reflexes", q: "Un réflexe dont l'intégration se fait dans le tronc cérébral est dit :", o: [
  ["Crânien", 1, ""], ["Spinal", 0, "Moelle."], ["Autonome", 0, "Classement selon l'effecteur."], ["Conditionné", 0, ""]], e: "" },
{ id: "rf3", ch: "reflexes", q: "Les réflexes acquis sont dits :", o: [
  ["Conditionnés", 1, ""], ["Inconditionnés", 0, "Réflexes innés."], ["Spinaux", 0, ""], ["Monosynaptiques", 0, ""]], e: "Exemple : freinage d'urgence." },
{ id: "rf4", ch: "reflexes", q: "Les cinq éléments de l'arc réflexe, dans l'ordre :", o: [
  ["Récepteur, neurone sensitif, centre d'intégration, neurone moteur, effecteur", 1, ""], ["Effecteur, neurone moteur, centre d'intégration, neurone sensitif, récepteur", 0, "Ordre inverse."], ["Récepteur, neurone moteur, centre d'intégration, neurone sensitif, effecteur", 0, ""], ["Stimulus, récepteur, synapse, muscle, réponse", 0, ""]], e: "" },
{ id: "rf5", ch: "reflexes", q: "Un arc réflexe monosynaptique :", o: [
  ["A un centre d'intégration fait d'une seule synapse", 1, ""], ["Est l'arc du réflexe d'étirement", 1, ""], ["Comprend plusieurs interneurones", 0, "Arc polysynaptique."], ["Est le plus fréquent", 0, "Les arcs polysynaptiques sont les plus fréquents."]], e: "" },
{ id: "rf6", ch: "reflexes", q: "Récepteurs du réflexe myotatique :", o: [
  ["Les fuseaux neuromusculaires", 1, ""], ["Les fuseaux neurotendineux", 0, "Réflexe tendineux."], ["Les nocicepteurs", 0, "Réflexe de retrait."], ["Les chimiorécepteurs", 0, ""]], e: "Ils détectent la variation de longueur du muscle." },
{ id: "rf7", ch: "reflexes", q: "Le réflexe myotatique est :", o: [
  ["Monosynaptique", 1, ""], ["Ipsilatéral", 1, ""], ["Une contraction du muscle étiré", 1, ""], ["Controlatéral", 0, ""]], e: "" },
{ id: "rf8", ch: "reflexes", q: "Neurotransmetteur libéré à la jonction neuromusculaire dans le réflexe myotatique :", o: [
  ["L'acétylcholine", 1, ""], ["La noradrénaline", 0, ""], ["Le glutamate", 0, ""], ["La dopamine", 0, ""]], e: "" },
{ id: "rf9", ch: "reflexes", q: "L'innervation réciproque :", o: [
  ["Relâche les antagonistes pendant que le muscle étiré se contracte", 1, ""], ["Passe par un interneurone inhibiteur", 1, ""], ["Est polysynaptique", 1, ""], ["Contracte les antagonistes", 0, ""]], e: "" },
{ id: "rf10", ch: "reflexes", q: "Intérêt du réflexe myotatique :", o: [
  ["Rétablir la longueur du muscle", 1, ""], ["Régler le tonus musculaire", 1, ""], ["Prévenir les lésions par étirement excessif", 1, ""], ["Protéger les tendons contre la rupture par tension", 0, "Rôle du réflexe tendineux."]], e: "" },
{ id: "rf11", ch: "reflexes", q: "Le réflexe tendineux (myotatique inverse) :", o: [
  ["Relâche le muscle quand la tension devient excessive", 1, ""], ["Part des fuseaux neurotendineux", 1, ""], ["Est polysynaptique", 1, ""], ["Contracte le muscle étiré", 0, "Réflexe d'étirement."]], e: "" },
{ id: "rf12", ch: "reflexes", q: "Le réflexe de retrait :", o: [
  ["Est ipsilatéral", 1, ""], ["Est polysynaptique et intersegmentaire", 1, ""], ["Contracte les fléchisseurs", 1, ""], ["Est monosynaptique", 0, ""]], e: "" },
{ id: "rf13", ch: "reflexes", q: "Le réflexe d'extension croisée :", o: [
  ["Est controlatéral", 1, ""], ["Contracte les extenseurs de l'autre membre", 1, ""], ["Compense la perte d'équilibre du retrait", 1, ""], ["Est monosynaptique", 0, ""]], e: "" },
/* ---- encéphale ---- */
{ id: "en1", ch: "encephale", q: "Centres cardiovasculaire et respiratoire principaux :", o: [
  ["Dans le bulbe rachidien", 1, ""], ["Dans le cervelet", 0, ""], ["Dans le thalamus", 0, ""], ["Dans le cortex", 0, ""]], e: "" },
{ id: "en2", ch: "encephale", q: "Passent facilement la barrière hémato-encéphalique :", o: [
  ["L'oxygène et le CO₂", 1, ""], ["L'alcool et les anesthésiques", 1, ""], ["Les protéines", 0, "Bloquées."], ["La plupart des antibiotiques", 0, "Bloqués."]], e: "Substances liposolubles." },
{ id: "en3", ch: "encephale", q: "Relais de presque tous les influx sensitifs vers le cortex :", o: [
  ["Le thalamus", 1, ""], ["L'hypothalamus", 0, ""], ["Le cervelet", 0, ""], ["Le pont", 0, ""]], e: "" },
{ id: "en4", ch: "encephale", q: "L'hypothalamus règle :", o: [
  ["La température corporelle", 1, ""], ["La faim et la soif", 1, ""], ["Le SNA et la production d'hormones", 1, ""], ["La coordination fine des mouvements", 0, "Cervelet."]], e: "" },
{ id: "en5", ch: "encephale", q: "Aire de la compréhension du langage :", o: [
  ["Wernicke", 1, ""], ["Broca", 0, "Production de la parole."], ["Aire motrice primaire", 0, ""], ["Aire visuelle primaire", 0, ""]], e: "" },
{ id: "en6", ch: "encephale", q: "Le cervelet :", o: [
  ["Coordonne les mouvements", 1, ""], ["Règle posture et équilibre", 1, ""], ["Est relié au tronc cérébral par trois paires de pédoncules", 1, ""], ["Contient le centre respiratoire", 0, ""]], e: "" }
];
})();
