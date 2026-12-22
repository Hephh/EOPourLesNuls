/* Anatomie du SNC (P2, M. Tibessart) : chapitres et QCM de cours.
   Chargé par outils/anat-snc-p2.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   qcm : { id, ch, q, o: [[proposition, bonne (1/0), pourquoi]], e: explication }.
   Quatre propositions et une seule exacte : « choix unique ». Cinq propositions : « format CC » (une ou plusieurs exactes, tout ou rien).
   Les id ne changent jamais (progression).
   Sources : cours de motricité, de sensibilité et de vascularisation cérébrale, schémas à légender et leur corrigé, sujet
   d'entraînement corrigé (annales.js) ; rappels de P1 posés au sujet (tronc cérébral, nerfs crâniens). Écarts avec les manuels :
   « À vérifier » ou « Corrigé » dans les fiches, jamais corrigés en silence. */
window.ANATSNC2 = {
id: "anat-snc-p2",
titre: "Anatomie du SNC (P2)",
nomCas: "annale",
chapitres: {
  moelle: "Moelle épinière : métamère et faisceaux",
  motricite: "Motricité et voie pyramidale",
  extrapyr: "Voies extra-pyramidales",
  sensibilite: "Voies de la sensibilité",
  arteres: "Artères de l'encéphale",
  territoires: "Territoires artériels",
  veines: "Veines et sinus de la dure-mère",
  rappels: "Rappels : tronc cérébral et nerfs crâniens"
},
// noms courts (filtres)
courts: { moelle: "Moelle", motricite: "Voie pyramidale", extrapyr: "Extra-pyramidal", sensibilite: "Sensibilité", arteres: "Artères", territoires: "Territoires", veines: "Veines", rappels: "Rappels P1" }
};

(function () {
"use strict";
const H = window.ANATSNC2;

H.qcm = [
/* ---------------------------------------------------------------- moelle */
{ id: "me1", ch: "moelle", q: "La substance grise de la moelle épinière :", o: [
  ["Est centrale, en forme de H", 1, ""], ["Est périphérique, organisée en cordons", 0, "C'est la substance blanche."],
  ["Forme un cortex à la surface de la moelle", 0, "Disposition du cerveau, inversée dans la moelle."], ["Ne contient aucun corps cellulaire", 0, "Elle contient les corps cellulaires : motoneurones de la corne antérieure, neurones de la corne postérieure."]],
  e: "Moelle : substance grise centrale en H, substance blanche périphérique en cordons ; disposition inverse de celle du cerveau." },
{ id: "me2", ch: "moelle", q: "La corne antérieure de la moelle :", o: [
  ["Contient les motoneurones alpha", 1, ""], ["Donne naissance à la racine ventrale", 1, "Les axones des motoneurones sortent par la racine ventrale."],
  ["Est sensitive", 0, "Motrice ; la corne postérieure est sensitive."], ["Reçoit les terminaisons du faisceau cortico-spinal latéral", 1, ""],
  ["Contient les corps cellulaires des premiers neurones sensitifs", 0, "Ils sont dans le ganglion spinal."]],
  e: "Corne antérieure : neurone moteur périphérique (motoneurone alpha)." },
{ id: "me3", ch: "moelle", q: "Le corps cellulaire du premier neurone sensitif se trouve :", o: [
  ["Dans le ganglion spinal", 1, ""], ["Dans la corne postérieure", 0, "Elle contient le 2e neurone de la voie spino-thalamique."],
  ["Dans la corne antérieure", 0, "Motoneurones."], ["Dans le thalamus", 0, "Relais entre 2e et 3e neurones."]],
  e: "Le ganglion spinal est le renflement de la racine dorsale, en dehors de la moelle." },
{ id: "me4", ch: "moelle", q: "La racine dorsale (postérieure) :", o: [
  ["Est sensitive", 1, ""], ["Porte le ganglion spinal", 1, ""], ["Entre dans la moelle au niveau de la corne postérieure", 1, ""],
  ["Contient les axones des motoneurones alpha", 0, "Racine ventrale."], ["Est motrice", 0, "Sensitive ; la racine ventrale est motrice."]],
  e: "Racine dorsale sensitive (ganglion spinal), racine ventrale motrice." },
{ id: "me5", ch: "moelle", q: "Le nerf spinal (rachidien) est :", o: [
  ["Mixte : union des racines dorsale et ventrale", 1, ""], ["Purement sensitif", 0, "Il réunit aussi la racine ventrale, motrice."],
  ["Purement moteur", 0, "Il réunit aussi la racine dorsale, sensitive."], ["Formé par la seule racine ventrale", 0, ""]],
  e: "Il se divise ensuite en branche antérieure (ventrale) et branche postérieure (dorsale)." },
{ id: "me6", ch: "moelle", q: "Sur une coupe de moelle, face postérieure en haut :", o: [
  ["Le sillon médian postérieur est en haut", 1, ""], ["La fissure médiane antérieure est en bas", 1, ""],
  ["Le canal de l'épendyme est au centre de la commissure grise", 1, ""], ["Les cornes antérieures sont en haut", 0, "En bas, donc en avant."],
  ["La racine dorsale aborde la moelle en bas", 0, "En haut et en dehors, au niveau de la corne postérieure."]],
  e: "Repère : la fissure antérieure est large et profonde, le sillon postérieur fin, prolongé par la cloison névroglique." },
{ id: "me7", ch: "moelle", q: "Le cordon latéral de la moelle est situé :", o: [
  ["Entre les racines dorsale et ventrale", 1, ""], ["Entre le sillon médian postérieur et la corne postérieure", 0, "Cordon postérieur."],
  ["Entre la fissure médiane antérieure et la racine ventrale", 0, "Cordon antérieur."], ["Au centre de la substance grise", 0, "Canal de l'épendyme."]],
  e: "Trois cordons de chaque côté : postérieur, latéral, antérieur." },
{ id: "me8", ch: "moelle", q: "Le cordon postérieur contient :", o: [
  ["Le faisceau gracile", 1, ""], ["Le faisceau cunéiforme", 1, ""], ["Le premier neurone de la voie lemniscale", 1, ""],
  ["Le faisceau cortico-spinal latéral", 0, "Cordon latéral."], ["Le faisceau spino-thalamique", 0, "Partie antérieure du cordon latéral."]],
  e: "Cordon postérieur = voie lemniscale : gracile en dedans, cunéiforme en dehors." },
{ id: "me9", ch: "moelle", q: "Dans le cordon postérieur, le faisceau gracile :", o: [
  ["Est médial et porte les fibres sacrées et lombaires", 1, ""], ["Est latéral et porte les fibres cervicales", 0, "Faisceau cunéiforme."],
  ["Est moteur", 0, "Sensitif (voie lemniscale)."], ["Croise dans la commissure blanche antérieure", 0, "Les cordons postérieurs montent du même côté jusqu'au bulbe."]],
  e: "Les fibres s'ajoutent de dedans en dehors : sacrées et lombaires en dedans (gracile), thoraciques et cervicales en dehors (cunéiforme)." },
{ id: "me10", ch: "moelle", q: "Le cordon latéral contient :", o: [
  ["Le faisceau cortico-spinal latéral (pyramidal croisé)", 1, ""], ["Le faisceau rubro-spinal", 1, ""], ["Les faisceaux spino-cérébelleux", 1, ""],
  ["Le faisceau cortico-spinal antérieur", 0, "Cordon antérieur."], ["Le faisceau gracile", 0, "Cordon postérieur."]],
  e: "Cordon latéral : cortico-spinal latéral, rubro-spinal, réticulo-spinal latéral, spino-thalamique, spino-cérébelleux." },
{ id: "me11", ch: "moelle", q: "Le cordon antérieur contient :", o: [
  ["Le faisceau cortico-spinal antérieur (pyramidal direct)", 1, ""], ["Le faisceau vestibulo-spinal", 1, ""], ["Le faisceau tecto-spinal", 1, ""],
  ["Le faisceau réticulo-spinal médian", 1, ""], ["Le faisceau rubro-spinal", 0, "Cordon latéral."]],
  e: "Cordon antérieur : cortico-spinal antérieur, réticulo-spinal médian, vestibulo-spinal, tecto-spinal, olivo-spinal." },
{ id: "me12", ch: "moelle", q: "La commissure blanche antérieure livre passage :", o: [
  ["Au croisement du 2e neurone spino-thalamique", 1, ""], ["Au croisement du faisceau gracile", 0, "La voie lemniscale ne croise qu'au bulbe."],
  ["Au croisement du faisceau cortico-spinal latéral", 0, "Il a déjà croisé au bulbe."], ["Aux racines dorsales", 0, "Elles abordent la moelle par la corne postérieure."]],
  e: "Le faisceau cortico-spinal antérieur y croise aussi, au niveau du segment de destination." },
{ id: "me13", ch: "moelle", q: "Un métamère médullaire correspond à :", o: [
  ["Un segment de moelle et sa paire de nerfs spinaux", 1, ""], ["Une vertèbre", 0, "Segments médullaires et vertèbres ne sont pas en regard : la moelle s'arrête en L1-L2."],
  ["Un dermatome", 0, "Territoire cutané d'une racine dorsale."], ["Un faisceau de substance blanche", 0, ""]], e: "" },
{ id: "me14", ch: "moelle", q: "Le dermatome est :", o: [
  ["Le territoire cutané innervé par une racine dorsale", 1, ""], ["Le territoire musculaire d'une racine ventrale", 0, "C'est le myotome."],
  ["Un segment de moelle", 0, "Métamère."], ["Une zone du cortex sensitif", 0, ""]],
  e: "Les dermatomes ont une organisation segmentaire en bandes." },
{ id: "me15", ch: "moelle", q: "Le canal de l'épendyme :", o: [
  ["Est au centre de la moelle", 1, ""], ["Est dans la commissure grise", 1, ""], ["Prolonge le quatrième ventricule", 1, "Rappel de P1."],
  ["Est dans la substance blanche du cordon postérieur", 0, ""], ["Contient du sang veineux", 0, "Du liquide cérébro-spinal (LCR)."]], e: "" },
{ id: "me16", ch: "moelle", q: "Après l'union des racines, le nerf spinal se divise en :", o: [
  ["Branche antérieure et branche postérieure", 1, ""], ["Racine dorsale et racine ventrale", 0, "Ce sont les racines qui le forment."],
  ["Corne antérieure et corne postérieure", 0, "Substance grise de la moelle."], ["Cordon latéral et cordon antérieur", 0, "Substance blanche de la moelle."]], e: "" },
{ id: "me17", ch: "moelle", q: "Sur le schéma des faisceaux de la moelle, sont ascendants (sensitifs) :", o: [
  ["Le faisceau gracile", 1, ""], ["Le faisceau spino-thalamique latéral", 1, ""], ["Le faisceau spino-cérébelleux dorsal", 1, ""],
  ["Le faisceau rubro-spinal", 0, "Descendant (extra-pyramidal)."], ["Le faisceau tecto-spinal", 0, "Descendant (extra-pyramidal)."]],
  e: "Nom d'un faisceau = origine puis terminaison : « spino-… » monte depuis la moelle, « …-spinal » descend vers elle." },
{ id: "me18", ch: "moelle", q: "Le faisceau spino-cérébelleux dorsal (direct) est aussi appelé :", o: [
  ["Faisceau de Flechsig", 1, ""], ["Faisceau de Gowers", 0, "Spino-cérébelleux ventral (croisé)."],
  ["Faisceau de Goll", 0, "Faisceau gracile."], ["Faisceau de Burdach", 0, "Faisceau cunéiforme."]], e: "" },
{ id: "me19", ch: "moelle", q: "Le faisceau cortico-spinal antérieur est aussi appelé :", o: [
  ["Faisceau pyramidal direct", 1, ""], ["Faisceau pyramidal croisé", 0, "Cortico-spinal latéral."],
  ["Faisceau rubro-spinal", 0, "Voie extra-pyramidale."], ["Faisceau de Flechsig", 0, "Spino-cérébelleux dorsal."]], e: "" },

/* ---------------------------------------------------------------- motricité, voie pyramidale */
{ id: "mo1", ch: "motricite", q: "La motricité volontaire :", o: [
  ["S'exerce sur les muscles squelettiques sous le contrôle de la conscience", 1, ""], ["Agit en synergie avec les voies de la sensibilité", 1, ""],
  ["Comprend une motricité axiale (posture) et une motricité distale", 1, ""], ["Est hors du champ de la conscience", 0, "Motricité automatique."],
  ["Désigne les réponses rapides et involontaires aux stimuli", 0, "Motricité réflexe."]], e: "" },
{ id: "mo2", ch: "motricite", q: "Le ballant du bras pendant la marche relève de la motricité :", o: [
  ["Automatique", 1, ""], ["Volontaire distale", 0, ""], ["Réflexe", 0, "Réponse rapide à un stimulus."], ["Balistique", 0, "Mouvement volontaire rapide, non modifiable pendant l'exécution."]],
  e: "Motricité automatique : hors du champ de la conscience, structures sous-corticales (ballant du bras, mimiques émotionnelles)." },
{ id: "mo3", ch: "motricite", q: "Un mouvement balistique est :", o: [
  ["Rapide et non modifiable pendant l'exécution", 1, ""], ["Lent et ajustable", 0, "Motricité fine."], ["Postural et axial", 0, ""], ["Toujours réflexe", 0, "C'est un mouvement volontaire."]], e: "" },
{ id: "mo4", ch: "motricite", q: "Phases du mouvement volontaire :", o: [
  ["Intention : aires associatives préfrontales et système limbique", 1, ""], ["Planification : région prémotrice (aire 6)", 1, ""],
  ["Réalisation : neurone central puis neurone périphérique", 1, ""], ["Planification : aire visuelle primaire", 0, ""],
  ["Intention : motoneurone alpha", 0, "Le motoneurone alpha appartient à la réalisation (neurone périphérique)."]], e: "" },
{ id: "mo5", ch: "motricite", q: "Le neurone moteur périphérique :", o: [
  ["Est le motoneurone alpha de la corne antérieure", 1, ""], ["Est situé dans le gyrus précentral", 0, "Neurone central."],
  ["Est situé dans le ganglion spinal", 0, "Premier neurone sensitif."], ["Est situé dans le thalamus", 0, ""]],
  e: "Son axone emprunte les racines, les plexus et les nerfs jusqu'au muscle." },
{ id: "mo6", ch: "motricite", q: "Atteintes de la voie motrice :", o: [
  ["Syndrome pyramidal : atteinte du neurone central", 1, ""], ["Syndrome pyramidal : hypertonie", 1, ""],
  ["Syndrome neurogène périphérique : amyotrophie et aréflexie", 1, ""], ["Syndrome neurogène périphérique : atteinte du gyrus précentral", 0, "Atteinte du motoneurone alpha, des racines, des plexus ou des nerfs."],
  ["Syndrome pyramidal : amyotrophie", 0, "Signe du syndrome neurogène périphérique."]], e: "" },
{ id: "mo7", ch: "motricite", q: "Hiérarchie de la motricité :", o: [
  ["Les noyaux gris centraux forment une boucle avec le cortex par le thalamus", 1, ""], ["Le cervelet compare le programme moteur et la tâche réalisée", 1, ""],
  ["La moelle contient des circuits locaux précâblés", 1, "Réponses stéréotypées."], ["Les noyaux gris centraux appartiennent au système pyramidal", 0, "Au système extra-pyramidal."],
  ["Le cervelet est le niveau le plus bas", 0, "C'est la moelle épinière."]], e: "" },
{ id: "mo8", ch: "motricite", q: "Le cervelet contrôle :", o: [
  ["Coordination, synergies musculaires, tonus et apprentissage moteur", 1, ""], ["Seulement la sensibilité thermo-algique", 0, ""],
  ["La commande directe des motoneurones par un seul neurone", 0, "Rôle de la voie pyramidale."], ["L'intention du mouvement", 0, "Préfrontal et système limbique."]], e: "" },
{ id: "mo9", ch: "motricite", q: "Le système moteur latéral a pour cible :", o: [
  ["Les motoneurones des muscles distaux : motricité fine et précise", 1, ""], ["La musculature axiale : posture", 0, "Système moteur médian."],
  ["Les noyaux des nerfs crâniens seulement", 0, ""], ["Le cervelet", 0, ""]], e: "" },
{ id: "mo10", ch: "motricite", q: "La voie pyramidale :", o: [
  ["Compte 1 à 2 millions de fibres", 1, ""], ["Est formée d'un seul neurone du cortex à la moelle", 1, ""], ["Commande l'hémicorps controlatéral", 1, ""],
  ["Fait relais dans le thalamus", 0, "Aucun relais."], ["Est formée de substance grise", 0, "De substance blanche : ce sont des axones."]], e: "" },
{ id: "mo11", ch: "motricite", q: "La voie pyramidale naît classiquement :", o: [
  ["De l'aire 4 de Brodmann (gyrus précentral)", 1, ""], ["De la scissure calcarine", 0, "Aire visuelle primaire."],
  ["Du gyrus post-central", 0, "Aire somesthésique primaire."], ["Du cervelet", 0, ""]], e: "Aire 4 = aire motrice primaire." },
{ id: "mo12", ch: "motricite", q: "Homonculus moteur (gyrus précentral) :", o: [
  ["Face externe, de bas en haut : face, main, membre supérieur, tronc", 1, ""], ["Le membre inférieur est sur la face interne (lobule paracentral)", 1, ""],
  ["La face externe dépend de l'artère cérébrale moyenne", 1, ""], ["Le lobule paracentral dépend de l'artère cérébrale moyenne", 0, "De l'artère cérébrale antérieure."],
  ["La face est en haut de la face externe", 0, "En bas."]], e: "Homonculus de Penfield : motricité brachio-faciale sur la face externe, membre inférieur sur la face interne." },
{ id: "mo13", ch: "motricite", q: "L'origine de la voie cortico-spinale comprend aussi :", o: [
  ["Le cortex prémoteur (aire 6)", 1, ""], ["L'aire motrice supplémentaire (AMS)", 1, ""], ["Le gyrus cingulaire", 1, ""],
  ["Le cortex visuel primaire", 0, ""], ["Le noyau rouge", 0, "Origine du faisceau rubro-spinal (extra-pyramidal)."]], e: "" },
{ id: "mo14", ch: "motricite", q: "Les principales afférences du cortex prémoteur (aire 6) viennent :", o: [
  ["Du cervelet, après relais dans le noyau ventral latéral du thalamus", 1, ""], ["Du ganglion spinal", 0, ""],
  ["Directement de l'olive bulbaire", 0, ""], ["Du cortex visuel", 0, ""]], e: "" },
{ id: "mo15", ch: "motricite", q: "Une lésion de l'aire motrice supplémentaire altère surtout :", o: [
  ["La coordination bimanuelle", 1, ""], ["La sensibilité thermo-algique", 0, ""], ["L'audition", 0, ""], ["La proprioception inconsciente", 0, "Voies spino-cérébelleuses."]],
  e: "L'AMS est active quand on imagine l'action ; elle reçoit le thalamus (relais des noyaux gris centraux) et le cortex préfrontal." },
{ id: "mo16", ch: "motricite", q: "Trajet de la voie cortico-spinale :", o: [
  ["Corona radiata puis bras postérieur de la capsule interne", 1, ""], ["Dans la capsule interne, d'avant en arrière : membre supérieur, tronc, membre inférieur", 1, ""],
  ["Dans le mésencéphale, en avant du locus niger", 1, ""], ["Genou de la capsule interne", 0, "Passage de la voie géniculée."],
  ["Dans le mésencéphale, en dedans de la voie géniculée", 0, "En dehors : la voie géniculée est en dedans."]], e: "" },
{ id: "mo17", ch: "motricite", q: "Dans la capsule interne, le faisceau pyramidal passe :", o: [
  ["Dans le bras postérieur", 1, ""], ["Dans le bras antérieur", 0, "Faisceau fronto-pontin."], ["Dans le genou", 0, "Faisceau géniculé."], ["Dans la capsule externe", 0, ""]], e: "" },
{ id: "mo18", ch: "motricite", q: "La décussation pyramidale :", o: [
  ["Se fait dans le bas du bulbe pour environ 90 % des fibres", 1, ""], ["Se fait dans le pont pour toutes les fibres", 0, ""],
  ["Se fait dans la capsule interne", 0, "Le trajet reste homolatéral jusqu'au bulbe."], ["N'existe pas : la voie est directe", 0, "Seules 10 % des fibres restent directes jusqu'à la moelle."]], e: "" },
{ id: "mo19", ch: "motricite", q: "Le faisceau cortico-spinal latéral (croisé) :", o: [
  ["Représente environ 90 % des fibres", 1, ""], ["Chemine dans le cordon latéral, à la base de la corne postérieure", 1, ""],
  ["Se termine sur les motoneurones alpha de la corne antérieure", 1, ""], ["Chemine dans le cordon antérieur", 0, "Faisceau cortico-spinal antérieur."],
  ["Croise au niveau de chaque segment", 0, "Il a déjà croisé au bulbe."]], e: "" },
{ id: "mo20", ch: "motricite", q: "Le faisceau cortico-spinal antérieur (direct) :", o: [
  ["Représente environ 10 % des fibres", 1, ""], ["Descend dans le cordon antérieur, du côté de l'hémisphère d'origine", 1, ""],
  ["Croise au niveau du segment par la commissure blanche antérieure", 1, ""], ["Se termine sur le même motoneurone alpha que le faisceau croisé", 1, ""],
  ["Reste homolatéral jusqu'à sa terminaison", 0, "Il croise au segment : au total, l'information est croisée à 100 %."]], e: "" },
{ id: "mo21", ch: "motricite", q: "Au total, la commande de la voie pyramidale est :", o: [
  ["Croisée à 100 %", 1, ""], ["Croisée à 90 %, directe à 10 %", 0, "Les 10 % directs croisent au segment."], ["Homolatérale", 0, ""], ["Bilatérale pour les membres", 0, ""]], e: "" },
{ id: "mo22", ch: "motricite", q: "La voie géniculée (cortico-nucléaire) :", o: [
  ["Naît de la partie inférieure du gyrus précentral", 1, ""], ["Passe dans le genou de la capsule interne", 1, ""],
  ["Chemine en dedans de la voie cortico-spinale dans le tronc cérébral", 1, ""], ["Se termine sur les noyaux moteurs des nerfs crâniens", 1, ""],
  ["Descend dans le cordon latéral de la moelle", 0, "Elle se termine dans le tronc cérébral."]], e: "" },
{ id: "mo23", ch: "motricite", q: "Dans le mésencéphale, la voie géniculée se termine sur les noyaux :", o: [
  ["Du III et du IV", 1, ""], ["Du V, du VI et du VII", 0, "Métencéphale (pont)."], ["Du IX, du X, du XI et du XII", 0, "Myélencéphale (bulbe)."], ["Du I et du II", 0, "Nerfs sensoriels, sans noyau moteur."]], e: "" },
{ id: "mo24", ch: "motricite", q: "Au niveau du pont (métencéphale), la voie géniculée rejoint les noyaux :", o: [
  ["Moteur du V, du VI et du VII", 1, ""], ["Du III et du IV", 0, "Mésencéphale."], ["Du XII seulement", 0, "Bulbe."], ["Gracile et cunéiforme", 0, "Relais de la voie lemniscale."]], e: "" },
{ id: "mo25", ch: "motricite", q: "Noyaux du nerf facial (VII) :", o: [
  ["Le noyau supérieur commande la moitié supérieure de l'hémiface", 1, ""], ["Le noyau supérieur reçoit une projection pyramidale bilatérale", 1, ""],
  ["Le noyau inférieur reçoit une projection seulement controlatérale", 1, ""], ["Le noyau inférieur reçoit une projection bilatérale", 0, "Seulement controlatérale."],
  ["Le noyau supérieur commande les lèvres", 0, "Le front et le contour des yeux ; les lèvres dépendent du noyau inférieur."]], e: "" },
{ id: "mo26", ch: "motricite", q: "Une lésion de la voie géniculée droite donne :", o: [
  ["Une paralysie de la moitié inférieure de l'hémiface gauche, front épargné", 1, ""], ["Une paralysie de toute l'hémiface droite", 0, "Paralysie périphérique (nerf VII droit)."],
  ["Une paralysie de toute l'hémiface gauche", 0, "Le front est épargné : son noyau reçoit les deux hémisphères."], ["Une paralysie de la moitié inférieure de l'hémiface droite", 0, "Côté opposé à la lésion."]],
  e: "Paralysie faciale centrale : incomplète, bas de l'hémiface controlatérale." },
{ id: "mo27", ch: "motricite", q: "Une paralysie faciale périphérique (atteinte du nerf VII) :", o: [
  ["Touche toute l'hémiface du même côté, front compris", 1, ""], ["Épargne le front", 0, "Signe de paralysie centrale."],
  ["Touche le côté opposé à la lésion", 0, "Le nerf est atteint après son noyau : même côté."], ["Ne touche que la paupière", 0, ""]], e: "" },
{ id: "mo28", ch: "motricite", q: "La motricité distale (fine ou balistique) est dite :", o: [
  ["Idiocinétique", 1, ""], ["Holocinétique", 0, "Motricité d'ensemble, posturale : voies extra-pyramidales."], ["Réflexe", 0, ""], ["Automatique", 0, ""]], e: "" },

/* ---------------------------------------------------------------- voies extra-pyramidales */
{ id: "ep1", ch: "extrapyr", q: "Les voies extra-pyramidales :", o: [
  ["Sont un ensemble de voies", 1, ""], ["Assurent l'activité motrice globale, consciente ou non", 1, ""],
  ["Sont dites holocinétiques", 1, "Elles mettent en jeu des groupes musculaires entiers."], ["Sont formées d'un seul neurone du cortex à la moelle", 0, "Propre de la voie pyramidale."],
  ["Sont des voies sensitives", 0, "Ce sont des voies motrices descendantes."]], e: "" },
{ id: "ep2", ch: "extrapyr", q: "Les voies extra-pyramidales se classent en voies :", o: [
  ["Archéo-motrices, paléo-motrices et néo-motrices", 1, ""], ["Lemniscales et extra-lemniscales", 0, "Voies de la sensibilité."],
  ["Directes et croisées", 0, ""], ["Profondes et corticales", 0, "Branches artérielles."]], e: "" },
{ id: "ep3", ch: "extrapyr", q: "Sont des voies archéo-motrices :", o: [
  ["Le faisceau réticulo-spinal médian", 1, ""], ["Le faisceau réticulo-spinal latéral", 1, ""], ["Le faisceau vestibulo-spinal", 1, ""],
  ["Le faisceau rubro-spinal", 0, "Paléo-motrice."], ["Le faisceau olivo-spinal", 0, "Néo-motrice."]], e: "" },
{ id: "ep4", ch: "extrapyr", q: "Sont des voies paléo-motrices :", o: [
  ["Le faisceau rubro-spinal", 1, ""], ["Le faisceau tecto-spinal", 1, ""], ["Le faisceau vestibulo-spinal", 0, "Archéo-motrice."],
  ["Le faisceau olivo-spinal", 0, "Néo-motrice."], ["Le faisceau cortico-spinal antérieur", 0, "Voie pyramidale."]], e: "" },
{ id: "ep5", ch: "extrapyr", q: "La voie néo-motrice est :", o: [
  ["Le faisceau olivo-spinal", 1, ""], ["Le faisceau rubro-spinal", 0, "Paléo-motrice."], ["Le faisceau réticulo-spinal", 0, "Archéo-motrice."], ["Le faisceau tecto-spinal", 0, "Paléo-motrice."]], e: "" },
{ id: "ep6", ch: "extrapyr", q: "Le faisceau réticulo-spinal :", o: [
  ["Naît de la substance réticulée du tronc cérébral", 1, ""], ["Sa partie médiane est facilitatrice (+), dans le cordon antérieur", 1, ""],
  ["Sa partie latérale est inhibitrice (−), dans le cordon latéral", 1, ""], ["Agit sur la musculature antigravitaire et l'automatisme de la locomotion", 1, ""],
  ["Naît du noyau rouge", 0, "Faisceau rubro-spinal."]], e: "" },
{ id: "ep7", ch: "extrapyr", q: "Le faisceau réticulo-spinal latéral est :", o: [
  ["Inhibiteur, dans le cordon latéral", 1, ""], ["Facilitateur, dans le cordon antérieur", 0, "Réticulo-spinal médian."],
  ["Inhibiteur, dans le cordon postérieur", 0, ""], ["Sensitif", 0, ""]], e: "" },
{ id: "ep8", ch: "extrapyr", q: "Le faisceau vestibulo-spinal :", o: [
  ["Naît des noyaux vestibulaires du bulbe", 1, ""], ["Chemine dans le cordon antérieur", 1, ""], ["Participe au maintien de l'équilibre", 1, "Informations de l'oreille interne."],
  ["Naît des tubercules quadrijumeaux", 0, "Faisceau tecto-spinal."], ["Appartient aux voies néo-motrices", 0, "Archéo-motrices."]], e: "" },
{ id: "ep9", ch: "extrapyr", q: "Le faisceau rubro-spinal :", o: [
  ["Naît du noyau rouge", 1, ""], ["Chemine dans le cordon latéral, parallèle au cortico-spinal latéral", 1, ""],
  ["Ses fibres sont déjà croisées dans la moelle", 1, ""], ["Gère la coordination des grands muscles des membres", 1, ""],
  ["Chemine dans le cordon postérieur", 0, "Cordon latéral."]], e: "" },
{ id: "ep10", ch: "extrapyr", q: "Le faisceau tecto-spinal :", o: [
  ["Naît des tubercules quadrijumeaux", 1, ""], ["Chemine dans le cordon antérieur", 1, ""], ["N'existe qu'au niveau du renflement cervical", 1, ""],
  ["Commande les mouvements de la tête liés à la vue et à l'ouïe", 1, ""], ["Est une voie archéo-motrice", 0, "Paléo-motrice."]], e: "" },
{ id: "ep11", ch: "extrapyr", q: "Le faisceau olivo-spinal :", o: [
  ["Naît de l'olive bulbaire", 1, ""], ["Chemine dans le cordon antérieur", 1, ""], ["N'existe qu'au niveau du renflement cervical", 1, ""],
  ["Concerne les muscles synergiques des mouvements complexes du membre supérieur", 1, ""], ["Naît du noyau rouge", 0, "Faisceau rubro-spinal."]], e: "" },
{ id: "ep12", ch: "extrapyr", q: "N'existent qu'au niveau du renflement cervical :", o: [
  ["Les faisceaux tecto-spinal et olivo-spinal", 1, ""], ["Les faisceaux rubro-spinal et réticulo-spinal", 0, ""],
  ["Les faisceaux vestibulo-spinal et cortico-spinal latéral", 0, ""], ["Les faisceaux gracile et cunéiforme", 0, "Le faisceau gracile existe sur toute la hauteur de la moelle."]], e: "" },
{ id: "ep13", ch: "extrapyr", q: "Origine des faisceaux extra-pyramidaux :", o: [
  ["Rubro-spinal : noyau rouge", 1, ""], ["Tecto-spinal : tubercules quadrijumeaux", 1, ""], ["Olivo-spinal : olive bulbaire", 1, ""],
  ["Vestibulo-spinal : noyaux vestibulaires", 1, ""], ["Réticulo-spinal : cervelet", 0, "Substance réticulée du tronc cérébral."]], e: "" },
{ id: "ep14", ch: "extrapyr", q: "Cordon des faisceaux extra-pyramidaux :", o: [
  ["Rubro-spinal : cordon latéral", 1, ""], ["Réticulo-spinal latéral : cordon latéral", 1, ""], ["Vestibulo-spinal : cordon antérieur", 1, ""],
  ["Tecto-spinal : cordon latéral", 0, "Cordon antérieur."], ["Olivo-spinal : cordon postérieur", 0, "Cordon antérieur."]], e: "" },
{ id: "ep15", ch: "extrapyr", q: "Les noyaux gris centraux appartiennent :", o: [
  ["Au système extra-pyramidal", 1, ""], ["À la voie pyramidale", 0, ""], ["Aux voies de la sensibilité", 0, ""], ["Au système nerveux périphérique", 0, ""]], e: "" },
{ id: "ep16", ch: "extrapyr", q: "Le faisceau réticulo-spinal participe :", o: [
  ["À la modulation de la réponse des réflexes ostéo-tendineux", 1, ""], ["À la sensibilité thermo-algique", 0, ""],
  ["À la vision", 0, ""], ["À la commande directe de la face", 0, "Voie géniculée."]],
  e: "Il module aussi le tonus qui accompagne la respiration, la toux et l'éternuement." },

/* ---------------------------------------------------------------- sensibilité */
{ id: "se1", ch: "sensibilite", q: "La sensibilité :", o: [
  ["Assure la réception et le traitement de stimuli externes et internes", 1, ""], ["Participe au maintien de l'éveil", 1, ""],
  ["Participe à la régulation de la motricité", 1, ""], ["Est uniquement consciente", 0, "La sensibilité végétative est inconsciente."],
  ["Ne concerne que la peau", 0, "Aussi les muscles, les tendons, les articulations et les viscères."]], e: "" },
{ id: "se2", ch: "sensibilite", q: "La sensibilité végétative :", o: [
  ["Est inconsciente et porte les informations des organes profonds", 1, ""], ["Est consciente et cutanée", 0, "Sensibilité somatique."],
  ["Ne concerne que les muscles", 0, ""], ["Est portée par la voie lemniscale", 0, ""]], e: "" },
{ id: "se3", ch: "sensibilite", q: "Système sensoriel et système sensitif :", o: [
  ["Sensoriel : récepteurs regroupés dans un organe (vision, audition, olfaction, gustation)", 1, ""],
  ["Sensoriel : récepteurs répartis dans tout le corps", 0, "Système sensitif."], ["Sensitif : vision et audition", 0, "Système sensoriel."], ["Les deux termes sont synonymes", 0, ""]], e: "" },
{ id: "se4", ch: "sensibilite", q: "Fibres de la sensibilité (selon le cours) :", o: [
  ["Aα-β : tact léger, récepteurs différenciés", 1, ""], ["Aδ : températures extrêmes", 1, ""], ["C : sensibilité thermo-algique et mécanique, terminaisons libres", 1, ""],
  ["C : les plus rapides", 0, "Peu ou pas myélinisées : les plus lentes."], ["Aα-β : terminaisons libres", 0, "Récepteurs différenciés, encapsulés."]], e: "" },
{ id: "se5", ch: "sensibilite", q: "La voie lemniscale porte :", o: [
  ["Le tact épicritique", 1, ""], ["La proprioception consciente", 1, ""], ["La pallesthésie (sensibilité vibratoire)", 1, ""],
  ["La sensibilité thermo-algique", 0, "Voie extra-lemniscale (spino-thalamique)."], ["La proprioception inconsciente", 0, "Voies spino-cérébelleuses."]], e: "" },
{ id: "se6", ch: "sensibilite", q: "La stéréognosie est :", o: [
  ["La reconnaissance des formes par le toucher", 1, ""], ["La reconnaissance de l'écriture dessinée sur la peau", 0, "Graphesthésie."],
  ["La perception des vibrations", 0, "Pallesthésie."], ["La sensibilité à la douleur", 0, ""]], e: "" },
{ id: "se7", ch: "sensibilite", q: "La graphesthésie est :", o: [
  ["La reconnaissance de l'écriture dessinée sur la peau", 1, ""], ["La reconnaissance des formes", 0, "Stéréognosie."],
  ["La perception des vibrations osseuses", 0, "Pallesthésie."], ["Le sens de position des segments", 0, "Proprioception consciente."]], e: "" },
{ id: "se8", ch: "sensibilite", q: "La pallesthésie se teste :", o: [
  ["Au diapason, sur les reliefs osseux", 1, ""], ["Au chaud et au froid", 0, "Sensibilité thermique."], ["À la piqûre", 0, "Sensibilité algique."], ["En dessinant sur la peau", 0, "Graphesthésie."]], e: "" },
{ id: "se9", ch: "sensibilite", q: "La voie extra-lemniscale porte :", o: [
  ["Le tact protopathique", 1, ""], ["La sensibilité thermo-algique", 1, ""], ["Le tact épicritique", 0, "Voie lemniscale."],
  ["La pallesthésie", 0, "Voie lemniscale."], ["La stéréognosie", 0, "Voie lemniscale."]], e: "Tact protopathique : tact grossier, non discriminatif." },
{ id: "se10", ch: "sensibilite", q: "Les voies de la sensibilité consciente comptent :", o: [
  ["Trois neurones et deux relais", 1, ""], ["Un seul neurone", 0, "Propre de la voie pyramidale."], ["Deux neurones et un relais", 0, ""], ["Quatre neurones et trois relais", 0, ""]], e: "" },
{ id: "se11", ch: "sensibilite", q: "Premier neurone de la voie lemniscale :", o: [
  ["Corps cellulaire dans le ganglion spinal", 1, ""], ["Axone dans le cordon postérieur homolatéral", 1, ""],
  ["Monte jusqu'aux noyaux gracile et cunéiforme, dans le bas du bulbe", 1, ""], ["Croise dans la commissure blanche antérieure", 0, "Pas dans la moelle : la voie lemniscale croise au bulbe."],
  ["Fait relais dans la corne postérieure", 0, "Relais propre à la voie spino-thalamique."]], e: "" },
{ id: "se12", ch: "sensibilite", q: "Les fibres sacrées et lombaires du cordon postérieur forment :", o: [
  ["Le faisceau gracile, en position médiale", 1, ""], ["Le faisceau cunéiforme, en position latérale", 0, "Fibres thoraciques et cervicales."],
  ["Le faisceau spino-thalamique", 0, ""], ["Le lemnisque médian", 0, "Formé par le 2e neurone, au-dessus du bulbe."]], e: "" },
{ id: "se13", ch: "sensibilite", q: "Deuxième neurone de la voie lemniscale :", o: [
  ["Il est bulbo-thalamique", 1, ""], ["Il naît des noyaux gracile et cunéiforme", 1, ""],
  ["Il croise aussitôt la ligne médiane, au-dessus de la décussation des pyramides", 1, ""], ["Il forme le lemnisque médian", 1, ""],
  ["Il naît de la corne postérieure de la moelle", 0, "C'est le 2e neurone spino-thalamique."]], e: "" },
{ id: "se14", ch: "sensibilite", q: "Dans le mésencéphale, le lemnisque médian est :", o: [
  ["Refoulé latéralement par le noyau rouge", 1, ""], ["Refoulé en avant par le locus niger", 0, ""], ["Croisé une seconde fois", 0, "Un seul croisement, au bulbe."], ["Dans le cordon latéral", 0, "Les cordons appartiennent à la moelle."]], e: "" },
{ id: "se15", ch: "sensibilite", q: "Relais thalamique de la voie lemniscale pour le corps :", o: [
  ["Noyau ventro-postéro-latéral (VPL)", 1, ""], ["Noyau ventro-postéro-médial (VPM)", 0, "Relais de la face."],
  ["Noyaux intralaminaires", 0, "Voie paléo-spino-réticulo-thalamique."], ["Noyau ventral latéral (VL)", 0, "Relais moteur entre cervelet et aire 6."]], e: "" },
{ id: "se16", ch: "sensibilite", q: "Troisième neurone de la voie lemniscale :", o: [
  ["Il est thalamo-cortical", 1, ""], ["Il passe par le bras postérieur de la capsule interne", 1, ""], ["Il se projette sur le gyrus post-central", 1, ""],
  ["Il se projette sur le gyrus précentral", 0, "Aire motrice primaire."], ["Il passe par le genou de la capsule interne", 0, "Passage de la voie géniculée (motrice)."]], e: "" },
{ id: "se17", ch: "sensibilite", q: "Homonculus sensitif (gyrus post-central) :", o: [
  ["Face externe, de bas en haut : face, main, avant-bras, bras, tronc", 1, ""], ["La face externe dépend de l'artère cérébrale moyenne", 1, ""],
  ["Lobule paracentral : membre inférieur et organes génitaux", 1, ""], ["Le lobule paracentral dépend de l'artère cérébrale moyenne", 0, "De l'artère cérébrale antérieure."],
  ["L'étendue de chaque zone est fixe, quelle que soit l'utilisation", 0, "Elle dépend de la richesse en récepteurs et se modifie avec l'utilisation."]], e: "" },
{ id: "se18", ch: "sensibilite", q: "La voie lemniscale est :", o: [
  ["Rapide, discriminative, croisée et très organisée", 1, ""], ["Lente et diffuse", 0, "Voie paléo-spino-réticulo-thalamique."],
  ["Homolatérale du récepteur au cortex", 0, "Elle croise au bulbe."], ["Formée de fibres amyéliniques", 0, "Fibres myélinisées de gros calibre."]], e: "" },
{ id: "se19", ch: "sensibilite", q: "Voie spino-thalamique :", o: [
  ["1er neurone dans le ganglion spinal, entrée par la corne postérieure", 1, ""], ["2e neurone dans la corne postérieure (substance gélatineuse)", 1, ""],
  ["Croisement immédiat dans la commissure antérieure", 1, ""], ["Montée dans la partie antérieure du cordon latéral", 1, ""],
  ["Croisement au bulbe", 0, "Croisement propre à la voie lemniscale."]], e: "" },
{ id: "se20", ch: "sensibilite", q: "Dans le tronc cérébral, la voie spino-thalamique monte :", o: [
  ["En dehors du lemnisque médian", 1, ""], ["En dedans du lemnisque médian", 0, ""], ["Dans le cordon postérieur", 0, "Les cordons appartiennent à la moelle."],
  ["Dans le pédoncule cérébelleux inférieur", 0, "Voie spino-cérébelleuse directe."]], e: "" },
{ id: "se21", ch: "sensibilite", q: "Projections corticales de la voie spino-thalamique :", o: [
  ["Aire somesthésique primaire", 1, ""], ["Aire somesthésique secondaire (opercule pariétal)", 1, ""], ["Cortex insulaire postérieur", 1, ""],
  ["Gyrus cingulaire antérieur (composante affective de la douleur)", 1, ""], ["Aire visuelle primaire", 0, ""]], e: "" },
{ id: "se22", ch: "sensibilite", q: "Le « gate control » :", o: [
  ["Inhibition du message douloureux par des interneurones excités par les fibres Aβ", 1, ""], ["Croisement des fibres dans la commissure blanche", 0, ""],
  ["Relais thalamique de la douleur", 0, ""], ["Contrôle de la motricité par le cervelet", 0, ""]],
  e: "Interneurones inhibiteurs (GABA, enképhaline) de la substance gélatineuse de Rolando (lames II et III), excités par des collatérales des fibres lemniscales Aβ." },
{ id: "se23", ch: "sensibilite", q: "La voie paléo-spino-réticulo-thalamique :", o: [
  ["Projette bilatéralement sur la substance réticulée", 1, ""], ["Participe à l'éveil cortical", 1, ""],
  ["Déclenche des réactions neurovégétatives (pouls, tension, respiration)", 1, ""], ["Fait relais dans les noyaux intralaminaires du thalamus", 1, ""],
  ["Est rapide et très précise", 0, "Lente et peu précise : système d'alerte."]], e: "" },
{ id: "se24", ch: "sensibilite", q: "Les voies spino-cérébelleuses :", o: [
  ["Portent la proprioception inconsciente", 1, ""], ["Faisceau direct (postérieur) : pédoncule cérébelleux inférieur", 1, ""],
  ["Faisceau croisé (antérieur) : pédoncule cérébelleux supérieur", 1, ""], ["Se projettent sur le cortex somesthésique primaire", 0, "Elles restent inconscientes : leurs afférences n'atteignent pas le cortex."],
  ["Le faisceau direct porte les afférences des membres", 0, "Selon le cours, celles du tronc ; le faisceau croisé porte celles des membres."]], e: "" },
{ id: "se25", ch: "sensibilite", q: "La proprioception inconsciente sert surtout :", o: [
  ["Au contrôle de la posture par le cervelet", 1, ""], ["À la reconnaissance des formes", 0, "Stéréognosie (voie lemniscale)."], ["À la perception de la douleur", 0, ""], ["À la vision", 0, ""]], e: "" },
{ id: "se26", ch: "sensibilite", q: "Lésion du cordon postérieur droit de la moelle thoracique :", o: [
  ["Perte du tact épicritique et de la pallesthésie à droite, sous la lésion", 1, ""], ["Perte thermo-algique à gauche", 0, "Atteinte du faisceau spino-thalamique droit."],
  ["Perte du tact épicritique à gauche", 0, "La voie lemniscale ne croise qu'au bulbe."], ["Paralysie à droite", 0, "Atteinte du cordon latéral."]], e: "" },

/* ---------------------------------------------------------------- artères */
{ id: "ar1", ch: "arteres", q: "Branches de la crosse de l'aorte (selon le cours) :", o: [
  ["Le tronc artériel brachio-céphalique, à droite", 1, ""], ["L'artère carotide commune gauche, directement", 1, ""],
  ["L'artère carotide commune droite, directement", 0, "Elle naît du tronc brachio-céphalique."], ["L'artère vertébrale droite", 0, "Elle naît de la subclavière."],
  ["L'artère carotide interne gauche", 0, "Branche de la carotide commune."]], e: "Troisième branche de la crosse : l'artère subclavière gauche." },
{ id: "ar2", ch: "arteres", q: "Le tronc artériel brachio-céphalique donne :", o: [
  ["La carotide commune droite et la subclavière droite", 1, ""], ["La carotide commune gauche et la subclavière gauche", 0, ""],
  ["Les carotides interne et externe droites", 0, "Branches de la carotide commune."], ["Les deux vertébrales", 0, ""]], e: "" },
{ id: "ar3", ch: "arteres", q: "La carotide commune se divise :", o: [
  ["En regard de C4", 1, ""], ["En regard de C1", 0, ""], ["Dans le sinus caverneux", 0, ""], ["Au niveau de la crosse de l'aorte", 0, ""]], e: "" },
{ id: "ar4", ch: "arteres", q: "L'artère carotide interne :", o: [
  ["Ne donne aucune collatérale dans le cou", 1, ""], ["Entre dans le crâne par le foramen carotidien", 1, ""], ["Décrit un siphon dans le sinus caverneux", 1, ""],
  ["Donne l'artère ophtalmique", 1, ""], ["Est destinée à la face", 0, "C'est la carotide externe."]], e: "" },
{ id: "ar5", ch: "arteres", q: "La carotide externe :", o: [
  ["Est destinée à la face et donne rapidement des collatérales", 1, ""], ["Entre dans le crâne par le foramen carotidien", 0, "Carotide interne."],
  ["Ne donne aucune collatérale dans le cou", 0, "Caractère de la carotide interne."], ["Participe au polygone de Willis", 0, ""]], e: "" },
{ id: "ar6", ch: "arteres", q: "L'artère ophtalmique pénètre dans l'orbite :", o: [
  ["Par le canal optique, avec le nerf optique", 1, ""], ["Par le foramen carotidien", 0, ""], ["Par le foramen magnum", 0, ""], ["Par le sinus caverneux", 0, ""]], e: "" },
{ id: "ar7", ch: "arteres", q: "Branches terminales de l'artère carotide interne :", o: [
  ["Artère cérébrale antérieure", 1, ""], ["Artère cérébrale moyenne", 1, ""], ["Artère choroïdienne antérieure", 1, ""], ["Artère communicante postérieure", 1, ""],
  ["Artère cérébrale postérieure", 0, "Branche terminale du tronc basilaire."]], e: "" },
{ id: "ar8", ch: "arteres", q: "Les artères vertébrales :", o: [
  ["Naissent des artères subclavières", 1, ""], ["Passent en avant de l'apophyse transverse de C7", 1, ""], ["Montent dans le canal transversaire à partir de C6", 1, ""],
  ["Entrent dans le crâne par le foramen magnum", 1, ""], ["Naissent de la crosse de l'aorte", 0, "Des subclavières."]], e: "" },
{ id: "ar9", ch: "arteres", q: "Les deux artères vertébrales s'unissent :", o: [
  ["Au sillon bulbo-pontique, en tronc basilaire", 1, ""], ["Au sillon ponto-pédonculaire", 0, "Terminaison du tronc basilaire."], ["Dans le canal transversaire", 0, ""], ["Au foramen magnum", 0, ""]], e: "" },
{ id: "ar10", ch: "arteres", q: "Le tronc basilaire se termine :", o: [
  ["Au sillon ponto-pédonculaire, en deux artères cérébrales postérieures", 1, ""], ["Au sillon bulbo-pontique", 0, "Naissance du tronc basilaire."],
  ["Dans le sinus caverneux", 0, ""], ["En deux artères cérébrales moyennes", 0, "Branches de la carotide interne."]], e: "" },
{ id: "ar11", ch: "arteres", q: "Collatérales du système vertébro-basilaire :", o: [
  ["Artère méningée postérieure", 1, ""], ["Artères spinales antérieure et postérieure", 1, ""], ["Artères cérébelleuses", 1, ""], ["Artères pontines (protubérantielles)", 1, ""],
  ["Artère ophtalmique", 0, "Collatérale de la carotide interne."]], e: "" },
{ id: "ar12", ch: "arteres", q: "Composition du polygone de Willis :", o: [
  ["Une artère communicante antérieure", 1, ""], ["Deux artères cérébrales antérieures", 1, ""], ["Deux artères communicantes postérieures", 1, ""],
  ["Deux artères cérébrales postérieures", 1, ""], ["Deux artères communicantes antérieures", 0, "Une seule."]], e: "" },
{ id: "ar13", ch: "arteres", q: "Rôle du polygone de Willis :", o: [
  ["Assurer des suppléances entre système carotidien et vertébro-basilaire", 1, ""], ["Drainer le sang veineux du cerveau", 0, "Rôle des sinus."],
  ["Résorber le LCR", 0, "Granulations de Pacchioni."], ["Irriguer seulement le cervelet", 0, ""]], e: "" },
{ id: "ar14", ch: "arteres", q: "L'artère communicante postérieure :", o: [
  ["Naît de la carotide interne et rejoint l'artère cérébrale postérieure", 1, ""], ["Relie les deux artères cérébrales antérieures", 0, "Communicante antérieure."],
  ["Naît du tronc basilaire et rejoint la carotide externe", 0, ""], ["Relie les deux artères vertébrales", 0, ""]], e: "" },
{ id: "ar15", ch: "arteres", q: "L'artère communicante postérieure chemine :", o: [
  ["Sous la bandelette optique", 1, ""], ["Dans le sinus caverneux", 0, ""], ["Sur la face supérieure du corps calleux", 0, ""], ["Dans le canal transversaire", 0, ""]], e: "" },
{ id: "ar16", ch: "arteres", q: "Les branches profondes des artères cérébrales :", o: [
  ["Sont centrales", 1, ""], ["Sont terminales, peu ou pas anastomosées", 1, ""], ["Sont plus exposées à l'ischémie", 1, "Absence de suppléance."],
  ["Sont très anastomosées", 0, "Caractère des branches corticales."], ["Sont moins exposées à l'ischémie", 0, "Caractère des branches corticales."]], e: "" },
{ id: "ar17", ch: "arteres", q: "Les branches corticales des artères cérébrales sont :", o: [
  ["Superficielles, anastomotiques, moins exposées à l'ischémie", 1, ""], ["Profondes et terminales", 0, "Branches profondes."],
  ["Sans aucune anastomose", 0, ""], ["Plus exposées à l'ischémie", 0, "Branches profondes."]], e: "" },
{ id: "ar18", ch: "arteres", q: "Trajet intracrânien de la carotide interne :", o: [
  ["Foramen carotidien, à l'étage moyen de la base du crâne", 1, ""], ["Rocher (partie pétreuse du temporal)", 1, ""],
  ["Sinus caverneux, abordé par sa face inférieure", 1, ""], ["Sortie par le toit du sinus, près de l'apophyse clinoïde antérieure", 1, ""],
  ["Foramen magnum", 0, "Entrée des artères vertébrales."]], e: "" },
{ id: "ar19", ch: "arteres", q: "Dans le crâne, les artères vertébrales montent :", o: [
  ["Sur la face latérale puis antérieure du bulbe", 1, ""], ["Sur la face postérieure du cervelet", 0, ""], ["Dans le sinus caverneux", 0, "Trajet de la carotide interne."],
  ["Sur la face antérieure du mésencéphale", 0, ""]], e: "" },
{ id: "ar20", ch: "arteres", q: "Le tronc basilaire monte :", o: [
  ["Sur la face antérieure du pont", 1, ""], ["Sur la face postérieure du bulbe", 0, ""], ["Dans le canal transversaire", 0, "Trajet cervical des vertébrales."],
  ["Dans la scissure interhémisphérique", 0, "Trajet de l'artère cérébrale antérieure."]], e: "" },

/* ---------------------------------------------------------------- territoires */
{ id: "te1", ch: "territoires", q: "L'artère cérébrale antérieure naît :", o: [
  ["De la face antéro-interne de la carotide interne", 1, ""], ["Du tronc basilaire", 0, "L'artère cérébrale postérieure en naît."], ["De la carotide externe", 0, ""], ["De l'artère vertébrale", 0, ""]], e: "" },
{ id: "te2", ch: "territoires", q: "Trajet de l'artère cérébrale antérieure :", o: [
  ["Segment pré-communicant jusqu'à la scissure interhémisphérique", 1, ""], ["Anastomose avec l'opposée par l'artère communicante antérieure", 1, ""],
  ["Segment post-communicant qui contourne le corps calleux", 1, ""], ["Trajet dans le sillon latéral", 0, "Artère cérébrale moyenne."],
  ["Contourne la face latérale du mésencéphale", 0, "Artère cérébrale postérieure."]], e: "" },
{ id: "te3", ch: "territoires", q: "Territoire cortical de l'artère cérébrale antérieure :", o: [
  ["Face interne des lobes frontal et pariétal", 1, ""], ["Lobule paracentral (membre inférieur)", 1, ""], ["Gyrus cingulaire", 1, ""], ["Corps calleux", 1, ""],
  ["Insula", 0, "Artère cérébrale moyenne."]], e: "" },
{ id: "te4", ch: "territoires", q: "Territoire profond de l'artère cérébrale antérieure :", o: [
  ["Tête du noyau caudé", 1, ""], ["Pallidum interne", 1, ""], ["Partie inférieure et antérieure de la capsule interne", 1, "Territoire minime."],
  ["Putamen", 0, "Artère cérébrale moyenne."], ["Thalamus", 0, "Artère cérébrale postérieure (thalamiques perforantes)."]], e: "Réponse du cours. À vérifier : les études anatomiques rattachent le pallidum interne à l'artère choroïdienne antérieure." },
{ id: "te5", ch: "territoires", q: "Occlusion de l'artère cérébrale antérieure droite, déficit prédominant :", o: [
  ["Membre inférieur gauche", 1, ""], ["Face et membre supérieur gauches", 0, "Territoire de l'artère cérébrale moyenne."],
  ["Membre inférieur droit", 0, "La commande est controlatérale."], ["Champ visuel", 0, "Artère cérébrale postérieure."]],
  e: "Le lobule paracentral (aires motrice et sensitive du membre inférieur) dépend de l'artère cérébrale antérieure." },
{ id: "te6", ch: "territoires", q: "L'artère cérébrale moyenne (sylvienne) :", o: [
  ["Est une branche terminale de la carotide interne", 1, ""], ["Est une branche du tronc basilaire", 0, ""],
  ["Irrigue la face interne des hémisphères", 0, "Artère cérébrale antérieure."], ["Se termine au niveau de la scissure calcarine", 0, "Artère cérébrale postérieure."]],
  e: "Territoire très vaste : toute la face externe des hémisphères." },
{ id: "te7", ch: "territoires", q: "Trajet de l'artère cérébrale moyenne :", o: [
  ["Horizontal, en dehors, jusqu'à l'insula", 1, ""], ["Puis oblique en haut et en arrière dans le sillon latéral", 1, ""],
  ["Contourne le corps calleux", 0, "Artère cérébrale antérieure."], ["Contourne le mésencéphale", 0, "Artère cérébrale postérieure."], ["Dans le canal transversaire", 0, "Artère vertébrale."]], e: "" },
{ id: "te8", ch: "territoires", q: "Territoire cortical de l'artère cérébrale moyenne :", o: [
  ["Face latérale du lobe frontal : F1, F2, F3, gyrus précentral", 1, ""], ["Insula", 1, ""], ["Gyrus post-central, gyri pariétaux supérieur et inférieur", 1, ""],
  ["T1, T2 et partie supérieure de T3", 1, ""], ["Scissure calcarine", 0, "Artère cérébrale postérieure."]], e: "" },
{ id: "te9", ch: "territoires", q: "Territoire profond de l'artère cérébrale moyenne :", o: [
  ["Majeure partie de la capsule interne", 1, ""], ["Putamen", 1, ""], ["Pallidum externe", 1, ""], ["Claustrum", 1, ""],
  ["Plexus choroïdes du V3", 0, "Artère choroïdienne postérieure, branche de l'artère cérébrale postérieure."]], e: "Aussi : moitié externe de la tête et du corps du noyau caudé." },
{ id: "te10", ch: "territoires", q: "Occlusion de l'artère cérébrale moyenne gauche, déficit prédominant :", o: [
  ["Face et membre supérieur droits (brachio-facial)", 1, ""], ["Membre inférieur droit", 0, "Territoire de l'artère cérébrale antérieure."],
  ["Face et membre supérieur gauches", 0, "La commande est controlatérale."], ["Aucun déficit moteur", 0, "Le gyrus précentral de la face externe est dans son territoire."]], e: "" },
{ id: "te11", ch: "territoires", q: "L'artère cérébrale moyenne s'anastomose avec :", o: [
  ["Les artères cérébrales antérieure et postérieure", 1, ""], ["L'artère cervicale postérieure", 0, "Erreur des notes : lire artère cérébrale postérieure."],
  ["La carotide externe seulement", 0, ""], ["Les artères spinales", 0, ""]], e: "Anastomoses au niveau du tiers supérieur des lobes." },
{ id: "te12", ch: "territoires", q: "L'artère cérébrale postérieure :", o: [
  ["Est une branche terminale du tronc basilaire", 1, ""], ["Contourne la face latérale du mésencéphale", 1, ""],
  ["Suit la face interne des lobes temporal puis occipital", 1, ""], ["Se termine au niveau de la scissure calcarine", 1, ""],
  ["Naît de la carotide interne", 0, "Du tronc basilaire ; la communicante postérieure la relie à la carotide interne."]], e: "" },
{ id: "te13", ch: "territoires", q: "Branches profondes de l'artère cérébrale postérieure :", o: [
  ["Artère circonflexe mésencéphalique : pédoncules cérébraux", 1, ""], ["Artères thalamiques perforantes : thalamus et région sous-thalamique", 1, ""],
  ["Artère choroïdienne postérieure : plexus choroïdes du V3", 1, ""], ["Artère calcarine", 0, "Branche corticale."], ["Artère ophtalmique", 0, "Collatérale de la carotide interne."]], e: "" },
{ id: "te14", ch: "territoires", q: "Branches corticales de l'artère cérébrale postérieure :", o: [
  ["Artères temporales : T3, T4, T5 (hippocampe)", 1, ""], ["Artères occipitales : O3, O4, O5", 1, ""], ["Artère calcarine", 1, ""],
  ["Artère choroïdienne antérieure", 0, "Branche terminale de la carotide interne."], ["Artères thalamiques perforantes", 0, "Branches profondes."]], e: "" },
{ id: "te15", ch: "territoires", q: "L'aire visuelle primaire (scissure calcarine) dépend de :", o: [
  ["L'artère cérébrale postérieure", 1, ""], ["L'artère cérébrale antérieure", 0, ""], ["L'artère cérébrale moyenne", 0, ""], ["L'artère cérébelleuse supérieure", 0, ""]], e: "" },
{ id: "te16", ch: "territoires", q: "Vascularisation du tronc cérébral, types de branches :", o: [
  ["Artères paramédianes", 1, ""], ["Artères circonférentielles courtes", 1, ""], ["Artères circonférentielles longues (cérébelleuses)", 1, ""],
  ["Branches de la carotide externe", 0, ""], ["Artère choroïdienne antérieure", 0, "Branche terminale de la carotide interne."]], e: "Toutes issues des artères vertébrales et du tronc basilaire." },
{ id: "te17", ch: "territoires", q: "L'artère vertébrale donne :", o: [
  ["Des artères perforantes paramédianes pour le bulbe", 1, ""], ["Les artères spinales antérieure et postérieure", 1, ""], ["L'artère cérébelleuse postéro-inférieure", 1, ""],
  ["L'artère labyrinthique", 0, "Branche du tronc basilaire."], ["L'artère cérébelleuse supérieure", 0, "Branche du tronc basilaire."]], e: "" },
{ id: "te18", ch: "territoires", q: "Le tronc basilaire donne :", o: [
  ["Des artères paramédianes pour le pont", 1, ""], ["L'artère labyrinthique (auditive interne)", 1, ""], ["Les artères cérébelleuses antéro-inférieures", 1, ""],
  ["Les artères cérébelleuses supérieures", 1, ""], ["Les artères spinales", 0, "Branches des vertébrales."]], e: "" },
{ id: "te19", ch: "territoires", q: "L'artère cérébelleuse supérieure irrigue :", o: [
  ["La face supérieure du cervelet et les pédoncules cérébelleux supérieurs", 1, ""], ["La face antérieure du cervelet", 0, "Artère cérébelleuse antéro-inférieure."],
  ["L'oreille interne", 0, "Artère labyrinthique."], ["La moelle cervicale", 0, "Artères spinales."]], e: "" },
{ id: "te20", ch: "territoires", q: "L'artère labyrinthique est :", o: [
  ["Une circonférentielle courte du tronc basilaire", 1, ""], ["Une branche de la carotide interne", 0, ""],
  ["Une circonférentielle longue de l'artère vertébrale", 0, ""], ["Une branche de l'artère cérébrale postérieure", 0, ""]], e: "Autre nom : artère auditive interne." },

/* ---------------------------------------------------------------- veines */
{ id: "ve1", ch: "veines", q: "Les veines cérébrales :", o: [
  ["Ne suivent pas le trajet des artères", 1, ""], ["N'ont pas de valvules", 1, ""], ["Ont une paroi fine, avec peu de muscle lisse", 1, ""],
  ["Ont des valvules comme les veines des membres", 0, ""], ["Suivent exactement les artères", 0, "Contrairement aux veines extra-cérébrales."]], e: "" },
{ id: "ve2", ch: "veines", q: "Les trois réseaux de veines cérébrales :", o: [
  ["Corticales, profondes et de la fosse postérieure", 1, ""], ["Superficielles, perforantes et profondes", 0, "Organisation des veines du membre inférieur."],
  ["Jugulaires, vertébrales et azygos", 0, ""], ["Ophtalmiques, faciales et temporales", 0, ""]], e: "" },
{ id: "ve3", ch: "veines", q: "Veines corticales de la surface externe :", o: [
  ["Groupe supérieur : sinus longitudinal supérieur", 1, ""], ["Groupe postéro-inférieur : sinus latéral", 1, ""], ["Groupe antéro-inférieur : sinus caverneux", 1, ""],
  ["Groupe supérieur : sinus caverneux", 0, ""], ["Groupe antéro-inférieur : sinus droit", 0, ""]], e: "" },
{ id: "ve4", ch: "veines", q: "Le réseau veineux profond :", o: [
  ["Est constant", 1, "Contrairement aux veines corticales."], ["Draine le diencéphale, les noyaux gris centraux et la substance blanche profonde", 1, ""],
  ["Comprend les veines cérébrales internes et les veines basilaires", 1, ""], ["Se jette dans l'ampoule de Galien", 1, ""],
  ["Se jette directement dans le sinus caverneux", 0, ""]], e: "" },
{ id: "ve5", ch: "veines", q: "Les veines cérébrales internes cheminent :", o: [
  ["Sur la face supérieure du thalamus, au niveau du V3", 1, ""], ["Autour des pédoncules cérébraux", 0, "Veines basilaires."],
  ["Dans la faux du cerveau", 0, "Sinus longitudinaux."], ["Dans la tente du cervelet", 0, "Sinus transverse."]], e: "" },
{ id: "ve6", ch: "veines", q: "Les veines basilaires (de Rosenthal) :", o: [
  ["Contournent les pédoncules cérébraux et se jettent dans l'ampoule de Galien", 1, ""], ["Se jettent dans le sinus longitudinal supérieur", 0, ""],
  ["Accompagnent le tronc basilaire", 0, "Les veines cérébrales ne suivent pas les artères."], ["Drainent l'orbite", 0, "Veines ophtalmiques."]], e: "" },
{ id: "ve7", ch: "veines", q: "Veines de la fosse postérieure :", o: [
  ["Groupe supérieur : veine de Galien", 1, ""], ["Groupe antérieur : sinus pétreux", 1, ""], ["Groupe postérieur : torcular ou sinus latéraux", 1, ""],
  ["Groupe antérieur : sinus longitudinal supérieur", 0, ""], ["Groupe supérieur : sinus caverneux", 0, ""]], e: "" },
{ id: "ve8", ch: "veines", q: "Les sinus de la dure-mère sont :", o: [
  ["Des canaux veineux inextensibles creusés dans un dédoublement de la dure-mère", 1, ""], ["Des artères", 0, ""],
  ["Des cavités remplies de LCR", 0, "Ventricules et espaces sous-arachnoïdiens."], ["Des cavités aériennes de la face", 0, "Homonymes : sinus de la face."]], e: "" },
{ id: "ve9", ch: "veines", q: "Le sinus longitudinal supérieur :", o: [
  ["Parcourt la faux du cerveau, de la crista galli à la protubérance occipitale interne", 1, ""], ["Reçoit les veines des faces interne et externe des hémisphères", 1, ""],
  ["Communique avec les veines du cuir chevelu par les veines émissaires", 1, ""], ["Est en rapport avec les granulations de Pacchioni", 1, ""],
  ["Longe la face supérieure du corps calleux", 0, "Sinus longitudinal inférieur."]], e: "" },
{ id: "ve10", ch: "veines", q: "L'occlusion du sinus longitudinal supérieur peut entraîner :", o: [
  ["Une hypertension intracrânienne, par défaut de résorption du LCR", 1, ""], ["Une hypotension intracrânienne", 0, ""],
  ["Une ischémie de l'oreille interne", 0, "Territoire de l'artère labyrinthique."], ["Une paralysie faciale périphérique", 0, ""]], e: "Les granulations de Pacchioni, au contact du sinus, résorbent le LCR." },
{ id: "ve11", ch: "veines", q: "Le sinus longitudinal inférieur :", o: [
  ["Longe la face supérieure du corps calleux et se termine dans l'ampoule de Galien", 1, ""], ["Parcourt le bord supérieur de la faux du cerveau", 0, "Sinus longitudinal supérieur."],
  ["Se jette dans le sinus caverneux", 0, ""], ["Est compris dans la tente du cervelet", 0, "Sinus transverse."]], e: "" },
{ id: "ve12", ch: "veines", q: "Le sinus droit :", o: [
  ["Naît de la réunion du sinus longitudinal inférieur et de l'ampoule de Galien", 1, ""], ["Se dirige obliquement en bas et en arrière", 1, ""],
  ["Se jette dans le pressoir d'Hérophile (torcular)", 1, ""], ["Est la veine de Galien", 0, "Erreur des notes : l'ampoule de Galien se jette dans le sinus droit."],
  ["Se jette dans le sinus caverneux", 0, ""]], e: "" },
{ id: "ve13", ch: "veines", q: "Le pressoir d'Hérophile (torcular) est :", o: [
  ["La confluence du sinus longitudinal supérieur, du sinus droit et des sinus latéraux", 1, ""], ["Un renflement de la carotide interne", 0, "Siphon carotidien."],
  ["Une granulation de Pacchioni", 0, ""], ["La terminaison de la jugulaire interne", 0, ""]], e: "Il siège en regard de la protubérance occipitale interne." },
{ id: "ve14", ch: "veines", q: "Les sinus latéraux :", o: [
  ["Naissent du pressoir d'Hérophile", 1, ""], ["Ont un segment transverse, dans la tente du cervelet", 1, ""], ["Ont un segment sigmoïde, qui se termine dans la jugulaire interne", 1, ""],
  ["Drainent le cervelet, le tronc cérébral et la partie postérieure des hémisphères", 1, ""], ["Se jettent dans le sinus caverneux", 0, ""]], e: "" },
{ id: "ve15", ch: "veines", q: "Le sinus caverneux :", o: [
  ["Est situé de chaque côté du sphénoïde", 1, ""], ["Reçoit les veines ophtalmiques", 1, ""], ["Reçoit les sinus sphéno-pariétaux et les veines cérébrales moyennes", 1, ""],
  ["Est drainé par les sinus pétreux vers la jugulaire interne", 1, ""], ["Est situé dans la faux du cerveau", 0, ""]], e: "" },
{ id: "ve16", ch: "veines", q: "Le sinus caverneux est traversé par :", o: [
  ["L'artère carotide interne (siphon carotidien)", 1, ""], ["L'artère vertébrale", 0, ""], ["Le tronc basilaire", 0, ""], ["L'artère cérébrale postérieure", 0, ""]], e: "" },
{ id: "ve17", ch: "veines", q: "Ordre du drainage veineux profond :", o: [
  ["Veines cérébrales internes, ampoule de Galien, sinus droit, torcular, sinus latéral, jugulaire interne", 1, ""],
  ["Veines cérébrales internes, sinus caverneux, jugulaire interne", 0, ""], ["Ampoule de Galien, sinus longitudinal supérieur, sinus droit", 0, ""],
  ["Torcular, sinus droit, ampoule de Galien", 0, "Ordre inversé."]], e: "" },

/* ---------------------------------------------------------------- rappels de P1 */
{ id: "rp1", ch: "rappels", q: "Le tronc cérébral :", o: [
  ["Comprend le mésencéphale, le pont et le bulbe", 1, ""], ["Fait suite au diencéphale", 1, ""], ["Contient des noyaux propres (olive bulbaire, noyau rouge)", 1, ""],
  ["Est vascularisé par le système vertébro-basilaire", 1, ""], ["Comprend trois parties : mésencéphale, pédoncules cérébraux et bulbe", 0, "Mésencéphale, pont et bulbe ; les pédoncules cérébraux appartiennent au mésencéphale."]], e: "Piège du sujet d'entraînement (question 2, proposition a)." },
{ id: "rp2", ch: "rappels", q: "Nerfs crâniens qui ne naissent pas du tronc cérébral :", o: [
  ["Le I (olfactif) et le II (optique)", 1, ""], ["Le III et le IV", 0, "Mésencéphale."], ["Le XI et le XII", 0, "Bulbe."], ["Aucun : tous naissent du tronc cérébral", 0, ""]], e: "" },
{ id: "rp3", ch: "rappels", q: "Les nerfs oculomoteurs :", o: [
  ["Le III (oculomoteur)", 1, ""], ["Le IV (trochléaire)", 1, ""], ["Le VI (abducens)", 1, ""],
  ["Le V (trijumeau)", 0, "Sensibilité de la face et mastication."], ["Le II (optique)", 0, "Nerf sensoriel de la vision."]], e: "" },
{ id: "rp4", ch: "rappels", q: "Les nerfs crâniens appartiennent :", o: [
  ["Au système nerveux périphérique", 1, ""], ["Au système nerveux central", 0, "Leurs noyaux sont dans le tronc cérébral, mais les nerfs sont périphériques."],
  ["Au seul système orthosympathique", 0, ""], ["À la moelle épinière", 0, ""]], e: "" },
{ id: "rp5", ch: "rappels", q: "Le nerf vague (X) :", o: [
  ["Innerve aussi des viscères du thorax et de l'abdomen", 1, ""], ["N'innerve que la face", 0, ""], ["Est purement sensoriel", 0, "Mixte."], ["Naît du mésencéphale", 0, "Du bulbe (sillon rétro-olivaire)."]], e: "" },
{ id: "rp6", ch: "rappels", q: "Étage des noyaux moteurs des nerfs crâniens :", o: [
  ["Mésencéphale : III et IV", 1, ""], ["Pont : V moteur, VI et VII", 1, ""], ["Bulbe : IX, X, XI et XII", 1, ""], ["Pont : III et IV", 0, "Mésencéphale."], ["Bulbe : VI et VII", 0, "Pont."]], e: "" },
{ id: "rp7", ch: "rappels", q: "Seul nerf crânien qui émerge de la face postérieure du tronc cérébral :", o: [
  ["Le IV (trochléaire)", 1, ""], ["Le III", 0, "Fosse interpédonculaire."], ["Le VI", 0, "Sillon bulbo-pontique."], ["Le XII", 0, "Sillon pré-olivaire."]], e: "" },
{ id: "rp8", ch: "rappels", q: "Émergence au sillon bulbo-pontique, de dedans en dehors :", o: [
  ["VI, VII, VIII", 1, ""], ["VIII, VII, VI", 0, "Ordre inversé."], ["IX, X, XI", 0, "Sillon rétro-olivaire."], ["III, IV, V", 0, ""]], e: "" },
{ id: "rp9", ch: "rappels", q: "Le nerf hypoglosse (XII) émerge :", o: [
  ["Du sillon pré-olivaire", 1, ""], ["Du sillon rétro-olivaire", 0, "IX, X et XI."], ["De la fosse interpédonculaire", 0, "III."], ["De la face antéro-latérale du pont", 0, "V."]], e: "" },
{ id: "rp10", ch: "rappels", q: "Types des nerfs crâniens :", o: [
  ["Sensoriels : I, II et VIII", 1, ""], ["Moteurs : III, IV, VI, XI et XII", 1, ""], ["Mixtes : V, VII, IX et X", 1, ""],
  ["Le XII est mixte", 0, "Moteur de la langue."], ["Le VIII est moteur", 0, "Sensoriel : audition et équilibre."]], e: "" },
{ id: "rp11", ch: "rappels", q: "Le locus niger (substance noire) se situe :", o: [
  ["Dans le mésencéphale", 1, ""], ["Dans le bulbe", 0, ""], ["Dans le thalamus", 0, ""], ["Dans la moelle", 0, ""]], e: "" },
{ id: "rp12", ch: "rappels", q: "Le noyau rouge se situe :", o: [
  ["Dans le mésencéphale", 1, ""], ["Dans le pont", 0, ""], ["Dans le cervelet", 0, ""], ["Dans le bulbe", 0, ""]], e: "Origine du faisceau rubro-spinal." }
];
})();
