/* Anatomie du SNC (P2) : onglet « Jeux ». Script classique chargé avant app.js : window.creerJeux(o) → { vueJeux, correspond, caseProche, enCours }.
   Dix jeux, chacun avec une consigne d'une ligne, une correction immédiate et, en fin de partie, les erreurs à reprendre :
   1. Légender une planche (Facile : étiquettes à placer ; Moyen : toucher une case affiche son nom, puis Su ou Pas su ; Difficile : écrire
      le nom, accents, articles et petites fautes de frappe tolérés). 2. Repérer (un nom est donné : toucher sa case).
   3. Construire la voie (neurones, relais et croisements dans l'ordre). 4. Fiche d'identité d'un faisceau. 5. Côté du déficit.
   6. Territoires artériels. 7. Trajet du sang. 8. Classer. 9. Associer. 10. Chasse à l'erreur.
   Données reprises des fiches du module (fiches.js) : toute retouche se vérifie contre les fiches. Meilleur résultat de chaque jeu dans
   l'état du module (S.j = { clé: { b: %, n: parties, d: date } }), synchronisé avec le compte ; une reprise des erreurs ne compte pas.
   Compte.noterActivite() à la fin de chaque partie. Rien ne dépend du survol ; sur un schéma, la case touchée est la plus proche du doigt
   (zone d'environ 50 px), et chaque case se commande aussi au clavier. */
(function () {
"use strict";
const H = window.ANATSNC2;
if (!H) return;

/* ---------- données ---------- */
/* Construire la voie et trajet du sang : { id, ch, t, sens, l: [étapes dans l'ordre], e: rappel affiché à la fin, sang: 1 = vascularisation } */
const ORDRES = [
  { id: "pyr", ch: "motricite", t: "Voie pyramidale", sens: "Du cortex au muscle",
    l: ["Gyrus précentral (aire 4)", "Corona radiata", "Bras postérieur de la capsule interne", "Pédoncule cérébral (mésencéphale)", "Pont", "Pyramide bulbaire", "Décussation des pyramides (90 % des fibres)", "Cordon latéral de la moelle", "Motoneurone alpha de la corne antérieure", "Racine ventrale et nerf : neurone périphérique"],
    e: "Un seul neurone du cortex au motoneurone. Les 10 % qui ne croisent pas au bulbe descendent dans le cordon antérieur et croisent au segment de destination." },
  { id: "gen", ch: "motricite", t: "Voie géniculée", sens: "Du cortex aux nerfs crâniens",
    l: ["Partie inférieure du gyrus précentral", "Genou de la capsule interne", "Pédoncule cérébral, en dedans de la voie cortico-spinale", "Croisement au niveau du noyau", "Noyau moteur du nerf crânien", "Nerf crânien moteur"],
    e: "Noyaux : III et IV (mésencéphale) ; V, VI et VII (pont) ; IX, X, XI et XII (bulbe)." },
  { id: "lemn", ch: "sensibilite", t: "Voie lemniscale", sens: "Du récepteur au cortex",
    l: ["Mécanorécepteur encapsulé", "1er neurone : ganglion spinal", "Cordon postérieur, du même côté", "Noyaux gracile et cunéiforme (bas du bulbe)", "2e neurone : croisement au bas du bulbe", "Lemnisque médian", "Thalamus : VPL", "3e neurone : bras postérieur de la capsule interne", "Gyrus post-central"],
    e: "Trois neurones, deux relais ; croisement au-dessus de la décussation des pyramides." },
  { id: "st", ch: "sensibilite", t: "Voie spino-thalamique", sens: "Du récepteur au cortex",
    l: ["Terminaison libre", "1er neurone : ganglion spinal", "Corne postérieure (substance gélatineuse)", "2e neurone : croisement immédiat, commissure blanche antérieure", "Partie antérieure du cordon latéral", "Tronc cérébral, en dehors du lemnisque médian", "Thalamus : VPL, VPM", "3e neurone : S1, S2, insula, cingulaire antérieur"],
    e: "Croisement dès l'entrée dans la moelle : une lésion médullaire abolit la sensibilité thermo-algique du côté opposé." },
  { id: "ci", ch: "arteres", sang: 1, t: "Artère carotide interne", sens: "De l'aorte au cerveau",
    l: ["Crosse de l'aorte", "Carotide commune", "Division en C4", "Carotide interne, sans collatérale au cou", "Foramen carotidien et rocher", "Sinus caverneux : siphon", "Toit du sinus, processus clinoïde antérieur", "Branches terminales : ACA, ACM, choroïdienne antérieure, communicante postérieure"],
    e: "À droite, la carotide commune naît du TABC ; à gauche, directement de la crosse." },
  { id: "va", ch: "arteres", sang: 1, t: "Artère vertébrale", sens: "De la subclavière aux cérébrales postérieures",
    l: ["Artère subclavière", "En avant du processus transverse de C7", "Canal transversaire, de C6 à C1", "Membrane atlanto-occipitale et dure-mère", "Foramen magnum", "Faces latérale puis antérieure du bulbe", "Sillon bulbo-pontique : tronc basilaire", "Face antérieure du pont", "Sillon ponto-pédonculaire : deux cérébrales postérieures"],
    e: "Les deux vertébrales s'unissent pour former le tronc basilaire." },
  { id: "vp", ch: "veines", sang: 1, t: "Drainage profond", sens: "Des veines profondes au cou",
    l: ["Veines cérébrales internes", "Ampoule de Galien", "Sinus droit", "Torcular", "Sinus transverse", "Sinus sigmoïde", "Veine jugulaire interne"],
    e: "L'ampoule de Galien reçoit aussi les veines basilaires ; le sinus droit reçoit le sinus longitudinal inférieur." },
  { id: "sls", ch: "veines", sang: 1, t: "Veines corticales supérieures", sens: "Du cortex au cou",
    l: ["Veines corticales supérieures", "Sinus longitudinal supérieur", "Torcular", "Sinus transverse", "Sinus sigmoïde", "Veine jugulaire interne"],
    e: "Le sinus longitudinal supérieur se jette dans le torcular, pas dans l'ampoule de Galien." },
  { id: "cc", ch: "veines", sang: 1, t: "Corps calleux", sens: "Du corps calleux au cou",
    l: ["Veines du corps calleux", "Sinus longitudinal inférieur", "Ampoule de Galien", "Sinus droit", "Torcular", "Sinus latéral", "Veine jugulaire interne"],
    e: "Sinus longitudinal inférieur + ampoule de Galien = naissance du sinus droit." },
  { id: "orb", ch: "veines", sang: 1, t: "Orbite", sens: "De l'orbite au cou",
    l: ["Veines ophtalmiques", "Sinus caverneux", "Sinus pétreux", "Veine jugulaire interne"],
    e: "Le sinus caverneux reçoit aussi les sinus sphéno-pariétaux et les veines cérébrales moyennes." }
];

/* Fiche d'identité : un faisceau, un champ, trois propositions prises dans le même champ des autres faisceaux */
const CHAMPS = { o: "Origine", r: "Relais", x: "Croisement", c: "Cordon de la moelle", k: "Capsule interne", t: "Terminaison", f: "Rôle" };
const CORDONS = ["Cordon postérieur", "Cordon latéral", "Cordon antérieur"], CAPSULE = ["Bras antérieur", "Genou", "Bras postérieur"];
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
/* valeurs trop proches pour servir de piège l'une à l'autre (même origine corticale, aires en partie communes) */
const PROCHES = { o: [["csl", "csa", "gen"]], t: [["lemn", "st"]] };

/* Côté du déficit : la première proposition est la bonne (mélangées à l'affichage) */
const COTE = [
  { ch: "motricite", q: "Lésion du bras postérieur de la capsule interne droite.", o: ["Hémiplégie gauche", "Hémiplégie droite"], e: "La voie pyramidale croise plus bas, au bulbe : au-dessus de la décussation, le déficit est du côté opposé." },
  { ch: "motricite", q: "Lésion du cordon latéral gauche en C6 (faisceau cortico-spinal latéral).", o: ["Déficit moteur à gauche, sous la lésion", "Déficit moteur à droite, sous la lésion"], e: "Sous le bulbe, le faisceau cortico-spinal latéral a déjà croisé : il commande le côté où il descend." },
  { ch: "sensibilite", q: "Lésion du cordon postérieur droit en T8.", o: ["Perte du tact épicritique à droite, sous la lésion", "Perte du tact épicritique à gauche, sous la lésion"], e: "Le 1er neurone lemniscal monte du même côté et ne croise qu'au bas du bulbe." },
  { ch: "sensibilite", q: "Lésion de la partie antérieure du cordon latéral droit en T8.", o: ["Perte de la sensibilité thermo-algique à gauche, sous la lésion", "Perte de la sensibilité thermo-algique à droite, sous la lésion"], e: "Le 2e neurone spino-thalamique croise dès son entrée dans la moelle : le cordon latéral droit porte les fibres du côté gauche." },
  { ch: "motricite", q: "Lésion de la face externe du gyrus précentral gauche.", o: ["Face et membre supérieur droits", "Face et membre supérieur gauches", "Membre inférieur droit"], e: "Face externe du gyrus précentral : face, main, membre supérieur ; commande croisée." },
  { ch: "territoires", q: "Occlusion de l'artère cérébrale antérieure droite.", o: ["Membre inférieur gauche", "Membre inférieur droit", "Face et membre supérieur gauches"], e: "Lobule paracentral, face interne : membre inférieur ; commande croisée." },
  { ch: "territoires", q: "Occlusion de l'artère cérébrale moyenne gauche.", o: ["Hémicorps droit, surtout face et membre supérieur", "Hémicorps gauche, surtout face et membre supérieur", "Membre inférieur droit seulement"], e: "Face externe de l'hémisphère gauche (aires de la face et du membre supérieur) : déficit brachio-facial droit." },
  { ch: "motricite", q: "Paralysie de toute l'hémiface droite, front compris.", o: ["Lésion du nerf facial (VII) droit", "Lésion de la capsule interne gauche", "Lésion de la capsule interne droite"], e: "Toute l'hémiface, front compris : paralysie périphérique, du côté du nerf atteint." },
  { ch: "motricite", q: "Paralysie du bas de l'hémiface gauche, front épargné, avec hémiplégie gauche.", o: ["Lésion centrale de l'hémisphère droit", "Lésion du nerf facial gauche", "Lésion centrale de l'hémisphère gauche"], e: "Front épargné : paralysie centrale (projection bilatérale sur le noyau supérieur du VII) ; déficit gauche, donc lésion droite." },
  { ch: "motricite", q: "Lésion du genou de la capsule interne droite.", o: ["Moitié inférieure de l'hémiface gauche", "Toute l'hémiface gauche", "Moitié inférieure de l'hémiface droite"], e: "Voie géniculée : paralysie faciale centrale, controlatérale, limitée au bas de l'hémiface." },
  { ch: "sensibilite", q: "Lésion du lemnisque médian droit dans le pont.", o: ["Perte du tact épicritique à gauche", "Perte du tact épicritique à droite"], e: "Le lemnisque médian porte des fibres déjà croisées au bas du bulbe : elles viennent du côté opposé." },
  { ch: "motricite", q: "Lésion de la pyramide bulbaire droite, au-dessus de la décussation.", o: ["Hémiplégie gauche", "Hémiplégie droite"], e: "Au-dessus de la décussation des pyramides, les fibres n'ont pas encore croisé : déficit du côté opposé." },
  { ch: "sensibilite", q: "Lésion de la moitié droite de la moelle en T10.", o: ["Paralysie et perte du tact épicritique à droite ; thermo-algique à gauche", "Paralysie et perte du tact épicritique à gauche ; thermo-algique à droite", "Tous les déficits à droite"], e: "Voies pyramidale et lemniscale : croisement au bulbe, déficit du même côté. Voie spino-thalamique : croisement dans la moelle, déficit de l'autre côté." },
  { ch: "sensibilite", q: "Lésion du lobule paracentral droit, en arrière du sillon central.", o: ["Perte de sensibilité du membre inférieur gauche", "Paralysie du membre inférieur gauche", "Perte de sensibilité du membre inférieur droit"], e: "En arrière du sillon central : cortex sensitif ; lobule paracentral : membre inférieur ; côté opposé." },
  { ch: "sensibilite", q: "Lésion du VPL du thalamus droit.", o: ["Perte de sensibilité de l'hémicorps gauche", "Perte de sensibilité de l'hémicorps droit", "Paralysie de l'hémicorps gauche"], e: "Le VPL relaie les voies lemniscale et spino-thalamique, déjà croisées : hémicorps opposé (la face passe par le VPM)." }
];

/* Classer : { id, ch, t, sous, cats, l: [[élément, n° de catégorie, précision?]], n: éléments par partie, terr: 1 = jeu « Territoires » } */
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

/* Associer : { id, ch, t, sous, l: [[gauche, droite]] } ; une partie prend 6 paires au hasard */
const PAIRES = [
  { id: "origine", ch: "extrapyr", t: "Faisceau et origine", sous: "Six paires", l: [["Cortico-spinal latéral", "Cortex moteur (aire 4)"], ["Rubro-spinal", "Noyau rouge"], ["Tecto-spinal", "Tubercules quadrijumeaux"], ["Vestibulo-spinal", "Noyaux vestibulaires"], ["Olivo-spinal", "Olive bulbaire"], ["Réticulo-spinal", "Substance réticulée"]] },
  { id: "role", ch: "extrapyr", t: "Faisceau et rôle", sous: "Six paires parmi dix", l: [["Rubro-spinal", "Grands muscles des membres"], ["Tecto-spinal", "Mouvements de la tête (vue, ouïe)"], ["Vestibulo-spinal", "Équilibre"], ["Olivo-spinal", "Muscles synergiques du membre supérieur"], ["Réticulo-spinal médian", "Facilitateur du tonus"], ["Réticulo-spinal latéral", "Inhibiteur du tonus"], ["Voie lemniscale", "Tact épicritique"], ["Voie spino-thalamique", "Sensibilité thermo-algique"], ["Faisceaux spino-cérébelleux", "Proprioception inconsciente"], ["Voie géniculée", "Motricité de la face"]] },
  { id: "relais", ch: "sensibilite", t: "Relais", sous: "Six paires parmi neuf", l: [["Voie lemniscale : 1er relais", "Noyaux gracile et cunéiforme"], ["Voie lemniscale : relais thalamique", "VPL"], ["Sensibilité de la face", "VPM"], ["Voie spino-thalamique : 1er relais", "Substance gélatineuse"], ["Voie paléo-spino-thalamique : thalamus", "Noyaux intralaminaires"], ["Spino-cérébelleux direct", "Pédoncule cérébelleux inférieur"], ["Spino-cérébelleux croisé", "Pédoncule cérébelleux supérieur"], ["Aire 6 : afférences du cervelet", "Noyau ventral latéral du thalamus"], ["Aire motrice supplémentaire", "Noyau ventral antérieur du thalamus"]] },
  { id: "terr", ch: "territoires", t: "Artère et territoire", sous: "Six paires parmi neuf", l: [["Artère cérébrale antérieure", "Lobule paracentral"], ["Artère cérébrale moyenne", "Insula"], ["Artère cérébrale postérieure", "Scissure calcarine"], ["Cérébelleuse supérieure", "Face supérieure du cervelet"], ["Cérébelleuse antéro-inférieure", "Face antérieure du cervelet"], ["Artère labyrinthique", "Oreille interne"], ["Choroïdienne postérieure", "Plexus choroïdes du V3"], ["Thalamique perforante", "Thalamus"], ["Artères spinales", "Moelle cervicale"]] },
  { id: "sinus", ch: "veines", t: "Sinus et situation", sous: "Six paires parmi huit", l: [["Sinus longitudinal supérieur", "Bord supérieur de la faux du cerveau"], ["Sinus longitudinal inférieur", "Au-dessus du corps calleux"], ["Sinus transverse", "Dans la tente du cervelet"], ["Sinus caverneux", "De chaque côté du sphénoïde"], ["Sinus sigmoïde", "Jusqu'à la veine jugulaire interne"], ["Sinus droit", "Du SLI et de Galien au torcular"], ["Torcular", "Protubérance occipitale interne"], ["Sinus pétreux", "Le long du rocher"]] },
  { id: "aires", ch: "motricite", t: "Aires corticales", sous: "Six paires parmi sept", l: [["Aire 4", "Gyrus précentral"], ["Aire 6", "En avant du gyrus précentral"], ["Aire motrice supplémentaire", "Face médiale du lobe frontal"], ["Aire somesthésique primaire", "Gyrus post-central"], ["Aire somesthésique secondaire", "Opercule pariétal"], ["Aire visuelle primaire", "Scissure calcarine"], ["Membre inférieur", "Lobule paracentral"]] }
];

/* Chasse à l'erreur : { ch, s: [passages], f: n° du passage faux (-1 : tout est juste), c: correction, e: explication } */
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
let niveau = "f";
try { const n = localStorage.getItem("anat-snc-p2-niveau"); if (/^[fmd]$/.test(n || "")) niveau = n; } catch (e) {}
const NIV = { f: "Facile", m: "Moyen", d: "Difficile" };
const AIDE_NIV = { f: "Étiquettes à placer : toucher une étiquette, puis sa case (ou l'inverse).", m: "Sans étiquettes : toucher une case affiche son nom, puis indiquer Su ou Pas su.", d: "Écrire le nom de chaque case ; accents, articles et petites fautes de frappe tolérés." };

/* réponse écrite : la cible dont un nom correspond le mieux (nom exact, faute de frappe, nom contenu dans la réponse) ; ex aequo = ambigu */
const VIDES = /\b(le|la|les|l|du|de|des|d|un|une|et|au|aux|en)\b/g;
const norm = (s) => sansAccent(s).replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, " ").replace(VIDES, " ").replace(/\s+/g, " ").trim();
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

/* résultats */
function noter(k, pct) {
  const e = S.j[k] || { b: 0, n: 0, d: "" };
  e.b = Math.max(e.b, Math.round(pct)); e.n++; e.d = new Date().toLocaleDateString("sv-SE");
  S.j[k] = e;
  save();
  try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  return e.b;
}
const meilleur = (k) => (S.j[k] ? S.j[k].b : null);
const badge = (k) => (meilleur(k) != null ? `<span class="jx-best" title="Meilleur résultat">${meilleur(k)} %</span>` : "");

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
const carte = (act, data, titre, sous, k) => `<button type="button" class="jx-c" data-act="${act}"${data}><span><b>${titre}</b><small>${sous}</small></span>${k ? badge(k) : ""}</button>`;
const puce = (act, v, t, k) => `<button type="button" class="jx-chip" data-act="${act}" data-v="${v}">${esc(t)}${meilleur(k) != null ? `<small>${meilleur(k)} %</small>` : ""}</button>`;
const cartePuces = (titre, sous, puces) => (puces ? `<div class="jx-cm"><div class="jx-cm-t"><b>${titre}</b><small>${sous}</small></div><div class="jx-chips">${puces}</div></div>` : "");
const section = (id, titre, sous, corps) => (corps ? `<section class="jx-sec" aria-labelledby="${id}"><h3 id="${id}">${titre}</h3>${sous ? `<p class="sub">${sous}</p>` : ""}${corps}</section>` : "");
function menu() {
  const pls = Object.values(P).filter((p) => vu(p.ch));
  const n = Object.values(S.j).reduce((s, e) => s + (e.n || 0), 0);
  const voies = ORDRES.filter((x) => !x.sang && vu(x.ch)), sang = ORDRES.filter((x) => x.sang && vu(x.ch));
  const cl = CLASSES.filter((c) => !c.terr && vu(c.ch)), pa = PAIRES.filter((c) => vu(c.ch));
  const fiche = TRACTS.some((t) => vu(t.ch)), cote = COTE.filter((x) => vu(x.ch)).length >= 6, terr = vu("territoires"), chasse = CHASSE.filter((x) => vu(x.ch)).length >= 6;
  const cr = (H.credits || {}).COURS;
  return `<div class="fhead"><h2>Jeux</h2><p>${n ? pl(n, "partie jouée", "parties jouées") : "Meilleur résultat gardé pour chaque jeu"}</p></div>
  ${pls.length ? `<section class="jx-sec" id="jx-schemas" aria-labelledby="jx-t1"><div class="jx-sec-t"><h3 id="jx-t1">Schémas d'examen</h3>
    <div class="seg" role="group" aria-label="Niveau">${Object.entries(NIV).map(([k, t]) => `<button type="button" data-act="j-niv" data-v="${k}" aria-pressed="${niveau === k}">${t}</button>`).join("")}</div></div>
    <p class="sub">${AIDE_NIV[niveau]}</p>
    <ul class="jx-pls">${pls.map((p) => `<li id="jx-pl-${p.id}"><button type="button" class="jx-pl" data-act="j-leg" data-id="${p.id}"><span class="jx-mini" aria-hidden="true"><img src="${p.img[0]}" alt="" loading="lazy" decoding="async"></span><span class="jx-pl-t"><b>${esc(p.t)}</b><small>${pl(p.cibles.length, "repère")}${(p.an || []).length ? " · sujet d'entraînement" : ""}</small></span>${badge("leg-" + niveau + ":" + p.id)}</button><button type="button" class="btn btn-sm jx-rep" data-act="j-rep" data-id="${p.id}" aria-label="Repérer : ${esc(p.t)}">Repérer${meilleur("rep:" + p.id) != null ? `<small>${meilleur("rep:" + p.id)} %</small>` : ""}</button></li>`).join("")}</ul>
    <div class="btns"><button class="btn" type="button" data-act="j-rep-tout">Repérer sur tous les schémas : 12 questions${meilleur("rep:tout") != null ? " · " + meilleur("rep:tout") + " %" : ""}</button></div>
    ${cr ? `<p class="fig-cr jx-credits">Schémas : ${esc(cr.n)}, ${esc(cr.m)}.</p>` : ""}</section>` : ""}
  ${section("jx-t2", "Voies motrices et sensitives", "", (voies.length || fiche || cote) ? `<div class="jx-cs jx-cs-l">${cartePuces("Construire la voie", "Neurones, relais et croisements, dans l'ordre", voies.map((x) => puce("j-ord", x.id, x.t.replace(/^Voie (.)/, (m, c) => c.toUpperCase()), "ord:" + x.id)).join(""))}${fiche ? carte("j-qz", ' data-v="fi"', "Fiche d'identité", "Origine, croisement, cordon, terminaison, rôle : 10 questions", "fi") : ""}${cote ? carte("j-qz", ' data-v="cote"', "Côté du déficit", "Une lésion : prévoir le côté atteint, 10 situations", "cote") : ""}</div>` : "")}
  ${section("jx-t3", "Vascularisation", "", (terr || sang.length) ? `<div class="jx-cs jx-cs-l">${terr ? carte("j-cl", ' data-v="terr"', "Territoires", "ACA, ACM, ACP ou vertébro-basilaire : 10 régions", "cl:terr") : ""}${cartePuces("Trajet du sang", "Remettre le trajet dans l'ordre", sang.map((x) => puce("j-ord", x.id, x.t, "ord:" + x.id)).join(""))}</div>` : "")}
  ${section("jx-t4", "Quiz variés", "", (cl.length || pa.length || chasse) ? `<div class="jx-cs jx-cs-l">${cartePuces("Classer", "Ranger chaque élément dans sa catégorie", cl.map((x) => puce("j-cl", x.id, x.t, "cl:" + x.id)).join(""))}${cartePuces("Associer", "Relier les éléments deux à deux", pa.map((x) => puce("j-as", x.id, x.t, "as:" + x.id)).join(""))}${chasse ? carte("j-ch", "", "Chasse à l'erreur", "Une phrase, au plus une erreur : la toucher. 10 phrases", "chasse") : ""}</div>` : "")}`;
}

/* ---------- partie : en-tête, fin ---------- */
function tete(titre, sous, prog) {
  return `<div class="jx-tete"><button class="ib" type="button" data-act="j-quitter" aria-label="Retour aux jeux"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="jx-tt"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</div><span class="jx-prog" id="jx-prog">${prog || ""}</span></div>`;
}
const consigne = (t) => `<p class="sub jx-consigne">${t}</p>`;
/* fin de partie : résultat noté une seule fois (la fin peut être redessinée), sauf pour une reprise des erreurs ;
   o = { titre, big, note, autres } ; G.faux = erreurs [{ q, r }] listées à reprendre */
function fin(bons, total, k, o) {
  if (G.finHtml) return G.finHtml;
  o = o || {};
  const pct = total ? (100 * bons) / total : 0, b = G.reprise ? null : noter(k, pct);
  if (G.reprise) try { if (window.Compte) window.Compte.noterActivite(); } catch (x) {}
  G.fini = true;
  const faux = G.faux || [];
  const liste = faux.length ? `<div class="jx-arep"><h4>À reprendre</h4><ul>${faux.map((x) => `<li><span>${esc(x.q)}</span><b>${esc(x.r)}</b></li>`).join("")}</ul></div>` : "";
  G.finHtml = `<div class="jx-fin" role="status"><h3>${o.titre || (G.reprise ? "Reprise terminée" : "Partie terminée")}</h3><p class="big">${o.big || `${bons}<small> / ${total}</small>`}</p><p class="sub">${o.note ? o.note + " " : ""}${Math.round(pct)} %${b != null ? ` · meilleur résultat : ${b} %` : " · reprise non comptée"}</p>${liste}<div class="btns">${faux.length ? `<button class="btn btn-primary" type="button" data-act="j-reprendre">Reprendre les erreurs</button>` : ""}<button class="btn${faux.length ? "" : " btn-primary"}" type="button" data-act="j-rejouer">${G.reprise ? "Partie complète" : "Rejouer"}</button>${o.autres || ""}<button class="btn" type="button" data-act="j-quitter">Autres jeux</button></div></div>`;
  return G.finHtml;
}
function rendre() {
  const h = $("v-jeux");
  if (!G) { h.innerHTML = menu(); return; }
  h.innerHTML = `<div class="jx-jeu">${({ leg: corpsLeg, rep: corpsRep, qz: corpsQz, ord: corpsOrd, cl: corpsCl, as: corpsAs, ch: corpsCh })[G.k]()}</div>`;
  apresRendu();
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

/* ---------- 4. fiche d'identité et 5. côté du déficit (questions à propositions) ---------- */
const ficheHtml = (tr, champ) => `<div class="jx-fi"><p class="jx-fi-t">${esc(tr.n)}</p><dl>${Object.entries(CHAMPS).filter(([k]) => tr[k]).map(([k, t]) => `<div${k === champ ? ' class="on"' : ""}><dt>${t}</dt><dd data-lex>${esc(tr[k])}</dd></div>`).join("")}</dl>${tr.note ? `<p class="jx-fi-n" data-lex>${esc(tr.note)}</p>` : ""}</div>`;
function itemsFiche() {
  const tracts = TRACTS.filter((t) => vu(t.ch)), parT = {}, l = [];
  for (const [tr, c] of shuf(tracts.flatMap((tr) => Object.keys(CHAMPS).filter((c) => tr[c]).map((c) => [tr, c])))) {
    if ((parT[tr.id] || 0) >= 2) continue;
    parT[tr.id] = (parT[tr.id] || 0) + 1;
    l.push([tr, c]);
    if (l.length >= 10) break;
  }
  return l.map(([tr, c]) => {
    let opts;
    if (c === "c") opts = CORDONS;
    else if (c === "k") opts = CAPSULE;
    else {
      const proches = (PROCHES[c] || []).find((g) => g.includes(tr.id)) || [];
      const autres = shuf([...new Set(TRACTS.filter((x) => x[c] && x[c] !== tr[c] && !proches.includes(x.id)).map((x) => x[c]))]).slice(0, 2);
      opts = shuf([tr[c], ...autres]);
    }
    return { ctx: "Fiche d'identité", q: tr.n + " : " + CHAMPS[c].toLowerCase(), o: opts, b: opts.indexOf(tr[c]), e: "", html: ficheHtml(tr, c), rq: tr.n + " · " + CHAMPS[c].toLowerCase(), rr: tr[c] };
  });
}
function itemsCote() {
  return shuf(COTE.filter((x) => vu(x.ch))).slice(0, 10).map((s) => {
    const m = shuf(s.o.map((x, i) => [x, i]));
    return { ctx: "Situation", q: s.q, o: m.map((x) => x[0]), b: m.findIndex((x) => x[1] === 0), e: s.e, rq: s.q, rr: s.o[0] };
  });
}
const QZ = {
  fi: ["Fiche d'identité", "Choisir la bonne valeur pour ce faisceau ; la fiche complète s'affiche après la réponse.", itemsFiche],
  cote: ["Côté du déficit", "Prévoir le côté atteint : chercher où la voie croise par rapport à la lésion.", itemsCote]
};
function quiz(id, items) {
  const [t, c, f] = QZ[id];
  G = { k: "qz", id, t, c, items: items || f(), n: 0, ok: 0, rep: null, faux: [], reprise: !!items };
  if (!G.items.length) { G = null; toast("Aucune question disponible"); rendre(); return; }
  rendre();
}
function corpsQz() {
  const N = G.items.length;
  if (G.n >= N) return tete(G.t, "", N + " / " + N) + fin(G.ok, N, G.id);
  const it = G.items[G.n], r = G.rep;
  const opts = it.o.map((x, k) => `<button class="opt${r == null ? "" : k === it.b ? " juste" : k === r ? " fausse" : " terne"}" type="button" data-act="j-opt" data-k="${k}"${r == null ? "" : " disabled"}><span class="k">${"ABCD"[k]}</span><span>${esc(x)}</span></button>`).join("");
  return tete(G.t, G.reprise ? "Reprise des erreurs" : "", (G.n + 1) + " / " + N) + `<div class="jx-qz">${G.n ? "" : consigne(G.c)}<p class="etiq"><b>${esc(it.ctx)}</b></p><h3 class="qtxt">${esc(it.q)}</h3><div class="opts">${opts}</div>
    ${r == null ? "" : `<div class="fb ${r === it.b ? "bien" : "mal"}" aria-live="polite"><b>${r === it.b ? "Juste" : "Faux"}</b>${it.e ? `<p data-lex>${esc(it.e)}</p>` : ""}${it.html || ""}</div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Suivante" : "Voir le résultat"}</button></div>`}</div>`;
}

/* ---------- 3. construire la voie et 7. trajet du sang (remettre dans l'ordre) ---------- */
function ordre(id) {
  const set = ORDRES.find((x) => x.id === id);
  G = { k: "ord", set, reste: shuf(set.l.map((_, i) => i)), fait: [], err: 0 };
  if (set.l.length > 2) while (G.reste.every((v, i) => v === i)) G.reste = shuf(G.reste);
  rendre();
}
function corpsOrd() {
  const s = G.set, n = s.l.length, f = G.fait.length >= n;
  return tete(esc(s.t), esc(s.sens), G.fait.length + " / " + n) + consigne(`Toucher les étapes dans l'ordre : ${esc(s.sens.replace(/^./, (c) => c.toLowerCase()))}.`)
    + `<ol class="jx-ord" id="jx-ord">${s.l.map((x, i) => `<li class="${i < G.fait.length ? "oui" : ""}">${i < G.fait.length ? esc(x) : `<span class="jx-voile" aria-label="À trouver"></span>`}</li>`).join("")}</ol>
    <p class="jx-msg" id="jx-msg" aria-live="polite"></p>
    ${f ? (s.e ? `<p class="jx-rappel" data-lex>${esc(s.e)}</p>` : "") + fin(n, n + G.err, "ord:" + s.id, { titre: "Trajet complet", big: G.err ? pl(G.err, "erreur") : "Sans erreur" }) : `<div class="jx-pool" role="group" aria-label="Étapes à placer">${G.reste.filter((i) => !G.fait.includes(i)).map((i) => `<button type="button" class="jx-et" data-act="j-ord-et" data-i="${i}">${esc(s.l[i])}</button>`).join("")}</div>`}`;
}
function placerOrd(i, b) {
  if (i === G.fait.length) {
    G.fait.push(i); vibrer(true);
    rendre();
    msg(G.fait.length < G.set.l.length ? "Juste." : "");
  } else {
    G.err++; vibrer(false);
    b.classList.remove("faux"); void b.offsetWidth; b.classList.add("faux");
    msg(`Pas encore : étape ${G.fait.length + 1} à trouver.`);
  }
}

/* ---------- 6. territoires et 8. classer ---------- */
function classer(id, items) {
  const set = CLASSES.find((x) => x.id === id);
  const l = items || shuf(set.l).slice(0, set.n || 10);
  G = { k: "cl", set, items: l, n: 0, ok: 0, rep: null, bacs: set.cats.map(() => []), faux: [], reprise: !!items };
  rendre();
}
function corpsCl() {
  const s = G.set, N = G.items.length;
  if (G.n >= N) return tete(esc(s.t), "", N + " / " + N) + fin(G.ok, N, "cl:" + s.id) + bacs();
  const [t, c, pr] = G.items[G.n], r = G.rep;
  return tete(esc(s.t), G.reprise ? "Reprise des erreurs" : esc(s.sous), (G.n + 1) + " / " + N) + `<div class="jx-cl">${G.n ? "" : consigne("Toucher la catégorie de l'élément affiché.")}<p class="jx-item">${esc(t)}</p>
    <div class="jx-cats${s.cats.length > 3 ? " n" + s.cats.length : ""}" role="group" aria-label="Catégories">${s.cats.map((x, k) => `<button type="button" class="btn jx-cat${r == null ? "" : k === c ? " juste" : k === r ? " fausse" : ""}" data-act="j-cat" data-k="${k}"${r == null ? "" : " disabled"}>${esc(x)}</button>`).join("")}</div>
    ${r == null ? `<p class="jx-msg" id="jx-msg" aria-live="polite"></p>` : `<div class="fb ${r === c ? "bien" : "mal"}" aria-live="polite"><b>${r === c ? "Juste" : "Faux"}</b><p data-lex>${esc(t)} : ${esc(s.cats[c])}.${pr ? " " + esc(pr) : ""}</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Suivant" : "Voir le résultat"}</button></div>`}</div>${bacs()}`;
}
const bacs = () => (G.bacs.some((b) => b.length) ? `<div class="jx-bacs">${G.set.cats.map((x, k) => `<div class="jx-bac"><b>${esc(x)}</b><p>${G.bacs[k].map((t) => esc(t)).join(", ") || "…"}</p></div>`).join("")}</div>` : "");

/* ---------- 9. associer ---------- */
function associer(id) {
  const set = PAIRES.find((x) => x.id === id), l = shuf(set.l).slice(0, 6);
  G = { k: "as", set, l, g: shuf(l.map((_, i) => i)), d: shuf(l.map((_, i) => i)), sg: null, sd: null, fait: [], err: 0 };
  rendre();
}
function corpsAs() {
  const s = G.set, n = G.l.length, f = G.fait.length >= n;
  const col = (cote, ordre) => `<div class="jx-col" role="group" aria-label="${cote === "g" ? "Colonne de gauche" : "Colonne de droite"}">${ordre.map((i) => { const ok = G.fait.includes(i), sel = (cote === "g" ? G.sg : G.sd) === i; return `<button type="button" class="jx-as${ok ? " juste" : ""}" data-act="j-as-${cote}" data-i="${i}" aria-pressed="${sel}"${ok ? " disabled" : ""}>${esc(G.l[i][cote === "g" ? 0 : 1])}</button>`; }).join("")}</div>`;
  return tete(esc(s.t), esc(s.sous), G.fait.length + " / " + n) + (f ? fin(n, n + G.err, "as:" + s.id, { titre: "Associations terminées", big: G.err ? pl(G.err, "erreur") : "Sans erreur" }) : consigne("Toucher un élément de chaque colonne pour les associer."))
    + `<div class="jx-2col">${col("g", G.g)}${col("d", G.d)}</div><p class="jx-msg" id="jx-msg" aria-live="polite"></p>`;
}
function choisirAs(cote, i) {
  if (cote === "g") G.sg = G.sg === i ? null : i; else G.sd = G.sd === i ? null : i;
  if (G.sg != null && G.sd != null) {
    const a = G.sg, b = G.sd;
    G.sg = G.sd = null;
    if (a === b) { G.fait.push(a); vibrer(true); rendre(); msg(G.fait.length < G.l.length ? `Juste : ${esc(G.l[a][0])}, ${esc(G.l[a][1])}.` : ""); return; }
    G.err++; vibrer(false);
    rendre();
    document.querySelectorAll(`#v-jeux .jx-as[data-act="j-as-g"][data-i="${a}"], #v-jeux .jx-as[data-act="j-as-d"][data-i="${b}"]`).forEach((x) => { x.classList.add("faux"); setTimeout(() => x.classList.remove("faux"), 700); });
    msg("Ces deux éléments ne vont pas ensemble.");
    return;
  }
  document.querySelectorAll("#v-jeux .jx-as").forEach((x) => x.setAttribute("aria-pressed", String((x.dataset.act === "j-as-g" ? G.sg : G.sd) === +x.dataset.i)));
}

/* ---------- 10. chasse à l'erreur ---------- */
function chasse(items) {
  const l = CHASSE.filter((x) => vu(x.ch));
  const justes = shuf(l.filter((x) => x.f < 0)).slice(0, 4), fausses = shuf(l.filter((x) => x.f >= 0)).slice(0, 10 - Math.min(4, justes.length));
  G = { k: "ch", items: items || shuf([...justes, ...fausses]), n: 0, ok: 0, rep: null, faux: [], reprise: !!items };
  rendre();
}
const phrase = (it) => it.s.join(" ");
function corpsCh() {
  const N = G.items.length;
  if (G.n >= N) return tete("Chasse à l'erreur", "", N + " / " + N) + fin(G.ok, N, "chasse");
  const it = G.items[G.n], r = G.rep, ok = r === it.f;
  const seg = it.s.map((x, k) => `<button type="button" class="jx-seg${r == null ? "" : k === it.f ? " erreur" : k === r ? " choisi" : ""}" data-act="j-seg" data-k="${k}"${r == null ? "" : " disabled"}>${esc(x)}</button>`).join(" ");
  const corr = it.f < 0 ? "Phrase exacte : aucun passage faux." : `Passage faux : « ${esc(it.s[it.f])} ». ${esc(it.c)}`;
  return tete("Chasse à l'erreur", G.reprise ? "Reprise des erreurs" : "", (G.n + 1) + " / " + N) + `<div class="jx-qz">${G.n ? "" : consigne("Toucher le passage faux, ou « Tout est juste » si la phrase est exacte.")}<p class="jx-phrase">${seg}</p>
    ${r == null ? `<div class="btns"><button class="btn" type="button" data-act="j-seg" data-k="-1">Tout est juste</button></div>` : `<div class="fb ${ok ? "bien" : "mal"}" aria-live="polite"><b>${ok ? "Juste" : "Faux"}</b><p data-lex>${corr}${it.e ? " " + esc(it.e) : ""}</p></div><div class="pied-s"><button class="btn btn-primary" type="button" data-act="j-suivant">${G.n + 1 < N ? "Suivante" : "Voir le résultat"}</button></div>`}</div>`;
}

/* ---------- actions ---------- */
function relancer() {
  if (!G) return;
  const k = G.k;
  if (k === "leg") legender(G.id, G.niv);
  else if (k === "rep") reperer(G.tout ? null : G.items[0][0]);
  else if (k === "qz") quiz(G.id);
  else if (k === "ord") ordre(G.set.id);
  else if (k === "cl") classer(G.set.id);
  else if (k === "as") associer(G.set.id);
  else if (k === "ch") chasse();
  scrollTo({ top: 0 });
}
function reprendre() {
  if (!G || !G.faux || !G.faux.length) return;
  const l = shuf(G.faux.map((x) => x.it));
  if (G.k === "qz") quiz(G.id, l);
  else if (G.k === "cl") classer(G.set.id, l);
  else if (G.k === "ch") chasse(l);
  scrollTo({ top: 0 });
}
const suivantQ = () => { G.n++; G.rep = null; rendre(); scrollTo({ top: 0 }); };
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
  if (act === "j-qz") { quiz(b.dataset.v); scrollTo({ top: 0 }); return; }
  if (act === "j-ord") { ordre(b.dataset.v); scrollTo({ top: 0 }); return; }
  if (act === "j-cl") { classer(b.dataset.v); scrollTo({ top: 0 }); return; }
  if (act === "j-as") { associer(b.dataset.v); scrollTo({ top: 0 }); return; }
  if (act === "j-ch") { chasse(); scrollTo({ top: 0 }); return; }
  if (!G) return;
  if (act === "j-quitter") { G = null; rendre(); scrollTo({ top: 0 }); }
  else if (act === "j-rejouer") relancer();
  else if (act === "j-reprendre") reprendre();
  else if (act === "j-niveau") { niveau = b.dataset.v; try { localStorage.setItem("anat-snc-p2-niveau", niveau); } catch (x) {} legender(G.id, niveau); scrollTo({ top: 0 }); }
  else if (act === "j-et") etiquette(+b.dataset.i);
  else if (act === "j-li") toucherLeg(+b.dataset.i);
  else if (act === "j-juge") juger(b.dataset.v);
  else if (act === "j-tout-voir") { G.rang.forEach((i) => { if (!G.etat[i]) G.etat[i] = "r"; }); G.cour = null; majLeg(); msg("Toutes les légendes sont affichées. « Tout masquer » pour recommencer."); }
  else if (act === "j-passer") valider(true);
  else if (act === "j-accepter") accepter();
  else if (act === "j-suivant") {
    if (G.k === "rep") suivantRep();
    else if (G.k === "qz" || G.k === "cl" || G.k === "ch") suivantQ();
  }
  else if (act === "j-opt" && G.k === "qz" && G.rep == null) {
    const k = +b.dataset.k, it = G.items[G.n];
    G.rep = k;
    if (k === it.b) G.ok++; else G.faux.push({ it, q: it.rq, r: it.rr });
    vibrer(k === it.b); rendre(); montrerFb();
  }
  else if (act === "j-ord-et" && G.k === "ord") placerOrd(+b.dataset.i, b);
  else if (act === "j-cat" && G.k === "cl" && G.rep == null) {
    const k = +b.dataset.k, it = G.items[G.n], [t, c] = it;
    G.rep = k;
    if (k === c) G.ok++; else G.faux.push({ it, q: t, r: G.set.cats[c] });
    G.bacs[c].push(t); vibrer(k === c); rendre(); montrerFb();
  }
  else if (act === "j-seg" && G.k === "ch" && G.rep == null) {
    const k = +b.dataset.k, it = G.items[G.n];
    G.rep = k;
    if (k === it.f) G.ok++; else G.faux.push({ it, q: phrase(it), r: it.f < 0 ? "Tout est juste" : it.c });
    vibrer(k === it.f); rendre(); montrerFb();
  }
  else if (act === "j-as-g" || act === "j-as-d") choisirAs(act.slice(-1), +b.dataset.i);
});
document.addEventListener("submit", (e) => { if (e.target.id === "jx-form") { e.preventDefault(); valider(false); } });
document.addEventListener("keydown", (e) => {
  const g = e.target.closest && e.target.closest("#v-jeux .pl-c");
  if (!g || (e.key !== "Enter" && e.key !== " ") || !G) return;
  e.preventDefault();
  if (G.k === "leg") toucherLeg(+g.dataset.i); else if (G.k === "rep") toucherRep(+g.dataset.i);
});

return { vueJeux, correspond, caseProche, enCours: () => !!G };
};
/* données exposées pour le contrôle des données (tests) */
H.jeux = { ORDRES, TRACTS, COTE, CLASSES, PAIRES, CHASSE };
})();
