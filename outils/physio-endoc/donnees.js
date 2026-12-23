/* Physiologie endocrinienne, urinaire et reproduction (P2) : chapitres et QCM de cours.
   Chargé par outils/physio-endoc.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   qcm : { id, ch, q, o: [[proposition, bonne (1/0), pourquoi]], e: explication }.
   Une seule proposition exacte : « Choix unique ». Plusieurs exactes : « Plusieurs réponses » (tout ou rien).
   Les id ne changent jamais (progression).
   Sources : notes de cours du propriétaire (endocrinien, urinaire, masculin, féminin), cours de prépa sur le système urinaire,
   annales qui circulent (annales.js) ; l'enseignant suit un manuel d'anatomie et de physiologie, jamais recopié. Écarts entre le
   cours et une source fiable : « À vérifier » ou « Corrigé » dans les fiches, jamais corrigés en silence. */
window.PHYSIOENDOC = {
id: "physio-endoc",
titre: "Physiologie endocrinienne, urinaire et reproduction",
nomCas: "annale",
chapitres: {
  hormones: "Hormones : définition et classes",
  action: "Mode d'action et régulation des hormones",
  glandes: "Hypothalamus, hypophyse et glandes",
  rein: "Rein : anatomie et vascularisation",
  nephron: "Néphron et formation de l'urine",
  fonctions: "Fonctions du rein, aldostérone et ADH",
  miction: "Urine et miction",
  masculin: "Appareil génital masculin",
  spermato: "Spermatogenèse et testostérone",
  feminin: "Ovaires, trompes et utérus",
  ovogenese: "Ovogenèse, fécondation et nidation",
  cycle: "Cycle de reproduction"
},
// noms courts (filtres, étiquettes)
courts: { hormones: "Hormones", action: "Action et régulation", glandes: "Glandes", rein: "Rein", nephron: "Néphron", fonctions: "Fonctions du rein", miction: "Miction", masculin: "Appareil masculin", spermato: "Spermatogenèse", feminin: "Appareil féminin", ovogenese: "Ovogenèse", cycle: "Cycle" },
// quatre parties du cours : [identifiant, nom, chapitres, lettre des annales]
parties: [
  ["endocrinien", "Système endocrinien", ["hormones", "action", "glandes"], "e"],
  ["urinaire", "Système urinaire", ["rein", "nephron", "fonctions", "miction"], "u"],
  ["masculin", "Reproduction : l'homme", ["masculin", "spermato"], "m"],
  ["feminin", "Reproduction : la femme", ["feminin", "ovogenese", "cycle"], "f"]
]
};

(function () {
"use strict";
const H = window.PHYSIOENDOC;

H.qcm = [
/* ---------------------------------------------------------------- hormones */
{ id: "ho1", ch: "hormones", q: "Une hormone est :", o: [
  ["Un messager chimique libéré dans une partie du corps, qui régule l'activité de cellules d'autres parties", 1, ""], ["Un signal électrique qui parcourt un axone", 0, "Potentiel d'action : système nerveux."],
  ["Une enzyme versée dans le tube digestif", 0, "Sécrétion exocrine."], ["Une protéine de structure de la membrane plasmique", 0, ""]],
  e: "Définition à savoir par cœur d'après les notes de cours." },
{ id: "ho2", ch: "hormones", q: "Système nerveux et système endocrinien :", o: [
  ["Les deux assurent la communication entre les cellules", 1, ""], ["La réponse endocrinienne est plus lente à s'installer", 1, "La plupart des hormones mettent au moins quelques minutes à agir."],
  ["L'effet d'une hormone dure en général plus longtemps", 1, ""], ["Le système endocrinien n'agit que sur les muscles et les glandes", 0, "C'est le champ d'action du système nerveux ; celui des hormones est beaucoup plus large."],
  ["Un même messager ne peut pas être neurotransmetteur et hormone", 0, "La noradrénaline est les deux."]],
  e: "Les deux systèmes fonctionnent ensemble, comme un seul système intégré." },
{ id: "ho3", ch: "hormones", q: "La noradrénaline :", o: [
  ["Est à la fois un neurotransmetteur et une hormone de la médullosurrénale", 1, ""], ["Est une hormone stéroïde de la corticosurrénale", 0, "C'est une catécholamine, hormone aminée de la médullosurrénale."],
  ["Est seulement un neurotransmetteur", 0, "La médullosurrénale la libère aussi dans le sang."], ["Agit sans récepteur", 0, "Toute hormone a besoin d'un récepteur."]], e: "" },
{ id: "ho4", ch: "hormones", q: "Une glande endocrine libère ses produits :", o: [
  ["Dans le liquide interstitiel, puis dans les capillaires sanguins", 1, ""], ["Par un conduit, à la surface d'une muqueuse ou de la peau", 0, "Glande exocrine."],
  ["Dans la lumière d'un organe creux", 0, "Glande exocrine."], ["Directement dans le cytoplasme de la cellule cible", 0, ""]],
  e: "Endocrine : vers le sang, sans conduit. Exocrine : par un conduit, vers une cavité, une lumière ou la peau." },
{ id: "ho5", ch: "hormones", q: "Sont des glandes endocrines :", o: [
  ["La thyroïde", 1, ""], ["Les surrénales", 1, ""], ["Les parathyroïdes", 1, ""],
  ["Les glandes salivaires", 0, "Exocrines : la salive passe par un conduit vers la bouche."], ["Les glandes sudoripares", 0, "Exocrines : la sueur est versée à la surface de la peau."]], e: "" },
{ id: "ho6", ch: "hormones", q: "Une hormone circule dans tout le corps mais n'agit que sur ses cellules cibles, car :", o: [
  ["Seules les cellules cibles possèdent ses récepteurs spécifiques", 1, ""], ["Les autres cellules la détruisent aussitôt", 0, ""],
  ["Elle ne quitte le sang qu'au contact de la cellule cible", 0, "Elle passe dans le liquide interstitiel de presque tous les tissus."], ["Elle est guidée par un nerf jusqu'à sa cible", 0, ""]], e: "" },
{ id: "ho7", ch: "hormones", q: "En cas d'excès prolongé d'une hormone, le nombre de ses récepteurs :", o: [
  ["Diminue", 1, "La cellule cible devient moins sensible."], ["Augmente", 0, "C'est la réponse à un manque d'hormone."], ["Reste fixe", 0, "Les récepteurs sont sans cesse fabriqués et détruits."], ["Devient nul", 0, ""]],
  e: "Une cellule cible porte en général 2 000 à 100 000 récepteurs d'une même hormone." },
{ id: "ho8", ch: "hormones", q: "Une hormone paracrine agit :", o: [
  ["Sur les cellules voisines de celle qui la libère", 1, ""], ["Sur la cellule qui la libère", 0, "Hormone autocrine."], ["À distance, transportée par le sang", 0, "Hormone circulante."], ["Seulement sur les neurones", 0, ""]],
  e: "Exemple : le monoxyde d'azote (NO) des cellules endothéliales relâche les myocytes lisses voisins." },
{ id: "ho9", ch: "hormones", q: "Sont liposolubles :", o: [
  ["Les hormones stéroïdes", 1, "Dérivées du cholestérol."], ["Les hormones thyroïdiennes", 1, "Dérivées de la tyrosine, avec de l'iode."], ["Le monoxyde d'azote (NO)", 1, "Un gaz."],
  ["L'insuline", 0, "Hormone protéique : hydrosoluble."], ["L'adrénaline", 0, "Hormone aminée : hydrosoluble."]], e: "Trois types liposolubles au cours : stéroïdes, thyroïdiennes, NO." },
{ id: "ho10", ch: "hormones", q: "Les hormones stéroïdes dérivent :", o: [
  ["Du cholestérol", 1, ""], ["De la tyrosine", 0, "Catécholamines et hormones thyroïdiennes."], ["De l'acide arachidonique", 0, "Eicosanoïdes."], ["Du tryptophane", 0, "Sérotonine et mélatonine."]], e: "" },
{ id: "ho11", ch: "hormones", q: "Sont des classes d'hormones hydrosolubles :", o: [
  ["Les hormones aminées", 1, "Adrénaline, noradrénaline, histamine, sérotonine, mélatonine."], ["Les hormones peptidiques et protéiques", 1, "ADH, ocytocine, insuline."], ["Les eicosanoïdes", 1, "Prostaglandines, leucotriènes : 20 atomes de carbone."],
  ["Les hormones stéroïdes", 0, "Liposolubles."], ["Les hormones thyroïdiennes", 0, "Dérivées d'un acide aminé, mais liposolubles."]], e: "" },
{ id: "ho12", ch: "hormones", q: "Les protéines de transport des hormones liposolubles :", o: [
  ["Les rendent temporairement solubles dans l'eau", 1, ""], ["Retardent leur passage dans le filtre rénal", 1, "Leur élimination est donc plus lente."], ["Constituent une réserve d'hormone dans le sang", 1, ""],
  ["Les font entrer dans la cellule cible", 0, "Seule la fraction libre quitte le sang."], ["Sont nécessaires à toutes les hormones hydrosolubles", 0, "La plupart circulent librement dans le plasma, milieu aqueux."]], e: "" },
{ id: "ho13", ch: "hormones", q: "La fraction libre d'une hormone liposoluble représente en général :", o: [
  ["0,1 à 10 % de l'hormone présente dans le sang", 1, ""], ["Environ la moitié", 0, ""], ["90 à 99 %", 0, "C'est la part liée aux protéines de transport."], ["La totalité", 0, "Cas de la plupart des hormones hydrosolubles."]],
  e: "Seule la fraction libre diffuse vers les cellules cibles ; les protéines de transport la reconstituent." },
{ id: "ho14", ch: "hormones", q: "Le rôle principal du système endocrinien est :", o: [
  ["Le maintien de l'homéostasie", 1, ""], ["La contraction des muscles squelettiques", 0, "Système nerveux somatique."], ["La défense contre les microbes", 0, "Système immunitaire."], ["La digestion des aliments", 0, "Sécrétions exocrines."]], e: "" },

/* ---------------------------------------------------------------- action */
{ id: "ac1", ch: "action", q: "Les récepteurs des hormones liposolubles se trouvent :", o: [
  ["Dans le cytoplasme ou le noyau de la cellule cible", 1, ""], ["À la surface de la membrane plasmique", 0, "Récepteurs des hormones hydrosolubles."], ["Dans le plasma sanguin", 0, "Protéines de transport."], ["Dans la paroi des capillaires", 0, ""]],
  e: "Une hormone liposoluble traverse la bicouche lipidique : son récepteur est à l'intérieur." },
{ id: "ac2", ch: "action", q: "La première étape de l'action d'une hormone liposoluble est :", o: [
  ["Sa diffusion du sang vers la cellule, à travers la bicouche lipidique", 1, ""], ["L'activation d'un second messager", 0, "Hormone hydrosoluble."], ["La traduction de l'ARNm par les ribosomes", 0, "Troisième étape."], ["La modification de l'expression des gènes", 0, "Deuxième étape."]], e: "" },
{ id: "ac3", ch: "action", q: "Ordre des étapes de l'action d'une hormone liposoluble :", o: [
  ["Diffusion ; liaison au récepteur et modification de l'expression génique ; ARNm puis protéines ; réponse", 1, ""], ["Liaison à la membrane ; second messager ; cascade ; réponse", 0, "Hormone hydrosoluble."],
  ["ARNm ; liaison au récepteur ; diffusion ; réponse", 0, ""], ["Diffusion ; second messager ; ARNm ; réponse", 0, "Pas de second messager dans cette voie."]], e: "Quatre étapes, annoncées au partiel." },
{ id: "ac4", ch: "action", q: "L'AMP cyclique est :", o: [
  ["Un second messager", 1, ""], ["Une hormone circulante", 0, "L'hormone est le premier messager."], ["Une protéine de transport", 0, ""], ["Un récepteur membranaire", 0, ""]],
  e: "L'hormone (premier messager) reste à la surface ; le second messager porte le signal à l'intérieur." },
{ id: "ac5", ch: "action", q: "L'action d'une hormone hydrosoluble :", o: [
  ["Passe par un récepteur de la membrane plasmique", 1, "Protéine transmembranaire."], ["Fait intervenir un second messager", 1, ""], ["Repose sur une cascade d'enzymes qui amplifie le signal", 1, ""],
  ["Exige l'entrée de l'hormone dans le noyau", 0, "Elle ne traverse pas la membrane."], ["N'est possible qu'à forte concentration", 0, "Quelques molécules suffisent grâce à l'amplification."]], e: "" },
{ id: "ac6", ch: "action", q: "Une hormone hydrosoluble agit à très faible concentration, car :", o: [
  ["Sa liaison au récepteur déclenche une cascade qui multiplie l'effet initial", 1, ""], ["Elle s'accumule dans le noyau", 0, ""], ["Elle n'est jamais éliminée", 0, ""], ["Elle circule liée à des protéines de transport", 0, "Hormones liposolubles."]], e: "" },
{ id: "ac7", ch: "action", q: "La capacité de réponse d'une cellule cible dépend :", o: [
  ["De la quantité de récepteurs", 1, ""], ["De la concentration de l'hormone", 1, ""], ["De l'influence exercée par d'autres hormones", 1, "Effet permissif, synergique ou antagoniste."],
  ["De la distance entre la glande et la cellule", 0, ""], ["Du calibre du conduit de la glande", 0, "Une glande endocrine n'a pas de conduit."]], e: "Trois facteurs, annoncés au partiel." },
{ id: "ac8", ch: "action", q: "Une hormone a un effet permissif quand :", o: [
  ["Sa présence, simultanée ou récente, est nécessaire à la pleine action d'une autre hormone", 1, ""], ["Elle s'oppose à l'action d'une autre hormone", 0, "Effet antagoniste."], ["Son association à une autre donne un effet plus intense que chacune seule", 0, "Effet synergique."], ["Elle détruit les récepteurs d'une autre hormone", 0, ""]],
  e: "L'hormone permissive prépare le terrain pour la seconde." },
{ id: "ac9", ch: "action", q: "L'insuline et le glucagon ont des effets :", o: [
  ["Antagonistes", 1, ""], ["Synergiques", 0, "Effets qui se renforcent."], ["Permissifs", 0, ""], ["Autocrines", 0, "Une hormone autocrine agit sur sa propre cellule."]],
  e: "L'insuline abaisse la glycémie, le glucagon l'élève." },
{ id: "ac10", ch: "action", q: "La sécrétion d'une hormone peut être déclenchée par :", o: [
  ["Une fluctuation des composantes chimiques du sang", 1, "Glycémie, calcémie, osmolarité."], ["Une autre hormone", 1, "Exemple : l'ACTH stimule la sécrétion de cortisol."], ["Un signal du système nerveux", 1, "Exemple : le sympathique stimule la médullosurrénale."],
  ["La contraction d'un muscle squelettique", 0, ""], ["Une décision volontaire", 0, ""]], e: "Trois types de stimulus, annoncés au partiel." },
{ id: "ac11", ch: "action", q: "Exemple de sécrétion déclenchée par un signal nerveux :", o: [
  ["L'adrénaline de la médullosurrénale", 1, "Commande sympathique."], ["L'insuline après un repas", 0, "Hausse de la glycémie : fluctuation chimique du sang."], ["Le cortisol", 0, "Commandé par l'ACTH : une autre hormone."], ["La testostérone", 0, "Commandée par la LH : une autre hormone."]], e: "" },
{ id: "ac12", ch: "action", q: "La rétro-inhibition :", o: [
  ["Ramène la valeur réglée dans le sens inverse de la modification de départ", 1, ""], ["Amplifie la modification de départ", 0, "Rétroactivation."], ["Est le mécanisme de l'accouchement", 0, "Rétroactivation par l'ocytocine."], ["Est un mécanisme rare", 0, "C'est le plus fréquent."]],
  e: "Autres noms : rétrocontrôle négatif, rétroaction négative." },
{ id: "ac13", ch: "action", q: "Exemple de rétroactivation (rétrocontrôle positif) :", o: [
  ["L'ocytocine pendant l'accouchement", 1, "Les contractions étirent le col, ce qui augmente encore la sécrétion."], ["L'insuline et la glycémie", 0, "Rétro-inhibition."], ["Les hormones thyroïdiennes et la TSH", 0, "Rétro-inhibition."], ["L'inhibine et la FSH", 0, "Rétro-inhibition."]], e: "" },
{ id: "ac14", ch: "action", q: "Un trouble endocrinien peut venir :", o: [
  ["D'une hyposécrétion", 1, ""], ["D'une hypersécrétion", 1, ""], ["De récepteurs défectueux", 1, "L'hormone est présente mais n'agit pas."], ["D'un conduit excréteur bouché", 0, "Glande exocrine."], ["D'une valve veineuse absente", 0, ""]], e: "" },
{ id: "ac15", ch: "action", q: "Sous l'effet de l'insuline :", o: [
  ["Le foie et le muscle mettent du glucose en réserve sous forme de glycogène", 1, ""], ["Le tissu adipeux fabrique des triglycérides", 1, ""], ["La glycémie baisse", 1, ""],
  ["Toutes les cellules cibles donnent exactement la même réponse", 0, "La réponse dépend de l'hormone et de la cellule."], ["Le foie libère du glucose dans le sang", 0, "Effet du glucagon."]],
  e: "Une même hormone, plusieurs réponses selon la cellule cible." },
{ id: "ac16", ch: "action", q: "La plupart des hormones sont libérées :", o: [
  ["Par brèves décharges, presque sans sécrétion entre elles", 1, ""], ["En continu, à débit constant", 0, ""], ["Une seule fois par jour", 0, ""], ["Seulement pendant le sommeil", 0, ""]],
  e: "Une glande stimulée libère des décharges plus fréquentes ; sans stimulation, le taux sanguin diminue." },

/* ---------------------------------------------------------------- glandes */
{ id: "gl1", ch: "glandes", q: "La plus importante jonction entre le système nerveux et le système endocrinien est :", o: [
  ["L'hypothalamus", 1, ""], ["Le thalamus", 0, "Relais des informations sensitives."], ["La thyroïde", 0, ""], ["La médullosurrénale", 0, "Commandée par le sympathique, mais ce n'est pas la jonction principale."]], e: "" },
{ id: "gl2", ch: "glandes", q: "L'hypothalamus :", o: [
  ["Règle la température corporelle", 1, ""], ["Règle la faim et la soif", 1, ""], ["Commande le système nerveux autonome", 1, ""], ["Coordonne les mouvements fins", 0, "Cervelet."], ["Fabrique la TSH et l'ACTH", 0, "Adénohypophyse."]],
  e: "Il intervient aussi dans le comportement sexuel et les réactions de défense (peur, colère)." },
{ id: "gl3", ch: "glandes", q: "Nombre d'hormones de l'hypothalamus et de l'adénohypophyse, d'après le cours :", o: [
  ["Au moins 9 et 7", 1, ""], ["7 et 9", 0, "Inversion."], ["5 et 7", 0, "5 : types de cellules de l'adénohypophyse."], ["16 et 5", 0, "16 : total des deux."]], e: "9 + 7 = 16 hormones." },
{ id: "gl4", ch: "glandes", q: "Le système porte hypothalamo-hypophysaire :", o: [
  ["Conduit les hormones de l'hypothalamus jusqu'à l'adénohypophyse", 1, ""], ["Relie l'hypothalamus à la neurohypophyse", 0, "Ce sont des axones qui les relient."], ["Relie l'intestin au foie", 0, "Système porte hépatique."], ["Conduit l'ADH vers le rein", 0, "Circulation générale."]],
  e: "Deux réseaux de capillaires en série, réunis par des veines portes." },
{ id: "gl5", ch: "glandes", q: "La neurohypophyse :", o: [
  ["Stocke et libère l'ADH et l'ocytocine, produites par l'hypothalamus", 1, ""], ["Fabrique l'ADH et l'ocytocine", 0, "Elle ne fabrique pas d'hormone."], ["Fabrique la GH et la prolactine", 0, "Adénohypophyse."], ["Est commandée par la LH", 0, ""]], e: "" },
{ id: "gl6", ch: "glandes", q: "Sont sécrétées par l'adénohypophyse :", o: [
  ["La GH", 1, "Cellules somatotropes."], ["La prolactine", 1, "Cellules lactotropes."], ["La TSH", 1, "Cellules thyréotropes."], ["L'ADH", 0, "Hypothalamus, puis neurohypophyse."], ["L'ocytocine", 0, "Hypothalamus, puis neurohypophyse."]], e: "" },
{ id: "gl7", ch: "glandes", q: "Les cellules gonadotropes sécrètent :", o: [
  ["La FSH et la LH", 1, ""], ["La prolactine", 0, "Cellules lactotropes."], ["La GH", 0, "Cellules somatotropes."], ["La testostérone", 0, "Cellules de Leydig, stimulées par la LH."]], e: "" },
{ id: "gl8", ch: "glandes", q: "La GH agit en grande partie :", o: [
  ["En stimulant la sécrétion de somatomédines par les tissus cibles", 1, "Facteurs de croissance dits « insulinomimétiques » (IGF), produits surtout par le foie."], ["En stimulant la thyroïde", 0, "TSH."], ["En retenant l'eau dans le rein", 0, "ADH."], ["En stimulant l'ovulation", 0, "LH."]], e: "" },
{ id: "gl9", ch: "glandes", q: "L'ACTH stimule :", o: [
  ["La corticosurrénale, qui sécrète le cortisol", 1, ""], ["La médullosurrénale", 0, "Commandée par le sympathique."], ["Les parathyroïdes", 0, "Réglées par la calcémie."], ["Le pancréas", 0, "Réglé surtout par la glycémie."]], e: "" },
{ id: "gl10", ch: "glandes", q: "L'aldostérone est sécrétée par :", o: [
  ["La corticosurrénale (zone glomérulée)", 1, ""], ["La médullosurrénale", 0, "Adrénaline et noradrénaline."], ["L'hypothalamus", 0, "ADH et ocytocine."], ["Le rein", 0, "Rénine, EPO, forme active de la vitamine D."]], e: "" },
{ id: "gl11", ch: "glandes", q: "La médullosurrénale :", o: [
  ["Sécrète l'adrénaline", 1, ""], ["Sécrète la noradrénaline", 1, ""], ["Est stimulée par le système nerveux sympathique", 1, ""], ["Sécrète le cortisol", 0, "Zone fasciculée de la corticosurrénale."], ["Sécrète l'aldostérone", 0, "Zone glomérulée de la corticosurrénale."]], e: "" },
{ id: "gl12", ch: "glandes", q: "Les follicules de la thyroïde produisent :", o: [
  ["Les hormones thyroïdiennes T3 et T4", 1, ""], ["La calcitonine", 0, "Cellules parafolliculaires de la thyroïde."], ["La parathormone", 0, "Glandes parathyroïdes."], ["La TSH", 0, "Adénohypophyse."]], e: "La thyroïde est une glande très vascularisée." },
{ id: "gl13", ch: "glandes", q: "La parathormone (PTH) :", o: [
  ["Augmente la calcémie", 1, "Résorption osseuse, réabsorption rénale du calcium, activation de la vitamine D."], ["Diminue la calcémie", 0, "Calcitonine."], ["Augmente la glycémie", 0, "Glucagon, cortisol, adrénaline."], ["Diminue la diurèse", 0, "ADH."]], e: "" },
{ id: "gl14", ch: "glandes", q: "Dans l'îlot pancréatique, l'insuline est sécrétée par :", o: [
  ["Les cellules bêta", 1, ""], ["Les cellules alpha", 0, "Glucagon."], ["Les cellules delta", 0, "Somatostatine."], ["Les acinus", 0, "Partie exocrine : enzymes digestives."]], e: "Alpha : glucagon, hyperglycémiant. Bêta : insuline, hypoglycémiante." },
{ id: "gl15", ch: "glandes", q: "Organes ou tissus qui ont aussi une activité endocrine :", o: [
  ["L'ovaire", 1, "Œstrogènes, progestérone, inhibine, relaxine."], ["Le testicule", 1, "Testostérone, inhibine."], ["Le rein", 1, "EPO, forme active de la vitamine D."], ["Le pancréas", 1, "Insuline, glucagon."], ["Les glandes salivaires", 0, "Exocrines."]], e: "" },

/* ---------------------------------------------------------------- rein */
{ id: "re1", ch: "rein", q: "Les reins sont :", o: [
  ["Rétropéritonéaux", 1, ""], ["Situés entre T12 et L3", 1, ""], ["Protégés en partie par les 11e et 12e côtes", 1, ""], ["À la même hauteur des deux côtés", 0, "Le rein droit est plus bas, refoulé par le foie."], ["Dans la cavité péritonéale", 0, "En arrière du péritoine."]], e: "" },
{ id: "re2", ch: "rein", q: "Dimensions d'un rein adulte :", o: [
  ["10 à 12 cm de haut, 5 à 7 cm de large, 3 cm d'épaisseur", 1, ""], ["5 cm de haut, 3 cm de large, 1 cm d'épaisseur", 0, ""], ["18 à 20 cm de haut, 10 cm de large, 5 cm d'épaisseur", 0, ""], ["7 cm de haut, 5 cm de large, 2,5 cm d'épaisseur", 0, "Dimensions de l'utérus d'une femme nulligeste."]], e: "Masse : 135 à 150 g." },
{ id: "re3", ch: "rein", q: "Enveloppes du rein, de la plus profonde à la plus superficielle :", o: [
  ["Capsule fibreuse, capsule adipeuse, fascia rénal", 1, ""], ["Fascia rénal, capsule adipeuse, capsule fibreuse", 0, "Ordre inverse."], ["Capsule adipeuse, capsule fibreuse, fascia rénal", 0, ""], ["Capsule fibreuse, fascia rénal, capsule adipeuse", 0, ""]],
  e: "Fibreuse : forme du rein. Adipeuse : protection et maintien en place. Fascia : fixation aux structures voisines et à la paroi." },
{ id: "re4", ch: "rein", q: "La médulla rénale est formée :", o: [
  ["De 8 à 18 pyramides", 1, "Base vers le cortex, sommet (papille) vers le hile."], ["Des colonnes rénales", 0, "Prolongements du cortex."], ["De 2 ou 3 calices majeurs", 0, "Voies urinaires."], ["Des corpuscules rénaux", 0, "Dans le cortex."]], e: "" },
{ id: "re5", ch: "rein", q: "Les colonnes rénales (de Bertin) sont :", o: [
  ["Des prolongements du cortex entre les pyramides", 1, ""], ["Des faisceaux de tubules dans les pyramides", 0, ""], ["Des divisions du bassinet", 0, "Calices."], ["Des cloisons de la capsule adipeuse", 0, ""]], e: "" },
{ id: "re6", ch: "rein", q: "Trajet de l'urine à partir de la papille :", o: [
  ["Calice mineur, calice majeur, bassinet, uretère, vessie", 1, ""], ["Calice majeur, calice mineur, bassinet, uretère, vessie", 0, "Le calice mineur coiffe la papille : il vient en premier."], ["Bassinet, calice majeur, uretère, vessie", 0, ""], ["Calice mineur, uretère, bassinet, vessie", 0, ""]], e: "" },
{ id: "re7", ch: "rein", q: "Un lobe rénal comprend :", o: [
  ["Une pyramide, le cortex qui la recouvre et la moitié de chaque colonne voisine", 1, ""], ["Un corpuscule et son tubule", 0, "C'est un néphron."], ["Un calice majeur et ses calices mineurs", 0, ""], ["La moitié du rein", 0, ""]], e: "Parenchyme rénal = cortex + pyramides." },
{ id: "re8", ch: "rein", q: "Part du débit cardiaque de repos reçue par les reins :", o: [
  ["20 à 25 %", 1, ""], ["0,5 %", 0, "C'est la part de la masse corporelle."], ["5 %", 0, ""], ["50 %", 0, ""]], e: "0,5 % de la masse, un quart du débit : valeur annoncée au partiel." },
{ id: "re9", ch: "rein", q: "Débit sanguin rénal de l'adulte au repos :", o: [
  ["Environ 1 200 mL/min", 1, ""], ["Environ 125 mL/min", 0, "Ordre de grandeur du filtrat glomérulaire."], ["Environ 5 L/min", 0, "Débit cardiaque."], ["Environ 180 mL/min", 0, "180 L : volume filtré par jour."]], e: "" },
{ id: "re10", ch: "rein", q: "Les artères qui passent entre les pyramides sont :", o: [
  ["Interlobaires", 1, "Dans les colonnes rénales."], ["Arquées", 0, "Elles longent la base des pyramides."], ["Interlobulaires", 0, "Dans le cortex."], ["Segmentaires", 0, "Près du hile."]], e: "" },
{ id: "re11", ch: "rein", q: "Ordre des artères du rein :", o: [
  ["Rénale, segmentaires, interlobaires, arquées, interlobulaires", 1, ""], ["Rénale, interlobaires, segmentaires, arquées, interlobulaires", 0, ""], ["Rénale, segmentaires, arquées, interlobaires, interlobulaires", 0, "Les interlobaires traversent la médulla avant les arquées."], ["Rénale, segmentaires, interlobulaires, arquées, interlobaires", 0, ""]], e: "" },
{ id: "re12", ch: "rein", q: "Le capillaire glomérulaire est unique, car :", o: [
  ["Il est placé entre deux artérioles", 1, "Partout ailleurs, un réseau capillaire suit une artériole et précède une veinule."], ["Il appartient à deux systèmes, cardiovasculaire et urinaire", 1, ""],
  ["Il contient du sang veineux", 0, "Sang artériel : l'oxygène y est très peu prélevé."], ["Il est placé entre deux veinules", 0, ""], ["Il ne laisse passer que l'eau", 0, "Il laisse passer l'eau et les petites molécules."]], e: "" },
{ id: "re13", ch: "rein", q: "Après l'artériole efférente, le sang passe dans :", o: [
  ["Les capillaires péritubulaires", 1, "Autour des tubules, où se font les réabsorptions."], ["Le glomérule", 0, "Il est avant l'artériole efférente."], ["L'artère arquée", 0, ""], ["Directement la veine rénale", 0, ""]], e: "" },
{ id: "re14", ch: "rein", q: "Les artères interlobulaires donnent naissance :", o: [
  ["Aux artérioles glomérulaires afférentes", 1, ""], ["Aux artérioles glomérulaires efférentes", 0, "Elles sortent du glomérule."], ["Aux capillaires péritubulaires", 0, "Ils prolongent l'artériole efférente."], ["Aux artères arquées", 0, "C'est l'inverse."]], e: "" },
{ id: "re15", ch: "rein", q: "Les nerfs du rein sont surtout :", o: [
  ["Sympathiques, à rôle vasomoteur", 1, "Ils règlent le calibre des vaisseaux."], ["Parasympathiques, à rôle sécrétoire", 0, ""], ["Moteurs somatiques", 0, ""], ["Issus du nerf pudendal", 0, "Il commande le sphincter externe de l'urètre."]], e: "Le nerf rénal entre avec l'artère rénale." },

/* ---------------------------------------------------------------- néphron */
{ id: "ne1", ch: "nephron", q: "Chaque rein contient environ :", o: [
  ["Un million de néphrons", 1, ""], ["Un millier de néphrons", 0, "Valeur écrite par erreur dans les notes de cours."], ["Une centaine de néphrons", 0, ""], ["Un milliard de néphrons", 0, ""]], e: "Le nombre de néphrons est fixé dès la naissance." },
{ id: "ne2", ch: "nephron", q: "Le corpuscule rénal :", o: [
  ["Comprend le glomérule et la capsule glomérulaire", 1, ""], ["Se trouve dans le cortex", 1, ""], ["Assure la filtration du plasma", 1, ""], ["Réabsorbe le glucose", 0, "Tubule contourné proximal."], ["Plonge dans la médulla", 0, "Anse du néphron et tubule collecteur."]], e: "" },
{ id: "ne3", ch: "nephron", q: "Segments traversés par le filtrat, dans l'ordre :", o: [
  ["Tubule contourné proximal, anse du néphron, tubule contourné distal, tubule collecteur", 1, ""], ["Tubule contourné distal, anse du néphron, tubule contourné proximal, tubule collecteur", 0, "Proximal = le plus proche du glomérule."], ["Anse du néphron, tubule contourné proximal, tubule contourné distal, tubule collecteur", 0, ""], ["Tubule collecteur, tubule contourné proximal, anse du néphron, tubule contourné distal", 0, ""]], e: "" },
{ id: "ne4", ch: "nephron", q: "La fraction de filtration est :", o: [
  ["La part du plasma qui passe dans la capsule : environ 20 %", 1, ""], ["La part du filtrat réabsorbée : 99 %", 0, "C'est la réabsorption totale."], ["La part du filtrat éliminée : 1 %", 0, "C'est l'urine."], ["La part du débit cardiaque reçue par les reins : 20 à 25 %", 0, "Valeur proche, mais autre notion."]], e: "" },
{ id: "ne5", ch: "nephron", q: "Volumes quotidiens :", o: [
  ["150 à 180 L filtrés, 1 à 2 L d'urine", 1, ""], ["15 à 18 L filtrés, 1 à 2 L d'urine", 0, ""], ["1 à 2 L filtrés, 1 L d'urine", 0, ""], ["150 à 180 L filtrés, 15 à 18 L d'urine", 0, "99 % du filtrat retourne au sang."]], e: "Environ 150 L chez la femme, 180 L chez l'homme." },
{ id: "ne6", ch: "nephron", q: "Traversent librement la membrane glomérulaire :", o: [
  ["L'eau et les ions", 1, ""], ["Le glucose", 1, "Puis réabsorbé en totalité dans le tubule contourné proximal."], ["L'urée", 1, ""], ["Les grosses protéines du plasma", 0, "Trop grosses pour passer."], ["Les globules rouges", 0, "Trop gros pour passer."]], e: "Le filtre est peu sélectif : tout ce qui est petit passe." },
{ id: "ne7", ch: "nephron", q: "Dans le tubule contourné proximal :", o: [
  ["Environ 70 % du volume filtré est réabsorbé", 1, "Il reste 30 % à la sortie."], ["Le glucose et les acides aminés sont réabsorbés en totalité", 1, ""], ["L'osmolarité du liquide reste égale à celle du plasma", 1, "Ni concentration, ni dilution."], ["L'ADH ouvre des canaux à eau", 0, "Tubule collecteur."], ["L'aldostérone règle la réabsorption du sodium", 0, "Tubule contourné distal."]], e: "" },
{ id: "ne8", ch: "nephron", q: "Dans la branche descendante de l'anse du néphron :", o: [
  ["L'eau sort du tubule", 1, "Le milieu de la médulla est de plus en plus concentré."], ["Le sodium sort sans que l'eau suive", 0, "Branche ascendante."], ["Le glucose est réabsorbé", 0, "Tubule contourné proximal."], ["Le plasma est filtré", 0, "Corpuscule rénal."]], e: "" },
{ id: "ne9", ch: "nephron", q: "La branche ascendante de l'anse du néphron :", o: [
  ["Est imperméable à l'eau et laisse sortir le sodium et le chlore", 1, ""], ["Laisse entrer de l'eau", 0, "Erreur d'un support de prépa : cette branche est imperméable à l'eau."], ["Laisse sortir l'eau", 0, "Branche descendante."], ["Est le lieu d'action de l'ADH", 0, "Tubule collecteur."]], e: "Descendante : l'eau sort. Ascendante : le sel sort." },
{ id: "ne10", ch: "nephron", q: "Dans le tubule contourné distal, l'aldostérone favorise :", o: [
  ["La réabsorption de Na⁺ en échange de K⁺ ou de H⁺", 1, ""], ["La sécrétion de Na⁺ en échange de K⁺", 0, "Sens inverse."], ["La réabsorption du glucose", 0, "Tubule contourné proximal, sans aldostérone."], ["La filtration des protéines", 0, ""]], e: "" },
{ id: "ne11", ch: "nephron", q: "En présence d'ADH, l'urine est :", o: [
  ["Concentrée et peu abondante", 1, "L'eau sort du tubule collecteur par les aquaporines."], ["Diluée et abondante", 0, "En l'absence d'ADH."], ["Riche en glucose", 0, "Diabète sucré : dépassement de la réabsorption proximale."], ["Dépourvue d'urée", 0, ""]], e: "" },
{ id: "ne12", ch: "nephron", q: "La macula densa est :", o: [
  ["La partie du tubule distal au contact de l'artériole afférente", 1, ""], ["La base de la pyramide rénale", 0, ""], ["Le feuillet externe de la capsule de Bowman", 0, ""], ["Un amas de néphrons", 0, ""]], e: "Avec les cellules de l'artériole qui sécrètent la rénine, elle forme l'appareil juxtaglomérulaire." },
{ id: "ne13", ch: "nephron", q: "Du glucose dans les urines s'explique le plus souvent par :", o: [
  ["Une glycémie qui dépasse la capacité de réabsorption du tubule proximal", 1, "Au-delà d'environ 1,8 g par litre de sang."], ["Un glomérule trop perméable", 0, "Le glucose est toujours filtré librement."], ["Un excès d'ADH", 0, "L'ADH règle l'eau."], ["Un manque d'aldostérone", 0, "L'aldostérone règle le sodium."]], e: "" },
{ id: "ne14", ch: "nephron", q: "Se trouvent dans le cortex rénal :", o: [
  ["Le corpuscule rénal", 1, ""], ["Le tubule contourné proximal", 1, ""], ["Le tubule contourné distal", 1, ""], ["L'anse du néphron", 0, "Elle plonge dans la médulla."], ["La papille", 0, "Sommet de la pyramide, dans la médulla."]], e: "" },
{ id: "ne15", ch: "nephron", q: "Les aquaporines sont :", o: [
  ["Des canaux à eau", 1, "Mis en place dans le tubule collecteur sous l'effet de l'ADH."], ["Des hormones", 0, ""], ["Des pompes à sodium", 0, ""], ["Des capillaires", 0, ""]], e: "" },
{ id: "ne16", ch: "nephron", q: "Le débit sanguin rénal reste constant tant que la pression artérielle ne descend pas sous environ :", o: [
  ["80 mmHg", 1, ""], ["40 mmHg", 0, ""], ["120 mmHg", 0, ""], ["180 mmHg", 0, ""]], e: "Le rein règle lui-même le calibre de ses artérioles (autorégulation)." },
{ id: "ne17", ch: "nephron", q: "Après l'ablation d'un rein :", o: [
  ["Le rein restant s'hypertrophie", 1, "Ses néphrons grossissent et travaillent davantage."], ["La filtration atteint environ 80 % de celle de deux reins", 1, ""], ["De nouveaux néphrons se forment", 0, "Leur nombre est fixé dès la naissance."], ["Des signes d'insuffisance rénale apparaissent aussitôt", 0, "Ils apparaissent quand il reste moins de 25 % de la fonction rénale."], ["La vie est impossible", 0, ""]], e: "" },

/* ---------------------------------------------------------------- fonctions du rein */
{ id: "fo1", ch: "fonctions", q: "La fonction principale du rein est :", o: [
  ["De maintenir l'homéostasie du sang", 1, ""], ["De stocker l'urine", 0, "Rôle de la vessie."], ["De fabriquer l'urée", 0, "Rôle du foie."], ["De produire l'ADH", 0, "Rôle de l'hypothalamus."]], e: "" },
{ id: "fo2", ch: "fonctions", q: "Font partie des missions du rein :", o: [
  ["Régler le pH du sang", 1, "Excrétion de H⁺, rétention de HCO₃⁻."], ["Sécréter l'EPO", 1, "Contrôle de la production des globules rouges."], ["Activer la vitamine D", 1, ""], ["Régler la pression artérielle", 1, "Système rénine-angiotensine-aldostérone."], ["Sécréter l'insuline", 0, "Pancréas."]], e: "" },
{ id: "fo3", ch: "fonctions", q: "L'ammoniac et l'urée viennent :", o: [
  ["De la désamination des acides aminés", 1, "Le foie transforme l'ammoniac, toxique, en urée."], ["De la dégradation de l'hémoglobine", 0, "Bilirubine."], ["De la dégradation des acides nucléiques", 0, "Acide urique."], ["De la dégradation de la créatine", 0, "Créatinine."]], e: "" },
{ id: "fo4", ch: "fonctions", q: "L'acide urique est le produit de dégradation :", o: [
  ["Des acides nucléiques", 1, ""], ["De l'hémoglobine", 0, "Bilirubine."], ["Des acides aminés", 0, "Ammoniac et urée."], ["Du glycogène", 0, "Glucose."]], e: "" },
{ id: "fo5", ch: "fonctions", q: "Pour régler le pH du sang, le rein :", o: [
  ["Excrète des ions H⁺ et retient les ions HCO₃⁻", 1, ""], ["Retient des ions H⁺ et excrète les ions HCO₃⁻", 0, "L'effet serait acidifiant."], ["Excrète du CO₂", 0, "Rôle des poumons."], ["Retient l'urée", 0, ""]], e: "D'où une urine en général acide." },
{ id: "fo6", ch: "fonctions", q: "La rénine transforme :", o: [
  ["L'angiotensinogène en angiotensine I", 1, ""], ["L'angiotensine I en angiotensine II", 0, "Enzyme de conversion, surtout dans les poumons."], ["L'angiotensine II en aldostérone", 0, "L'angiotensine II stimule la sécrétion d'aldostérone."], ["La vitamine D en sa forme active", 0, ""]], e: "La rénine est une enzyme produite par le rein." },
{ id: "fo7", ch: "fonctions", q: "L'angiotensinogène est produit par :", o: [
  ["Le foie", 1, ""], ["Le rein", 0, "Rénine."], ["Les poumons", 0, "Enzyme de conversion."], ["La corticosurrénale", 0, "Aldostérone."]], e: "Foie, rein, poumons, corticosurrénale : quatre organes, quatre rôles." },
{ id: "fo8", ch: "fonctions", q: "L'angiotensine II :", o: [
  ["Provoque une vasoconstriction", 1, ""], ["Stimule la sécrétion d'aldostérone", 1, ""], ["Inhibe la sécrétion de rénine", 1, "Rétro-inhibition."], ["Fait baisser la pression artérielle", 0, "Elle l'élève."], ["Est une enzyme", 0, "C'est une hormone peptidique ; la rénine est une enzyme."]], e: "" },
{ id: "fo9", ch: "fonctions", q: "La sécrétion de rénine est stimulée par :", o: [
  ["Une baisse de la pression dans l'artère rénale", 1, ""], ["Le système nerveux sympathique", 1, ""], ["Une hausse de la pression artérielle", 0, "Elle la freine."], ["L'angiotensine II", 0, "Elle l'inhibe."], ["Une hausse de la glycémie", 0, "Elle stimule l'insuline."]], e: "" },
{ id: "fo10", ch: "fonctions", q: "Le but final du système rénine-angiotensine-aldostérone est :", o: [
  ["De relever le volume sanguin et la pression artérielle", 1, ""], ["De faire baisser la pression artérielle", 0, ""], ["D'augmenter la diurèse", 0, "L'eau est retenue avec le sodium."], ["De régler la glycémie", 0, ""]], e: "" },
{ id: "fo11", ch: "fonctions", q: "L'aldostérone :", o: [
  ["Est sécrétée par la corticosurrénale", 1, ""], ["Agit sur le tubule contourné distal", 1, ""], ["Augmente la réabsorption du sodium", 1, "L'eau suit : le volume sanguin et la pression augmentent."], ["Est stimulée par l'angiotensine II", 1, ""], ["Est produite par l'hypothalamus", 0, "ADH."]], e: "" },
{ id: "fo12", ch: "fonctions", q: "L'ADH est produite :", o: [
  ["Dans l'hypothalamus", 1, ""], ["Dans la neurohypophyse", 0, "Elle la stocke et la libère."], ["Dans la corticosurrénale", 0, "Aldostérone ; erreur des notes de cours."], ["Dans le rein", 0, "C'est son lieu d'action."]], e: "" },
{ id: "fo13", ch: "fonctions", q: "La sécrétion d'ADH augmente quand :", o: [
  ["L'osmolarité du plasma augmente", 1, "Sang trop concentré, déshydratation."], ["L'osmolarité du plasma diminue", 0, "Elle freine la sécrétion."], ["Le volume sanguin augmente", 0, "C'est la baisse du volume qui stimule."], ["La glycémie baisse", 0, ""]], e: "" },
{ id: "fo14", ch: "fonctions", q: "ADH et aldostérone :", o: [
  ["L'ADH fait réabsorber de l'eau", 1, ""], ["L'aldostérone fait réabsorber du sodium", 1, ""], ["L'ADH agit sur le tubule collecteur", 1, ""], ["Les deux viennent de la surrénale", 0, "L'ADH vient de l'hypothalamus."], ["Les deux font baisser la pression artérielle", 0, "Les deux la soutiennent."]], e: "ADH : l'eau. Aldostérone : le sodium." },
{ id: "fo15", ch: "fonctions", q: "L'érythropoïétine (EPO) :", o: [
  ["Stimule la production de globules rouges dans la moelle osseuse", 1, ""], ["Détruit les globules rouges âgés", 0, "Rate et foie."], ["Active la vitamine D", 0, ""], ["Transforme l'angiotensinogène", 0, "Rénine."]], e: "Sécrétée par le cortex rénal, surtout quand le sang manque d'oxygène." },
{ id: "fo16", ch: "fonctions", q: "La vitamine D active :", o: [
  ["Augmente l'absorption digestive du calcium", 1, ""], ["Favorise la fixation du calcium sur l'os", 1, ""], ["Permet la résorption osseuse en présence de parathormone", 1, ""], ["Doit sa dernière étape d'activation au rein", 1, ""], ["Fait baisser la calcémie", 0, "Elle l'élève."]], e: "" },
{ id: "fo17", ch: "fonctions", q: "Le rein participe à la régulation de la glycémie :", o: [
  ["En fabriquant du glucose à partir de la glutamine", 1, "Néoglucogenèse."], ["En sécrétant l'insuline", 0, "Pancréas."], ["En stockant du glucose sous forme de glycogène", 0, "Surtout le foie et le muscle."], ["En dégradant les acides gras en glucose", 0, "Les acides gras ne donnent pas de glucose."]], e: "" },

/* ---------------------------------------------------------------- miction */
{ id: "mi1", ch: "miction", q: "Composition de l'urine normale :", o: [
  ["95 % d'eau et 5 % de solutés", 1, ""], ["80 % d'eau et 20 % de solutés", 0, ""], ["50 % d'eau et 50 % de solutés", 0, ""], ["99 % d'eau et 1 % de protéines", 0, "Pas de protéines dans l'urine normale."]], e: "Soluté le plus abondant : l'urée." },
{ id: "mi2", ch: "miction", q: "Sont normalement présents dans l'urine :", o: [
  ["L'urée", 1, ""], ["La créatinine", 1, ""], ["L'acide urique", 1, ""], ["Le glucose", 0, "Totalement réabsorbé dans le tubule proximal."], ["L'hémoglobine", 0, "Présence anormale."]], e: "Aussi : l'eau, l'ammoniac et les ions (Na⁺, K⁺, Cl⁻)." },
{ id: "mi3", ch: "miction", q: "Sont anormaux dans l'urine :", o: [
  ["Les protéines", 1, "Trop grosses pour un filtre normal."], ["Les lipides", 1, "Jamais filtrés : leur présence est toujours pathologique."], ["Les globules rouges", 1, ""], ["Les ions Na⁺ et K⁺", 0, ""], ["L'urée", 0, ""]], e: "Aussi : glucose, hémoglobine, bilirubine, globules blancs." },
{ id: "mi4", ch: "miction", q: "Le pH de l'urine normale est compris entre :", o: [
  ["4,5 et 8", 1, "Plutôt acide ; varie avec l'alimentation."], ["7,2 et 7,7", 0, "pH du sperme."], ["7,35 et 7,45", 0, "pH du sang."], ["1 et 2", 0, "pH du suc gastrique."]], e: "" },
{ id: "mi5", ch: "miction", q: "Le reflux de l'urine vers les uretères est empêché par :", o: [
  ["Leur trajet oblique dans la paroi de la vessie, comprimé quand elle se remplit", 1, ""], ["Un sphincter volontaire à l'extrémité de chaque uretère", 0, "Il n'en existe pas."], ["Des valvules comme dans les veines", 0, ""], ["Le sphincter externe de l'urètre", 0, "Il retient l'urine dans la vessie."]], e: "" },
{ id: "mi6", ch: "miction", q: "Le risque principal d'un reflux vers les uretères est :", o: [
  ["Une infection du rein (pyélonéphrite)", 1, "Les bactéries remontent avec l'urine."], ["Une hyperglycémie", 0, ""], ["Une thrombose de la veine rénale", 0, ""], ["Une anémie immédiate", 0, ""]], e: "" },
{ id: "mi7", ch: "miction", q: "Pendant le remplissage, le réflexe sympathique (T11 à L3) :", o: [
  ["Relâche le détrusor et contracte le sphincter lisse", 1, ""], ["Contracte le détrusor et relâche le sphincter lisse", 0, "Réflexe parasympathique, pendant la miction."], ["Relâche le détrusor et le sphincter lisse", 0, ""], ["Contracte le détrusor et le sphincter lisse", 0, ""]], e: "" },
{ id: "mi8", ch: "miction", q: "Le sphincter externe de l'urètre :", o: [
  ["Est un muscle strié, commandé par un réflexe somatique sacré", 1, "S3 dans le cours."], ["Est un muscle lisse, commandé par le sympathique", 0, "Sphincter interne (lisse)."], ["Est commandé par une hormone", 0, ""], ["Est situé à l'entrée des uretères", 0, ""]], e: "C'est le sphincter que l'on apprend à contrôler." },
{ id: "mi9", ch: "miction", q: "Le réflexe de miction est déclenché quand la vessie contient environ :", o: [
  ["200 à 400 mL", 1, ""], ["20 à 40 mL", 0, ""], ["50 à 100 mL", 0, ""], ["1 000 à 1 500 mL", 0, ""]], e: "La pression sur la paroi augmente alors fortement et stimule les mécanorécepteurs." },
{ id: "mi10", ch: "miction", q: "Le réflexe parasympathique de la miction :", o: [
  ["Part des mécanorécepteurs de la paroi vésicale", 1, ""], ["A son centre dans la moelle sacrée (S2, S3)", 1, ""], ["Contracte le détrusor et relâche le sphincter lisse", 1, ""], ["Contracte le sphincter lisse", 0, "Réflexe sympathique du remplissage."], ["A son centre entre T11 et L3", 0, "Centre sympathique."]], e: "" },
{ id: "mi11", ch: "miction", q: "Le contrôle volontaire de la miction consiste :", o: [
  ["À l'autoriser ou à la refuser, par le sphincter externe et les muscles du plancher pelvien", 1, ""], ["À contracter volontairement le détrusor", 0, "Muscle lisse : involontaire."], ["À fermer volontairement le sphincter lisse", 0, "Muscle lisse : involontaire."], ["À commander les uretères", 0, ""]], e: "" },
{ id: "mi12", ch: "miction", q: "Le trigone vésical est délimité par :", o: [
  ["Les orifices des deux uretères et l'orifice interne de l'urètre", 1, ""], ["Les deux uretères et la prostate", 0, ""], ["Les trois couches de la paroi vésicale", 0, ""], ["Le sommet de la vessie et les deux uretères", 0, ""]], e: "Zone lisse et triangulaire, à la base de la vessie." },
{ id: "mi13", ch: "miction", q: "Interviennent aussi dans la miction :", o: [
  ["Le cortex cérébral", 1, ""], ["Le thalamus", 1, ""], ["L'hypothalamus", 1, ""], ["Le système limbique", 1, "D'où l'effet des émotions."], ["La médullosurrénale", 0, ""]], e: "" },

/* ---------------------------------------------------------------- appareil masculin */
{ id: "ma1", ch: "masculin", q: "Les conduits génitaux masculins :", o: [
  ["Transportent les spermatozoïdes", 1, ""], ["Les stockent", 1, "Épididyme et conduit déférent."], ["Contribuent à leur maturation", 1, "Épididyme."], ["Sécrètent la testostérone", 0, "Cellules de Leydig du testicule."], ["Produisent la partie liquide du sperme", 0, "Glandes sexuelles annexes."]], e: "Trois parties : gonades, conduits, glandes sexuelles annexes." },
{ id: "ma2", ch: "masculin", q: "La température du scrotum est :", o: [
  ["Inférieure de 2 à 3 °C à celle du corps", 1, ""], ["Égale à celle du corps", 0, "La spermatogenèse serait altérée."], ["Supérieure de 2 à 3 °C à celle du corps", 0, ""], ["Inférieure de 10 °C à celle du corps", 0, ""]], e: "La spermatogenèse est sensible à la chaleur." },
{ id: "ma3", ch: "masculin", q: "Au froid :", o: [
  ["Le dartos et le crémaster se contractent, les testicules remontent", 1, ""], ["Le dartos et le crémaster se relâchent, les testicules descendent", 0, "À la chaleur."], ["Seul le crémaster se relâche", 0, ""], ["Rien ne change", 0, ""]], e: "Dartos : muscle lisse du scrotum. Crémaster : muscle strié du cordon spermatique." },
{ id: "ma4", ch: "masculin", q: "La cryptorchidie est :", o: [
  ["L'absence de descente d'un ou des deux testicules dans le scrotum", 1, ""], ["Un épanchement de liquide autour du testicule", 0, "Hydrocèle."], ["Une dilatation des veines du cordon", 0, "Varicocèle."], ["Une infection de l'épididyme", 0, "Épididymite."]], e: "" },
{ id: "ma5", ch: "masculin", q: "La cryptorchidie :", o: [
  ["Touche environ 3 % des nouveau-nés à terme", 1, ""], ["Touche environ 30 % des prématurés", 1, "La descente a lieu au 7e mois de grossesse."], ["Se corrige seule dans environ 80 % des cas", 1, ""], ["Expose à la stérilité si elle persiste", 1, "Température trop élevée."], ["Est sans effet sur le risque de cancer", 0, "Le risque de cancer du testicule est augmenté."]], e: "" },
{ id: "ma6", ch: "masculin", q: "Les testicules descendent dans le scrotum :", o: [
  ["Par les canaux inguinaux, au cours du 7e mois de grossesse", 1, ""], ["Au moment de la puberté", 0, ""], ["À la 5e semaine de grossesse", 0, "Arrivée des cellules germinales."], ["Par le canal de l'urètre", 0, ""]], e: "Ils emportent un feuillet du péritoine : la tunique vaginale." },
{ id: "ma7", ch: "masculin", q: "La maturation des spermatozoïdes se termine :", o: [
  ["Dans l'épididyme", 1, "En 10 à 14 jours d'après le cours."], ["Dans les canalicules efférents", 0, "Réponse du corrigé qui circule : ils ne font que relier le rete testis à l'épididyme."], ["Dans les tubules séminifères", 0, "Lieu de leur formation."], ["Dans la prostate", 0, ""]], e: "" },
{ id: "ma8", ch: "masculin", q: "Trajet des spermatozoïdes, dans l'ordre :", o: [
  ["Rete testis, canalicules efférents, épididyme, conduit déférent, conduit éjaculateur, urètre", 1, ""], ["Épididyme, rete testis, canalicules efférents, conduit déférent, urètre", 0, ""], ["Canalicules efférents, rete testis, épididyme, urètre, conduit déférent", 0, ""], ["Rete testis, conduit déférent, épididyme, conduit éjaculateur, urètre", 0, "L'épididyme est avant le conduit déférent."]], e: "" },
{ id: "ma9", ch: "masculin", q: "Le conduit éjaculateur se forme par la réunion :", o: [
  ["Du conduit déférent et du conduit de la vésicule séminale", 1, ""], ["Des deux conduits déférents", 0, "Il existe un conduit éjaculateur de chaque côté."], ["De l'uretère et de l'urètre", 0, "Voies urinaires."], ["Du conduit déférent et du conduit bulbo-urétral", 0, ""]], e: "Il traverse la prostate et s'ouvre dans l'urètre prostatique." },
{ id: "ma10", ch: "masculin", q: "Parties de l'urètre masculin, dans l'ordre :", o: [
  ["Prostatique, membranacée, spongieuse", 1, ""], ["Membranacée, prostatique, spongieuse", 0, ""], ["Spongieuse, membranacée, prostatique", 0, "Ordre inverse, en partant du méat."], ["Prostatique, spongieuse, membranacée", 0, ""]], e: "La partie membranacée traverse le périnée ; elle manque dans le corrigé qui circule." },
{ id: "ma11", ch: "masculin", q: "Les vésicules séminales :", o: [
  ["Sécrètent un liquide alcalin", 1, "Il neutralise l'acidité de l'urètre et du vagin."], ["Fournissent du fructose aux spermatozoïdes", 1, "Source d'énergie."], ["Produisent environ 60 % du volume du sperme", 1, ""], ["Stockent les spermatozoïdes", 0, "Épididyme et conduit déférent."], ["Sécrètent la testostérone", 0, "Cellules de Leydig."]], e: "" },
{ id: "ma12", ch: "masculin", q: "La prostate :", o: [
  ["Sécrète un liquide laiteux, légèrement acide : environ 25 % du sperme", 1, ""], ["Sécrète un liquide alcalin riche en fructose : environ 60 % du sperme", 0, "Vésicules séminales."], ["Sécrète un mucus lubrifiant avant l'éjaculation", 0, "Glandes bulbo-urétrales."], ["Produit les spermatozoïdes", 0, "Testicules."]], e: "Taille d'une balle de golf : 4 × 3 × 2 cm, sous la vessie." },
{ id: "ma13", ch: "masculin", q: "Les glandes bulbo-urétrales (de Cowper) :", o: [
  ["Sécrètent, pendant l'excitation, un liquide alcalin et du mucus", 1, "Neutralisation de l'urètre et lubrification."], ["Sont situées au-dessus de la vessie", 0, "Sous la prostate, de part et d'autre de l'urètre membranacé."], ["Fournissent la plus grande partie du sperme", 0, "Vésicules séminales."], ["Sont endocrines", 0, "Exocrines."]], e: "" },
{ id: "ma14", ch: "masculin", q: "Le cordon spermatique contient :", o: [
  ["Le conduit déférent", 1, ""], ["L'artère testiculaire", 1, ""], ["Les veines testiculaires (plexus pampiniforme)", 1, "Leur dilatation est la varicocèle."], ["L'uretère", 0, ""], ["L'urètre", 0, ""]], e: "Aussi : des nerfs, des vaisseaux lymphatiques et le muscle crémaster." },
{ id: "ma15", ch: "masculin", q: "Le pénis est formé :", o: [
  ["De deux corps caverneux et d'un corps spongieux qui contient l'urètre", 1, ""], ["De deux corps spongieux et d'un corps caverneux", 0, "Inversion."], ["D'un os et de trois muscles", 0, ""], ["De trois corps caverneux", 0, ""]], e: "" },
{ id: "ma16", ch: "masculin", q: "L'érection :", o: [
  ["Est liée à la libération de monoxyde d'azote (NO)", 1, ""], ["Vient du relâchement du muscle lisse des artérioles", 1, "Le sang remplit les corps érectiles."], ["Est un réflexe parasympathique (S2 à S4)", 1, ""], ["Vient d'une vasoconstriction des artérioles", 0, "Vasodilatation."], ["Dépend de la LH", 0, ""]], e: "" },
{ id: "ma17", ch: "masculin", q: "Pendant l'éjaculation, le réflexe sympathique (L1, L2) :", o: [
  ["Ferme le sphincter lisse de l'urètre, à la base de la vessie", 1, "L'urine ne se mélange pas au sperme, le sperme ne remonte pas dans la vessie."], ["Ouvre le sphincter lisse de l'urètre", 0, ""], ["Relâche les artérioles du pénis", 0, "Parasympathique : érection."], ["Contracte les muscles du périnée", 0, "Réflexe somatique."]], e: "" },

/* ---------------------------------------------------------------- spermatogenèse */
{ id: "sp1", ch: "spermato", q: "Durée de la spermatogenèse :", o: [
  ["65 à 75 jours", 1, ""], ["24 à 48 heures", 0, ""], ["10 à 14 jours", 0, "Maturation dans l'épididyme."], ["28 jours", 0, "Cycle de reproduction de la femme."]], e: "De la puberté jusqu'au décès." },
{ id: "sp2", ch: "spermato", q: "Nombre de spermatozoïdes produits chaque jour, d'après le cours :", o: [
  ["Environ 300 millions", 1, ""], ["Environ 300 000", 0, ""], ["Environ 3 millions", 0, ""], ["Environ 30 milliards", 0, ""]], e: "" },
{ id: "sp3", ch: "spermato", q: "Les cellules de Leydig :", o: [
  ["Sont situées entre les tubules séminifères", 1, "Cellules interstitielles."], ["Sécrètent la testostérone", 1, ""], ["Sont stimulées par la LH", 1, ""], ["Forment la barrière hémato-testiculaire", 0, "Cellules de Sertoli."], ["Se transforment en spermatozoïdes", 0, "Cellules spermatogéniques."]], e: "" },
{ id: "sp4", ch: "spermato", q: "Les cellules de Sertoli :", o: [
  ["Soutiennent les cellules spermatogéniques", 1, ""], ["Forment la barrière hémato-testiculaire", 1, ""], ["Accompagnent la libération des spermatozoïdes", 1, ""], ["Sont stimulées par la FSH", 1, ""], ["Sécrètent la testostérone", 0, "Cellules de Leydig."]], e: "" },
{ id: "sp5", ch: "spermato", q: "La barrière hémato-testiculaire :", o: [
  ["Empêche le système immunitaire de réagir aux antigènes des spermatozoïdes", 1, ""], ["Empêche la testostérone d'atteindre les tubules", 0, "La testostérone est nécessaire à la spermatogenèse."], ["Refroidit le testicule", 0, "Rôle du scrotum et du cordon."], ["Filtre l'urine", 0, ""]], e: "" },
{ id: "sp6", ch: "spermato", q: "Ordre des cellules de la spermatogenèse :", o: [
  ["Spermatogonie, spermatocyte I, spermatocyte II, spermatide, spermatozoïde", 1, ""], ["Spermatocyte I, spermatogonie, spermatocyte II, spermatide, spermatozoïde", 0, ""], ["Spermatogonie, spermatide, spermatocyte I, spermatocyte II, spermatozoïde", 0, ""], ["Spermatogonie, spermatocyte II, spermatocyte I, spermatide, spermatozoïde", 0, ""]], e: "" },
{ id: "sp7", ch: "spermato", q: "Un spermatocyte I donne :", o: [
  ["Quatre spermatozoïdes", 1, ""], ["Un spermatozoïde", 0, "Un ovocyte I donne un seul gamète."], ["Deux spermatozoïdes", 0, "Deux spermatocytes II, après la première division."], ["Huit spermatozoïdes", 0, ""]], e: "" },
{ id: "sp8", ch: "spermato", q: "Sont haploïdes :", o: [
  ["Le spermatocyte II", 1, "23 chromosomes à deux chromatides."], ["La spermatide", 1, "23 chromosomes à une chromatide."], ["Le spermatozoïde", 1, ""], ["La spermatogonie", 0, "Diploïde : 46 chromosomes."], ["Le spermatocyte I", 0, "Diploïde : 46 chromosomes."]], e: "Le nombre de chromosomes est divisé par deux dès la première division de méiose." },
{ id: "sp9", ch: "spermato", q: "Le crossing-over (enjambement) a lieu :", o: [
  ["Dans le spermatocyte I, avant la première division de méiose", 1, "Échange entre chromosomes homologues."], ["Dans le spermatocyte II, avant la seconde division", 0, "Les homologues sont déjà séparés."], ["Dans la spermatide", 0, ""], ["Pendant la mitose des spermatogonies", 0, ""]], e: "Il rend chaque gamète différent." },
{ id: "sp10", ch: "spermato", q: "La seconde division de méiose sépare :", o: [
  ["Les chromatides de chaque chromosome", 1, ""], ["Les chromosomes homologues", 0, "Première division."], ["Le noyau et le cytoplasme", 0, ""], ["Les cellules de Sertoli et de Leydig", 0, ""]], e: "" },
{ id: "sp11", ch: "spermato", q: "Les spermatogonies de type A :", o: [
  ["Restent des cellules souches", 1, ""], ["Deviennent directement des spermatides", 0, ""], ["Sont haploïdes", 0, "Diploïdes."], ["Sécrètent l'inhibine", 0, "Cellules de Sertoli."]], e: "Type A : réserve. Type B : entre dans la spermatogenèse et devient spermatocyte I." },
{ id: "sp12", ch: "spermato", q: "Le spermatozoïde :", o: [
  ["Porte l'acrosome sur la tête", 1, "Enzymes qui aident à pénétrer l'ovocyte."], ["Contient ses mitochondries dans la pièce intermédiaire", 1, "Énergie du mouvement."], ["Avance grâce au flagelle", 1, ""], ["Contient 46 chromosomes", 0, "23."], ["Vit plusieurs mois dans les voies génitales féminines", 0, "48 à 72 h d'après le cours."]], e: "" },
{ id: "sp13", ch: "spermato", q: "Le sperme :", o: [
  ["A un volume moyen de 2,5 à 5 mL par éjaculat", 1, ""], ["Contient 50 à 150 millions de spermatozoïdes par mL", 1, ""], ["A un pH de 7,2 à 7,7", 1, "Légèrement alcalin."], ["Est fortement acide", 0, ""], ["Reste coagulé", 0, "Il se reliquéfie en une quinzaine de minutes."]], e: "" },
{ id: "sp14", ch: "spermato", q: "La testostérone est produite :", o: [
  ["Par les cellules de Leydig, sous l'effet de la LH", 1, ""], ["Par les cellules de Sertoli, sous l'effet de la FSH", 0, "La FSH stimule les cellules de Sertoli, qui ne sécrètent pas la testostérone."], ["Par la prostate, sous l'effet de la LH", 0, ""], ["Par l'adénohypophyse, sous l'effet de la GnRH", 0, "Elle sécrète la LH et la FSH."]], e: "" },
{ id: "sp15", ch: "spermato", q: "Avant la naissance :", o: [
  ["La testostérone favorise la descente des testicules", 1, ""], ["La dihydrotestostérone favorise la formation des organes génitaux externes", 1, ""], ["La testostérone fait muer la voix", 0, "À la puberté."], ["La spermatogenèse commence", 0, "À la puberté."], ["La FSH déclenche l'éjaculation", 0, ""]], e: "" },
{ id: "sp16", ch: "spermato", q: "À la puberté, la testostérone :", o: [
  ["Développe les caractères sexuels secondaires", 1, "Pilosité, voix, masse musculaire."], ["Augmente le volume des organes génitaux", 1, ""], ["Contribue aux étapes finales de la spermatogenèse", 1, ""], ["Bloque la spermatogenèse", 0, ""], ["Est remplacée par la progestérone", 0, ""]], e: "" },

/* ---------------------------------------------------------------- appareil féminin */
{ id: "fe1", ch: "feminin", q: "Couches de l'ovaire, de la surface vers la profondeur :", o: [
  ["Épithélium germinal, albuginée, cortex, médulla", 1, ""], ["Albuginée, épithélium germinal, médulla, cortex", 0, ""], ["Cortex, albuginée, épithélium germinal, médulla", 0, ""], ["Médulla, cortex, albuginée, épithélium germinal", 0, "Ordre inverse."]], e: "" },
{ id: "fe2", ch: "feminin", q: "Les follicules ovariques se trouvent :", o: [
  ["Dans le cortex de l'ovaire", 1, ""], ["Dans la médulla de l'ovaire", 0, "Vaisseaux, lymphatiques et nerfs."], ["Dans l'albuginée", 0, ""], ["Dans la trompe utérine", 0, ""]], e: "" },
{ id: "fe3", ch: "feminin", q: "Le corps jaune :", o: [
  ["Se forme à partir du follicule rompu", 1, ""], ["Sécrète la progestérone", 1, ""], ["Sécrète aussi des œstrogènes", 1, ""], ["Devient le corps blanc", 1, "Quand il dégénère."], ["Libère un ovocyte", 0, "L'ovulation a déjà eu lieu."]], e: "" },
{ id: "fe4", ch: "feminin", q: "L'infundibulum de la trompe utérine :", o: [
  ["Est son extrémité en entonnoir, bordée de franges, près de l'ovaire", 1, ""], ["Est sa partie la plus étroite, contre l'utérus", 0, "Isthme."], ["Est le lieu habituel de la fécondation", 0, "Ampoule."], ["S'ouvre dans le vagin", 0, "Il s'ouvre dans la cavité pelvienne."]], e: "Une frange est fixée à l'ovaire, les autres balaient sa surface." },
{ id: "fe5", ch: "feminin", q: "Une trompe utérine mesure environ :", o: [
  ["10 cm", 1, ""], ["4 cm", 0, "Longueur de l'épididyme."], ["25 cm", 0, ""], ["45 cm", 0, "Longueur du conduit déférent."]], e: "" },
{ id: "fe6", ch: "feminin", q: "L'utérus est :", o: [
  ["Le siège de l'implantation", 1, ""], ["Le siège du développement du fœtus", 1, ""], ["La source du flux menstruel", 1, ""], ["Un acteur de l'accouchement, par ses contractions", 1, ""], ["Le siège de l'ovulation", 0, "Ovaire."]], e: "Cinquième rôle : le trajet des spermatozoïdes vers les trompes. Signalé « partiel ++ »." },
{ id: "fe7", ch: "feminin", q: "Tuniques de l'utérus, de l'extérieur vers la cavité :", o: [
  ["Périmétrium, myomètre, endomètre", 1, ""], ["Endomètre, myomètre, périmétrium", 0, "Ordre inverse."], ["Myomètre, périmétrium, endomètre", 0, ""], ["Périmétrium, endomètre, myomètre", 0, ""]], e: "" },
{ id: "fe8", ch: "feminin", q: "La couche basale de l'endomètre :", o: [
  ["Est permanente et reconstitue la couche fonctionnelle après les règles", 1, ""], ["Est éliminée à chaque cycle", 0, "Couche fonctionnelle."], ["Est faite de muscle lisse", 0, "Myomètre."], ["Prolonge le péritoine", 0, "Périmétrium."]], e: "" },
{ id: "fe9", ch: "feminin", q: "Position habituelle de l'utérus :", o: [
  ["Antéversé, au-dessus de la vessie", 1, ""], ["Rétroversé, contre le rectum", 0, "Variante, pas la position habituelle."], ["Vertical, au-dessus du rectum", 0, ""], ["En avant de la vessie", 0, ""]], e: "" },
{ id: "fe10", ch: "feminin", q: "Ordre des artères de l'utérus :", o: [
  ["Utérine, arquées, radiales, artérioles droites et spiralées", 1, ""], ["Utérine, radiales, arquées, artérioles droites et spiralées", 0, ""], ["Arquées, utérine, artérioles spiralées, radiales", 0, ""], ["Utérine, artérioles spiralées, arquées, radiales", 0, ""]], e: "L'artère utérine naît de l'artère iliaque interne." },
{ id: "fe11", ch: "feminin", q: "Les artérioles spiralées irriguent :", o: [
  ["La couche fonctionnelle de l'endomètre", 1, "Leur constriction déclenche les règles."], ["La couche basale de l'endomètre", 0, "Artérioles droites."], ["Le myomètre", 0, "Artères arquées et radiales."], ["L'ovaire", 0, "Artère ovarienne."]], e: "" },
{ id: "fe12", ch: "feminin", q: "La vascularisation abondante de l'utérus permet :", o: [
  ["La croissance d'une nouvelle couche fonctionnelle", 1, ""], ["La nidation", 1, ""], ["La formation du placenta", 1, ""], ["La maturation de l'ovocyte", 0, "Ovaire."], ["La sécrétion de FSH", 0, "Adénohypophyse."]], e: "" },
{ id: "fe13", ch: "feminin", q: "La glaire cervicale :", o: [
  ["Est sécrétée par la muqueuse du col", 1, "20 à 60 mL par jour."], ["Devient plus fluide et plus alcaline à l'ovulation", 1, ""], ["Forme un bouchon en dehors de l'ovulation", 1, ""], ["Apporte de l'énergie aux spermatozoïdes", 1, ""], ["Empêche la capacitation", 0, "Elle la facilite."]], e: "" },
{ id: "fe14", ch: "feminin", q: "Pendant l'accouchement, le myomètre se contracte sous l'effet :", o: [
  ["De l'ocytocine", 1, ""], ["De la relaxine", 0, "Elle relâche le myomètre."], ["De la progestérone", 0, "Elle maintient l'endomètre."], ["De l'inhibine", 0, "Elle freine la FSH."]], e: "Myomètre : trois feuillets de myocytes lisses." },
{ id: "fe15", ch: "feminin", q: "Dimensions de l'utérus d'une femme nulligeste :", o: [
  ["7 cm de long, 5 cm de large, 2,5 cm d'épaisseur", 1, ""], ["12 cm de long, 7 cm de large, 3 cm d'épaisseur", 0, "Ordre de grandeur d'un rein."], ["4 cm de long, 3 cm de large, 2 cm d'épaisseur", 0, "Ordre de grandeur de la prostate."], ["15 cm de long, 10 cm de large, 5 cm d'épaisseur", 0, ""]], e: "Nulligeste : qui n'a jamais été enceinte. L'utérus s'atrophie après la ménopause." },

/* ---------------------------------------------------------------- ovogenèse */
{ id: "ov1", ch: "ovogenese", q: "L'ovogenèse commence :", o: [
  ["Avant la naissance", 1, "Les cellules germinales arrivent dans l'ovaire vers la 6e semaine."], ["À la puberté", 0, "Elle y reprend, elle n'y commence pas."], ["Au premier jour du cycle", 0, ""], ["À la fécondation", 0, "Elle s'y termine."]], e: "" },
{ id: "ov2", ch: "ovogenese", q: "À la naissance, les ovocytes I sont arrêtés :", o: [
  ["En prophase de la première division de méiose", 1, ""], ["En métaphase de la seconde division", 0, "Ovocyte II, jusqu'à la fécondation."], ["En mitose", 0, "Ovogonies, avant la naissance."], ["Après la fin de la méiose", 0, ""]], e: "" },
{ id: "ov3", ch: "ovogenese", q: "À la puberté, il reste environ :", o: [
  ["40 000 ovocytes I", 1, ""], ["400 ovocytes I", 0, "Nombre d'ovulations d'une vie génitale."], ["2 000 000 d'ovocytes I", 0, "Maximum à la naissance, par ovaire."], ["4 000 ovocytes I", 0, ""]], e: "Les autres ont disparu par atrésie." },
{ id: "ov4", ch: "ovogenese", q: "Nombre de follicules qui iront jusqu'à l'ovulation au cours de la vie :", o: [
  ["Environ 400", 1, "Un par cycle, de la puberté à la ménopause."], ["Environ 40", 0, ""], ["Environ 4 000", 0, ""], ["Environ 40 000", 0, "Nombre présent à la puberté."]], e: "" },
{ id: "ov5", ch: "ovogenese", q: "L'atrésie folliculaire est :", o: [
  ["La dégénérescence des follicules", 1, ""], ["La libération de l'ovocyte", 0, "Ovulation."], ["La formation du corps jaune", 0, ""], ["La fusion de deux noyaux", 0, "Fécondation."]], e: "" },
{ id: "ov6", ch: "ovogenese", q: "Stades du follicule, dans l'ordre :", o: [
  ["Primordial, primaire, secondaire, mûr", 1, ""], ["Primaire, primordial, secondaire, mûr", 0, ""], ["Mûr, secondaire, primaire, primordial", 0, "Ordre inverse."], ["Primordial, secondaire, primaire, mûr", 0, ""]], e: "Follicule mûr = follicule de De Graaf." },
{ id: "ov7", ch: "ovogenese", q: "La zone pellucide est :", o: [
  ["Une couche claire entre l'ovocyte I et les cellules de la granulosa", 1, "Elle apparaît dans le follicule primaire."], ["La couche externe du follicule", 0, "Thèque."], ["La cavité remplie de liquide", 0, "Antrum."], ["La cicatrice du corps jaune", 0, "Corps blanc."]], e: "" },
{ id: "ov8", ch: "ovogenese", q: "La première division de méiose de l'ovocyte I se termine :", o: [
  ["Juste avant l'ovulation", 1, "Elle donne un ovocyte II et le premier globule polaire."], ["Avant la naissance", 0, "Arrêt en prophase I."], ["À la fécondation", 0, "Fin de la seconde division."], ["À la ménopause", 0, ""]], e: "" },
{ id: "ov9", ch: "ovogenese", q: "La seconde division de méiose se termine :", o: [
  ["Seulement si un spermatozoïde pénètre l'ovocyte II", 1, "Elle donne l'ovule et le second globule polaire."], ["À chaque ovulation", 0, "L'ovocyte II est arrêté en métaphase II."], ["À la puberté", 0, ""], ["Dans le follicule primordial", 0, ""]], e: "" },
{ id: "ov10", ch: "ovogenese", q: "Un ovocyte I donne :", o: [
  ["Un seul gamète et des globules polaires", 1, "Le cytoplasme est partagé de façon inégale."], ["Quatre gamètes", 0, "Spermatocyte I."], ["Deux gamètes", 0, ""], ["Un corps jaune", 0, "Il vient du follicule, pas de l'ovocyte."]], e: "" },
{ id: "ov11", ch: "ovogenese", q: "La fécondation :", o: [
  ["A lieu normalement dans l'ampoule de la trompe", 1, ""], ["Est possible dans les 24 h qui suivent l'ovulation", 1, ""], ["Réunit deux noyaux haploïdes", 1, ""], ["A lieu normalement dans l'utérus", 0, "C'est le lieu de la nidation."], ["Donne une morula", 0, "Elle donne le zygote ; la morula vient après plusieurs divisions."]], e: "Elle peut aussi se produire dans la cavité pelvienne." },
{ id: "ov12", ch: "ovogenese", q: "La nidation est :", o: [
  ["L'implantation du blastocyste dans l'endomètre", 1, ""], ["La réunion des noyaux de l'ovule et du spermatozoïde", 0, "Fécondation."], ["Le trajet de l'œuf dans la trompe", 0, "Migration : elle précède la nidation."], ["La libération de l'ovocyte II", 0, "Ovulation."]], e: "" },
{ id: "ov13", ch: "ovogenese", q: "Ordre des stades après la fécondation :", o: [
  ["Zygote, segmentation, morula, blastocyste, implantation", 1, ""], ["Zygote, blastocyste, morula, implantation", 0, ""], ["Morula, zygote, blastocyste, implantation", 0, ""], ["Zygote, implantation, morula, blastocyste", 0, ""]], e: "" },
{ id: "ov14", ch: "ovogenese", q: "Chaque mois, l'ovogenèse reprend sous l'effet :", o: [
  ["De la FSH et de la LH", 1, "Gonadotrophines de l'adénohypophyse."], ["De la prolactine", 0, "Sécrétion de lait."], ["De l'ocytocine", 0, "Contractions utérines, éjection du lait."], ["De la testostérone", 0, ""]], e: "" },
{ id: "ov15", ch: "ovogenese", q: "En cas de grossesse, le corps jaune est maintenu par :", o: [
  ["L'hCG, sécrétée par l'embryon puis le placenta", 1, ""], ["La FSH", 0, "Croissance des follicules."], ["L'inhibine", 0, "Elle freine la FSH."], ["Les prostaglandines", 0, "Elles participent aux règles."]], e: "Sans grossesse, le corps jaune dégénère au bout de deux semaines environ." },
{ id: "ov16", ch: "ovogenese", q: "Sont diploïdes :", o: [
  ["L'ovogonie", 1, ""], ["L'ovocyte I", 1, ""], ["Le zygote", 1, "23 + 23 chromosomes."], ["L'ovocyte II", 0, "Haploïde."], ["Le globule polaire", 0, "Haploïde."]], e: "" },

/* ---------------------------------------------------------------- cycle */
{ id: "cy1", ch: "cycle", q: "Durée retenue par convention pour le cycle de reproduction :", o: [
  ["28 jours", 1, "En réalité, de 24 à 35 jours."], ["21 jours", 0, ""], ["14 jours", 0, "Durée de la phase postovulatoire."], ["35 jours", 0, "Limite haute."]], e: "" },
{ id: "cy2", ch: "cycle", q: "Le premier jour du cycle est :", o: [
  ["Le premier jour des règles", 1, ""], ["Le dernier jour des règles", 0, ""], ["Le jour de l'ovulation", 0, "J14 d'un cycle de 28 jours."], ["Le lendemain de l'ovulation", 0, ""]], e: "" },
{ id: "cy3", ch: "cycle", q: "Étapes du cycle, dans l'ordre :", o: [
  ["Phase menstruelle, phase préovulatoire, ovulation, phase postovulatoire", 1, ""], ["Phase préovulatoire, phase menstruelle, ovulation, phase postovulatoire", 0, ""], ["Phase menstruelle, ovulation, phase préovulatoire, phase postovulatoire", 0, ""], ["Ovulation, phase menstruelle, phase préovulatoire, phase postovulatoire", 0, ""]], e: "" },
{ id: "cy4", ch: "cycle", q: "La phase folliculaire du cycle ovarien réunit :", o: [
  ["La phase menstruelle et la phase préovulatoire", 1, ""], ["La phase préovulatoire et la phase postovulatoire", 0, ""], ["La phase postovulatoire seule", 0, "Phase lutéale."], ["L'ovulation et la phase postovulatoire", 0, ""]], e: "" },
{ id: "cy5", ch: "cycle", q: "Correspondances exactes :", o: [
  ["Phase préovulatoire et phase proliférative de l'endomètre", 1, ""], ["Phase postovulatoire et phase sécrétoire de l'endomètre", 1, ""], ["Phase postovulatoire et phase lutéale de l'ovaire", 1, ""], ["Phase préovulatoire et phase sécrétoire de l'endomètre", 0, "Proliférative."], ["Phase menstruelle et phase lutéale de l'ovaire", 0, "Folliculaire."]], e: "" },
{ id: "cy6", ch: "cycle", q: "La phase dont la durée varie le plus est :", o: [
  ["La phase préovulatoire", 1, "J6 à J13 dans un cycle de 28 jours."], ["La phase postovulatoire", 0, "Environ 14 jours."], ["L'ovulation", 0, ""], ["La phase menstruelle", 0, ""]], e: "Elle explique l'essentiel des différences de durée entre les cycles." },
{ id: "cy7", ch: "cycle", q: "Les règles sont déclenchées par :", o: [
  ["La chute de la progestérone et des œstrogènes", 1, ""], ["Le pic de LH", 0, "Ovulation."], ["La hausse de la progestérone", 0, "Elle maintient l'endomètre."], ["La sécrétion d'hCG", 0, "Elle signale une grossesse."]], e: "" },
{ id: "cy8", ch: "cycle", q: "Pendant les règles, les prostaglandines provoquent :", o: [
  ["La constriction des artérioles spiralées", 1, "Les cellules de la couche fonctionnelle, privées de sang, se détachent."], ["La dilatation des artérioles droites", 0, ""], ["La sécrétion de LH", 0, ""], ["La formation du corps jaune", 0, "LH."]], e: "" },
{ id: "cy9", ch: "cycle", q: "L'ovulation est déclenchée par :", o: [
  ["Un pic de LH, lui-même provoqué par le pic d'œstrogènes", 1, ""], ["Un pic de progestérone", 0, "La progestérone augmente après l'ovulation."], ["La chute des œstrogènes", 0, ""], ["L'inhibine", 0, "Elle freine la FSH."]], e: "Rétroactivation : à forte concentration, les œstrogènes stimulent la LH au lieu de la freiner." },
{ id: "cy10", ch: "cycle", q: "Épaisseur de l'endomètre :", o: [
  ["2 à 5 mm après les règles", 1, ""], ["4 à 10 mm à la fin de la phase préovulatoire", 1, ""], ["12 à 18 mm à la fin de la phase postovulatoire", 1, ""], ["12 à 18 mm au 5e jour du cycle", 0, "2 à 5 mm."], ["Constante pendant tout le cycle", 0, ""]], e: "" },
{ id: "cy11", ch: "cycle", q: "La progestérone :", o: [
  ["Est sécrétée surtout par le corps jaune", 1, ""], ["Prépare et maintient l'endomètre", 1, ""], ["Est à son maximum après l'ovulation", 1, ""], ["Déclenche l'ovulation", 0, "LH."], ["Est sécrétée par l'adénohypophyse", 0, "FSH et LH."]], e: "" },
{ id: "cy12", ch: "cycle", q: "L'inhibine :", o: [
  ["Inhibe la sécrétion de FSH et, à un moindre degré, de LH", 1, ""], ["Inhibe la sécrétion de progestérone", 0, ""], ["Relâche le myomètre", 0, "Relaxine."], ["Déclenche l'ovulation", 0, "LH."]], e: "" },
{ id: "cy13", ch: "cycle", q: "La relaxine :", o: [
  ["Relâche le myomètre et facilite l'implantation", 1, ""], ["Contracte le myomètre", 0, "Ocytocine."], ["Stimule la croissance des follicules", 0, "FSH."], ["Provoque la constriction des artérioles spiralées", 0, "Prostaglandines."]], e: "" },
{ id: "cy14", ch: "cycle", q: "Le cycle de reproduction comprend :", o: [
  ["Le cycle ovarien", 1, ""], ["Le cycle menstruel", 1, ""], ["Les changements hormonaux qui les régissent", 1, ""], ["Les changements cycliques des seins et du col de l'utérus", 1, ""], ["Le cycle de la spermatogenèse", 0, "Chez l'homme, production continue."]], e: "" },
{ id: "cy15", ch: "cycle", q: "Le follicule dominant :", o: [
  ["Sécrète des œstrogènes et de l'inhibine qui freinent la FSH", 1, "Les autres follicules, privés de FSH, dégénèrent."], ["Dépasse 20 mm de diamètre à maturité", 1, ""], ["Contient l'ovocyte qui sera libéré", 1, ""], ["Se forme après l'ovulation", 0, "C'est le corps jaune."], ["Sécrète la LH", 0, "Adénohypophyse."]], e: "" },
{ id: "cy16", ch: "cycle", q: "En l'absence de fécondation, à la fin du cycle :", o: [
  ["Le corps jaune dégénère, les hormones ovariennes chutent, la FSH et la LH remontent", 1, "Un nouveau cycle commence."], ["Le corps jaune est maintenu par l'hCG", 0, "En cas de grossesse."], ["La progestérone atteint son maximum", 0, "Vers le milieu de la phase postovulatoire."], ["La LH déclenche une seconde ovulation", 0, ""]], e: "" },
{ id: "cy17", ch: "cycle", q: "Le flux menstruel :", o: [
  ["Représente 50 à 150 mL", 1, ""], ["Contient du sang, du liquide tissulaire, du mucus et des cellules épithéliales", 1, ""], ["Vient de la couche fonctionnelle de l'endomètre", 1, ""], ["Vient de la couche basale de l'endomètre", 0, "Elle est permanente."], ["Dure 14 jours", 0, "Environ 5 jours."]], e: "" }
];
})();
