/* Anatomie du SNC (P1, M. Tibessart) : chapitres et QCM de cours.
   Chargé par outils/anat-snc.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   qcm : { id, ch, q, o: [[proposition, bonne (1/0), pourquoi]], e: explication }.
   Une seule bonne proposition : « choix unique » ; plusieurs : « QCM ». Les id ne changent jamais (progression).
   Sources : cours 1 (anatomie générale), cours 2 (télencéphale), cours 3 (diencéphale et ganglions de la base), schémas
   d'entraînement et deux sujets d'entraînement corrigés (annales.js). Écarts avec les manuels : « À vérifier » dans les fiches. */
window.ANATSNC = {
id: "anat-snc",
titre: "Anatomie du SNC",
nomCas: "annale",
chapitres: {
  bases: "Organisation du système nerveux",
  embryo: "Embryologie du SNC",
  enveloppes: "Crâne, méninges et moelle épinière",
  cerveau: "Cerveau : faces et sillons",
  lobes: "Lobes et aires corticales",
  diencephale: "Diencéphale et troisième ventricule",
  noyaux: "Substance blanche et noyaux gris",
  tronc: "Tronc cérébral, cervelet et ventricules",
  nerfs: "Nerfs crâniens"
},
// noms courts (filtres)
courts: { bases: "Organisation", embryo: "Embryologie", enveloppes: "Crâne, moelle", cerveau: "Faces, sillons", lobes: "Lobes", diencephale: "Diencéphale", noyaux: "Noyaux gris", tronc: "Tronc cérébral", nerfs: "Nerfs crâniens" }
};

(function () {
"use strict";
const H = window.ANATSNC;

H.qcm = [
/* ---- organisation ---- */
{ id: "bs1", ch: "bases", q: "Sur le plan fonctionnel, le système nerveux se divise en :", o: [
  ["Système nerveux de la vie de relation", 1, ""], ["Système nerveux végétatif (autonome)", 1, ""],
  ["Système nerveux central", 0, "Division anatomique, pas fonctionnelle."], ["Système nerveux périphérique", 0, "Division anatomique."]],
  e: "Fonctionnel : vie de relation (échanges avec le monde) et végétatif ou autonome (fonctions vitales). Anatomique : SNC et SNP." },
{ id: "bs2", ch: "bases", q: "Le système nerveux végétatif (autonome) :", o: [
  ["Assure les fonctions vitales de l'organisme", 1, ""], ["Échappe en partie au contrôle de la volonté", 1, ""],
  ["Maintient la constance du milieu intérieur (homéostasie)", 1, ""], ["Assure les échanges avec le monde extérieur", 0, "Rôle du système nerveux de la vie de relation."]],
  e: "Battements cardiaques, respiration, digestion : homéostasie." },
{ id: "bs3", ch: "bases", q: "Le névraxe (SNC) comprend :", o: [
  ["Le cerveau", 1, ""], ["Le tronc cérébral", 1, ""], ["Le cervelet", 1, ""], ["La moelle épinière", 1, ""], ["Les nerfs rachidiens", 0, "Ils appartiennent au SNP."]],
  e: "Névraxe = axe cérébro-spinal : toutes les structures contenues dans le crâne et le canal vertébral." },
{ id: "bs4", ch: "bases", q: "L'encéphale correspond :", o: [
  ["Au cerveau, au tronc cérébral et au cervelet", 1, ""], ["Au cerveau seul", 0, "Confusion fréquente dans les notes : l'encéphale ne se limite pas au cerveau."],
  ["Au cerveau et à la moelle épinière", 0, "Ce serait presque le SNC entier."], ["Au tronc cérébral et à la moelle épinière", 0, ""]],
  e: "Encéphale = tout le SNC contenu dans le crâne. Encéphale + moelle épinière = SNC." },
{ id: "bs5", ch: "bases", q: "Le système nerveux périphérique comprend :", o: [
  ["Les nerfs crâniens", 1, ""], ["Les nerfs rachidiens", 1, ""], ["Les ganglions spinaux", 1, ""], ["Les plexus", 1, ""], ["Le cervelet", 0, "SNC."]],
  e: "Le SNP relie le SNC aux récepteurs et aux effecteurs de l'organisme." },
{ id: "bs6", ch: "bases", q: "Nombre de paires de nerfs crâniens et de nerfs rachidiens :", o: [
  ["12 paires crâniennes, 31 paires rachidiennes", 1, ""], ["12 et 33", 0, "Les vertèbres sont environ 33, les paires de nerfs rachidiens 31."],
  ["10 et 31", 0, "10 paires crâniennes naissent du tronc cérébral, mais il y en a 12."], ["31 et 12", 0, "Inversé."]], e: "" },
{ id: "bs7", ch: "bases", q: "Les 31 paires de nerfs rachidiens se répartissent en :", o: [
  ["8 cervicales, 12 thoraciques, 5 lombaires, 5 sacrées, 1 coccygienne", 1, ""], ["7 cervicales, 12 thoraciques, 5 lombaires, 5 sacrées, 2 coccygiennes", 0, "7 vertèbres cervicales, mais 8 nerfs cervicaux."],
  ["8 cervicales, 12 thoraciques, 5 lombaires, 4 sacrées, 2 coccygiennes", 0, ""], ["7 cervicales, 12 thoraciques, 6 lombaires, 5 sacrées, 1 coccygienne", 0, ""]],
  e: "7 vertèbres cervicales pour 8 nerfs cervicaux : le premier nerf sort entre l'occiput et l'atlas." },
{ id: "bs8", ch: "bases", q: "Les deux paires crâniennes qui ne naissent pas du tronc cérébral :", o: [
  ["Le nerf olfactif (I)", 1, ""], ["Le nerf optique (II)", 1, ""], ["Le nerf oculomoteur (III)", 0, "Il naît du mésencéphale."], ["Le nerf trochléaire (IV)", 0, "Il naît du mésencéphale, face postérieure."]],
  e: "10 des 12 paires naissent du tronc cérébral ; I et II viennent du cerveau lui-même." },
{ id: "bs9", ch: "bases", q: "La substance grise est formée :", o: [
  ["Des corps cellulaires des neurones", 1, ""], ["De leurs dendrites", 1, ""], ["Des axones myélinisés", 0, "Substance blanche."], ["De la myéline", 0, "Substance blanche."]],
  e: "Substance blanche : prolongements des neurones, les axones, myélinisés ou non." },
{ id: "bs10", ch: "bases", q: "Répartition de la substance grise :", o: [
  ["En surface du cerveau et du cervelet : le cortex", 1, ""], ["En noyaux, plus profondément, dans le cerveau", 1, ""], ["Au centre de la moelle épinière", 1, ""],
  ["En surface de la moelle épinière", 0, "Dans la moelle, la substance blanche est en périphérie : disposition inversée par rapport au cerveau."]],
  e: "Disposition inversée : cortex gris en surface dans le cerveau, substance grise centrale dans la moelle." },
{ id: "bs11", ch: "bases", q: "La myéline :", o: [
  ["Est une substance isolante", 1, ""], ["Rend la transmission du message plus rapide", 1, ""],
  ["Entoure les dendrites", 0, "Elle entoure certains axones."], ["Forme les nœuds de Ranvier", 0, "Le nœud de Ranvier est l'intervalle sans myéline entre deux segments."]], e: "" },
{ id: "bs12", ch: "bases", q: "La substance réticulée (formation réticulaire) est :", o: [
  ["Un mélange de substance blanche et de substance grise", 1, ""], ["Un amas de corps cellulaires", 0, "Définition d'un noyau ou d'un ganglion."],
  ["L'ensemble des axones myélinisés", 0, "Substance blanche."], ["La couche externe du cortex", 0, ""]], e: "" },
{ id: "bs13", ch: "bases", q: "Un ganglion nerveux :", o: [
  ["Est un amas de corps cellulaires de neurones (substance grise)", 1, ""], ["Peut être situé dans le SNC (ganglions de la base)", 1, ""],
  ["Peut être situé sur le trajet d'un nerf (ganglion rachidien)", 1, ""], ["Est un faisceau d'axones", 0, "Définition d'un nerf ou d'un faisceau."]], e: "" },
{ id: "bs14", ch: "bases", q: "La moelle épinière en coupe transversale :", o: [
  ["Substance grise centrale en forme de H", 1, ""], ["Cornes antérieures, postérieures et parfois latérales", 1, ""], ["Cordons antérieurs, latéraux et postérieurs dans la substance blanche", 1, ""],
  ["Ganglion spinal sur la racine antérieure", 0, "Le ganglion spinal est sur la racine postérieure (dorsale)."]],
  e: "6 cornes et 6 cordons : de chaque côté une corne et un cordon antérieurs, latéraux et postérieurs." },
{ id: "bs15", ch: "bases", q: "Le nerf rachidien (spinal) :", o: [
  ["Naît de la réunion de la racine dorsale et de la racine ventrale", 1, ""], ["Est un nerf mixte", 1, ""],
  ["Porte le ganglion spinal sur sa racine ventrale", 0, "Racine dorsale (sensitive)."], ["Appartient au SNC", 0, "SNP."]], e: "" },
{ id: "bs16", ch: "bases", q: "Le neurone :", o: [
  ["Est une cellule polarisée", 1, ""], ["Reçoit l'information par ses dendrites", 1, ""], ["Transmet l'information par son axone jusqu'à la synapse", 1, ""],
  ["Est le plus souvent bipolaire", 0, "Le neurone multipolaire est le plus fréquent."]],
  e: "De haut en bas : dendrites, corps cellulaire, axone, synapse (neurotransmetteurs)." },
{ id: "bs17", ch: "bases", q: "Les astrocytes :", o: [
  ["Participent à la barrière hémato-encéphalique", 1, ""], ["Forment la myéline du SNC", 0, "Rôle des oligodendrocytes."],
  ["Réalisent la phagocytose", 0, "Rôle de la microglie."], ["Bordent les ventricules au contact du LCR", 0, "Épendymocytes."]], e: "" },
{ id: "bs18", ch: "bases", q: "La myéline du SNC est formée par :", o: [
  ["Les oligodendrocytes", 1, ""], ["Les cellules de Schwann", 0, "Myéline du SNP."], ["Les astrocytes", 0, ""], ["Les épendymocytes", 0, ""]],
  e: "Oligodendrocytes : homologues des cellules de Schwann dans le SNC." },
{ id: "bs19", ch: "bases", q: "Les épendymocytes :", o: [
  ["Assurent l'interface entre le système nerveux et le LCR", 1, ""], ["Sont des cellules épithéliales", 1, ""],
  ["Réalisent la phagocytose", 0, "Microglie."], ["Forment la myéline du SNP", 0, "Cellules de Schwann."]], e: "" },
{ id: "bs20", ch: "bases", q: "La conduction saltatoire :", o: [
  ["Se fait de nœud de Ranvier en nœud de Ranvier", 1, ""], ["Concerne les axones myélinisés", 1, ""], ["Est plus rapide que la conduction continue", 1, ""],
  ["Concerne les axones non myélinisés", 0, "Conduction uniforme, continue, plus lente."]], e: "" },
{ id: "bs21", ch: "bases", q: "Un nerf afférent :", o: [
  ["Conduit l'information de la périphérie vers le SNC (sensitif)", 1, ""], ["Conduit l'information du SNC vers les muscles", 0, "Nerf efférent (moteur)."],
  ["Est toujours mixte", 0, ""], ["Appartient au SNC", 0, ""]], e: "Afférent : arrive au SNC. Efférent : en sort." },

/* ---- embryologie ---- */
{ id: "em1", ch: "embryo", q: "Le système nerveux dérive :", o: [
  ["De l'ectoderme (neuroectoderme)", 1, ""], ["Du mésoderme", 0, "Os, muscles, tissu conjonctif, dérivés génito-urinaires."],
  ["De l'endoderme", 0, "Épithélium digestif et respiratoire."], ["De la notochorde", 0, "La gouttière neurale se forme au-dessus d'elle."]],
  e: "L'ectoderme donne aussi la peau : pathologies de la peau et du système nerveux souvent associées." },
{ id: "em2", ch: "embryo", q: "Le mésoderme est à l'origine :", o: [
  ["Des os", 1, ""], ["Des muscles", 1, ""], ["Du tissu conjonctif", 1, ""], ["Des dérivés génito-urinaires", 1, ""], ["Du système nerveux", 0, "Ectoderme."]], e: "" },
{ id: "em3", ch: "embryo", q: "La plaque neurale apparaît, selon le cours :", o: [
  ["Au 16e jour après la fécondation", 1, ""], ["Au 24e jour", 0, "Fermeture du neuropore antérieur."],
  ["À la fin de la 4e semaine", 0, "Stade des 3 vésicules."], ["Au 27e jour", 0, "Fermeture du neuropore postérieur."]], e: "" },
{ id: "em4", ch: "embryo", q: "Étapes de la neurulation dans l'ordre :", o: [
  ["Plaque neurale, gouttière neurale, tube neural", 1, ""], ["Gouttière neurale, plaque neurale, tube neural", 0, ""],
  ["Tube neural, gouttière neurale, plaque neurale", 0, ""], ["Plaque neurale, tube neural, gouttière neurale", 0, ""]], e: "" },
{ id: "em5", ch: "embryo", q: "Le tube neural :", o: [
  ["Se forme par fermeture dorsale des deux lèvres de la gouttière", 1, ""], ["Se forme vers la fin de la 3e semaine", 1, ""],
  ["Se sépare de l'ectoderme de surface", 1, ""], ["Se forme au-dessous de la notochorde", 0, "La gouttière se creuse au-dessus de la notochorde."]], e: "" },
{ id: "em6", ch: "embryo", q: "Fermeture des neuropores selon le cours :", o: [
  ["Antérieur au 24e jour, postérieur au 27e jour", 1, ""], ["Antérieur au 27e jour, postérieur au 24e jour", 0, ""],
  ["Les deux au 16e jour", 0, "Apparition de la plaque neurale."], ["Les deux à la fin de la 4e semaine", 0, ""]], e: "" },
{ id: "em7", ch: "embryo", q: "Les crêtes neurales :", o: [
  ["Proviennent de cellules du toit du tube neural", 1, ""], ["Migrent latéralement", 1, ""], ["Se différencient en de nombreux dérivés", 1, ""],
  ["Proviennent de l'endoderme", 0, ""]], e: "" },
{ id: "em8", ch: "embryo", q: "Dérivés d'un somite cités dans le cours :", o: [
  ["Dermatome", 1, ""], ["Myotome", 1, ""], ["Sclérotome", 1, ""], ["Notochorde", 0, "La notochorde n'est pas un dérivé du somite."]],
  e: "S'y ajoutent dans le cours l'angiotome et le viscérotome." },
{ id: "em9", ch: "embryo", q: "Le dermatome est à l'origine :", o: [
  ["Du derme", 1, ""], ["De l'épiderme", 0, "L'épiderme vient de l'ectoderme de surface."], ["Des muscles squelettiques", 0, "Myotome."], ["Du tissu osseux", 0, "Sclérotome."]], e: "" },
{ id: "em10", ch: "embryo", q: "Stade des 3 vésicules (fin de la 4e semaine), de haut en bas :", o: [
  ["Prosencéphale, mésencéphale, rhombencéphale", 1, ""], ["Télencéphale, diencéphale, mésencéphale", 0, "Les deux premières naissent du prosencéphale (stade 5)."],
  ["Rhombencéphale, mésencéphale, prosencéphale", 0, "De bas en haut."], ["Prosencéphale, rhombencéphale, mésencéphale", 0, ""]], e: "" },
{ id: "em11", ch: "embryo", q: "Le prosencéphale se divise en :", o: [
  ["Télencéphale", 1, ""], ["Diencéphale", 1, ""], ["Mésencéphale", 0, "Le mésencéphale ne se divise pas."], ["Métencéphale", 0, "Vient du rhombencéphale."]], e: "" },
{ id: "em12", ch: "embryo", q: "Le rhombencéphale donne :", o: [
  ["Le métencéphale : pont et cervelet", 1, ""], ["Le myélencéphale : bulbe rachidien", 1, ""], ["Le diencéphale", 0, "Prosencéphale."], ["Le mésencéphale", 0, "Vésicule propre, qui ne se divise pas."]], e: "" },
{ id: "em13", ch: "embryo", q: "Le mésencéphale :", o: [
  ["Ne se divise pas au stade des 5 vésicules", 1, ""], ["Donne les pédoncules cérébraux", 1, ""], ["Est l'étage supérieur du tronc cérébral", 1, ""],
  ["Donne le cervelet", 0, "Métencéphale."]], e: "" },
{ id: "em14", ch: "embryo", q: "Le diencéphale donne :", o: [
  ["Le thalamus", 1, ""], ["L'épithalamus", 1, ""], ["L'hypothalamus", 1, ""], ["Les hémisphères cérébraux", 0, "Télencéphale."]],
  e: "Diencéphale : partie médiane et profonde du cerveau." },
{ id: "em15", ch: "embryo", q: "Le myélencéphale correspond :", o: [
  ["Au bulbe rachidien (moelle allongée)", 1, ""], ["Au pont", 0, "Métencéphale."], ["Au cervelet", 0, "Métencéphale."], ["À la moelle épinière", 0, ""]], e: "" },
{ id: "em16", ch: "embryo", q: "Le cône terminal de la moelle :", o: [
  ["Est au niveau de la 1re vertèbre coccygienne chez le fœtus", 1, ""], ["Est en regard du disque L1-L2 chez l'adulte", 1, ""],
  ["Remonte car la colonne grandit plus vite que la moelle", 1, ""], ["Est en S2 chez l'adulte", 0, "S2 : fin du sac dural et du filum terminale."]], e: "" },
{ id: "em17", ch: "embryo", q: "La queue de cheval :", o: [
  ["Naît de la croissance différentielle de la moelle et du rachis", 1, ""], ["Est formée de racines nerveuses sous le cône terminal", 1, ""],
  ["Fait partie de la moelle épinière", 0, "Ce sont des racines, donc des nerfs."], ["Existe déjà au niveau cervical", 0, "Les racines y sont horizontales ; elles se verticalisent en descendant."]], e: "" },

/* ---- crâne, méninges, moelle ---- */
{ id: "en1", ch: "enveloppes", q: "Os de la voûte du crâne :", o: [
  ["Os frontal", 1, ""], ["Os pariétaux", 1, ""], ["Os occipital", 1, ""], ["Écaille du temporal", 1, ""], ["Ethmoïde", 0, "Base, étage antérieur."]],
  e: "S'y ajoutent les grandes ailes du sphénoïde." },
{ id: "en2", ch: "enveloppes", q: "L'os frontal :", o: [
  ["Devient impair par fusion de la suture métopique", 1, ""], ["Possède une portion horizontale qui appartient à la base", 1, ""],
  ["Est uni aux pariétaux par la suture sagittale", 0, "Suture coronale."], ["Appartient exclusivement à la voûte", 0, "C'est le cas des pariétaux."]], e: "" },
{ id: "en3", ch: "enveloppes", q: "Les os pariétaux :", o: [
  ["Sont pairs", 1, ""], ["Appartiennent exclusivement à la voûte", 1, ""], ["Sont réunis sur la ligne médiane par la suture sagittale", 1, ""],
  ["Sont séparés de l'occipital par la suture coronale", 0, "Suture lambdoïde."]], e: "" },
{ id: "en4", ch: "enveloppes", q: "La suture coronale sépare :", o: [
  ["Le frontal des pariétaux", 1, ""], ["Les deux pariétaux", 0, "Suture sagittale."], ["Les pariétaux de l'occipital", 0, "Suture lambdoïde."], ["Le frontal du sphénoïde", 0, ""]], e: "" },
{ id: "en5", ch: "enveloppes", q: "L'os temporal :", o: [
  ["Comprend le rocher, la partie mastoïdienne et l'écaille", 1, ""], ["Seule son écaille participe à la voûte", 1, ""],
  ["Est impair", 0, "Il est pair."], ["Forme l'étage antérieur de la base", 0, "Frontal et ethmoïde."]], e: "" },
{ id: "en6", ch: "enveloppes", q: "Étage antérieur de la base du crâne :", o: [
  ["Frontal, par sa portion horizontale", 1, ""], ["Ethmoïde, par ses masses latérales et sa lame criblée", 1, ""],
  ["Corps du sphénoïde", 0, "Étage moyen."], ["Processus basilaire de l'occipital", 0, "Étage postérieur."]], e: "" },
{ id: "en7", ch: "enveloppes", q: "Le foramen magnum (trou occipital) :", o: [
  ["Appartient à l'os occipital", 1, ""], ["Est le lieu de transition entre le bulbe rachidien et la moelle épinière", 1, ""],
  ["Appartient à l'étage moyen de la base", 0, "Étage postérieur."], ["Laisse passer le nerf optique", 0, "Canal optique (sphénoïde)."]], e: "" },
{ id: "en8", ch: "enveloppes", q: "Méninges, de la superficie à la profondeur :", o: [
  ["Dure-mère, arachnoïde, pie-mère", 1, ""], ["Pie-mère, arachnoïde, dure-mère", 0, "De la profondeur à la superficie."],
  ["Arachnoïde, dure-mère, pie-mère", 0, ""], ["Dure-mère, pie-mère, arachnoïde", 0, ""]], e: "Gradient : l'os, le plus résistant, en dehors ; la fine pie-mère en dedans." },
{ id: "en9", ch: "enveloppes", q: "Les méninges :", o: [
  ["Entourent l'encéphale et la moelle épinière", 1, ""], ["Ont un rôle de stabilité, de cloisonnement et de soutien", 1, ""],
  ["Sont organisées selon un gradient, de la plus résistante à la plus fine", 1, ""], ["N'existent que dans la boîte crânienne", 0, "Aussi dans le canal vertébral."]], e: "" },
{ id: "en10", ch: "enveloppes", q: "Le liquide cérébro-spinal (LCR) circule :", o: [
  ["Dans l'espace sous-arachnoïdien", 1, ""], ["Dans l'espace épidural", 0, "Graisse et veines du canal vertébral."],
  ["Entre la dure-mère et l'os du crâne", 0, ""], ["Dans la substance blanche", 0, ""]], e: "Le LCR protège et nourrit ; il circule aussi dans les ventricules." },
{ id: "en11", ch: "enveloppes", q: "Le cône médullaire (terminal) de l'adulte est en regard :", o: [
  ["Du disque L1-L2", 1, ""], ["De S2", 0, "Fin du sac dural et du filum terminale."], ["De L4-L5", 0, ""], ["De la 1re vertèbre coccygienne", 0, "Position chez le fœtus."]], e: "" },
{ id: "en12", ch: "enveloppes", q: "Le filum terminale :", o: [
  ["Prolonge le cône médullaire", 1, ""], ["S'arrête en S2", 1, ""], ["Se continue par le ligament coccygien", 1, ""],
  ["Est formé de dure-mère", 0, "Il est formé de pie-mère."]], e: "" },
{ id: "en13", ch: "enveloppes", q: "La dure-mère spinale (sac dural) se termine :", o: [
  ["En S2, puis se prolonge jusqu'au coccyx par un ligament", 1, ""], ["En L1-L2", 0, "Fin de la moelle."], ["Au foramen magnum", 0, ""], ["En C7", 0, ""]], e: "" },
{ id: "en14", ch: "enveloppes", q: "Le nerf C8 sort :", o: [
  ["Entre C7 et T1", 1, ""], ["Entre C8 et T1", 0, "Il n'existe que 7 vertèbres cervicales."], ["Au-dessus de C7", 0, "C'est le nerf C7."], ["Sous T1", 0, "C'est le nerf T1."]], e: "" },
{ id: "en15", ch: "enveloppes", q: "Le nerf T5 sort :", o: [
  ["Sous la vertèbre T5, entre T5 et T6", 1, ""], ["Au-dessus de la vertèbre T5", 0, "Sous la charnière C7-T1, la racine porte le numéro de la vertèbre sus-jacente."],
  ["Entre T4 et T5", 0, "Trou de conjugaison du nerf T4."], ["Au niveau du corps de T5", 0, ""]], e: "" },
{ id: "en16", ch: "enveloppes", q: "Le premier nerf cervical (C1) sort :", o: [
  ["Entre l'occiput et l'atlas", 1, ""], ["Entre C1 et C2", 0, "Nerf C2."], ["Par le foramen magnum", 0, ""], ["Entre C7 et T1", 0, "Nerf C8."]], e: "" },
{ id: "en17", ch: "enveloppes", q: "La racine dorsale (postérieure) de la moelle :", o: [
  ["Porte le ganglion spinal", 1, ""], ["Est sensitive", 1, ""],
  ["Contient les corps cellulaires des motoneurones", 0, "Ils sont dans la corne antérieure."], ["Sort par la face antérieure de la moelle", 0, "Racine ventrale."]], e: "" },
{ id: "en18", ch: "enveloppes", q: "La moelle épinière chez l'adulte :", o: [
  ["Fait suite au bulbe rachidien au niveau du foramen magnum", 1, ""], ["Est formée de substance blanche et de substance grise", 1, ""],
  ["Occupe tout le canal vertébral", 0, "Elle s'arrête en L1-L2 ; plus bas, la queue de cheval."], ["Contient le ganglion spinal", 0, "Il est sur la racine dorsale, dans le trou de conjugaison."]], e: "" },

/* ---- cerveau : faces et sillons ---- */
{ id: "cv1", ch: "cerveau", q: "L'archencéphale :", o: [
  ["Correspond au niveau des poissons et des amphibiens", 1, ""], ["Est le cerveau instinctif et réflexe", 1, ""], ["Régit la fréquence cardiaque, la respiration, la température", 1, ""],
  ["Est le siège de la pensée abstraite", 0, "Néencéphale."]], e: "Réponse du cours. À vérifier : ce modèle des trois cerveaux est abandonné par les neurosciences." },
{ id: "cv2", ch: "cerveau", q: "Le paléencéphale :", o: [
  ["Correspond au stade des reptiles et des oiseaux", 1, ""], ["Constitue le rhinencéphale", 1, ""], ["Est la partie essentielle du système limbique", 1, ""],
  ["Est le siège du langage", 0, "Néencéphale."]], e: "Cerveau impulsif et automatique." },
{ id: "cv3", ch: "cerveau", q: "Le néencéphale :", o: [
  ["Correspond au stade des mammifères, très développé chez l'Homme", 1, ""], ["Comprend le cortex moteur, sensitif et associatif", 1, ""],
  ["Permet conscience, langage, capacité symbolique et pensée abstraite", 1, ""], ["Est le cerveau instinctif et réflexe", 0, "Archencéphale."]], e: "Cerveau conscient et rationnel ; il entoure le cerveau limbique." },
{ id: "cv4", ch: "cerveau", q: "Le noyau amygdalien commande, selon le cours :", o: [
  ["L'agressivité", 1, ""], ["La protection et la défense du territoire", 1, ""], ["La vision", 0, "Lobe occipital."], ["L'audition", 0, "Lobe temporal, aire auditive."]], e: "" },
{ id: "cv5", ch: "cerveau", q: "Le cerveau repose sur :", o: [
  ["Les fosses cérébrales antérieure et moyenne", 1, ""], ["La tente du cervelet", 1, ""],
  ["La fosse cérébrale postérieure", 0, "Elle loge le cervelet et le tronc cérébral."], ["Le foramen magnum", 0, ""]], e: "" },
{ id: "cv6", ch: "cerveau", q: "Dimensions du cerveau selon le cours :", o: [
  ["16 cm de long, 14 de large, 12 de haut ; 1,5 kg", 1, ""], ["12 cm de long, 14 de large, 16 de haut ; 3 kg", 0, ""],
  ["20 cm de long, 16 de large, 12 de haut ; 1 kg", 0, ""], ["16 cm de long, 12 de large, 10 de haut ; 2 kg", 0, ""]], e: "" },
{ id: "cv7", ch: "cerveau", q: "Les deux hémisphères cérébraux :", o: [
  ["Sont séparés par la scissure interhémisphérique", 1, ""], ["Sont unis par le corps calleux", 1, ""], ["Le corps calleux est une zone de substance blanche", 1, ""],
  ["Sont séparés par la tente du cervelet", 0, "La tente sépare le cerveau du cervelet ; entre les hémisphères : la faux du cerveau."]], e: "" },
{ id: "cv8", ch: "cerveau", q: "Les trois faces du cerveau :", o: [
  ["Latérale (externe), qui répond à la voûte du crâne", 1, ""], ["Interne (médiale), séparée en deux par le corps calleux", 1, ""], ["Basale (inférieure)", 1, ""],
  ["Postérieure", 0, "Pas de face postérieure dans la description du cours."]], e: "" },
{ id: "cv9", ch: "cerveau", q: "Sur la face interne, au-dessus du corps calleux, la fente interhémisphérique répond à :", o: [
  ["La faux du cerveau", 1, ""], ["La tente du cervelet", 0, ""], ["Le diencéphale", 0, "Il est sous le corps calleux."], ["L'insula", 0, ""]], e: "" },
{ id: "cv10", ch: "cerveau", q: "Sillons de la face latérale :", o: [
  ["Sillon central (scissure de Rolando)", 1, ""], ["Sillon latéral (scissure de Sylvius)", 1, ""], ["Sillon pariéto-occipital", 1, ""],
  ["Sillon cingulaire", 0, "Face interne."], ["Sillon calcarin", 0, "Face interne."]], e: "S'y ajoute le sillon temporo-occipital." },
{ id: "cv11", ch: "cerveau", q: "La scissure de Rolando est :", o: [
  ["Le sillon central", 1, ""], ["Le sillon latéral", 0, "Scissure de Sylvius."], ["Le sillon calcarin", 0, ""], ["Le sillon cingulaire", 0, ""]], e: "" },
{ id: "cv12", ch: "cerveau", q: "Sillons de la face interne :", o: [
  ["Sillon cingulaire", 1, ""], ["Sillon calcarin (scissure calcarine)", 1, ""], ["Sillon latéral", 0, "Face latérale."], ["Sillon temporal supérieur", 0, "Face latérale."]],
  e: "Le sillon cingulaire suit la courbe du corps calleux ; le sillon calcarin est dans le lobe occipital." },
{ id: "cv13", ch: "cerveau", q: "Le gyrus cingulaire est situé :", o: [
  ["Entre le sillon cingulaire et le corps calleux", 1, ""], ["Au fond de la scissure latérale", 0, "Insula."],
  ["De part et d'autre de la scissure calcarine", 0, "Aire visuelle primaire."], ["En avant du sillon central", 0, "Gyrus précentral."]], e: "" },
{ id: "cv14", ch: "cerveau", q: "Les lobes sont délimités par :", o: [
  ["Les sillons primaires ; les gyri, par les sillons secondaires", 1, ""], ["Les sillons secondaires ; les gyri, par les sillons primaires", 0, ""],
  ["Les sutures du crâne", 0, ""], ["Les ventricules", 0, ""]], e: "Grandes divisions : les lobes ; petites : les gyri, qui font partie des lobes." },
{ id: "cv15", ch: "cerveau", q: "La fosse latérale, creusée par le sillon latéral, recouvre :", o: [
  ["Le lobe de l'insula", 1, ""], ["Le corps calleux", 0, ""], ["Le thalamus", 0, ""], ["L'hippocampe", 0, ""]], e: "" },
{ id: "cv16", ch: "cerveau", q: "La face basale (inférieure) du cerveau correspond :", o: [
  ["À la face orbitaire du lobe frontal", 1, ""], ["Au lobe temporal", 1, ""], ["À la face inférieure du lobe occipital", 1, ""], ["Au lobe pariétal", 0, ""]], e: "" },

/* ---- lobes et aires ---- */
{ id: "lb1", ch: "lobes", q: "Nombre de lobes cérébraux selon le cours :", o: [
  ["6 : frontal, pariétal, temporal, occipital, insulaire, limbique", 1, ""], ["4", 0, "Seulement les quatre visibles sur la face latérale."], ["5", 0, ""], ["7", 0, ""]], e: "" },
{ id: "lb2", ch: "lobes", q: "Le lobe frontal :", o: [
  ["Est le plus grand lobe : 1/3 de la surface hémisphérique", 1, ""], ["Est en avant du sillon central et au-dessus du sillon latéral", 1, ""],
  ["Est limité en arrière par le sillon pariéto-occipital", 0, "Par le sillon central."], ["Contient l'aire visuelle primaire", 0, "Lobe occipital."]], e: "" },
{ id: "lb3", ch: "lobes", q: "Face latérale du lobe frontal :", o: [
  ["F1, F2, F3 séparés par les sillons frontaux supérieur et inférieur", 1, ""], ["Le gyrus précentral, en avant du sillon central", 1, ""],
  ["Le gyrus postcentral", 0, "Lobe pariétal."], ["Le cunéus", 0, "Lobe occipital, face interne."]], e: "" },
{ id: "lb4", ch: "lobes", q: "F3 (gyrus frontal inférieur) comprend :", o: [
  ["La pars orbitalis", 1, ""], ["La pars triangularis", 1, ""], ["La pars opercularis", 1, ""], ["La pars insularis", 0, "N'existe pas."]], e: "" },
{ id: "lb5", ch: "lobes", q: "L'aire de Broca :", o: [
  ["Correspond aux pars triangularis et opercularis de l'hémisphère dominant", 1, ""], ["Concerne les mécanismes moteurs de la parole (articulation)", 1, ""],
  ["Est habituellement à gauche chez le droitier", 1, ""], ["Est l'aire de la compréhension du langage", 0, "Aire de Wernicke."]], e: "" },
{ id: "lb6", ch: "lobes", q: "L'aphasie de Broca :", o: [
  ["Compréhension conservée", 1, ""], ["Patient conscient de ses troubles", 1, ""], ["« Manque du mot » pouvant aller jusqu'au mutisme", 1, ""],
  ["Trouble de la compréhension du langage", 0, "Aphasie de Wernicke."]], e: "Souvent accompagnée d'une hémiplégie droite." },
{ id: "lb7", ch: "lobes", q: "L'aire motrice primaire (M1) :", o: [
  ["Est dans le gyrus précentral", 1, ""], ["Commande le mouvement volontaire", 1, ""], ["Concerne l'hémicorps controlatéral", 1, ""],
  ["Est dans le gyrus postcentral", 0, "S1, aire somesthésique."]], e: "Représentation du corps : homonculus de Penfield." },
{ id: "lb8", ch: "lobes", q: "L'homonculus de Penfield :", o: [
  ["Représente les parties du corps sur le cortex moteur et sensitif", 1, ""], ["Donne une grande place à la main et à la face", 1, ""],
  ["Représente l'hémicorps du même côté", 0, "Hémicorps controlatéral."], ["Est situé sur les berges de la calcarine", 0, "V1."]], e: "" },
{ id: "lb9", ch: "lobes", q: "Face orbitaire (inférieure) du lobe frontal :", o: [
  ["Elle porte le bulbe olfactif, origine du nerf olfactif (I)", 1, ""], ["Le sillon latéral y apparaît entre lobe frontal et lobe temporal", 1, ""],
  ["Elle contient l'aire auditive primaire", 0, "Lobe temporal."], ["Elle est visible sur la face latérale", 0, ""]], e: "" },
{ id: "lb10", ch: "lobes", q: "Une lésion du lobe frontal peut entraîner :", o: [
  ["Une désorganisation des fonctions exécutives", 1, ""], ["Une altération du comportement social", 1, ""], ["Une cécité corticale", 0, "Lobe occipital (V1)."], ["Une surdité corticale", 0, "Lobe temporal (A1)."]], e: "" },
{ id: "lb11", ch: "lobes", q: "Le lobe pariétal :", o: [
  ["Est limité en avant par le sillon central", 1, ""], ["Contient le gyrus postcentral (S1)", 1, ""], ["Est divisé en P1 et P2 par le sillon interpariétal", 1, ""],
  ["Contient l'aire de Broca", 0, "Lobe frontal."]], e: "" },
{ id: "lb12", ch: "lobes", q: "L'aire somesthésique primaire (S1) :", o: [
  ["Est dans le gyrus postcentral", 1, ""], ["Reçoit la sensibilité de l'hémicorps controlatéral", 1, ""], ["Est dans le lobe frontal", 0, "Lobe pariétal."], ["Reçoit la vision", 0, ""]],
  e: "Sens tactile et kinesthésique : aspects discriminatifs de la sensation." },
{ id: "lb13", ch: "lobes", q: "P2 (gyrus pariétal inférieur) :", o: [
  ["Comprend le gyrus supramarginal et le gyrus angulaire", 1, ""], ["Est une zone associative de perception multisensorielle", 1, ""],
  ["Est l'aire motrice primaire", 0, ""], ["Est sur la face interne", 0, "Face latérale ; sur la face interne : le précunéus."]], e: "" },
{ id: "lb14", ch: "lobes", q: "Fonctions du lobe pariétal :", o: [
  ["Intégration des différentes modalités sensorielles (cortex associatif hétéromodal)", 1, ""], ["Proprioception", 1, ""],
  ["Orientation dans l'espace, compétences mathématiques", 1, ""], ["Articulation du langage", 0, "Broca, lobe frontal."]], e: "Lobe pariétal = sensitif ; lobe frontal = moteur." },
{ id: "lb15", ch: "lobes", q: "Le lobe occipital :", o: [
  ["Est en arrière du sillon pariéto-occipital", 1, ""], ["Sa face interne est divisée par la scissure calcarine", 1, ""], ["Contient V1 sur les berges de la calcarine", 1, ""],
  ["Contient l'aire auditive primaire", 0, "Lobe temporal."]], e: "" },
{ id: "lb16", ch: "lobes", q: "Gyri de la face interne et inférieure du lobe occipital :", o: [
  ["O4 : gyrus fusiforme", 1, ""], ["O5 : gyrus lingual", 1, ""], ["O6 : cunéus", 1, ""], ["T5 : gyrus parahippocampique", 0, "Lobe temporal."]], e: "" },
{ id: "lb17", ch: "lobes", q: "Le cortex visuel d'un hémisphère reçoit les informations :", o: [
  ["De la moitié temporale de la rétine homolatérale", 1, ""], ["De la moitié nasale de la rétine controlatérale", 1, ""],
  ["De toute la rétine controlatérale", 0, ""], ["De la moitié nasale de la rétine homolatérale", 0, "Les fibres nasales croisent dans le chiasma."]],
  e: "Il perçoit la moitié controlatérale du champ visuel." },
{ id: "lb18", ch: "lobes", q: "Une lésion de l'aire visuelle primaire droite entraîne la perte :", o: [
  ["Du champ visuel gauche des deux yeux", 1, ""], ["De la vision de l'œil droit", 0, "Lésion du nerf optique droit."],
  ["Du champ visuel droit", 0, ""], ["Des deux champs visuels temporaux", 0, "Lésion du chiasma."]], e: "Application directe du croisement des voies optiques." },
{ id: "lb19", ch: "lobes", q: "Le lobe temporal :", o: [
  ["Est sous la scissure latérale", 1, ""], ["Porte T1, T2, T3 sur sa face latérale", 1, ""], ["Le bord supérieur de T1 est l'aire auditive primaire (A1)", 1, ""],
  ["Est limité en haut par le sillon central", 0, "Par la scissure latérale."]], e: "" },
{ id: "lb20", ch: "lobes", q: "L'aire de Wernicke :", o: [
  ["Est dans le prolongement de T1 et du gyrus supramarginal", 1, ""], ["Assure la compréhension du langage", 1, ""],
  ["Est dans le lobe frontal", 0, ""], ["Sa lésion donne un manque du mot avec compréhension conservée", 0, "Aphasie de Broca."]], e: "" },
{ id: "lb21", ch: "lobes", q: "L'aire olfactive primaire (O1) :", o: [
  ["Est dans la partie antérieure de T5 (gyrus parahippocampique)", 1, ""], ["Est à la face inféro-interne du cerveau", 1, ""],
  ["Est dans le lobe occipital", 0, "O1 = olfactive, pas occipitale."], ["Est sur la face latérale", 0, ""]], e: "Juste à côté du système limbique (hippocampe)." },
{ id: "lb22", ch: "lobes", q: "Le lobe de l'insula :", o: [
  ["Est au fond de la scissure latérale", 1, ""], ["N'apparaît que si l'on écarte les berges de la scissure latérale", 1, ""],
  ["Est divisé en deux segments par le sillon central de l'insula", 1, ""], ["Est visible sur la face latérale sans écarter les berges", 0, ""]],
  e: "Fonction encore mal définie selon le cours." },
{ id: "lb23", ch: "lobes", q: "Le système limbique :", o: [
  ["N'est pas un lobe individualisé mais un concept fonctionnel", 1, ""], ["Comprend le gyrus limbique et le gyrus intra-limbique", 1, ""],
  ["Intervient dans les émotions, la mémoire, la motivation, la peur", 1, ""], ["Est visible sur la face latérale", 0, "Uniquement sur la face médiale."]], e: "" },
{ id: "lb24", ch: "lobes", q: "Le gyrus limbique comprend :", o: [
  ["Le gyrus sub-calleux", 1, ""], ["Le gyrus cingulaire", 1, ""], ["La partie antéro-interne du gyrus parahippocampique", 1, ""], ["Le gyrus précentral", 0, "Lobe frontal, M1."]],
  e: "Il dessine un anneau à la face interne de l'hémisphère." },
{ id: "lb25", ch: "lobes", q: "Aires primaires et lobes :", o: [
  ["M1 : gyrus précentral, lobe frontal", 1, ""], ["V1 : berges de la calcarine, lobe occipital", 1, ""], ["A1 : bord supérieur de T1, lobe temporal", 1, ""],
  ["S1 : lobe insulaire", 0, "Gyrus postcentral, lobe pariétal."]], e: "" },
{ id: "lb26", ch: "lobes", q: "G1 (aire gustative primaire) se situe selon le cours :", o: [
  ["Dans le lobe pariétal", 1, ""], ["Dans le lobe occipital", 0, ""], ["Dans le lobe frontal", 0, ""], ["Dans le gyrus parahippocampique", 0, "O1."]], e: "" },

/* ---- diencéphale ---- */
{ id: "di1", ch: "diencephale", q: "Le diencéphale :", o: [
  ["Unit le tronc cérébral au télencéphale", 1, ""], ["Est séparé en deux moitiés symétriques par le V3", 1, ""], ["Se décrit sous le corps calleux", 1, ""],
  ["Dérive du rhombencéphale", 0, "Du prosencéphale."]], e: "" },
{ id: "di2", ch: "diencephale", q: "Composants du diencéphale :", o: [
  ["Thalamus", 1, ""], ["Hypothalamus", 1, ""], ["Métathalamus (corps géniculés)", 1, ""], ["Putamen", 0, "Noyau du télencéphale (ganglions de la base)."]],
  e: "Thalamus, épithalamus, hypothalamus, subthalamus, métathalamus." },
{ id: "di3", ch: "diencephale", q: "L'épithalamus :", o: [
  ["Comprend le corps pinéal (épiphyse)", 1, ""], ["L'épiphyse est attachée en arrière au toit du V3", 1, ""], ["Les pinéalocytes synthétisent la mélatonine", 1, ""],
  ["Sécrète l'ADH", 0, "Hypothalamus et neurohypophyse."]], e: "" },
{ id: "di4", ch: "diencephale", q: "La mélatonine :", o: [
  ["Est sécrétée pendant la nuit", 1, ""], ["Renseigne l'organisme sur l'alternance jour et nuit", 1, ""], ["Intervient dans le contrôle des rythmes biologiques", 1, ""],
  ["Est sécrétée par l'hypophyse", 0, "Par l'épiphyse."]], e: "" },
{ id: "di5", ch: "diencephale", q: "Le thalamus :", o: [
  ["Est un noyau pair, ovoïde, à grosse extrémité postérieure", 1, ""], ["Mesure environ 4 cm de long, 2 de large, 2,5 de haut", 1, ""],
  ["Fait avec l'autre thalamus un angle de 60° ouvert dorsalement", 1, ""], ["A des pôles postérieurs plus proches que les pôles antérieurs", 0, "Les pôles antérieurs sont plus proches."]], e: "" },
{ id: "di6", ch: "diencephale", q: "Rapports du thalamus :", o: [
  ["Face dorsale : plancher du ventricule latéral", 1, ""], ["Face latérale : bras postérieur de la capsule interne", 1, ""],
  ["Face médiale : V3, avec l'adhérence interthalamique", 1, ""], ["Face latérale : capsule externe", 0, "Capsule interne."]], e: "Face ventrale : hypothalamus, subthalamus et mésencéphale." },
{ id: "di7", ch: "diencephale", q: "L'adhérence interthalamique :", o: [
  ["Est présente dans environ 80 % des cas", 1, ""], ["Est dépourvue de fibres nerveuses", 1, ""], ["Traverse le V3", 1, ""], ["Relie les deux putamens", 0, ""]], e: "" },
{ id: "di8", ch: "diencephale", q: "Le pulvinar :", o: [
  ["Est l'extrémité postérieure du thalamus", 1, ""], ["Est le pôle antérieur du thalamus", 0, ""], ["Appartient à l'hypothalamus", 0, ""], ["Est un noyau du cervelet", 0, ""]],
  e: "Il surplombe le métathalamus (corps géniculés)." },
{ id: "di9", ch: "diencephale", q: "Le thalamus est un relais des voies :", o: [
  ["Sensitivo-sensorielles", 1, ""], ["Motrices extra-pyramidales", 1, ""], ["Des systèmes associatifs", 1, ""],
  ["Cortico-spinales (pyramidales)", 0, "La voie pyramidale passe dans la capsule interne sans relais thalamique."]], e: "Il se projette sur la totalité du cortex." },
{ id: "di10", ch: "diencephale", q: "Le métathalamus :", o: [
  ["Corps géniculé latéral : voies optiques", 1, ""], ["Corps géniculé médial : voies auditives", 1, ""],
  ["Corps géniculé latéral : voies auditives", 0, "Inversé."], ["Est situé en avant du thalamus", 0, "En arrière, sous le pulvinar."]], e: "Mnémo : Latéral = Lumière, Médial = Musique." },
{ id: "di11", ch: "diencephale", q: "L'hypothalamus :", o: [
  ["Contrôle le SNA et l'homéostasie (température, alimentation, sommeil et veille)", 1, ""], ["Intervient dans le rythme circadien grâce à ses afférences rétiniennes", 1, ""],
  ["Est en étroite relation avec l'hypophyse", 1, ""], ["Est un relais de la voie pyramidale", 0, ""]], e: "" },
{ id: "di12", ch: "diencephale", q: "Les tubercules (corps) mamillaires appartiennent :", o: [
  ["À l'hypothalamus postérieur", 1, ""], ["Au thalamus", 0, ""], ["Au mésencéphale", 0, ""], ["Au cervelet", 0, ""]], e: "" },
{ id: "di13", ch: "diencephale", q: "Hormones du lobe antérieur de l'hypophyse (adénohypophyse) :", o: [
  ["GH (hormone de croissance)", 1, ""], ["TSH", 1, ""], ["ACTH", 1, ""], ["ADH", 0, "Lobe postérieur."], ["Ocytocine", 0, "Lobe postérieur."]],
  e: "GH, TSH, ACTH, FSH, LH, PRL ; régulées par des peptides hypothalamiques transportés par le système porte hypophysaire." },
{ id: "di14", ch: "diencephale", q: "Hormones du lobe postérieur de l'hypophyse (neurohypophyse) :", o: [
  ["ADH (vasopressine)", 1, ""], ["Ocytocine", 1, ""], ["Prolactine", 0, "Lobe antérieur."], ["Mélatonine", 0, "Épiphyse."]], e: "" },
{ id: "di15", ch: "diencephale", q: "L'ocytocine agit :", o: [
  ["Sur le muscle lisse de l'utérus", 1, ""], ["Sur l'éjection du lait", 1, ""], ["Sur l'attachement mère-enfant", 1, ""], ["Sur la réabsorption d'eau par le rein", 0, "ADH."]], e: "" },
{ id: "di16", ch: "diencephale", q: "La région sous-thalamique (subthalamus) comprend selon le cours :", o: [
  ["Le corps de Luys (noyau sous-thalamique)", 1, ""], ["Le locus niger (substance noire)", 1, ""], ["Le pulvinar", 0, "Thalamus."], ["Le claustrum", 0, "Télencéphale."]], e: "" },
{ id: "di17", ch: "diencephale", q: "Lésions :", o: [
  ["Corps de Luys : hémiballisme", 1, ""], ["Locus niger : maladie de Parkinson", 1, ""], ["Corps de Luys : maladie de Parkinson", 0, "Inversé."], ["Locus niger : aphasie", 0, ""]],
  e: "Hémiballisme : mouvements brusques, rapides, surtout proximaux, d'un bras et d'une jambe." },
{ id: "di18", ch: "diencephale", q: "Le fornix (trigone) :", o: [
  ["Est placé sous le corps calleux", 1, ""], ["Est formé de deux cordons de substance blanche", 1, ""], ["Relie, de chaque côté, l'hippocampe au tubercule mamillaire", 1, ""],
  ["Relie les deux thalamus", 0, "Rôle de l'adhérence interthalamique, sans fibres nerveuses."]], e: "" },
{ id: "di19", ch: "diencephale", q: "Le V3 :", o: [
  ["Est une cavité médiane entre les deux thalamus", 1, ""], ["Communique avec chaque ventricule latéral par un foramen interventriculaire (de Monro)", 1, ""],
  ["Communique avec le V4 par l'aqueduc cérébral (de Sylvius)", 1, ""], ["Est situé dans le tronc cérébral", 0, "Diencéphale ; le V4 est en arrière du tronc cérébral."]], e: "" },
{ id: "di20", ch: "diencephale", q: "Dimensions du V3 selon le cours :", o: [
  ["30 mm de long, 25 mm de haut, 5 mm d'épaisseur", 1, ""], ["50 mm de long, 30 de haut, 10 d'épaisseur", 0, ""], ["10 mm de long, 5 de haut, 2 d'épaisseur", 0, ""], ["30 mm de long, 5 de haut, 25 d'épaisseur", 0, ""]], e: "" },
{ id: "di21", ch: "diencephale", q: "Le toit du V3 est formé par :", o: [
  ["La toile choroïdienne, sous le fornix et le corps calleux", 1, ""], ["Le thalamus", 0, "Parois latérales."], ["Le chiasma optique", 0, "Plancher."], ["L'adhérence interthalamique", 0, ""]], e: "" },

/* ---- substance blanche et noyaux gris ---- */
{ id: "nx1", ch: "noyaux", q: "La substance blanche du cerveau :", o: [
  ["Sépare le cortex des noyaux sous-corticaux", 1, ""], ["Comprend des fibres de projection, d'association et commissurales", 1, ""],
  ["Est en surface du cerveau", 0, "Cortex gris en surface."], ["Est formée de corps cellulaires", 0, ""]], e: "Le cortex est organisé en colonnes verticales." },
{ id: "nx2", ch: "noyaux", q: "Les fibres de projection :", o: [
  ["Relient le cortex aux noyaux profonds, au tronc cérébral et à la moelle", 1, ""], ["Forment la corona radiata puis la capsule interne", 1, ""],
  ["Comprennent les fibres cortico-spinales", 1, ""], ["Relient les deux hémisphères", 0, "Fibres commissurales."]], e: "" },
{ id: "nx3", ch: "noyaux", q: "Fibres cortico-fugales (efférentes) :", o: [
  ["Cortico-striées", 1, ""], ["Cortico-pontiques", 1, ""], ["Cortico-spinales", 1, ""], ["Thalamo-corticales", 0, "Afférentes : du thalamus vers le cortex."]],
  e: "Cortico-striées, cortico-thalamiques, cortico-pontiques, cortico-bulbaires, cortico-spinales." },
{ id: "nx4", ch: "noyaux", q: "La capsule interne :", o: [
  ["Est la partie la plus basse de la corona radiata, près du tronc cérébral", 1, ""], ["Comprend un bras antérieur, un genou et un bras postérieur", 1, ""],
  ["Est flanquée en dedans et en dehors des noyaux gris profonds", 1, ""], ["Est située entre le claustrum et l'insula", 0, "Capsule extrême."]], e: "" },
{ id: "nx5", ch: "noyaux", q: "Le bras antérieur de la capsule interne est situé :", o: [
  ["Entre la tête du noyau caudé (en dedans) et le noyau lenticulaire (en dehors)", 1, ""], ["Entre le thalamus et le noyau lenticulaire", 0, "Bras postérieur."],
  ["Entre le putamen et le claustrum", 0, "Capsule externe."], ["Entre le claustrum et l'insula", 0, "Capsule extrême."]], e: "" },
{ id: "nx6", ch: "noyaux", q: "Le bras postérieur de la capsule interne est situé :", o: [
  ["Entre le thalamus (en dedans) et le noyau lenticulaire (en dehors)", 1, ""], ["Entre la tête du noyau caudé et le putamen", 0, "Bras antérieur."],
  ["Entre le claustrum et le putamen", 0, "Capsule externe."], ["En dedans du thalamus", 0, "En dedans du thalamus : le V3."]], e: "" },
{ id: "nx7", ch: "noyaux", q: "En coupe horizontale, la capsule interne a la forme :", o: [
  ["D'un V ouvert en dehors, dont le genou pointe en dedans", 1, ""], ["D'un V ouvert en dedans", 0, ""], ["D'un anneau autour du thalamus", 0, ""], ["D'une bande rectiligne", 0, ""]],
  e: "Le noyau lenticulaire est logé dans l'ouverture du V ; le genou est entre tête du noyau caudé et thalamus." },
{ id: "nx8", ch: "noyaux", q: "Les fibres d'association :", o: [
  ["Relient des zones d'un même hémisphère", 1, ""], ["Courtes : en arche sous un sillon, entre gyri voisins", 1, ""], ["Longues : faisceau unciné, faisceau arqué, cingulum", 1, ""],
  ["Comprennent le corps calleux", 0, "Fibres commissurales."]], e: "" },
{ id: "nx9", ch: "noyaux", q: "Fibres commissurales :", o: [
  ["Corps calleux", 1, ""], ["Commissure blanche antérieure", 1, ""], ["Commissure blanche postérieure", 1, ""], ["Capsule interne", 0, "Fibres de projection."]], e: "" },
{ id: "nx10", ch: "noyaux", q: "Le corps calleux :", o: [
  ["Est formé de fibres myélinisées", 1, ""], ["Relie les zones correspondantes des deux hémisphères", 1, ""], ["Forme le plancher de la scissure interhémisphérique", 1, ""],
  ["Est formé de substance grise", 0, ""]], e: "Ses fibres se distribuent ensuite en radiations dans chaque hémisphère." },
{ id: "nx11", ch: "noyaux", q: "En dedans de l'insula, de dehors en dedans :", o: [
  ["Cortex de l'insula, capsule extrême, claustrum, capsule externe, putamen", 1, ""], ["Cortex de l'insula, capsule externe, claustrum, capsule extrême, putamen", 0, "Externe et extrême inversées."],
  ["Cortex de l'insula, claustrum, capsule extrême, capsule externe, putamen", 0, ""], ["Cortex de l'insula, capsule interne, claustrum, putamen", 0, ""]],
  e: "Mnémo : l'extrême est au bord, l'externe touche le noyau lenticulaire." },
{ id: "nx12", ch: "noyaux", q: "Le noyau lenticulaire :", o: [
  ["Comprend le putamen (en dehors) et le globus pallidus (en dedans)", 1, ""], ["Est situé entre les capsules interne et externe", 1, ""],
  ["A une forme pyramidale dont le sommet est au genou de la capsule interne", 1, ""], ["Comprend le noyau caudé", 0, "Corps strié = noyau caudé + noyau lenticulaire."]], e: "" },
{ id: "nx13", ch: "noyaux", q: "Origine embryologique selon le cours :", o: [
  ["Putamen : télencéphale", 1, ""], ["Pallidum : diencéphale", 1, ""], ["Putamen : diencéphale", 0, "Inversé."], ["Noyau caudé : mésencéphale", 0, ""]], e: "" },
{ id: "nx14", ch: "noyaux", q: "Le striatum correspond à :", o: [
  ["Noyau caudé + putamen", 1, ""], ["Putamen + globus pallidus", 0, "Noyau lenticulaire."], ["Noyau caudé + thalamus", 0, ""], ["Globus pallidus + claustrum", 0, ""]],
  e: "Schémas d'entraînement : 1 + 2 = striatum (noyau caudé + putamen) ; putamen + pallidum = noyau lenticulaire." },
{ id: "nx15", ch: "noyaux", q: "Le noyau caudé :", o: [
  ["A une forme de fer à cheval enroulé autour du thalamus", 1, ""], ["Comprend une tête, un corps et une queue", 1, ""], ["Sa tête fait saillie dans la corne frontale du ventricule latéral", 1, ""],
  ["Sa tête est sa partie postérieure", 0, "La tête est en avant du thalamus."]], e: "" },
{ id: "nx16", ch: "noyaux", q: "La queue du noyau caudé :", o: [
  ["Est effilée et sous-lenticulaire", 1, ""], ["Est en rapport avec la corne temporale du ventricule latéral", 1, ""], ["Se termine près du corps amygdalien", 1, ""],
  ["Est en avant du thalamus", 0, "C'est la tête."]], e: "" },
{ id: "nx17", ch: "noyaux", q: "Le putamen :", o: [
  ["Est la partie la plus latérale et la plus grande du corps strié", 1, ""], ["Est en continuité en avant avec la tête du noyau caudé", 1, ""],
  ["Est en dedans du globus pallidus", 0, "En dehors."], ["Appartient au thalamus", 0, ""]], e: "Il est entre la lame externe du globus pallidus et la capsule externe." },
{ id: "nx18", ch: "noyaux", q: "Le globus pallidus :", o: [
  ["Est la partie médiale du noyau lenticulaire", 1, ""], ["Comprend un segment externe et un segment interne", 1, ""],
  ["Est le plus latéral des noyaux gris centraux", 0, "Le putamen est plus latéral."], ["Est d'origine télencéphalique selon le cours", 0, "Diencéphalique selon le cours."]], e: "" },
{ id: "nx19", ch: "noyaux", q: "Le corps strié :", o: [
  ["Contrôle l'initiation du mouvement", 1, ""], ["Assure les ajustements posturaux", 1, ""], ["Participe au contrôle du tonus (voies extra-pyramidales)", 1, ""],
  ["Est le relais principal de la vision", 0, "Corps géniculé latéral."]], e: "" },
{ id: "nx20", ch: "noyaux", q: "Le claustrum (avant-mur) :", o: [
  ["Est une fine lame de substance grise entre putamen et insula", 1, ""], ["Est séparé du putamen par la capsule externe", 1, ""],
  ["Est séparé de l'insula par la capsule extrême", 1, ""], ["Fait partie de la capsule interne", 0, ""]], e: "Il pourrait jouer un rôle dans la conscience." },
{ id: "nx21", ch: "noyaux", q: "L'amygdale (complexe amygdalien) :", o: [
  ["Est un noyau pair de la région antéro-interne du lobe temporal", 1, ""], ["Est en avant de l'hippocampe", 1, ""],
  ["Intervient dans la peur, l'anxiété et l'apprentissage associatif", 1, ""], ["Appartient au cervelet", 0, "Ne pas confondre avec les amygdales (tonsilles) du cervelet."]], e: "Système d'alerte, détection du plaisir." },

/* ---- tronc cérébral, cervelet, ventricules ---- */
{ id: "tc1", ch: "tronc", q: "Le tronc cérébral, de haut en bas :", o: [
  ["Mésencéphale, pont (métencéphale), bulbe (myélencéphale)", 1, ""], ["Pont, mésencéphale, bulbe", 0, ""], ["Bulbe, pont, mésencéphale", 0, "De bas en haut."], ["Mésencéphale, bulbe, pont", 0, ""]], e: "" },
{ id: "tc2", ch: "tronc", q: "Le bulbe rachidien :", o: [
  ["Est aussi appelé moelle allongée", 1, ""], ["Dérive du myélencéphale", 1, ""], ["Se continue en bas par la moelle épinière au foramen magnum", 1, ""],
  ["Dérive du métencéphale", 0, "Le métencéphale donne le pont et le cervelet."]], e: "" },
{ id: "tc3", ch: "tronc", q: "Face antérieure du bulbe :", o: [
  ["Pyramides, de part et d'autre du sillon médian antérieur", 1, ""], ["Olives, en dehors des pyramides", 1, ""], ["Décussation pyramidale, à sa partie basse", 1, ""],
  ["Insertion du cervelet", 0, "Face postérieure."]], e: "" },
{ id: "tc4", ch: "tronc", q: "Face antérieure du mésencéphale :", o: [
  ["Les deux pédoncules cérébraux", 1, ""], ["Ils délimitent la fosse interpédonculaire, d'où émerge le nerf III", 1, ""],
  ["Le nerf IV émerge sur cette face", 0, "Le IV émerge de la face postérieure, puis contourne le pédoncule."], ["Les olives", 0, "Bulbe."]], e: "" },
{ id: "tc5", ch: "tronc", q: "Face postérieure du tronc cérébral (cervelet enlevé) :", o: [
  ["Plancher du V4 (fosse rhomboïde)", 1, ""], ["Trois paires de pédoncules cérébelleux", 1, ""], ["Émergence du nerf IV", 1, ""], ["Pyramides", 0, "Face antérieure du bulbe."]], e: "" },
{ id: "tc6", ch: "tronc", q: "Le cervelet :", o: [
  ["Intervient dans la coordination du mouvement et l'équilibre", 1, ""], ["Est relié au tronc cérébral par trois paires de pédoncules cérébelleux", 1, ""],
  ["Est logé dans la fosse postérieure, sous la tente du cervelet", 1, ""], ["Est centré sur le V3", 0, "Il est en arrière du V4."]], e: "" },
{ id: "tc7", ch: "tronc", q: "Les pédoncules cérébelleux :", o: [
  ["Supérieurs : vers le mésencéphale", 1, ""], ["Moyens : vers le pont", 1, ""], ["Inférieurs : vers le bulbe", 1, ""], ["Au nombre de deux paires", 0, "Trois paires."]], e: "" },
{ id: "tc8", ch: "tronc", q: "Noyaux propres du cervelet :", o: [
  ["Noyau dentelé", 1, ""], ["Noyau fastigial", 1, ""], ["Noyau rouge", 0, "Mésencéphale."], ["Noyau amygdalien", 0, "Lobe temporal."]],
  e: "Hors cours : dentelé, emboliforme, globuleux, fastigial. Les « amygdales » du cervelet sont des lobules, pas des noyaux." },
{ id: "tc9", ch: "tronc", q: "Les ventricules :", o: [
  ["Deux ventricules latéraux, dans les hémisphères", 1, ""], ["Le V3, médian, dans le diencéphale", 1, ""], ["Le V4, entre le tronc cérébral et le cervelet", 1, ""],
  ["L'aqueduc cérébral relie les ventricules latéraux au V3", 0, "Ce sont les foramens interventriculaires (de Monro)."]], e: "" },
{ id: "tc10", ch: "tronc", q: "Parties du ventricule latéral :", o: [
  ["Corne frontale (antérieure)", 1, ""], ["Corps", 1, ""], ["Corne occipitale (postérieure)", 1, ""], ["Corne temporale (inférieure)", 1, ""], ["Aqueduc", 0, "Il relie le V3 au V4."]], e: "" },
{ id: "tc11", ch: "tronc", q: "L'aqueduc cérébral (de Sylvius) :", o: [
  ["Relie le V3 au V4, à travers le mésencéphale", 1, ""], ["Relie les ventricules latéraux au V3", 0, "Foramens interventriculaires."],
  ["Relie le V4 au canal central", 0, ""], ["Traverse le pont", 0, "Le V4 est en arrière du pont et du bulbe."]], e: "" },
{ id: "tc12", ch: "tronc", q: "Trajet du LCR dans les cavités, dans l'ordre :", o: [
  ["Ventricules latéraux, foramens interventriculaires, V3, aqueduc, V4", 1, ""], ["V3, ventricules latéraux, aqueduc, V4", 0, ""],
  ["Ventricules latéraux, aqueduc, V3, V4", 0, ""], ["V4, aqueduc, V3, ventricules latéraux", 0, "Sens inverse."]], e: "Le V4 se continue en bas par le canal central de la moelle." },
{ id: "tc13", ch: "tronc", q: "La tente du cervelet :", o: [
  ["Est un repli de la dure-mère", 1, ""], ["Sépare le cerveau, au-dessus, du cervelet, au-dessous", 1, ""], ["Est formée par la pie-mère", 0, ""],
  ["Sépare les deux hémisphères cérébraux", 0, "Faux du cerveau."]], e: "" },
{ id: "tc14", ch: "tronc", q: "La faux du cerveau :", o: [
  ["Est un repli de la dure-mère", 1, ""], ["Occupe la fente interhémisphérique, au-dessus du corps calleux", 1, ""], ["Est un repli de l'arachnoïde", 0, ""],
  ["Sépare le cerveau du cervelet", 0, "Tente du cervelet."]], e: "" },

/* ---- nerfs crâniens ---- */
{ id: "nc1", ch: "nerfs", q: "Nerfs crâniens sensoriels purs :", o: [
  ["I olfactif", 1, ""], ["II optique", 1, ""], ["VIII vestibulo-cochléaire", 1, ""], ["V trijumeau", 0, "Mixte : sensibilité de la face et mastication."], ["VII facial", 0, "Mixte."]],
  e: "Mnémo : 1, 2, 8 sentent (odeur, vue, ouïe et équilibre)." },
{ id: "nc2", ch: "nerfs", q: "Nerfs moteurs de l'œil :", o: [
  ["III oculomoteur", 1, ""], ["IV trochléaire", 1, ""], ["VI abducens", 1, ""], ["V trijumeau", 0, "Sensibilité de la face et de l'œil, pas sa mobilité."], ["II optique", 0, "Vision."]],
  e: "Mnémo : 3, 4, 6 bougent l'œil." },
{ id: "nc3", ch: "nerfs", q: "Le nerf oculomoteur (III) :", o: [
  ["Innerve la plupart des muscles de l'œil", 1, ""], ["Innerve le releveur de la paupière supérieure", 1, ""], ["Contracte la pupille (fibres parasympathiques)", 1, ""],
  ["Innerve le muscle droit latéral", 0, "Nerf VI."], ["Émerge de la face postérieure du tronc cérébral", 0, "Fosse interpédonculaire, face antérieure du mésencéphale."]], e: "" },
{ id: "nc4", ch: "nerfs", q: "Le nerf trochléaire (IV, pathétique) :", o: [
  ["Innerve le muscle oblique supérieur", 1, ""], ["Est le seul nerf crânien qui émerge de la face postérieure du tronc cérébral", 1, ""], ["Naît du mésencéphale", 1, ""],
  ["Innerve le muscle droit latéral", 0, "Nerf VI."]], e: "Mnémo : DL6 OS4, le reste 3." },
{ id: "nc5", ch: "nerfs", q: "Le nerf trijumeau (V) :", o: [
  ["Est le plus volumineux des nerfs crâniens", 1, ""], ["Assure la sensibilité de la face", 1, ""], ["Innerve les muscles masticateurs", 1, ""],
  ["Assure la mimique", 0, "Nerf facial (VII)."], ["Émerge du bulbe", 0, "Face antéro-latérale du pont."]], e: "" },
{ id: "nc6", ch: "nerfs", q: "Les trois branches du nerf trijumeau :", o: [
  ["Ophtalmique (V1)", 1, ""], ["Maxillaire (V2)", 1, ""], ["Mandibulaire (V3)", 1, ""], ["Faciale", 0, "Le nerf facial est le VII."]], e: "" },
{ id: "nc7", ch: "nerfs", q: "Le nerf abducens (VI, oculomoteur externe) :", o: [
  ["Innerve le muscle droit latéral : il porte l'œil en dehors", 1, ""], ["Émerge du sillon bulbo-pontique, près de la ligne médiane", 1, ""],
  ["Est sensitif", 0, "Moteur."], ["Émerge du mésencéphale", 0, ""]], e: "" },
{ id: "nc8", ch: "nerfs", q: "Le nerf facial (VII) :", o: [
  ["Commande les muscles de la face (mimique)", 1, ""], ["Émerge du sillon bulbo-pontique, à l'angle ponto-cérébelleux", 1, ""], ["Son atteinte donne une paralysie faciale", 1, ""],
  ["Assure la sensibilité de la face", 0, "Trijumeau (V)."]], e: "" },
{ id: "nc9", ch: "nerfs", q: "Le nerf intermédiaire (VII bis) :", o: [
  ["Accompagne le nerf facial", 1, ""], ["Transporte le goût des deux tiers antérieurs de la langue", 1, ""], ["Commande la sécrétion lacrymale et de deux glandes salivaires", 1, ""],
  ["Innerve l'oreille interne", 0, "Nerf VIII."]], e: "Glandes submandibulaire et sublinguale ; la parotide dépend du IX." },
{ id: "nc10", ch: "nerfs", q: "Le nerf vestibulo-cochléaire (VIII) :", o: [
  ["Partie cochléaire : audition", 1, ""], ["Partie vestibulaire : équilibre", 1, ""], ["Émerge en dehors du nerf facial, à l'angle ponto-cérébelleux", 1, ""], ["Est moteur", 0, "Sensoriel."]], e: "" },
{ id: "nc11", ch: "nerfs", q: "Le nerf glosso-pharyngien (IX) :", o: [
  ["Goût du tiers postérieur de la langue", 1, ""], ["Sensibilité et motricité du pharynx (déglutition)", 1, ""], ["Émerge du sillon rétro-olivaire du bulbe", 1, ""],
  ["Motricité de la langue", 0, "Nerf XII."]], e: "" },
{ id: "nc12", ch: "nerfs", q: "Le nerf vague (X, pneumogastrique) :", o: [
  ["Est le grand nerf parasympathique", 1, ""], ["Innerve le cœur, les poumons et le tube digestif", 1, ""], ["Innerve le larynx (voix) et le pharynx", 1, ""],
  ["Émerge du pont", 0, "Bulbe, sillon rétro-olivaire."]], e: "Le nerf le plus long : il descend jusque dans l'abdomen." },
{ id: "nc13", ch: "nerfs", q: "Le nerf accessoire (XI, spinal) :", o: [
  ["Innerve le sterno-cléido-mastoïdien et le trapèze", 1, ""], ["A des racines issues de la moelle cervicale haute", 1, ""], ["Est sensitif", 0, "Moteur."], ["Innerve la langue", 0, "Nerf XII."]], e: "" },
{ id: "nc14", ch: "nerfs", q: "Le nerf hypoglosse (XII) :", o: [
  ["Commande les muscles de la langue", 1, ""], ["Émerge du sillon pré-olivaire, entre pyramide et olive", 1, ""], ["Transporte le goût", 0, "VII bis et IX."], ["Émerge du pont", 0, "Bulbe."]], e: "" },
{ id: "nc15", ch: "nerfs", q: "Nerfs crâniens mixtes :", o: [
  ["V trijumeau", 1, ""], ["VII facial", 1, ""], ["IX glosso-pharyngien", 1, ""], ["X vague", 1, ""], ["XII hypoglosse", 0, "Moteur."]],
  e: "Mnémo : 5, 7, 9, 10 font les deux." },
{ id: "nc16", ch: "nerfs", q: "Sillon bulbo-pontique, de dedans en dehors :", o: [
  ["VI, VII, VIII", 1, ""], ["VIII, VII, VI", 0, "De dehors en dedans."], ["V, VI, VII", 0, "Le V émerge du pont."], ["IX, X, XI", 0, "Sillon rétro-olivaire."]], e: "" },
{ id: "nc17", ch: "nerfs", q: "Sillon rétro-olivaire du bulbe, de haut en bas :", o: [
  ["IX, X, XI", 1, ""], ["X, IX, XI", 0, ""], ["XII, X, IX", 0, "Le XII sort du sillon pré-olivaire."], ["VII, VIII, IX", 0, ""]], e: "" },
{ id: "nc18", ch: "nerfs", q: "Origine apparente des nerfs crâniens :", o: [
  ["I : bulbe olfactif, sous le lobe frontal", 1, ""], ["III et IV : mésencéphale", 1, ""], ["V : pont", 1, ""], ["XII : bulbe", 1, ""], ["VI : mésencéphale", 0, "Sillon bulbo-pontique."]], e: "" },
{ id: "nc19", ch: "nerfs", q: "Innervation des muscles de l'œil :", o: [
  ["Droit latéral : VI ; oblique supérieur : IV ; tous les autres : III", 1, ""], ["Droit latéral : IV ; oblique supérieur : VI", 0, "Inversé."],
  ["Tous par le III", 0, ""], ["Droit latéral : III", 0, ""]], e: "Mnémo : DL6 OS4, le reste 3." }
];
})();
