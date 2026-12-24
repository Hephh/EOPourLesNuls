/* Anatomie musculo-squelettique (P2, S1) : chapitres, propositions au format de l'examen et QCM de cours.
   Chargé par outils/anat-msq.html et par outils/revision.html (« À revoir », « Mes erreurs »), avec muscles.js et annales.js : données seulement.
   H.props : propositions vraies ou fausses, au format de la partie II du sujet blanc de janvier 2027 (15 propositions, 1 à 15 exactes) :
     [id, chapitre, exacte (1/0, null = à confirmer), proposition, explication]. x1 à x15 : les propositions A à O du sujet blanc.
   H.qcm : { id, ch, q, o: [[proposition, bonne (1/0), pourquoi]], e: explication }.
   Les id ne changent jamais (progression).
   Sources : cours de l'enseignement (membre supérieur : coude, avant-bras, poignet, main) ; rachis, thorax, cou, épaule, nerfs et vaisseaux :
   anatomie classique, cours non fournis (H.hors). Écarts entre le cours et une source fiable : notes « Corrigé » ou « À vérifier » des fiches. */
window.ANATMSQ = {
id: "anat-msq",
titre: "Anatomie musculo-squelettique",
nomCas: "sujet",
chapitres: {
  bras: "Muscles du bras",
  "coude-os": "Os du coude",
  coude: "Articulation et mouvements du coude",
  "avb-os": "Radius, ulna et leurs moyens d'union",
  pronosup: "Pronation et supination",
  "loge-ant": "Avant-bras : loge antérieure",
  "loge-post": "Avant-bras : loges latérale et postérieure",
  poignet: "Carpe et poignet",
  "main-os": "Os de la main",
  "main-art": "Articulations et mouvements de la main",
  "main-musc": "Muscles et aponévroses de la main",
  nerfs: "Nerfs et artères du membre supérieur",
  rachis: "Rachis cervical et thoracique",
  thorax: "Côtes, thorax et diaphragme",
  cou: "Muscles et fascias du cou",
  epaule: "Épaule et fosse axillaire"
},
// noms courts (filtres, étiquettes)
courts: { bras: "Bras", "coude-os": "Os du coude", coude: "Coude", "avb-os": "Radius et ulna", pronosup: "Pronosupination", "loge-ant": "Loge antérieure", "loge-post": "Loge postérieure", poignet: "Poignet", "main-os": "Os de la main", "main-art": "Mouvements de la main", "main-musc": "Muscles de la main", nerfs: "Nerfs et artères", rachis: "Rachis", thorax: "Thorax", cou: "Cou", epaule: "Épaule" },
// six parties : [identifiant, nom, chapitres, lettre des sujets d'annales]
parties: [
  ["bras", "Bras et coude", ["bras", "coude-os", "coude"], "b"],
  ["avantbras", "Avant-bras", ["avb-os", "pronosup", "loge-ant", "loge-post"], "a"],
  ["main", "Poignet et main", ["poignet", "main-os", "main-art", "main-musc"], "m"],
  ["nerfs", "Nerfs et vaisseaux", ["nerfs"], "n"],
  ["tronc", "Rachis, thorax et cou", ["rachis", "thorax", "cou"], "t"],
  ["epaule", "Épaule", ["epaule"], "e"]
],
// chapitres rédigés sans le cours correspondant
hors: ["nerfs", "rachis", "thorax", "cou", "epaule"]
};

(function () {
"use strict";
const H = window.ANATMSQ;

/* ================================================================ propositions */
H.props = [
/* sujet blanc de janvier 2027 (A à O) */
["x1", "bras", 1, "Le sillon du nerf radial parcourt obliquement la face postérieure de l'humérus de haut en bas et de dedans en dehors.", "Le nerf radial et l'artère profonde du bras y descendent, entre le vaste latéral (au-dessus) et le vaste médial (au-dessous)."],
["x2", "bras", 0, "Le chef long du biceps brachial s'insère sur le tubercule infraglénoïdal de la scapula.", "Tubercule supraglénoïdal. L'infraglénoïdal reçoit le chef long du triceps."],
["x3", "coude", 1, "Le ligament carré (ou ligament de Denucé) unit le bord inférieur de l'incisure radiale de l'ulna à la partie médiale du col du radius.", "Lame quadrilatère, presque horizontale, sous la tête radiale : elle renforce la capsule."],
["x4", "bras", 0, "La tubérosité radiale donne insertion au tendon distal du muscle brachial.", "Au biceps brachial. Le brachial se termine sur la tubérosité ulnaire, à la face antérieure du processus coronoïde."],
["x5", "loge-ant", 0, "Le muscle rond pronateur s'insère par deux chefs entre lesquels chemine le nerf ulnaire.", "Nerf médian. Le nerf ulnaire passe entre les deux chefs du fléchisseur ulnaire du carpe."],
["x6", "pronosup", null, "En pronation complète, le radius et l'ulna se croisent et leurs axes longitudinaux forment un angle d'environ 30°.", "Les diaphyses se croisent bien, mais l'angle de 30° ne figure pas dans le cours et n'a pas été retrouvé dans la littérature. Réponse à demander aux enseignants : proposition neutre dans la note."],
["x7", "poignet", 0, "L'hamulus de l'os hamatum délimite le bord latéral du canal carpien.", "Bord médial, avec le pisiforme. Bord latéral : tubercule du scaphoïde et crête du trapèze."],
["x8", "poignet", 1, "Le ligament radio-carpien palmaire est plus résistant que le ligament radio-carpien dorsal et limite l'extension du poignet.", "Le ligament radio-carpien antérieur est le plus puissant ; l'extension le met en tension."],
["x9", "thorax", 1, "Les vertèbres T11 et T12 ne possèdent aucune facette articulaire costale sur leurs processus transverses.", "Pas d'articulation costo-transversaire pour K11 et K12, côtes flottantes."],
["x10", "avb-os", 0, "Les fibres principales de la membrane interosseuse sont obliques de haut en bas et de l'ulna vers le radius.", "Du radius vers l'ulna : la couche antérieure, la plus importante, est oblique en bas et en dedans."],
["x11", "rachis", 0, "L'artère vertébrale traverse le foramen transversaire de toutes les vertèbres cervicales, de C7 à C1.", "De C6 à C1. Le foramen transversaire de C7 ne livre passage, en règle, qu'à des veines."],
["x12", "rachis", 1, "Les articulations unco-vertébrales siègent sur les faces latérales des plateaux vertébraux de C3 à C7.", "Uncus du plateau supérieur, en regard de l'échancrure du corps situé au-dessus."],
["x13", "cou", 1, "Le muscle scalène antérieur s'insère sur les tubercules antérieurs de C3 à C6 et se termine sur le tubercule de Lisfranc de la 1re côte.", "Ce tubercule sépare le sillon de la veine subclavière, en avant, de celui de l'artère, en arrière."],
["x14", "thorax", 1, "La facette articulaire costale supérieure d'une vertèbre thoracique type répond à la côte de même numéro.", "La facette inférieure répond à la côte suivante : T5 reçoit K5 en haut et K6 en bas."],
["x15", "rachis", 1, "La contraction unilatérale du muscle multifide entraîne une extension, une inclinaison homolatérale et une rotation controlatérale.", "Muscle transversaire-épineux : il tire l'épineuse vers son côté, donc le corps tourne de l'autre côté."],

/* bras */
["br1", "bras", 1, "Le brachial naît de la moitié inférieure de l'humérus et se termine sur la tubérosité ulnaire.", "Tubérosité ulnaire : face antérieure du processus coronoïde."],
["br2", "bras", 0, "Le muscle coraco-brachial est traversé par le nerf radial.", "Par le nerf musculo-cutané, qui l'innerve."],
["br3", "bras", 1, "Le tendon du chef long du biceps brachial est intra-capsulaire et extra-synovial.", "Il traverse l'articulation gléno-humérale, puis glisse dans le sillon intertuberculaire."],
["br4", "bras", 0, "Le chef long du triceps brachial naît du processus coracoïde.", "Du tubercule infraglénoïdal. Le coracoïde reçoit le chef court du biceps, le coraco-brachial et le petit pectoral."],
["br5", "bras", 1, "Le biceps brachial est à la fois fléchisseur du coude et supinateur de l'avant-bras.", "Sa terminaison sur la tubérosité radiale enroule le tendon autour du radius en pronation."],
["br6", "bras", 0, "Le brachial est fléchisseur du coude et supinateur de l'avant-bras.", "Fléchisseur seulement : il se termine sur l'ulna, qui ne tourne pas."],
["br7", "bras", 1, "Le vaste latéral du triceps naît au-dessus du sillon du nerf radial, le vaste médial au-dessous.", "Le sillon sépare les deux insertions sur la face postérieure de l'humérus."],
["br8", "bras", 1, "Le coraco-brachial, le brachial et le biceps brachial sont innervés par le nerf musculo-cutané.", "Nerf de la loge antérieure du bras."],
["br9", "bras", 0, "L'anconé est innervé par le nerf ulnaire.", "Par le nerf radial, comme le triceps."],
["br10", "bras", 1, "Le triceps brachial se termine sur la face supérieure de l'olécrâne.", "Partie postérieure de la face, avec un débord sur les faces latérales ; la capsule s'insère en avant."],
["br11", "bras", 0, "Le chef court du biceps brachial naît du tubercule supraglénoïdal de la scapula.", "Du sommet du processus coracoïde, avec le coraco-brachial. Le tubercule supraglénoïdal reçoit le chef long."],
["br12", "bras", 0, "Le chef long du triceps passe en arrière du petit rond.", "En avant du petit rond et en arrière du grand rond : il sépare les espaces axillaires."],
["br13", "bras", 1, "L'anconé naît de la face postérieure de l'épicondyle latéral et stabilise le coude en extension.", "Il se termine sur la face latérale de l'olécrâne et le haut de la face postérieure de l'ulna."],
["br14", "bras", 1, "Le biceps brachial n'a aucune insertion sur l'humérus.", "De la scapula au radius : il croise l'épaule et le coude."],

/* os du coude */
["os1", "coude-os", 1, "La palette humérale est déjetée en avant et forme un angle de 45° avec la diaphyse.", "Cette orientation augmente l'amplitude de la flexion."],
["os2", "coude-os", 0, "La joue latérale de la trochlée descend plus bas que la joue médiale.", "La joue médiale est la plus volumineuse et la plus basse : elle participe au valgus du coude."],
["os3", "coude-os", 1, "Le capitulum est une demi-sphère qui regarde en avant et en bas.", "Arc de 180°, implanté à la face antérieure."],
["os4", "coude-os", 0, "Le capitulum est visible sur la face postérieure de l'humérus.", "Implanté à la face antérieure ; la trochlée, elle, s'enroule jusqu'en arrière."],
["os5", "coude-os", 1, "La fossette coronoïdienne, au-dessus de la trochlée, reçoit le processus coronoïde en flexion.", "En arrière, la fossette olécranienne reçoit l'olécrâne en extension."],
["os6", "coude-os", 0, "Le nerf ulnaire passe en avant de l'épicondyle médial.", "En arrière, dans une gouttière verticale."],
["os7", "coude-os", 1, "L'incisure trochléaire est formée par la face antérieure de l'olécrâne et la face supérieure du processus coronoïde.", "Les deux surfaces sont séparées par un sillon transversal."],
["os8", "coude-os", 0, "L'incisure radiale de l'ulna occupe la face médiale du processus coronoïde.", "La face latérale : elle répond au pourtour de la tête radiale."],
["os9", "coude-os", 1, "La face supérieure de la tête radiale comprend une cupule et un biseau.", "Cupule pour le capitulum, biseau pour la zone conoïde."],
["os10", "coude-os", 0, "La tubérosité radiale est située à la face latérale du radius.", "Partie antéro-médiale, à la jonction du col et de la diaphyse."],
["os11", "coude-os", 1, "L'épicondyle médial est plus saillant et descend plus bas que l'épicondyle latéral.", "Cinq muscles épitrochléens s'y insèrent."],
["os12", "coude-os", 0, "La trochlée humérale décrit un arc de 180°.", "Arc de 330°. 180° : le capitulum ; 190° : l'incisure trochléaire."],
["os13", "coude-os", 1, "Les becs olécranien et coronoïdien sont intra-capsulaires.", "La capsule s'attache au pourtour de l'incisure, sauf au niveau des becs."],
["os14", "coude-os", 0, "Le long palmaire et le fléchisseur radial du carpe naissent de l'épicondyle latéral.", "De l'épicondyle médial, avec le rond pronateur, le fléchisseur ulnaire du carpe et le fléchisseur superficiel."],
["os15", "coude-os", 1, "La trochlée est plus large en arrière qu'en avant.", "Poulie à deux joues séparées par une gorge oblique."],

/* coude */
["co1", "coude", 1, "L'articulation huméro-ulnaire est trochléenne, l'huméro-radiale est une énarthrose et la radio-ulnaire proximale est une trochoïde.", "Trois types articulaires dans une seule cavité."],
["co2", "coude", 0, "Le coude comporte trois cavités articulaires séparées.", "Une seule cavité, une capsule, une synoviale."],
["co3", "coude", 1, "Le ligament annulaire s'insère sur les bords antérieur et postérieur de l'incisure radiale de l'ulna.", "Il cravate la tête radiale."],
["co4", "coude", 0, "Le ligament annulaire s'insère sur le col du radius.", "Aucune insertion sur le radius, qui tourne librement dans l'anneau."],
["co5", "coude", 1, "Le bord inférieur du ligament annulaire est plus étroit que le bord supérieur, ce qui retient la tête radiale.", "Forme d'entonnoir."],
["co6", "coude", 1, "Le ligament latéral interne est le plus puissant des ligaments du coude.", "Trois faisceaux : antérieur, moyen, postérieur (Bardinet)."],
["co7", "coude", 0, "Le faisceau postérieur du ligament latéral interne se termine sur le radius.", "Sur la face médiale de l'olécrâne (ligament de Bardinet)."],
["co8", "coude", 0, "Le ligament latéral externe s'insère sur la tête radiale.", "Ses faisceaux antérieur et moyen la cravatent et se confondent avec le ligament annulaire ; ils se terminent sur l'ulna."],
["co9", "coude", 1, "La flexion du coude atteint 145° en actif et 160° en passif.", "L'actif est arrêté par le contact des masses musculaires."],
["co10", "coude", 0, "Le biceps brachial a son maximum d'efficacité coude en extension.", "À 90° de flexion."],
["co11", "coude", 1, "Il existe un valgus physiologique du coude de 170° en position anatomique.", "Angle entre l'humérus et l'ulna, ouvert en dehors."],
["co12", "coude", 0, "L'extension du coude est limitée par la butée du processus coronoïde dans sa fossette.", "Par la butée du bec olécranien dans la fossette olécranienne. Le coronoïde limite la flexion."],
["co13", "coude", 1, "En fin de flexion passive, la tête radiale bute dans la fossette radiale.", "Avec le bec coronoïdien dans la fossette coronoïdienne."],
["co14", "coude", 0, "Le brachio-radial est extenseur du coude.", "Fléchisseur, maximum à 110-120°, bien qu'innervé par le nerf radial."],
["co15", "coude", 1, "En extension, l'articulation huméro-ulnaire résiste mieux à la traction que l'huméro-radiale.", "Crochet ulnaire, ligaments latéraux et muscles contre ligament annulaire et biceps."],
["co16", "coude", 1, "La tension des faisceaux antérieurs des ligaments latéraux limite l'extension du coude.", "Les faisceaux postérieurs limitent la flexion."],
["co17", "coude", 1, "Le triceps est le plus efficace entre 20 et 30° de flexion du coude.", "Sa force est alors perpendiculaire au bras de levier : composante centrale nulle."],

/* radius, ulna, moyens d'union */
["ab1", "avb-os", 1, "Dans le plan frontal, le radius est concave en dehors dans sa partie supérieure et concave en dedans dans sa partie inférieure.", "Courbures indispensables à la pronosupination."],
["ab2", "avb-os", 0, "Le processus styloïde de l'ulna descend plus bas que celui du radius.", "Le processus styloïde du radius descend 1 à 1,5 cm plus bas."],
["ab3", "avb-os", 1, "La face inférieure du radius répond au scaphoïde en dehors et au lunatum en dedans.", "Une crête sépare les deux champs."],
["ab4", "avb-os", 0, "L'incisure ulnaire du radius s'articule avec le pourtour de la tête radiale.", "Avec le pourtour de la tête de l'ulna."],
["ab5", "avb-os", 1, "Le ligament triangulaire est tendu de la base du processus styloïde de l'ulna au bord inférieur de l'incisure ulnaire du radius.", "Sommet médial, base latérale."],
["ab6", "avb-os", 0, "La tête de l'ulna s'articule directement avec le lunatum.", "Le ligament triangulaire les sépare."],
["ab7", "avb-os", 1, "La membrane interosseuse unit le bord médial du radius au bord latéral de l'ulna.", "Les deux « crêtes interosseuses »."],
["ab8", "avb-os", 0, "La corde oblique (de Weitbrecht) s'étend de la tubérosité radiale au processus styloïde de l'ulna.", "Du processus coronoïde au radius, sous la tubérosité radiale : oblique en bas et en dehors."],
["ab9", "avb-os", 1, "L'articulation radio-ulnaire distale est une trochoïde.", "Comme la proximale."],
["ab10", "avb-os", 0, "Le tiers inférieur de la face antérieure du radius donne insertion au long fléchisseur du pouce.", "Au carré pronateur. Le long fléchisseur du pouce occupe les deux tiers supérieurs."],
["ab11", "avb-os", 1, "Le ligament triangulaire est à la fois un moyen d'union et une surface articulaire.", "Encroûté de cartilage sur ses deux faces."],
["ab12", "avb-os", 0, "La membrane interosseuse résiste mieux au cisaillement qu'à l'écartement des deux os.", "90 kg à l'écartement, 65 kg au cisaillement."],
["ab13", "avb-os", 1, "La face postéro-latérale de l'ulna reçoit, de haut en bas, le long abducteur du pouce, le court extenseur du pouce, le long extenseur du pouce et l'extenseur de l'index.", "Champ latéral de la face, sous l'anconé."],
["ab14", "avb-os", 0, "La tête de l'ulna est son extrémité supérieure.", "Son extrémité inférieure. L'extrémité supérieure porte l'olécrâne et le processus coronoïde."],
["ab15", "avb-os", 1, "Le rond pronateur se termine au sommet de la courbure pronatrice du radius.", "Partie moyenne de la face latérale."],
["ab16", "avb-os", 0, "La couche postérieure de la membrane interosseuse est la plus importante.", "La couche antérieure, oblique en bas et en dedans."],

/* pronation et supination */
["ps1", "pronosup", 1, "Coude fléchi à 90°, la pronation porte la paume de la main vers le bas et le pouce en dedans.", "Position de référence : paume en dedans, pouce en haut."],
["ps2", "pronosup", 0, "L'amplitude de la supination est de 45°.", "90°. Pronation : 85°."],
["ps3", "pronosup", 1, "En fin de supination, les diaphyses du radius et de l'ulna sont parallèles.", "Elles se croisent en pronation, le radius en avant."],
["ps4", "pronosup", 0, "Pendant la pronation, l'ulna tourne autour du radius, supposé fixe.", "Le radius tourne autour de l'ulna, supposée fixe."],
["ps5", "pronosup", 1, "Les muscles moteurs de la supination sont le biceps brachial et le supinateur.", "Traction au sommet de la courbure pour le biceps, déroulement pour le supinateur."],
["ps6", "pronosup", 0, "Le carré pronateur agit par traction au sommet de la courbure du radius, le rond pronateur par déroulement.", "Inversion : déroulement pour le carré, traction pour le rond."],
["ps7", "pronosup", 1, "La pronation est limitée par la tension du ligament radio-ulnaire inférieur postérieur.", "La supination, par celle de l'antérieur."],
["ps8", "pronosup", 1, "La tension du ligament carré limite la pronation et la supination.", "Il s'enroule autour du col du radius dans les deux sens."],
["ps9", "pronosup", 0, "L'axe de la pronosupination joint l'épicondyle médial au processus styloïde du radius.", "Il joint les centres des deux articulations radio-ulnaires : tête radiale et tête ulnaire."],
["ps10", "pronosup", 1, "La diaphyse radiale décrit un tronc de cône pendant la pronosupination.", "Son axe passe par le centre des deux articulations radio-ulnaires."],
["ps11", "pronosup", 1, "Le ligament triangulaire balaie la face inférieure de la tête ulnaire pendant la pronosupination.", "Il suit le radius, sur lequel sa base est fixée."],
["ps12", "pronosup", 0, "Les articulations radio-ulnaires proximale et distale fonctionnent indépendamment l'une de l'autre.", "Elles sont mécaniquement liées."],
["ps13", "pronosup", 0, "La supination est limitée par la compression des muscles antérieurs entre les deux diaphyses.", "C'est la pronation."],
["ps14", "pronosup", 1, "La supination est limitée par le contact du bord postérieur de l'incisure ulnaire du radius sur la styloïde ulnaire.", "S'y ajoutent les tensions du ligament carré, du ligament radio-ulnaire antérieur et de la membrane interosseuse."],
["ps15", "pronosup", 0, "Le nerf radial commande les muscles pronateurs de l'avant-bras.", "Le nerf médian : rond pronateur et carré pronateur."],

/* loge antérieure */
["la1", "loge-ant", 1, "Le rond pronateur se termine à la partie moyenne de la face latérale du radius.", "Au sommet de la courbure pronatrice."],
["la2", "loge-ant", 0, "Le carré pronateur occupe les deux tiers supérieurs de l'avant-bras.", "Le tiers inférieur."],
["la3", "loge-ant", 1, "Le fléchisseur radial du carpe se termine sur la base du deuxième métacarpien.", "Avec une expansion au troisième."],
["la4", "loge-ant", 0, "Le fléchisseur superficiel des doigts se termine sur la phalange distale des quatre derniers doigts.", "Sur la phalange moyenne ; le fléchisseur profond atteint la distale."],
["la5", "loge-ant", 1, "Le tendon du fléchisseur profond des doigts traverse la division du tendon du fléchisseur superficiel.", "Superficiel perforé, profond perforant."],
["la6", "loge-ant", 1, "Le fléchisseur profond des doigts reçoit une double innervation : nerf médian et nerf ulnaire.", "Médian pour l'index et le médius, ulnaire pour l'annulaire et l'auriculaire."],
["la7", "loge-ant", 0, "Le fléchisseur ulnaire du carpe est innervé par le nerf médian.", "Par le nerf ulnaire."],
["la8", "loge-ant", 1, "Le nerf ulnaire passe entre les deux chefs du fléchisseur ulnaire du carpe.", "Entre le chef huméral et le chef ulnaire, à la sortie de la gouttière épitrochléo-olécranienne."],
["la9", "loge-ant", 0, "Le tendon du long palmaire passe dans le canal carpien.", "En avant du rétinaculum des fléchisseurs, vers l'aponévrose palmaire."],
["la10", "loge-ant", 1, "Le tendon du fléchisseur radial du carpe glisse dans la gouttière du trapèze.", "Dans un tunnel propre, séparé du canal carpien."],
["la11", "loge-ant", 1, "Le carré pronateur est innervé par le nerf médian, par son rameau interosseux antérieur.", "Comme le long fléchisseur du pouce et la moitié latérale du fléchisseur profond."],
["la12", "loge-ant", 0, "Le long fléchisseur du pouce naît de la face antérieure de l'ulna.", "De la face antérieure du radius, deux tiers supérieurs."],
["la13", "loge-ant", 1, "Le fléchisseur ulnaire du carpe se termine sur le pisiforme.", "Avec des expansions vers l'hamatum et les derniers métacarpiens."],
["la14", "loge-ant", 0, "Le fléchisseur radial du carpe est adducteur du poignet.", "Fléchisseur et abducteur (inclinaison radiale)."],
["la15", "loge-ant", 0, "Le carré pronateur est le muscle le plus superficiel de la loge antérieure.", "Le plus profond, plaqué sur les deux os et la membrane interosseuse."],
["la16", "loge-ant", 1, "Les muscles épitrochléens superficiels sont le rond pronateur, le fléchisseur radial du carpe, le long palmaire et le fléchisseur ulnaire du carpe.", "De dehors en dedans ; le fléchisseur superficiel des doigts est en dessous."],

/* loges latérale et postérieure */
["lp1", "loge-post", 1, "Le brachio-radial est fléchisseur du coude bien qu'innervé par le nerf radial.", "Exception à retenir : le nerf radial commande surtout des extenseurs."],
["lp2", "loge-post", 0, "Le brachio-radial se termine sur la base du deuxième métacarpien.", "Sur la base du processus styloïde du radius."],
["lp3", "loge-post", 1, "Le long extenseur radial du carpe se termine sur la base du deuxième métacarpien et le court sur celle du troisième.", "Long : M2 ; court : M3 (processus styloïde)."],
["lp4", "loge-post", 0, "Le supinateur naît de l'épicondyle médial.", "De l'épicondyle latéral et de l'ulna."],
["lp5", "loge-post", 1, "La branche profonde du nerf radial passe entre les deux faisceaux du supinateur.", "Elle peut y être comprimée (arcade du supinateur)."],
["lp6", "loge-post", 1, "Le long abducteur et le court extenseur du pouce limitent la tabatière anatomique en avant.", "Le long extenseur du pouce la limite en arrière."],
["lp7", "loge-post", 0, "Le long extenseur du pouce se termine sur la phalange proximale du pouce.", "Sur la phalange distale ; le court extenseur s'arrête à la proximale."],
["lp8", "loge-post", 1, "L'artère radiale traverse la tabatière anatomique.", "Contre le scaphoïde et le trapèze, qui en forment le plancher."],
["lp9", "loge-post", 0, "L'extenseur ulnaire du carpe est abducteur du poignet.", "Extenseur et adducteur (inclinaison ulnaire)."],
["lp10", "loge-post", 1, "L'extenseur ulnaire du carpe se termine sur le tubercule médial de la base du cinquième métacarpien.", ""],
["lp11", "loge-post", 1, "Les muscles des loges latérale et postérieure de l'avant-bras sont tous innervés par le nerf radial.", "Tronc du nerf, puis branche profonde."],
["lp12", "loge-post", 0, "Le court extenseur radial du carpe naît du bord latéral de l'humérus, comme le brachio-radial.", "De l'épicondyle latéral. Le brachio-radial et le long extenseur radial naissent plus haut, sur le bord latéral."],
["lp13", "loge-post", 1, "Le long abducteur du pouce se termine sur la base du premier métacarpien.", "Partie latérale de la base."],
["lp14", "loge-post", 0, "Le scaphoïde et le trapèze forment le toit de la tabatière anatomique.", "Le plancher. Toit : peau et tissu sous-cutané, avec la branche superficielle du nerf radial."],
["lp15", "loge-post", 1, "L'extenseur des doigts, l'extenseur du petit doigt et l'extenseur ulnaire du carpe naissent de l'épicondyle latéral.", "Avec le court extenseur radial du carpe et le supinateur."],
["lp16", "loge-post", 0, "L'extenseur de l'index naît de l'épicondyle latéral.", "De la face postérieure de l'ulna : plan profond."],

/* carpe et poignet */
["po1", "poignet", 1, "La première rangée du carpe comprend, de dehors en dedans, le scaphoïde, le lunatum, le triquetrum et le pisiforme.", "Deuxième rangée : trapèze, trapézoïde, capitatum, hamatum."],
["po2", "poignet", 0, "Le capitatum appartient à la première rangée du carpe.", "À la deuxième ; c'est le plus volumineux des os du carpe."],
["po3", "poignet", 1, "Le trapèze s'articule avec la base du premier métacarpien par une surface en forme de selle.", "Articulation toroïde, base de la mobilité du pouce."],
["po4", "poignet", 0, "Le pisiforme s'articule avec l'hamatum.", "Seulement avec le triquetrum, en avant duquel il est placé."],
["po5", "poignet", 1, "L'articulation radio-carpienne est une condylienne.", "Deux degrés de liberté."],
["po6", "poignet", 0, "Le condyle carpien est formé par le trapèze, le trapézoïde et le capitatum.", "Par le scaphoïde, le lunatum, le triquetrum et leurs ligaments interosseux."],
["po7", "poignet", 1, "La flexion du poignet se fait surtout dans l'articulation radio-carpienne, l'extension surtout dans la médio-carpienne.", "Flexion 50° + 35°, extension 35° + 50°."],
["po8", "poignet", 0, "L'abduction du poignet est plus ample que l'adduction.", "Abduction 15°, adduction 45°."],
["po9", "poignet", 1, "L'abduction du poignet est limitée par la butée du tubercule du scaphoïde sur la styloïde radiale.", "Puis du trapèze sur le scaphoïde."],
["po10", "poignet", 1, "L'abduction du poignet est assurée par le fléchisseur radial et le long extenseur radial du carpe.", "Les deux muscles « radiaux » opposés se neutralisent en flexion-extension."],
["po11", "poignet", 0, "Le fléchisseur ulnaire et l'extenseur ulnaire du carpe portent la main en inclinaison radiale.", "En inclinaison ulnaire (adduction)."],
["po12", "poignet", 1, "Le rétinaculum des fléchisseurs s'attache en dehors au scaphoïde et au trapèze, en dedans au pisiforme et à l'hamulus de l'hamatum.", "Il ferme la gouttière carpienne en avant."],
["po13", "poignet", 0, "L'artère radiale passe en avant du pisiforme.", "L'artère et le nerf ulnaires passent contre son bord latéral. L'artère radiale croise le scaphoïde, en dehors."],
["po14", "poignet", 1, "La face inférieure du lunatum coiffe la tête du capitatum.", "Croissant concave en bas."],
["po15", "poignet", 0, "Le ligament latéral externe de l'articulation radio-carpienne naît du sommet de la styloïde ulnaire.", "De la styloïde radiale ; le ligament latéral interne naît de la styloïde ulnaire."],
["po16", "poignet", 1, "La cavité glénoïdale antébrachiale est formée par le radius en dehors et le ligament triangulaire en dedans.", "L'ulna ne répond pas directement au carpe."],
["po17", "poignet", 0, "L'axe de l'abduction et de l'adduction du poignet passe par la tête de l'ulna.", "Par la tête du capitatum, d'avant en arrière."],
["po18", "poignet", 1, "Une échancrure de la face latérale du scaphoïde répond au passage de l'artère radiale.", ""],

/* os de la main */
["mo1", "main-os", 1, "La base du premier métacarpien est en forme de selle.", "Elle répond à la face inférieure du trapèze."],
["mo2", "main-os", 0, "Chacun des cinq doigts possède trois phalanges.", "Le pouce n'en a que deux."],
["mo3", "main-os", 1, "Le court extenseur radial du carpe s'insère sur le processus styloïde du troisième métacarpien.", "Saillie postéro-latérale de la base."],
["mo4", "main-os", 0, "La base du cinquième métacarpien s'articule avec le capitatum.", "Avec l'hamatum, comme celle du quatrième."],
["mo5", "main-os", 1, "Le deuxième métacarpien est le plus long.", "Base bituberculeuse et fourchue."],
["mo6", "main-os", 1, "La base du deuxième métacarpien s'articule avec le trapèze, le trapézoïde et le capitatum.", "Articulation la plus fixe de la main."],
["mo7", "main-os", 0, "Le long extenseur du pouce s'insère sur la base du premier métacarpien.", "Sur la phalange distale du pouce. La base de M1 reçoit le long abducteur."],
["mo8", "main-os", 1, "Le fléchisseur superficiel des doigts s'insère sur les bords latéraux de la phalange moyenne.", ""],
["mo9", "main-os", 0, "Le fléchisseur profond des doigts s'insère sur la face dorsale de la phalange distale.", "Sur la face palmaire de sa base ; l'extenseur est à la face dorsale."],
["mo10", "main-os", 1, "L'hamatum porte un crochet, l'hamulus, sur sa face antérieure.", "Il limite en dedans le canal carpien."],
["mo11", "main-os", 0, "La tête des métacarpiens s'articule avec la deuxième rangée du carpe.", "La base s'articule avec le carpe ; la tête, avec la phalange proximale."],
["mo12", "main-os", 1, "L'adducteur du pouce se termine sur le tubercule médial de la base de la phalange proximale du pouce.", "Le court fléchisseur et le court abducteur se terminent sur le tubercule latéral."],
["mo13", "main-os", 0, "Le quatrième métacarpien est le plus volumineux.", "Il est très grêle. M3 est le plus gros des doigts longs, M1 court et volumineux."],

/* articulations et mouvements de la main */
["ma1", "main-art", 1, "L'articulation trapézo-métacarpienne du pouce est une toroïde (emboîtement réciproque).", "Distincte des autres carpo-métacarpiennes, qui sont des arthrodies."],
["ma2", "main-art", 0, "Les articulations interphalangiennes sont des condyliennes.", "Des trochléennes : flexion et extension seulement."],
["ma3", "main-art", 1, "Les articulations métacarpo-phalangiennes sont des condyliennes.", ""],
["ma4", "main-art", 0, "Les mouvements de latéralité des métacarpo-phalangiennes sont maximaux en flexion.", "En extension : les ligaments latéraux sont alors détendus."],
["ma5", "main-art", 1, "Les ligaments latéraux des métacarpo-phalangiennes se tendent en flexion.", "Leur origine est en arrière du centre de courbure de la tête."],
["ma6", "main-art", 1, "La flexion des interphalangiennes proximales dépasse 90°.", "Celle des distales reste inférieure à 90°."],
["ma7", "main-art", 0, "L'articulation carpo-métacarpienne de l'index est la plus mobile des quatre derniers doigts.", "La plus fixe."],
["ma8", "main-art", 1, "La flexion de la métacarpo-phalangienne augmente du deuxième au cinquième doigt.", "90° pour l'index."],
["ma9", "main-art", 0, "Le fléchisseur superficiel des doigts fléchit la phalange distale.", "La phalange moyenne ; le profond fléchit la distale."],
["ma10", "main-art", 1, "Les lombricaux étendent P2 et P3 quelle que soit la position de la métacarpo-phalangienne.", "Les interosseux ne le font que si elle est en extension."],
["ma11", "main-art", 1, "L'opposition du pouce associe antépulsion, adduction et rotation interne du premier métacarpien.", "Rotation automatique, par déplacement autour des deux axes de la trapézo-métacarpienne."],
["ma12", "main-art", 0, "La phalange proximale est étendue par les interosseux.", "Par l'extenseur des doigts. Les interosseux la fléchissent."],
["ma13", "main-art", 1, "Le fibro-cartilage de la métacarpo-phalangienne du pouce contient deux os sésamoïdes.", ""],
["ma14", "main-art", 0, "Le court fléchisseur du pouce fléchit l'interphalangienne du pouce.", "Le long fléchisseur : le court s'arrête à la phalange proximale."],
["ma15", "main-art", 1, "L'extension de l'interphalangienne proximale tend le ligament rétinaculaire et entraîne l'extension passive de la distale.", "La flexion de la distale entraîne, à l'inverse, celle de la proximale."],
["ma16", "main-art", 0, "La métacarpo-phalangienne du pouce permet une flexion active de 120°.", "60 à 70° en actif, 80 à 90° en passif."],

/* muscles et aponévroses de la main */
["mm1", "main-musc", 1, "L'opposant du pouce est innervé par le nerf médian.", "Par le rameau thénarien, récurrent."],
["mm2", "main-musc", 0, "L'adducteur du pouce est innervé par le nerf médian.", "Par la branche profonde du nerf ulnaire."],
["mm3", "main-musc", 1, "Le court fléchisseur du pouce reçoit une double innervation.", "Nerf médian pour le faisceau superficiel, nerf ulnaire pour le profond."],
["mm4", "main-musc", 1, "Les interosseux dorsaux écartent les doigts de l'axe de la main, les palmaires les rapprochent.", "Dorsaux : abduction ; palmaires : adduction."],
["mm5", "main-musc", 0, "L'axe de la main passe par le deuxième doigt.", "Par le troisième doigt et le troisième métacarpien."],
["mm6", "main-musc", 1, "Les lombricaux naissent des tendons du fléchisseur profond des doigts.", "Aucune insertion osseuse d'origine."],
["mm7", "main-musc", 0, "Les deux lombricaux latéraux sont innervés par le nerf ulnaire.", "Par le nerf médian. Les deux médiaux dépendent du nerf ulnaire."],
["mm8", "main-musc", 1, "Tous les muscles interosseux sont innervés par la branche profonde du nerf ulnaire.", ""],
["mm9", "main-musc", 0, "Le nerf ulnaire traverse le canal carpien avec les tendons fléchisseurs.", "Il passe en avant du rétinaculum, avec l'artère ulnaire. Le canal carpien contient le nerf médian."],
["mm10", "main-musc", 1, "L'aponévrose palmaire moyenne est triangulaire, à sommet supérieur, et prolonge le tendon du long palmaire.", ""],
["mm11", "main-musc", 0, "L'aponévrose palmaire moyenne donne cinq bandelettes prétendineuses.", "Quatre, en avant des tendons fléchisseurs des quatre derniers doigts."],
["mm12", "main-musc", 1, "L'éminence thénar comprend le court abducteur, le court fléchisseur, l'opposant et l'adducteur du pouce.", ""],
["mm13", "main-musc", 0, "Le court abducteur du pouce appartient à l'éminence hypothénar.", "À l'éminence thénar. Hypothénar : muscles du petit doigt."],
["mm14", "main-musc", 0, "Les interosseux dorsaux sont au nombre de trois.", "Quatre, un par espace interosseux."],
["mm15", "main-musc", 1, "Les interosseux fléchissent la phalange proximale et étendent les deux autres.", "Extension de P2 et P3 si la métacarpo-phalangienne est en extension."],
["mm16", "main-musc", 1, "Les muscles de l'éminence hypothénar sont innervés par le nerf ulnaire.", ""],
["mm17", "main-musc", 0, "Le court abducteur du pouce est innervé par le nerf radial.", "Par le nerf médian. Le nerf radial ne commande aucun muscle intrinsèque de la main."],

/* nerfs et artères */
["ne1", "nerfs", 1, "Le nerf médian naît de deux racines, issues des faisceaux latéral et médial du plexus brachial.", "Elles s'unissent en avant de l'artère axillaire."],
["ne2", "nerfs", 0, "Le nerf axillaire et le nerf radial naissent du faisceau latéral du plexus brachial.", "Du faisceau postérieur."],
["ne3", "nerfs", 1, "Au bras, le nerf ulnaire traverse la cloison intermusculaire médiale pour gagner la loge postérieure.", "Il rejoint ensuite la gouttière située derrière l'épicondyle médial."],
["ne4", "nerfs", 0, "Le nerf médian innerve le biceps brachial.", "Nerf musculo-cutané. Le nerf médian ne donne aucun muscle au bras."],
["ne5", "nerfs", 1, "Le nerf médian assure la sensibilité de la pulpe du pouce, de l'index et du médius.", "Et de la moitié latérale de l'annulaire."],
["ne6", "nerfs", 0, "La sensibilité du cinquième doigt dépend du nerf radial.", "Du nerf ulnaire, faces palmaire et dorsale."],
["ne7", "nerfs", 1, "L'arcade palmaire superficielle est formée principalement par l'artère ulnaire.", "L'arcade profonde, par l'artère radiale."],
["ne8", "nerfs", 0, "L'artère brachiale se divise en artères radiale et ulnaire au milieu du bras.", "Au pli du coude, en regard du col du radius."],
["ne9", "nerfs", 1, "Le pouls radial se prend entre le tendon du brachio-radial et celui du fléchisseur radial du carpe.", "Contre l'extrémité inférieure du radius."],
["ne10", "nerfs", 0, "Au poignet, le nerf ulnaire passe en dedans du pisiforme.", "En dehors de lui, avec l'artère ulnaire, plus latérale encore."],
["ne11", "nerfs", 1, "À l'avant-bras, le nerf médian descend entre le fléchisseur superficiel et le fléchisseur profond des doigts.", "Après son passage entre les deux chefs du rond pronateur."],
["ne12", "nerfs", 0, "Le nerf ulnaire innerve le rond pronateur et le fléchisseur radial du carpe.", "Le nerf médian. À l'avant-bras, l'ulnaire ne donne que le fléchisseur ulnaire du carpe et la moitié médiale du fléchisseur profond."],
["ne13", "nerfs", 1, "Le nerf radial chemine à la face postérieure de l'humérus avec l'artère profonde du bras.", "Il y est exposé en cas de fracture de la diaphyse."],
["ne14", "nerfs", 0, "L'arcade palmaire superficielle est située en arrière des tendons fléchisseurs.", "En avant, sous l'aponévrose palmaire. L'arcade profonde est en arrière, contre les métacarpiens."],
["ne15", "nerfs", 1, "Le nerf radial se divise au pli du coude en une branche superficielle sensitive et une branche profonde motrice.", "En avant de l'épicondyle latéral."],

/* rachis */
["ra1", "rachis", 1, "L'articulation entre la dent de l'axis et l'arc antérieur de l'atlas est une trochoïde.", "Pivot de la rotation de la tête."],
["ra2", "rachis", 0, "L'atlas possède un corps vertébral et un processus épineux.", "Ni l'un ni l'autre : deux masses latérales, deux arcs, un tubercule postérieur."],
["ra3", "rachis", 1, "Les ligaments jaunes unissent les lames de deux vertèbres voisines.", "Riches en fibres élastiques, ils freinent la flexion et aident au redressement."],
["ra4", "rachis", 0, "Le ligament longitudinal postérieur est situé en arrière de la moelle spinale.", "En avant d'elle : il tapisse la face postérieure des corps et des disques, dans le canal vertébral."],
["ra5", "rachis", 1, "Le ligament longitudinal antérieur limite l'extension du rachis.", "Le postérieur limite la flexion."],
["ra6", "rachis", 1, "Pendant la flexion du rachis, le noyau pulpeux du disque se déplace vers l'arrière.", "Le disque s'écrase en avant et s'ouvre en arrière."],
["ra7", "rachis", 0, "Au rachis cervical inférieur, l'inclinaison latérale s'accompagne d'une rotation du côté opposé.", "Du même côté : l'orientation des facettes, obliques en bas et en arrière, rend les deux mouvements indissociables."],
["ra8", "rachis", 1, "La rotation du rachis cervical supérieur se fait principalement entre C1 et C2.", "L'articulation atlanto-occipitale y participe peu."],
["ra9", "rachis", 0, "Le processus épineux de C7 est court et bifide.", "Long, non bifide et palpable : vertèbre proéminente."],
["ra10", "rachis", 1, "Le ligament transverse de l'atlas maintient la dent de l'axis contre l'arc antérieur.", "Branche horizontale du ligament cruciforme."],
["ra11", "rachis", 0, "L'articulation atlanto-occipitale est le siège principal de la rotation de la tête.", "Elle permet surtout la flexion et l'extension."],
["ra12", "rachis", 1, "Le disque intervertébral comprend un anneau fibreux périphérique et un noyau pulpeux.", ""],
["ra13", "rachis", 0, "Le disque intervertébral de l'adulte est richement vascularisé.", "Presque avasculaire : il se nourrit par diffusion à travers les plateaux vertébraux."],
["ra14", "rachis", 1, "Le ligament nuchal s'étend de la protubérance occipitale externe au processus épineux de C7.", "Prolongement cervical du ligament supra-épineux."],
["ra15", "rachis", 0, "Le muscle multifide est innervé par les rameaux antérieurs des nerfs spinaux.", "Par les rameaux postérieurs, comme tous les muscles profonds du dos."],
["ra16", "rachis", 1, "L'extension du rachis thoracique est limitée par le contact des processus articulaires et des processus épineux.", "Avec la tension du ligament longitudinal antérieur et la cage thoracique."],
["ra17", "rachis", 1, "Les ligaments alaires unissent la dent de l'axis à l'os occipital et limitent la rotation.", "Tendus de la dent aux condyles occipitaux."],
["ra18", "rachis", 0, "Les vertèbres thoraciques types portent un foramen transversaire.", "Propre aux vertèbres cervicales. Les thoraciques portent des facettes costales."],

/* thorax */
["th1", "thorax", 1, "La tête de la cinquième côte s'articule avec les corps de T4 et de T5 et avec le disque qui les sépare.", "Double arthrodie costo-corporéale."],
["th2", "thorax", 0, "La tête de la cinquième côte s'articule avec T5 et T6.", "Avec T4 et T5 : la côte répond à la vertèbre de même numéro et à celle du dessus."],
["th3", "thorax", 1, "Les sept premières côtes sont reliées au sternum chacune par son propre cartilage costal.", "Vraies côtes ; K8 à K10 sont des fausses côtes, K11 et K12 des côtes flottantes."],
["th4", "thorax", 0, "L'articulation chondro-sternale de la première côte est une arthrodie mobile.", "Une synchondrose. Les suivantes sont des arthrodies."],
["th5", "thorax", 1, "La facette du tubercule costal s'articule avec le processus transverse de la vertèbre de même numéro.", "Articulation costo-transversaire, de K1 à K10."],
["th6", "thorax", 0, "Le foramen de la veine cave inférieure est situé en regard de T12.", "T8. T10 : œsophage ; T12 : aorte."],
["th7", "thorax", 1, "Le hiatus aortique livre aussi passage au conduit thoracique.", "Le hiatus œsophagien, aux deux nerfs vagues."],
["th8", "thorax", 0, "Le nerf phrénique naît des racines C6 à C8.", "C3 à C5, surtout C4."],
["th9", "thorax", 1, "Le pilier droit du diaphragme descend plus bas que le pilier gauche.", "Jusqu'à L3 à droite, L2 à gauche."],
["th10", "thorax", 0, "Les muscles intercostaux externes sont expirateurs.", "Inspirateurs. Les internes sont surtout expirateurs."],
["th11", "thorax", 1, "Les côtes supérieures augmentent surtout le diamètre antéro-postérieur du thorax, les inférieures le diamètre transversal.", "Mouvement en « pompe à bras », mouvement en « anse de seau »."],
["th12", "thorax", 1, "En inspiration, le diaphragme se contracte et s'abaisse.", "Il augmente le diamètre vertical du thorax, puis soulève les côtes inférieures."],
["th13", "thorax", 1, "Le fascia endothoracique est situé entre la paroi thoracique et la plèvre pariétale.", ""],
["th14", "thorax", 0, "Les cartilages des côtes 8 à 10 s'articulent directement avec le sternum.", "Ils rejoignent le cartilage de K7."],
["th15", "thorax", 1, "Le scalène antérieur, le scalène moyen, le subclavier et le dentelé antérieur s'insèrent sur la première côte.", "Le scalène postérieur s'insère sur la deuxième."],
["th16", "thorax", 0, "Le diaphragme reçoit sa commande motrice des nerfs vagues.", "Des nerfs phréniques. Les vagues ne font que traverser le hiatus œsophagien."],

/* cou */
["cu1", "cou", 1, "Le sterno-cléido-occipito-mastoïdien incline la tête de son côté et la tourne du côté opposé.", "Contraction unilatérale."],
["cu2", "cou", 0, "Le scalène moyen se termine sur la deuxième côte.", "Sur la première ; le scalène postérieur va à la deuxième."],
["cu3", "cou", 1, "L'artère subclavière et le plexus brachial passent entre le scalène antérieur et le scalène moyen.", "Défilé interscalénique."],
["cu4", "cou", 0, "La veine subclavière passe entre le scalène antérieur et le scalène moyen.", "En avant du scalène antérieur."],
["cu5", "cou", 1, "Le nerf phrénique descend sur la face antérieure du scalène antérieur.", ""],
["cu6", "cou", 0, "Le grand droit postérieur de la tête naît du tubercule postérieur de l'atlas.", "Du processus épineux de l'axis. Le petit droit naît de l'atlas."],
["cu7", "cou", 1, "Les muscles sous-occipitaux postérieurs sont innervés par le nerf sous-occipital, rameau postérieur de C1.", ""],
["cu8", "cou", 1, "L'oblique inférieur de la tête relie le processus épineux de l'axis au processus transverse de l'atlas.", "Seul des quatre à ne pas s'insérer sur l'occiput."],
["cu9", "cou", 0, "Le trapèze est innervé par le nerf thoracique long.", "Par le nerf accessoire (XI) et des rameaux du plexus cervical. Le nerf thoracique long commande le dentelé antérieur."],
["cu10", "cou", 1, "La lame prétrachéale du fascia cervical engaine les muscles infra-hyoïdiens.", "Aponévrose cervicale moyenne."],
["cu11", "cou", 1, "L'artère carotide interne ne donne aucune branche collatérale au cou.", "Première branche importante dans le crâne : l'artère ophtalmique."],
["cu12", "cou", 0, "La carotide commune se divise en regard de C7.", "Au bord supérieur du cartilage thyroïde, en regard de C4 en général."],
["cu13", "cou", 1, "Le semi-épineux de la tête se termine sur l'os occipital, entre les lignes nuchales supérieure et inférieure.", ""],
["cu14", "cou", 0, "Le long du cou est un extenseur du rachis cervical.", "Fléchisseur : il est placé devant les corps vertébraux et efface la lordose."],
["cu15", "cou", 1, "Le trapèze naît de la ligne nuchale supérieure, du ligament nuchal et des processus épineux de C7 à T12.", ""],
["cu16", "cou", 0, "Le sterno-cléido-occipito-mastoïdien est innervé par le nerf hypoglosse.", "Par le nerf accessoire (XI) et par des rameaux de C2 et C3."],

/* épaule */
["ep1", "epaule", 1, "L'articulation gléno-humérale est une énarthrose.", "Trois degrés de liberté ; articulation la plus mobile du corps."],
["ep2", "epaule", 0, "La cavité glénoïdale est plus étendue que la tête humérale.", "Beaucoup plus petite ; le labrum augmente sa surface et sa profondeur."],
["ep3", "epaule", 1, "Le ligament coraco-huméral s'étend du processus coracoïde aux tubercules majeur et mineur de l'humérus.", "Il renforce la partie supérieure de la capsule."],
["ep4", "epaule", 0, "Les ligaments conoïde et trapézoïde unissent l'acromion à la clavicule.", "Le processus coracoïde à la clavicule."],
["ep5", "epaule", 1, "Le deltoïde et le supra-épineux sont les principaux abducteurs de l'épaule.", "Nerf axillaire, nerf suprascapulaire."],
["ep6", "epaule", 0, "Le subscapulaire est rotateur latéral du bras.", "Rotateur médial ; il se termine sur le tubercule mineur."],
["ep7", "epaule", 1, "L'infra-épineux et le petit rond se terminent sur le tubercule majeur et sont rotateurs latéraux.", ""],
["ep8", "epaule", 1, "Le nerf axillaire et l'artère circonflexe humérale postérieure traversent l'espace axillaire latéral.", "Espace quadrangulaire, ou quadrilatère huméro-tricipital."],
["ep9", "epaule", 0, "L'artère circonflexe de la scapula passe par l'espace axillaire latéral.", "Par l'espace axillaire médial (triangle omo-tricipital)."],
["ep10", "epaule", 1, "Le grand dorsal est adducteur, extenseur et rotateur médial du bras.", "Nerf thoraco-dorsal."],
["ep11", "epaule", 0, "Le dentelé antérieur est innervé par le nerf dorsal de la scapula.", "Par le nerf thoracique long. Le nerf dorsal de la scapula commande les rhomboïdes."],
["ep12", "epaule", 1, "Le nerf axillaire innerve le deltoïde et le petit rond.", ""],
["ep13", "epaule", 0, "L'abduction complète du bras se fait uniquement dans l'articulation gléno-humérale.", "La sonnette de la scapula apporte environ un tiers du mouvement, l'inclinaison du rachis les derniers degrés."],
["ep14", "epaule", 1, "Le sommet de la fosse axillaire est limité par la clavicule, la première côte et le bord supérieur de la scapula.", "Passage du plexus brachial et des vaisseaux axillaires."],
["ep15", "epaule", 1, "Le petit pectoral se termine sur le processus coracoïde.", ""],
["ep16", "epaule", 0, "Les rhomboïdes éloignent la scapula du rachis.", "Ils l'en rapprochent. Le dentelé antérieur l'en éloigne."],
["ep17", "epaule", 1, "Le supra-épineux, l'infra-épineux, le petit rond et le subscapulaire forment la coiffe des rotateurs.", "Ligaments actifs de l'articulation gléno-humérale."]
].map(([id, ch, v, t, e]) => ({ id, ch, v, t, e }));

/* ================================================================ QCM de cours */
H.qcm = [
{ id: "q1", ch: "coude", q: "Arcs articulaires du coude : associations exactes.", o: [
  ["Trochlée : 330°", 1, ""], ["Incisure trochléaire : 190°", 1, ""], ["Capitulum : 180°", 1, ""], ["Trochlée : 180°", 0, "C'est le capitulum."], ["Incisure trochléaire : 330°", 0, "190° : la différence avec la trochlée donne l'amplitude."]], e: "330 − 190 = 140°, amplitude proche de la flexion active." },
{ id: "q2", ch: "coude", q: "Limites de la flexion passive du coude :", o: [
  ["Écrasement des masses musculaires", 1, ""], ["Butée de la tête radiale dans la fossette radiale", 1, ""], ["Butée du bec coronoïdien dans sa fossette", 1, ""], ["Tension de la partie postérieure de la capsule", 1, ""], ["Butée du bec olécranien dans sa fossette", 0, "Limite de l'extension."]], e: "S'y ajoutent la tension des faisceaux postérieurs des ligaments latéraux et la résistance du triceps." },
{ id: "q3", ch: "coude", q: "Culs-de-sac de la synoviale du coude :", o: [
  ["Antérieur, pour les fossettes radiale et coronoïdienne", 1, ""], ["Postérieur, pour la fossette olécranienne", 1, ""], ["Inférieur, autour du col du radius", 1, ""], ["Médial, autour du nerf ulnaire", 0, "Le nerf est en dehors de l'articulation."]], e: "" },
{ id: "q4", ch: "coude", q: "Résistance des ligaments latéraux du coude à la traction, d'après le cours :", o: [
  ["Interne 160 kg, externe 100 kg", 1, ""], ["Interne 100 kg, externe 160 kg", 0, "Inversion : l'interne est le plus puissant."], ["90 kg des deux côtés", 0, "90 kg : membrane interosseuse à l'écartement."], ["Interne 65 kg, externe 90 kg", 0, "Valeurs de la membrane interosseuse."]], e: "" },
{ id: "q5", ch: "coude-os", q: "Muscles insérés sur l'épicondyle médial :", o: [
  ["Rond pronateur", 1, ""], ["Fléchisseur radial du carpe", 1, ""], ["Long palmaire", 1, ""], ["Fléchisseur ulnaire du carpe", 1, ""], ["Fléchisseur superficiel des doigts", 1, "Plan profond."], ["Supinateur", 0, "Épicondyle latéral."], ["Fléchisseur profond des doigts", 0, "Ulna et membrane interosseuse."]], e: "Cinq muscles, en deux plans." },
{ id: "q6", ch: "coude-os", q: "Muscles insérés sur l'épicondyle latéral :", o: [
  ["Court extenseur radial du carpe", 1, ""], ["Extenseur des doigts", 1, ""], ["Extenseur du petit doigt", 1, ""], ["Extenseur ulnaire du carpe", 1, ""], ["Supinateur (faisceau superficiel)", 1, ""], ["Anconé, en arrière", 1, ""], ["Long extenseur radial du carpe", 0, "Bord latéral de l'humérus, au-dessus."], ["Brachio-radial", 0, "Bord latéral de l'humérus, plus haut encore."]], e: "" },
{ id: "q7", ch: "coude-os", q: "Sur la face antérieure du processus coronoïde, de dehors en dedans, se succèdent :", o: [
  ["Long fléchisseur du pouce, brachial, rond pronateur, fléchisseur superficiel des doigts", 1, ""], ["Brachial, long fléchisseur du pouce, fléchisseur superficiel des doigts, rond pronateur", 0, ""], ["Rond pronateur, brachial, long fléchisseur du pouce, fléchisseur superficiel des doigts", 0, ""], ["Fléchisseur superficiel des doigts, rond pronateur, brachial, long fléchisseur du pouce", 0, "Ordre inversé."]], e: "Le fléchisseur profond occupe la partie inférieure." },
{ id: "q8", ch: "avb-os", q: "Champs de la face antérieure du radius et de l'ulna :", o: [
  ["Radius, deux tiers supérieurs : long fléchisseur du pouce", 1, ""], ["Ulna, deux tiers supérieurs : fléchisseur profond des doigts", 1, ""], ["Tiers inférieur des deux os : carré pronateur", 1, ""], ["Ulna, deux tiers supérieurs : fléchisseur superficiel des doigts", 0, "Le profond. Le superficiel s'insère sur le coronoïde et le bord antérieur du radius."]], e: "" },
{ id: "q9", ch: "avb-os", q: "Gouttières de l'extrémité inférieure du radius :", o: [
  ["Face latérale, gouttière antérieure : long abducteur et court extenseur du pouce", 1, ""], ["Face latérale, gouttière postérieure : long et court extenseurs radiaux du carpe", 1, ""], ["Face postérieure, gouttière latérale : long extenseur du pouce", 1, ""], ["Face postérieure, gouttière médiale : extenseur des doigts et extenseur de l'index", 1, ""], ["Face postérieure, gouttière médiale : extenseur ulnaire du carpe", 0, "Il glisse dans une gouttière de la tête ulnaire."]], e: "" },
{ id: "q10", ch: "avb-os", q: "Membrane interosseuse :", o: [
  ["Elle s'oppose à l'écartement des deux os", 1, ""], ["Elle contrôle le glissement vertical du radius", 1, ""], ["Son bord supérieur est libre et concave en haut", 1, ""], ["Elle s'insère sur la crête antérieure du radius", 0, "Sur le bord médial (interosseux)."], ["Elle est interrompue au tiers moyen", 0, ""]], e: "" },
{ id: "q11", ch: "pronosup", q: "Pendant la supination, dans l'articulation radio-ulnaire proximale :", o: [
  ["La tête radiale tourne en dehors dans son anneau ostéo-ligamentaire", 1, "Mouvement principal."], ["La cupule tourne en dehors sous le capitulum", 1, ""], ["Le biseau se dégage de la zone conoïde", 1, ""], ["Le plan de la face supérieure de la tête devient horizontal", 1, ""], ["La tubérosité radiale passe dans la fosse bicipitale de l'ulna", 0, "En pronation : la tête s'écarte alors en dehors."]], e: "" },
{ id: "q12", ch: "pronosup", q: "Amplitudes de la pronosupination dans le cours :", o: [
  ["Pronation 85°, supination 90°", 1, ""], ["Pronation 90°, supination 85°", 0, "Inversion."], ["Pronation 60°, supination 70°", 0, ""], ["Pronation 145°, supination 160°", 0, "Valeurs de la flexion du coude."]], e: "" },
{ id: "q13", ch: "pronosup", q: "Muscle et mode d'action :", o: [
  ["Rond pronateur : traction au sommet de la courbure", 1, ""], ["Carré pronateur : déroulement", 1, ""], ["Biceps brachial : traction au sommet de la courbure", 1, ""], ["Supinateur : déroulement", 1, ""], ["Brachial : déroulement", 0, "Il agit sur l'ulna : aucune rotation."]], e: "Un rond, un biceps : traction. Un carré, un supinateur : déroulement." },
{ id: "q14", ch: "poignet", q: "Amplitudes du poignet, radio-carpienne puis médio-carpienne :", o: [
  ["Flexion : 50° puis 35°", 1, ""], ["Extension : 35° puis 50°", 1, ""], ["Abduction : 7° puis 8°", 1, ""], ["Adduction : 15° puis 30°", 1, ""], ["Flexion : 35° puis 50°", 0, "C'est l'extension."]], e: "Totaux : 85°, 85°, 15°, 45°." },
{ id: "q15", ch: "poignet", q: "Type articulaire :", o: [
  ["Radio-carpienne : condylienne", 1, ""], ["Médio-carpienne, partie latérale : arthrodie", 1, ""], ["Médio-carpienne, partie médiale : condylienne", 1, ""], ["Radio-ulnaire distale : condylienne", 0, "Trochoïde."], ["Trapézo-métacarpienne : arthrodie", 0, "Toroïde (en selle)."]], e: "" },
{ id: "q16", ch: "poignet", q: "Parois de la gouttière carpienne :", o: [
  ["En dehors, tubercule du scaphoïde et crête du trapèze", 1, ""], ["En dedans, pisiforme et hamulus de l'hamatum", 1, ""], ["En avant, rétinaculum des fléchisseurs", 1, ""], ["En dehors, processus styloïde du radius", 0, "Au-dessus du carpe."], ["En dedans, tête de l'ulna", 0, ""]], e: "" },
{ id: "q17", ch: "poignet", q: "Muscles principaux de la flexion du poignet :", o: [
  ["Fléchisseur ulnaire du carpe", 1, ""], ["Fléchisseur radial du carpe", 1, ""], ["Long palmaire", 1, ""], ["Long extenseur radial du carpe", 0, "Extension et abduction."], ["Brachio-radial", 0, "Il ne croise pas le poignet."]], e: "" },
{ id: "q18", ch: "poignet", q: "Muscles principaux de l'extension du poignet :", o: [
  ["Extenseur ulnaire du carpe", 1, ""], ["Long extenseur radial du carpe", 1, ""], ["Court extenseur radial du carpe", 1, ""], ["Fléchisseur ulnaire du carpe", 0, "Flexion et adduction."], ["Supinateur", 0, "Il ne croise pas le poignet."]], e: "" },
{ id: "q19", ch: "main-os", q: "Insertions sur la base du premier métacarpien et sur le pouce :", o: [
  ["Base de M1 : long abducteur du pouce", 1, ""], ["Phalange proximale, face dorsale : court extenseur du pouce", 1, ""], ["Phalange distale, face palmaire : long fléchisseur du pouce", 1, ""], ["Phalange distale, face dorsale : long extenseur du pouce", 1, ""], ["Phalange proximale, tubercule latéral : adducteur du pouce", 0, "Tubercule médial."]], e: "" },
{ id: "q20", ch: "main-os", q: "Insertions sur la base des métacarpiens :", o: [
  ["M2, en arrière : long extenseur radial du carpe", 1, ""], ["M2, en avant : fléchisseur radial du carpe", 1, ""], ["M3, processus styloïde : court extenseur radial du carpe", 1, ""], ["M5, tubercule médial : extenseur ulnaire du carpe", 1, ""], ["M4, en arrière : brachio-radial", 0, "Il s'arrête à la styloïde radiale."]], e: "" },
{ id: "q21", ch: "main-art", q: "Trapézo-métacarpienne : amplitudes globales du cours.", o: [
  ["Antépulsion et rétropulsion : 50 à 70°", 1, ""], ["Abduction et adduction : 40 à 60°", 1, ""], ["Rotation automatique associée", 1, ""], ["Antépulsion et rétropulsion : 120°", 0, ""], ["Aucune rotation possible", 0, "Rotation interne dans l'opposition, externe dans la contre-opposition."]], e: "" },
{ id: "q22", ch: "main-art", q: "Doigts longs : muscle et phalange.", o: [
  ["Fléchisseur superficiel : flexion de P2", 1, ""], ["Fléchisseur profond : flexion de P3", 1, ""], ["Interosseux et lombricaux : flexion de P1", 1, ""], ["Extenseur des doigts : extension de P1", 1, ""], ["Interosseux : extension de P1", 0, "Flexion de P1."]], e: "" },
{ id: "q23", ch: "main-art", q: "Articulations de la main et type :", o: [
  ["Trapézo-métacarpienne : toroïde", 1, ""], ["Carpo-métacarpiennes des quatre derniers doigts : arthrodies", 1, ""], ["Métacarpo-phalangiennes : condyliennes", 1, ""], ["Interphalangiennes : trochléennes", 1, ""], ["Interphalangiennes : trochoïdes", 0, "Trochoïde : rotation autour d'un pivot."]], e: "" },
{ id: "q24", ch: "main-musc", q: "Contenu du canal carpien :", o: [
  ["Nerf médian", 1, ""], ["Quatre tendons du fléchisseur superficiel des doigts", 1, ""], ["Quatre tendons du fléchisseur profond des doigts", 1, ""], ["Tendon du long fléchisseur du pouce", 1, ""], ["Nerf ulnaire", 0, "En avant du rétinaculum."], ["Tendon du long palmaire", 0, "En avant du rétinaculum."]], e: "Neuf tendons et un nerf. Le tendon du fléchisseur radial du carpe a son propre tunnel." },
{ id: "q25", ch: "main-musc", q: "Muscles de la main innervés par le nerf médian :", o: [
  ["Court abducteur du pouce", 1, ""], ["Opposant du pouce", 1, ""], ["Faisceau superficiel du court fléchisseur du pouce", 1, ""], ["Lombricaux 1 et 2", 1, ""], ["Adducteur du pouce", 0, "Nerf ulnaire."], ["Interosseux dorsaux", 0, "Nerf ulnaire."]], e: "Tous les autres muscles intrinsèques dépendent du nerf ulnaire." },
{ id: "q26", ch: "main-musc", q: "Aponévrose palmaire moyenne : éléments exacts.", o: [
  ["Triangulaire, à sommet supérieur", 1, ""], ["Quatre bandelettes prétendineuses", 1, ""], ["Recouvre l'arcade palmaire superficielle", 1, ""], ["Située en arrière des tendons fléchisseurs", 0, "En avant d'eux."], ["Prolonge le tendon du fléchisseur radial du carpe", 0, "Du long palmaire."]], e: "" },
{ id: "q27", ch: "nerfs", q: "Territoire sensitif de la main :", o: [
  ["Pulpe de l'index : nerf médian", 1, ""], ["Cinquième doigt : nerf ulnaire", 1, ""], ["Dos du premier espace interosseux : nerf radial", 1, ""], ["Pulpe du pouce : nerf radial", 0, "Nerf médian."], ["Paume, au-dessus de l'éminence hypothénar : nerf radial", 0, "Nerf ulnaire."]], e: "" },
{ id: "q28", ch: "nerfs", q: "Origine des nerfs du membre supérieur :", o: [
  ["Faisceau postérieur : nerf radial et nerf axillaire", 1, ""], ["Faisceau latéral : nerf musculo-cutané", 1, ""], ["Faisceau médial : nerf ulnaire", 1, ""], ["Faisceau postérieur : nerf médian", 0, "Faisceaux latéral et médial."]], e: "Anciens noms des faisceaux : troncs secondaires postérieur, antéro-latéral et antéro-médial." },
{ id: "q29", ch: "rachis", q: "Surfaces articulaires de l'axis (C2) :", o: [
  ["Dent : facette antérieure pour l'arc antérieur de l'atlas", 1, ""], ["Dent : facette postérieure pour le ligament transverse", 1, ""], ["Deux facettes supérieures pour l'atlas", 1, ""], ["Deux facettes inférieures pour C3", 1, ""], ["Deux condyles pour l'occipital", 0, "L'occipital s'articule avec l'atlas."]], e: "S'y ajoute le plateau inférieur, pour le disque C2-C3." },
{ id: "q30", ch: "rachis", q: "Vertèbre cervicale type : caractères propres.", o: [
  ["Foramen transversaire", 1, ""], ["Uncus sur le plateau supérieur", 1, ""], ["Processus épineux court et bifide", 1, ""], ["Facettes costales sur le corps", 0, "Vertèbre thoracique."], ["Processus transverse à facette pour le tubercule costal", 0, "Vertèbre thoracique."]], e: "" },
{ id: "q31", ch: "thorax", q: "Orifices du diaphragme et niveau :", o: [
  ["Veine cave inférieure : T8", 1, ""], ["Œsophage : T10", 1, ""], ["Aorte : T12", 1, ""], ["Aorte : T8", 0, "Veine cave inférieure."], ["Œsophage : T12", 0, "Aorte."]], e: "" },
{ id: "q32", ch: "thorax", q: "Articulations de l'arc costal de K5 :", o: [
  ["Costo-corporéale avec T4, T5 et le disque", 1, ""], ["Costo-transversaire avec T5", 1, ""], ["Chondro-costale : synchondrose", 1, ""], ["Chondro-sternale : arthrodie", 1, ""], ["Costo-transversaire avec T4", 0, "Avec la vertèbre de même numéro."]], e: "" },
{ id: "q33", ch: "cou", q: "Muscles sous-occipitaux insérés sur l'occiput :", o: [
  ["Grand droit postérieur de la tête", 1, ""], ["Petit droit postérieur de la tête", 1, ""], ["Oblique supérieur de la tête", 1, ""], ["Oblique inférieur de la tête", 0, "De l'axis à l'atlas."]], e: "" },
{ id: "q34", ch: "cou", q: "Défilé interscalénique : éléments qui le traversent.", o: [
  ["Artère subclavière", 1, ""], ["Racines et troncs du plexus brachial", 1, ""], ["Veine subclavière", 0, "En avant du scalène antérieur."], ["Nerf phrénique", 0, "Sur la face antérieure du scalène antérieur."]], e: "" },
{ id: "q35", ch: "epaule", q: "Abducteurs de l'épaule et innervation :", o: [
  ["Deltoïde : nerf axillaire", 1, ""], ["Supra-épineux : nerf suprascapulaire", 1, ""], ["Deltoïde : nerf radial", 0, ""], ["Supra-épineux : nerf axillaire", 0, "Le nerf axillaire commande le deltoïde et le petit rond."]], e: "" },
{ id: "q36", ch: "epaule", q: "Limites de l'espace axillaire latéral (quadrangulaire) :", o: [
  ["Petit rond, en haut", 1, ""], ["Grand rond, en bas", 1, ""], ["Chef long du triceps, en dedans", 1, ""], ["Humérus, en dehors", 1, ""], ["Supra-épineux, en haut", 0, ""]], e: "" }
];
})();
