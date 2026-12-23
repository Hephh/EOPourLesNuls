/* Histoire et concept de l'ostéopathie (P2, Ph. Lasserre) : chapitres et QCM de cours.
   Chargé par outils/histoire-concept.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   qcm : { id, ch, q, o: [[proposition, bonne (1/0), pourquoi]], e: explication }. Quatre propositions et une seule exacte : « choix unique ».
   Cinq propositions : une ou plusieurs exactes. Les id ne changent jamais (progression).
   Sources : polycopié de l'enseignant, deux fiches d'élèves, deux documents d'annales. Écarts avec les sources historiques :
   « À vérifier » ou « Corrigé » dans les fiches et les annales, jamais corrigés en silence.
   Ordre des chapitres : ceux des annales d'abord (demande du 23/12/2026 : « les principales choses qui tombent […] comme l'annale »). */
window.HISTOIRE = {
id: "histoire-concept",
titre: "Histoire et concept de l'ostéopathie",
nomCas: "annale",
chapitres: {
  still: "Andrew Taylor Still",
  siecle: "Le siècle stillien",
  principes: "Le concept et les cinq principes",
  sutherland: "Sutherland et ses élèves",
  littlejohn: "Littlejohn et Wernham",
  europe: "L'ostéopathie en Europe et en France",
  loi: "La loi et la profession",
  fluides: "Fluides du corps et mécanisme respiratoire primaire",
  crac: "Le crac articulaire"
},
// noms courts (filtres)
courts: { still: "Still", siecle: "Siècle stillien", principes: "Cinq principes", sutherland: "Sutherland", littlejohn: "Littlejohn", europe: "Europe, France", loi: "Loi", fluides: "Fluides", crac: "Crac" }
};

(function () {
"use strict";
const H = window.HISTOIRE;

H.qcm = [
/* ---------------------------------------------------------------- still */
{ id: "st1", ch: "still", q: "Andrew Taylor Still naît le :", o: [
  ["6 août 1828, à Jonesville (Virginie)", 1, ""], ["12 décembre 1917, à Kirksville", 0, "Date et lieu de son décès."],
  ["15 février 1865, en Écosse", 0, "Naissance de Littlejohn."], ["10 mai 1892, à Kirksville", 0, "Fondation de l'ASO."]],
  e: "Naissance : 6 août 1828 ; décès : 12 décembre 1917." },
{ id: "st2", ch: "still", q: "Andrew Taylor Still meurt le :", o: [
  ["12 décembre 1917, à Kirksville", 1, ""], ["8 décembre 1947, à Londres", 0, "Décès de Littlejohn."],
  ["22 juin 1874, à Macon", 0, "Naissance de l'ostéopathie."], ["10 mai 1892, à Kirksville", 0, "Fondation de l'ASO."]],
  e: "Still meurt à Kirksville en 1917, l'année où Littlejohn fonde la British School of Osteopathy." },
{ id: "st3", ch: "still", q: "Le père de Still, Abram Still, est :", o: [
  ["Médecin", 1, ""], ["Fermier", 1, ""], ["Pasteur", 1, "Pasteur méthodiste."], ["Journaliste", 0, "Premier métier de Sutherland."], ["Photographe", 0, "Premier métier de Wernham."]],
  e: "Fils d'Abram Still, médecin, fermier et pasteur." },
{ id: "st4", ch: "still", q: "Dans sa fratrie, Still est :", o: [
  ["Le troisième de neuf enfants", 1, ""], ["Le neuvième de neuf enfants", 0, ""], ["L'aîné de trois enfants", 0, ""], ["Enfant unique", 0, ""]],
  e: "Troisième enfant parmi neuf." },
{ id: "st5", ch: "still", q: "L'animal devenu le symbole de l'ostéopathie est :", o: [
  ["L'écureuil", 1, "Disséqué par Still enfant : nerfs, muscles et vaisseaux."], ["Le cheval", 0, "Son crâne rappelle la punition de l'enfant Still, pas le symbole de l'ostéopathie."],
  ["Le poisson", 0, "Ses ouïes servent de comparaison à Sutherland."], ["Le bison", 0, ""]],
  e: "Still dissèque ses prises de chasse ; l'écureuil lui fait découvrir l'anatomie." },
{ id: "st6", ch: "still", q: "Dans la vie de Still, le crâne de cheval rappelle :", o: [
  ["Le siège sur lequel l'enfant s'asseyait quand il était puni", 1, ""], ["Sa première dissection", 0, "Ses dissections portent sur ses prises de chasse, dont l'écureuil."],
  ["L'emblème de l'ASO", 0, ""], ["L'intuition du mouvement des os du crâne", 0, "Intuition de Sutherland, devant un crâne humain éclaté."]],
  e: "Question d'annale posée avec une photo de crâne de cheval." },
{ id: "st7", ch: "still", q: "Le 22 juin 1874, à 10 heures :", o: [
  ["Still se dit atteint « non pas au cœur, mais au pôle de la raison »", 1, ""], ["Still voit « une petite lumière dans l'horizon de la vérité »", 1, ""],
  ["L'ostéopathie naît", 1, ""], ["Still fonde l'American School of Osteopathy", 0, "10 mai 1892, dix-huit ans plus tard."], ["Sutherland observe un crâne éclaté", 0, "Vers 1899, à Kirksville."]],
  e: "Chambre à Macon (Missouri) selon les annales : naissance de l'ostéopathie." },
{ id: "st8", ch: "still", q: "Le 22 juin 1874, Still « lance au vent » :", o: [
  ["La bannière de l'ostéopathie", 1, "Par rapport à la bannière du drapeau américain."], ["Les médicaments de son père", 0, ""], ["Les plans de l'ASO", 0, ""], ["Le premier manuel d'ostéopathie", 0, ""]],
  e: "« Je lance au vent la bannière de l'ostéopathie. »" },
{ id: "st9", ch: "still", q: "Le 10 mai 1892, à Kirksville :", o: [
  ["Still fonde la première école d'ostéopathie", 1, ""], ["L'école est nommée American School of Osteopathy (ASO)", 1, ""],
  ["Sa femme et trois de ses fils participent à la fondation", 1, ""], ["William Smith aide à la fondation", 1, "Il enseigne à l'ASO et en est le premier diplômé."],
  ["Littlejohn fonde la British School of Osteopathy", 0, "Londres, 1917."]],
  e: "Fondation de l'ASO avec sa femme, trois de ses fils, des amis et des étudiants." },
{ id: "st10", ch: "still", q: "William Smith est, à l'ASO :", o: [
  ["Un enseignant et le premier diplômé de l'école", 1, ""], ["Le fils aîné de Still", 0, ""], ["Le professeur de physiologie opposé à Still", 0, "Littlejohn."], ["L'auteur de « The Cranial Bowl »", 0, "Sutherland."]],
  e: "William Smith enseigne avec Still et reçoit le premier diplôme de l'école." },
{ id: "st11", ch: "still", q: "Le surnom de Still est :", o: [
  ["« The Old Doctor »", 1, ""], ["« Le médecin de la Maison-Blanche »", 0, "Harold Magoun."], ["« Le fils spirituel »", 0, "Wernham, par rapport à Littlejohn."], ["« Le roi des chirurgiens »", 0, ""]],
  e: "« The Old Doctor », le vieux docteur." },
{ id: "st12", ch: "still", q: "Still et son père appartiennent à un courant religieux strict :", o: [
  ["Le méthodisme", 1, "Il lui donne un grand sens moral et de la rigueur."], ["Le presbytérianisme", 0, "Religion du père de Littlejohn."], ["Le catholicisme", 0, ""], ["Le judaïsme", 0, ""]],
  e: "Méthodisme : mouvement protestant issu de l'anglicanisme." },
{ id: "st13", ch: "still", q: "Ce qui change tout dans la reconnaissance professionnelle de Still :", o: [
  ["L'entrée de l'ostéopathie dans le cadre légal aux États-Unis", 1, ""], ["La guerre de Sécession", 0, ""], ["La publication de « The Cranial Bowl »", 0, "Sutherland, 1939."], ["Le décret du 25 mars 2007", 0, "Texte français."]],
  e: "Still est alors serein sur l'avenir légal de « son enfant », l'ostéopathie." },
{ id: "st14", ch: "still", q: "Point commun entre Abraham Lincoln et A. T. Still :", o: [
  ["Tous deux sont abolitionnistes", 1, ""], ["Tous deux sont médecins", 0, "Lincoln est avocat, puis président."], ["Tous deux sont nés en Virginie", 0, "Lincoln est né dans le Kentucky."], ["Tous deux ont fondé une école", 0, ""]],
  e: "Contre l'esclavage, comme les États du Nord." },
{ id: "st15", ch: "still", q: "L'épreuve qui pousse Still à approfondir l'anatomie est :", o: [
  ["La mort de plusieurs de ses enfants dans une épidémie", 1, "La médecine de son temps reste impuissante."], ["Une blessure de guerre", 0, ""], ["Un procès pour exercice illégal", 0, "Paul Geny, en France."], ["Une maladie du rachis cervical", 0, "Littlejohn."]],
  e: "Fiche d'élève : « choléra » ; les sources historiques donnent une méningite cérébro-spinale (1864)." },
{ id: "st16", ch: "still", q: "Associer les dates : 1828, 1874, 1892, 1917.", o: [
  ["Naissance de Still, naissance de l'ostéopathie, fondation de l'ASO, décès de Still", 1, ""], ["Naissance de Still, fondation de l'ASO, naissance de l'ostéopathie, décès de Still", 0, "1874 : naissance de l'ostéopathie ; 1892 : ASO."],
  ["Naissance de l'ostéopathie, naissance de Still, décès de Still, fondation de l'ASO", 0, ""], ["Mariage de Still, naissance de l'ostéopathie, fondation de la BSO, décès de Littlejohn", 0, "BSO : 1917 ; Littlejohn : 1947."]],
  e: "Les quatre dates de base : 1828, 1874, 1892, 1917." },
/* ---------------------------------------------------------------- siècle stillien */
{ id: "si1", ch: "siecle", q: "La déclaration d'indépendance des États-Unis date du :", o: [
  ["4 juillet 1776", 1, ""], ["12 avril 1861", 0, "Début de la guerre de Sécession."], ["6 août 1828", 0, "Naissance de Still."], ["10 mai 1892", 0, "Fondation de l'ASO."]],
  e: "Naissance des États-Unis : 4 juillet 1776." },
{ id: "si2", ch: "siecle", q: "La frontière de peuplement est :", o: [
  ["Une ligne de démarcation en mouvement permanent entre l'Est défriché et l'Ouest vierge", 1, ""], ["La limite fixe entre les États du Nord et du Sud", 0, "Elle sépare l'Est de l'Ouest et se déplace."],
  ["La frontière entre les États-Unis et le Canada", 0, ""], ["La ligne de front de la guerre de Sécession", 0, ""]],
  e: "Elle avance vers l'Ouest avec les pionniers." },
{ id: "si3", ch: "siecle", q: "Les pionniers sont :", o: [
  ["Des fermiers, des agriculteurs et des chasseurs", 1, ""], ["Des personnages individualistes, des forces de la nature", 1, ""], ["Des personnes à l'esprit religieux", 1, ""],
  ["Des industriels des États du Nord", 0, ""], ["Des médecins formés à Oxford", 0, ""]],
  e: "Venus d'Angleterre, ils colonisent les terres vers l'Ouest : immigration permanente." },
{ id: "si4", ch: "siecle", q: "Selon les annales, le président Jackson est en 1829 à l'origine d'une loi qui :", o: [
  ["Permet d'exercer une profession si l'on en a les compétences, même sans formation", 1, ""], ["Interdit la médecine sans diplôme", 0, "Les premières réglementations médicales n'arrivent qu'en 1870."],
  ["Abolit l'esclavage", 0, "Fin de la guerre de Sécession, 1865."], ["Crée la première école d'ostéopathie", 0, "1892."]],
  e: "Conséquence : un grand nombre de praticiens sans formation." },
{ id: "si5", ch: "siecle", q: "Aux États-Unis, les premières réglementations médicales apparaissent vers :", o: [
  ["1870", 1, ""], ["1776", 0, ""], ["1829", 0, "Loi Jackson : liberté d'exercer."], ["1917", 0, ""]],
  e: "Environ quarante ans après la loi Jackson." },
{ id: "si6", ch: "siecle", q: "L'Indian Removal Act :", o: [
  ["Est lié au président Andrew Jackson", 1, ""], ["Date de 1830", 1, "Signé le 28 mai 1830."], ["Organise le départ des peuples indiens vers l'Ouest", 1, ""],
  ["Met fin aux déportations", 0, "Il les organise."], ["Suit la guerre de Sécession", 0, "Trente ans avant."]],
  e: "Un corrigé d'annale donne 1838 : c'est l'année de la déportation des Cherokees." },
{ id: "si7", ch: "siecle", q: "La piste des larmes désigne :", o: [
  ["La déportation des peuples indiens d'Est en Ouest, avec camps et marches forcées", 1, ""], ["Le trajet des chercheurs d'or vers la Californie", 0, "Ruée vers l'or, 1848."],
  ["La retraite des armées du Sud", 0, ""], ["La traversée des colons depuis l'Angleterre", 0, ""]],
  e: "Drame contemporain de la vie de Still." },
{ id: "si8", ch: "siecle", q: "La découverte d'or en Californie, début de la ruée vers l'or, date de :", o: [
  ["1848", 1, ""], ["1776", 0, "Indépendance."], ["1830", 0, "Indian Removal Act."], ["1861", 0, "Guerre de Sécession."]],
  e: "Déplacement de la frontière jusqu'à la côte Ouest : naissance du Far West." },
{ id: "si9", ch: "siecle", q: "La guerre de Sécession :", o: [
  ["Commence le 12 avril 1861", 1, ""], ["Se termine en 1865", 1, ""], ["Est une guerre civile", 1, ""], ["Oppose le Nord abolitionniste au Sud esclavagiste", 1, ""], ["Oppose les États-Unis à l'Angleterre", 0, "Guerre d'indépendance."]],
  e: "Nord industrialisé contre Sud agricole." },
{ id: "si10", ch: "siecle", q: "Le méthodisme est fondé :", o: [
  ["En 1729, à l'Université d'Oxford", 1, ""], ["En 1776, à Philadelphie", 0, ""], ["En 1828, à Jonesville", 0, "Naissance de Still."], ["En 1892, à Kirksville", 0, "ASO."]],
  e: "Au sein d'un cercle d'étudiants animé par John Wesley." },
{ id: "si11", ch: "siecle", q: "Le méthodisme :", o: [
  ["Est un mouvement protestant issu de l'anglicanisme", 1, ""], ["Est animé par John Wesley (1703-1791)", 1, ""], ["Tire son nom du sérieux de ses membres dans leur pratique", 1, ""],
  ["A marqué le sens moral et la rigueur de Still", 1, ""], ["Est fondé par Benjamin Rush", 0, "Rush : médecine héroïque."]],
  e: "Surnom donné aux étudiants par leurs camarades." },
{ id: "si12", ch: "siecle", q: "La vocation du méthodisme est de :", o: [
  ["Prier", 1, ""], ["Apporter des soins aux pauvres", 1, ""], ["Catéchiser les détenus", 1, ""], ["Sauver les âmes en dehors de l'église", 1, ""], ["Former des médecins", 0, ""]],
  e: "Quatre vocations : prier, soigner les pauvres, catéchiser les détenus, sauver les âmes hors de l'église." },
{ id: "si13", ch: "siecle", q: "La médecine héroïque est initiée par :", o: [
  ["Benjamin Rush", 1, ""], ["John Wesley", 0, "Méthodisme."], ["William Smith", 0, "Premier diplômé de l'ASO."], ["Friedrich Sertürner", 0, "Il isole la morphine."]],
  e: "Le corrigé écrit « Rosh » : il s'agit de Benjamin Rush." },
{ id: "si14", ch: "siecle", q: "Elle est dite « héroïque » parce que :", o: [
  ["Les patients qui la subissent, et y survivent, sont des héros", 1, ""], ["Les médecins soignent sous le feu", 0, ""], ["Elle guérit toutes les infections", 0, "Le cours retient son inaptitude à soigner."], ["Elle est réservée aux soldats", 0, ""]],
  e: "Héroïque surtout pour les patients." },
{ id: "si15", ch: "siecle", q: "Traitements de la médecine héroïque :", o: [
  ["Saignées", 1, "Infections et fièvre."], ["Calomel", 1, "Purgatif."], ["Opium et whisky", 1, "Antalgiques et anesthésiants."], ["Morphine et quinine", 1, "1803 et 1820."], ["Manipulations vertébrales", 0, ""]],
  e: "Auxquels s'ajoutent les prières." },
{ id: "si16", ch: "siecle", q: "Le calomel est :", o: [
  ["Un purgatif à base de mercure et de chlore", 1, ""], ["Un antalgique tiré du pavot", 0, "Opium et morphine."], ["Un traitement de la fièvre tiré du quinquina", 0, "Quinine."], ["Un alcool de grain", 0, "Whisky."]],
  e: "Chlorure de mercure : un traitement toxique." },
/* ---------------------------------------------------------------- principes */
{ id: "pr1", ch: "principes", q: "Les cinq principes attribués à Still comprennent :", o: [
  ["La globalité (holisme)", 1, ""], ["Le corps est une unité fonctionnelle (unité, unicité)", 1, ""], ["La structure gouverne la fonction et vice-versa", 1, ""], ["La règle de l'artère est suprême", 1, ""], ["Le symptôme commande le traitement", 0, "Cinquième principe : auto-guérison, autorégulation, homéostasie."]],
  e: "Globalité, unité, structure-fonction, artère, auto-guérison." },
{ id: "pr2", ch: "principes", q: "L'homéostasie est :", o: [
  ["La capacité d'un système à maintenir son équilibre de fonctionnement malgré les variations de son milieu extérieur", 1, ""],
  ["La théorie selon laquelle l'homme est un tout indivisible", 0, "Définition du holisme, donnée à tort dans un corrigé d'annale."],
  ["La libre circulation du sang artériel", 0, "Règle de l'artère."], ["La relation entre la structure et la fonction", 0, "Troisième principe."]],
  e: "Homéostasie : équilibre maintenu. Holisme : tout indivisible." },
{ id: "pr3", ch: "principes", q: "Le holisme est :", o: [
  ["La théorie selon laquelle l'homme est un tout indivisible, que ses composantes prises séparément ne peuvent expliquer", 1, ""],
  ["Le maintien des constantes physiologiques", 0, "Homéostasie."], ["L'étude des os isolés", 0, ""], ["Le traitement par le mouvement", 0, "Kinésithérapie, selon Dolto."]],
  e: "Composantes physiques, physiologiques et psychiques. Du grec holos : entier." },
{ id: "pr4", ch: "principes", q: "« Holos », en grec, signifie :", o: [["Entier", 1, ""], ["Os", 0, "Ostéon."], ["Semblable", 0, "Homoios, dans « homéostasie »."], ["Mouvement", 0, "Kinésis."]],
  e: "Holisme : du grec holos, entier." },
{ id: "pr5", ch: "principes", q: "L'outil le mieux adapté et le plus fiable de l'ostéopathe est :", o: [
  ["Sa main éduquée", 1, ""], ["La radiographie", 0, "Introduite à l'ASO contre l'avis de Still."], ["Le stéthoscope", 0, ""], ["La table de traitement", 0, ""]],
  e: "« Cette main qui pense et ce cerveau qui touche »." },
{ id: "pr6", ch: "principes", q: "La plus grande découverte du siècle stillien est, selon le cours :", o: [
  ["Le toucher ostéopathique", 1, ""], ["La morphine", 0, ""], ["Les rayons X", 0, ""], ["L'or de Californie", 0, ""]],
  e: "Sans lui, le concept ostéopathique ne pourrait pas être." },
{ id: "pr7", ch: "principes", q: "Pour Still, l'ostéopathie est :", o: [
  ["Une philosophie", 1, ""], ["Une science", 1, ""], ["Un art", 1, ""], ["Une religion", 0, ""], ["Une chirurgie", 0, ""]],
  e: "« L'ostéopathie est une philosophie, une science, un art. »" },
{ id: "pr8", ch: "principes", q: "Dans cette définition, l'art de l'ostéopathe est :", o: [
  ["L'application de la philosophie et de la science à chaque personne, unique", 1, ""], ["La connaissance de l'anatomie et de la physiologie", 0, "C'est la science."],
  ["Le concept de l'unité de la structure et de la fonction", 0, "C'est la philosophie."], ["La beauté du geste", 0, ""]],
  e: "Philosophie : le concept ; science : les connaissances ; art : l'application." },
{ id: "pr9", ch: "principes", q: "« La règle de l'artère est suprême » : pour Still, l'artère est :", o: [
  ["Une voie de conduction, le canal qui véhicule l'énergie et la conscience", 1, "Le terme dépasse le sens anatomique."], ["Seulement un vaisseau qui part du cœur", 0, "Sens anatomique, trop étroit ici."],
  ["Une métaphore du nerf", 0, ""], ["Le trajet du liquide céphalo-rachidien", 0, ""]],
  e: "La règle s'étend à tous les fluides du corps." },
{ id: "pr10", ch: "principes", q: "Pour bien fonctionner, un organe doit :", o: [
  ["Avoir une structure intègre", 1, ""], ["Être correctement vascularisé", 1, ""], ["Être correctement innervé", 1, ""], ["Être immobile", 0, "La mobilité est nécessaire."], ["Être opéré", 0, ""]],
  e: "Formulation concrète du principe de l'artère." },
{ id: "pr11", ch: "principes", q: "Un spasme musculaire ou fascial :", o: [
  ["Comprime les artérioles et diminue l'apport sanguin en aval", 1, ""], ["Augmente l'apport sanguin", 0, ""], ["N'a aucun effet sur la vascularisation", 0, ""], ["Agit seulement sur les os", 0, ""]],
  e: "Le tissu perd son élasticité et se fibrose : la fonction s'altère." },
{ id: "pr12", ch: "principes", q: "Exemple de « la structure gouverne la fonction » :", o: [
  ["Une hernie discale réduit le trou de conjugaison et provoque une sciatalgie", 1, ""], ["L'entraînement d'un nageur modifie son corps", 0, "La fonction gouverne la structure."],
  ["La température corporelle reste stable", 0, "Homéostasie."], ["Un interrogatoire complet du patient", 0, "Globalité."]],
  e: "La structure est faussée : la fonction est perturbée." },
{ id: "pr13", ch: "principes", q: "Exemple de « la fonction gouverne la structure » :", o: [
  ["Le corps d'un lanceur de javelot, modelé par l'entraînement", 1, ""], ["Une hernie discale qui provoque une cruralgie", 0, "La structure gouverne la fonction."], ["Une artère sectionnée", 0, ""], ["Un interrogatoire précis", 0, ""]],
  e: "Exemple du cours pour le point de vue de Littlejohn." },
{ id: "pr14", ch: "principes", q: "L'auto-guérison suppose que :", o: [
  ["Le corps possède la capacité de se défendre et de se guérir", 1, ""], ["L'ostéopathe lève les barrages structurels", 1, ""], ["Le patient guérit autour des points d'appui proposés", 1, "Notion de fulcrum."],
  ["L'ostéopathe guérit à la place du corps", 0, "« Trouve la lésion, traite-la et laisse le remède faire son travail. »"], ["Les médicaments sont indispensables", 0, "« L'organisme est la pharmacie de Dieu. »"]],
  e: "Ce principe appelle l'humilité du praticien." },
{ id: "pr15", ch: "principes", q: "« L'organisme est la pharmacie de Dieu » illustre :", o: [
  ["L'auto-guérison", 1, ""], ["La globalité", 0, ""], ["La médecine héroïque", 0, ""], ["Le méthodisme", 0, ""]], e: "Le corps produit lui-même ses remèdes." },
{ id: "pr16", ch: "principes", q: "La pierre angulaire de l'ostéopathie est :", o: [
  ["L'anatomie", 1, ""], ["La radiologie", 0, ""], ["La pharmacologie", 0, ""], ["La théologie", 0, ""]], e: "« La pierre angulaire de l'ostéopathe se résume en un mot : l'anatomie. »" },
{ id: "pr17", ch: "principes", q: "L'unité et l'unicité du corps :", o: [
  ["Le corps est un et indivisible", 1, ""], ["Les structures sont reliées par des liens anatomo-physiologiques", 1, ""], ["Le corps et l'esprit s'influencent", 1, ""], ["Le fascia relie toutes les parties", 1, ""], ["Une perturbation locale reste toujours sans effet ailleurs", 0, "Toute perturbation d'une partie retentit sur les autres."]],
  e: "« Le tout est un et le un est tout. »" },
/* ---------------------------------------------------------------- sutherland */
{ id: "su1", ch: "sutherland", q: "La grande intuition de Sutherland est :", o: [
  ["La mobilité des os du crâne", 1, ""], ["Le rôle de la règle de l'artère", 0, "Still."], ["La primauté de la physiologie", 0, "Littlejohn."], ["L'ajustement général du corps", 0, "Wernham."]],
  e: "Elle mène au mécanisme respiratoire primaire (MRP)." },
{ id: "su2", ch: "sutherland", q: "Sutherland observe, dans le bureau de Still :", o: [
  ["Les sutures biseautées de la portion sphéno-squameuse du temporal", 1, ""], ["La suture sagittale", 0, ""], ["Les vertèbres lombaires", 0, ""], ["Un crâne de cheval", 0, "Souvenir d'enfance de Still."]],
  e: "Crâne éclaté : os séparés les uns des autres." },
{ id: "su3", ch: "sutherland", q: "Sutherland compare ces biseaux :", o: [
  ["Aux ouïes d'un poisson", 1, ""], ["Aux ailes d'un oiseau", 0, ""], ["Aux branches d'un arbre", 0, ""], ["Aux dents d'une scie", 0, ""]],
  e: "« Biseautés comme les ouïes d'un poisson, indiquant une mobilité articulaire pour un mécanisme respiratoire »." },
{ id: "su4", ch: "sutherland", q: "Les composantes du MRP sont :", o: [
  ["La motilité inhérente du système nerveux central", 1, ""], ["La fluctuation du liquide céphalo-rachidien", 1, ""], ["La mobilité des membranes de tension réciproque", 1, ""], ["La mobilité des os du crâne", 1, ""], ["La mobilité volontaire du sacrum", 0, "Mobilité involontaire, entre les deux iliaques."]],
  e: "Cinquième composante : la mobilité involontaire du sacrum entre les iliaques." },
{ id: "su5", ch: "sutherland", q: "Dans le MRP, la mobilité du sacrum entre les iliaques est :", o: [
  ["Involontaire", 1, ""], ["Volontaire", 0, ""], ["Absente", 0, ""], ["Réservée à la marche", 0, ""]], e: "Mot à ne pas oublier dans la liste des cinq composantes." },
{ id: "su6", ch: "sutherland", q: "Avant l'ostéopathie, Sutherland est :", o: [["Journaliste", 1, ""], ["Photographe", 0, "Wernham."], ["Pasteur", 0, "Le père de Still."], ["Tourneur sur métaux", 0, "Dolto."]],
  e: "Une conférence sur l'ostéopathie change sa vie." },
{ id: "su7", ch: "sutherland", q: "« Dig on », devise de Still reprise par Sutherland, signifie :", o: [["Creuser encore", 1, ""], ["Laisser faire", 0, ""], ["Tenir bon", 0, ""], ["Soigner tout le corps", 0, ""]], e: "Chercher toujours plus loin dans l'anatomie." },
{ id: "su8", ch: "sutherland", q: "« The Cranial Bowl » (1939) est écrit par :", o: [["W. G. Sutherland", 1, ""], ["Harold Magoun", 0, "« Osteopathy in the Cranial Field », 1951."], ["Rollin Becker", 0, ""], ["A. T. Still", 0, "Décédé en 1917."]], e: "Sutherland : diplômé en 1900, livre en 1939." },
{ id: "su9", ch: "sutherland", q: "« Osteopathy in the Cranial Field » (1951) est écrit par :", o: [["Harold Magoun", 1, ""], ["W. G. Sutherland", 0, "« The Cranial Bowl », 1939."], ["Viola Frymann", 0, ""], ["John Wernham", 0, ""]], e: "Ouvrage de référence de l'ostéopathie crânienne." },
{ id: "su10", ch: "sutherland", q: "Harold Magoun :", o: [
  ["Reçoit la croix de guerre française", 1, ""], ["Est diplômé en 1924", 1, ""], ["Est surnommé « le médecin de la Maison-Blanche »", 1, "Il soigne le président Eisenhower."], ["Est l'élève de Sutherland", 1, ""], ["Fonde l'école de Maidstone", 0, ""]],
  e: "Son modèle est plus mécaniste que celui de Sutherland." },
{ id: "su11", ch: "sutherland", q: "Rollin Becker préside de 1962 à 1979 :", o: [["La Sutherland Cranial Teaching Foundation", 1, ""], ["L'American School of Osteopathy", 0, ""], ["Le Registre des ostéopathes de France", 0, ""], ["La British School of Osteopathy", 0, ""]], e: "Il maintient l'enseignement de Sutherland après sa mort." },
{ id: "su12", ch: "sutherland", q: "Viola Frymann est connue pour :", o: [["L'ostéopathie crânienne pédiatrique", 1, ""], ["L'ostéopathie du sport", 0, ""], ["Les lois de la dysfonction vertébrale", 0, "Fryette."], ["Le traitement ostéopathique général", 0, "Wernham."]], e: "Élève de Sutherland, elle enseigne aussi en Europe." },
{ id: "su13", ch: "sutherland", q: "« Les trois Américains » qui enseignent le crânien en France sont :", o: [["Magoun, Frymann et Schooley", 1, ""], ["Still, Smith et Littlejohn", 0, ""], ["Becker, Weaver et Korr", 0, ""], ["Wernham, Bradbury et Brookes", 0, "Praticiens anglais invités par Geny."]], e: "À partir de 1964, avec Denis Brookes." },
/* ---------------------------------------------------------------- littlejohn */
{ id: "li1", ch: "littlejohn", q: "Still et Littlejohn s'opposent :", o: [
  ["Still : la structure gouverne la fonction", 1, ""], ["Littlejohn : la fonction gouverne la structure", 1, ""], ["Still : l'anatomie", 1, ""], ["Littlejohn : la physiologie", 1, ""], ["Littlejohn : une ostéopathie intuitive", 0, "L'approche intuitive est celle de Still."]],
  e: "Wernham dira plus tard que les deux sont interdépendants." },
{ id: "li2", ch: "littlejohn", q: "Pour Littlejohn, la physiologie :", o: [
  ["Rationalise l'ostéopathie et fait le pont vers le milieu médical", 1, ""], ["Est inutile à l'ostéopathe", 0, "Position prêtée à Still."], ["Remplace la palpation", 0, ""], ["Se limite aux muscles", 0, ""]],
  e: "Science nouvelle à l'époque." },
{ id: "li3", ch: "littlejohn", q: "J. M. Littlejohn naît en 1865 :", o: [["En Écosse", 1, ""], ["En Virginie", 0, "Still."], ["À Londres", 0, "Wernham."], ["En Crimée", 0, "Dolto."]], e: "15 février 1865 ; décès le 8 décembre 1947, à 82 ans." },
{ id: "li4", ch: "littlejohn", q: "Littlejohn consulte Still pour :", o: [["Des douleurs du rachis cervical", 1, ""], ["Une méningite", 0, ""], ["Une fracture du bassin", 0, ""], ["Une hernie discale lombaire", 0, ""]], e: "Guéri, il devient étudiant puis enseignant à l'ASO." },
{ id: "li5", ch: "littlejohn", q: "À l'ASO, Still confie à Littlejohn les cours de :", o: [["Physiologie", 1, ""], ["Anatomie", 0, ""], ["Théologie", 0, ""], ["Chirurgie", 0, "Spécialité de son frère James."]], e: "« Pas de physiologie, assez de foutaise et de balivernes », écrira Still au tableau." },
{ id: "li6", ch: "littlejohn", q: "La British School of Osteopathy (BSO) est fondée :", o: [["En 1917, à Londres, par Littlejohn", 1, ""], ["En 1892, à Kirksville, par Still", 0, "ASO."], ["En 1974, à Maidstone, par Wernham", 0, "ESO."], ["En 1900, à Chicago, par les frères Littlejohn", 0, "Collège de Chicago."]], e: "Première école d'ostéopathie d'Europe, l'année de la mort de Still." },
{ id: "li7", ch: "littlejohn", q: "En 1900, les trois frères Littlejohn :", o: [["Quittent l'ASO et fondent un collège à Chicago", 1, ""], ["Fondent la BSO à Londres", 0, "1917."], ["Rejoignent Sutherland", 0, ""], ["Arrêtent l'ostéopathie", 0, ""]], e: "Après les désaccords avec Still et un procès sur l'argent investi dans l'ASO." },
{ id: "li8", ch: "littlejohn", q: "John Wernham :", o: [
  ["Est l'élève et le « fils spirituel » de Littlejohn", 1, ""], ["Est le père fondateur du TOG", 1, "Traitement ostéopathique général."], ["Était photographe", 1, ""], ["Est l'élève direct de Still", 0, "Né en 1907, à Londres."], ["Rejette la physiologie", 0, "La biomécanique unit anatomie et physiologie."]],
  e: "Né le 2 mai 1907, mort le 9 février 2007, à 99 ans." },
{ id: "li9", ch: "littlejohn", q: "Still, Littlejohn et Wernham sont associés, dans cet ordre, à :", o: [["Anatomie, physiologie, biomécanique", 1, ""], ["Physiologie, anatomie, biomécanique", 0, ""], ["Biomécanique, anatomie, physiologie", 0, ""], ["Anatomie, biomécanique, physiologie", 0, ""]], e: "La biomécanique est le lien manquant entre Still et Littlejohn." },
{ id: "li10", ch: "littlejohn", q: "Pour Wernham :", o: [
  ["La dysfonction est physiologique et non anatomique", 1, ""], ["La clé est l'ajustement et non la correction", 1, ""], ["Le traitement concerne tous les tissus", 1, ""], ["Le traitement local suffit à stabiliser le corps", 0, "Le traitement local reste local, sans effet général durable."], ["La structure et la fonction sont interdépendantes", 1, ""]],
  e: "Base du traitement ostéopathique général (TOG)." },
/* ---------------------------------------------------------------- europe */
{ id: "eu1", ch: "europe", q: "Le précurseur de l'enseignement de l'ostéopathie en France est :", o: [["Paul Geny", 1, ""], ["Robert Lavezzari", 0, "Précurseur de la pratique, dès 1917."], ["Boris Dolto", 0, "Kinésithérapie."], ["Pierre Cornillot", 0, "Doyen de Bobigny."]], e: "Premiers cours en novembre 1951, École française d'ostéopathie (EFO)." },
{ id: "eu2", ch: "europe", q: "Robert Lavezzari :", o: [
  ["Est chef de service à l'hôpital de Nice", 1, ""], ["Découvre l'ostéopathie auprès de médecins américains pendant la Première Guerre mondiale", 1, ""], ["Correspond avec Florence Gair, élève de Still", 1, ""], ["Fonde la SFO en 1952", 1, "Société française d'ostéopathie."], ["Transfère son école à Londres", 0, "Paul Geny."]],
  e: "Défenseur d'une ostéopathie médicale." },
{ id: "eu3", ch: "europe", q: "Paul Geny transfère son école en Angleterre en 1965 :", o: [["À cause de cinq procès pour exercice illégal de la médecine", 1, ""], ["Pour rejoindre Littlejohn", 0, "Décédé en 1947."], ["Après la loi Kouchner", 0, "2002."], ["Faute d'étudiants", 0, ""]], e: "D'abord Londres, puis Maidstone." },
{ id: "eu4", ch: "europe", q: "Le texte du 6 janvier 1962 :", o: [["Réserve les manipulations vertébrales aux médecins", 1, ""], ["Reconnaît le titre d'ostéopathe", 0, "Loi du 4 mars 2002."], ["Crée le Registre des ostéopathes de France", 0, "1981."], ["Autorise les kinésithérapeutes à manipuler", 0, ""]], e: "Réaction à l'enseignement de Geny (arrêté ministériel ; le cours écrit « décret »)." },
{ id: "eu5", ch: "europe", q: "L'ostéopathie crânienne arrive en France en 1964 sous l'impulsion de :", o: [["Denis Brookes", 1, ""], ["Tom Dummer", 0, "Il dirige l'école européenne."], ["Christian Trédaniel", 0, "Étiopathie."], ["Paul Chauffour", 0, "AFDO."]], e: "Avec Magoun, Frymann et Schooley, élèves de Sutherland." },
{ id: "eu6", ch: "europe", q: "Le terme « étiopathie » est créé par :", o: [["Christian Trédaniel", 1, ""], ["Yves Lignon", 0, ""], ["Régis Godefroy", 0, ""], ["Paul Geny", 0, ""]], e: "Collège ostéopathique européen, Genève, 1966, devenu Collège d'étiopathie européen." },
{ id: "eu7", ch: "europe", q: "Le Registre des ostéopathes de France (ROF) est créé :", o: [["Le 23 avril 1981", 1, ""], ["Le 6 janvier 1962", 0, "Texte sur les manipulations vertébrales."], ["Le 4 mars 2002", 0, "Loi Kouchner."], ["Le 29 mai 1960", 0, "Syndicat des ostéopathes de France."]], e: "Statuts déposés par R. Perronneaud-Ferré à la préfecture des Bouches-du-Rhône." },
{ id: "eu8", ch: "europe", q: "La « période des charrettes » désigne :", o: [["Les nombreuses plaintes contre les ostéopathes, vers 1985", 1, ""], ["L'arrivée des pionniers dans l'Ouest", 0, ""], ["Le départ de l'EFO à Londres", 0, "1965."], ["L'agrément des écoles", 0, "2015."]], e: "Exercice illégal de la médecine ; la reconnaissance des patients fait gagner les procès." },
{ id: "eu9", ch: "europe", q: "En 1982, l'ostéopathie entre à l'université à :", o: [["Bobigny", 1, "Doyen Pierre Cornillot."], ["Grenoble", 0, "Affaire de 1985."], ["Sète", 0, "Collège national d'ostéopathie, 1974."], ["Nice", 0, "Hôpital de Lavezzari."]], e: "Formation réservée aux médecins, dentistes et vétérinaires." },
{ id: "eu10", ch: "europe", q: "En 1993, la Grande-Bretagne :", o: [["Reconnaît l'ostéopathie comme profession indépendante", 1, ""], ["Interdit l'ostéopathie crânienne", 0, ""], ["Ferme l'école de Maidstone", 0, ""], ["Réserve l'ostéopathie aux médecins", 0, ""]], e: "Acte signé par Elisabeth II : même rang que la médecine et la dentisterie." },
{ id: "eu11", ch: "europe", q: "Boris Dolto :", o: [
  ["Naît en Crimée en 1899", 1, ""], ["Est un pionnier de la kinésithérapie", 1, "Le « traitement par le mouvement »."], ["Dirige l'École française d'orthopédie et de massokinésithérapie dès 1931", 1, ""], ["Fonde l'ASO", 0, ""], ["Invente le TOG", 0, ""]],
  e: "Naturalisé français en 1929, mort en 1981." },
/* ---------------------------------------------------------------- loi */
{ id: "lo1", ch: "loi", q: "Le titre d'ostéopathe est reconnu en France par :", o: [["La loi du 4 mars 2002 (loi Kouchner), article 75", 1, ""], ["L'arrêté du 6 janvier 1962", 0, "Il réserve les manipulations vertébrales aux médecins."], ["Le rapport Lannoye de 1997", 0, "Parlement européen."], ["La loi Jackson de 1829", 0, "États-Unis."]], e: "Loi n° 2002-303 relative aux droits des malades et à la qualité du système de santé." },
{ id: "lo2", ch: "loi", q: "Le décret du 25 mars 2007 fixe :", o: [["Les actes et les conditions d'exercice de l'ostéopathie", 1, ""], ["Le nombre d'ostéopathes", 0, ""], ["Le tarif des consultations", 0, ""], ["Le programme de l'ASO", 0, ""]], e: "Décret n° 2007-435, articles 1, 2 et 3." },
{ id: "lo3", ch: "loi", q: "Selon l'article 1, les manipulations de l'ostéopathe :", o: [
  ["Visent des troubles fonctionnels", 1, ""], ["Sont exclusivement manuelles et externes", 1, ""], ["Sont non forcées et non instrumentales", 1, ""], ["Traitent les pathologies organiques", 0, "Elles sont exclues."], ["Sont musculo-squelettiques et myo-fasciales", 1, ""]],
  e: "Dans le respect des recommandations de la Haute Autorité de santé." },
{ id: "lo4", ch: "loi", q: "Actes interdits à l'ostéopathe (article 3) :", o: [
  ["Les manipulations gynéco-obstétricales", 1, ""], ["Les touchers pelviens", 1, ""], ["Les manipulations du rachis lombaire", 0, ""], ["Les manipulations du rachis cervical", 0, "Possibles après un diagnostic médical sans contre-indication."], ["Les manipulations du crâne d'un nourrisson de moins de 6 mois", 0, "Possibles après un diagnostic médical sans contre-indication."]],
  e: "Deux interdictions absolues." },
{ id: "lo5", ch: "loi", q: "Un diagnostic médical sans contre-indication est nécessaire avant :", o: [
  ["Les manipulations du crâne, de la face et du rachis d'un nourrisson de moins de 6 mois", 1, ""], ["Les manipulations du rachis cervical", 1, ""], ["Les touchers pelviens", 0, "Interdits."], ["Toute mobilisation de l'épaule", 0, ""], ["Le traitement du rachis lombaire de l'adulte", 0, ""]],
  e: "Article 3, paragraphe II." },
{ id: "lo6", ch: "loi", q: "Article 2 : l'ostéopathe oriente vers un médecin quand :", o: [
  ["Les symptômes nécessitent un diagnostic ou un traitement médical", 1, ""], ["Les symptômes persistent ou s'aggravent", 1, ""], ["Les troubles dépassent son champ de compétences", 1, ""], ["Le patient vient sans ordonnance", 0, ""], ["Le trouble est seulement fonctionnel", 0, "C'est son domaine."]],
  e: "Obligation d'orientation." },
{ id: "lo7", ch: "loi", q: "Au 1er septembre 2015, le nombre d'écoles agréées est de :", o: [["23", 1, ""], ["76", 0, "Écoles recensées en 2014."], ["7 000", 0, "Ostéopathes en 2008."], ["11 000", 0, "Étudiants."]], e: "De 76 écoles recensées à 23 écoles agréées." },
/* ---------------------------------------------------------------- fluides */
{ id: "fl1", ch: "fluides", q: "« Circulation des fluides » renvoie au principe :", o: [["La règle de l'artère est suprême", 1, ""], ["La globalité", 0, ""], ["La structure gouverne la fonction", 0, ""], ["L'unité du corps", 0, ""]], e: "Tous les fluides du corps sont concernés, pas seulement le sang." },
{ id: "fl2", ch: "fluides", q: "Le liquide intracellulaire représente :", o: [["Les deux tiers des liquides du corps", 1, ""], ["Un tiers des liquides du corps", 0, "Liquide extracellulaire."], ["Un quart du liquide extracellulaire", 0, "Plasma."], ["La totalité de l'eau du corps", 0, ""]], e: "Intracellulaire : 2/3 ; extracellulaire : 1/3." },
{ id: "fl3", ch: "fluides", q: "Ions principaux :", o: [["Potassium et phosphates dans la cellule, sodium et chlorure à l'extérieur", 1, ""], ["Sodium et chlorure dans la cellule, potassium et phosphates à l'extérieur", 0, "Inversion."], ["Calcium dans la cellule, fer à l'extérieur", 0, ""], ["Mêmes ions des deux côtés", 0, ""]], e: "K⁺ et phosphates : intracellulaire ; Na⁺ et Cl⁻ : extracellulaire." },
{ id: "fl4", ch: "fluides", q: "Au niveau du capillaire :", o: [["La pression hydrostatique fait sortir l'eau, la pression oncotique la retient", 1, ""], ["La pression oncotique fait sortir l'eau", 0, "Elle la retient, grâce à l'albumine."], ["Les deux pressions font sortir l'eau", 0, ""], ["Aucune pression n'agit", 0, ""]], e: "Pression oncotique : due aux protéines du plasma, surtout l'albumine." },
{ id: "fl5", ch: "fluides", q: "La pompe principale du retour veineux et lymphatique est, dans le cours :", o: [["Le diaphragme", 1, ""], ["Le psoas", 0, "Muscle dont le spasme gêne la circulation."], ["L'estomac", 0, ""], ["Le sacrum", 0, ""]], e: "Son mouvement crée une pression négative dans le thorax." },
{ id: "fl6", ch: "fluides", q: "Le fulcrum de Sutherland se situe :", o: [["À la jonction de la faux du cerveau et de la tente du cervelet, sur le sinus droit", 1, ""], ["Au milieu du sacrum", 0, ""], ["Sur la première côte", 0, "Operculum thoracique."], ["Au sommet du crâne", 0, ""]], e: "Point d'appui des membranes de tension réciproque." },
/* ---------------------------------------------------------------- crac */
{ id: "cr1", ch: "crac", q: "Le crac articulaire est attribué, dans le cours :", o: [["À la cavitation : bulles de vapeur formées par la dépression du liquide synovial", 1, ""], ["Au frottement des deux os", 0, ""], ["À la rupture d'un ligament", 0, ""], ["À la remise en place d'un os déplacé", 0, ""]], e: "La capsule s'étire, le volume augmente, la pression chute (loi de Boyle-Mariotte)." },
{ id: "cr2", ch: "crac", q: "Le seuil du crac correspond :", o: [["À la pression de vapeur saturante du liquide synovial", 1, ""], ["À la température d'ébullition", 0, "L'ébullition vient de la chaleur, la cavitation de la dépression."], ["À la pression artérielle", 0, ""], ["À la limite de rupture de la capsule", 0, ""]], e: "Cavitation : même changement d'état que l'ébullition, mais par baisse de pression." },
{ id: "cr3", ch: "crac", q: "Après un crac, l'articulation :", o: [["Ne craque plus pendant un temps : période réfractaire", 1, ""], ["Craque plus facilement aussitôt", 0, ""], ["Reste bloquée", 0, ""], ["Perd son liquide synovial", 0, ""]], e: "Les gaz doivent se redissoudre dans le liquide synovial." }
];
})();
