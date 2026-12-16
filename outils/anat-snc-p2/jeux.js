/* Anatomie du SNC (P2) : onglet « Jeux ». Script classique chargé avant app.js : window.creerJeux(o) → { vueJeux, correspond, caseProche, enCours }.
   Dix jeux (refonte du 13/12/2026 : « dans les jeux les schémas c'est top mais le reste ça ne fait pas vraiment jeux ») :
   Schémas d'examen : 1. Légender une planche (Facile : étiquettes à placer ; Moyen : Su ou Pas su ; Difficile : écrire le nom, accents et
   petites fautes tolérés), 2. Repérer. Parcours : 3. Trajet de l'influx (choisir la station suivante ; l'influx avance sur une carte des
   étages et son croisement se voit), 4. Trajet du sang (même principe, une goutte de sang). Raisonnement : 5. Diagnostic express (une
   lésion sur la carte, 15 s pour prévoir le déficit, la voie se trace ensuite), 6. Qui suis-je ? (indices un à un ; plus tôt = plus de
   points). Défis rapides : 7. Tri express (ranger la carte avant qu'elle ne tombe, de plus en plus vite), 8. Memory (paires),
   9. Vrai ou faux chrono (60 s, glisser la carte), 10. Mot mystère (retrouver un terme du lexique lettre par lettre).
   Vies (cœurs), points, chrono, étoiles et record par jeu ; erreurs reprises en fin de partie (« Reprendre les erreurs » : diagnostic,
   qui suis-je, tri). Données reprises des fiches (fiches.js) : toute retouche se vérifie contre elles. Résultats dans l'état du module
   (S.j = { clé: { b: meilleur %, p: record de points, n: parties, d: date } }), synchronisé avec le compte ; une reprise ne compte pas.
   Rien ne dépend du survol ; animations coupées si mouvement réduit ou data-anim="off" ; quitter l'onglet arrête une partie minutée. */
(function () {
"use strict";
const H = window.ANATSNC2;
if (!H) return;

/* ---------- données ---------- */
/* Cartes des étages (Trajet de l'influx, Diagnostic express) : [nom de l'étage, ordonnée du centre] ; couloirs gauche, droit, ligne médiane. */
const NIV_SN = [["Cortex", 26], ["Capsule interne", 70], ["Thalamus", 108], ["Mésencéphale", 146], ["Pont", 182], ["Bulbe", 220], ["Moelle", 264], ["Périphérie", 306]];
const XC = { g: 132, d: 252, m: 192 }; /* axe médian : x = 192 (miroir : 384 − x) */
/* Trajet de l'influx : { id, ch, t, cl: couleur (mot, sen, inf), sens, e: rappel de fin, n: [[station, couloir ou abscisse, ordonnée, pièges]] }.
   La première station est donnée ; les pièges sont des stations plausibles mais fausses à cette étape. */
const VOIES = [
  { id: "pyr", ch: "motricite", t: "Voie pyramidale", cl: "mot", sens: "Du cortex au muscle",
    e: "Un seul neurone du cortex au motoneurone ; 90 % des fibres croisent au bas du bulbe. Les 10 % du faisceau antérieur croisent au segment de destination.",
    n: [["Gyrus précentral (aire 4)", "g", 26],
      ["Corona radiata", "g", 48, ["Corps calleux", "Thalamus"]],
      ["Bras postérieur de la capsule interne", "g", 70, ["Genou de la capsule interne", "Bras antérieur de la capsule interne"]],
      ["Pédoncule cérébral, en avant du locus niger", "g", 146, ["Lemnisque médian", "Pédoncule cérébelleux supérieur"]],
      ["Pont", "g", 182, ["Cervelet", "Thalamus"]],
      ["Pyramide bulbaire", "g", 208, ["Olive bulbaire", "Noyaux gracile et cunéiforme"]],
      ["Décussation des pyramides (90 % des fibres)", "m", 228, ["Commissure blanche antérieure", "Pas de croisement"]],
      ["Cordon latéral de la moelle", "d", 252, ["Cordon postérieur", "Cordon antérieur"]],
      ["Motoneurone alpha de la corne antérieure", "d", 276, ["Corne postérieure", "Ganglion spinal"]],
      ["Racine ventrale, nerf, muscle", "d", 306, ["Racine dorsale", "Corne latérale"]]] },
  { id: "gen", ch: "motricite", t: "Voie géniculée", cl: "mot", sens: "Du cortex aux nerfs crâniens",
    e: "Noyaux moteurs : III et IV dans le mésencéphale ; V, VI et VII dans le pont ; IX, X, XI et XII dans le bulbe.",
    n: [["Partie inférieure du gyrus précentral", "g", 26],
      ["Genou de la capsule interne", "g", 70, ["Bras postérieur de la capsule interne", "Bras antérieur de la capsule interne"]],
      ["Pédoncule cérébral, en dedans de la voie cortico-spinale", "g", 146, ["Pédoncule cérébral, en dehors de la voie cortico-spinale", "Lemnisque médian"]],
      ["Croisement au niveau du noyau", "m", 168, ["Décussation des pyramides", "Pas de croisement"]],
      ["Noyau moteur du nerf crânien, côté opposé", "d", 178, ["Noyau sensitif du nerf crânien", "Corne antérieure de la moelle"]],
      ["Nerf crânien moteur", "d", 200, ["Racine ventrale", "Nerf spinal"]]] },
  { id: "lemn", ch: "sensibilite", t: "Voie lemniscale", cl: "sen", sens: "Du récepteur au cortex",
    e: "Trois neurones, deux relais ; croisement au bas du bulbe, au-dessus de la décussation des pyramides.",
    n: [["Mécanorécepteur encapsulé", "d", 306],
      ["1er neurone : ganglion spinal", "d", 290, ["Corne antérieure", "Corne postérieure"]],
      ["Cordon postérieur, du même côté", "d", 262, ["Cordon latéral, côté opposé", "Cordon antérieur"]],
      ["Noyaux gracile et cunéiforme (bas du bulbe)", "d", 232, ["Thalamus : VPL", "Olive bulbaire"]],
      ["2e neurone : croisement au-dessus de la décussation des pyramides", "m", 214, ["Croisement dans la moelle", "Pas de croisement"]],
      ["Lemnisque médian", "g", 182, ["Pédoncule cérébelleux inférieur", "Faisceau spino-thalamique"]],
      ["Thalamus : VPL", "g", 108, ["Noyaux intralaminaires du thalamus", "Noyau rouge"]],
      ["3e neurone : bras postérieur de la capsule interne", "g", 70, ["Bras antérieur de la capsule interne", "Genou de la capsule interne"]],
      ["Gyrus post-central (aire somesthésique primaire)", "g", 26, ["Gyrus précentral (aire 4)", "Cervelet"]]] },
  { id: "st", ch: "sensibilite", t: "Voie spino-thalamique", cl: "inf", sens: "Du récepteur au cortex",
    e: "Croisement dès l'entrée dans la moelle : une lésion d'une moitié de moelle abolit la sensibilité thermo-algique du côté opposé.",
    n: [["Terminaison libre", "d", 306],
      ["1er neurone : ganglion spinal", "d", 290, ["Noyau gracile", "Corne antérieure"]],
      ["2e neurone : corne postérieure (substance gélatineuse)", "d", 274, ["Noyaux gracile et cunéiforme", "Cordon postérieur"]],
      ["Croisement immédiat : commissure blanche antérieure", "m", 262, ["Croisement au bas du bulbe", "Pas de croisement"]],
      ["Partie antérieure du cordon latéral", "g", 250, ["Cordon postérieur", "Pédoncule cérébelleux inférieur"]],
      ["Tronc cérébral, en dehors du lemnisque médian", "g", 182, ["Dans le lemnisque médian", "Pyramide bulbaire"]],
      ["Thalamus : VPL, VPM", "g", 108, ["Noyau rouge", "Cervelet"]],
      ["3e neurone : S1, S2, insula, cingulaire antérieur", "g", 26, ["Gyrus précentral seulement", "Cervelet"]]] }
];

/* Trajet du sang : { id, ch, t, cl: art (artère) ou vei (veine), sens, niv: étages, e, n: [[station, abscisse, ordonnée, pièges]] } */
const NIV_ART = [["Encéphale", 40], ["Base du crâne", 128], ["Cou", 222], ["Thorax", 306]];
const NIV_VEI = [["Encéphale", 40], ["Sinus", 140], ["Base du crâne", 228], ["Cou", 306]];
const SANG = [
  { id: "ci", ch: "arteres", t: "Artère carotide interne", cl: "art", niv: NIV_ART, sens: "De l'aorte au cerveau",
    e: "À droite, la carotide commune naît du TABC ; à gauche, directement de la crosse. Collatérale : l'artère ophtalmique, par le canal optique.",
    n: [["Crosse de l'aorte", 212, 306],
      ["Carotide commune", 232, 256, ["Artère subclavière", "Artère vertébrale"]],
      ["Division en regard de C4", 212, 228, ["Division en regard de C1", "Division dans le thorax"]],
      ["Carotide interne, sans collatérale au cou", 232, 196, ["Carotide externe", "Artère faciale"]],
      ["Foramen carotidien, puis rocher", 212, 162, ["Foramen magnum", "Canal transversaire"]],
      ["Sinus caverneux : siphon", 232, 128, ["Sinus sigmoïde", "Sinus longitudinal supérieur"]],
      ["Toit du sinus, processus clinoïde antérieur", 212, 96, ["Foramen jugulaire", "Tente du cervelet"]],
      ["Branches terminales : cérébrales antérieure et moyenne, choroïdienne antérieure, communicante postérieure", 222, 44, ["Tronc basilaire", "Deux artères cérébrales postérieures"]]] },
  { id: "va", ch: "arteres", t: "Artère vertébrale", cl: "art", niv: NIV_ART, sens: "De la subclavière aux cérébrales postérieures",
    e: "Les deux vertébrales s'unissent au sillon bulbo-pontique ; le tronc basilaire se termine au sillon ponto-pédonculaire.",
    n: [["Artère subclavière", 212, 306],
      ["En avant du processus transverse de C7", 232, 264, ["Dans le foramen transversaire de C7", "Le long de la carotide commune"]],
      ["Canal transversaire, de C6 à C1", 212, 226, ["Canal carotidien", "Canal vertébral, avec la moelle"]],
      ["Membrane atlanto-occipitale et dure-mère", 232, 186, ["Sinus caverneux", "Foramen jugulaire"]],
      ["Foramen magnum", 212, 160, ["Foramen carotidien", "Canal optique"]],
      ["Faces latérale puis antérieure du bulbe", 232, 132, ["Face postérieure du cervelet", "Face antérieure du mésencéphale"]],
      ["Sillon bulbo-pontique : union en tronc basilaire", 212, 104, ["Sillon ponto-pédonculaire : union en tronc basilaire", "Foramen magnum : union en tronc basilaire"]],
      ["Face antérieure du pont", 232, 74, ["Face postérieure du pont", "Quatrième ventricule"]],
      ["Sillon ponto-pédonculaire : deux artères cérébrales postérieures", 222, 40, ["Deux artères cérébrales moyennes", "Deux artères cérébrales antérieures"]]] },
  { id: "vp", ch: "veines", t: "Drainage profond", cl: "vei", niv: NIV_VEI, sens: "Des veines profondes au cou",
    e: "L'ampoule de Galien reçoit aussi les veines basilaires ; le sinus droit reçoit le sinus longitudinal inférieur.",
    n: [["Veines cérébrales internes", 222, 36],
      ["Ampoule de Galien", 212, 76, ["Sinus caverneux", "Sinus longitudinal supérieur"]],
      ["Sinus droit", 232, 112, ["Sinus longitudinal inférieur", "Sinus pétreux"]],
      ["Torcular (confluent des sinus)", 212, 146, ["Sinus caverneux", "Veine jugulaire externe"]],
      ["Sinus transverse", 232, 176, ["Sinus longitudinal supérieur", "Sinus sphéno-pariétal"]],
      ["Sinus sigmoïde", 212, 216, ["Sinus pétreux supérieur", "Sinus occipital"]],
      ["Veine jugulaire interne", 222, 300, ["Veine jugulaire externe", "Veine cave supérieure"]]] },
  { id: "sls", ch: "veines", t: "Veines corticales supérieures", cl: "vei", niv: NIV_VEI, sens: "Du cortex au cou",
    e: "Le sinus longitudinal supérieur se jette dans le torcular, pas dans l'ampoule de Galien ; il reçoit les granulations de Pacchioni.",
    n: [["Veines corticales supérieures", 222, 36],
      ["Sinus longitudinal supérieur", 212, 110, ["Sinus longitudinal inférieur", "Sinus caverneux"]],
      ["Torcular (confluent des sinus)", 232, 146, ["Ampoule de Galien", "Sinus droit"]],
      ["Sinus transverse", 212, 176, ["Sinus pétreux inférieur", "Sinus sphéno-pariétal"]],
      ["Sinus sigmoïde", 232, 216, ["Sinus caverneux", "Sinus occipital"]],
      ["Veine jugulaire interne", 222, 300, ["Veine jugulaire externe", "Veine faciale"]]] },
  { id: "cc", ch: "veines", t: "Corps calleux", cl: "vei", niv: NIV_VEI, sens: "Du corps calleux au cou",
    e: "Le sinus droit naît de la réunion du sinus longitudinal inférieur et de l'ampoule de Galien.",
    n: [["Veines du corps calleux", 222, 36],
      ["Sinus longitudinal inférieur", 212, 104, ["Sinus longitudinal supérieur", "Sinus caverneux"]],
      ["Réunion avec l'ampoule de Galien : sinus droit", 232, 132, ["Torcular", "Sinus pétreux"]],
      ["Torcular (confluent des sinus)", 212, 160, ["Sinus caverneux", "Sinus sphéno-pariétal"]],
      ["Sinus latéral : transverse puis sigmoïde", 232, 204, ["Sinus pétreux", "Sinus longitudinal supérieur"]],
      ["Veine jugulaire interne", 222, 300, ["Veine jugulaire externe", "Veine cave supérieure"]]] },
  { id: "orb", ch: "veines", t: "Orbite", cl: "vei", niv: NIV_VEI, sens: "De l'orbite au cou",
    e: "Le sinus caverneux reçoit aussi les sinus sphéno-pariétaux et les veines cérébrales moyennes ; il est traversé par la carotide interne.",
    n: [["Veines ophtalmiques", 222, 50],
      ["Sinus caverneux", 212, 140, ["Sinus longitudinal supérieur", "Sinus droit"]],
      ["Sinus pétreux", 232, 210, ["Torcular", "Ampoule de Galien"]],
      ["Veine jugulaire interne", 222, 300, ["Veine jugulaire externe", "Veine faciale"]]] }
];

/* Diagnostic express : { ch, q, o: [bonne réponse en premier, …], e, l: lésion [couloir ou abscisse, ordonnée] sur la carte des étages,
   v: voies tracées après la réponse [id de VOIES, miroir] (miroir : la voie part de l'autre côté). Cortex moteur et récepteurs : côté du départ. */
const DIAG = [
  { ch: "motricite", q: "Lésion du bras postérieur de la capsule interne droite.", o: ["Hémiplégie gauche", "Hémiplégie droite"], l: ["d", 70], v: [["pyr", 1]],
    e: "La voie pyramidale croise plus bas, au bulbe : au-dessus de la décussation, le déficit est du côté opposé." },
  { ch: "motricite", q: "Lésion du cordon latéral gauche en C6 (faisceau cortico-spinal latéral).", o: ["Déficit moteur à gauche, sous la lésion", "Déficit moteur à droite, sous la lésion"], l: ["g", 252], v: [["pyr", 1]],
    e: "Sous le bulbe, le faisceau cortico-spinal latéral a déjà croisé : il commande le côté où il descend." },
  { ch: "sensibilite", q: "Lésion du cordon postérieur droit en T8.", o: ["Perte du tact épicritique à droite, sous la lésion", "Perte du tact épicritique à gauche, sous la lésion"], l: ["d", 262], v: [["lemn", 0]],
    e: "Le 1er neurone lemniscal monte du même côté et ne croise qu'au bas du bulbe." },
  { ch: "sensibilite", q: "Lésion de la partie antérieure du cordon latéral droit en T8.", o: ["Perte de la sensibilité thermo-algique à gauche, sous la lésion", "Perte de la sensibilité thermo-algique à droite, sous la lésion"], l: ["d", 250], v: [["st", 1]],
    e: "Le 2e neurone spino-thalamique croise dès son entrée dans la moelle : le cordon latéral droit porte les fibres du côté gauche." },
  { ch: "motricite", q: "Lésion de la face externe du gyrus précentral gauche.", o: ["Face et membre supérieur droits", "Face et membre supérieur gauches", "Membre inférieur droit"], l: ["g", 26], v: [["pyr", 0], ["gen", 0]],
    e: "Face externe du gyrus précentral : face, main, membre supérieur ; commande croisée." },
  { ch: "territoires", q: "Occlusion de l'artère cérébrale antérieure droite.", o: ["Membre inférieur gauche", "Membre inférieur droit", "Face et membre supérieur gauches"], l: ["d", 26], v: [["pyr", 1]],
    e: "Lobule paracentral, face interne : membre inférieur ; commande croisée." },
  { ch: "territoires", q: "Occlusion de l'artère cérébrale moyenne gauche.", o: ["Hémicorps droit, surtout face et membre supérieur", "Hémicorps gauche, surtout face et membre supérieur", "Membre inférieur droit seulement"], l: ["g", 26], v: [["pyr", 0], ["gen", 0]],
    e: "Face externe de l'hémisphère gauche (aires de la face et du membre supérieur) : déficit brachio-facial droit." },
  { ch: "motricite", q: "Paralysie de toute l'hémiface droite, front compris. Siège de la lésion ?", o: ["Nerf facial (VII) droit", "Capsule interne gauche", "Capsule interne droite"], l: ["d", 200], v: [["gen", 0]],
    e: "Toute l'hémiface, front compris : paralysie périphérique, du côté du nerf atteint." },
  { ch: "motricite", q: "Paralysie du bas de l'hémiface gauche, front épargné, avec hémiplégie gauche. Siège de la lésion ?", o: ["Hémisphère droit (lésion centrale)", "Nerf facial gauche", "Hémisphère gauche (lésion centrale)"], l: ["d", 70], v: [["pyr", 1], ["gen", 1]],
    e: "Front épargné : paralysie centrale (projection bilatérale sur le noyau supérieur du VII) ; déficit gauche, donc lésion droite." },
  { ch: "motricite", q: "Lésion du genou de la capsule interne droite.", o: ["Moitié inférieure de l'hémiface gauche", "Toute l'hémiface gauche", "Moitié inférieure de l'hémiface droite"], l: ["d", 70], v: [["gen", 1]],
    e: "Voie géniculée : paralysie faciale centrale, controlatérale, limitée au bas de l'hémiface." },
  { ch: "sensibilite", q: "Lésion du lemnisque médian droit dans le pont.", o: ["Perte du tact épicritique à gauche", "Perte du tact épicritique à droite"], l: ["d", 182], v: [["lemn", 1]],
    e: "Le lemnisque médian porte des fibres déjà croisées au bas du bulbe : elles viennent du côté opposé." },
  { ch: "motricite", q: "Lésion de la pyramide bulbaire droite, au-dessus de la décussation.", o: ["Hémiplégie gauche", "Hémiplégie droite"], l: ["d", 208], v: [["pyr", 1]],
    e: "Au-dessus de la décussation des pyramides, les fibres n'ont pas encore croisé : déficit du côté opposé." },
  { ch: "sensibilite", q: "Lésion de la moitié droite de la moelle en T10.", o: ["Paralysie et perte du tact épicritique à droite ; thermo-algique à gauche", "Paralysie et perte du tact épicritique à gauche ; thermo-algique à droite", "Tous les déficits à droite"], l: ["d", 264], v: [["pyr", 0], ["lemn", 0], ["st", 1]],
    e: "Voies pyramidale et lemniscale : croisement au bulbe, déficit du même côté. Voie spino-thalamique : croisement dans la moelle, déficit de l'autre côté." },
  { ch: "sensibilite", q: "Lésion du lobule paracentral droit, en arrière du sillon central.", o: ["Perte de sensibilité du membre inférieur gauche", "Paralysie du membre inférieur gauche", "Perte de sensibilité du membre inférieur droit"], l: ["d", 26], v: [["lemn", 1]],
    e: "En arrière du sillon central : cortex sensitif ; lobule paracentral : membre inférieur ; côté opposé." },
  { ch: "sensibilite", q: "Lésion du VPL du thalamus droit.", o: ["Perte de sensibilité de l'hémicorps gauche", "Perte de sensibilité de l'hémicorps droit", "Paralysie de l'hémicorps gauche"], l: ["d", 108], v: [["lemn", 1], ["st", 1]],
    e: "Le VPL relaie les voies lemniscale et spino-thalamique, déjà croisées : hémicorps opposé (la face passe par le VPM)." }
];

/* Qui suis-je ? : paquets d'éléments mystère { n: nom, ch, c: [[indice, texte]] } ; les indices vont du plus vague au plus révélateur.
   Faisceaux : indices tirés de TRACTS (ordre ORDRE_FAISCEAU). */
const ARTERES = [
  { n: "Artère cérébrale antérieure", ch: "territoires", c: [["Origine", "Face antéro-interne de la carotide interne"], ["Particularité", "Reliée à l'opposée par la communicante antérieure"], ["Trajet", "Contourne le corps calleux"], ["Territoire", "Face interne des lobes frontal et pariétal, lobule paracentral"]] },
  { n: "Artère cérébrale moyenne", ch: "territoires", c: [["Origine", "Branche terminale de la carotide interne"], ["Trajet", "Horizontale jusqu'à l'insula, puis dans le sillon latéral"], ["Territoire", "Toute la face externe de l'hémisphère"], ["Autre nom", "Artère sylvienne"]] },
  { n: "Artère cérébrale postérieure", ch: "territoires", c: [["Origine", "Branche terminale du tronc basilaire"], ["Trajet", "Contourne la face latérale du mésencéphale"], ["Territoire", "Thalamus, hippocampe, face interne du lobe occipital"], ["Terminaison", "Scissure calcarine (aire visuelle primaire)"]] },
  { n: "Artère communicante antérieure", ch: "arteres", c: [["Particularité", "Unique dans le polygone de Willis"], ["Situation", "Dans la scissure interhémisphérique"], ["Relie", "Les deux artères cérébrales antérieures"]] },
  { n: "Artère communicante postérieure", ch: "arteres", c: [["Origine", "Face postérieure de la carotide interne"], ["Trajet", "Sous la bandelette optique"], ["Relie", "La carotide interne à l'artère cérébrale postérieure"]] },
  { n: "Artère ophtalmique", ch: "arteres", c: [["Origine", "Collatérale de la carotide interne"], ["Trajet", "Canal optique, avec le nerf optique"], ["Territoire", "Orbite"]] },
  { n: "Artère vertébrale", ch: "arteres", c: [["Origine", "Artère subclavière"], ["Trajet", "Canal transversaire, de C6 à C1"], ["Particularité", "Entre dans le crâne par le foramen magnum"], ["Terminaison", "S'unit à l'opposée au sillon bulbo-pontique"]] },
  { n: "Tronc basilaire", ch: "arteres", c: [["Trajet", "Face antérieure du pont"], ["Origine", "Union des deux artères vertébrales"], ["Terminaison", "Deux artères cérébrales postérieures, au sillon ponto-pédonculaire"]] },
  { n: "Artère cérébelleuse postéro-inférieure", ch: "territoires", c: [["Type", "Circonférentielle longue"], ["Origine", "Artère vertébrale"], ["Territoire", "Face inférieure du cervelet"]] },
  { n: "Artère cérébelleuse antéro-inférieure", ch: "territoires", c: [["Type", "Circonférentielle longue"], ["Origine", "Partie moyenne du tronc basilaire"], ["Territoire", "Face antérieure du cervelet"]] },
  { n: "Artère cérébelleuse supérieure", ch: "territoires", c: [["Type", "Circonférentielle longue"], ["Origine", "Tronc basilaire, juste avant sa terminaison"], ["Territoire", "Face supérieure du cervelet, pédoncules cérébelleux supérieurs"]] },
  { n: "Artère labyrinthique", ch: "territoires", c: [["Type", "Circonférentielle courte"], ["Origine", "Tronc basilaire"], ["Territoire", "Oreille interne"], ["Autre nom", "Artère auditive interne"]] },
  { n: "Artère carotide interne", ch: "arteres", c: [["Origine", "Carotide commune, en regard de C4"], ["Particularité", "Aucune collatérale au cou"], ["Trajet", "Rocher, puis sinus caverneux, où elle décrit un siphon"], ["Collatérale", "Artère ophtalmique"]] },
  { n: "Artère carotide externe", ch: "arteres", c: [["Origine", "Carotide commune, en regard de C4"], ["Particularité", "Collatérales précoces"], ["Territoire", "Face et cou"]] }
];
const SINUS = [
  { n: "Sinus longitudinal supérieur", ch: "veines", c: [["Reçoit", "Veines corticales supérieures, veines émissaires"], ["Se jette dans", "Le torcular"], ["Situation", "Bord supérieur de la faux du cerveau"], ["Particularité", "Granulations de Pacchioni : résorption du LCR"]] },
  { n: "Sinus longitudinal inférieur", ch: "veines", c: [["Reçoit", "Veines du corps calleux et de la face interne de l'hémisphère"], ["Se jette dans", "L'ampoule de Galien"], ["Situation", "Au-dessus du corps calleux"]] },
  { n: "Sinus droit", ch: "veines", c: [["Direction", "Oblique en bas et en arrière"], ["Se jette dans", "Le torcular"], ["Origine", "Réunion du sinus longitudinal inférieur et de l'ampoule de Galien"]] },
  { n: "Torcular (confluent des sinus)", ch: "veines", c: [["Reçoit", "Sinus longitudinal supérieur et sinus droit"], ["Donne", "Les sinus latéraux"], ["Situation", "Protubérance occipitale interne"], ["Autre nom", "Pressoir d'Hérophile"]] },
  { n: "Sinus latéral", ch: "veines", c: [["Draine", "Cervelet, tronc cérébral, partie postérieure des hémisphères"], ["Origine", "Le torcular"], ["Situation", "Portion transverse dans la tente du cervelet"], ["Se jette dans", "La veine jugulaire interne, par la portion sigmoïde"]] },
  { n: "Sinus caverneux", ch: "veines", c: [["Reçoit", "Veines ophtalmiques, sinus sphéno-pariétaux, veines cérébrales moyennes"], ["Drainé par", "Les sinus pétreux"], ["Situation", "De chaque côté du sphénoïde"], ["Contenu", "Traversé par l'artère carotide interne"]] },
  { n: "Sinus pétreux", ch: "veines", c: [["Reçoit", "Le sang du sinus caverneux"], ["Se jette dans", "La veine jugulaire interne"], ["Situation", "Le long du rocher"]] },
  { n: "Ampoule de Galien", ch: "veines", c: [["Reçoit", "Veines cérébrales internes et veines basilaires"], ["Se jette dans", "Le sinus droit, avec le sinus longitudinal inférieur"], ["Situation", "Sous le corps calleux, sur la ligne médiane"], ["Autre nom", "Grande veine cérébrale"]] },
  { n: "Veines cérébrales internes", ch: "veines", c: [["Réseau", "Profond, constant"], ["Situation", "Face supérieure du thalamus, au niveau du V3"], ["Se jettent dans", "L'ampoule de Galien"]] },
  { n: "Veine basilaire", ch: "veines", c: [["Réseau", "Profond"], ["Se jette dans", "L'ampoule de Galien"], ["Situation", "Autour des pédoncules cérébraux"], ["Autre nom", "Veine de Rosenthal"]] }
];

/* Schémas des fiches tirés des mêmes données : chaque voie et chaque trajet du sang sur la carte des étages, stations numérotées
   et légende en liste ; schéma de principe (étages, ligne médiane), pas un dessin anatomique. Enregistrés dans H.schemas avant l'affichage. */
(function () {
  if (!H.schemas) return;
  const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  /* Échelle verticale plus grande pour les voies numérotées : deux stations proches (ganglion, cordon) restent lisibles. */
  let KY = 0.74, HT = 0;
  const DY = 16, W = 340;
  const Y = (y) => Math.round((y * KY + DY) * 10) / 10;
  const X = (v, m) => { const x = typeof v === "number" ? v : XC[v]; return m ? 2 * XC.m - x : x; };
  const bandes = (niv) => niv.map(([t, y], i) => {
    const y0 = i ? (niv[i - 1][1] + y) / 2 : 0, y1 = i < niv.length - 1 ? (y + niv[i + 1][1]) / 2 : 330;
    return `<rect class="cb${i % 2 ? " imp" : ""}" x="0" y="${Y(y0)}" width="${W}" height="${Math.round((y1 - y0) * KY * 10) / 10}"/><text class="cn" x="8" y="${Y(y) + 4}">${e(t)}</text>`;
  }).join("");
  /* traces : [{ n: stations, cl, m: miroir, num: stations numérotées }] */
  function svg(niv, cotes, traces, label, ky) {
    KY = ky || 0.74; HT = Math.round(330 * KY + DY + 6);
    const t = traces.map((tr) => {
      const p = tr.n.map((x) => [X(x[1], tr.m), Y(x[2])]);
      return `<polyline class="tr tr-${tr.cl}" points="${p.map((q) => q.join(",")).join(" ")}"/>` + p.map((q, i) => tr.num
        ? `<g class="nn nn-${tr.cl}"><circle cx="${q[0]}" cy="${q[1]}" r="7.5"/><text x="${q[0]}" y="${q[1] + 3.6}">${i + 1}</text></g>`
        : `<circle class="nd nd-${tr.cl}" cx="${q[0]}" cy="${q[1]}" r="4"/>`).join("");
    }).join("");
    const c = cotes ? `<line class="cm" x1="${XC.m}" y1="${DY}" x2="${XC.m}" y2="${HT}"/><text class="cc" x="${XC.g}" y="11">Côté gauche</text><text class="cc" x="${XC.d}" y="11">Côté droit</text>` : "";
    return `<svg class="jx-carte-svg" viewBox="0 0 ${W} ${HT}" role="img" aria-label="${e(label)}">${bandes(niv)}${c}${t}</svg>`;
  }
  const legende = (n, cl) => `<ol class="fc-leg fc-${cl}">${n.map((x) => `<li>${e(x[0])}</li>`).join("")}</ol>`;
  for (const v of VOIES) H.schemas["voie-" + v.id] = { l: v.t + " : " + v.sens.toLowerCase() + ". Schéma de principe des étages, ligne médiane en pointillés.", svg: `<div class="jx-carte fc">${svg(NIV_SN, true, [{ n: v.n, cl: v.cl, num: 1 }], v.t, 1.06)}</div>${legende(v.n, v.cl)}` };
  for (const v of SANG) H.schemas["sang-" + v.id] = { l: v.t + " : " + v.sens.toLowerCase() + ". Schéma de principe.", svg: `<div class="jx-carte fc">${svg(v.niv, false, [{ n: v.n, cl: v.cl, num: 1 }], v.t)}</div>${legende(v.n, v.cl)}` };
  const V = Object.fromEntries(VOIES.map((v) => [v.id, v]));
  H.schemas["voies-croisements"] = { l: "Où croise chaque voie : pyramidale au bas du bulbe, lemniscale juste au-dessus, spino-thalamique dès l'entrée dans la moelle. Schéma de principe.",
    svg: `<div class="jx-carte fc">${svg(NIV_SN, true, [{ n: V.pyr.n, cl: "mot" }, { n: V.lemn.n, cl: "sen", m: 1 }, { n: V.st.n, cl: "inf" }], "Croisements des trois grandes voies")}</div><p class="jx-lv"><span class="lv lv-mot">Voie pyramidale</span><span class="lv lv-sen">Voie lemniscale</span><span class="lv lv-inf">Voie spino-thalamique</span></p>` };
})();

/* Données reprises de la première version des jeux : faisceaux (Qui suis-je), classements (Tri express), paires (Memory), phrases (Vrai ou faux). */
const CHAMPS = { o: "Origine", r: "Relais", x: "Croisement", c: "Cordon de la moelle", k: "Capsule interne", t: "Terminaison", f: "Rôle" };
const TRACTS = [
  { id: "csl", ch: "motricite", n: "Faisceau cortico-spinal latéral", o: "Cortex moteur : gyrus précentral (aire 4), aire 6, aire motrice supplémentaire", r: "Aucun : un seul neurone jusqu'au motoneurone", x: "Bas du bulbe : décussation des pyramides (90 % des fibres)", c: "Cordon latéral", k: "Bras postérieur", t: "Motoneurones alpha de la corne antérieure", f: "Motricité volontaire, surtout distale et fine (système latéral)", note: "À la base de la corne postérieure, dans le cordon latéral." },
  { id: "csa", ch: "motricite", n: "Faisceau cortico-spinal antérieur", o: "Cortex moteur : gyrus précentral (aire 4), aire 6, aire motrice supplémentaire", x: "Au segment de destination, par la commissure blanche antérieure", c: "Cordon antérieur", k: "Bras postérieur", t: "Motoneurones alpha de la corne antérieure", note: "10 % des fibres pyramidales : direct dans le bulbe, croisé dans la moelle." },
  { id: "gen", ch: "motricite", n: "Voie géniculée", o: "Partie inférieure du gyrus précentral (aire de la face)", x: "Au niveau de chaque noyau moteur du tronc cérébral", k: "Genou", t: "Noyaux moteurs des nerfs crâniens", f: "Motricité volontaire de la face et des nerfs crâniens moteurs", note: "En dedans de la voie cortico-spinale dans le tronc cérébral." },
  { id: "lemn", ch: "sensibilite", n: "Voie lemniscale", o: "Ganglion spinal (1er neurone)", r: "Noyaux gracile et cunéiforme, puis thalamus (VPL)", x: "Bas du bulbe, au-dessus de la décussation des pyramides (2e neurone)", c: "Cordon postérieur", k: "Bras postérieur", t: "Gyrus post-central (aire somesthésique primaire)", f: "Tact épicritique, proprioception consciente, pallesthésie", note: "Lemnisque médian, refoulé en dehors par le noyau rouge." },
  { id: "st", ch: "sensibilite", n: "Voie spino-thalamique", o: "Ganglion spinal (1er neurone)", r: "Corne postérieure, puis thalamus (VPL, VPM)", x: "À l'entrée dans la moelle, commissure blanche antérieure (2e neurone)", c: "Cordon latéral", t: "Plusieurs aires : S1, S2 (opercule pariétal), insula postérieure, cingulaire antérieur", f: "Tact protopathique et sensibilité thermo-algique", note: "Partie antérieure du cordon latéral ; dans le tronc cérébral, en dehors du lemnisque médian." },
  { id: "scd", ch: "sensibilite", n: "Faisceau spino-cérébelleux direct", x: "Aucun : faisceau direct", c: "Cordon latéral", t: "Cervelet, par le pédoncule cérébelleux inférieur", f: "Proprioception inconsciente : afférences du tronc", note: "Dorsal, de Flechsig. Répartition tronc / membres selon le cours." },
  { id: "scc", ch: "sensibilite", n: "Faisceau spino-cérébelleux croisé", c: "Cordon latéral", t: "Cervelet, par le pédoncule cérébelleux supérieur", f: "Proprioception inconsciente : afférences des membres", note: "Ventral, de Gowers. Répartition tronc / membres selon le cours." },
  { id: "rubro", ch: "extrapyr", n: "Faisceau rubro-spinal", o: "Noyau rouge (mésencéphale)", x: "Dans le tronc cérébral : fibres déjà croisées en arrivant dans la moelle", c: "Cordon latéral", f: "Motricité et coordination des grands muscles des membres", note: "Paléo-moteur ; parallèle au cortico-spinal latéral." },
  { id: "tecto", ch: "extrapyr", n: "Faisceau tecto-spinal", o: "Tubercules quadrijumeaux (mésencéphale)", c: "Cordon antérieur", f: "Mouvements de la tête liés à la vue et à l'ouïe", note: "Paléo-moteur ; renflement cervical seulement." },
  { id: "retm", ch: "extrapyr", n: "Faisceau réticulo-spinal médian", o: "Substance réticulée du tronc cérébral", c: "Cordon antérieur", f: "Facilitateur (+) : tonus antigravitaire, locomotion", note: "Archéo-moteur." },
  { id: "retl", ch: "extrapyr", n: "Faisceau réticulo-spinal latéral", o: "Substance réticulée du tronc cérébral", c: "Cordon latéral", f: "Inhibiteur (−) : modulation du tonus et des réflexes", note: "Archéo-moteur." },
  { id: "vest", ch: "extrapyr", n: "Faisceau vestibulo-spinal", o: "Noyaux vestibulaires du bulbe", c: "Cordon antérieur", f: "Équilibre (informations de l'oreille interne)", note: "Archéo-moteur." },
  { id: "olivo", ch: "extrapyr", n: "Faisceau olivo-spinal", o: "Olive bulbaire", c: "Cordon antérieur", f: "Muscles synergiques des mouvements complexes du membre supérieur", note: "Néo-moteur ; renflement cervical seulement." }
];
const CLASSES = [
  { id: "terr", terr: 1, ch: "territoires", t: "Territoires", sous: "ACA, ACM, ACP ou autres branches vertébro-basilaires", n: 10,
    cats: ["ACA", "ACM", "ACP", "Vertébro-basilaire"], l: [
      ["Face interne du lobe frontal", 0], ["Lobule paracentral", 0, "Membre inférieur."], ["Corps calleux", 0], ["Gyrus cingulaire", 0], ["Tête du noyau caudé", 0, "Territoire profond de l'ACA."],
      ["F2 et F3, face externe", 1], ["Gyrus précentral, face externe", 1, "Face et membre supérieur."], ["Insula", 1], ["T1 et T2", 1], ["Putamen", 1], ["Claustrum", 1], ["Majeure partie de la capsule interne", 1],
      ["Scissure calcarine", 2, "Aire visuelle primaire."], ["Hippocampe", 2, "Artères temporales : T3 à T5."], ["O3, O4, O5", 2], ["Thalamus", 2, "Artères thalamiques perforantes."], ["Plexus choroïdes du V3", 2, "Artère choroïdienne postérieure."],
      ["Bulbe", 3, "Branches de l'artère vertébrale."], ["Pont", 3, "Paramédianes du tronc basilaire."], ["Face supérieure du cervelet", 3, "Artère cérébelleuse supérieure."], ["Oreille interne", 3, "Artère labyrinthique."], ["Moelle cervicale", 3, "Artères spinales."]] },
  { id: "cordons", ch: "moelle", t: "Cordons de la moelle", sous: "Postérieur, latéral ou antérieur", cats: ["Postérieur", "Latéral", "Antérieur"], l: [
      ["Faisceau gracile", 0], ["Faisceau cunéiforme", 0], ["Cortico-spinal latéral", 1], ["Rubro-spinal", 1], ["Réticulo-spinal latéral", 1], ["Spino-cérébelleux direct", 1], ["Spino-cérébelleux croisé", 1], ["Spino-thalamique latéral", 1],
      ["Cortico-spinal antérieur", 2], ["Réticulo-spinal médian", 2], ["Vestibulo-spinal", 2], ["Tecto-spinal", 2, "Renflement cervical seulement."], ["Olivo-spinal", 2, "Renflement cervical seulement."], ["Spino-thalamique antérieur", 2]] },
  { id: "sens", ch: "moelle", t: "Ascendant ou descendant", sous: "Sensitif ou moteur", cats: ["Ascendant", "Descendant"], l: [
      ["Faisceau gracile", 0], ["Faisceau cunéiforme", 0], ["Spino-thalamique latéral", 0], ["Spino-cérébelleux croisé", 0], ["Spino-tectal", 0], ["Spino-olivaire", 0], ["Lemnisque médian", 0],
      ["Cortico-spinal latéral", 1], ["Cortico-spinal antérieur", 1], ["Rubro-spinal", 1], ["Tecto-spinal", 1], ["Olivo-spinal", 1], ["Vestibulo-spinal", 1], ["Réticulo-spinal médian", 1]] },
  { id: "pyr", ch: "extrapyr", t: "Pyramidal ou extra-pyramidal", sous: "Voie pyramidale ou voies extra-pyramidales", cats: ["Pyramidal", "Extra-pyramidal"], l: [
      ["Cortico-spinal latéral", 0], ["Cortico-spinal antérieur", 0], ["Voie géniculée", 0, "Contingent de la face."], ["Rubro-spinal", 1], ["Tecto-spinal", 1], ["Vestibulo-spinal", 1], ["Réticulo-spinal médian", 1], ["Réticulo-spinal latéral", 1], ["Olivo-spinal", 1]] },
  { id: "age", ch: "extrapyr", t: "Archéo, paléo ou néo", sous: "Âge des voies extra-pyramidales", cats: ["Archéo", "Paléo", "Néo"], l: [
      ["Réticulo-spinal médian", 0], ["Réticulo-spinal latéral", 0], ["Vestibulo-spinal", 0], ["Rubro-spinal", 1], ["Tecto-spinal", 1], ["Olivo-spinal", 2]] },
  { id: "modal", ch: "sensibilite", t: "Voies de la sensibilité", sous: "Quelle voie porte cette modalité", cats: ["Lemniscale", "Spino-thalamique", "Spino-cérébelleuse"], l: [
      ["Tact épicritique", 0], ["Proprioception consciente", 0], ["Pallesthésie", 0, "Sensibilité vibratoire."], ["Stéréognosie", 0, "Reconnaissance des formes."], ["Graphesthésie", 0, "Écriture tracée sur la peau."],
      ["Tact protopathique", 1], ["Douleur", 1], ["Température", 1], ["Proprioception inconsciente", 2, "Vers le cervelet."]] },
  { id: "crois", ch: "sensibilite", t: "Où croise la voie", sous: "Bulbe, moelle ou pas de croisement", cats: ["Bas du bulbe", "Moelle", "Ne croise pas"], l: [
      ["Cortico-spinal latéral", 0, "Décussation des pyramides."], ["Voie lemniscale (2e neurone)", 0, "Au-dessus de la décussation des pyramides."], ["Cortico-spinal antérieur", 1, "Au segment de destination."], ["Voie spino-thalamique (2e neurone)", 1, "Dès l'entrée, commissure blanche antérieure."], ["Spino-cérébelleux direct", 2]] },
  { id: "etage", ch: "motricite", t: "Étage du noyau moteur", sous: "Terminaisons de la voie géniculée", cats: ["Mésencéphale", "Pont", "Bulbe"], l: [
      ["Noyau du III", 0], ["Noyau du IV", 0], ["Noyau moteur du V", 1], ["Noyau du VI", 1], ["Noyau du VII", 1], ["Noyau du IX", 2], ["Noyau du X", 2], ["Noyau du XI", 2], ["Noyau du XII", 2]] },
  { id: "art", ch: "arteres", t: "Carotide ou vertébro-basilaire", sous: "Origine de chaque artère", cats: ["Carotide interne", "Vertébro-basilaire"], l: [
      ["Artère cérébrale antérieure", 0], ["Artère cérébrale moyenne", 0], ["Artère ophtalmique", 0], ["Artère choroïdienne antérieure", 0], ["Artère communicante postérieure", 0],
      ["Artère cérébrale postérieure", 1], ["Cérébelleuse supérieure", 1], ["Cérébelleuse antéro-inférieure", 1], ["Cérébelleuse postéro-inférieure", 1], ["Artère labyrinthique", 1], ["Artères spinales", 1], ["Artère méningée postérieure", 1]] },
  { id: "sinus", ch: "veines", t: "Sinus ou veine", sous: "Sinus de la dure-mère ou veine", cats: ["Sinus", "Veine"], l: [
      ["Sinus longitudinal supérieur", 0], ["Sinus longitudinal inférieur", 0], ["Sinus droit", 0], ["Torcular", 0, "Confluent des sinus."], ["Sinus caverneux", 0], ["Sinus pétreux", 0], ["Sinus sphéno-pariétal", 0],
      ["Ampoule de Galien", 1, "Grande veine cérébrale."], ["Veine basilaire", 1], ["Veine cérébrale interne", 1], ["Veine jugulaire interne", 1], ["Veine ophtalmique", 1]] }
];
const PAIRES = [
  { id: "origine", cols: ["Faisceau", "Origine"], ch: "extrapyr", t: "Faisceau et origine", sous: "Six paires", l: [["Cortico-spinal latéral", "Cortex moteur (aire 4)"], ["Rubro-spinal", "Noyau rouge"], ["Tecto-spinal", "Tubercules quadrijumeaux"], ["Vestibulo-spinal", "Noyaux vestibulaires"], ["Olivo-spinal", "Olive bulbaire"], ["Réticulo-spinal", "Substance réticulée"]] },
  { id: "role", cols: ["Voie", "Rôle"], ch: "extrapyr", t: "Faisceau et rôle", sous: "Six paires parmi dix", l: [["Rubro-spinal", "Grands muscles des membres"], ["Tecto-spinal", "Mouvements de la tête (vue, ouïe)"], ["Vestibulo-spinal", "Équilibre"], ["Olivo-spinal", "Muscles synergiques du membre supérieur"], ["Réticulo-spinal médian", "Facilitateur du tonus"], ["Réticulo-spinal latéral", "Inhibiteur du tonus"], ["Voie lemniscale", "Tact épicritique"], ["Voie spino-thalamique", "Sensibilité thermo-algique"], ["Faisceaux spino-cérébelleux", "Proprioception inconsciente"], ["Voie géniculée", "Motricité de la face"]] },
  { id: "relais", cols: ["Voie", "Relais"], ch: "sensibilite", t: "Relais", sous: "Six paires parmi neuf", l: [["Voie lemniscale : 1er relais", "Noyaux gracile et cunéiforme"], ["Voie lemniscale : relais thalamique", "VPL"], ["Sensibilité de la face", "VPM"], ["Voie spino-thalamique : 1er relais", "Substance gélatineuse"], ["Voie paléo-spino-thalamique : thalamus", "Noyaux intralaminaires"], ["Spino-cérébelleux direct", "Pédoncule cérébelleux inférieur"], ["Spino-cérébelleux croisé", "Pédoncule cérébelleux supérieur"], ["Aire 6 : afférences du cervelet", "Noyau ventral latéral du thalamus"], ["Aire motrice supplémentaire", "Noyau ventral antérieur du thalamus"]] },
  { id: "terr", cols: ["Artère", "Territoire"], ch: "territoires", t: "Artère et territoire", sous: "Six paires parmi neuf", l: [["Artère cérébrale antérieure", "Lobule paracentral"], ["Artère cérébrale moyenne", "Insula"], ["Artère cérébrale postérieure", "Scissure calcarine"], ["Cérébelleuse supérieure", "Face supérieure du cervelet"], ["Cérébelleuse antéro-inférieure", "Face antérieure du cervelet"], ["Artère labyrinthique", "Oreille interne"], ["Choroïdienne postérieure", "Plexus choroïdes du V3"], ["Thalamique perforante", "Thalamus"], ["Artères spinales", "Moelle cervicale"]] },
  { id: "sinus", cols: ["Sinus", "Situation"], ch: "veines", t: "Sinus et situation", sous: "Six paires parmi huit", l: [["Sinus longitudinal supérieur", "Bord supérieur de la faux du cerveau"], ["Sinus longitudinal inférieur", "Au-dessus du corps calleux"], ["Sinus transverse", "Dans la tente du cervelet"], ["Sinus caverneux", "De chaque côté du sphénoïde"], ["Sinus sigmoïde", "Jusqu'à la veine jugulaire interne"], ["Sinus droit", "Du SLI et de Galien au torcular"], ["Torcular", "Protubérance occipitale interne"], ["Sinus pétreux", "Le long du rocher"]] },
  { id: "aires", cols: ["Aire", "Situation"], ch: "motricite", t: "Aires corticales", sous: "Six paires parmi sept", l: [["Aire 4", "Gyrus précentral"], ["Aire 6", "En avant du gyrus précentral"], ["Aire motrice supplémentaire", "Face médiale du lobe frontal"], ["Aire somesthésique primaire", "Gyrus post-central"], ["Aire somesthésique secondaire", "Opercule pariétal"], ["Aire visuelle primaire", "Scissure calcarine"], ["Membre inférieur", "Lobule paracentral"]] }
];
const CHASSE = [
  { ch: "motricite", s: ["La voie pyramidale", "naît du gyrus précentral,", "passe par le bras antérieur de la capsule interne", "et croise au bas du bulbe."], f: 2, c: "Bras postérieur de la capsule interne.", e: "Le bras antérieur porte le faisceau fronto-pontin." },
  { ch: "motricite", s: ["Le faisceau cortico-spinal antérieur", "représente 10 % des fibres pyramidales", "et descend dans le cordon latéral."], f: 2, c: "Cordon antérieur.", e: "C'est le cortico-spinal latéral qui descend dans le cordon latéral." },
  { ch: "sensibilite", s: ["La voie lemniscale", "monte dans le cordon postérieur du même côté", "et croise au bas du bulbe."], f: -1, e: "Le 2e neurone croise au-dessus de la décussation des pyramides." },
  { ch: "sensibilite", s: ["La voie spino-thalamique", "croise au bas du bulbe", "et porte la sensibilité thermo-algique."], f: 1, c: "Elle croise dès l'entrée dans la moelle, dans la commissure blanche antérieure.", e: "C'est la voie lemniscale qui croise au bas du bulbe." },
  { ch: "extrapyr", s: ["Le faisceau rubro-spinal", "naît du noyau rouge", "et descend dans le cordon antérieur."], f: 2, c: "Cordon latéral.", e: "Il descend parallèle au cortico-spinal latéral." },
  { ch: "extrapyr", s: ["Le faisceau tecto-spinal", "naît des tubercules quadrijumeaux", "et n'existe qu'au renflement cervical."], f: -1, e: "Mouvements de la tête liés à la vue et à l'ouïe." },
  { ch: "extrapyr", s: ["Le faisceau olivo-spinal", "est un faisceau paléo-moteur."], f: 1, c: "Néo-moteur.", e: "Paléo-moteurs : rubro-spinal et tecto-spinal." },
  { ch: "arteres", s: ["L'artère carotide interne", "naît de la carotide commune en C4", "et donne de nombreuses collatérales au cou."], f: 2, c: "Aucune collatérale au cou.", e: "C'est la carotide externe qui donne des collatérales précoces." },
  { ch: "arteres", s: ["L'artère vertébrale", "naît de la subclavière", "et entre dans le canal transversaire en C7."], f: 2, c: "En C6 ; elle passe en avant de C7.", e: "" },
  { ch: "arteres", s: ["Le tronc basilaire", "naît au sillon bulbo-pontique", "et se termine en deux artères cérébrales postérieures."], f: -1, e: "Sa terminaison est au sillon ponto-pédonculaire." },
  { ch: "arteres", s: ["Le polygone de Willis", "compte deux artères communicantes antérieures", "et deux communicantes postérieures."], f: 1, c: "Une seule communicante antérieure.", e: "Erreur présente dans les notes de cours." },
  { ch: "territoires", s: ["L'artère cérébrale antérieure", "contourne le corps calleux", "et vascularise la face externe de l'hémisphère."], f: 2, c: "La face interne, dont le lobule paracentral.", e: "La face externe est le territoire de l'artère cérébrale moyenne." },
  { ch: "territoires", s: ["L'artère cérébrale postérieure", "naît de la carotide interne", "et vascularise la scissure calcarine."], f: 1, c: "Elle naît du tronc basilaire.", e: "" },
  { ch: "veines", s: ["Les veines cérébrales", "ne suivent pas le trajet des artères", "et possèdent de nombreuses valvules."], f: 2, c: "Elles n'ont pas de valvules.", e: "Leur paroi est fine, pauvre en muscle lisse." },
  { ch: "veines", s: ["Le sinus longitudinal supérieur", "se jette dans l'ampoule de Galien."], f: 1, c: "Il se jette dans le torcular.", e: "C'est le sinus longitudinal inférieur qui rejoint l'ampoule de Galien." },
  { ch: "veines", s: ["Le sinus caverneux", "est traversé par l'artère carotide interne", "et se draine par les sinus pétreux."], f: -1, e: "Il reçoit les veines ophtalmiques." },
  { ch: "motricite", s: ["Une paralysie faciale centrale", "touche le bas de l'hémiface", "du même côté que la lésion."], f: 2, c: "Du côté opposé.", e: "Le noyau inférieur du VII ne reçoit que des fibres de l'hémisphère opposé." },
  { ch: "moelle", s: ["Le ganglion spinal", "est situé sur la racine ventrale", "et contient le corps du 1er neurone sensitif."], f: 1, c: "Sur la racine dorsale.", e: "La racine ventrale est motrice." },
  { ch: "sensibilite", s: ["La sensibilité extra-lemniscale", "porte le tact protopathique", "et la sensibilité thermo-algique."], f: -1, e: "Elle porte aussi la proprioception inconsciente." },
  { ch: "veines", s: ["Le sinus droit", "naît de la réunion du sinus longitudinal inférieur et de l'ampoule de Galien", "et se jette dans le torcular."], f: -1, e: "" },
  { ch: "motricite", s: ["Le noyau supérieur du VII", "reçoit une projection pyramidale bilatérale."], f: -1, e: "D'où le front épargné dans la paralysie faciale centrale." },
  { ch: "arteres", s: ["Les branches profondes des artères cérébrales", "sont des artères terminales,", "plus exposées à l'ischémie."], f: -1, e: "Les branches corticales, anastomotiques, le sont moins." }
];

/* ---------- moteur ---------- */
window.creerJeux = function (o) {
const { $, esc, pl, shuf, toast, vibrer, sansAccent, S, save, vu, lier } = o;
const P = H.planches;
const animOk = () => document.documentElement.dataset.anim !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
let G = null; // partie en cours
/* clavier du téléphone : la planche collée en haut rétrécit à la hauteur visible (--vvh) et le champ reste à l'écran */
if (window.visualViewport && !window.__vvJeux) {
  window.__vvJeux = 1;
  const vv = window.visualViewport;
  vv.addEventListener("resize", () => {
    document.documentElement.style.setProperty("--vvh", vv.height + "px");
    const a = document.activeElement;
    if (a && a.closest && a.closest(".jx-saisie")) requestAnimationFrame(() => {
      const bas = vv.offsetTop + vv.height - 12, f = a.closest(".jx-saisie").getBoundingClientRect();
      if (f.bottom > bas) scrollBy(0, Math.min(f.bottom - bas, f.top - vv.offsetTop - 60));
    });
  });
}
let niveau = "f";
try { const n = localStorage.getItem("anat-snc-p2-niveau"); if (/^[fmd]$/.test(n || "")) niveau = n; } catch (e) {}
const NIV = { f: "Facile", m: "Moyen", d: "Difficile" };
const AIDE_NIV = { f: "Étiquettes à placer : toucher une étiquette, puis sa case (ou l'inverse).", m: "Sans étiquettes : toucher une case affiche son nom, puis indiquer Su ou Pas su.", d: "Écrire le nom de chaque case ; accents, articles et petites fautes de frappe tolérés." };

/* réponse écrite : la cible dont un nom correspond le mieux (nom exact, faute de frappe, nom contenu dans la réponse) ; ex aequo = ambigu */
const VIDES = /\b(le|la|les|l|du|de|des|d|un|une|et|au|aux|en)\b/g;
/* abréviations courantes des copies : « bras ant », « corne post », « lat. »… */
const ABREV = { ant: "anterieur", post: "posterieur", sup: "superieur", inf: "inferieur", lat: "lateral", med: "medial", ext: "externe", int: "interne" };
const norm = (s) => sansAccent(s).replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, " ").replace(VIDES, " ").replace(/\b(ant|post|sup|inf|lat|med|ext|int)\b/g, (a) => ABREV[a]).replace(/\s+/g, " ").trim();
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
const FORMES = new WeakMap();
function formesDe(c) {
  if (!FORMES.has(c)) {
    const n = c.n, l = [n, n.replace(/\s*\([^)]*\)/g, ""), ...(n.match(/\(([^)]*)\)/g) || []).map((x) => x.slice(1, -1)), ...(c.a || [])];
    FORMES.set(c, [...new Set(l.map(norm).filter(Boolean))]);
  }
  return FORMES.get(c);
}
function score(x, f) {
  if (x === f) return 3000 + f.length;
  const tol = f.length >= 10 ? 2 : f.length >= 5 ? 1 : 0;
  if (tol) { const d = lev(x, f); if (d <= tol) return 2000 + f.length - d; }
  if (f.length >= 4 && (" " + x + " ").includes(" " + f + " ")) return 1000 + f.length;
  return 0;
}
function meilleure(t, cibles, seul) {
  const x = norm(t);
  if (!x) return -1;
  let b = 0, ids = [];
  cibles.forEach((c, i) => {
    if (seul && !seul.includes(i)) return;
    const s = Math.max(0, ...formesDe(c).map((f) => score(x, f)));
    if (s > b) { b = s; ids = [i]; } else if (s && s === b) ids.push(i);
  });
  return ids.length === 1 ? ids[0] : -1;
}
const correspond = (t, cibles, i, seul) => meilleure(t, cibles, seul) === i;

/* case d'une planche la plus proche du point touché (case ou point visé), dans un rayon d'environ 26 unités du schéma */
function caseProche(svg, e, p, ok) {
  const m = svg.getScreenCTM && svg.getScreenCTM();
  if (!m || !e.clientX && !e.clientY) return -1;
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  let best = -1, dmin = Infinity;
  p.cibles.forEach((c, i) => {
    if (ok && !ok(i)) return;
    const d = Math.min(Math.hypot(pt.x - c.c[0], pt.y - c.c[1]), 1.4 * Math.hypot(pt.x - c.p[0], pt.y - c.p[1]));
    if (d < dmin) { dmin = d; best = i; }
  });
  return dmin <= 26 ? best : -1;
}


/* résultats : b = meilleur pourcentage, p = record de points (jeux à points) */
function noter(k, pct, pts) {
  const e = S.j[k] || { b: 0, n: 0, d: "" };
  e.b = Math.max(e.b, Math.round(pct)); e.n++; e.d = new Date().toLocaleDateString("sv-SE");
  if (pts != null) e.p = Math.max(e.p || 0, Math.round(pts));
  S.j[k] = e;
  save();
  try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  return e;
}
const meilleur = (k) => (S.j[k] ? S.j[k].b : null);
const recordDe = (k) => (S.j[k] && S.j[k].p ? S.j[k].p : null);
const resultat = (k) => (recordDe(k) != null ? recordDe(k) + " pts" : meilleur(k) != null ? meilleur(k) + " %" : "");
const badge = (k) => (resultat(k) ? `<span class="jx-best" title="Meilleur résultat">${resultat(k)}</span>` : "");

/* icônes au trait des jeux */
const ICO = {
  route: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h6.5a3 3 0 0 1 0 6h-5a3 3 0 0 0 0 6H16"/>',
  goutte: '<path d="M12 3.2s6 6.3 6 10.8a6 6 0 0 1-12 0c0-4.5 6-10.8 6-10.8z"/>',
  cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  question: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.9-1.1 1.6v.6"/><path d="M12 17.2v.1"/>',
  tri: '<path d="M4 13l2.4-8h11.2L20 13"/><path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5h-5l-1 2h-4l-1-2z"/>',
  cartes: '<rect x="3" y="7" width="11" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>',
  chrono: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2.4M9.5 2.5h5M18.5 6.5l1.5-1.5"/>',
  lettres: '<rect x="2.5" y="6" width="5.6" height="8" rx="1.2"/><rect x="9.2" y="6" width="5.6" height="8" rx="1.2"/><path d="M16.4 16.5h5.1M2.5 18.5h12.3"/>',
  coeur: '<path d="M12 20.3s-7.6-4.5-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.7-7.6 10.2-7.6 10.2z"/>',
  etoile: '<path d="M12 3.3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.7l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>'
};
const icone = (k, cl) => `<svg class="${cl || "jx-ico"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- menu ---------- */
function vueJeux(arg) {
  const h = $("v-jeux");
  if (arg && arg[0] === "pl" && P[arg[1]] && vu(P[arg[1]].ch)) {
    history.replaceState(null, "", "#jeux");
    legender(arg[1], niveau);
    return;
  }
  if (G) { rendre(); return; }
  h.innerHTML = menu();
}
const puce = (act, v, t, k) => `<button type="button" class="jx-chip" data-act="${act}" data-v="${v}">${esc(t)}${resultat(k) ? `<small>${resultat(k)}</small>` : ""}</button>`;
/* carte d'un jeu : icône, titre, règle en une ligne ; un seul paquet = toute la carte se touche, plusieurs = une puce par paquet */
function carteJeu(ic, titre, regle, o) {
  const tete = `<span class="jx-g-ic" aria-hidden="true">${icone(ic)}</span><span class="jx-g-t"><b>${titre}</b><small>${regle}</small></span>`;
  if (o.paquets) return o.paquets.length ? `<div class="jx-g jx-g-p"><div class="jx-g-h">${tete}</div><div class="jx-chips">${o.paquets.map(([v, t, k]) => puce(o.act, v, t, k)).join("")}</div></div>` : "";
  return `<button type="button" class="jx-g" data-act="${o.act}"${o.v ? ` data-v="${o.v}"` : ""}><span class="jx-g-h">${tete}</span>${badge(o.k)}</button>`;
}
const section = (id, titre, sous, corps) => (corps ? `<section class="jx-sec" aria-labelledby="${id}"><h3 id="${id}">${titre}</h3>${sous ? `<p class="sub">${sous}</p>` : ""}<div class="jx-gs">${corps}</div></section>` : "");
function menu() {
  const pls = Object.values(P).filter((p) => vu(p.ch));
  const n = Object.values(S.j).reduce((s, e) => s + (e.n || 0), 0);
  const voies = VOIES.filter((x) => vu(x.ch)), sang = SANG.filter((x) => vu(x.ch));
  const tris = CLASSES.filter((c) => vu(c.ch)), mems = PAIRES.filter((c) => vu(c.ch));
  const quis = [["faisceaux", "Faisceaux", TRACTS], ["arteres", "Artères", ARTERES], ["sinus", "Sinus et veines", SINUS]].filter(([, , l]) => l.filter((x) => vu(x.ch)).length >= 6);
  const cr = (H.credits || {}).COURS;
  return `<div class="fhead"><h2>Jeux</h2><p>${n ? pl(n, "partie jouée", "parties jouées") + " · record gardé pour chaque jeu" : "Dix jeux · record gardé pour chacun"}</p></div>
  ${pls.length ? `<section class="jx-sec" id="jx-schemas" aria-labelledby="jx-t1"><div class="jx-sec-t"><h3 id="jx-t1">Schémas d'examen</h3>
    <div class="seg" role="group" aria-label="Niveau">${Object.entries(NIV).map(([k, t]) => `<button type="button" data-act="j-niv" data-v="${k}" aria-pressed="${niveau === k}">${t}</button>`).join("")}</div></div>
    <p class="aide">${AIDE_NIV[niveau]}</p>
    <ul class="jx-pls">${pls.map((p) => `<li id="jx-pl-${p.id}"><button type="button" class="jx-pl" data-act="j-leg" data-id="${p.id}"><span class="jx-mini" aria-hidden="true"><img src="${p.img[0]}" alt="" loading="lazy" decoding="async"></span><span class="jx-pl-t"><b>${esc(p.t)}</b><small>${pl(p.cibles.length, "repère")}${(p.an || []).length ? " · sujet d'entraînement" : ""}</small></span>${badge("leg-" + niveau + ":" + p.id)}</button><button type="button" class="jx-rep" data-act="j-rep" data-id="${p.id}" aria-label="Repérer : ${esc(p.t)}">${icone("cible")}<span>Repérer</span>${meilleur("rep:" + p.id) != null ? `<small>${meilleur("rep:" + p.id)} %</small>` : ""}</button></li>`).join("")}</ul>
    <button class="jx-tout" type="button" data-act="j-rep-tout"><span class="jx-g-ic" aria-hidden="true">${icone("cible")}</span><span class="jx-g-t"><b>Repérer sur tous les schémas</b><small>12 questions tirées de toutes les planches${meilleur("rep:tout") != null ? " · meilleur résultat " + meilleur("rep:tout") + " %" : ""}</small></span></button>
    ${cr ? `<p class="fig-cr jx-credits">Schémas : ${esc(cr.n)}, ${esc(cr.m)}.</p>` : ""}</section>` : ""}
  ${section("jx-t2", "Parcours", "", carteJeu("route", "Trajet de l'influx", "Choisir la station suivante : l'influx avance, le croisement se voit sur la carte", { act: "j-inf", paquets: voies.map((x) => [x.id, x.t.replace(/^Voie (.)/, (m, c) => c.toUpperCase()), "inf:" + x.id]) })
    + carteJeu("goutte", "Trajet du sang", "Suivre la goutte, des artères aux sinus, station par station", { act: "j-sang", paquets: sang.map((x) => [x.id, x.t, "sang:" + x.id]) }))}
  ${section("jx-t3", "Raisonnement", "", (DIAG.filter((x) => vu(x.ch)).length >= 6 ? carteJeu("cible", "Diagnostic express", "Une lésion sur la carte, 15 secondes pour prévoir le déficit", { act: "j-diag", k: "diag" }) : "")
    + carteJeu("question", "Qui suis-je ?", "Des indices un à un : trouver le plus tôt possible", { act: "j-qui", paquets: quis.map(([v, t]) => [v, t, "qui:" + v]) }))}
  ${section("jx-t4", "Défis rapides", "", carteJeu("tri", "Tri express", "Ranger chaque carte avant qu'elle ne tombe", { act: "j-tri", paquets: tris.map((x) => [x.id, x.t, "tri:" + x.id]) })
    + carteJeu("cartes", "Memory", "Retourner les cartes deux par deux et retrouver les paires", { act: "j-mem", paquets: mems.map((x) => [x.id, x.t, "mem:" + x.id]) })
    + carteJeu("chrono", "Vrai ou faux chrono", "Soixante secondes pour un maximum de bonnes réponses", { act: "j-vf", k: "vf" })
    + carteJeu("lettres", "Mot mystère", "Retrouver le terme du lexique, lettre par lettre", { act: "j-mot", k: "mot" }))}`;
}

/* ---------- partie : en-tête, vies, points, chrono, fin ---------- */
function tete(titre, sous, prog) {
  return `<div class="jx-tete"><button class="ib" type="button" data-act="j-quitter" aria-label="Retour aux jeux"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="jx-tt"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</div><span class="jx-prog" id="jx-prog">${prog || ""}</span></div>`;
}
const consigne = (t) => `<p class="sub jx-consigne">${t}</p>`;
const ludique = () => document.documentElement.dataset.fun !== "off";
/* bandeau de jeu : vies (cœurs), série en mode ludique, points ; chrono en barre si la partie est minutée */
function hud() {
  const vies = G.max ? `<span class="jx-vies" role="img" aria-label="${pl(G.vies, "vie")} sur ${G.max}">${Array.from({ length: G.max }, (_, i) => icone("coeur", i < G.vies ? "on" : "")).join("")}</span>` : "<span></span>";
  return `<div class="jx-hud" id="jx-hud">${vies}<span class="jx-hud-d">${ludique() && G.serie >= 3 ? `<span class="jx-serie">Série ${G.serie}</span>` : ""}${G.minute ? `<span class="jx-chr" id="jx-sec" aria-hidden="true"></span>` : ""}<span class="jx-pts" id="jx-pts"><b>${G.pts}</b> pts</span></span></div>${G.minute ? `<div class="jx-temps" id="jx-temps" role="timer" aria-label="Temps restant"><i></i></div>` : ""}`;
}
/* état seulement : l'affichage suit (rendre ou majHud), puis l'effet (plus, choc) */
function gagner(n) { G.pts += n; G.serie = (G.serie || 0) + 1; }
function perdre() { G.serie = 0; if (G.max) G.vies = Math.max(0, G.vies - 1); }
function majHud() { const h = $("jx-hud"); if (h) h.outerHTML = hud().replace(/<div class="jx-temps"[\s\S]*$/, ""); }
function plus(n) { if (!n || !animOk()) return; const p = $("jx-pts"); if (p) p.insertAdjacentHTML("beforeend", `<span class="jx-plus" aria-hidden="true">+${n}</span>`); }
function choc() { const v = document.querySelector("#v-jeux .jx-vies"); if (v && animOk()) { v.classList.remove("choc"); void v.offsetWidth; v.classList.add("choc"); } }
/* chrono d'une partie : barre qui se vide (et secondes) ; arrêté à chaque réponse, au départ du jeu ou à la fin */
let tFin = 0, tTic = 0;
const reste = () => (G && G.tFin ? Math.max(0, G.tFin - Date.now()) : 0);
function lancerChrono(ms, fini) {
  arreterChrono();
  G.tTotal = ms; G.tFin = Date.now() + ms;
  const g = G;
  tFin = setTimeout(() => { if (G === g && G.tFin) { G.tFin = 0; clearInterval(tTic); fini(); } }, ms);
  tTic = setInterval(() => majChrono(false), 250);
  majChrono(true);
}
function arreterChrono() {
  clearTimeout(tFin); clearInterval(tTic);
  if (!G) return;
  const b = document.querySelector("#jx-temps i");
  if (b && G.tTotal) { b.style.transition = "none"; b.style.transform = `scaleX(${reste() / G.tTotal})`; }
  G.tFin = 0;
}
function majChrono(depart) {
  if (!G || !G.tFin) return;
  const r = reste(), s = $("jx-sec"), b = document.querySelector("#jx-temps i");
  if (s) s.textContent = Math.ceil(r / 1000) + " s";
  if (b && (depart || !b.dataset.on)) {
    b.style.transition = "none"; b.style.transform = `scaleX(${r / G.tTotal})`; void b.offsetWidth;
    b.style.transition = `transform ${r}ms linear`; b.style.transform = "scaleX(0)"; b.dataset.on = "1";
  }
  if (b) b.parentElement.classList.toggle("fin", r < G.tTotal * 0.25);
}
/* écran d'accueil d'un jeu minuté : la règle d'abord, le chrono ne part qu'au bouton */
const intro = (regles) => `<div class="jx-intro"><ul>${regles.map(([ic, t]) => `<li>${icone(ic)}<span>${t}</span></li>`).join("")}</ul><button class="btn btn-primary jx-go" type="button" data-act="j-go">Commencer</button></div>`;
const etoiles = (pct) => { const n = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0; return `<p class="jx-etoiles" role="img" aria-label="${n} étoile${n > 1 ? "s" : ""} sur 3">${[0, 1, 2].map((i) => icone("etoile", i < n ? "on" : "")).join("")}</p>`; };
/* fin de partie : résultat noté une seule fois (la fin peut être redessinée), sauf pour une reprise des erreurs ;
   o = { titre, big, note, autres, pts (jeux à points), pct } ; G.faux = erreurs [{ q, r }] listées à reprendre */
function fin(bons, total, k, o) {
  if (G.finHtml) return G.finHtml;
  o = o || {};
  arreterChrono();
  const pct = o.pct != null ? o.pct : total ? (100 * bons) / total : 0;
  const avant = recordDe(k), e = G.reprise ? null : noter(k, pct, o.pts);
  if (G.reprise) try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  G.fini = true;
  const faux = G.faux || [], record = e && o.pts != null && o.pts > 0 && (avant == null || o.pts > avant);
  const liste = faux.length ? `<div class="jx-arep"><h4>À reprendre</h4><ul>${faux.map((x) => `<li><span>${esc(x.q)}</span><b>${esc(x.r)}</b></li>`).join("")}</ul></div>` : "";
  const repr = faux.length && G.reprenable ? `<button class="btn btn-primary" type="button" data-act="j-reprendre">Reprendre les erreurs</button>` : "";
  G.finHtml = `<div class="jx-fin" role="status"><h3>${o.titre || (G.reprise ? "Reprise terminée" : "Partie terminée")}</h3>${o.pts != null || o.etoiles ? etoiles(pct) : ""}<p class="big">${o.big || (o.pts != null ? `${o.pts}<small> pts</small>` : `${bons}<small> / ${total}</small>`)}</p>${record ? `<p class="jx-record">Nouveau record</p>` : ""}<p class="sub">${o.note ? o.note + " " : ""}${Math.round(pct)} %${e ? (o.pts != null ? ` · record : ${e.p} pts` : ` · meilleur résultat : ${e.b} %`) : " · reprise non comptée"}</p>${liste}<div class="btns">${repr}<button class="btn${repr ? "" : " btn-primary"}" type="button" data-act="j-rejouer">${G.reprise ? "Partie complète" : "Rejouer"}</button>${o.autres || ""}<button class="btn" type="button" data-act="j-quitter">Autres jeux</button></div></div>`;
  return G.finHtml;
}
function rendre() {
  const h = $("v-jeux");
  if (!G) { h.innerHTML = menu(); return; }
  h.innerHTML = `<div class="jx-jeu jeu-${G.k}">${({ leg: corpsLeg, rep: corpsRep, traj: corpsTraj, diag: corpsDiag, qui: corpsQui, tri: corpsTri, mem: corpsMem, vf: corpsVf, mot: corpsMot })[G.k]()}</div>`;
  apresRendu();
  if (G && G.tFin) majChrono(true);
  if (lier) lier(h);
}
function apresRendu() {
  const sv = document.querySelector("#v-jeux .pl-svg");
  if (sv) sv.querySelectorAll(".pl-c").forEach((g, k) => { if (g.classList.contains("pl-off")) return; g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", "Case " + (g.textContent.trim() || k + 1)); });
}
const svgJeu = () => document.querySelector("#v-jeux .pl-svg");
function msg(t) { const m = $("jx-msg"); if (m) m.innerHTML = t; }
function flash(i, cl) {
  const sv = svgJeu(); if (!sv) return;
  sv.querySelectorAll(`[data-i="${i}"]`).forEach((g) => { g.classList.remove(cl); g.getBoundingClientRect(); g.classList.add(cl); setTimeout(() => g.classList.remove(cl), cl === "indice" ? 2400 : 700); });
}
const credit = (p) => { const cr = p.cr; return !cr ? "" : `<small class="fig-cr">${cr.u ? `Illustration : <a href="${cr.u}" target="_blank" rel="noopener">${esc(cr.n)}</a>` : "Schéma : " + esc(cr.n)}${cr.l ? `, licence <a href="${cr.lu}" target="_blank" rel="noopener">${esc(cr.l)}</a>` : ""}${cr.m ? ", " + esc(cr.m) : ""}</small>`; };
const montrerFb = () => { const fb = document.querySelector("#v-jeux .fb"); if (fb) fb.scrollIntoView({ block: "nearest", behavior: animOk() ? "smooth" : "auto" }); };

/* ---------- 1. schémas à légender ---------- */
function legender(id, niv) {
  const p = P[id], rang = H.ordrePlanche(id);
  G = { k: "leg", niv, id, p, rang, etat: {}, sel: null, cas: null, essais: {}, premier: 0, err: 0, pool: shuf(p.cibles.map((_, i) => i)), pos: 0, cour: null, dernier: null, saisies: {} };
  rendre();
  if (niv === "d") { const s = $("jx-saisie"); if (s && matchMedia("(pointer: fine)").matches) s.focus({ preventScroll: true }); }
}
const numDe = (p, rang) => (i) => (p.sym ? p.sym[i] : String(rang.indexOf(i) + 1));
const nom = (i) => esc(G.p.cibles[i].n);
function classeLeg(i) {
  const e = G.etat[i];
  if (G.niv === "f") return e === "ok" ? "ok" : G.cas === i ? "sel" : "";
  if (G.niv === "m") return (e === "s" ? "ok" : e === "p" ? "ko" : e === "r" ? "rev" : "") + (G.cour === i ? " on" : "");
  return (e === "ok" ? "ok" : e === "ko" ? "ko" : "") + (!G.fini && G.rang[G.pos] === i ? " cour on" : "");
}
function corpsLeg() {
  const p = G.p, num = numDe(p, G.rang), n = p.cibles.length;
  const fig = `<div class="jx-fig">${H.svgPlanche(p.id, { classe: classeLeg, num })}</div>`;
  return tete(esc(p.t), NIV[G.niv], progLeg()) + `<div class="jx-zone">${fig}<div class="jx-panneau"><p class="jx-msg" id="jx-msg" aria-live="polite">${msgLeg()}</p>${G.niv === "f" ? poolHtml() : G.niv === "m" ? revHtml() : formHtml() + retourHtml()}<div id="jx-fin">${G.fini ? finLeg() : ""}</div></div></div>${listeLeg(num, n)}${credit(p)}`;
}
function progLeg() {
  const n = G.p.cibles.length, e = Object.values(G.etat);
  if (G.niv === "f") return e.filter((x) => x === "ok").length + " / " + n;
  if (G.niv === "m") return e.filter((x) => x === "s" || x === "p").length + " / " + n;
  return Math.min(G.pos, n) + " / " + n;
}
function msgLeg() {
  if (G.fini) return "Schéma complet.";
  if (G.niv === "f") return G.sel != null ? `« ${nom(G.sel)} » : toucher sa case.` : G.cas != null ? `Case ${numDe(G.p, G.rang)(G.cas)} : choisir son étiquette.` : "Toucher une étiquette, puis sa case.";
  if (G.niv === "m") return G.cour == null ? "Toucher une case pour afficher son nom." : "";
  return "";
}
const poolHtml = () => `<div class="jx-pool" id="jx-pool" role="group" aria-label="Étiquettes">${G.pool.filter((i) => G.etat[i] !== "ok").map((i) => `<button type="button" class="jx-et" data-act="j-et" data-i="${i}" aria-pressed="${G.sel === i}">${nom(i)}</button>`).join("")}</div>`;
function revHtml() {
  const i = G.cour, num = numDe(G.p, G.rang);
  const e = i == null ? "" : G.etat[i];
  return `<div class="jx-rev" id="jx-rev">${i == null ? "" : `<p class="jx-rev-n"><span class="pl-n">${esc(num(i))}</span><b>${nom(i)}</b></p><div class="juge2"><button class="btn" type="button" data-act="j-juge" data-v="p" aria-pressed="${e === "p"}">Pas su</button><button class="btn" type="button" data-act="j-juge" data-v="s" aria-pressed="${e === "s"}">Su</button></div>`}</div>
    <div class="btns jx-petits"><button class="lienbtn" type="button" data-act="j-tout-voir">Tout révéler</button><button class="lienbtn" type="button" data-act="j-rejouer">Tout masquer</button></div>`;
}
/* niveau difficile : un seul champ, gardé d'une case à l'autre (le clavier du téléphone reste ouvert) */
function formHtml() {
  if (G.fini) return "";
  return `<form class="jx-saisie" id="jx-form" autocomplete="off"><label for="jx-saisie">Case ${esc(numDe(G.p, G.rang)(G.rang[G.pos]))}</label><div class="jx-saisie-l"><input id="jx-saisie" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="Nom de la structure"><button class="btn btn-primary" type="submit">Valider</button></div><button class="lienbtn" type="button" data-act="j-passer">Passer cette case</button></form>`;
}
function retourHtml() {
  const d = G.dernier, num = numDe(G.p, G.rang);
  if (!d) return `<p class="jx-ret" id="jx-ret" aria-live="polite"></p>`;
  const ok = G.etat[d.i] === "ok", t = d.t.trim();
  return `<p class="jx-ret ${ok ? "oui" : "non"}" id="jx-ret" aria-live="polite">Case ${esc(num(d.i))} : ${ok ? `juste, <b>${nom(d.i)}</b>.` : `${t ? `« ${esc(t)} », ` : ""}réponse : <b>${nom(d.i)}</b>.${t ? ` <button class="lienbtn" type="button" data-act="j-accepter">Compter juste</button>` : ""}`}</p>`;
}
function listeLeg(num, n) {
  const visible = (i) => (G.niv === "f" ? G.etat[i] === "ok" : !!G.etat[i]);
  return `<ol class="pl-leg jx-leg" id="jx-liste" aria-label="Légende">${G.rang.map((i) => `<li class="${G.etat[i] === "ok" || G.etat[i] === "s" ? "oui" : G.etat[i] === "ko" || G.etat[i] === "p" ? "non" : ""}"><button type="button" class="pl-li" data-act="j-li" data-i="${i}"${G.niv === "d" ? " disabled" : ""}><span class="pl-n">${esc(num(i))}</span><span class="pl-nom">${visible(i) ? nom(i) + (G.niv === "d" && G.saisies && G.saisies[i] && G.etat[i] === "ko" ? ` <small>(« ${esc(G.saisies[i])} »)</small>` : "") : `<span class="jx-voile" aria-label="Masqué"></span>`}</span></button></li>`).join("")}</ol>`;
}
/* mise à jour sans redessiner l'image */
function majLeg() {
  const sv = svgJeu();
  if (sv) sv.querySelectorAll(".pl-c, .pl-l").forEach((g) => { const i = +g.dataset.i; const base = g.classList.contains("pl-c") ? "pl-c" : "pl-l"; g.setAttribute("class", base + " " + classeLeg(i)); });
  const num = numDe(G.p, G.rang);
  $("jx-prog").textContent = progLeg();
  msg(msgLeg());
  const l = $("jx-liste"); if (l) l.outerHTML = listeLeg(num, G.p.cibles.length);
  if (G.niv === "f") { const z = $("jx-pool"); if (z) z.outerHTML = poolHtml(); }
  else if (G.niv === "m") { const z = $("jx-rev"); if (z) z.parentElement.querySelector(".jx-petits").remove(); if (z) z.outerHTML = revHtml(); }
  const z = $("jx-fin");
  if (G.fini && z && !z.firstChild) { z.innerHTML = finLeg(); z.scrollIntoView({ block: "nearest", behavior: animOk() ? "smooth" : "auto" }); }
}
function finLeg() {
  const n = G.p.cibles.length, k = "leg-" + G.niv + ":" + G.id;
  const bons = G.niv === "f" ? G.premier : Object.values(G.etat).filter((x) => x === (G.niv === "m" ? "s" : "ok")).length;
  const autres = G.niv === "f" ? `<button class="btn" type="button" data-act="j-niveau" data-v="m">Niveau moyen</button>` : G.niv === "m" ? `<button class="btn" type="button" data-act="j-niveau" data-v="d">Niveau difficile</button>` : "";
  return fin(bons, n, k, { titre: G.niv === "m" ? "Schéma revu" : "Schéma complet", note: G.niv === "f" ? "Placées du premier coup." : G.niv === "m" ? "Sues." : "Justes.", autres });
}
function toucherLeg(i) {
  if (G.fini && G.niv !== "m") return;
  if (G.niv === "f") {
    if (G.etat[i] === "ok") { msg(`Case ${esc(numDe(G.p, G.rang)(i))} : ${nom(i)}.`); return; }
    if (G.sel != null) { poser(G.sel, i); return; }
    G.cas = G.cas === i ? null : i;
    majLeg();
  } else if (G.niv === "m") {
    if (!G.etat[i]) G.etat[i] = "r";
    G.cour = i;
    majLeg();
  }
}
function etiquette(e) {
  if (G.cas != null) { poser(e, G.cas); return; }
  G.sel = G.sel === e ? null : e;
  majLeg();
}
function poser(e, i) {
  G.essais[e] = (G.essais[e] || 0) + 1;
  const num = numDe(G.p, G.rang);
  if (e === i) {
    G.etat[i] = "ok"; if (G.essais[e] === 1) G.premier++;
    G.sel = G.cas = null;
    vibrer(true);
    if (Object.keys(G.etat).length === G.p.cibles.length) G.fini = true;
    majLeg();
    if (!G.fini) msg(`Juste : case ${esc(num(i))}, ${nom(i)}.`);
    flash(i, "pulse");
  } else {
    G.err++;
    vibrer(false);
    G.cas = null; G.sel = e;
    majLeg();
    flash(i, "faux");
    msg(`Pas la case ${esc(num(i))}.${G.essais[e] >= 2 ? " Indice : la case qui clignote." : ""}`);
    if (G.essais[e] >= 2) flash(e, "indice");
  }
}
function juger(v) {
  if (G.cour == null) return;
  G.etat[G.cour] = v;
  const reste = G.rang.filter((i) => G.etat[i] !== "s" && G.etat[i] !== "p");
  G.cour = null;
  if (!reste.length) G.fini = true;
  majLeg();
  if (!G.fini) msg(`Encore ${pl(reste.length, "case")}. Toucher une case pour afficher son nom.`);
}
function valider(passer) {
  const inp = $("jx-saisie");
  if (!inp || G.fini) return;
  const t = passer ? "" : inp.value;
  if (!passer && !t.trim()) { inp.focus(); return; }
  const i = G.rang[G.pos], ok = !passer && correspond(t, G.p.cibles, i);
  G.etat[i] = ok ? "ok" : "ko";
  G.saisies[i] = t;
  G.dernier = { i, t };
  G.pos++;
  vibrer(ok);
  if (G.pos >= G.rang.length) { G.fini = true; $("jx-form").remove(); }
  else { $("jx-form").querySelector("label").textContent = "Case " + numDe(G.p, G.rang)(G.rang[G.pos]); inp.value = ""; }
  $("jx-ret").outerHTML = retourHtml();
  majLeg();
}
function accepter() {
  const d = G.dernier;
  if (!d || G.etat[d.i] === "ok") return;
  G.etat[d.i] = "ok";
  $("jx-ret").outerHTML = retourHtml();
  if (G.finHtml) { G.finHtml = ""; const z = $("jx-fin"); if (z) z.innerHTML = ""; }
  majLeg();
}

/* ---------- 2. repérer ---------- */
function reperer(id) {
  const items = id ? shuf(P[id].cibles.map((_, i) => [id, i])) : shuf(Object.values(P).filter((p) => vu(p.ch)).flatMap((p) => p.cibles.map((_, i) => [p.id, i]))).slice(0, 12);
  G = { k: "rep", tout: !id, items, n: 0, ok: 0, essai: 0, res: null, jeton: 0 };
  rendre();
}
function classeRep(i) {
  const [, c] = G.items[G.n], r = G.res;
  return r && i === c ? (G.essai ? "rev on" : "ok on") : "";
}
function corpsRep() {
  if (G.n >= G.items.length) return tete(G.tout ? "Repérer : tous les schémas" : "Repérer : " + esc(P[G.items[0][0]].t), "", G.items.length + " / " + G.items.length) + fin(G.ok, G.items.length, "rep:" + (G.tout ? "tout" : G.items[0][0]));
  const [pid, c] = G.items[G.n], p = P[pid];
  return tete(G.tout ? "Repérer : tous les schémas" : "Repérer", esc(p.t), (G.n + 1) + " / " + G.items.length)
    + `<p class="jx-cible" id="jx-cible">Toucher : <b>${esc(p.cibles[c].n)}</b></p><div class="jx-zone"><div class="jx-fig">${H.svgPlanche(pid, { classe: classeRep, num: () => "" })}</div><div class="jx-panneau"><p class="jx-msg" id="jx-msg" aria-live="polite">${G.res === "ok" ? "Juste." : G.res === "vu" ? "Réponse : la case en couleur." : G.essai ? "Pas celle-ci : un autre essai." : ""}</p><div class="btns" id="jx-suite">${G.res ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < G.items.length ? "Suivante" : "Voir le résultat"}</button>` : ""}</div></div></div><div id="jx-cr">${credit(p)}</div>`;
}
function toucherRep(i) {
  if (G.res || G.n >= G.items.length) return;
  const [, c] = G.items[G.n];
  if (i === c) {
    if (!G.essai) G.ok++;
    G.res = "ok"; vibrer(true);
    rendreRep();
    const j = ++G.jeton;
    setTimeout(() => { if (G && G.k === "rep" && G.jeton === j && G.res === "ok") suivantRep(); }, 900);
  } else {
    G.essai++; vibrer(false);
    if (G.essai >= 2) G.res = "vu";
    rendreRep();
    flash(i, "faux");
  }
}
function rendreRep() {
  const sv = svgJeu();
  if (sv) sv.querySelectorAll(".pl-c, .pl-l").forEach((g) => { const base = g.classList.contains("pl-c") ? "pl-c" : "pl-l"; g.setAttribute("class", base + " " + classeRep(+g.dataset.i)); });
  const [pid, c] = G.items[G.n];
  msg(G.res === "ok" ? `Juste : ${esc(P[pid].cibles[c].n)}.` : G.res === "vu" ? `Réponse : la case en couleur.` : "Pas celle-ci : un autre essai.");
  $("jx-suite").innerHTML = G.res ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < G.items.length ? "Suivante" : "Voir le résultat"}</button>` : "";
}
function suivantRep() {
  const avant = G.items[G.n][0];
  G.n++; G.essai = 0; G.res = null; G.jeton++;
  if (G.n < G.items.length && G.items[G.n][0] === avant) {
    const [pid, c] = G.items[G.n];
    $("jx-cible").innerHTML = `Toucher : <b>${esc(P[pid].cibles[c].n)}</b>`;
    $("jx-cr").innerHTML = credit(P[pid]);
    $("jx-prog").textContent = (G.n + 1) + " / " + G.items.length;
    rendreRep(); msg(""); $("jx-suite").innerHTML = "";
  } else { rendre(); if (G.n >= G.items.length) scrollTo({ top: 0 }); }
}


/* ---------- carte des étages (trajets, diagnostic) ----------
   Schéma de principe, pas un dessin anatomique : bandes des étages, ligne médiane, couloirs gauche et droit ; la voie se trace
   de station en station et son croisement se voit. */
const W = 340, KY = 0.74, DY = 16, HT = Math.round(330 * KY + DY + 6);
const Y = (y) => Math.round((y * KY + DY) * 10) / 10;
const xDe = (v, miroir) => { const x = typeof v === "number" ? v : XC[v]; return miroir ? 2 * XC.m - x : x; };
const VOIE = Object.fromEntries(VOIES.map((v) => [v.id, v]));
function bandes(niv) {
  return niv.map(([t, y], i) => {
    const y0 = i ? (niv[i - 1][1] + y) / 2 : 0, y1 = i < niv.length - 1 ? (y + niv[i + 1][1]) / 2 : 330;
    return `<rect class="cb${i % 2 ? " imp" : ""}" x="0" y="${Y(y0)}" width="${W}" height="${Math.round((y1 - y0) * KY * 10) / 10}"/><text class="cn" x="8" y="${Y(y) + 4}">${esc(t)}</text>`;
  }).join("");
}
const jeton = ([x, y], cl, goutte) => (goutte
  ? `<path class="jt jt-${cl}" d="M${x} ${y - 11}c4.2 5.2 6.8 8.4 6.8 11.6a6.8 6.8 0 0 1-13.6 0c0-3.2 2.6-6.4 6.8-11.6z"/>`
  : `<circle class="jt-h jt-${cl}" cx="${x}" cy="${y}" r="12.5"/><circle class="jt jt-${cl}" cx="${x}" cy="${y}" r="7"/>`);
const lesion = ([x, y]) => `<g class="les"><circle cx="${x}" cy="${Y(y)}" r="11"/><path d="M${x - 5} ${Y(y) - 5}l10 10M${x + 5} ${Y(y) - 5}l-10 10"/></g>`;
/* c = { niv, cotes, goutte, label, lesion: [x, y], traces: [{ pts: [[x, y]], cl, anim: dernier segment tracé, dessin: toute la voie tracée, jeton }] } */
function carte(c) {
  const traces = c.traces.map((t) => {
    const p = t.pts.map(([x, y]) => [x, Y(y)]), pts = (l) => l.map((q) => q.join(",")).join(" ");
    const fixe = t.anim ? p.slice(0, -1) : p;
    const ligne = t.dessin ? `<polyline class="tr tr-${t.cl} dessin" points="${pts(p)}" pathLength="1"/>`
      : (fixe.length > 1 ? `<polyline class="tr tr-${t.cl}" points="${pts(fixe)}"/>` : "")
        + (t.anim && p.length > 1 ? `<line class="tr tr-${t.cl} neuf" x1="${p[p.length - 2][0]}" y1="${p[p.length - 2][1]}" x2="${p[p.length - 1][0]}" y2="${p[p.length - 1][1]}" pathLength="1"/>` : "");
    return ligne + p.map((q) => `<circle class="nd nd-${t.cl}" cx="${q[0]}" cy="${q[1]}" r="4"/>`).join("") + (t.jeton && p.length ? jeton(p[p.length - 1], t.cl, c.goutte) : "");
  }).join("");
  const cotes = c.cotes ? `<line class="cm" x1="${XC.m}" y1="${DY}" x2="${XC.m}" y2="${HT}"/><text class="cc" x="${XC.g}" y="11">Côté gauche</text><text class="cc" x="${XC.d}" y="11">Côté droit</text>` : "";
  return `<svg class="jx-carte-svg" viewBox="0 0 ${W} ${HT}" role="img" aria-label="${esc(c.label || "Carte des étages")}">${bandes(c.niv)}${cotes}${traces}${c.lesion ? lesion(c.lesion) : ""}</svg>`;
}

/* ---------- 3 et 4. trajet de l'influx, trajet du sang ---------- */
function trajet(fam, id) {
  const set = (fam === "inf" ? VOIES : SANG).find((x) => x.id === id);
  if (!set) return;
  G = { k: "traj", fam, set, fait: 1, vies: 3, max: 3, pts: 0, serie: 0, ok1: 0, faux: [], perdu: false, neuf: false };
  optsTraj();
  rendre();
}
function optsTraj() {
  const n = G.set.n[G.fait];
  G.rate = [];
  G.opts = n ? shuf([n[0], ...(n[3] || []).slice(0, 2)]) : [];
}
function corpsTraj() {
  const s = G.set, N = s.n.length - 1, fait = Math.min(G.fait, s.n.length), fini = G.fait >= s.n.length || G.perdu, inf = G.fam === "inf";
  const pts = s.n.slice(0, fait).map((x) => [xDe(x[1]), x[2]]);
  const manque = G.perdu ? s.n.slice(fait - 1).map((x) => [xDe(x[1]), x[2]]) : [];
  const svg = carte({ niv: inf ? NIV_SN : s.niv, cotes: inf, goutte: !inf, label: s.t + " : " + pl(fait, "station atteinte", "stations atteintes"),
    traces: [...(manque.length > 1 ? [{ pts: manque, cl: "manque" }] : []), { pts, cl: s.cl, anim: G.neuf, jeton: !G.perdu }] });
  const choix = fini ? "" : `${G.fait === 1 ? consigne("Choisir la station suivante ; une erreur coûte une vie.") : ""}<p class="jx-station"><span>${inf ? "Influx" : "Goutte"}</span><b>${esc(s.n[fait - 1][0])}</b></p><p class="jx-q">Station suivante ?</p>
    <div class="opts jx-choix">${G.opts.map((t, k) => `<button class="opt${G.rate.includes(t) ? " fausse" : ""}" type="button" data-act="j-tr" data-k="${k}"${G.rate.includes(t) ? " disabled" : ""}><span class="k">${"ABC"[k]}</span><span>${esc(t)}</span></button>`).join("")}</div>`;
  const bilan = fini ? `<p class="jx-rappel" data-lex>${esc(s.e)}</p>` + fin(G.ok1, N, (inf ? "inf:" : "sang:") + s.id, { titre: G.perdu ? "Plus de vies" : "Trajet complet", pts: G.pts, note: "Stations trouvées du premier coup." }) : "";
  return tete(inf ? "Trajet de l'influx" : "Trajet du sang", esc(s.t) + " · " + esc(s.sens), Math.min(G.fait - 1, N) + " / " + N) + hud()
    + `<div class="jx-traj"><figure class="jx-carte">${svg}</figure><div class="jx-traj-p">${choix}${bilan}
    <ol class="jx-etapes" aria-label="Stations">${s.n.map((x, i) => (i < fait ? `<li class="${i === fait - 1 && !fini ? "cour" : "oui"}">${esc(x[0])}</li>` : G.perdu ? `<li class="manque">${esc(x[0])}</li>` : "")).join("")}</ol></div></div>`;
}
function choisirTraj(k) {
  if (G.perdu || G.fait >= G.set.n.length) return;
  const t = G.opts[k], n = G.set.n[G.fait];
  if (t == null || G.rate.includes(t)) return;
  if (t === n[0]) {
    const premier = !G.rate.length, gain = premier ? 10 : 3;
    if (premier) { G.ok1++; gagner(gain); } else { G.pts += gain; G.serie = 0; }
    G.fait++; G.neuf = true;
    vibrer(true);
    optsTraj();
    rendre(); plus(gain);
  } else {
    G.rate.push(t);
    vibrer(false);
    const q = "Après « " + G.set.n[G.fait - 1][0] + " »";
    if (!G.faux.some((x) => x.q === q)) G.faux.push({ q, r: n[0] });
    perdre();
    if (G.vies <= 0) G.perdu = true;
    G.neuf = false;
    rendre(); choc();
  }
}

/* ---------- 5. diagnostic express ---------- */
const DUREE_DIAG = 15000;
function diagnostic(items) {
  const l = items || shuf(DIAG.filter((x) => vu(x.ch))).slice(0, 10).map((s) => { const m = shuf(s.o.map((x, i) => [x, i])); return { s, o: m.map((x) => x[0]), b: m.findIndex((x) => x[1] === 0) }; });
  G = { k: "diag", items: l, n: 0, vies: 3, max: 3, pts: 0, serie: 0, ok: 0, rep: null, faux: [], reprise: !!items, reprenable: true, intro: true, minute: true };
  rendre();
}
const nomVoie = (id) => VOIE[id].t.replace(/^Voie /, "voie ");
function corpsDiag() {
  const N = G.items.length, t = "Diagnostic express";
  if (G.intro) return tete(t, G.reprise ? "Reprise des erreurs" : "", "") + intro([["cible", "Une lésion apparaît sur la carte des étages : prévoir le déficit."], ["chrono", "15 secondes par situation, points en plus pour la rapidité."], ["coeur", "Trois vies : une erreur ou un temps écoulé en coûte une."]]);
  if (G.n >= N) return tete(t, "", N + " / " + N) + fin(G.ok, N, "diag", { titre: G.vies <= 0 ? "Plus de vies" : "Diagnostics terminés", pts: G.pts, note: "Justes." });
  const it = G.items[G.n], s = it.s, r = G.rep, ok = r === it.b;
  const traces = r == null ? [] : s.v.map(([id, m]) => ({ pts: VOIE[id].n.map((x) => [xDe(x[1], m), x[2]]), cl: VOIE[id].cl, dessin: animOk() }));
  const legende = r == null ? "" : `<figcaption class="jx-lv">${s.v.map(([id]) => `<span class="lv lv-${VOIE[id].cl}">${esc(nomVoie(id))}</span>`).join("")}<span class="lv lv-les">Lésion</span></figcaption>`;
  return tete(t, G.reprise ? "Reprise des erreurs" : "", (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-diag"><figure class="jx-carte">${carte({ niv: NIV_SN, cotes: true, label: "Siège de la lésion sur la carte des étages", lesion: [xDe(s.l[0]), s.l[1]], traces })}${legende}</figure>
    <div class="jx-diag-p"><p class="jx-q">${esc(s.q)}</p><div class="opts">${it.o.map((x, k) => `<button class="opt${r == null ? "" : k === it.b ? " juste" : k === r ? " fausse" : " terne"}" type="button" data-act="j-dg" data-k="${k}"${r == null ? "" : " disabled"}><span class="k">${"ABC"[k]}</span><span>${esc(x)}</span></button>`).join("")}</div>
    ${r == null ? "" : `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" + (G.gain ? " · +" + G.gain + " pts" : "") : r < 0 ? "Temps écoulé" : "Faux"}</b><p data-lex>${esc(s.e)}</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N && G.vies > 0 ? "Situation suivante" : "Voir le résultat"}</button></div>`}</div></div>`;
}
function repondreDiag(k) {
  if (!G || G.k !== "diag" || G.rep != null || G.intro || G.n >= G.items.length) return;
  const it = G.items[G.n], ms = reste();
  arreterChrono();
  G.rep = k; G.gain = 0;
  const ok = k === it.b;
  if (ok) { G.gain = 10 + Math.round(ms / 1000); gagner(G.gain); G.ok++; }
  else { perdre(); G.faux.push({ it, q: it.s.q, r: it.s.o[0] }); }
  vibrer(ok);
  rendre(); if (ok) plus(G.gain); else choc();
  montrerFb();
}

/* ---------- 6. qui suis-je ? ---------- */
const ORDRE_F = ["c", "k", "x", "r", "t", "f", "o"];
const QUI = {
  faisceaux: { t: "Faisceaux", l: () => TRACTS.map((x) => ({ n: x.n, ch: x.ch, c: ORDRE_F.filter((k) => x[k]).map((k) => [CHAMPS[k], x[k]]) })) },
  arteres: { t: "Artères", l: () => ARTERES },
  sinus: { t: "Sinus et veines", l: () => SINUS }
};
function quiSuisJe(p, items) {
  if (!QUI[p]) return;
  const tous = QUI[p].l().filter((x) => vu(x.ch));
  G = { k: "qui", p, tous, items: items || shuf(tous).slice(0, 8), n: 0, pts: 0, serie: 0, ok: 0, faux: [], reprise: !!items, reprenable: true };
  manche();
  rendre();
}
function manche() {
  const it = G.items[G.n];
  if (!it) return;
  G.vus = 1; G.rate = []; G.etat = ""; G.pot = 5; G.gain = 0;
  G.opts = shuf([it, ...shuf(G.tous.filter((x) => x.n !== it.n)).slice(0, 3)]);
}
function corpsQui() {
  const N = G.items.length, t = "Qui suis-je ?", sous = esc(QUI[G.p].t) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.n >= N) return tete(t, sous, N + " / " + N) + fin(G.ok, N, "qui:" + G.p, { pts: G.pts, pct: (100 * G.pts) / (5 * N), note: pl(G.ok, "élément trouvé", "éléments trouvés") + "." });
  const it = G.items[G.n], fini = !!G.etat, vus = fini ? it.c.length : G.vus;
  const pot = fini ? (G.etat === "trouve" ? "+" + G.gain + " pts" : "0 pt") : pl(G.pot, "point") + " en jeu";
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + (G.n === 0 && !fini && G.vus === 1 && !G.rate.length ? consigne("Deviner dès que possible : chaque indice en plus coûte un point, chaque erreur deux.") : "")
    + `<div class="jx-myst${fini ? " ouverte " + G.etat : ""}"><div class="jx-myst-t">${fini ? `<b>${esc(it.n)}</b>` : `${icone("question", "jx-myst-ic")}<b>Élément mystère</b>`}<span class="jx-pot">${pot}</span></div>
    <ol class="jx-indices">${it.c.slice(0, vus).map(([l, x], i) => `<li class="${i === vus - 1 && !fini && i ? "neuf" : ""}"><span>${esc(l)}</span><b>${esc(x)}</b></li>`).join("")}</ol></div>
    <div class="opts jx-qui-o">${G.opts.map((x, k) => `<button class="opt${fini ? (x.n === it.n ? " juste" : G.rate.includes(k) ? " fausse" : " terne") : G.rate.includes(k) ? " fausse" : ""}" type="button" data-act="j-qui-r" data-k="${k}"${fini || G.rate.includes(k) ? " disabled" : ""}><span class="k">${"ABCD"[k]}</span><span>${esc(x.n)}</span></button>`).join("")}</div>
    <div class="pied-s">${fini ? `<button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Élément suivant" : "Voir le résultat"}</button>` : G.vus < it.c.length ? `<button class="btn" type="button" data-act="j-indice">Indice suivant : −1 point</button>` : ""}</div>`;
}
function devinerQui(k) {
  if (G.etat) return;
  const it = G.items[G.n], x = G.opts[k];
  if (!x || G.rate.includes(k)) return;
  if (x.n === it.n) { G.etat = "trouve"; G.gain = G.pot; gagner(G.pot); G.ok++; vibrer(true); rendre(); plus(G.gain); return; }
  G.rate.push(k); G.pot -= 2; G.serie = 0; vibrer(false);
  if (G.pot <= 0) { G.pot = 0; G.etat = "perdu"; G.faux.push({ it, q: it.c.slice(0, 2).map((c) => c[1]).join(" · "), r: it.n }); }
  else if (G.vus < it.c.length) G.vus++;
  rendre();
}
function indiceQui() { const it = G.items[G.n]; if (G.etat || G.vus >= it.c.length) return; G.vus++; G.pot = Math.max(1, G.pot - 1); rendre(); }

/* ---------- 7. tri express ---------- */
function triExpress(id, items) {
  const set = CLASSES.find((x) => x.id === id);
  if (!set) return;
  G = { k: "tri", set, items: items || shuf(set.l).slice(0, set.n || 12), n: 0, vies: 3, max: 3, pts: 0, serie: 0, ok: 0, faux: [], bacs: set.cats.map(() => []), reprise: !!items, reprenable: true, intro: true, minute: true, duree: 8000, rep: null };
  rendre();
}
const bacsTri = (fini) => `<div class="jx-bins n${G.set.cats.length}" role="group" aria-label="Catégories">${G.set.cats.map((c, k) => `<button type="button" class="jx-bin${G.rep && G.rep.bon === k ? " bon" : ""}${G.rep && G.rep.choisi === k && G.rep.choisi !== G.rep.bon ? " mauvais" : ""}" data-act="j-bac" data-k="${k}"${fini || G.rep ? " disabled" : ""}><b>${esc(c)}</b><small>${G.bacs[k].length}</small></button>`).join("")}</div>`
  + (fini && G.bacs.some((b) => b.length) ? `<div class="jx-bacs">${G.set.cats.map((x, k) => `<div class="jx-bac-l"><b>${esc(x)}</b><p>${G.bacs[k].map(esc).join(", ") || "…"}</p></div>`).join("")}</div>` : "");
function corpsTri() {
  const s = G.set, N = G.items.length, t = "Tri express", sous = esc(s.t) + (G.reprise ? " · reprise des erreurs" : "");
  if (G.intro) return tete(t, sous, "") + intro([["tri", "Une carte descend : toucher sa catégorie avant qu'elle n'arrive en bas."], ["chrono", "Les cartes accélèrent à chaque bonne réponse ; points en plus pour la rapidité."], ["coeur", "Trois vies : une erreur ou une carte tombée en coûte une."]]);
  if ((G.n >= N || G.vies <= 0) && !G.rep) return tete(t, sous, Math.min(G.n, N) + " / " + N) + fin(G.ok, N, "tri:" + s.id, { titre: G.vies <= 0 ? "Plus de vies" : "Tout est rangé", pts: G.pts, note: "Bien rangées." }) + bacsTri(true);
  const r = G.rep;
  return tete(t, sous, (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-chute${r ? " " + r.cl : ""}" id="jx-chute"><p class="jx-tombe" style="--duree:${G.duree}ms">${esc(G.items[G.n][0])}</p>${r ? `<p class="jx-tri-fb ${r.cl}" role="status">${r.txt}</p>` : ""}</div>` + bacsTri(false);
}
function trier(k) {
  if (!G || G.k !== "tri" || G.rep || G.intro || G.n >= G.items.length) return;
  const it = G.items[G.n], [t, c, pr] = it, ms = reste(), ok = k === c;
  arreterChrono();
  const quoi = esc(G.set.cats[c]) + (pr ? ". " + esc(pr) : "");
  G.bacs[c].push(t);
  if (ok) { G.gain = 10 + Math.ceil((5 * ms) / G.duree); gagner(G.gain); G.ok++; G.duree = Math.max(3500, G.duree - 350); G.rep = { cl: "ok", bon: c, choisi: k, txt: "Juste : " + quoi }; }
  else { perdre(); G.faux.push({ it, q: t, r: G.set.cats[c] + (pr ? " · " + pr : "") }); G.rep = { cl: "ko", bon: c, choisi: k, txt: (k < 0 ? "Carte tombée" : "Faux") + " : " + quoi }; }
  vibrer(ok);
  rendre(); if (ok) plus(G.gain); else choc();
  const g = G;
  setTimeout(() => {
    if (G !== g) return;
    G.n++; G.rep = null;
    rendre();
    if (G.n < G.items.length && G.vies > 0) lancerChrono(G.duree, () => trier(-1));
  }, ok ? 700 : 1600);
}

/* ---------- 8. memory ---------- */
function memory(id) {
  const set = PAIRES.find((x) => x.id === id);
  if (!set) return;
  const l = shuf(set.l).slice(0, 6);
  G = { k: "mem", set, l, cartes: shuf(l.flatMap((p, i) => [{ i, c: 0, t: p[0] }, { i, c: 1, t: p[1] }])), ouv: [], trouve: [], coups: 0, debut: 0, fin: 0, verrou: false, pts: 0 };
  rendre();
}
const tempsMem = () => (G.debut ? Math.round(((G.fin || Date.now()) - G.debut) / 1000) : 0);
function corpsMem() {
  const s = G.set, n = G.l.length, fini = G.trouve.length >= n;
  let bilan = "";
  if (fini) {
    const sec = tempsMem(), pts = Math.max(10, 100 - (G.coups - n) * 6 - Math.floor(sec / 10));
    bilan = fin(n, G.coups, "mem:" + s.id, { titre: "Toutes les paires", pts, pct: (100 * n) / G.coups, note: pl(G.coups, "coup") + " en " + sec + " s." });
  }
  return tete("Memory", esc(s.t), G.trouve.length + " / " + n)
    + `<div class="jx-hud"><span class="jx-mem-c" id="jx-coups">${pl(G.coups, "coup")}</span><span class="jx-hud-d"><span class="jx-chr" id="jx-mem-t">${tempsMem()} s</span></span></div>`
    + (fini ? bilan : consigne(`Retourner deux cartes : ${esc(s.cols[0].toLowerCase())} et ${esc(s.cols[1].toLowerCase())} qui vont ensemble.`))
    + `<div class="jx-mem" role="group" aria-label="Cartes">${G.cartes.map((x, k) => { const tr = G.trouve.includes(x.i), ou = tr || G.ouv.includes(k); return `<button type="button" class="jx-mc c${x.c}${ou ? " ouverte" : ""}${tr ? " trouvee" : ""}" data-act="j-mc" data-k="${k}" aria-label="${ou ? esc(s.cols[x.c] + " : " + x.t) : "Carte " + (k + 1) + ", face cachée"}"${tr ? " disabled" : ""}><span class="dos" aria-hidden="true">${icone("cartes")}</span><span class="face"><small>${esc(s.cols[x.c])}</small><span>${esc(x.t)}</span></span></button>`; }).join("")}</div>`;
}
function retourner(k) {
  const x = G.cartes[k];
  if (!x || G.verrou || G.ouv.includes(k) || G.trouve.includes(x.i)) return;
  const el = (j) => document.querySelector(`#v-jeux .jx-mc[data-k="${j}"]`);
  const ouvrir = (j) => { const e = el(j); if (e) { e.classList.add("ouverte"); e.setAttribute("aria-label", G.set.cols[G.cartes[j].c] + " : " + G.cartes[j].t); } };
  if (!G.debut) { G.debut = Date.now(); const g = G; G.tMem = setInterval(() => { if (G !== g) return; const t = $("jx-mem-t"); if (t) t.textContent = tempsMem() + " s"; }, 1000); }
  G.ouv.push(k); ouvrir(k);
  if (G.ouv.length < 2) return;
  G.coups++;
  const c = $("jx-coups"); if (c) c.textContent = pl(G.coups, "coup");
  const [a, b] = G.ouv;
  if (G.cartes[a].i === G.cartes[b].i) {
    G.trouve.push(x.i); G.ouv = [];
    [a, b].forEach((j) => { const e = el(j); if (e) { e.classList.add("trouvee"); e.disabled = true; } });
    vibrer(true);
    if (G.trouve.length >= G.l.length) { G.fin = Date.now(); clearInterval(G.tMem); rendre(); }
    return;
  }
  G.verrou = true; vibrer(false);
  [a, b].forEach((j) => { const e = el(j); if (e) e.classList.add("rate"); });
  const g = G;
  setTimeout(() => {
    if (G !== g) return;
    [a, b].forEach((j) => { const e = el(j); if (e) { e.classList.remove("ouverte", "rate"); e.setAttribute("aria-label", "Carte " + (j + 1) + ", face cachée"); } });
    G.ouv = []; G.verrou = false;
  }, 950);
}

/* ---------- 9. vrai ou faux chrono ---------- */
function cartesVF() {
  const l = [];
  for (const q of H.qcm) if (vu(q.ch) && /:\s*$/.test(q.q)) for (const o of q.o) if (!/^(aucune|toutes|tous|les deux)\b/i.test(o[0]) && o[0].length < 120) l.push({ ctx: q.q, q: o[0], v: !!o[1], e: o[2] || "" });
  for (const c of CHASSE) if (vu(c.ch)) l.push({ ctx: "", q: c.s.join(" "), v: c.f < 0, e: c.f < 0 ? c.e || "" : c.c + (c.e ? " " + c.e : "") });
  const v = shuf(l.filter((x) => x.v)), f = shuf(l.filter((x) => !x.v)), out = [];
  for (let i = 0; i < 48 && (v.length || f.length); i++) out.push((i % 2 ? f : v).pop() || (i % 2 ? v : f).pop());
  return shuf(out.filter(Boolean));
}
function vraiFaux() {
  G = { k: "vf", items: cartesVF(), n: 0, nb: 0, pts: 0, serie: 0, ok: 0, faux: [], intro: true, minute: true, rep: null, termine: false };
  rendre();
}
function corpsVf() {
  const t = "Vrai ou faux chrono";
  if (G.intro) return tete(t, "", "") + intro([["chrono", "Soixante secondes pour juger un maximum d'affirmations."], ["cartes", "Glisser la carte à droite pour vrai, à gauche pour faux, ou toucher les boutons."], ["etoile", "10 points par bonne réponse ; les erreurs sont reprises à la fin."]]);
  if (G.termine || G.n >= G.items.length) return tete(t, "", pl(G.nb, "réponse")) + fin(G.ok, G.nb, "vf", { titre: G.n >= G.items.length ? "Paquet terminé" : "Temps écoulé", pts: G.pts, note: G.ok + " justes sur " + G.nb + "." });
  const it = G.items[G.n];
  return tete(t, "", pl(G.nb, "réponse")) + hud()
    + `<div class="jx-vfz"><div class="jx-vf-c" id="jx-vfc">${it.ctx ? `<p class="jx-vf-ctx">${esc(it.ctx)}</p>` : ""}<p class="jx-vf-t">${esc(it.q)}</p><span class="jx-vf-s g" aria-hidden="true">Faux</span><span class="jx-vf-s d" aria-hidden="true">Vrai</span></div>
    <div class="jx-vf-b"><button class="btn jx-faux" type="button" data-act="j-vf-r" data-v="0">Faux</button><button class="btn jx-vrai" type="button" data-act="j-vf-r" data-v="1">Vrai</button></div></div>`;
}
function jugerVf(v) {
  if (!G || G.k !== "vf" || G.rep || G.intro || G.termine || G.n >= G.items.length) return;
  const it = G.items[G.n], ok = (v === 1) === it.v;
  G.nb++; G.rep = ok ? "ok" : "ko";
  if (ok) { gagner(10); G.ok++; } else { perdre(); G.faux.push({ q: (it.ctx ? it.ctx + " " : "") + it.q, r: (it.v ? "Vrai" : "Faux") + (it.e ? " : " + it.e : "") }); }
  vibrer(ok);
  const c = $("jx-vfc");
  if (c) { c.classList.add(G.rep); if (animOk()) { c.style.transition = "transform .24s ease-in, opacity .24s ease-in"; c.style.transform = `translateX(${v ? 120 : -120}%) rotate(${v ? 10 : -10}deg)`; c.style.opacity = "0"; } }
  majHud(); if (ok) plus(10);
  const p = $("jx-prog"); if (p) p.textContent = pl(G.nb, "réponse");
  const g = G;
  setTimeout(() => { if (G !== g || G.termine) return; G.n++; G.rep = null; if (G.n >= G.items.length) arreterChrono(); rendre(); }, animOk() ? 250 : 120);
}

/* ---------- 10. mot mystère ---------- */
const MAX_RATES = 6;
const lettreDe = (ch) => ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
function motsMystere() {
  return H.lexique.filter((x) => vu(x.ch)).map((x) => {
    const nom = x.t.replace(/\s*\([^)]*\)/g, "").trim(), lettres = new Set([...lettreDe(nom)].filter((c) => /[A-Z]/.test(c)));
    let def = x.d;
    for (const w of nom.split(/[\s'’-]+/).filter((m) => m.length >= 4)) def = def.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "…");
    return { nom, ch: x.ch, def, lettres, n: [...lettreDe(nom)].filter((c) => /[A-Z]/.test(c)).length };
  }).filter((x) => /^[\p{L}' -]+$/u.test(x.nom) && x.n >= 5 && x.n <= 24 && x.nom.split(" ").length <= 3 && !/[A-Z].*[A-Z]/.test(x.nom.replace(/^./, "")));
}
function motMystere() {
  G = { k: "mot", items: shuf(motsMystere()).slice(0, 8), n: 0, pts: 0, serie: 0, ok: 0, faux: [] };
  nouveauMot();
  rendre();
}
function nouveauMot() { G.lettres = new Set(); G.rates = 0; G.etat = ""; G.gain = 0; }
function corpsMot() {
  const N = G.items.length, t = "Mot mystère";
  if (G.n >= N) return tete(t, "", N + " / " + N) + fin(G.ok, N, "mot", { pts: G.pts, pct: (100 * G.ok) / N, note: pl(G.ok, "mot trouvé", "mots trouvés") + "." });
  const it = G.items[G.n], fini = G.etat;
  const cases = it.nom.split(" ").map((m) => `<span class="jx-m">${[...m].map((ch) => { const l = lettreDe(ch); if (!/[A-Z]/.test(l)) return `<span class="sep">${esc(ch)}</span>`; const ok = G.lettres.has(l); return `<span class="lt${ok ? " vu" + (l === G.der && !fini ? " neuf" : "") : fini ? " manque" : ""}">${ok || fini ? esc(ch.toUpperCase()) : ""}</span>`; }).join("")}</span>`).join("");
  const essais = `<p class="jx-essais"><span class="jx-fus" role="img" aria-label="${pl(MAX_RATES - G.rates, "erreur permise", "erreurs permises")}">${Array.from({ length: MAX_RATES }, (_, i) => `<i class="${i < MAX_RATES - G.rates ? "on" : ""}"></i>`).join("")}</span><span>${pl(MAX_RATES - G.rates, "erreur permise", "erreurs permises")}</span></p>`;
  const clavier = `<div class="jx-clavier" role="group" aria-label="Lettres">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => { const u = G.lettres.has(l); return `<button type="button" class="${u ? (it.lettres.has(l) ? "bon" : "mauvais") : ""}" data-act="j-lettre" data-v="${l}"${u ? " disabled" : ""}>${l}</button>`; }).join("")}</div>`;
  const suite = fini ? `<div class="fb ${fini === "trouve" ? "bien" : "mal"}" aria-live="polite"><b>${fini === "trouve" ? "Trouvé · +" + G.gain + " pts" : "Mot manqué"}</b><p>${esc(it.nom)}.</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Mot suivant" : "Voir le résultat"}</button></div>` : clavier;
  return tete(t, esc(H.courts[it.ch] || ""), (G.n + 1) + " / " + N) + hud()
    + `<div class="jx-mot">${G.n === 0 && !fini && !G.lettres.size ? consigne("Retrouver le terme défini, lettre par lettre ; six erreurs permises.") : ""}<p class="jx-def">${esc(it.def)}</p><div class="jx-cases" aria-live="polite">${cases}</div>${essais}${suite}</div>`;
}
function lettre(l) {
  if (!G || G.k !== "mot" || G.etat || G.n >= G.items.length || !/^[A-Z]$/.test(l) || G.lettres.has(l)) return;
  const it = G.items[G.n];
  G.lettres.add(l); G.der = l;
  if (it.lettres.has(l)) {
    vibrer(true);
    if ([...it.lettres].every((x) => G.lettres.has(x))) { G.etat = "trouve"; G.gain = 10 + (MAX_RATES - G.rates); gagner(G.gain); G.ok++; rendre(); plus(G.gain); return; }
  } else {
    G.rates++; vibrer(false);
    if (G.rates >= MAX_RATES) { G.etat = "perdu"; G.serie = 0; G.faux.push({ q: it.def.length > 110 ? it.def.slice(0, 108) + "…" : it.def, r: it.nom }); }
  }
  rendre();
}

/* ---------- actions ---------- */
function stopTout() { arreterChrono(); if (G && G.tMem) clearInterval(G.tMem); }
function relancer() {
  if (!G) return;
  const g = G;
  stopTout();
  if (g.k === "leg") legender(g.id, g.niv);
  else if (g.k === "rep") reperer(g.tout ? null : g.items[0][0]);
  else if (g.k === "traj") trajet(g.fam, g.set.id);
  else if (g.k === "diag") diagnostic();
  else if (g.k === "qui") quiSuisJe(g.p);
  else if (g.k === "tri") triExpress(g.set.id);
  else if (g.k === "mem") memory(g.set.id);
  else if (g.k === "vf") vraiFaux();
  else if (g.k === "mot") motMystere();
  scrollTo({ top: 0 });
}
function reprendre() {
  if (!G || !G.faux) return;
  const g = G, l = shuf(g.faux.map((x) => x.it).filter(Boolean));
  if (!l.length) return;
  stopTout();
  if (g.k === "diag") diagnostic(l);
  else if (g.k === "qui") quiSuisJe(g.p, l);
  else if (g.k === "tri") triExpress(g.set.id, l);
  scrollTo({ top: 0 });
}
/* départ d'un jeu minuté, après l'écran de règle */
function demarrer() {
  if (!G || !G.intro) return;
  G.intro = false;
  rendre();
  if (G.k === "diag") lancerChrono(DUREE_DIAG, () => repondreDiag(-1));
  else if (G.k === "tri") lancerChrono(G.duree, () => trier(-1));
  else if (G.k === "vf") lancerChrono(60000, () => { if (G && G.k === "vf") { G.termine = true; rendre(); } });
  scrollTo({ top: 0 });
}
function suivant() {
  if (G.k === "rep") { suivantRep(); return; }
  if (G.k === "diag") {
    if (G.rep == null) return;
    G.n = G.vies > 0 ? G.n + 1 : G.items.length; G.rep = null;
    rendre(); scrollTo({ top: 0 });
    if (G.n < G.items.length) lancerChrono(DUREE_DIAG, () => repondreDiag(-1));
  } else if (G.k === "qui") {
    if (!G.etat) return;
    G.n++; manche(); rendre(); scrollTo({ top: 0 });
  } else if (G.k === "mot") {
    if (!G.etat) return;
    G.n++; nouveauMot(); rendre(); scrollTo({ top: 0 });
  }
}
const OUVRIR = { "j-inf": (v) => trajet("inf", v), "j-sang": (v) => trajet("sang", v), "j-diag": () => diagnostic(), "j-qui": (v) => quiSuisJe(v), "j-tri": (v) => triExpress(v), "j-mem": (v) => memory(v), "j-vf": () => vraiFaux(), "j-mot": () => motMystere() };
document.addEventListener("click", (e) => {
  if (!e.target.closest || !e.target.closest("#v-jeux")) return;
  const b = e.target.closest("[data-act]");
  if (!b) {
    /* toucher sur un schéma : case la plus proche */
    const sv = e.target.closest(".pl-svg");
    if (!sv || !G) return;
    if (G.k === "leg") { const i = caseProche(sv, e, G.p); if (i >= 0) toucherLeg(i); }
    else if (G.k === "rep" && G.n < G.items.length) { const i = caseProche(sv, e, P[G.items[G.n][0]]); if (i >= 0) toucherRep(i); }
    return;
  }
  const act = b.dataset.act;
  if (!/^j-/.test(act)) return;
  if (act === "j-niv") { niveau = b.dataset.v; try { localStorage.setItem("anat-snc-p2-niveau", niveau); } catch (x) {} const y = scrollY; rendre(); scrollTo({ top: y }); return; }
  if (act === "j-leg") { legender(b.dataset.id, niveau); scrollTo({ top: 0 }); return; }
  if (act === "j-rep") { reperer(b.dataset.id); scrollTo({ top: 0 }); return; }
  if (act === "j-rep-tout") { reperer(null); scrollTo({ top: 0 }); return; }
  if (OUVRIR[act]) { stopTout(); OUVRIR[act](b.dataset.v); scrollTo({ top: 0 }); return; }
  if (!G) return;
  if (act === "j-quitter") { stopTout(); G = null; rendre(); scrollTo({ top: 0 }); }
  else if (act === "j-rejouer") relancer();
  else if (act === "j-reprendre") reprendre();
  else if (act === "j-go") demarrer();
  else if (act === "j-niveau") { niveau = b.dataset.v; try { localStorage.setItem("anat-snc-p2-niveau", niveau); } catch (x) {} legender(G.id, niveau); scrollTo({ top: 0 }); }
  else if (act === "j-et") etiquette(+b.dataset.i);
  else if (act === "j-li") toucherLeg(+b.dataset.i);
  else if (act === "j-juge") juger(b.dataset.v);
  else if (act === "j-tout-voir") { G.rang.forEach((i) => { if (!G.etat[i]) G.etat[i] = "r"; }); G.cour = null; majLeg(); msg("Toutes les légendes sont affichées. « Tout masquer » pour recommencer."); }
  else if (act === "j-passer") valider(true);
  else if (act === "j-accepter") accepter();
  else if (act === "j-suivant") suivant();
  else if (act === "j-tr" && G.k === "traj") choisirTraj(+b.dataset.k);
  else if (act === "j-dg" && G.k === "diag") repondreDiag(+b.dataset.k);
  else if (act === "j-qui-r" && G.k === "qui") devinerQui(+b.dataset.k);
  else if (act === "j-indice" && G.k === "qui") indiceQui();
  else if (act === "j-bac" && G.k === "tri") trier(+b.dataset.k);
  else if (act === "j-mc" && G.k === "mem") retourner(+b.dataset.k);
  else if (act === "j-vf-r" && G.k === "vf") jugerVf(+b.dataset.v);
  else if (act === "j-lettre" && G.k === "mot") lettre(b.dataset.v);
});
document.addEventListener("submit", (e) => { if (e.target.id === "jx-form") { e.preventDefault(); valider(false); } });
document.addEventListener("keydown", (e) => {
  if (!G || $("v-jeux").hidden) return;
  const g = e.target.closest && e.target.closest("#v-jeux .pl-c");
  if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (G.k === "leg") toucherLeg(+g.dataset.i); else if (G.k === "rep") toucherRep(+g.dataset.i); return; }
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (G.k === "vf" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); jugerVf(e.key === "ArrowRight" ? 1 : 0); }
  else if (G.k === "mot" && /^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); lettre(e.key.toUpperCase()); }
});
/* vrai ou faux : glisser la carte (droite = vrai, gauche = faux) */
let glisse = null;
document.addEventListener("pointerdown", (e) => {
  const c = e.target.closest && e.target.closest("#jx-vfc");
  if (!c || !G || G.k !== "vf" || G.rep) return;
  glisse = { x: e.clientX, id: e.pointerId, c, dx: 0 };
  try { c.setPointerCapture(e.pointerId); } catch (x) {}
});
document.addEventListener("pointermove", (e) => {
  if (!glisse || e.pointerId !== glisse.id) return;
  const dx = e.clientX - glisse.x;
  glisse.dx = dx;
  glisse.c.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
  glisse.c.classList.toggle("vers-d", dx > 40); glisse.c.classList.toggle("vers-g", dx < -40);
});
const lacher = (e) => {
  if (!glisse || e.pointerId !== glisse.id) return;
  const { dx, c } = glisse;
  glisse = null;
  if (e.type === "pointerup" && Math.abs(dx) > 70) jugerVf(dx > 0 ? 1 : 0);
  else { c.style.transform = ""; c.classList.remove("vers-d", "vers-g"); }
};
document.addEventListener("pointerup", lacher);
document.addEventListener("pointercancel", lacher);
/* quitter l'onglet Jeux arrête une partie minutée (pas de chrono qui tourne en arrière-plan) */
addEventListener("hashchange", () => { if (G && (G.tFin || G.tMem || G.minute) && !/^#jeux/.test(location.hash)) { stopTout(); G = null; } });

return { vueJeux, correspond, caseProche, enCours: () => !!G };
};
/* données exposées pour le contrôle des données (tests) */
H.jeux = { NIV_SN, XC, VOIES, SANG, DIAG, TRACTS, ARTERES, SINUS, CLASSES, PAIRES, CHASSE };
})();
