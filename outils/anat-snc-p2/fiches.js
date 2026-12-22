/* Anatomie du SNC (P2, M. Tibessart) : fiches. Un chapitre = des blocs { id, t: titre, h: texte (HTML), s: planches de
   schemas.js, n: notes, an: annales liées (annales.js), large: figure sous le texte }. Notes : [type, texte], type = memo
   (mnémotechnique), piege, verif (à vérifier : écart entre le cours et les manuels), corr (corrigé : erreur du cours ou des
   notes), hors (hors cours). Sources : cours de motricité, de sensibilité et de vascularisation cérébrale, schémas à légender
   et leur corrigé, sujet d'entraînement. La version du cours reste celle à restituer à l'examen.
   Les id ne changent jamais (progression). H.chiffres : valeurs à connaître { ch, q, r }.
   H.marques : passages tombés au sujet d'entraînement [bloc, texte repéré, annale] ; « liste: » = toute la liste qui contient le texte. */
(function () {
"use strict";
const H = window.ANATSNC2;
if (!H) return;
const tab = (tetes, lignes, c) => `<div class="tdefil"><table class="stack${tetes.length === 2 ? " t2" : ""}${c ? " " + c : ""}"><thead><tr>${tetes.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x, i) => `<td data-l="${tetes[i]}"><span>${x}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const ol = (l) => `<ol class="etapes">${l.map((x) => `<li>${x}</li>`).join("")}</ol>`;
const flux = (l) => `<ol class="fluxh">${l.map(([a, b]) => `<li><b>${a}</b>${b ? `<span>${b}</span>` : ""}</li>`).join("")}</ol>`;

H.fiches = {
/* ============================================================== moelle */
moelle: { resume: "Le métamère (racines, ganglion, nerf spinal), la substance grise et la substance blanche, puis la place de chaque faisceau dans les cordons.", blocs: [
  { id: "me-metamere", t: "Le métamère médullaire", s: ["metamere"], an: ["s1q1"],
    h: `<p>Un <b>métamère</b> = un segment de moelle et la paire de nerfs spinaux qui lui correspond.</p>`
      + tab(["Élément", "Description"], [
        ["<b>Racine dorsale</b> (postérieure)", "Sensitive : fibres afférentes ; porte le <b>ganglion spinal</b>, qui contient les corps cellulaires des neurones sensitifs."],
        ["<b>Racine ventrale</b> (antérieure)", "Motrice : axones des motoneurones alpha de la corne antérieure."],
        ["<b>Nerf spinal</b>", "Réunion des deux racines : nerf <b>mixte</b> ; il se divise en branches antérieure et postérieure."],
        ["<b>Substance grise</b>", "Centrale, en H : cornes antérieures, postérieures, commissure grise autour du canal de l'épendyme."],
        ["<b>Substance blanche</b>", "Périphérique, en cordons : postérieur, latéral, antérieur."],
        ["<b>Sillons</b>", "Sillon médian postérieur en arrière ; sillon (fissure) médian antérieur en avant, en face de la commissure blanche antérieure."]]),
    n: [["memo", "La sensibilité entre par l'arrière (racine dorsale), la commande motrice sort par l'avant (racine ventrale)."]] },
  { id: "me-coupe", t: "Substance grise et substance blanche", s: ["moelle-h"],
    h: ul(["<b>Substance grise</b> centrale, en forme de <b>H</b> : <b>corne antérieure</b> (motrice : motoneurones alpha), <b>corne postérieure</b> (sensitive), <b>corne latérale</b> (végétative), commissure grise autour du <b>canal de l'épendyme</b>.",
      "<b>Substance blanche</b> périphérique, en <b>cordons</b> : <b>postérieur</b> (entre le sillon médian postérieur et la corne postérieure), <b>latéral</b> (entre les deux cornes), <b>antérieur</b> (entre la fissure médiane antérieure et la corne antérieure).",
      "Repères : <b>sillon médian postérieur</b>, prolongé par la cloison névroglique (septum médian postérieur) ; <b>fissure médiane antérieure</b> ; <b>commissure blanche antérieure</b>, où passent les fibres qui croisent la ligne médiane."]),
    n: [["verif", "Sur le schéma du cours, la flèche « corne latérale » se termine dans la substance blanche ; la corne latérale est une saillie de la substance grise, présente seulement de T1 à L2 (centres orthosympathiques)."],
      ["memo", "La moelle est le cerveau à l'envers : gris au centre, blanc autour."]] },
  { id: "me-faisceaux", t: "Les faisceaux dans les cordons", s: ["faisceaux"],
    h: tab(["Cordon", "Faisceaux ascendants (sensitifs)", "Faisceaux descendants (moteurs)"], [
        ["<b>Postérieur</b>", "Gracile (de Goll), en dedans ; cunéiforme (de Burdach), en dehors : voie lemniscale", "Aucun"],
        ["<b>Latéral</b>", "Spino-cérébelleux dorsal (direct) et ventral (croisé), en périphérie ; spino-thalamique latéral", "Cortico-spinal latéral (pyramidal croisé), rubro-spinal, réticulo-spinal latéral"],
        ["<b>Antérieur</b>", "Spino-thalamique antérieur", "Cortico-spinal antérieur (pyramidal direct), réticulo-spinal médian, vestibulo-spinal, tecto-spinal, olivo-spinal"]])
      + `<p>Le schéma du cours montre aussi, dans la région antéro-latérale, les faisceaux <b>spino-tectal</b> et <b>spino-olivaire</b> (ascendants).</p>`,
    n: [["memo", "Le nom donne le trajet : départ puis arrivée. « Spino-… » part de la moelle (ascendant) ; « …-spinal » y arrive (descendant)."]] }]},

/* ============================================================== motricité */
motricite: { resume: "Trois types de motricité, trois phases du mouvement volontaire, la hiérarchie des centres, puis la voie pyramidale : cortico-spinale et géniculée.", blocs: [
  { id: "mo-types", t: "Trois types de motricité",
    h: tab(["Type", "Caractères"], [
        ["<b>Volontaire</b>", "Action sur les muscles squelettiques sous le contrôle de la conscience, en synergie avec les voies de la sensibilité.<br><b>Axiale</b> : posture, attitude (motricité <b>holocinétique</b>).<br><b>Distale</b> (<b>idiocinétique</b>) : motricité <b>fine</b> (lente et ajustable) et mouvements <b>balistiques</b> (rapides, non modifiables pendant l'exécution)."],
        ["<b>Automatique</b>", "Hors du champ de la conscience ; structures sous-corticales. Exemples : ballant du bras pendant la marche, mimiques et leur contenu émotionnel."],
        ["<b>Réflexe</b>", "Réponses rapides et involontaires aux stimuli externes ou internes."]]),
    n: [["corr", "Le cours écrit « attitude homocinétique » pour la motricité axiale : le terme est <b>holocinétique</b> (mouvement d'ensemble), repris plus loin pour les voies extra-pyramidales."]] },
  { id: "mo-phases", t: "Trois phases du mouvement volontaire", an: ["qt2"],
    h: ol(["<b>Intention</b> (motivation, stratégie motrice) : phase préparatoire ; identification de la cible dans l'espace, selon le niveau d'attention ; <b>aires associatives préfrontales</b> et <b>système limbique</b>.",
      "<b>Planification</b> et initiation : <b>région prémotrice (aire 6)</b>, en avant du gyrus précentral, et <b>aire motrice supplémentaire</b> (face médiale du lobe frontal) ; données spatiales et temporelles du mouvement, coordination des segments des membres, de la direction du regard et de l'orientation du corps ; les <b>noyaux gris centraux</b> interviennent dans les phases préparatoires.",
      "<b>Réalisation</b> : voies qui aboutissent, directement ou non, aux motoneurones. <b>Neurone central</b> (voies pyramidale et extra-pyramidales), surtout dans le gyrus précentral ; <b>neurone périphérique</b> = <b>motoneurone alpha</b> des colonnes de la corne antérieure, puis racines, plexus et nerfs jusqu'à la synapse avec le muscle."])
      + tab(["Atteinte", "Syndrome"], [["Neurone central", "<b>Syndrome pyramidal</b> : hypertonie"], ["Neurone périphérique", "<b>Syndrome neurogène périphérique</b> : amyotrophie (atrophie du muscle), aréflexie"]]),
    n: [["memo", "Vouloir, préparer, faire : préfrontal et limbique ; aire 6 et AMS ; aire 4 et motoneurone."]] },
  { id: "mo-hierarchie", t: "Hiérarchie des centres moteurs", an: ["s1q4"],
    h: tab(["Niveau", "Rôle"], [
        ["<b>Cortex</b>", "Génère et contrôle l'activité motrice."],
        ["<b>Noyaux gris centraux</b>", "Système extra-pyramidal ; boucle avec le cortex par le thalamus ; influencent la planification et l'exécution du mouvement ; rôle cognitif."],
        ["<b>Substance réticulée, noyaux propres du tronc cérébral</b>", "Intègrent les données sensitives et motrices ; leurs voies extra-pyramidales gagnent les motoneurones ou les interneurones de la moelle."],
        ["<b>Cervelet</b>", "Compare le programme moteur cortical à la tâche réalisée : synergies musculaires, coordination, régulation du tonus, apprentissage moteur ; action sur les fonctions cognitives."],
        ["<b>Moelle épinière</b>", "Niveau le plus bas : motoneurones et circuits locaux précâblés (réponses stéréotypées) ; le motoneurone reçoit les influences pyramidales et extra-pyramidales."]])
      + `<p>Organisation aussi <b>parallèle</b> : <b>système moteur latéral</b> (muscles distaux : motricité fine et précise) et <b>système moteur médian</b> (musculature axiale du dos et du tronc : posture).</p>`
      + `<p><b>Deux ensembles de voies motrices</b> : la <b>voie pyramidale</b> (motricité volontaire, un seul neurone du cortex au motoneurone) et les <b>voies extra-pyramidales</b> (activité motrice globale, depuis le tronc cérébral).</p>`,
    n: [["piege", "Lemniscale, spino-thalamique, spino-cérébelleux : voies de la sensibilité, jamais motrices (sujet d'entraînement, question 4)."]] },
  { id: "mo-pyr-origine", t: "Voie pyramidale : organisation et origine",
    h: ul(["Voie de la motricité <b>volontaire</b> : <b>1 à 2 millions de fibres</b> de substance blanche ; <b>un seul neurone</b> du cortex à la moelle (ou au noyau moteur d'un nerf crânien) ; chaque voie commande l'<b>hémicorps opposé</b>.",
      "Deux contingents : voie <b>cortico-spinale</b> (motoneurones de la moelle) et voie <b>cortico-nucléaire</b> ou <b>géniculée</b> (noyaux moteurs des nerfs crâniens).",
      "Origine classique : <b>cortex moteur primaire</b> du gyrus précentral = <b>aire 4</b> de Brodmann ; somatotopie = <b>homonculus moteur</b> de Penfield.",
      "Face externe du gyrus précentral, de bas en haut : face, main, membre supérieur, tronc (motricité brachio-faciale ; territoire de l'<b>artère cérébrale moyenne</b>). Face interne, <b>lobule paracentral</b> : membre inférieur (territoire de l'<b>artère cérébrale antérieure</b>).",
      "Origine plus large de la voie cortico-spinale : <b>cortex prémoteur (aire 6)</b>, en avant du gyrus précentral sur F1, F2 et F3 (afférences du cervelet par le noyau ventral latéral du thalamus) ; <b>aire motrice supplémentaire</b> (active quand l'action est imaginée ; afférences du thalamus, noyau ventral antérieur, relais des noyaux gris centraux, et du cortex préfrontal ; lésion : troubles de la coordination bimanuelle) ; <b>gyrus cingulaire</b>."]),
    n: [["verif", "Le cours rattache au cortex prémoteur des « lésions préfrontales » qui altèrent les mouvements complexes alternés : il s'agit vraisemblablement de lésions prémotrices."],
      ["memo", "Homonculus : la jambe pend dans la fente interhémisphérique (lobule paracentral, ACA), la face est près du sillon latéral (ACM)."]] },
  { id: "mo-pyr-trajet", t: "Trajet de la voie cortico-spinale", s: ["voie-pyr", "decussation"], an: ["s1q6"],
    h: ol(["Cortex moteur, puis <b>corona radiata</b>.",
      "<b>Bras postérieur de la capsule interne</b> : thalamus et noyau caudé en dedans, noyau lenticulaire en dehors ; somatotopie d'avant en arrière : membre supérieur, tronc, membre inférieur.",
      "<b>Mésencéphale</b> : partie antérieure, <b>en dehors</b> de la voie géniculée, <b>en avant du locus niger</b>.",
      "<b>Pont</b> (protubérance annulaire), puis <b>pyramides bulbaires</b> ; jusque-là, trajet du même côté que le cortex d'origine.",
      "<b>Bas du bulbe</b> : environ <b>90 %</b> des fibres croisent la ligne médiane = <b>décussation des pyramides</b>."])
      + tab(["Faisceau", "Dans la moelle", "Croisement", "Terminaison"], [
        ["<b>Cortico-spinal latéral</b> (croisé, 90 %)", "Cordon latéral, à la base de la corne postérieure", "Bas du bulbe : décussation des pyramides", "Motoneurones alpha de la corne antérieure"],
        ["<b>Cortico-spinal antérieur</b> (direct, 10 %)", "Cordon antérieur, du côté du cortex d'origine", "Au segment de destination, par la <b>commissure blanche antérieure</b>", "Corne antérieure opposée : mêmes motoneurones alpha"]])
      + `<p>Les deux faisceaux s'épuisent au fil de leur descente vers le cône terminal : information croisée à <b>100 %</b>.</p>`,
    n: [["memo", "90 % croisent en haut (bulbe), 10 % en bas (segment) : 100 % croisé."],
      ["piege", "Le cortico-spinal antérieur est dit « direct » parce qu'il ne croise pas dans le bulbe ; il croise quand même, au segment de destination."]] },
  { id: "mo-capsule", t: "Somatotopie de la capsule interne", s: ["capsule"],
    h: tab(["Segment", "Faisceaux"], [
        ["<b>Bras antérieur</b>", "Faisceau fronto-pontin"],
        ["<b>Genou</b>", "Faisceau <b>géniculé</b> (cortico-nucléaire) : face"],
        ["<b>Bras postérieur</b>", "Faisceau <b>pyramidal</b> (cortico-spinal) : membre supérieur, tronc, membre inférieur, d'avant en arrière ; fibres sensitives thalamo-corticales ; en arrière, faisceau temporo-pontin"]])
      + `<p>En coupe horizontale, capsule interne en V ouvert en dehors : bras antérieur entre noyau caudé et noyau lenticulaire, bras postérieur entre thalamus et noyau lenticulaire, genou entre les deux.</p>`,
    n: [["memo", "Géniculé = genou."]] },
  { id: "mo-geniculee", t: "Voie géniculée (cortico-nucléaire)", s: ["voie-gen"], an: ["qt1"],
    h: ul(["<b>Origine</b> : partie inférieure du gyrus précentral, face externe du lobe frontal (somatotopie de la face).",
      "<b>Trajet</b> : celui de la voie cortico-spinale, mais par le <b>genou</b> de la capsule interne, puis <b>en dedans</b> de la voie cortico-spinale dans le tronc cérébral.",
      "<b>Terminaison</b> : à chaque étage du tronc cérébral, sur les <b>noyaux moteurs des nerfs crâniens</b> ; les fibres croisent au niveau de chaque noyau."])
      + tab(["Étage", "Noyaux moteurs"], [
        ["<b>Mésencéphale</b>", "III (oculomoteur), IV (trochléaire)"],
        ["<b>Pont</b> (métencéphale)", "V moteur (mastication), VI (abducens), VII (motricité de l'hémiface)"],
        ["<b>Bulbe</b> (myélencéphale)", "IX, X, XI : nerfs mixtes du carrefour pharyngo-laryngé (déglutition, phonation) ; XII : langue"]]),
    n: [["corr", "La première liste du cours (III, IV, VI, IX, X, XI, XII) omet le V et le VII, pourtant détaillés ensuite parmi les noyaux du pont."],
      ["hors", "Les manuels décrivent une projection bilatérale sur la plupart des noyaux moteurs des nerfs crâniens ; le cours ne détaille que celle du VII."]] },
  { id: "mo-facial", t: "Noyau du VII : paralysie centrale ou périphérique", an: ["qt1"],
    h: `<p>Noyau du VII en deux parties : <b>supérieur</b> (dorsal), moitié supérieure de l'hémiface (front, contour des yeux), projection pyramidale <b>bilatérale</b> ; <b>inférieur</b> (ventral), moitié inférieure, projection <b>controlatérale</b> seulement.</p>`
      + tab(["Critère", "Paralysie faciale centrale", "Paralysie faciale périphérique"], [
        ["Lésion", "Neurone central : cortex, capsule interne (syndrome pyramidal)", "Nerf facial (VII) lui-même, après le noyau"],
        ["Territoire", "<b>Moitié inférieure</b> de l'hémiface", "<b>Toute</b> l'hémiface, front et contour des yeux compris"],
        ["Côté", "<b>Opposé</b> à la lésion", "<b>Même côté</b> que la lésion"]]),
    n: [["memo", "Le front a deux commandes (les deux hémisphères) : une seule lésion centrale ne le paralyse pas."]] }]},

/* ============================================================== extra-pyramidal */
extrapyr: { resume: "Voies motrices holocinétiques issues du tronc cérébral : archéo-, paléo- et néo-motrices, chacune avec son origine, son cordon et son rôle.", blocs: [
  { id: "ep-def", t: "Définition",
    h: ul(["Ensemble <b>fonctionnel</b> de voies, par opposition à la voie pyramidale : activité motrice <b>globale</b>, consciente ou non.",
      "Mettent en jeu des groupes musculaires entiers : voies motrices <b>holocinétiques</b>.",
      "Naissent de centres moteurs du cerveau et du <b>tronc cérébral</b>, descendent dans les <b>cordons de substance blanche</b> de la moelle.",
      "Trois catégories : <b>archéo-motrices</b>, <b>paléo-motrices</b>, <b>néo-motrices</b>."]) },
  { id: "ep-tableau", t: "Les faisceaux extra-pyramidaux", an: ["s1q5", "qt3"],
    h: tab(["Faisceau", "Origine", "Cordon", "Rôle"], [
        ["<b>Réticulo-spinaux</b> (archéo)", "Substance réticulée du tronc cérébral", "Médian : antérieur ; latéral : latéral", "Médian <b>facilitateur (+)</b>, latéral <b>inhibiteur (−)</b> ; musculature antigravitaire, automatisme de la locomotion, tonus des mouvements respiratoires (toux, éternuement), modulation des réflexes ostéo-tendineux"],
        ["<b>Vestibulo-spinal</b> (archéo)", "Noyaux vestibulaires du bulbe", "Antérieur", "Équilibre (informations de l'oreille interne, nerf vestibulaire)"],
        ["<b>Rubro-spinal</b> (paléo)", "Noyau rouge (mésencéphale)", "Latéral, parallèle au cortico-spinal latéral", "Motricité et coordination des grands muscles des membres ; fibres déjà croisées"],
        ["<b>Tecto-spinal</b> (paléo)", "Tubercules quadrijumeaux antérieurs et postérieurs", "Antérieur ; renflement cervical seulement", "Mouvements de la tête liés à la vue et à l'ouïe : poursuite oculaire, orientation de l'oreille"],
        ["<b>Olivo-spinal</b> (néo)", "Olive bulbaire", "Antérieur ; renflement cervical seulement", "Muscles synergiques des mouvements complexes du membre supérieur"]]),
    n: [["verif", "Les notes décrivent le faisceau vestibulo-spinal comme « croisé » ; les manuels le décrivent surtout direct (homolatéral)."],
      ["hors", "L'existence d'un faisceau olivo-spinal chez l'homme est discutée dans les manuels ; la version du cours reste celle à restituer."],
      ["memo", "Le nom dit l'origine : réticulo (substance réticulée), vestibulo (noyaux vestibulaires), rubro (rouge), tecto (toit du mésencéphale), olivo (olive)."]] },
  { id: "ep-classes", t: "Archéo, paléo, néo", an: ["qt3"],
    h: tab(["Catégorie", "Faisceaux", "Caractère"], [
        ["<b>Archéo-motrices</b>", "Réticulo-spinaux (médian, latéral), vestibulo-spinal", "Tonus, posture, équilibre"],
        ["<b>Paléo-motrices</b>", "Rubro-spinal, tecto-spinal", "Mouvements globaux, automatiques et inconscients"],
        ["<b>Néo-motrices</b>", "Olivo-spinal", "Muscles synergiques des mouvements complexes du membre supérieur"]]),
    n: [["memo", "Archéo : posture et tonus (réticulo, vestibulo). Paléo : mésencéphale (rubro, tecto). Néo : olive."]] },
  { id: "ep-cordons", t: "Voies motrices dans la moelle", s: ["voies-motrices"],
    h: ul(["<b>Cordon latéral</b> : cortico-spinal latéral (pyramidal croisé), réticulo-spinal latéral, rubro-spinal.",
      "<b>Cordon antérieur</b> : cortico-spinal antérieur (pyramidal direct), réticulo-spinal médian, tecto-spinal, vestibulo-spinal, olivo-spinal.",
      "Tecto-spinal et olivo-spinal n'existent qu'au niveau du <b>renflement cervical</b>.",
      "Toutes ces voies se terminent sur les <b>motoneurones alpha</b> de la corne antérieure, directement ou par des interneurones."]),
    n: [["memo", "Latéral : les « fins » (pyramidal croisé, rubro). Antérieur : l'axe et la posture."]] }]},

/* ============================================================== sensibilité */
sensibilite: { resume: "Sensibilité somatique et végétative, fibres et modalités, puis les neurones des voies lemniscale, spino-thalamique et spino-cérébelleuses.", blocs: [
  { id: "se-generalites", t: "Généralités",
    h: ul(["Fonction qui assure la réception et le traitement des stimuli externes et internes ; participe à l'éveil et à la régulation de la motricité.",
      "<b>Sensibilité somatique</b> : consciente ; informations cutanées superficielles et stimuli profonds (muscles, tendons, articulations).",
      "<b>Sensibilité végétative</b> : inconsciente ; informations des organes profonds.",
      "<b>Système sensoriel</b> : récepteurs regroupés dans un organe (vision, audition, olfaction, gustation). <b>Système sensitif</b> : récepteurs répartis partout.",
      "Voies sensitives : du récepteur au cortex par <b>3 neurones et 2 relais</b>."])
      + tab(["Fibres", "Rôle"], [["<b>Aα, Aβ</b>", "Tact léger ; récepteurs différenciés"], ["<b>Aδ</b>", "Températures extrêmes"], ["<b>C</b>", "Sensations thermo-algiques et mécaniques ; terminaisons libres"]]),
    n: [["hors", "Les manuels rattachent aussi aux fibres Aδ la douleur rapide (piqûre) et aux fibres C la douleur lente (brûlure)."]] },
  { id: "se-modalites", t: "Modalités et voies", an: ["s1q7"],
    h: tab(["Voie", "Modalités"], [
        ["<b>Lemniscale</b>", "<b>Tact épicritique</b> : rapide, précis, discriminatif (tact fin, discrimination de deux points proches, <b>stéréognosie</b> = reconnaissance des formes, <b>graphesthésie</b> = reconnaissance de l'écriture tracée sur la peau).<br><b>Proprioception consciente</b> : sens de la position des segments dans l'espace ; <b>pallesthésie</b> (sensibilité vibratoire, au diapason)."],
        ["<b>Extra-lemniscale</b>", "<b>Tact protopathique</b> (grossier, non discriminatif), <b>sensibilité thermo-algique</b> (température et douleur), <b>proprioception inconsciente</b>."]]),
    n: [["corr", "Le cours écrit « sensibilité thermo-allergique » : il s'agit de la sensibilité <b>thermo-algique</b> (température et douleur)."],
      ["memo", "Épi = au-dessus : fin et précis. Proto = premier : grossier."]] },
  { id: "se-lemn", t: "Voie lemniscale : trois neurones", s: ["voie-lemn"], an: ["qt4"],
    h: ol(["<b>1er neurone</b> : corps cellulaire dans le <b>ganglion spinal</b> ; dendrites par les nerfs périphériques et la racine postérieure ; l'axone entre dans le <b>cordon postérieur du même côté</b> et monte jusqu'au <b>bas du bulbe</b>. Fibres myélinisées de gros calibre : conduction saltatoire rapide.",
      "<b>1er relais</b> : <b>noyaux gracile et cunéiforme</b>, du même côté, partie postérieure du bas du bulbe ; la somatotopie y est conservée.",
      "<b>2e neurone</b> (bulbo-thalamique) : croise aussitôt la ligne médiane, d'arrière en avant, <b>au-dessus de la décussation des pyramides</b> ; reste paramédian = <b>lemnisque médian</b> ; traverse les trois étages du tronc cérébral ; refoulé latéralement par le <b>noyau rouge</b> dans le mésencéphale.",
      "<b>2e relais</b> : thalamus, noyau <b>ventro-postéro-latéral (VPL)</b> ; organisation selon la modalité et somatotopie (membre inférieur en dehors, puis tronc, membre supérieur et cou ; face plus en dedans, dans le <b>VPM</b>).",
      "<b>3e neurone</b> (thalamo-cortical) : <b>bras postérieur de la capsule interne</b>, puis <b>gyrus post-central</b> (pariétal ascendant) = aire somesthésique primaire : homonculus sensitif."]),
    n: [["corr", "Le cours écrit que les axones du VPL empruntent « le bras ant de la capsule ant » : ils passent par le <b>bras postérieur de la capsule interne</b>."],
      ["memo", "Lemniscale : on monte du même côté, on croise en haut (bulbe)."]] },
  { id: "se-cordon", t: "Cordon postérieur et dermatomes",
    h: ul(["Territoire sensitif de chaque racine dorsale = <b>dermatome</b> ; organisation segmentaire en bandes.",
      "Les fibres <b>sacrées puis lombaires</b> entrent les premières et se placent en position <b>médiale</b>, près du septum : <b>faisceau gracile</b>, vers le noyau gracile.",
      "Les fibres suivantes s'ajoutent de dedans en dehors ; les fibres <b>thoraciques et cervicales</b> forment le <b>faisceau cunéiforme</b>, vers le noyau cunéiforme."]),
    n: [["verif", "Le cours range les fibres thoraciques dans le faisceau cunéiforme ; les manuels placent la limite vers T6 : fibres de T7 et en dessous dans le gracile, de T6 et au-dessus dans le cunéiforme."],
      ["memo", "Gracile = grêle = en dedans, le membre inférieur ; cunéiforme = en coin, en dehors, le membre supérieur."]] },
  { id: "se-cortex", t: "Projection corticale : homonculus sensitif",
    h: ul(["<b>Face externe</b> du gyrus post-central, de bas en haut : face, main, avant-bras, bras, tronc de l'hémicorps opposé ; territoire de l'<b>artère cérébrale moyenne</b>.",
      "<b>Face interne</b>, lobule paracentral : membre inférieur et organes génitaux de l'hémicorps opposé ; territoire de l'<b>artère cérébrale antérieure</b>.",
      "Étendue de chaque projection selon la richesse en récepteurs ; elle se modifie avec l'usage.",
      "Voie lemniscale : <b>rapide, discriminative, croisée</b>, fortement organisée ; information précise, sans diffusion."]),
    n: [["memo", "Même carte que l'homonculus moteur, juste en arrière du sillon central."]] },
  { id: "se-st", t: "Voie spino-thalamique", s: ["voie-st"], an: ["qt5"],
    h: `<p>Sensibilité <b>extra-lemniscale</b>, dite aussi antéro-latérale : fibres peu ou pas myélinisées, de petit calibre, conduction plus lente. Deux faisceaux : <b>spino-thalamique antérieur</b> (ventral) et <b>spino-thalamique latéral</b>.</p>`
      + ol(["<b>1er neurone</b> : corps cellulaire dans le <b>ganglion spinal</b> ; terminaisons libres = récepteurs ; l'axone entre par la <b>corne postérieure</b>.",
        "<b>2e neurone</b> : naît dans la corne postérieure (<b>substance gélatineuse</b>) ; <b>croise immédiatement</b> dans la commissure antérieure ; monte dans la <b>partie antérieure du cordon latéral</b>, avec une somatotopie moins nette ; traverse le tronc cérébral <b>en dehors du lemnisque médian</b>.",
        "<b>Relais</b> : thalamus, noyaux <b>ventro-postéro-latéral et médial</b> (VPL, VPM).",
        "<b>3e neurone</b> : aires somesthésiques <b>primaire</b> et <b>secondaire</b> (opercule pariétal), <b>insula postérieure</b>, <b>gyrus cingulaire antérieur</b> (composante réactive et affective de la douleur)."]),
    n: [["verif", "Les notes attribuent le tact protopathique à la voie spino-thalamique et la sensibilité thermo-algique à la voie « spino-réticulaire ou spino-thalamique » ; les manuels décrivent le spino-thalamique antérieur pour le tact protopathique et le latéral pour la sensibilité thermo-algique."],
      ["memo", "Spino-thalamique : on croise tout de suite, en bas (moelle)."]] },
  { id: "se-srt", t: "Voie spino-réticulo-thalamique",
    h: ul(["Deux systèmes : <b>néo-spino-thalamique</b> (tact protopathique ; plus antérieur dans la moelle, rejoint le lemnisque médian) et <b>paléo-spino-thalamique</b> (thermo-algique ; plus dorsal).",
      "Neurones dans la profondeur de la corne postérieure, <b>lames V et VI</b> ; dendrites jusqu'aux <b>lames II et III</b> (substance gélatineuse de Rolando), influencées par les fibres Aδ, par des interneurones inhibiteurs (GABA, enképhalines) excités par les afférences lemniscales Aβ (<b>« gate control »</b>) et par les voies sérotoninergiques des <b>noyaux du raphé</b>.",
      "Croise dans la commissure antérieure, monte dans le cordon latéral ; projections larges et <b>bilatérales</b> sur la <b>substance réticulée</b> : éveil cortical (système réticulaire ascendant).",
      "Réflexes avec les noyaux végétatifs de la substance réticulée et des nerfs crâniens <b>III, VII, IX, X</b> : accélération du pouls, hausse de la tension artérielle, accélération respiratoire, mydriase, pilo-érection.",
      "Relais thalamique : <b>noyaux intralaminaires</b> (lame médullaire interne), projection diffuse sur les cortex frontal et pariétal et sur le striatum.",
      "Système plus lent, moins précis : système d'alerte face à une agression."]),
    n: [["memo", "Paléo = alerte : éveil, réactions végétatives, douleur diffuse."]] },
  { id: "se-sc", t: "Proprioception inconsciente : faisceaux spino-cérébelleux", an: ["qt6"],
    h: tab(["Faisceau", "Pédoncule cérébelleux", "Afférences (selon le cours)"], [
        ["<b>Direct</b> (postérieur, dorsal, de Flechsig)", "Inférieur", "Tronc"],
        ["<b>Croisé</b> (antérieur, ventral, de Gowers)", "Supérieur", "Membres"]])
      + ul(["Projection sur le <b>cervelet</b> : contrôle de la posture ; les afférences n'atteignent pas le cortex et restent inconscientes.",
        "À distinguer de la <b>proprioception consciente</b> (voie lemniscale, cortex somesthésique primaire) : conscience de la position du corps dans l'espace."]),
    n: [["verif", "Répartition tronc / membres donnée par le cours ; les manuels décrivent le spino-cérébelleux dorsal pour le membre inférieur et le tronc, et le faisceau cunéo-cérébelleux pour le membre supérieur."],
      ["memo", "Direct, dorsal, en dessous (pédoncule inférieur) ; croisé, ventral, en haut (pédoncule supérieur)."]] },
  { id: "se-synthese", t: "Synthèse : où croise chaque voie", s: ["voies-croisements"],
    h: tab(["Voie", "Neurone qui croise", "Niveau du croisement"], [
        ["Lemniscale", "2e neurone", "Bas du bulbe, au-dessus de la décussation des pyramides"],
        ["Spino-thalamique", "2e neurone", "Moelle, dès l'entrée : commissure blanche antérieure"],
        ["Cortico-spinal latéral", "Neurone unique", "Bas du bulbe : décussation des pyramides"],
        ["Cortico-spinal antérieur", "Neurone unique", "Segment de destination : commissure blanche antérieure"],
        ["Géniculée", "Neurone unique", "Au niveau de chaque noyau moteur du tronc cérébral"]])
      + `<p>Conséquence d'une lésion d'une moitié de la moelle : du côté de la lésion, paralysie et perte du tact épicritique et de la proprioception consciente ; du côté opposé, perte de la sensibilité thermo-algique.</p>`,
    n: [["hors", "Cette lésion correspond au syndrome de Brown-Séquard : exemple d'application, absent du cours."]] }]},

/* ============================================================== artères */
arteres: { resume: "Deux voies d'apport, carotidienne et vertébro-basilaire, réunies à la base du cerveau par le polygone de Willis.", blocs: [
  { id: "ar-crosse", t: "Voies d'apport",
    h: ul(["Crosse de l'aorte : à droite, le <b>tronc artériel brachio-céphalique</b> (TABC), qui donne la <b>carotide commune droite</b> et la <b>subclavière droite</b> ; à gauche, la <b>carotide commune gauche</b> naît directement de la crosse.",
      "Les carotides communes (primitives) se divisent à hauteur du processus transverse de <b>C4</b> : <b>carotide interne</b> (trajet superficiel, aucune collatérale au cou) et <b>carotide externe</b> (face ; collatérales précoces).",
      "Les <b>artères vertébrales</b> naissent des subclavières, à la base du cou."]),
    n: [["hors", "La subclavière gauche, troisième branche de la crosse, naît directement de l'aorte ; le cours ne la détaille pas."]] },
  { id: "ar-carotide", t: "Artère carotide interne", s: ["carotide", "sang-ci"], an: ["qt7"],
    h: ol(["Entre dans l'étage moyen de la base du crâne par le <b>foramen carotidien</b>.",
      "Traverse le <b>rocher</b> (pyramide pétreuse) de l'os temporal.",
      "Entre dans le <b>sinus caverneux</b> par sa face inférieure et y décrit un <b>siphon</b>.",
      "Traverse le toit du sinus, en regard du <b>processus clinoïde antérieur</b> du sphénoïde.",
      "Collatérale : <b>artère ophtalmique</b>, qui gagne l'orbite par le <b>canal optique</b>, avec le nerf optique."])
      + `<p><b>Branches terminales</b> : artères <b>cérébrale antérieure</b>, <b>cérébrale moyenne</b>, <b>choroïdienne antérieure</b>, <b>communicante postérieure</b>.</p>`,
    n: [["verif", "Le cours fait naître l'artère ophtalmique « dans son trajet sinusal » ; les manuels la font naître juste à la sortie du sinus caverneux, sous le processus clinoïde antérieur."],
      ["verif", "Le cours place le « TDA » (trou déchiré antérieur, foramen lacerum) avant le rocher : la carotide interne parcourt le canal carotidien du rocher, puis passe au-dessus du foramen lacerum avant d'entrer dans le sinus caverneux."],
      ["memo", "Interne : rien au cou, tout pour le cerveau et l'œil."]] },
  { id: "ar-vertebro", t: "Système vertébro-basilaire", s: ["vertebro", "sang-va"], an: ["qt8"],
    h: ol(["Naît de la <b>subclavière</b> ; passe en avant du processus transverse de <b>C7</b>.",
      "À partir de <b>C6</b>, monte dans le <b>canal transversaire</b> des vertèbres cervicales.",
      "Après le foramen transversaire de <b>C1</b>, perfore la membrane atlanto-occipitale postérieure et la dure-mère, entre dans le crâne par le <b>foramen magnum</b>.",
      "Monte sur les faces latérale puis antérieure du <b>bulbe</b> jusqu'au <b>sillon bulbo-pontique</b>, où elle s'unit à l'artère opposée : <b>tronc basilaire</b>.",
      "Le tronc basilaire monte sur la face antérieure du <b>pont</b> et se termine au <b>sillon ponto-pédonculaire</b> en deux <b>artères cérébrales postérieures</b>."])
      + `<p>Collatérales du système : artère <b>méningée postérieure</b>, artères <b>spinales</b> antérieure et postérieure, artères <b>cérébelleuses</b> inférieures et supérieures, artères <b>pontines</b> (protubérantielles) ; anastomose avec l'artère cervicale ascendante.</p>`,
    n: [["memo", "Vertébrale : elle « saute » C7 et entre en C6."]] },
  { id: "ar-willis", t: "Polygone de Willis", s: ["willis"], an: ["qt9"],
    h: `<p>Cercle artériel de la base du cerveau : anastomose de branches terminales des carotides internes et du tronc basilaire.</p>`
      + tab(["Artère", "Nombre", "Situation"], [
        ["<b>Communicante antérieure</b>", "1", "Entre les deux cérébrales antérieures, dans la scissure interhémisphérique"],
        ["<b>Cérébrales antérieures</b>", "2", "Segment initial, issu des carotides internes"],
        ["<b>Communicantes postérieures</b>", "2", "De la face postérieure de la carotide interne, sous la bandelette optique, jusqu'à la cérébrale postérieure"],
        ["<b>Cérébrales postérieures</b>", "2", "Segment initial, issu du tronc basilaire"]])
      + `<p>Rôle : relie le système carotidien au système vertébro-basilaire, et la droite à la gauche : <b>suppléances</b>.</p>`,
    n: [["corr", "Le cours compte « 2 artères communicantes antérieures » : il n'y en a qu'<b>une</b>."],
      ["verif", "Le cours parle d'un « hexagone » ; avec une communicante antérieure, deux cérébrales antérieures, deux communicantes postérieures et deux cérébrales postérieures, on compte sept côtés (heptagone)."],
      ["corr", "Sur le schéma corrigé, « artère cérébrale droite / gauche » désigne les cérébrales <b>postérieures</b>, et « artère carotide droite / gauche » les carotides <b>internes</b>."],
      ["piege", "Vue de dessus, arrière en haut : la droite du patient est à gauche de l'image."]] },
  { id: "ar-distribution", t: "Branches profondes et corticales",
    h: tab(["Branches", "Destination", "Anastomoses", "Risque ischémique"], [
        ["<b>Profondes</b>", "Centrales, profondes", "Artères <b>terminales</b> : peu ou pas d'anastomoses", "<b>Plus élevé</b> : pas de suppléance"],
        ["<b>Corticales</b>", "Superficielles", "<b>Anastomotiques</b>", "Moins élevé"]]),
    n: [["memo", "Profond = terminal = fragile."]] }]},

/* ============================================================== territoires */
territoires: { resume: "Ce que vascularise chaque artère cérébrale, en surface et en profondeur, puis le tronc cérébral et le cervelet.", blocs: [
  { id: "te-aca", t: "Artère cérébrale antérieure (ACA)", an: ["qt11"],
    h: ul(["Naît de la face antéro-interne de la carotide interne.",
      "Segment <b>pré-communicant</b> jusqu'à la scissure interhémisphérique (anastomose des deux ACA par la <b>communicante antérieure</b>), puis <b>post-communicant</b> : contourne le <b>corps calleux</b>."])
      + tab(["Territoire", "Structures"], [
        ["<b>Cortical</b>", "Face interne des lobes frontal et pariétal (partie interne de F1, gyrus précentral et post-central : lobule paracentral) ; bord supérieur des lobes frontal et pariétal, et une bande de leur face externe ; partie antérieure et inférieure du lobe frontal ; gyrus cingulaire ; corps calleux"],
        ["<b>Profond</b>", "Tête du noyau caudé, pallidum interne, partie inférieure et antérieure de la capsule interne (minime)"]]),
    n: [["memo", "ACA = avant et dedans, le long du corps calleux : le membre inférieur (lobule paracentral)."],
      ["verif", "<b>Pallidum interne</b> : attribué par le cours à l'ACA. Les études anatomiques le rattachent à l'artère <b>choroïdienne antérieure</b> ; l'ACA irrigue la tête du noyau caudé, le bras antérieur de la capsule interne et la partie antérieure du putamen et du pallidum (<a href=\"https://doi.org/10.1016/j.jocn.2015.04.034\" target=\"_blank\" rel=\"noopener\">Djulejić et coll., 2016</a>)."]] },
  { id: "te-acm", t: "Artère cérébrale moyenne (sylvienne)", an: ["qt10"],
    h: ul(["Branche terminale de la carotide interne ; territoire très vaste : toute la face externe des hémisphères.",
      "Trajet : horizontale en dehors jusqu'au lobe de l'insula (origine du sillon latéral), puis oblique en haut et en arrière dans le <b>sillon latéral</b>."])
      + tab(["Territoire", "Structures"], [
        ["<b>Cortical</b>", "Face latérale du lobe frontal (F1, F2, F3, gyrus précentral) ; insula ; lobe pariétal (gyrus post-central, gyri pariétaux supérieur et inférieur) ; lobe temporal (T1, T2, partie haute de T3) ; anastomoses avec les branches de l'ACA et de l'ACP au tiers supérieur des lobes"],
        ["<b>Profond</b>", "Majeure partie de la capsule interne, putamen, pallidum (externe), moitié externe de la tête et du corps du noyau caudé, claustrum"]]),
    n: [["corr", "Le cours écrit « artère cervicale post (ACP) » : il s'agit de l'artère <b>cérébrale</b> postérieure."],
      ["memo", "ACM = milieu = face externe : face et membre supérieur (brachio-facial)."]] },
  { id: "te-acp", t: "Artère cérébrale postérieure (ACP)", an: ["qt12"],
    h: `<p>Branche terminale du <b>tronc basilaire</b> ; contourne la face latérale du <b>mésencéphale</b> (rapport étroit avec les noyaux gris centraux), puis longe la face interne des lobes temporal et occipital jusqu'à la <b>scissure calcarine</b> (aire visuelle primaire).</p>`
      + tab(["Branches", "Territoire"], [
        ["<b>Profondes</b>", "Circonflexe mésencéphalique : pédoncules cérébraux. Thalamique perforante : thalamus, région sous-thalamique, partie postérieure de la capsule interne. Choroïdienne postérieure : plexus choroïdes du V3"],
        ["<b>Corticales</b>", "Temporales : T3, T4, T5, donc l'hippocampe. Occipitales : O3, O4, O5. Calcarine"]]),
    n: [["memo", "ACP = arrière : la vision (calcarine) et la mémoire (hippocampe), plus le thalamus."]] },
  { id: "te-tc", t: "Tronc cérébral et cervelet", an: ["qt13"],
    h: `<p>Trois types de branches, issues des artères vertébrales et du tronc basilaire : <b>paramédianes</b> (courtes, territoires paramédians), <b>circonférentielles courtes</b>, <b>circonférentielles longues</b> (artères cérébelleuses).</p>`
      + tab(["Origine", "Branches"], [
        ["<b>Artère vertébrale</b>", "Perforantes paramédianes : bulbe. Spinales antérieure et postérieure : moelle cervicale et bas du bulbe. Circonférentielle longue : cérébelleuse postéro-inférieure"],
        ["<b>Tronc basilaire</b>", "Nombreuses paramédianes : pont. Circonférentielle courte : artère auditive interne (labyrinthique). Circonférentielles longues : cérébelleuse antéro-inférieure (partie moyenne du tronc basilaire ; face antérieure du cervelet) et cérébelleuse supérieure (avant la terminaison ; face supérieure du cervelet, pédoncules cérébelleux supérieurs)"]]),
    n: [["memo", "Du bas vers le haut : cérébelleuse postéro-inférieure (vertébrale), antéro-inférieure, supérieure (tronc basilaire)."]] },
  { id: "te-deficits", t: "Territoires et déficits",
    h: tab(["Occlusion", "Déficit, du côté opposé"], [
        ["<b>ACA</b>", "Membre inférieur (lobule paracentral) : moteur et sensitif"],
        ["<b>ACM</b>", "Face et membre supérieur (brachio-facial) : moteur et sensitif"],
        ["<b>ACP</b>", "Vision de l'hémichamp opposé (calcarine) ; sensibilité (thalamus)"]]),
    n: [["hors", "Correspondances déduites des territoires du cours et des homonculus ; les tableaux cliniques détaillés relèvent d'autres matières."]] }]},

/* ============================================================== veines */
veines: { resume: "Veines cérébrales sans valvules, trois réseaux de drainage, puis les sinus de la dure-mère jusqu'aux veines jugulaires internes.", blocs: [
  { id: "ve-caracteres", t: "Veines cérébrales : caractères", an: ["qt15"],
    h: ul(["Ne suivent <b>pas</b> le trajet des artères, contrairement aux veines extra-cérébrales.", "<b>Pas de valvules</b>.", "Parois <b>fines</b>, peu de muscle lisse.",
      "Trois réseaux : veines <b>superficielles</b> (corticales), veines <b>profondes</b>, veines de la <b>fosse postérieure</b>."]) },
  { id: "ve-corticales", t: "Veines corticales",
    h: `<p>Drainent le cortex et la substance blanche juste sous-corticale ; trois groupes sur la face externe :</p>`
      + tab(["Groupe", "Veines", "Drainage"], [
        ["<b>Supérieur</b>", "Ascendantes : frontales, pariétales, occipitales", "Sinus longitudinal supérieur"],
        ["<b>Postéro-inférieur</b>", "Temporales et occipitales", "Sinus latéral"],
        ["<b>Antéro-inférieur</b>", "Frontales basses, insulaires, temporales antérieures", "Sinus caverneux"]]) },
  { id: "ve-profondes", t: "Veines profondes et de la fosse postérieure",
    h: ul(["Réseau <b>constant</b>, contrairement aux veines corticales : draine le diencéphale, les noyaux gris centraux, la substance blanche profonde.",
      "<b>Veines cérébrales internes</b> : sur la face supérieure du thalamus, au niveau du V3, jusqu'à l'<b>ampoule de Galien</b>.",
      "<b>Veines basilaires</b>, autour des pédoncules cérébraux : jusqu'à l'ampoule de Galien.",
      "Fosse postérieure : groupe <b>supérieur</b> → veine de Galien ; <b>antérieur</b> → sinus pétreux ; <b>postérieur</b> → torcular (pressoir d'Hérophile) ou sinus latéraux."]) },
  { id: "ve-sinus", t: "Sinus de la dure-mère", s: ["sinus"], large: true, an: ["qt14"],
    h: `<p>Canaux inextensibles creusés dans un dédoublement de la dure-mère.</p>`
      + tab(["Sinus", "Situation", "Reçoit", "Se jette dans"], [
        ["<b>Longitudinal supérieur</b> (SLS)", "Faux du cerveau, d'avant en arrière, de la crista galli à la protubérance occipitale interne", "Veines des faces interne et externe des hémisphères ; veines méningées (veines émissaires) ; communique avec les granulations de Pacchioni (résorption du LCR)", "Torcular, avec le sinus droit et les sinus latéraux"],
        ["<b>Longitudinal inférieur</b> (SLI)", "Face supérieure du corps calleux", "Veines du corps calleux et de la face interne de l'hémisphère", "Ampoule de Galien"],
        ["<b>Droit</b>", "Oblique en bas et en arrière", "SLI et ampoule de Galien (veines cérébrales internes et basilaires)", "Torcular"],
        ["<b>Latéraux</b>, droit et gauche", "Transverse : horizontal, dans la tente du cervelet, jusqu'à l'angle postéro-supérieur du rocher. Sigmoïde : oblique en bas et en dedans", "Cervelet, tronc cérébral, partie postérieure des hémisphères", "Veine jugulaire interne"],
        ["<b>Caverneux</b>", "De chaque côté du sphénoïde ; confluent entre veines cérébrales, de la face et de la fosse postérieure", "Veines ophtalmiques (orbite), sinus sphéno-pariétaux, veines cérébrales moyennes", "Sinus pétreux, puis veines jugulaires internes"]]),
    n: [["corr", "Le cours écrit « sinus droit = SD ou veine de Galien » : le sinus droit <b>naît</b> de la réunion du SLI et de l'ampoule de Galien ; ce sont deux structures distinctes."],
      ["memo", "Occlusion du SLS : défaut de résorption du LCR, donc hypertension intracrânienne."],
      ["piege", "Le SLS se jette dans le torcular, pas dans l'ampoule de Galien ; c'est le SLI qui rejoint Galien."]] },
  { id: "ve-trajets", t: "Trajets du sang veineux", s: ["sang-vp", "sang-sls", "sang-orb"],
    h: `<h4>Drainage profond</h4>` + flux([["Veines cérébrales internes", "Thalamus, V3"], ["Ampoule de Galien", "Avec les veines basilaires"], ["Sinus droit", "Reçoit le SLI"], ["Torcular", ""], ["Sinus latéral", "Transverse puis sigmoïde"], ["Veine jugulaire interne", ""]])
      + `<h4>Drainage supérieur</h4>` + flux([["Veines corticales supérieures", ""], ["Sinus longitudinal supérieur", ""], ["Torcular", ""], ["Sinus latéral", ""], ["Veine jugulaire interne", ""]])
      + `<h4>Orbite et base</h4>` + flux([["Veines ophtalmiques", ""], ["Sinus caverneux", ""], ["Sinus pétreux", ""], ["Veine jugulaire interne", ""]]),
    n: [["memo", "Tout finit dans les veines jugulaires internes."]] }]},

/* ============================================================== rappels de P1 */
rappels: { resume: "Les notions de P1 posées au sujet d'entraînement : étages du tronc cérébral, noyaux propres, nerfs crâniens.", blocs: [
  { id: "rp-tc", t: "Tronc cérébral", an: ["s1q2"],
    h: ul(["<b>Trois étages</b>, de haut en bas : <b>mésencéphale</b>, <b>pont</b> (protubérance annulaire), <b>bulbe</b> (moelle allongée) ; fait suite au <b>diencéphale</b> et se continue par la moelle au foramen magnum.",
      "Les <b>pédoncules cérébraux</b> forment la face antérieure du mésencéphale : ce n'est pas un étage.",
      "<b>Noyaux propres</b> : noyau rouge et locus niger (mésencéphale), noyaux du pont, olive bulbaire ; substance réticulée sur toute la hauteur.",
      "Noyaux des nerfs crâniens III à XII ; le I et le II ne naissent pas du tronc cérébral.",
      "Vascularisation : système <b>vertébro-basilaire</b>."]),
    n: [["piege", "Sujet d'entraînement : « mésencéphale, pédoncules cérébraux et bulbe » est faux (le pont manque) ; « origine des 12 paires de nerfs crâniens » aussi (I et II exceptés)."]] },
  { id: "rp-nerfs", t: "Nerfs crâniens", an: ["s1q3"],
    h: tab(["Nerf", "Nom", "Type", "Origine apparente"], [
        ["I", "Olfactif", "Sensoriel", "Cerveau : <span class=\"sanslex\">bulbe olfactif</span>"],
        ["II", "Optique", "Sensoriel", "Cerveau : chiasma optique"],
        ["III", "Oculomoteur", "Moteur", "Mésencéphale : fosse interpédonculaire"],
        ["IV", "Trochléaire", "Moteur", "Mésencéphale : face postérieure (le seul)"],
        ["V", "Trijumeau", "Mixte", "Pont : face antéro-latérale"],
        ["VI", "Abducens", "Moteur", "Sillon bulbo-pontique"],
        ["VII", "Facial", "Mixte", "Sillon bulbo-pontique"],
        ["VIII", "Vestibulo-cochléaire", "Sensoriel", "Sillon bulbo-pontique"],
        ["IX", "Glosso-pharyngien", "Mixte", "Sillon rétro-olivaire"],
        ["X", "Vague", "Mixte", "Sillon rétro-olivaire"],
        ["XI", "Accessoire", "Moteur", "Sillon rétro-olivaire"],
        ["XII", "Hypoglosse", "Moteur", "Sillon pré-olivaire"]])
      + ul(["Nerfs crâniens = <b>système nerveux périphérique</b> ; leurs noyaux sont dans le tronc cérébral.",
        "<b>Oculomoteurs</b> : III, IV, VI.",
        "Certains partagent des <b>noyaux communs</b> : noyau ambigu (IX, X, XI), noyau du tractus solitaire (VII, IX, X).",
        "Le X (vague) innerve aussi des viscères du thorax et de l'abdomen ; le XI, des muscles du cou."]),
    n: [["memo", "Moteurs : les trois de l'œil (III, IV, VI) et les deux derniers (XI, XII). Sensoriels : I, II, VIII. Mixtes : V, VII, IX, X."]] }]}
};

/* résumé du cours (onglet Résumé) : l'essentiel de chaque chapitre, repris des fiches (toute retouche se vérifie contre elles) */
H.essentiel = {
  moelle: ["Métamère : <b>racine dorsale</b> sensitive (porte le <b>ganglion spinal</b>), <b>racine ventrale</b> motrice ; leur réunion forme le <b>nerf spinal</b>, mixte.",
    "Substance grise centrale en H (cornes antérieures motrices, postérieures sensitives) ; substance blanche périphérique en trois <b>cordons</b>.",
    "Cordon postérieur : gracile (dedans) et cunéiforme (dehors). Cordon latéral : cortico-spinal latéral, rubro-spinal, spino-cérébelleux, spino-thalamique latéral. Cordon antérieur : cortico-spinal antérieur, vestibulo-, tecto-, olivo-spinal.",
    "« Spino-… » = ascendant ; « …-spinal » = descendant."],
  motricite: ["Motricité volontaire (axiale holocinétique, distale idiocinétique), automatique, réflexe.",
    "Mouvement volontaire : <b>intention</b> (préfrontal, limbique), <b>planification</b> (aire 6, AMS, noyaux gris centraux), <b>réalisation</b> (aire 4, motoneurone alpha).",
    "Voie pyramidale : <b>un seul neurone</b>, 1 à 2 millions de fibres ; aire 4 ; bras postérieur de la capsule interne ; pyramides bulbaires.",
    "<b>90 %</b> croisent au bas du bulbe (cortico-spinal latéral, cordon latéral) ; <b>10 %</b> croisent au segment (cortico-spinal antérieur, cordon antérieur) : 100 % croisé.",
    "Voie géniculée : bas du gyrus précentral, <b>genou</b> de la capsule interne, noyaux moteurs des nerfs crâniens. Paralysie faciale centrale : bas de l'hémiface opposée ; périphérique : toute l'hémiface du même côté."],
  extrapyr: ["Voies holocinétiques issues du tronc cérébral, descendant dans les cordons de la moelle.",
    "<b>Archéo</b> : réticulo-spinaux (médian facilitateur, latéral inhibiteur), vestibulo-spinal (équilibre).",
    "<b>Paléo</b> : rubro-spinal (noyau rouge, grands muscles des membres), tecto-spinal (tubercules quadrijumeaux, mouvements de la tête).",
    "<b>Néo</b> : olivo-spinal (olive, muscles synergiques du membre supérieur). Tecto- et olivo-spinal : renflement cervical seulement."],
  sensibilite: ["Trois neurones, deux relais. Lemniscale : tact épicritique, proprioception consciente, pallesthésie. Extra-lemniscale : tact protopathique, thermo-algique, proprioception inconsciente.",
    "Lemniscale : ganglion spinal → cordon postérieur homolatéral → noyaux gracile et cunéiforme → croise au bas du bulbe → lemnisque médian → VPL → bras postérieur → gyrus post-central.",
    "Spino-thalamique : ganglion spinal → corne postérieure → croise aussitôt (commissure blanche antérieure) → cordon latéral → VPL, VPM → S1, S2, insula, cingulaire.",
    "Spino-cérébelleux : direct (pédoncule cérébelleux inférieur), croisé (supérieur), vers le cervelet : proprioception inconsciente.",
    "Lésion d'une moitié de moelle : paralysie et tact fin du même côté, thermo-algique de l'autre côté."],
  arteres: ["Crosse : TABC à droite (carotide commune et subclavière droites), carotide commune gauche directe. Division carotidienne en C4.",
    "Carotide interne : sans collatérale au cou, foramen carotidien, rocher, <b>sinus caverneux</b> (siphon), ophtalmique ; terminales : ACA, ACM, choroïdienne antérieure, communicante postérieure.",
    "Vertébrale : subclavière, entre en <b>C6</b>, foramen magnum ; tronc basilaire au sillon bulbo-pontique, 2 ACP au sillon ponto-pédonculaire.",
    "Polygone de Willis : 1 communicante antérieure, 2 ACA, 2 communicantes postérieures, 2 ACP : suppléances.",
    "Branches profondes terminales (ischémie), corticales anastomotiques."],
  territoires: ["<b>ACA</b> : face interne des lobes frontal et pariétal, lobule paracentral (membre inférieur), corps calleux, cingulaire ; tête du caudé.",
    "<b>ACM</b> : face externe (F1-F3, précentral, post-central, insula, T1-T2) ; majeure partie de la capsule interne, putamen, claustrum.",
    "<b>ACP</b> : calcarine (vision), T3-T5 (hippocampe), O3-O5 ; thalamus, pédoncules cérébraux, plexus choroïdes du V3.",
    "Tronc cérébral : paramédianes, circonférentielles courtes et longues ; cérébelleuses postéro-inférieure (vertébrale), antéro-inférieure et supérieure (tronc basilaire)."],
  veines: ["Veines cérébrales : ne suivent pas les artères, sans valvules, paroi fine.",
    "Corticales : supérieures → SLS ; postéro-inférieures → sinus latéral ; antéro-inférieures → sinus caverneux.",
    "Profondes : veines cérébrales internes et basilaires → ampoule de Galien → sinus droit (avec le SLI) → torcular.",
    "SLS → torcular → sinus latéral (transverse puis sigmoïde) → veine jugulaire interne. Sinus caverneux : ophtalmiques ; drainé par les pétreux.",
    "Granulations de Pacchioni sur le SLS : résorption du LCR ; occlusion = hypertension intracrânienne."],
  rappels: ["Tronc cérébral : mésencéphale, pont, bulbe ; fait suite au diencéphale ; noyaux propres (noyau rouge, olive bulbaire) ; vascularisation vertébro-basilaire.",
    "12 paires crâniennes : 10 naissent du tronc cérébral (III à XII) ; nerfs du système nerveux périphérique.",
    "Sensoriels I, II, VIII ; moteurs III, IV, VI, XI, XII ; mixtes V, VII, IX, X. Oculomoteurs : III, IV, VI."]
};

/* chiffres à connaître */
H.chiffres = [
  { ch: "motricite", q: "Fibres de la voie pyramidale", r: "1 à 2 millions" },
  { ch: "motricite", q: "Neurones de la voie pyramidale", r: "Un seul, du cortex au motoneurone" },
  { ch: "motricite", q: "Fibres qui croisent au bas du bulbe", r: "90 % (cortico-spinal latéral) ; 10 % croisent au segment (cortico-spinal antérieur)" },
  { ch: "motricite", q: "Aire motrice primaire", r: "Aire 4 de Brodmann ; aire prémotrice : aire 6" },
  { ch: "sensibilite", q: "Neurones et relais d'une voie sensitive", r: "3 neurones, 2 relais" },
  { ch: "arteres", q: "Niveau de division de la carotide commune", r: "C4" },
  { ch: "arteres", q: "Entrée de l'artère vertébrale dans le canal transversaire", r: "C6 (elle passe en avant de C7)" },
  { ch: "arteres", q: "Artères du polygone de Willis", r: "7 : 1 communicante antérieure, 2 cérébrales antérieures, 2 communicantes postérieures, 2 cérébrales postérieures" },
  { ch: "arteres", q: "Branches terminales de la carotide interne", r: "4 : cérébrales antérieure et moyenne, choroïdienne antérieure, communicante postérieure" },
  { ch: "extrapyr", q: "Faisceaux limités au renflement cervical", r: "Tecto-spinal et olivo-spinal" },
  { ch: "territoires", q: "Types de branches du tronc cérébral", r: "3 : paramédianes, circonférentielles courtes, circonférentielles longues" },
  { ch: "territoires", q: "Artères cérébelleuses", r: "3 : postéro-inférieure, antéro-inférieure, supérieure" },
  { ch: "veines", q: "Groupes de veines corticales", r: "3 : supérieur, postéro-inférieur, antéro-inférieur" },
  { ch: "rappels", q: "Paires de nerfs crâniens nées du tronc cérébral", r: "10 (III à XII)" }
];

/* passages tombés au sujet d'entraînement */
H.marques = [
  ["me-metamere", "liste:Racine dorsale", "s1q1"],
  ["rp-tc", "liste:Trois étages", "s1q2"],
  ["rp-nerfs", "liste:Oculomoteurs", "s1q3"],
  ["mo-hierarchie", "Deux ensembles de voies motrices", "s1q4"],
  ["ep-tableau", "liste:Rubro-spinal", "s1q5"],
  ["mo-pyr-trajet", "liste:Cortico-spinal latéral", "s1q6"],
  ["se-modalites", "liste:Lemniscale", "s1q7"]
];
})();
