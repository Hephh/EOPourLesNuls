/* Hématologie (P1) : chapitres, QCM et cas cliniques du TD de synthèse (programme du contrôle continu : toutes les
   synthèses, et les cas cliniques à partir de la plasmaphérèse).
   Chargé par outils/hematologie.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   qcm : { id, ch, q, o: [[proposition, bonne (1/0), pourquoi]], e: explication }.
   cas : { id, ch, t: titre, sc: situation, qs: [{ q, d: déclencheur, r: réponse attendue, k: mots-clés, o, e, m: moyen mnémotechnique }] }.
   Une seule bonne proposition : « choix unique » ; plusieurs : « QCM ». Les id ne changent jamais (progression). */
window.HEMATO = {
id: "hematologie",
titre: "Hématologie",
chapitres: {
  plasma: "Le plasma sanguin",
  proprietes: "Propriétés et usages du plasma",
  plasmapherese: "La plasmaphérèse",
  hematopoiese: "L'hématopoïèse",
  "globule-rouge": "Le globule rouge",
  anemies: "Anémies et transfusion",
  dons: "Produits sanguins et don du sang",
  leucocytes: "Leucocytes et immunité",
  hemostase: "Plaquettes et hémostase",
  organes: "Organes hématopoïétiques et clinique"
},
// noms courts (filtres)
courts: { plasma: "Plasma", proprietes: "Propriétés", plasmapherese: "Plasmaphérèse", hematopoiese: "Hématopoïèse", "globule-rouge": "Globule rouge", anemies: "Anémies, transfusion", dons: "Produits, don", leucocytes: "Leucocytes", hemostase: "Hémostase", organes: "Organes" },
// cas cliniques au programme : à partir de la plasmaphérèse
ccCas: ["plasmapherese", "hematopoiese", "globule-rouge", "anemies", "dons", "leucocytes", "hemostase", "organes"]
};

(function () {
"use strict";
const H = window.HEMATO;

/* ------------------------------------------------------------------ QCM */
H.qcm = [
/* ---- plasma ---- */
{ id: "pl1", ch: "plasma", q: "Le sérum correspond à :", o: [
  ["Du plasma débarrassé du fibrinogène", 1, ""], ["Du plasma débarrassé de l'albumine", 0, "L'albumine reste présente dans le sérum."],
  ["Du sang total prélevé sur anticoagulant", 0, "C'est ce qui donne du plasma."], ["Du plasma riche en fibrinogène", 0, "Le fibrinogène a été converti en fibrine."]],
  e: "Sérum = liquide obtenu après coagulation, sans anticoagulant : le fibrinogène a été consommé." },
{ id: "pl2", ch: "plasma", q: "À propos du plasma :", o: [
  ["Il représente environ 55 % du sang", 1, ""], ["Il contient tous les facteurs de coagulation, dont le fibrinogène", 1, ""],
  ["Il est composé de 90 à 92 % d'eau", 1, ""], ["Il s'obtient sans anticoagulant", 0, "Le plasma se recueille sur EDTA, héparine ou citrate."], ["Il contient les globules rouges", 0, "Le plasma est acellulaire."]],
  e: "Plasma : partie liquide, acellulaire, du sang non coagulé. Éléments figurés : 45 %." },
{ id: "pl3", ch: "plasma", q: "Le bilan de coagulation (TP/TCA) est prélevé sur :", o: [
  ["Un tube avec anticoagulant, en général citraté", 1, ""], ["Un tube sec", 0, "Le sang y coagule : les facteurs sont consommés."],
  ["Un tube sans additif, centrifugé immédiatement", 0, ""], ["Un tube de sérum", 0, "Le sérum n'a plus de fibrinogène."]],
  e: "Les facteurs de coagulation doivent rester intacts : plasma, donc anticoagulant. Mémoire : C comme Citrate, Coagulation." },
{ id: "pl4", ch: "plasma", q: "À propos de l'albumine :", o: [
  ["Elle est synthétisée par le foie", 1, ""], ["Sa concentration normale est de 35 à 50 g/L", 1, ""],
  ["Elle assure la pression oncotique", 1, ""], ["Elle transporte la bilirubine non conjuguée", 1, ""], ["Elle est produite par les plasmocytes", 0, "Les plasmocytes produisent les immunoglobulines."]],
  e: "Albumine : protéine majeure du plasma, elle retient l'eau dans les vaisseaux et transporte hormones, calcium, médicaments." },
{ id: "pl5", ch: "plasma", q: "Dans une hypoalbuminémie (< 35 g/L), des œdèmes apparaissent car :", o: [
  ["La pression oncotique baisse et l'eau fuit vers le secteur interstitiel", 1, ""], ["L'osmolarité plasmatique augmente", 0, ""],
  ["Le sang coagule dans les capillaires", 0, ""], ["Le volume globulaire augmente", 0, ""]],
  e: "Moins d'albumine = moins de pression oncotique = l'eau n'est plus retenue dans les vaisseaux." },
{ id: "pl6", ch: "plasma", q: "Parmi ces protéines, lesquelles sont des alpha-globulines ?", o: [
  ["L'haptoglobine", 1, ""], ["La céruloplasmine", 1, ""], ["L'alpha-1-antitrypsine", 1, ""], ["La transferrine", 0, "C'est une bêta-globuline."], ["Les immunoglobulines", 0, "Ce sont des gamma-globulines."]],
  e: "Alpha : protéines de l'inflammation et transporteurs. Bêta : transferrine, LDL, complément. Gamma : immunoglobulines." },
{ id: "pl7", ch: "plasma", q: "Un « pic » étroit et élevé dans la zone gamma de l'électrophorèse évoque d'abord :", o: [
  ["Un myélome multiple", 1, ""], ["Une infection virale banale", 0, "L'infection donne une augmentation polyclonale, en nappe."],
  ["Une carence en albumine", 0, ""], ["Une hypertriglycéridémie", 0, ""]],
  e: "Pic étroit = monoclonal = prolifération tumorale de plasmocytes. Augmentation en nappe = polyclonale = infection ou maladie auto-immune." },
{ id: "pl8", ch: "plasma", q: "Le fibrinogène :", o: [
  ["Est le facteur I de la coagulation", 1, ""], ["Est synthétisé par le foie", 1, ""], ["A une concentration normale de 2 à 4 g/L", 1, ""],
  ["Augmente dans l'inflammation", 1, ""], ["Est présent dans le sérum", 0, "Il a été transformé en fibrine."]],
  e: "Son déficit expose à un risque hémorragique majeur." },
{ id: "pl9", ch: "plasma", q: "La créatinine provient du métabolisme :", o: [
  ["Musculaire", 1, ""], ["Des protéines", 0, "C'est l'urée."], ["De l'hème", 0, "C'est la bilirubine."], ["Des lipides", 0, ""]],
  e: "Créatinine = déchet musculaire, excellent marqueur de la fonction rénale. Urée = protéines ; bilirubine = hème." },
{ id: "pl10", ch: "plasma", q: "Sur quel liquide réalise-t-on habituellement l'ionogramme, la glycémie et la créatinine ?", o: [
  ["Le sérum", 1, ""], ["Le plasma citraté", 0, "Il sert aux tests de coagulation."], ["Le sang total", 0, ""], ["Le liquide interstitiel", 0, ""]],
  e: "Biochimie : sérum. Hémostase : plasma." },
/* ---- propriétés et usages du plasma ---- */
{ id: "pr1", ch: "proprietes", q: "À propos de l'aspect du plasma :", o: [
  ["Physiologiquement, il est jaune paille à cause de la bilirubine", 1, ""], ["Lactescent : hypertriglycéridémie majeure", 1, ""],
  ["Rosé : hémolyse", 1, ""], ["Très jaune (ictérique) : excès de bilirubine", 1, ""], ["Lactescent : excès de bilirubine", 0, "Laiteux = triglycérides."]],
  e: "Jaune paille = normal ; très jaune = bilirubine ; laiteux = triglycérides ; rosé = globules rouges détruits." },
{ id: "pr2", ch: "proprietes", q: "Le volume plasmatique d'un adulte de 70 kg est d'environ :", o: [
  ["3 à 3,5 litres", 1, ""], ["1 litre", 0, ""], ["5 à 6 litres", 0, "C'est plutôt le volume sanguin total."], ["10 litres", 0, ""]],
  e: "Le plasma représente environ 55 % du sang." },
{ id: "pr3", ch: "proprietes", q: "La pression oncotique du plasma :", o: [
  ["Vaut environ 25 mmHg", 1, ""], ["Est due uniquement aux protéines", 1, ""], ["Dépend à 80 % de l'albumine", 1, ""],
  ["Dépend surtout du sodium", 0, "Le sodium détermine l'osmolarité, pas la pression oncotique."], ["Retient l'eau dans les vaisseaux", 1, ""]],
  e: "Onco = protéines. Osmolarité = surtout sodium." },
{ id: "pr4", ch: "proprietes", q: "Valeurs physiologiques du plasma :", o: [
  ["pH entre 7,35 et 7,45", 1, ""], ["Osmolarité entre 280 et 295 mOsm/L", 1, ""], ["Viscosité de 1,5 à 2 fois celle de l'eau", 1, ""],
  ["Osmolarité entre 150 et 200 mOsm/L", 0, ""], ["pH entre 6,9 et 7,1", 0, ""]],
  e: "Une hyperviscosité (myélome, Waldenström) donne des troubles visuels et neurologiques." },
{ id: "pr5", ch: "proprietes", q: "L'osmolarité plasmatique est principalement déterminée par :", o: [
  ["Le sodium et ses anions d'accompagnement", 1, ""], ["L'albumine", 0, "Elle détermine la pression oncotique."], ["Les globules rouges", 0, ""], ["Le fibrinogène", 0, ""]],
  e: "Sodium + chlorure et bicarbonate, puis glucose et urée." },
{ id: "pr6", ch: "proprietes", q: "Fonctions du plasma :", o: [
  ["Transport", 1, ""], ["Thermorégulation", 1, ""], ["Défense immunitaire", 1, ""], ["Hémostase et coagulation", 1, ""], ["Production des globules rouges", 0, "C'est le rôle de la moelle osseuse."]],
  e: "S'ajoute l'équilibre hydro-électrolytique et le pH." },
{ id: "pr7", ch: "proprietes", q: "Associer un organe à ses marqueurs. Quelles associations sont exactes ?", o: [
  ["Rein : urée, créatinine, ionogramme", 1, ""], ["Pancréas : lipase, amylase", 1, ""], ["Cœur : troponine, BNP", 1, ""],
  ["Foie : transaminases, bilirubine, albumine, TP/INR", 1, ""], ["Statut nutritionnel : CRP, VS", 0, "Ce sont des marqueurs d'inflammation ; la nutrition : albumine, pré-albumine."]],
  e: "CRP, VS et procalcitonine explorent l'inflammation et l'infection." },
{ id: "pr8", ch: "proprietes", q: "Le plasma frais congelé (PFC) est congelé rapidement afin de :", o: [
  ["Préserver les facteurs de coagulation labiles (V et VIII)", 1, ""], ["Détruire les virus", 0, ""], ["Augmenter sa teneur en albumine", 0, ""], ["Éviter la coagulation par le calcium", 0, ""]],
  e: "Les facteurs V et VIII sont fragiles (labiles)." },
{ id: "pr9", ch: "proprietes", q: "Le PFC est indiqué dans :", o: [
  ["Les hémorragies massives", 1, ""], ["La CIVD", 1, ""], ["L'insuffisance hépatique sévère", 1, ""], ["Le surdosage en AVK (d'après le cours)", 1, ""], ["Le simple remplissage vasculaire", 0, "Ce n'est pas un produit de remplissage."]],
  e: "Voir « À vérifier » : en pratique, l'hémorragie grave sous AVK relève d'abord du PPSB." },
{ id: "pr10", ch: "proprietes", q: "Parmi les fractions plasmatiques purifiées :", o: [
  ["L'albumine sert lors d'une ponction d'ascite volumineuse", 1, ""], ["Les IgIV traitent certaines maladies auto-immunes (Guillain-Barré, PTI)", 1, ""],
  ["Les concentrés de facteurs VIII ou IX traitent l'hémophilie", 1, ""], ["Les IgIV corrigent l'anémie", 0, ""], ["L'albumine apporte les facteurs de coagulation", 0, ""]],
  e: "Le plasma peut être administré entier (PFC) ou fractionné." },
/* ---- plasmaphérèse ---- */
{ id: "ph1", ch: "plasmapherese", q: "La plasmaphérèse thérapeutique consiste à :", o: [
  ["Prélever le sang, en retirer le plasma et réinjecter les cellules avec un liquide de substitution", 1, ""], ["Retirer uniquement les globules rouges", 0, ""],
  ["Transfuser du plasma sans rien retirer", 0, ""], ["Filtrer l'urée et la créatinine", 0, "C'est la dialyse."]],
  e: "Épuration extracorporelle : on retire le plasma, on garde les cellules." },
{ id: "ph2", ch: "plasmapherese", q: "Quels éléments sont conservés puis réinjectés ?", o: [
  ["Les globules rouges", 1, ""], ["Les globules blancs", 1, ""], ["Les plaquettes", 1, ""], ["Le plasma", 0, "C'est ce qui est retiré et remplacé."], ["Les auto-anticorps", 0, "Ils sont éliminés avec le plasma."]],
  e: "Seul le plasma est retiré." },
{ id: "ph3", ch: "plasmapherese", q: "But de la plasmaphérèse :", o: [
  ["Éliminer rapidement des anticorps nocifs", 1, ""], ["Éliminer des protéines anormales", 1, ""], ["Augmenter le nombre de globules rouges", 0, ""], ["Stimuler la moelle osseuse", 0, ""]],
  e: "Le plasma emporte les anticorps et les protéines pathogènes." },
{ id: "ph4", ch: "plasmapherese", q: "Le plasma retiré est remplacé par :", o: [
  ["Du plasma de donneurs", 1, ""], ["Un substitut de plasma artificiel", 1, ""], ["Un concentré de globules rouges", 0, ""], ["Rien : le volume n'est pas compensé", 0, ""]],
  e: "Le volume retiré est toujours compensé." },
{ id: "ph5", ch: "plasmapherese", q: "Indications majeures de la plasmaphérèse :", o: [
  ["Syndrome de Guillain-Barré", 1, ""], ["Myasthénie grave", 1, ""], ["Poussée sévère de sclérose en plaques résistante aux corticoïdes", 1, ""],
  ["Hypercholestérolémie familiale réfractaire", 1, ""], ["Anémie par carence en fer", 0, "On corrige la carence, on n'épure pas le sang."]],
  e: "Guillain-Barré, Myasthénie, Sclérose en plaques, Hypercholestérolémie : « Guillain Mange Sans Huile »." },
{ id: "ph6", ch: "plasmapherese", q: "Dans le syndrome de Guillain-Barré, les auto-anticorps s'attaquent à :", o: [
  ["La gaine de myéline des nerfs périphériques", 1, ""], ["Les récepteurs de l'acétylcholine", 0, "C'est la myasthénie."], ["Les globules rouges", 0, ""], ["Les plaquettes", 0, ""]],
  e: "La plasmaphérèse réduit la gravité et la durée des symptômes." },
{ id: "ph7", ch: "plasmapherese", q: "Dans la myasthénie grave, la plasmaphérèse vise à :", o: [
  ["Retirer les anticorps qui bloquent les récepteurs de l'acétylcholine", 1, ""], ["Régénérer la gaine de myéline", 0, ""], ["Abaisser le LDL-cholestérol", 0, ""], ["Augmenter l'acétylcholine sanguine", 0, ""]],
  e: "Utilisée en urgence lors des crises aiguës. Cible : jonction neuromusculaire." },
{ id: "ph8", ch: "plasmapherese", q: "Dans la sclérose en plaques, la plasmaphérèse est proposée :", o: [
  ["En seconde intention, dans une poussée sévère qui ne répond pas aux corticoïdes", 1, ""], ["En première intention, avant les corticoïdes", 0, ""], ["À vie, chaque semaine", 0, ""], ["Uniquement en dehors des poussées", 0, ""]],
  e: "Les corticoïdes restent le traitement de référence des poussées." },
{ id: "ph9", ch: "plasmapherese", q: "Dans l'hypercholestérolémie familiale réfractaire, le traitement cible :", o: [
  ["Le LDL-cholestérol", 1, ""], ["L'albumine", 0, ""], ["Le fibrinogène", 0, ""], ["Les immunoglobulines", 0, ""]],
  e: "Utilisée lorsque les hypolipémiants sont insuffisants." },
/* ---- hématopoïèse ---- */
{ id: "he1", ch: "hematopoiese", q: "À propos de l'hématopoïèse :", o: [
  ["C'est la formation des cellules sanguines", 1, ""], ["Elle siège dans le foie et la rate chez le fœtus", 1, ""], ["La moelle osseuse en devient le site exclusif à la naissance", 1, ""], ["Elle se poursuit dans tous les os de l'adulte", 0, "Chez l'adulte, elle se limite à certains os."], ["Elle a lieu dans les muscles", 0, ""]],
  e: "Chez l'adulte : bassin, sternum, vertèbres (le reste devient moelle jaune)." },
{ id: "he2", ch: "hematopoiese", q: "Chez l'adulte, une moelle active se prélève dans :", o: [
  ["Le bassin", 1, ""], ["Le sternum", 1, ""], ["Les vertèbres", 1, ""], ["La diaphyse du tibia", 0, "Moelle jaune graisseuse chez l'adulte."], ["La rate", 0, ""]],
  e: "Dans le cas clinique, la réponse attendue cite le bassin et le sternum." },
{ id: "he3", ch: "hematopoiese", q: "Propriétés des cellules souches hématopoïétiques (CSH) :", o: [
  ["Auto-renouvellement", 1, ""], ["Multipotence", 1, ""], ["Absence totale de division", 0, ""], ["Production exclusive de lymphocytes", 0, "C'est le rôle de la lignée lymphoïde."]],
  e: "Auto-renouvellement : se multiplier sans vieillir. Multipotence : donner toutes les cellules du sang." },
{ id: "he4", ch: "hematopoiese", q: "La lignée lymphoïde donne :", o: [
  ["Uniquement les lymphocytes", 1, ""], ["Les globules rouges", 0, ""], ["Les plaquettes", 0, ""], ["Les polynucléaires neutrophiles", 0, "Lignée myéloïde."]],
  e: "Myéloïde : globules rouges, plaquettes et la plupart des globules blancs." },
{ id: "he5", ch: "hematopoiese", q: "Régulation des CSH : réponses exactes", o: [
  ["Elles logent dans des niches de la moelle", 1, ""], ["L'EPO stimule les globules rouges", 1, ""], ["La TPO stimule les plaquettes", 1, ""], ["La TPO stimule les globules rouges", 0, ""], ["Elles fonctionnent seules, sans environnement", 0, ""]],
  e: "E comme Érythrocytes, T comme Thrombocytes." },
{ id: "he6", ch: "hematopoiese", q: "L'autogreffe :", o: [
  ["Utilise les cellules du patient lui-même", 1, ""], ["Suit une chimiothérapie massive", 1, ""], ["A un effet GvL important", 0, "L'effet GvL suppose les cellules d'un donneur."], ["Nécessite un donneur compatible HLA", 0, ""]],
  e: "Auto = soi-même. C'est une greffe de sauvetage de la moelle." },
{ id: "he7", ch: "hematopoiese", q: "L'allogreffe :", o: [
  ["Utilise les cellules d'un donneur compatible HLA", 1, ""], ["Remplace la moelle malade", 1, ""], ["Offre un effet GvL contre les cellules tumorales restantes", 1, ""], ["Réinjecte les cellules du patient prélevées avant la chimiothérapie", 0, "C'est l'autogreffe."]],
  e: "Allo = un autre. GvL : le greffon attaque la leucémie." },
{ id: "he8", ch: "hematopoiese", q: "Sources possibles de CSH :", o: [
  ["La moelle osseuse", 1, ""], ["Le sang périphérique, après stimulation", 1, ""], ["Le sang de cordon ombilical", 1, ""], ["Le sérum", 0, ""], ["Le plasma congelé", 0, ""]],
  e: "Le sang de cordon est très riche en cellules souches." },
/* ---- globule rouge ---- */
{ id: "gr1", ch: "globule-rouge", q: "À propos du globule rouge :", o: [
  ["C'est un disque biconcave", 1, ""], ["Il est anucléé et sans mitochondries", 1, ""], ["Sa durée de vie est d'environ 120 jours", 1, ""], ["Il peut se diviser", 0, "Cellule terminale sans noyau."], ["Il synthétise de nouvelles protéines", 0, "Sans noyau, il ne peut pas se réparer."]],
  e: "Sa forme biconcave le rend flexible et maximise la surface d'échange." },
{ id: "gr2", ch: "globule-rouge", q: "Pourquoi le globule rouge ne consomme-t-il pas l'oxygène qu'il transporte ?", o: [
  ["Il n'a pas de mitochondries et produit son énergie par glycolyse anaérobie", 1, ""], ["Il contient trop de fer", 0, ""], ["Il n'a pas d'hémoglobine", 0, ""], ["Il est trop petit", 0, ""]],
  e: "Avantage majeur : il livre tout l'oxygène aux tissus." },
{ id: "gr3", ch: "globule-rouge", q: "L'hémoglobine :", o: [
  ["Remplit environ un tiers du globule rouge", 1, ""], ["Est formée de quatre chaînes de globine", 1, ""], ["Porte un hème contenant du fer ferreux (Fe²⁺)", 1, ""], ["Fixe l'oxygène grâce au fer ferrique (Fe³⁺)", 0, "Le fer ferrique ne fixe plus l'oxygène."], ["Est dépourvue de fer", 0, ""]],
  e: "Fe²⁺ = ferreux, fixe l'oxygène. Fe³⁺ = ferrique, méthémoglobine." },
{ id: "gr4", ch: "globule-rouge", q: "L'hémoglobine fœtale (HbF) :", o: [
  ["Est α2γ2", 1, ""], ["A une affinité plus forte pour l'oxygène que l'HbA", 1, ""], ["Est majoritaire chez l'adulte", 0, "L'adulte a surtout de l'HbA (α2β2)."], ["Est α2β2", 0, "C'est l'HbA."]],
  e: "Elle « capte » l'oxygène maternel à travers le placenta." },
{ id: "gr5", ch: "globule-rouge", q: "La carboxyhémoglobine :", o: [
  ["Se forme lors d'une intoxication au monoxyde de carbone", 1, ""], ["Résulte d'une affinité du CO environ 200 fois supérieure à celle de l'oxygène", 1, ""], ["Contient du fer ferrique", 0, "C'est la méthémoglobine."], ["Est une maladie génétique", 0, ""]],
  e: "Dyshémoglobines : méthémoglobine (Fe³⁺) et carboxyhémoglobine (CO)." },
{ id: "gr6", ch: "globule-rouge", q: "La drépanocytose :", o: [
  ["Est une anomalie qualitative de l'hémoglobine", 1, ""], ["Est due à l'HbS", 1, ""], ["Déforme le globule rouge en faucille en cas de manque d'oxygène", 1, ""], ["Est un défaut de production d'une chaîne de globine", 0, "C'est la thalassémie."]],
  e: "Drépanocytose = Défaut (qualité). Thalassémie = manque (quantité)." },
{ id: "gr7", ch: "globule-rouge", q: "Les thalassémies :", o: [
  ["Sont des anomalies quantitatives", 1, ""], ["Correspondent à un défaut de fabrication d'une chaîne de globine", 1, ""], ["Entraînent une anémie sévère", 1, ""], ["Sont dues à l'HbS", 0, ""]],
  e: "Exemple : bêta-thalassémie." },
{ id: "gr8", ch: "globule-rouge", q: "L'érythropoïétine (EPO) :", o: [
  ["Est sécrétée par les reins", 1, ""], ["Est libérée en réponse à l'hypoxie", 1, ""], ["Stimule la moelle osseuse", 1, ""], ["Est sécrétée par la rate", 0, ""], ["Freine la production de globules rouges", 0, ""]],
  e: "Boucle : hypoxie → rein → EPO → moelle → globules rouges." },
{ id: "gr9", ch: "globule-rouge", q: "À propos du fer :", o: [
  ["Il forme l'hème", 1, ""], ["Le fer héminique (animal) est mieux absorbé que le fer végétal", 1, ""], ["La vitamine C favorise son absorption", 1, ""], ["Le thé la bloque par ses tannins", 1, ""], ["La ferritine le transporte dans le sang", 0, "La ferritine stocke ; la transferrine transporte."]],
  e: "Ferritine = réserves. Transferrine = transport." },
{ id: "gr10", ch: "globule-rouge", q: "La vitamine B12 :", o: [
  ["Se trouve exclusivement dans les produits animaux", 1, ""], ["Protège le système nerveux", 1, ""], ["Nécessite un estomac sain pour être absorbée", 1, ""], ["Se trouve surtout dans les légumes verts", 0, "C'est la vitamine B9 (folates)."]],
  e: "Son manque donne de gros globules rouges immatures et des troubles neurologiques." },
{ id: "gr11", ch: "globule-rouge", q: "La vitamine B9 (folates) :", o: [
  ["Se trouve surtout dans les légumes verts", 1, ""], ["Assiste la B12 dans la division de l'ADN", 1, ""], ["Ses besoins augmentent pendant la grossesse", 1, ""], ["N'existe que dans les produits animaux", 0, "C'est la B12."]],
  e: "Folates = Feuilles." },
{ id: "gr12", ch: "globule-rouge", q: "La thérapie génique CRISPR-Cas9 des hémoglobinopathies :", o: [
  ["S'applique aux cellules souches hématopoïétiques", 1, ""], ["Peut désactiver le gène BCL11A", 1, ""], ["Réactive la production d'HbF", 1, ""], ["S'applique aux globules rouges matures", 0, "Ils n'ont pas de noyau."]],
  e: "L'HbF compense le défaut d'HbA." },
/* ---- anémies et transfusion ---- */
{ id: "an1", ch: "anemies", q: "La destruction physiologique des globules rouges :", o: [
  ["A lieu surtout dans la rate", 1, ""], ["Est assurée par les macrophages", 1, ""], ["Se fait après environ 120 jours", 1, ""], ["Se fait dans les reins", 0, ""], ["A lieu uniquement dans le sang circulant", 0, ""]],
  e: "La rate est le « cimetière » des globules rouges." },
{ id: "an2", ch: "anemies", q: "Le devenir de l'hème :", o: [
  ["Il devient de la bilirubine non conjuguée, toxique et liposoluble", 1, ""], ["La bilirubine non conjuguée est transportée par l'albumine jusqu'au foie", 1, ""], ["Le foie la rend soluble (bilirubine conjuguée)", 1, ""], ["Elle est éliminée directement par le rein sous forme non conjuguée", 0, ""], ["Le fer est perdu", 0, "Il est recyclé : ferritine, transferrine."]],
  e: "Elle est ensuite excrétée dans la bile." },
{ id: "an3", ch: "anemies", q: "Une bilirubine non conjuguée élevée, avec jaunissement des yeux et de la peau, traduit :", o: [
  ["Un ictère, souvent lié à une hémolyse", 1, ""], ["Une hypertriglycéridémie", 0, ""], ["Une carence en fer", 0, ""], ["Un excès d'albumine", 0, ""]],
  e: "L'ictère est le signe d'alerte d'une hémolyse pathologique." },
{ id: "an4", ch: "anemies", q: "L'anémie se définit par :", o: [
  ["Une baisse du taux d'hémoglobine", 1, ""], ["Une baisse du nombre de plaquettes", 0, "C'est la thrombopénie."], ["Une augmentation des leucocytes", 0, ""], ["Une hausse de la viscosité", 0, ""]],
  e: "Signes : fatigue, pâleur, essoufflement, tachycardie, vertiges, céphalées." },
{ id: "an5", ch: "anemies", q: "Parmi ces causes d'anémie, lesquelles sont centrales (production) ?", o: [
  ["La carence en fer", 1, ""], ["La carence en vitamine B12", 1, ""], ["La carence en folates (B9)", 1, ""], ["Une hémorragie aiguë", 0, "Périphérique : perte."], ["Une hémolyse auto-immune", 0, "Périphérique : destruction."]],
  e: "Centrale : la moelle manque de matières premières. Périphérique : perte ou destruction." },
{ id: "an6", ch: "anemies", q: "Une anémie ferriprive chez un homme de 60 ans doit faire rechercher en priorité :", o: [
  ["Un saignement chronique, souvent digestif", 1, ""], ["Une carence en vitamine B12", 0, ""], ["Une drépanocytose", 0, ""], ["Une intoxication au CO", 0, ""]],
  e: "Drapeau rouge : ulcère, cancer digestif." },
{ id: "an7", ch: "anemies", q: "Le système ABO :", o: [
  ["Les anticorps anti-A et anti-B sont naturels", 1, ""], ["Ce sont surtout des IgM", 1, ""], ["Le groupe AB n'a pas d'anticorps anti-A ni anti-B", 1, ""], ["Le groupe O possède l'antigène A", 0, "O : aucun antigène A ni B."]],
  e: "Une erreur ABO entraîne une destruction immédiate des globules rouges." },
{ id: "an8", ch: "anemies", q: "Transfusion de globules rouges (CGR) :", o: [
  ["Le donneur universel est de groupe O", 1, ""], ["Le receveur universel est de groupe AB", 1, ""], ["Un patient Rh− doit recevoir du Rh−", 1, ""], ["Le donneur universel est de groupe AB", 0, "Vrai pour le plasma."]],
  e: "Les anticorps du receveur ne doivent pas attaquer les globules rouges du donneur." },
{ id: "an9", ch: "anemies", q: "Transfusion de plasma (PFC) :", o: [
  ["Le donneur universel est de groupe AB", 1, ""], ["Le receveur universel est de groupe O", 1, ""], ["Le donneur universel est de groupe O", 0, "Vrai pour les globules rouges."], ["La règle est la même que pour les globules rouges", 0, "Elle est inversée."]],
  e: "Ce sont les anticorps du donneur qui ne doivent pas attaquer les globules rouges du receveur." },
{ id: "an10", ch: "anemies", q: "Sécurité transfusionnelle : sont obligatoires", o: [
  ["Deux déterminations du groupe sanguin", 1, ""], ["Une RAI de moins de 3 jours", 1, ""], ["Une ordonnance", 1, ""], ["Un test de compatibilité ultime au laboratoire", 1, ""], ["Une ponction de moelle osseuse", 0, ""]],
  e: "RAI : recherche d'anticorps irréguliers. À vérifier : le contrôle ultime se fait en présence du patient, le cross-match au laboratoire." },
{ id: "an11", ch: "anemies", q: "Allo-immunisation fœto-maternelle classique :", o: [
  ["Mère Rh− et fœtus Rh+", 1, ""], ["Mère Rh+ et fœtus Rh−", 0, ""], ["Mère O et fœtus O", 0, ""], ["Père Rh− et mère Rh+", 0, ""]],
  e: "La mère fabrique des anticorps anti-D." },
{ id: "an12", ch: "anemies", q: "Pourquoi le premier enfant est-il généralement épargné ?", o: [
  ["La réponse immunitaire est lente et les premiers anticorps (IgM) sont trop gros pour passer le placenta", 1, ""], ["La mère n'a pas d'anticorps naturels anti-A", 0, ""], ["Le fœtus est Rh−", 0, ""], ["Le placenta ne laisse passer aucune protéine", 0, "Les IgG passent."]],
  e: "Aux grossesses suivantes, les IgG passent le placenta : G comme Grossesse." },
{ id: "an13", ch: "anemies", q: "Conséquences possibles de la maladie hémolytique du fœtus :", o: [
  ["Anémie sévère", 1, ""], ["Hépatosplénomégalie", 1, ""], ["Ictère nucléaire", 1, ""], ["Anasarque fœto-placentaire", 1, ""], ["Polyglobulie maternelle", 0, ""]],
  e: "Le foie et la rate du fœtus fabriquent des globules rouges en urgence." },
{ id: "an14", ch: "anemies", q: "Prévention de l'allo-immunisation : l'injection d'anti-D se fait", o: [
  ["Vers 28 semaines", 1, ""], ["Après l'accouchement d'un enfant Rh+, dans les 72 heures", 1, ""], ["Après un saignement pendant la grossesse", 1, ""], ["Uniquement après le troisième enfant", 0, ""]],
  e: "Elle détruit les globules rouges fœtaux avant que la mère ne s'immunise." },
/* ---- produits sanguins et don ---- */
{ id: "dn1", ch: "dons", q: "Le concentré de globules rouges (CGR) :", o: [
  ["Contient surtout des globules rouges (hématocrite 60 à 70 %)", 1, ""], ["Augmente la capacité de transport en oxygène", 1, ""], ["Est indiqué en cas d'hémorragie aiguë ou d'anémie symptomatique", 1, ""], ["Apporte tous les facteurs de coagulation", 0, "C'est le PFC."]],
  e: "Stratégie restrictive : le seuil est souvent Hb < 7 g/dL chez un patient stable." },
{ id: "dn2", ch: "dons", q: "Le seuil habituel de transfusion de globules rouges chez un patient stable est :", o: [
  ["Hb < 7 g/dL", 1, ""], ["Hb < 12 g/dL", 0, ""], ["Hb < 10 g/dL", 0, "Pas chez un patient stable, d'après le cours."], ["Plaquettes < 150 G/L", 0, "Seuil de thrombopénie, pas de CGR."]],
  e: "On transfuse selon la tolérance clinique, pas seulement le chiffre." },
{ id: "dn3", ch: "dons", q: "Le concentré plaquettaire (CP) est indiqué :", o: [
  ["En cas de thrombopénie", 1, ""], ["En cas de thrombopathie", 1, ""], ["À titre prophylactique si plaquettes < 10 G/L", 1, ""], ["Pour apporter les facteurs de coagulation", 0, "C'est le PFC."]],
  e: "Thrombopénie = manque ; thrombopathie = plaquettes qui fonctionnent mal." },
{ id: "dn4", ch: "dons", q: "Le plasma frais congelé (PFC) :", o: [
  ["Contient tous les facteurs de coagulation", 1, ""], ["Est indiqué dans les hémorragies massives et la CIVD", 1, ""], ["N'est pas un produit de remplissage volémique", 1, ""], ["Remplace un concentré de globules rouges", 0, ""]],
  e: "On transfuse le composant dont le patient a besoin." },
{ id: "dn5", ch: "dons", q: "Le sang artificiel à base d'hémoglobine purifiée (HBOC) :", o: [
  ["L'hémoglobine libre est toxique pour les reins", 1, ""], ["Elle piège le monoxyde d'azote (NO)", 1, ""], ["Elle provoque une vasoconstriction et une hypertension", 1, ""], ["Un produit est approuvé pour un usage courant", 0, "Aucun à ce jour."]],
  e: "Bilan : échec pour le moment." },
{ id: "dn6", ch: "dons", q: "Piliers éthiques du don de sang en France :", o: [
  ["Bénévolat", 1, ""], ["Anonymat", 1, ""], ["Volontariat", 1, ""], ["Non-profit", 1, ""], ["Rémunération", 0, "Elle conduirait à cacher des risques."]],
  e: "Quatre piliers : Bénévolat, Anonymat, Volontariat, Non-profit." },
{ id: "dn7", ch: "dons", q: "Critères de base du don de sang total :", o: [
  ["18 à 70 ans", 1, ""], ["Poids d'au moins 50 kg", 1, ""], ["6 dons par an maximum pour les hommes", 1, ""], ["4 dons par an maximum pour les femmes", 1, ""], ["Deux semaines entre deux dons", 0, "Huit semaines au minimum."]],
  e: "Mémoire : 6, 4, 8 (hommes 6, femmes 4, 8 semaines)." },
{ id: "dn8", ch: "dons", q: "Contre-indications définitives au don (protection du receveur) :", o: [
  ["Antécédent personnel de transfusion ou de greffe", 1, ""], ["Hormones de croissance avant 1989", 1, ""], ["Séjour prolongé au Royaume-Uni entre 1980 et 1996", 1, ""], ["Tatouage de moins de 4 mois", 0, "Temporaire."], ["Soin dentaire récent", 0, "Temporaire : 7 jours."]],
  e: "Principe de précaution (Creutzfeldt-Jakob)." },
{ id: "dn9", ch: "dons", q: "Durées d'inaptitude temporaire :", o: [
  ["Tatouage, piercing : 4 mois", 1, ""], ["Infection ou antibiotiques : 2 semaines", 1, ""], ["Soins dentaires invasifs : 7 jours", 1, ""], ["Tatouage : 7 jours", 0, "4 mois."], ["Soin dentaire : 4 mois", 0, "7 jours."]],
  e: "T4, I2, D7 : Tatouage 4 mois, Infection 2 semaines, Dents 7 jours. À vérifier : 2 mois seulement après un tatouage ou un piercing depuis septembre 2025." },
{ id: "dn10", ch: "dons", q: "La qualification biologique d'une poche comprend :", o: [
  ["Le groupe ABO et le phénotype Rhésus", 1, ""], ["La recherche d'anticorps irréguliers (RAI)", 1, ""], ["Le dépistage d'agents infectieux", 1, ""], ["Le dépistage génomique viral par PCR (DGV)", 1, ""], ["Un myélogramme", 0, ""]],
  e: "Le DGV raccourcit la fenêtre sérologique." },
{ id: "dn11", ch: "dons", q: "Le DGV par PCR permet surtout :", o: [
  ["De réduire la fenêtre sérologique", 1, ""], ["De typer le groupe sanguin", 0, ""], ["D'éviter les réactions allergiques", 0, ""], ["De compter les plaquettes", 0, ""]],
  e: "Fenêtre sérologique : le donneur est infecté et contagieux, mais sans anticorps détectables." },
/* ---- leucocytes ---- */
{ id: "le1", ch: "leucocytes", q: "Le polynucléaire neutrophile :", o: [
  ["Est le plus abondant des leucocytes (40 à 75 %)", 1, ""], ["Phagocyte les bactéries", 1, ""], ["Augmente en cas d'infection bactérienne aiguë", 1, ""], ["Est surtout impliqué dans l'allergie immédiate", 0, "Rôle du basophile (IgE)."], ["Forme le pus", 1, "Le pus contient des neutrophiles morts."]],
  e: "Durée de vie très courte ; explosion respiratoire nécessitant du fer." },
{ id: "le2", ch: "leucocytes", q: "Le polynucléaire éosinophile :", o: [
  ["A un noyau en lunettes et des granules roses", 1, ""], ["Défend contre les parasites", 1, ""], ["Régule l'allergie", 1, ""], ["Représente 40 à 75 % des leucocytes", 0, "1 à 6 %."]],
  e: "Son augmentation évoque une allergie (asthme, eczéma) ou une parasitose." },
{ id: "le3", ch: "leucocytes", q: "Le polynucléaire basophile :", o: [
  ["Est très rare (< 1 %)", 1, ""], ["Contient de l'histamine et de l'héparine", 1, ""], ["Intervient dans l'hypersensibilité immédiate (type I)", 1, ""], ["Est la cellule la plus abondante du sang", 0, ""]],
  e: "Activé par les IgE et un allergène, il dégranule." },
{ id: "le4", ch: "leucocytes", q: "Le monocyte :", o: [
  ["Représente 2 à 10 % des leucocytes", 1, ""], ["Est la plus grande cellule du sang", 1, ""], ["Devient macrophage dans les tissus", 1, ""], ["Agit comme cellule présentatrice d'antigène", 1, ""], ["Produit les anticorps", 0, "C'est le plasmocyte."]],
  e: "Il nettoie, induit l'inflammation et présente les antigènes." },
{ id: "le5", ch: "leucocytes", q: "Le lymphocyte B :", o: [
  ["Assure l'immunité humorale", 1, ""], ["Se transforme en plasmocyte sécréteur d'anticorps", 1, ""], ["Se transforme en lymphocyte B mémoire", 1, ""], ["Tue directement les cellules infectées", 0, "C'est le CD8+."]],
  e: "Il reconnaît l'antigène par son BCR." },
{ id: "le6", ch: "leucocytes", q: "Le lymphocyte T CD4+ :", o: [
  ["Reconnaît l'antigène présenté sur le CMH de type II", 1, ""], ["Est le chef d'orchestre de la réponse immunitaire", 1, ""], ["Est la cible du VIH", 1, ""], ["Tue directement les cellules cancéreuses", 0, "Il n'a pas de rôle tueur."]],
  e: "Il active B, CD8+ et macrophages par des cytokines." },
{ id: "le7", ch: "leucocytes", q: "Le lymphocyte T CD8+ :", o: [
  ["Reconnaît les cellules par le CMH de type I", 1, ""], ["Détruit les cellules infectées ou cancéreuses", 1, ""], ["Déclenche l'apoptose (perforines, granzymes)", 1, ""], ["Reconnaît l'antigène sur le CMH de type II", 0, "C'est le CD4+."]],
  e: "Mémoire : 4 × 2 = 8 ; 8 × 1 = 8 (CD4 – CMH II ; CD8 – CMH I)." },
{ id: "le8", ch: "leucocytes", q: "Les cellules NK :", o: [
  ["Appartiennent à l'immunité innée", 1, ""], ["Détruisent les cellules qui ont perdu leur CMH de type I", 1, ""], ["Fabriquent des anticorps", 0, ""], ["Ont besoin du CMH de type II", 0, ""]],
  e: "Elles repèrent la stratégie d'échappement des virus et des cancers." },
{ id: "le9", ch: "leucocytes", q: "Immunonutrition :", o: [
  ["La vitamine D freine l'auto-immunité", 1, ""], ["La vitamine C protège les leucocytes du stress oxydatif", 1, ""], ["Les oméga-3 donnent des résolvines", 1, ""], ["L'acide arachidonique (oméga-6) est un précurseur de l'inflammation", 1, ""], ["Les oméga-3 augmentent l'inflammation", 0, "Ils produisent des molécules peu inflammatoires."]],
  e: "Oméga-3 utilisés en clinique dans les MICI." },
/* ---- hémostase ---- */
{ id: "hm1", ch: "hemostase", q: "Les plaquettes :", o: [
  ["Sont des fragments de mégacaryocytes", 1, ""], ["N'ont pas de noyau", 1, ""], ["Vivent 8 à 10 jours", 1, ""], ["Vivent environ 120 jours", 0, "C'est le globule rouge."], ["Sont produites par le foie", 0, "Elles viennent de la moelle ; le foie fabrique la TPO."]],
  e: "Normale : 150 à 400 G/L (150 000 à 400 000/mm³)." },
{ id: "hm2", ch: "hemostase", q: "La thrombopoïétine (TPO) :", o: [
  ["Stimule la production des plaquettes", 1, ""], ["Est principalement synthétisée par le foie", 1, ""], ["Stimule les globules rouges", 0, "C'est l'EPO."], ["Est sécrétée par la rate", 0, ""]],
  e: "T comme Thrombocytes." },
{ id: "hm3", ch: "hemostase", q: "Facteurs dépendants de la vitamine K :", o: [
  ["II", 1, ""], ["VII", 1, ""], ["IX", 1, ""], ["X", 1, ""], ["VIII", 0, "Facteur labile, non dépendant de la vitamine K."]],
  e: "« 1972 » : 10, 9, 7, 2." },
{ id: "hm4", ch: "hemostase", q: "Hémostase primaire : ordre des étapes", o: [
  ["Adhésion, activation, agrégation", 1, ""], ["Agrégation, activation, adhésion", 0, ""], ["Activation, adhésion, agrégation", 0, ""], ["Coagulation, adhésion, agrégation", 0, "La coagulation est l'hémostase secondaire."]],
  e: "Les trois A : Adhésion, Activation, Agrégation." },
{ id: "hm5", ch: "hemostase", q: "L'adhésion plaquettaire fait intervenir :", o: [
  ["Le facteur de von Willebrand", 1, ""], ["Le récepteur GP Ib", 1, ""], ["Le collagène sous-endothélial", 1, ""], ["Le récepteur GP IIb/IIIa", 0, "C'est l'agrégation."]],
  e: "vWF : pont entre le collagène et GP Ib." },
{ id: "hm6", ch: "hemostase", q: "L'agrégation plaquettaire fait intervenir :", o: [
  ["Le récepteur GP IIb/IIIa", 1, ""], ["Le fibrinogène", 1, ""], ["Le récepteur GP Ib", 0, "C'est l'adhésion."], ["La thrombopoïétine", 0, ""]],
  e: "Le fibrinogène forme un pont entre les plaquettes." },
{ id: "hm7", ch: "hemostase", q: "L'activation plaquettaire libère ou synthétise :", o: [
  ["Le thromboxane A2", 1, ""], ["L'ADP", 1, ""], ["L'EPO", 0, ""], ["La plasmine", 0, "Elle participe à la fibrinolyse."]],
  e: "Le thromboxane A2 et l'ADP recrutent d'autres plaquettes." },
{ id: "hm8", ch: "hemostase", q: "La thrombine :", o: [
  ["Transforme le fibrinogène en fibrine", 1, ""], ["Est le but de la cascade de coagulation", 1, ""], ["Dissout le caillot", 0, "C'est la plasmine."], ["Est une plaquette activée", 0, ""]],
  e: "La fibrine insoluble forme le filet qui stabilise le caillot." },
{ id: "hm9", ch: "hemostase", q: "La fibrinolyse :", o: [
  ["Fait intervenir la plasmine", 1, ""], ["Produit des D-dimères", 1, ""], ["Est déclenchée par le t-PA", 1, ""], ["Forme le clou plaquettaire", 0, "C'est l'hémostase primaire."]],
  e: "Plasminogène → plasmine → dégradation de la fibrine (PDF, D-dimères)." },
{ id: "hm10", ch: "hemostase", q: "Un patient arrive avec un mollet chaud, rouge, gonflé. Le dosage utile est :", o: [
  ["Les D-dimères", 1, ""], ["La CRP seule", 0, ""], ["La TPO", 0, ""], ["La ferritine", 0, ""]],
  e: "Suspicion de thrombose veineuse profonde : D-dimères." },
/* ---- organes et clinique ---- */
{ id: "or1", ch: "organes", q: "La moelle osseuse de l'adulte :", o: [
  ["Moelle rouge dans les os plats et courts et les extrémités des os longs", 1, ""], ["Produit toutes les lignées sanguines", 1, ""], ["Lieu de maturation des lymphocytes B", 1, ""], ["Le reste devient de la moelle jaune (graisseuse)", 1, ""], ["Maturation exclusive des lymphocytes T", 0, "Les T naissent dans la moelle mais mûrissent ailleurs."]],
  e: "Les B y apprennent la tolérance du « soi »." },
{ id: "or2", ch: "organes", q: "La rate :", o: [
  ["Se situe dans l'hypocondre gauche, derrière les 9e à 11e côtes", 1, ""], ["Est impalpable à l'état sain", 1, ""], ["Stocke environ un tiers des plaquettes", 1, ""], ["Se situe dans l'hypocondre droit", 0, "C'est le foie."]],
  e: "Elle descend à l'inspiration avec le diaphragme." },
{ id: "or3", ch: "organes", q: "Pulpe rouge et pulpe blanche de la rate :", o: [
  ["Pulpe rouge : filtration et destruction des vieux globules rouges", 1, ""], ["Pulpe blanche : zone immunitaire", 1, ""], ["Pulpe blanche : protège contre les bactéries encapsulées (pneumocoque)", 1, ""], ["Pulpe rouge : zone immunitaire principale", 0, "C'est la pulpe blanche."]],
  e: "Rouge = globules Rouges ; Blanche = globules Blancs." },
{ id: "or4", ch: "organes", q: "Ligaments de la rate :", o: [
  ["Phréno-splénique", 1, ""], ["Gastro-splénique", 1, ""], ["Spléno-rénal", 1, ""], ["Phrénico-colique gauche", 1, ""], ["Hépato-splénique", 0, "Il n'est pas cité."]],
  e: "Le phrénico-colique gauche sert d'« étagère » à la rate." },
{ id: "or5", ch: "organes", q: "Une rate palpable sous les côtes à l'inspiration :", o: [
  ["Est une splénomégalie", 1, ""], ["Contre-indique absolument toute manipulation locale", 1, ""], ["Expose à une rupture et à un choc hémorragique", 1, ""], ["Est normale chez l'adulte", 0, ""]],
  e: "Drapeau rouge en cabinet." },
{ id: "or6", ch: "organes", q: "Une douleur, chaleur, rougeur et gonflement d'un mollet évoque :", o: [
  ["Une thrombose veineuse profonde : urgence médicale", 1, ""], ["Une rate augmentée de volume", 0, ""], ["Une anémie ferriprive", 0, ""], ["Une intoxication au CO", 0, ""]],
  e: "Risque d'embolie pulmonaire : redirection immédiate vers les urgences." },
{ id: "or7", ch: "organes", q: "Signes d'alerte d'un défaut de coagulation :", o: [
  ["Hématomes disproportionnés", 1, ""], ["Épistaxis répétées", 1, ""], ["Ménorragies", 1, ""], ["Coupures qui ne s'arrêtent pas de saigner", 1, ""], ["Mollet chaud et rouge", 0, "Signe de thrombose, donc excès de coagulation."]],
  e: "Saigner trop = défaut ; caillot = excès." },
{ id: "or8", ch: "organes", q: "Médicaments et risque d'hématome :", o: [
  ["Les antiplaquettaires (aspirine, Plavix) : risque modéré", 1, ""], ["Les anticoagulants (AVK, AOD) : risque significatif", 1, ""], ["Sous anticoagulant, les techniques de thrust sont déconseillées", 1, ""], ["Sous AVK, le massage profond appuyé est recommandé", 0, ""]],
  e: "Sous anticoagulant : techniques douces." }
];

})();
